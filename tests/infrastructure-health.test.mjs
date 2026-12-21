import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {checkInfrastructure, main, formatHealthSummary} from '../scripts/check-infrastructure-health.mjs';

const env = {
  SUPABASE_URL: 'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_value',
  UPSTASH_REDIS_REST_URL: 'https://example.upstash.io', UPSTASH_REDIS_REST_TOKEN: 'redis-test-token'
};
const json = (value, status = 200) => new Response(JSON.stringify(value), {status});
const success = async url => new URL(url).hostname.endsWith('supabase.co') ? json(1) : json({result:'PONG'});
const check = options => checkInfrastructure({env, sleep: async () => {}, ...options});
const legacyKey = role => `${Buffer.from('{}').toString('base64url')}.${Buffer.from(JSON.stringify({role})).toString('base64url')}.test-signature`;

test('healthy default probes execute the dedicated database function and Redis PING', async () => {
  const calls=[];
  const report=await check({fetchImpl: async (url, options) => {calls.push({url:new URL(url),options});return success(url);}});
  assert.equal(report.ok,true);assert.equal(calls.length,2);
  const db=calls.find(c=>c.url.hostname.endsWith('supabase.co'));
  assert.equal(db.url.pathname,'/rest/v1/rpc/sukoaa_healthcheck');assert.equal(db.url.search,'');
  assert.equal(db.options.method,'GET');assert.equal(db.options.headers.apikey,env.SUPABASE_PUBLISHABLE_KEY);
  assert.equal(db.options.headers.Authorization,undefined);assert.equal(db.options.cache,'no-store');assert.equal(db.options.redirect,'error');
  const redis=calls.find(c=>c.url.hostname.endsWith('upstash.io'));
  assert.equal(redis.options.method,'POST');assert.deepEqual(JSON.parse(redis.options.body),['PING']);
  assert.equal(redis.options.headers.Authorization,'Bearer '+env.UPSTASH_REDIS_REST_TOKEN);
});

test('a public ID row works without returning it in the health report', async () => {
  const report=await check({env:{...env,SUPABASE_HEALTHCHECK_TABLE:'releases'},fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?json([{id:'public-id-1'}]):success(url)});
  assert.equal(report.ok,true);assert.ok(!JSON.stringify(report).includes('public-id-1'));
});

test('both missing configurations fail instead of reporting skipped checks as healthy', async () => {
  let calls=0;const report=await check({env:{},fetchImpl:async()=>{calls++;throw new Error('should not run');}});
  assert.equal(report.ok,false);assert.equal(calls,0);assert.equal(report.results.length,2);
  assert.ok(report.results.every(r=>!r.ok&&r.attempts===0));
});

test('missing Supabase configuration still permits a Redis probe', async () => {
  let calls=0;const report=await check({env:{...env,SUPABASE_URL:''},fetchImpl:async()=>{calls++;return json({result:'PONG'});}});
  assert.equal(calls,1);assert.equal(report.results[0].ok,false);assert.equal(report.results[1].ok,true);
});

test('HTTP authentication errors fail immediately without exposing the response body', async () => {
  let dbCalls=0;
  const report=await check({fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('supabase.co')){dbCalls++;return json({error:'LEAK '+env.SUPABASE_PUBLISHABLE_KEY},401);}
    return success(url);
  }});
  assert.equal(dbCalls,1);assert.equal(report.ok,false);assert.equal(report.results[0].reason,'HTTP 401');
  assert.ok(!JSON.stringify(report).includes('LEAK'));
});

test('transient failure retries a read and recovers with bounded backoff', async () => {
  let calls=0;const delays=[];
  const report=await check({sleep:async ms=>delays.push(ms),fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('supabase.co')&&++calls===1)return json({},503);
    return success(url);
  }});
  assert.equal(report.ok,true);assert.equal(report.results[0].attempts,2);assert.deepEqual(delays,[1000]);
});

test('persistent provider failure has exactly three attempts and does not hide the other result', async () => {
  let calls=0;const report=await check({fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('upstash.io')){calls++;return json({error:'offline'},503);}
    return success(url);
  }});
  assert.equal(calls,3);assert.equal(report.ok,false);assert.equal(report.results[0].ok,true);assert.equal(report.results[1].reason,'HTTP 503');
});

test('throttling is bounded and cannot turn an exceeded quota into a green result', async () => {
  let calls=0;const delays=[];
  const report=await check({sleep:async ms=>delays.push(ms),fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('upstash.io')){calls++;return json({error:'quota'},429);}
    return success(url);
  }});
  assert.equal(report.ok,false);assert.equal(calls,3);assert.deepEqual(delays,[1000,2000]);
});

test('HTTP 200 with a Redis error or a missing PONG is a failure', async () => {
  for(const data of [{error:'quota'},{result:'OK'},{result:'PONG',error:'bad'}]){
    const report=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('upstash.io')?json(data):success(url)});
    assert.equal(report.results[1].ok,false);assert.equal(report.results[1].attempts,1);
  }
});

test('HTTP 200 HTML, invalid JSON and wrong table response shapes are not database success', async () => {
  for(const response of [()=>new Response('<html>login</html>'),()=>json({message:'maintenance'}),()=>json([{},{}]),()=>json([{notId:1}])]){
    const report=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?response():success(url)});
    assert.equal(report.results[0].ok,false);assert.equal(report.results[0].attempts,1);
  }
});

test('oversized provider bodies are rejected without copying them into reports', async () => {
  const report=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?json([{id:'x'.repeat(9000)}]):success(url)});
  assert.equal(report.results[0].reason,'response too large');
});

test('a hanging request times out, retries within bounds and still checks Redis', async () => {
  const report=await check({timeoutMs:5,fetchImpl:async (url,options)=>{
    if(new URL(url).hostname.endsWith('upstash.io'))return success(url);
    return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('sensitive timeout details')),{once:true}));
  }});
  assert.equal(report.results[0].reason,'request timed out');assert.equal(report.results[0].attempts,3);assert.equal(report.results[1].ok,true);
});

test('timeout also covers a stalled response body after HTTP headers arrive', async () => {
  const report=await check({timeoutMs:5,fetchImpl:async (url,options)=>{
    if(new URL(url).hostname.endsWith('upstash.io'))return success(url);
    return new Response(new ReadableStream({start(controller){options.signal.addEventListener('abort',()=>controller.error(new Error('stalled body')),{once:true});}}));
  }});
  assert.equal(report.results[0].reason,'request timed out');assert.equal(report.results[0].attempts,3);
});

test('legacy anon JWT is supported but secret and service-role keys are rejected', async () => {
  const anon=legacyKey('anon');let auth;
  const report=await check({env:{...env,SUPABASE_PUBLISHABLE_KEY:'',SUPABASE_ANON_KEY:anon},fetchImpl:async (url,options)=>{
    if(new URL(url).hostname.endsWith('supabase.co')){auth=options.headers.Authorization;assert.equal(options.headers.apikey,anon);}
    return success(url);
  }});
  assert.equal(report.ok,true);assert.equal(auth,'Bearer '+anon);
  for(const key of ['sb_secret_example',legacyKey('service_role'),'random-invalid-key']){
    const r=await check({env:{...env,SUPABASE_PUBLISHABLE_KEY:key},fetchImpl:success});
    assert.equal(r.results[0].ok,false);assert.equal(r.results[0].attempts,0);assert.equal(r.results[1].ok,true);
  }
});

test('credentials are never sent to non-HTTPS origins, query URLs or path URLs', async () => {
  for(const bad of ['http://example.supabase.co','https://user:pass@example.supabase.co','https://example.supabase.co/path','https://example.supabase.co?token=bad','https://example.supabase.co#secret','not-a-url']){
    let calls=0;
    const r=await check({env:{...env,SUPABASE_URL:bad},fetchImpl:async url=>{calls++;return success(url);}});
    assert.equal(calls,1);assert.equal(r.results[0].attempts,0);assert.equal(r.results[1].ok,true);
  }
});

test('table override remains a single identifier rather than an arbitrary API route', async () => {
  let path;
  const report=await check({env:{...env,SUPABASE_HEALTHCHECK_TABLE:'public_catalogue'},fetchImpl:async url=>{if(new URL(url).hostname.endsWith('supabase.co')){path=new URL(url).pathname;return json([]);}return success(url);}});
  assert.equal(report.ok,true);assert.equal(path,'/rest/v1/public_catalogue');
  for(const table of ['rpc/do_something','releases?select=*','../users','releases;drop table x']){
    const r=await check({env:{...env,SUPABASE_HEALTHCHECK_TABLE:table},fetchImpl:success});assert.equal(r.results[0].attempts,0);
  }
});

test('raw network exceptions, keys and provider URLs stay out of logs and summaries', async () => {
  const logs=[];const summaries=[];
  const code=await main({env:{...env,GITHUB_STEP_SUMMARY:'/fake/summary'},fetchImpl:async()=>{throw new Error(Object.values(env).join(' '));},sleep:async()=>{},log:line=>logs.push(line),writeSummary:async (_,body)=>summaries.push(body)});
  assert.equal(code,1);
  const output=logs.join('\n')+summaries.join('\n');
  for(const secret of Object.values(env))assert.ok(!output.includes(secret));
  assert.ok(output.includes('Supabase'));assert.ok(output.includes('Upstash Redis'));
});

test('a successful run returns zero and writes one safe GitHub summary', async () => {
  const output=[];
  const code=await main({env:{...env,GITHUB_STEP_SUMMARY:'/fake/summary'},fetchImpl:success,log:()=>{},writeSummary:async (path,body)=>output.push({path,body})});
  assert.equal(code,0);assert.equal(output.length,1);assert.ok(output[0].body.includes('| Supabase | OK | 1 |'));
  assert.ok(!output[0].body.includes(env.SUPABASE_URL));
});

test('summary-writing failure does not claim successful completion', async () => {
  const code=await main({env:{...env,GITHUB_STEP_SUMMARY:'/bad/path'},fetchImpl:success,log:()=>{},writeSummary:async()=>{throw new Error('private path');}});
  assert.equal(code,1);
});

test('running CLI without configuration exits nonzero without network or inherited credentials', () => {
  const result=spawnSync(process.execPath,['scripts/check-infrastructure-health.mjs'],{cwd:new URL('../',import.meta.url),env:{PATH:process.env.PATH},encoding:'utf8',timeout:5000});
  assert.equal(result.status,1);assert.match(result.stdout,/Supabase: FAILED/);assert.match(result.stdout,/Upstash Redis: FAILED/);
});

test('workflow has a manual trigger and tests pull requests without passing provider credentials', () => {
  const workflow=readFileSync(new URL('../.github/workflows/infrastructure-health.yml',import.meta.url),'utf8');
  assert.match(workflow,/cron: '17 3,15 \* \* \*'/);assert.match(workflow,/workflow_dispatch:/);
  assert.match(workflow,/permissions:\n  contents: read/);assert.match(workflow,/persist-credentials: false/);
  assert.match(workflow,/if: github.event_name == 'schedule' \|\| github.event_name == 'workflow_dispatch'/);
  assert.ok(!workflow.includes('pull_request_target'));assert.ok(!workflow.includes('continue-on-error'));
});

test('default RPC accepts only the integer health result, not a table result or a lookalike', async () => {
  for(const data of [[],[1],[{id:1}],{result:1},'1',true,0,null]){
    const r=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?json(data):success(url)});
    assert.equal(r.results[0].ok,false);assert.equal(r.results[0].reason,'unexpected response');
  }
});

test('missing RPC reports PGRST202 and a setup hint without pretending the database is healthy', async () => {
  let dbCalls=0;
  const report=await check({fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('supabase.co')){dbCalls++;return json({code:'PGRST202',message:'LEAK '+env.SUPABASE_PUBLISHABLE_KEY,hint:env.UPSTASH_REDIS_REST_TOKEN},404);}
    return success(url);
  }});
  assert.equal(report.ok,false);assert.equal(dbCalls,1);assert.equal(report.results[1].ok,true);
  assert.equal(report.results[0].reason,'HTTP 404 / PGRST202');assert.match(report.results[0].hint,/health-function SQL/);
  assert.ok(!JSON.stringify(report).includes('LEAK'));assert.ok(!JSON.stringify(report).includes(env.UPSTASH_REDIS_REST_TOKEN));
});

test('missing explicit table reports PGRST205 and does not silently fall back to a shallow health URL', async () => {
  const paths=[];
  const report=await check({env:{...env,SUPABASE_HEALTHCHECK_TABLE:'releases'},fetchImpl:async url=>{
    if(new URL(url).hostname.endsWith('supabase.co')){paths.push(new URL(url).pathname);return json({code:'PGRST205',details:'private schema details'},404);}
    return success(url);
  }});
  assert.equal(report.results[0].reason,'HTTP 404 / PGRST205');assert.match(report.results[0].hint,/Clear SUPABASE_HEALTHCHECK_TABLE/);
  assert.deepEqual(paths,['/rest/v1/releases']);assert.equal(report.ok,false);assert.equal(report.results[1].ok,true);
});

test('generic HTTP 404 explains URL and Data API checks without printing arbitrary provider content', async () => {
  const report=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?new Response('<html>LEAK '+env.SUPABASE_PUBLISHABLE_KEY+'</html>',{status:404}):success(url)});
  assert.equal(report.results[0].reason,'HTTP 404');assert.match(report.results[0].hint,/SUPABASE_URL/);
  assert.ok(!formatHealthSummary(report).includes('LEAK'));
});

test('only allowlisted machine error codes reach output', async () => {
  for(const code of [env.SUPABASE_PUBLISHABLE_KEY,'PGRST202\n::error::injected','ARBITRARY',null]){
    const report=await check({fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?json({code,message:'private'},404):success(url)});
    assert.equal(report.results[0].reason,'HTTP 404');assert.ok(!JSON.stringify(report).includes('private'));
  }
});

test('empty explicit table remains a successful real database query', async () => {
  const report=await check({env:{...env,SUPABASE_HEALTHCHECK_TABLE:'releases'},fetchImpl:async url=>new URL(url).hostname.endsWith('supabase.co')?json([]):success(url)});
  assert.equal(report.ok,true);
});

test('the setup SQL creates only a constant-result invoker function and restricted execution grants', () => {
  const sql=readFileSync(new URL('../supabase/migrations/202612210001_infrastructure_healthcheck.sql',import.meta.url),'utf8');
  assert.match(sql,/security invoker/i);assert.match(sql,/as \$\$ select 1; \$\$/i);
  assert.match(sql,/revoke all on function public\.sukoaa_healthcheck\(\) from public/i);
  assert.match(sql,/grant execute on function public\.sukoaa_healthcheck\(\) to anon, authenticated/i);
  assert.ok(!/security definer|disable row level|create table|drop table/i.test(sql));
});
