/** Read-only infrastructure probes. No SDK, app deployment or privileged key required. */
import {appendFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const MAX_RESPONSE_BYTES = 8192;
const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 12000;

class ProbeError extends Error {
  constructor(code, retryable = false, hint = '') { super(code); this.code = code; this.retryable = retryable; this.hint = hint; }
}

function value(env, name) { return String(env[name] || '').trim(); }
function credential(env, names) {
  const found = names.map(name => value(env, name)).find(Boolean);
  if (!found) throw new ProbeError(`missing ${names[0]}`);
  if (/\s/.test(found)) throw new ProbeError(`invalid ${names[0]}`);
  return found;
}
function origin(env, name) {
  const raw = value(env, name);
  if (!raw) throw new ProbeError(`missing ${name}`);
  let url;
  try { url = new URL(raw); } catch { throw new ProbeError(`invalid ${name}`); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new ProbeError(`${name} must be an HTTPS origin without a path, credentials or query`);
  }
  return url.origin;
}

function supabaseRequest(env) {
  const base = origin(env, 'SUPABASE_URL');
  const key = credential(env, ['SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_ANON_KEY']);
  // Never require an elevated credential for an anonymous, RLS-protected read.
  if (key.startsWith('sb_secret_')) throw new ProbeError('use a publishable or legacy anon Supabase key');
  if (!key.startsWith('sb_publishable_')) {
    try {
      const parts = key.split('.');
      if (parts.length !== 3 || JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role !== 'anon') throw new Error();
    } catch { throw new ProbeError('use a publishable or legacy anon Supabase key'); }
  }
  // Default to a constant-result database function, independent of business tables.
  // An explicitly configured public-table override remains backward compatible.
  const table = value(env, 'SUPABASE_HEALTHCHECK_TABLE');
  if (table && !/^[a-z_][a-z0-9_]{0,62}$/.test(table)) throw new ProbeError('invalid SUPABASE_HEALTHCHECK_TABLE');
  const url = new URL(table ? `/rest/v1/${table}` : '/rest/v1/rpc/sukoaa_healthcheck', base);
  if (table) { url.searchParams.set('select', 'id'); url.searchParams.set('limit', '1'); }
  const headers = {'apikey': key, 'Accept': 'application/json', 'Cache-Control': 'no-cache'};
  // sb_publishable_* keys are not JWTs and must not be used as bearer tokens.
  if (!key.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${key}`;
  return {url, kind: table ? 'table' : 'rpc', options: {method: 'GET', headers}, validate: data => table ? Array.isArray(data) && data.length <= 1 && data.every(row => row && typeof row === 'object' && (typeof row.id === 'string' || typeof row.id === 'number')) : data === 1};
}

const SAFE_ERROR_CODES = new Set(['PGRST125', 'PGRST126', 'PGRST202', 'PGRST205', '42P01', '42883', '42501']);
function supabaseHint(status, code, kind) {
  if (status === 404) {
    if (kind === 'table' && ['PGRST205','42P01'].includes(code)) return 'The configured table is unavailable through the Data API. Clear SUPABASE_HEALTHCHECK_TABLE and apply the supplied health-function SQL, or configure an existing public readable table.';
    if (kind === 'rpc' && ['PGRST202','42883'].includes(code)) return 'Apply the supplied health-function SQL in the same Supabase project, then retry. The function may be missing from the Data API schema cache.';
    return 'Verify SUPABASE_URL is the project HTTPS origin and the Data API exposes the public schema. The default probe also requires the supplied health-function SQL.';
  }
  if (status === 401 || status === 403) return 'Verify the project publishable/anon key and health-function EXECUTE permission. Do not substitute an admin key or disable RLS.';
  return '';
}

function redisRequest(env) {
  const url = new URL(origin(env, 'UPSTASH_REDIS_REST_URL'));
  const token = credential(env, ['UPSTASH_REDIS_REST_TOKEN']);
  return {url, options: {method: 'POST', headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify(['PING'])}, validate: data => data && !data.error && data.result === 'PONG'};
}

async function smallJson(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new ProbeError('empty response');
  const chunks = []; let bytes = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.byteLength;
      if (bytes > MAX_RESPONSE_BYTES) throw new ProbeError('response too large');
      chunks.push(Buffer.from(part.value));
    }
  } finally { await reader.cancel().catch(() => {}); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new ProbeError('invalid JSON response'); }
}

async function probe(service, requestFactory, {env, fetchImpl, sleep, timeoutMs}) {
  let request;
  try { request = requestFactory(env); }
  catch (error) { return {service, ok: false, attempts: 0, reason: error instanceof ProbeError ? error.code : 'configuration error'}; }
  const started = Date.now();
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let failure;
    try {
      const response = await fetchImpl(request.url, {...request.options, redirect: 'error', cache: 'no-store', signal: controller.signal});
      if (!response.ok) {
        let code = '';
        try { const body = await smallJson(response); if (service === 'Supabase' && SAFE_ERROR_CODES.has(body?.code)) code = body.code; } catch { /* Raw provider text is intentionally discarded. */ }
        throw new ProbeError(`HTTP ${response.status}${code ? ' / ' + code : ''}`, response.status === 429 || response.status >= 500, service === 'Supabase' ? supabaseHint(response.status, code, request.kind) : '');
      }
      const data = await smallJson(response);
      if (!request.validate(data)) throw new ProbeError('unexpected response');
      return {service, ok: true, attempts: attempt, durationMs: Date.now() - started};
    } catch (error) {
      // Never copy provider bodies, URLs, credentials or raw exception messages to logs.
      failure = error instanceof ProbeError ? error : new ProbeError(controller.signal.aborted ? 'request timed out' : 'network or redirect error', true);
    } finally { clearTimeout(timer); }
    if (!failure.retryable || attempt === MAX_ATTEMPTS) return {service, ok: false, attempts: attempt, reason: failure.code, ...(failure.hint ? {hint: failure.hint} : {}), durationMs: Date.now() - started};
    await sleep(1000 * 2 ** (attempt - 1));
  }
}

export async function checkInfrastructure({env = process.env, fetchImpl = fetch, sleep = ms => new Promise(r => setTimeout(r, ms)), timeoutMs = TIMEOUT_MS} = {}) {
  // A failed/misconfigured provider must not suppress the other provider's check.
  const results = await Promise.all([
    probe('Supabase', supabaseRequest, {env, fetchImpl, sleep, timeoutMs}),
    probe('Upstash Redis', redisRequest, {env, fetchImpl, sleep, timeoutMs})
  ]);
  return {ok: results.every(result => result.ok), results};
}

export function formatHealthSummary(report) {
  return ['## Sukoaa infrastructure health', '', '| Service | Result | Attempts |', '| --- | --- | --- |',
    ...report.results.map(r => `| ${r.service} | ${r.ok ? 'OK' : `FAILED: ${r.reason}`} | ${r.attempts} |`), '',
    ...report.results.filter(r => r.hint).map(r => `**${r.service}:** ${r.hint}`), '',
    'These are connectivity/query checks. They do not guarantee free-tier availability or resume paused/deleted databases.', ''].join('\n');
}

export async function main({env = process.env, fetchImpl = fetch, log = line => console.log(line), writeSummary = appendFile, sleep, timeoutMs} = {}) {
  const report = await checkInfrastructure({env, fetchImpl, sleep, timeoutMs});
  for (const result of report.results) {
    log(`${result.service}: ${result.ok ? 'OK' : `FAILED (${result.reason})`} — ${result.attempts} attempt(s)`);
    if (result.hint) log(`${result.service}: ${result.hint}`);
  }
  if (env.GITHUB_STEP_SUMMARY) {
    try { await writeSummary(env.GITHUB_STEP_SUMMARY, formatHealthSummary(report)); }
    catch { log('Could not write GitHub run summary.'); return 1; }
  }
  return report.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exitCode = await main(); }
  catch { console.error('Infrastructure health check failed unexpectedly.'); process.exitCode = 1; }
}
