# Scheduled infrastructure health

The workflow calls `public.sukoaa_healthcheck()` in PostgreSQL and sends a Redis `PING` through Upstash REST. The function returns only the integer `1` and reads no application tables. It runs independently of website visits, the application server and your computer. The recurring probes change no database rows or Redis keys. One initial SQL setup creates a constant-result function with narrowly scoped execution permission.

The first version assumed the live project had the `releases` table from the supplied source schema. A live database can differ. HTTP 404 alone does not prove inactivity or a bad key: it can indicate a missing table/function, a schema-cache issue, an unavailable Data API route or a wrong project URL. Version 2 removes that business-table dependency by default and reports allowlisted PostgREST error codes with fixed troubleshooting hints. No raw provider message, details, row ID, URL or credential is logged.

## One-time activation

1. Extract this update into the existing project root containing `package.json`. Merge the `.github`, `scripts`, `tests` and `docs` directories.
2. In the same Supabase project as your `SUPABASE_URL`, open **SQL Editor**, paste the entire `supabase/migrations/202612210001_infrastructure_healthcheck.sql` file and click **Run**. The companion Notepad file contains identical SQL. Then verify `select public.sukoaa_healthcheck();` returns `1`. Leave the GitHub Actions variable `SUPABASE_HEALTHCHECK_TABLE` empty (or remove it) to use this default RPC. The SQL is repeatable, uses SECURITY INVOKER and grants only execution of this constant function; it does not grant access to your application tables.

   If the project is paused, resume it before applying the SQL.  Check that your Upstash database is active; a deleted/archived database needs provider recovery first.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Add these values from your existing provider dashboards:

| Repository secret | Value |
| --- | --- |
| `SUPABASE_URL` | Project origin such as `https://your-project.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key beginning `sb_publishable_` |
| `UPSTASH_REDIS_REST_URL` | Upstash HTTPS REST origin, not a `redis://` URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token with permission to run `PING` |

Vercel environment variables are not automatically available to GitHub Actions. Copy the required values into GitHub's repository Secrets. Do not put their values into the workflow file or commit them.

For a legacy Supabase project, set `SUPABASE_ANON_KEY` instead of `SUPABASE_PUBLISHABLE_KEY`. Use the legacy `anon` key, not the service-role key. When both are set, the publishable key takes precedence. New publishable keys are sent using the `apikey` header; a legacy anon JWT also receives the appropriate bearer header.

4. Commit and push the update to the repository's **default branch** (normally `main`). Scheduled workflows run from that branch.
5. Open **Actions → Infrastructure health → Run workflow**, choose the default branch, and run once. The job should pass both its offline test step and its provider check step. Open the run summary to confirm **Supabase: OK** and **Upstash Redis: OK**. A successful unit-test step alone does not prove the live connections work.

After activation, the cron expression `17 3,15 * * *` runs at approximately **08:47 and 20:47 India time** daily. GitHub schedules use UTC here. Pushes and pull requests affecting the probe files run the offline tests without calling the live services. Only scheduled and manually dispatched runs receive provider credentials for the live step. No additional email, chat or issue notifier is configured; GitHub's normal workflow notification preferences apply.

## Commands

```sh
node --test tests/infrastructure-health.test.mjs
node scripts/check-infrastructure-health.mjs
```

Use Node 24. The first command needs no credentials and no network. The second needs the four environment values above; on GitHub, the workflow supplies them. It exits nonzero if either service fails. There is no npm install, new application dependency or Vercel deployment required for this workflow. The health tests are run by this workflow separately from the existing platform test runner.

## Failure handling

- Each provider is checked independently, so a Supabase failure does not suppress the Redis request.
- Each attempt has a 12-second deadline covering headers and body. Network failures, HTTP 429 and HTTP 5xx receive at most three attempts, with one- and two-second backoff delays.
- Authentication, missing-table, invalid-body and configuration errors fail promptly. HTTP 200 alone is not success: the default Supabase RPC must return the integer `1` and Redis must return `PONG` without an error. An explicitly configured table probe validates its bounded row-array shape.
- Responses are bounded to 8 KiB. Logs and GitHub summaries contain service names, fixed failure categories and attempt counts, without provider bodies, row IDs, URLs or key values. Redirects are not followed with credentials.
- The job has a five-minute overall timeout, read-only repository permissions and no persisted checkout credentials. The only provider error text retained is an allowlisted machine code, such as PGRST202; human-facing hints come from fixed local strings.

| Failure | Check |
| --- | --- |
| Missing configuration | Repository Secrets; values set only in Vercel will not reach this job |
| HTTP 401 or 403 | Correct project key/token, active database, table grant and RLS configuration |
| HTTP 404 / PGRST202 | Run the supplied SQL in the correct project, allow the schema reload to finish, verify `public` is exposed by the Data API, and retry |
| HTTP 404 / PGRST205 | An explicit table override is unavailable; clear it to use the setup RPC, or choose a genuinely existing readable table |
| HTTP 404 without a recognized code | Verify the project origin and Data API configuration; a wrong host/path can also return 404 |
| HTTP 429 | Provider quota; repeating health checks cannot remove quota exhaustion |
| HTTP 5xx / timeout | Provider status, paused project, network reachability and resource status |
| Unexpected response | Correct REST endpoint and supported response; do not weaken validation merely to turn the check green |

Optional compatibility mode: if your deployed schema intentionally uses a publicly readable table with an `id` column, set **Settings → Secrets and variables → Actions → Variables → `SUPABASE_HEALTHCHECK_TABLE`** to its simple table name. RLS remains in force. Do not select private user/account tables or broaden permissions just to make this check pass.

## Scope and reliability

These checks generate a real, small database read and a Redis connection command. They can help reduce free-tier inactivity, but provider classification and free-plan availability are not guaranteed. They do not automatically resume a paused project, restore an archived/deleted database, upgrade plans or bypass quotas.

GitHub scheduled jobs can be delayed or dropped. In a public repository, GitHub can disable schedules after 60 days without repository activity. Keep an eye on the last successful scheduled run; running jobs is not a substitute for an availability guarantee. For a service requiring uninterrupted availability, use a provider plan and monitoring arrangement that support that requirement.

## Validation for this update

- Node 24.24.0 syntax check passed.
- 28 offline tests passed, including transport contracts, failure isolation, bounded retries, quota failures, stalled-response timeouts, malformed/oversized responses, legacy/new key handling and secret redaction.
- Workflow YAML parsed and its schedule and permission settings were checked.
- PostgreSQL WASM verified repeatable SQL setup, the constant return for anon/authenticated roles, denied execution for an unrelated role, unchanged denial of private-table reads and SECURITY INVOKER/stable function metadata.
- No live provider credentials were available for validation. A real successful manual GitHub run is still required after activation. The full application build was not rerun because this update adds an independent workflow and Node scripts without changing application code or dependencies.

## Official references

- [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
- [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)
- [Upstash Redis FAQ](https://upstash.com/docs/redis/help/faq)
- [GitHub scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
