export function SqlDeepDive({id}:{id:string}){
 if(id==='query-optimization')return <section><h2>A practical optimization workflow</h2><ol><li><strong>Capture the real symptom.</strong> Record endpoint latency, query frequency, data size and parameter values. A slow network request may include pool waits, serialization and application work.</li><li><strong>Read the plan.</strong> Start at the scan nodes, follow joins and sorts, and compare estimated rows with actual rows. A large mismatch is a clue to inspect statistics and data distribution.</li><li><strong>Choose one change.</strong> Reduce unnecessary rows or columns, correct join cardinality, use a suitable index or replace deep OFFSET pagination with a keyset when the interface supports it.</li><li><strong>Measure again.</strong> Compare equivalent workloads and results, including warm and cold caches. Watch write cost, index size and tail latency, not just one fast run.</li></ol><div className="sc-table-wrap" tabIndex={0} role="region" aria-label="Query plan terms"><table><thead><tr><th>Plan term</th><th>How to read it</th></tr></thead><tbody><tr><td>Seq Scan</td><td>Reads table rows; often sensible for small tables or broad results.</td></tr><tr><td>Index Scan</td><td>Uses an index to locate candidates; scattered row fetches may still cost I/O.</td></tr><tr><td>Rows and loops</td><td>Actual rows and times on repeated nodes are per loop; consider loop count.</td></tr><tr><td>Cost</td><td>Planner estimates in relative units, not elapsed milliseconds.</td></tr><tr><td>Buffers and sort</td><td>Inspect cache hits, reads and disk spills alongside row counts.</td></tr></tbody></table></div><pre><code>{`-- A read-only example; ANALYZE really executes it.
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM orders
WHERE customer_id = 1
ORDER BY created_at, id;

-- Refresh planner statistics after substantial data changes.
ANALYZE orders;`}</code></pre><p>A partial index only covers rows satisfying its predicate. An expression index can help a matching expression. Both need workload evidence. Functions or casts applied to filtered columns may prevent a plain index from fitting the query; a half-open timestamp range often expresses the same requirement more directly.</p><p className="sc-note">Never treat EXPLAIN ANALYZE as a harmless preview of an UPDATE or DELETE. It performs the operation. Rollback cannot undo every effect, including external actions and consumed sequence values. Rehearse in an appropriate test environment.</p></section>;
 if(id==='concurrency')return <section><h2>What changes when two requests arrive together?</h2><p>Both requests can read stock = 1 before either writes. A separate unconditional update can oversell or lose an update. Put the stock condition in the update, inspect RETURNING, and decide what the application should do when no row is returned.</p><div className="sc-table-wrap" tabIndex={0} role="region" aria-label="PostgreSQL isolation choices"><table><thead><tr><th>Isolation</th><th>What to understand</th></tr></thead><tbody><tr><td>Read Committed</td><td>Default PostgreSQL isolation. Each statement sees a snapshot when that statement begins; later statements can see newer committed data.</td></tr><tr><td>Repeatable Read</td><td>A stable transaction snapshot. In PostgreSQL it prevents phantom reads, but some cross-row anomalies remain possible.</td></tr><tr><td>Serializable</td><td>Committed transactions behave as though run serially. Applications must handle serialization failures and retry whole transactions when appropriate.</td></tr></tbody></table></div><p>For multi-row rules, reason about constraints, SELECT FOR UPDATE, lock order and isolation together. Avoid holding locks while waiting for user input or remote APIs. Deadlocks can still occur; use bounded retries with idempotent side effects.</p><p className="sc-note">The browser practice has one connection. It demonstrates conditional writes and version checks, but cannot establish behavior under simultaneous clients. Use two server sessions and a deliberate schedule to test races.</p></section>;
 if(id==='backend-integration')return <section><h2>How an application calls PostgreSQL</h2><p>A browser sends an API request. The backend authenticates the caller, checks authorization, acquires a database connection, binds values, runs SQL and returns a deliberate response. A parameter is a value; it is not permission to read that customer’s records.</p><pre><code>{`// Backend JavaScript with node-postgres (pg).
// DATABASE_URL stays on the server; use your approved secret setup.
import pg from 'pg';
const pool = new pg.Pool(); // Uses standard PostgreSQL connection settings.

export async function ordersFor(authorizedCustomerId) {
  const result = await pool.query(
    "SELECT id, total_cents FROM sql_school.orders WHERE customer_id = $1 ORDER BY id",
    [authorizedCustomerId]
  );
  return result.rows;
}`}</code></pre><p>The server must derive or validate authorizedCustomerId against the signed-in caller. Never accept it as proof of access merely because it came from a request. Choose explicit result columns, validate input types and bound result sizes.</p><details><summary>Use one pool client for a transaction</summary><pre><code>{`const client = await pool.connect();
try {
  await client.query('BEGIN');
  const result = await client.query(
    'UPDATE sql_school.products SET stock = stock - 1 WHERE id = $1 AND stock >= 1 RETURNING id',
    [productId]
  );
  if (!result.rowCount) throw new Error('Product unavailable');
  // Add other database writes here using the same client.
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}`}</code></pre><p>This is a transaction pattern for an already configured backend, not a complete checkout service. Add authentication, request validation, error mapping, an idempotency design and appropriate timeout/retry handling before using it in an application.</p></details><p>Keep pool limits consistent with database capacity and the number of application instances. Set timeouts, release clients on every path, and observe wait time as well as query duration. A transaction must use the same acquired client throughout.</p><a href="https://node-postgres.com/features/queries">Read node-postgres parameterized query guidance</a><p><a href="https://node-postgres.com/features/transactions">Read node-postgres transaction guidance</a></p></section>;
 if(id==='reporting-project')return <section><h2>Defend the project like an engineer</h2><ol><li><strong>State the contract:</strong> one customer per output row, paid orders only, whole cents, UTC month boundaries, zero for no paid orders.</li><li><strong>Show the failure:</strong> joining order totals to items repeats order 101. The wrong paid sum is 15,400 cents; the correct order sum is 9,500 cents.</li><li><strong>Test counterexamples:</strong> no orders, multiple orders, tied timestamps, changed product prices, cancellation and a newly added customer.</li><li><strong>Reconcile:</strong> compare item totals with order totals per order, then investigate any difference before presenting revenue.</li><li><strong>Discuss scale:</strong> inspect representative plans, choose pagination deliberately and benchmark indexes against the read/write workload.</li></ol><p>For real billing, define refunds, discounts, taxes, currencies and accounting dates before extending the metric. Do not silently sum amounts in different currencies.</p><a className="sc-button" href="/learn/sql/project.zip" download>Download schema, reports, checks and handbook</a></section>;
 return null;
}
