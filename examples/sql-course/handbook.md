# SQL and PostgreSQL: a practical learning handbook

Reviewed 2026-12-04. Start at https://www.sukoaa.com/learn/sql for animations, captioned videos and browser practice.

Prerequisites: a browser, short text input and basic arithmetic. Start with lessons 1–6; study the later application and optimization lessons after you can explain joins and grouped results.

The shop dataset is fictional, resets each browser run, and stores money in whole cents. Production work also needs authorization, backups, monitoring, realistic performance tests and safe migrations.

## Tables, SQL and your first query

Read rows and columns, distinguish SQL from PostgreSQL, and select only the fields you need.

Mental model: A table is a labeled register: each row is one recorded thing and each column describes one property.

Real use: Product lists, customer records and report endpoints all begin with choosing the correct table and row meaning.

### Read a table without changing it

SQL is the language for querying and changing relational data. PostgreSQL is a database system that understands SQL and adds its own capabilities. SELECT reads a result; it does not automatically change the stored table. A query result is not ordered unless you ask for an order.

1. Start with stored rows: Each product has its own ID, title, price and stock.
2. Choose columns: SELECT id, title keeps only those columns in the result.
3. Choose order: ORDER BY id makes the displayed order deterministic.
4. Return a result: All four products remain stored. The query returned a projection.

```sql
SELECT id, title FROM products ORDER BY id;
```

Take care:
- Prefer explicit columns in API queries so response shape is deliberate.
- An ID identifies a row; it is not a promise that rows are physically stored in ID order.

### Name calculated output clearly

An alias names an output column. It does not rename the stored column. We store whole cents in this sample: 1200 cents means 12.00 units, avoiding floating-point money arithmetic. A real system chooses an appropriate currency and numeric representation.

1. Locate the row: id = 1 selects Notebook.
2. Calculate: For this row, stock times two is 10.
3. Apply aliases: The result column names become product and double_stock.
4. Keep storage unchanged: The stored stock is still 5, not 10.

```sql
SELECT title AS product, stock * 2 AS double_stock FROM products WHERE id = 1;
```

Take care:
- Aliases describe returned columns; UPDATE changes stored data.
- Do not use binary floating point casually for exact monetary amounts.

### Practice

Return only product titles in alphabetical order.

Hint: Use ORDER BY on the text column.

```sql
SELECT title FROM products ORDER BY title;
```

ORDER BY title defines alphabetical ordering for this fixture. In general, text order follows the database collation.

### Interview scenarios

**Foundation: Does SELECT change the table?**

A normal SELECT reads a result. It can choose columns, filter rows and calculate values without changing the stored rows.

Follow-up: Is the returned row order guaranteed?

Only an explicit ORDER BY defines an order; physical storage and a previous run are not a contract.

**Applied: An API starts returning a new field after a schema change. What might cause it?**

A SELECT * query can change shape when columns are added. Choose response columns explicitly and map them to a documented API response.

Follow-up: Does explicit selection solve authorization?

No. The server must also restrict which rows and columns the caller may access.

**Senior: How do you define the grain of a query?**

State what one output row represents before writing joins or aggregates. A product list has one row per product; an order-item report has a different grain.

Follow-up: What will you verify?

Check primary keys, join cardinality and result uniqueness with representative data, including missing and multiple matches.

Sources:
- PostgreSQL: SQL tutorial: https://www.postgresql.org/docs/current/tutorial-sql.html

---

## Filtering, sorting and pagination

Use WHERE, boolean conditions and deterministic paging.

Mental model: A shop assistant first selects suitable items, then arranges them and takes the requested page.

Real use: Search screens, in-stock product filters and order-history endpoints.

### Keep only matching rows

WHERE keeps rows where the condition is true. AND requires both conditions; OR requires at least one. Parentheses make mixed conditions readable. The animation describes logical results, not the physical query plan.

1. Input products: Four products are available to inspect.
2. Check stock: Bag has zero stock and fails the stock condition.
3. Check price: Lamp costs 3500 cents and fails the price condition.
4. Return matching rows: Both required conditions are true for Notebook and Pen.

```sql
SELECT title, stock FROM products WHERE stock > 0 AND price_cents < 2000 ORDER BY id;
```

Take care:
- Parenthesize mixed AND/OR conditions.
- WHERE is not a replacement for verified tenant or user authorization.

### Sort with a stable tie-breaker

A page needs a deterministic order. ORDER BY price_cents, id breaks ties by ID. OFFSET can become expensive or unstable as data changes; keyset pagination continues after a previously returned ordering key.

1. Sort by price and ID: The ascending order is Pen, Notebook, Bag, Lamp.
2. Choose the cursor: The previous page ended at price 1200, id 1.
3. Continue after it: Rows greater than the cursor key remain.
4. Limit the result: LIMIT 2 returns the next two rows in this order.

```sql
SELECT id, title FROM products WHERE (price_cents, id) > (1200, 1) ORDER BY price_cents, id LIMIT 2;
```

Take care:
- Keep cursor comparison and ORDER BY consistent, including NULL and direction rules.
- Keyset pagination changes access patterns; it does not provide a snapshot of changing data automatically.

### Practice

List the two cheapest in-stock products, breaking price ties by ID.

Hint: Filter first logically, then order by price and ID.

```sql
SELECT title FROM products WHERE stock > 0 ORDER BY price_cents, id LIMIT 2;
```

The stock filter excludes Bag; the explicit ordering makes Pen and Notebook the first two rows.

### Interview scenarios

**Foundation: Why can LIMIT return surprising rows?**

Without ORDER BY the database can choose any convenient row order. LIMIT restricts the number, not which business ordering is intended.

Follow-up: How do you handle ties?

Add a unique tie-breaker, such as id, to the sorting key.

**Applied: The order-history page gets slower at large page numbers. What do you inspect?**

Look at the plan, row counts and OFFSET depth. Consider a keyset cursor over a stable indexed ordering key when sequential navigation fits the product.

Follow-up: What happens if dates tie?

Include a unique ID in both the ORDER BY and cursor comparison.

**Senior: Can keyset pagination guarantee an unchanged dataset across requests?**

No. New inserts, updates and deletes can still affect subsequent pages. Define the consistency requirement and use a version or snapshot strategy when it is actually needed.

Follow-up: What do you test?

Ties, concurrent writes, null ordering, forward/backward navigation, and whether the cursor can escape the caller’s scope.

Sources:
- PostgreSQL: SELECT: https://www.postgresql.org/docs/current/sql-select.html

---

## NULL, CASE and missing values

Handle unknown values explicitly and distinguish NULL from empty text or zero.

Mental model: A blank form field can mean unknown; it is not automatically the number zero.

Real use: Optional addresses, missing profile data, unpaid totals and user-facing fallback labels.

### Test for missing values

NULL represents a missing or unknown value. Equality with NULL is not a true/false shortcut: use IS NULL or IS NOT NULL. An empty string is a real text value and differs from NULL.

1. Read customers: Dev has no recorded city.
2. Apply IS NULL: Known city values do not match the missing-value condition.
3. Keep the unknown row: Only Dev remains.
4. Do not invent a city: The query reports missing data, not an assumed location.

```sql
SELECT name FROM customers WHERE city IS NULL ORDER BY id;
```

Take care:
- column = NULL is not the missing-value test.
- NOT IN can produce unknown results when its subquery contains NULL; understand the semantics before using it.

### Use COALESCE and CASE deliberately

COALESCE returns the first non-NULL argument. CASE selects a value according to conditions. They are SQL expressions, not evidence that the underlying data has been repaired.

1. Missing city: Dev has NULL in the stored city column.
2. Choose display fallback: COALESCE substitutes a label in the result.
3. Classify with CASE: The missing city produces incomplete.
4. Keep the distinction: Display fallback does not overwrite the stored NULL.

```sql
SELECT name, COALESCE(city, 'Not supplied') AS city_label, CASE WHEN city IS NULL THEN 'incomplete' ELSE 'ready' END AS profile FROM customers ORDER BY id;
```

Take care:
- Do not replace unknown numeric values with zero unless that matches the domain.
- NULLIF can prevent division by zero, but you still need to define what the missing result means.

### Practice

Return customers who supplied a city.

Hint: Use IS NOT NULL rather than != NULL.

```sql
SELECT name FROM customers WHERE city IS NOT NULL ORDER BY id;
```

A known value passes IS NOT NULL; Dev’s missing city does not.

### Interview scenarios

**Foundation: Are NULL, empty text and zero the same?**

No. NULL is missing or unknown, empty text is a text value, and zero is a numeric value. Compare or substitute them only according to the business meaning.

Follow-up: Does COUNT(city) count NULLs?

No. COUNT(*) counts rows; COUNT(city) counts non-NULL city values.

**Applied: Why did NOT IN unexpectedly return no rows?**

A NULL in the compared set can make the predicate unknown. If the intent is absence of a matching row, a correctly correlated NOT EXISTS often expresses it more clearly.

Follow-up: Is replacement always equivalent?

No. Confirm the intended NULL semantics and compare boundary cases before rewriting.

**Senior: Should an analytics pipeline turn all missing revenue into zero?**

Only when missing truly means no revenue. Unknown ingestion, unavailable rates or incomplete transactions need a separate state; replacing them with zero can distort decisions.

Follow-up: What would you measure?

Missingness by source and time, downstream denominator changes, and whether reported totals separate known zero from unknown.

Sources:
- PostgreSQL: Comparison functions: https://www.postgresql.org/docs/current/functions-comparison.html
- PostgreSQL: Conditional expressions: https://www.postgresql.org/docs/current/functions-conditional.html

---

## Everyday text, number and date functions

Use common functions without losing meaning, units or time-zone boundaries.

Mental model: A function is a small transformation: trim a label, round a displayed amount, or group a timestamp into a month.

Real use: Cleaned search labels, price formatting, monthly reports and time-based filters.

### Clean and display text

TRIM removes boundary spaces and LOWER changes case. These operations can help display or comparison, but normalization rules vary by domain. Keep the original value when it has business or audit value.

1. Input label: Spaces and case are visible in the source.
2. Trim boundary spaces: TRIM removes leading and trailing spaces.
3. Normalize case: LOWER produces notebook for this example.
4. Return named outputs: The other expressions calculate length and split the email.

```sql
SELECT LOWER(TRIM('  Notebook  ')) AS cleaned, LENGTH('SQL') AS letters, SPLIT_PART('staff@example.test','@',2) AS domain;
```

Take care:
- LOWER(column) can need an expression index or a different design for indexed lookup.
- Case folding and collation are not identical across every language and dataset.

### Filter a time range precisely

Use a half-open range: start included, next boundary excluded. It avoids guessing the last fraction of a day. For real timestamps define the intended time zone; a reporting month is a business choice, not always UTC.

1. Four orders: Two are in January and two in February.
2. Include the start: January 1 is inside the requested interval.
3. Exclude the next boundary: February 1 belongs to the next interval.
4. Keep January rows: Orders 101 and 102 meet the timestamp range.

```sql
SELECT id FROM orders WHERE created_at >= TIMESTAMPTZ '2026-01-01 00:00:00+00' AND created_at < TIMESTAMPTZ '2026-02-01 00:00:00+00' ORDER BY id;
```

Take care:
- Do not convert timestamps to formatted text just to filter them.
- Date-truncation, time zones and daylight-saving transitions require explicit report rules.

### Practice

Return the first three letters of Notebook in upper case.

Hint: Combine SUBSTRING and UPPER.

```sql
SELECT UPPER(SUBSTRING(title FROM 1 FOR 3)) AS short_name FROM products WHERE id=1;
```

SUBSTRING selects Not; UPPER returns NOT. The alias matches the expected output column.

### Interview scenarios

**Foundation: When would you use COALESCE, LOWER and ROUND?**

COALESCE chooses a non-NULL fallback, LOWER normalizes text case, and ROUND controls numeric rounding. Each has a distinct meaning; none is a universal data-cleaning fix.

Follow-up: Where can you practise more?

Use the common-functions reference; it includes runnable PostgreSQL examples and notes on NULLs and types.

**Applied: Why prefer a timestamp range to EXTRACT(month) = 1 for an order screen?**

A proper range can include the year and exact time zone boundaries, and can work well with a suitable timestamp index. A month-only comparison mixes years.

Follow-up: Does that guarantee an index scan?

No. Check the actual plan, selectivity and statistics on representative data.

**Senior: A report differs between Kolkata and UTC. What do you clarify?**

Whether grouping is based on a business-local calendar day/month or an absolute UTC interval. Store and transform timestamps consistently, and compute boundaries deliberately.

Follow-up: What edge cases matter?

Midnight boundaries, daylight-saving regions, input offsets, missing time zones and repeated or nonexistent local times.

Sources:
- PostgreSQL: String functions: https://www.postgresql.org/docs/current/functions-string.html
- PostgreSQL: Date/time functions: https://www.postgresql.org/docs/current/functions-datetime.html

---

## COUNT, GROUP BY and HAVING

Choose a row grain, aggregate at that grain and filter groups correctly.

Mental model: Sort receipts into labeled piles, then total each pile.

Real use: Sales dashboards, stock summaries and customer-spend reports.

### Count rows versus known values

COUNT(*) counts rows. COUNT(column) counts non-NULL values in that column. SUM adds values and can return NULL for an empty input. COUNT is an aggregate function; GROUP BY decides which rows form each group.

1. Three customer rows: All three rows exist.
2. Count all rows: COUNT(*) counts Subo, Mira and Dev.
3. Count known cities: COUNT(city) excludes Dev’s NULL.
4. Return both measures: The counts answer different questions.

```sql
SELECT COUNT(*)::int AS customers, COUNT(city)::int AS known_cities FROM customers;
```

Take care:
- COUNT(*) and COUNT(nullable_column) are not interchangeable.
- SUM of an empty set is NULL; a zero fallback must match the domain.

### Group first, then filter totals

GROUP BY creates one output row per group. WHERE filters input rows; HAVING filters the grouped result. Decide whether the report includes paid, pending or cancelled orders before summing.

1. Choose paid orders: Pending and cancelled orders are outside this report.
2. Group by customer: Customer 1 and customer 2 have separate piles.
3. Apply HAVING: Only totals greater than 4000 remain.
4. Return one row per group: The result grain is a customer, not an order item.

```sql
SELECT customer_id, SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY customer_id HAVING SUM(total_cents) > 4000 ORDER BY customer_id;
```

Take care:
- Filter business statuses deliberately.
- Never add order totals after a one-to-many join without checking duplication.

### Practice

Count products in each category, ordered by category.

Hint: Use GROUP BY category and COUNT(*).

```sql
SELECT category, COUNT(*)::int AS product_count FROM products GROUP BY category ORDER BY category;
```

Each group becomes one row; Stationery contains Notebook and Pen.

### Interview scenarios

**Foundation: What is the difference between WHERE and HAVING?**

WHERE filters input rows. HAVING filters groups after aggregation in the logical result. Use WHERE for paid rows and HAVING for a minimum paid total.

Follow-up: Can you put SUM(total) directly in WHERE?

Not as a normal aggregate at that query level; filter the aggregate with HAVING or an outer query.

**Applied: Revenue doubled after joining order_items. Why?**

One order can have several items, repeating the order-level total. Either sum item-level extended prices or aggregate each side at the intended order grain before joining.

Follow-up: Will SUM(DISTINCT total) fix it?

Not generally: two different orders can have the same total, so distinct values can wrongly merge them.

**Senior: How would you validate a financial or operations report?**

Define grain, statuses, currency units, refunds and time boundaries. Reconcile independent totals, test fan-out and missing joins, and document when late-arriving data changes historical results.

Follow-up: What should an interview answer show?

A small counterexample, a correct query shape and a verification strategy, rather than only naming GROUP BY.

Sources:
- PostgreSQL: Aggregate tutorial: https://www.postgresql.org/docs/current/tutorial-agg.html
- PostgreSQL: Aggregate functions: https://www.postgresql.org/docs/current/functions-aggregate.html

---

## Joins, missing matches and duplicate totals

Use INNER and LEFT joins while tracking one-to-many relationships.

Mental model: Match a customer register to receipts by customer ID, rather than matching names that may repeat.

Real use: Order-history screens, customers with no purchases and reports combining related tables.

### Match related rows by key

An INNER JOIN returns matching pairs. If a customer has two orders, that customer appears twice at order grain. This is expected cardinality, not automatically a duplicate bug.

1. Customer IDs: Each customer is identified by a key.
2. Order references: Several orders can reference the same customer.
3. Make matching pairs: Subo matches both 101 and 102.
4. Return all matches: Dev has no order and is absent from an INNER JOIN.

```sql
SELECT c.name, o.id AS order_id FROM customers c JOIN orders o ON o.customer_id=c.id ORDER BY o.id;
```

Take care:
- Write the intended ON condition; a missing join condition can multiply rows.
- Compare key counts before and after joining.

### Keep customers without matching paid orders

A LEFT JOIN retains every left-side customer. Put the paid-order condition in ON when customers without a paid match must remain. COUNT(o.id) counts matched orders; COUNT(*) would count the preserved customer row too.

1. Keep all customers: The left side contains Subo, Mira and Dev.
2. Match only paid orders: The ON condition finds paid matches.
3. Preserve no-match rows: Dev’s joined order is NULL, not a real order.
4. Count the right key: COUNT(o.id) yields zero for Dev.

```sql
SELECT c.name, COUNT(o.id)::int AS paid_orders FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid' GROUP BY c.id,c.name ORDER BY c.id;
```

Take care:
- A right-table WHERE condition can remove the NULL-preserved rows.
- NULL keys and one-to-many relationships require explicit tests.

### Practice

List every customer and their total paid amount in cents, including zero for no paid orders.

Hint: Keep the paid filter in ON, then aggregate each customer.

```sql
SELECT c.name, COALESCE(SUM(o.total_cents),0)::int AS paid_cents FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid' GROUP BY c.id,c.name ORDER BY c.id;
```

LEFT JOIN retains Dev; SUM has no non-NULL match for Dev, and the report deliberately represents no paid orders as zero.

### Interview scenarios

**Foundation: When do INNER JOIN and LEFT JOIN differ?**

INNER JOIN keeps matching pairs. LEFT JOIN also preserves unmatched left rows with NULL right-side values.

Follow-up: Why is Dev missing from INNER JOIN?

There is no order whose customer_id matches Dev’s id.

**Applied: Why did a LEFT JOIN stop showing customers with zero paid orders?**

A WHERE condition such as o.status = paid rejects the NULL-preserved row. If the requirement is to retain all customers, restrict paid matches in ON or prefilter the right side.

Follow-up: How do you count correctly?

Count a non-NULL right-side key rather than COUNT(*) for matched rows.

**Senior: How do you prevent join fan-out from corrupting a dashboard?**

Define the target grain, understand key uniqueness, pre-aggregate one-to-many inputs where appropriate and test adversarial data. DISTINCT is not a substitute for identifying the correct grain.

Follow-up: What sample exposes a bad fix?

Two separate orders with the same total expose why SUM(DISTINCT total) is incorrect.

Sources:
- PostgreSQL: Joins: https://www.postgresql.org/docs/current/tutorial-join.html

---

## EXISTS, subqueries and readable CTEs

Express existence checks and separate a complex query into understandable stages.

Mental model: Ask whether a matching receipt exists before deciding which customer belongs on a list.

Real use: No-order customer segments, eligibility checks and multi-stage report queries.

### Find customers with no orders

NOT EXISTS checks whether a correlated inner query has no matching row. It expresses absence without relying on a NULL-sensitive NOT IN list. The database may optimize the shape; the animation is logical.

1. Visit each customer: Check for an order matching the customer ID.
2. Apply NOT EXISTS: Customers with a match are excluded.
3. Keep Dev: No matching order exists for Dev.
4. Return the segment: No order content needs to be duplicated into this result.

```sql
SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id) ORDER BY c.id;
```

Take care:
- A correlated predicate must refer to the intended outer row.
- EXISTS tests row existence, not whether a selected expression is non-NULL.

### Name an intermediate result

WITH gives a subquery a readable name. It helps explain intent but does not guarantee a speed improvement or materialization. PostgreSQL can inline or materialize CTEs according to query properties and options.

1. Filter paid orders: The paid step excludes pending and cancelled orders.
2. Name the relation paid: A CTE is a named query result, not a new permanent table.
3. Aggregate that result: Sum the paid values per customer.
4. Inspect the actual plan separately: Readability and execution strategy are different concerns.

```sql
WITH paid AS (SELECT customer_id, total_cents FROM orders WHERE status='paid') SELECT customer_id, SUM(total_cents)::int AS total FROM paid GROUP BY customer_id ORDER BY customer_id;
```

Take care:
- Do not assume WITH always runs once or is always faster.
- Compare equivalent queries using EXPLAIN and representative data.

### Practice

Return customers with at least one paid order.

Hint: Use EXISTS with both customer correlation and paid status.

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id AND o.status='paid') ORDER BY c.id;
```

Each qualifying customer appears once because the outer query reads customers rather than one row per matching order.

### Interview scenarios

**Foundation: What does EXISTS return conceptually?**

Whether its subquery produces any row for the current condition. It is useful when you need existence rather than every matching detail.

Follow-up: Does SELECT 1 have special counting behavior?

No. It is a conventional expression; EXISTS is interested in row existence.

**Applied: When would EXISTS avoid a duplicate-customer problem?**

When the requirement is customers having a match, a join can create one output per order. EXISTS keeps one outer customer row without a DISTINCT cleanup.

Follow-up: Could a join still be appropriate?

Yes, when the result needs order details or the intended grain is a matching pair.

**Senior: Is a CTE an optimization boundary?**

Not universally. PostgreSQL’s behavior depends on references, side effects, recursion and materialization controls. Read the plan rather than treating WITH as a performance rule.

Follow-up: What would you compare?

Actual row counts, repeated work, filtering opportunities, memory/spill and total latency under the same workload.

Sources:
- PostgreSQL: WITH queries: https://www.postgresql.org/docs/current/queries-with.html
- PostgreSQL: Subquery expressions: https://www.postgresql.org/docs/current/functions-subquery.html

---

## Ranking and running totals with windows

Keep individual rows while calculating over a defined partition and order.

Mental model: Write a running total beside each receipt instead of merging all receipts into one row.

Real use: Customer leaderboards, latest orders per user, running totals and previous-row comparisons.

### Number rows inside each customer group

ROW_NUMBER assigns a sequence within a partition. It does not collapse rows like GROUP BY. Choose a deterministic ordering key when ties are possible. RANK leaves gaps after ties; DENSE_RANK does not.

1. Keep four order rows: Window calculations retain row identity.
2. Partition by customer: The numbering restarts for each customer.
3. Start the next partition: Customer 2 begins again at position 1.
4. Return all rows with labels: No orders were merged into a single group row.

```sql
SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at,id)::int AS position FROM orders ORDER BY customer_id,position;
```

Take care:
- Use a unique tie-breaker for ROW_NUMBER when row selection matters.
- Window values are not available to WHERE at the same query level; use a subquery or CTE.

### Define the running-total frame

A window frame controls which rows contribute to each calculation. ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW expresses a row-by-row running total under the chosen ordering.

1. First order: The frame initially contains order 101.
2. Add the next row: 5900 + 2400 = 8300.
3. Expand the frame: 8300 + 3600 = 11900.
4. Finish the sequence: This example includes all statuses; a paid-only report needs its own filter.

```sql
SELECT id, SUM(total_cents) OVER (ORDER BY created_at,id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)::int AS running_cents FROM orders ORDER BY created_at,id;
```

Take care:
- Default frames and peer rows can surprise you; state the intended frame.
- Choose which business rows belong in the window before calculating it.

### Practice

Return the latest order for each customer who has orders.

Hint: Rank descending inside each customer, then filter rn in an outer query.

```sql
WITH ranked AS (SELECT customer_id,id,ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY created_at DESC,id DESC) AS rn FROM orders) SELECT customer_id,id FROM ranked WHERE rn=1 ORDER BY customer_id;
```

The CTE computes row numbers before the outer WHERE chooses the first row per customer.

### Interview scenarios

**Foundation: How does a window aggregate differ from GROUP BY?**

GROUP BY normally creates one output row per group. A window calculation can add a group-related value to each original row.

Follow-up: What does PARTITION BY do?

It defines independent groups over which the window calculation operates.

**Applied: How do you select the latest order per customer?**

Rank each customer’s orders by created_at descending and a unique tie-breaker, then select row number one in an outer query. PostgreSQL DISTINCT ON is another option with its own ordering requirements.

Follow-up: Why is MAX(date) alone insufficient?

It finds a date, not necessarily the complete matching row, and ties still need a rule.

**Senior: Why did equal timestamps produce an unexpected running total?**

The ordering may have peers, and a default RANGE-style frame can include them together. Specify a deterministic order and the frame that matches the business requirement.

Follow-up: What test exposes it?

Use multiple rows with the same timestamp and compare ROWS with the intended peer-sensitive behavior.

Sources:
- PostgreSQL: Window tutorial: https://www.postgresql.org/docs/current/tutorial-window.html
- PostgreSQL: Window functions: https://www.postgresql.org/docs/current/functions-window.html

---

## Schema design, keys and constraints

Protect valid relationships and choose types that match the domain.

Mental model: A well-designed form has required fields, unique reference numbers and checks that related records exist.

Real use: New tables, foreign keys, product inventory and migration planning.

### Use keys to protect relationships

A primary key identifies a row and is non-NULL and unique. A foreign key requires referenced values to exist, subject to its NULL rules and configured actions. These checks protect integrity; they do not authorize users.

1. Existing customers: Customer 1 exists.
2. New note: The note refers to customer 1.
3. Check the foreign key: The relationship is valid because the referenced key exists.
4. Store the valid row: An unknown customer ID would be rejected.

```sql
CREATE TABLE notes(id integer PRIMARY KEY, customer_id integer NOT NULL REFERENCES customers(id), body text NOT NULL CHECK(length(body)>0)); INSERT INTO notes VALUES(1,1,'Call after 5'); SELECT id,customer_id FROM notes;
```

Take care:
- Choose ON DELETE behavior deliberately; CASCADE can remove related rows.
- Foreign-key columns are not automatically indexed merely because a foreign key exists.

### Keep relationships in separate tables

Store an order once and its items in another table. This avoids copying customer contact data into every line. Historical facts, such as the purchase-time item price, can deliberately be stored on the order item.

1. One order: Order 101 is one business record.
2. Separate its items: The same order has two item rows.
3. Preserve historical price: Each item records the price agreed for that purchase.
4. Join labels when needed: Current product labels are joined without replacing historical prices.

```sql
SELECT oi.order_id, p.title, oi.quantity, oi.unit_price_cents FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=101 ORDER BY p.id;
```

Take care:
- Normalization reduces update anomalies; denormalization needs a clear maintenance contract.
- CHECK allows NULL when its condition is unknown, so combine NOT NULL when required.

### Practice

Create a wishlist table with a composite key, insert one product and return its IDs.

Hint: A composite primary key prevents the same pair from appearing twice.

```sql
CREATE TABLE wishlist(customer_id integer REFERENCES customers(id),product_id integer REFERENCES products(id),PRIMARY KEY(customer_id,product_id)); INSERT INTO wishlist VALUES(1,2); SELECT customer_id,product_id FROM wishlist;
```

The key establishes uniqueness of the relationship; foreign keys protect references.

### Interview scenarios

**Foundation: Why use primary and foreign keys?**

Primary keys identify rows; foreign keys protect references between tables. They prevent certain invalid states regardless of which application writes the data.

Follow-up: Do keys enforce business authorization?

No. Permissions and caller-specific scope are separate controls.

**Applied: Where should an order item’s unit price live?**

On the order item when it represents the agreed historical purchase price. Reading the current product price would rewrite history when the catalog changes.

Follow-up: Is all copied data bad normalization?

No. Historical facts and deliberate denormalization have different purposes from accidental duplicated current state.

**Senior: How do you add a constraint to a busy production table?**

Plan data validation, lock impact, deployment compatibility and rollback. Some PostgreSQL constraints support staged validation; choose the applicable method and rehearse on representative data.

Follow-up: What should you avoid promising?

That a syntactically valid migration is automatically zero downtime or that every constraint can be added without meaningful locks.

Sources:
- PostgreSQL: Constraints: https://www.postgresql.org/docs/current/ddl-constraints.html
- PostgreSQL: Data types: https://www.postgresql.org/docs/current/datatype.html

---

## INSERT, UPDATE, DELETE and upserts

Write deliberately, inspect affected rows and distinguish an upsert from a complete workflow.

Mental model: A stock clerk changes a specific register entry and checks the receipt of what changed.

Real use: Inventory adjustments, profile updates, deduplicated imports and retryable operations.

### Change a bounded set and inspect RETURNING

UPDATE changes rows that meet its WHERE condition. RETURNING reports changed rows and is useful for checking a write result. In this course the database is disposable; production writes need authorization and a rollback plan.

1. Original stock: Notebook starts with stock 5.
2. Match the intended row: WHERE id=1 excludes all other products.
3. Apply the change: The update adds two to the stored value.
4. Inspect RETURNING: The returned row confirms which record changed in this transaction.

```sql
UPDATE products SET stock=stock+2 WHERE id=1 RETURNING id,stock;
```

Take care:
- An omitted WHERE can change every row.
- A returned row does not prove an unrelated external side effect completed.

### Handle a known conflict explicitly

ON CONFLICT targets a unique or primary-key conflict. DO UPDATE can update the existing row, but the intended conflict key and duplicate-request behavior must be designed. Upsert alone is not end-to-end idempotency.

1. First preference: Customer 1 already has light theme.
2. New proposal: The insert proposes dark for the same unique customer.
3. Resolve the conflict: The declared conflict key routes to DO UPDATE.
4. Return stored preference: There is still one row for customer 1.

```sql
CREATE TABLE preferences(customer_id integer PRIMARY KEY REFERENCES customers(id),theme text NOT NULL); INSERT INTO preferences VALUES(1,'light'); INSERT INTO preferences VALUES(1,'dark') ON CONFLICT(customer_id) DO UPDATE SET theme=EXCLUDED.theme; SELECT customer_id,theme FROM preferences;
```

Take care:
- Do not silently overwrite meaningful data on the wrong unique key.
- Retrying increments can apply twice; a uniqueness rule and operation ID may be needed.

### Practice

Increase only the Lamp stock by one and return id and stock.

Hint: Use UPDATE with WHERE id=2 and RETURNING.

```sql
UPDATE products SET stock=stock+1 WHERE id=2 RETURNING id,stock;
```

The fixture begins with two Lamps, so the update returns three.

### Interview scenarios

**Foundation: Why inspect affected rows?**

A successful statement can change zero rows if nothing matched. RETURNING or affected-row counts help distinguish a real update from a missing record or failed precondition.

Follow-up: What if more rows changed than expected?

Treat it as a failed assumption, investigate scope and avoid declaring the operation complete.

**Applied: How would you make a retryable import avoid duplicate rows?**

Use a business-appropriate unique key and conflict policy. For side effects, also store an operation identity and define how repeated requests map to the same outcome.

Follow-up: Is ON CONFLICT always enough?

No. It handles a database conflict, not automatically a larger workflow spanning messages or payments.

**Senior: How do you safely remove old data from a large table?**

Define retention, dependencies, authorization and recovery requirements. Consider bounded batches and index support, monitor locks/WAL/replication, and verify the final result.

Follow-up: What should be rehearsed?

Failure mid-batch, concurrent writers, foreign-key effects, restore procedure and whether the process can resume without deleting the wrong range.

Sources:
- PostgreSQL: INSERT: https://www.postgresql.org/docs/current/sql-insert.html
- PostgreSQL: UPDATE: https://www.postgresql.org/docs/current/sql-update.html

---

## Transactions, rollback and savepoints

Group related writes and understand what COMMIT and ROLLBACK promise.

Mental model: Keep all pages of a change together; either accept the set or discard it.

Real use: Creating an order and items, inventory reservations and multi-step record changes.

### Undo an unfinished transaction

BEGIN starts a transaction. Changes become part of that transaction until COMMIT accepts them or ROLLBACK discards them. The example changes stock then rolls back, so the stored starting value returns.

1. Before BEGIN: Notebook stock is 5.
2. Inside the transaction: The transaction changes stock to 4.
3. ROLLBACK: Discard the transaction’s changes.
4. After rollback: The original committed stock is still 5.

```sql
BEGIN; UPDATE products SET stock=stock-1 WHERE id=1; ROLLBACK; SELECT id,stock FROM products WHERE id=1;
```

Take care:
- A database rollback cannot undo an email already sent to an external provider.
- Keep transactions short and handle failure paths explicitly.

### Undo only part of a transaction

A SAVEPOINT marks a place inside a transaction. ROLLBACK TO can undo later changes while preserving earlier work. Decide whether partial progress is valid for your business operation.

1. First change: Stock changes from 5 to 6.
2. Mark a savepoint: optional_step remembers the transaction position.
3. Discard the later step: A temporary +10 is undone back to the savepoint.
4. Commit the valid part: The earlier +1 is committed, leaving stock 6.

```sql
BEGIN; UPDATE products SET stock=stock+1 WHERE id=1; SAVEPOINT optional_step; UPDATE products SET stock=stock+10 WHERE id=1; ROLLBACK TO optional_step; COMMIT; SELECT stock FROM products WHERE id=1;
```

Take care:
- Do not use savepoints to hide errors that should invalidate the whole operation.
- Connection pooling requires transaction statements to use the same database connection.

### Practice

Try reducing Bag stock inside a transaction, then roll back and return the original stock.

Hint: Use BEGIN and ROLLBACK around a temporary write.

```sql
BEGIN;
UPDATE products SET stock = stock + 1 WHERE id = 3;
ROLLBACK;
SELECT stock FROM products WHERE id = 3;
```

The rollback leaves the disposable fixture unchanged. A real negative stock attempt would also fail its CHECK constraint.

### Interview scenarios

**Foundation: What does atomicity mean?**

The database treats the transaction as an all-or-nothing group of changes. It does not mean the entire distributed application becomes one atomic system.

Follow-up: Does ROLLBACK undo an external HTTP request?

No. External side effects need their own coordination or compensation design.

**Applied: Why can an application transaction fail when queries use different pool connections?**

A transaction belongs to a database session. BEGIN on one connection does not wrap a query sent through another. Acquire one client, use it for the transaction and release it in cleanup.

Follow-up: What must the error path do?

Attempt rollback as appropriate and return or discard the client according to driver/pool behavior.

**Senior: How do you publish an event reliably with a database change?**

One approach writes the business row and an outbox record in the same transaction, then a separate publisher sends and records progress with idempotent handling.

Follow-up: What remains difficult?

Duplicate delivery, publisher crashes, ordering requirements and monitoring; an outbox does not make arbitrary external effects exactly once.

Sources:
- PostgreSQL: Transactions: https://www.postgresql.org/docs/current/tutorial-transactions.html
- PostgreSQL: SAVEPOINT: https://www.postgresql.org/docs/current/sql-savepoint.html

---

## Concurrent writes, isolation and stock races

Recognize races, choose atomic writes and understand isolation and retry boundaries.

Mental model: Two people may reach for the last item; a separate check and later update is not one protected operation.

Real use: Last-seat booking, inventory checkout, task claiming and concurrent profile changes.

### Make the precondition part of the update

Use one conditional UPDATE when the change can be expressed atomically. The row count or RETURNING result tells the application whether the stock precondition succeeded. This single-session demo does not simulate competing transactions.

1. Starting stock: Lamp stock is 2.
2. Check inside the statement: The WHERE predicate requires stock >= 1.
3. Apply the decrement: The matching row changes to 1 in this statement.
4. Inspect the outcome: No returned row would mean the precondition did not match.

```sql
UPDATE products SET stock=stock-1 WHERE id=2 AND stock>=1 RETURNING id,stock;
```

Take care:
- A prior SELECT followed by an unconditional UPDATE can race.
- For multi-row invariants consider locks, constraints, isolation and bounded retry—not only one-row arithmetic.

### Use an expected version for optimistic updates

An optimistic update includes the version the caller read. The write proceeds only if that version still matches; it increments the version on success. Other writers must follow the same protocol.

1. Caller reads version 1: The draft is old, version 1.
2. First write matches: The update changes the body and advances the version.
3. Stale write does not match: A second request still expects version 1 and changes zero rows.
4. Keep the accepted version: The stale body did not overwrite the new value.

```sql
CREATE TABLE drafts(id integer PRIMARY KEY,body text NOT NULL,version integer NOT NULL); INSERT INTO drafts VALUES(1,'old',1); UPDATE drafts SET body='new',version=version+1 WHERE id=1 AND version=1; UPDATE drafts SET body='stale',version=version+1 WHERE id=1 AND version=1; SELECT body,version FROM drafts;
```

Take care:
- Handle zero-row version conflicts explicitly.
- Serializable or deadlock errors can require retrying the whole transaction, with limits and safe side effects.

### Practice

Attempt to reserve one Bag only when stock is positive, and return no rows if unavailable.

Hint: Put stock>0 in the UPDATE predicate.

```sql
UPDATE products SET stock=stock-1 WHERE id=3 AND stock>0 RETURNING id,stock;
```

Bag starts at zero, so no row qualifies and the application must report unavailable.

### Interview scenarios

**Foundation: What is a race condition?**

The outcome depends on how overlapping work interleaves. Reading a value and later writing based on it can lose the assumption made by the read.

Follow-up: Can a frontend button disable prevent every race?

No. Other clients, retries and workers can still write; enforce the invariant in the backend/database.

**Applied: How do you prevent overselling a single inventory row?**

A conditional decrement with a stock predicate can atomically test and change that row. Check the returned row, enforce constraints and coordinate related writes in a transaction.

Follow-up: What about multiple products?

Define a consistent lock order or another invariant-preserving design and test contention on a real multi-session server.

**Senior: What does PostgreSQL Serializable require from an application?**

It can abort transactions whose concurrent behavior cannot be serialized. The application needs bounded whole-transaction retries, stable request identity and care with external side effects.

Follow-up: Does this browser lab verify concurrency guarantees?

No. It is a single-connection PGlite exercise. Reproduce multi-session races, locks and retries on a real PostgreSQL server before drawing operational conclusions.

Sources:
- PostgreSQL: Isolation: https://www.postgresql.org/docs/current/transaction-iso.html
- PostgreSQL: Explicit locking: https://www.postgresql.org/docs/current/explicit-locking.html

---

## Indexes, EXPLAIN and measured optimization

Read evidence from query plans and optimize the workload instead of guessing.

Mental model: An index is an extra lookup structure: useful for some searches, with storage and write costs.

Real use: Slow list pages, large order-history reports and high-volume database workloads.

### Match an index to a query shape

A B-tree index on customer_id, created_at, id can fit a customer filter plus timestamp/ID ordering. The planner decides whether to use it. Tiny tables may correctly use a sequential scan; indexes also cost writes and storage.

1. Workload question: Find recent orders for one customer.
2. Candidate index: Place the common equality key first, then the ordering keys.
3. Planner chooses a path: An index is available; this diagram does not predict the real plan.
4. Measure before deciding: The query result stays the same; performance needs a real plan and workload.

```sql
CREATE INDEX orders_customer_time_idx ON orders(customer_id,created_at,id); SELECT id FROM orders WHERE customer_id=1 ORDER BY created_at,id LIMIT 2;
```

Take care:
- Do not index every column or assume an index scan is always better.
- Multicolumn behavior depends on predicates, index type, data distribution and PostgreSQL version.

### Inspect an actual plan safely

EXPLAIN shows a plan; EXPLAIN ANALYZE executes the statement and adds actual measurements. For read queries, EXPLAIN (ANALYZE, BUFFERS) helps compare estimates, rows, loops, I/O and spills. It can add overhead and it is not safe to run on arbitrary writes as a harmless inspection.

1. Read estimated rows: An estimate is a prediction based on statistics and the query.
2. Compare actual rows: ANALYZE executes the statement; actual counts may differ.
3. Inspect expensive work: Look at loops, filters, sorts, buffers and spilling.
4. Test a targeted change: Change one query/index/statistics assumption and compare equivalent results.

```sql
EXPLAIN (FORMAT JSON) SELECT id FROM orders WHERE customer_id=1;
```

Take care:
- Plan text, estimates and timings vary; no fixed speedup is promised.
- EXPLAIN ANALYZE on a write really performs the write; use controlled rehearsal and understand rollback limits.

### Practice

Create an index for paid-order lookups, then return paid order IDs in order.

Hint: A partial index can represent the paid subset; preserve the result semantics.

```sql
CREATE INDEX paid_orders_idx ON orders(customer_id,created_at,id) WHERE status='paid'; SELECT id FROM orders WHERE status='paid' ORDER BY id;
```

The result check proves the query’s rows, not that a planner used the index or that production is faster.

### Interview scenarios

**Foundation: Why can a database ignore an index?**

A sequential scan may be cheaper for a small table or a broad match. Statistics, query expressions, ordering and index compatibility also influence the plan.

Follow-up: Does ignored mean broken?

No. Read the plan and workload before deciding.

**Applied: A search wraps a timestamp in a function and gets slow. What do you try?**

Check whether a direct half-open timestamp range expresses the same requirement and whether an appropriate index can support it. Compare plans and rows under realistic data.

Follow-up: What else could explain slowness?

Stale statistics, large output, locks, network time, sorting, join fan-out or repeated application queries.

**Senior: Describe an optimization review for a production endpoint.**

Capture representative slow queries and latency, verify result semantics, inspect EXPLAIN ANALYZE/BUFFERS in a controlled setting, compare estimates with actuals and test a targeted change. Assess write cost, locks, plan stability and rollback.

Follow-up: What should the report include?

Before/after evidence, data distribution, concurrency, tail latency, correct results and operational trade-offs—not only a screenshot of a faster warm-cache run.

Sources:
- PostgreSQL: EXPLAIN: https://www.postgresql.org/docs/current/using-explain.html
- PostgreSQL: Multicolumn indexes: https://www.postgresql.org/docs/current/indexes-multicolumn.html

---

## SQL in an API: parameters, scope and pooling

Connect database queries to application boundaries without confusing validation, authorization and escaping.

Mental model: A prepared request keeps the form template separate from the user’s answers.

Real use: Search endpoints, tenant-scoped customer data and transaction-aware connection pools.

### Keep values separate from SQL structure

Applications should bind values through their database driver rather than concatenate them into SQL text. Parameters represent values, not arbitrary table names or sort directions. The SQL PREPARE example demonstrates the separation locally.

1. Query structure: The SQL template contains a placeholder value.
2. Bind a value: The caller’s customer ID is supplied as data.
3. Execute the prepared query: The driver/server applies the value without building a new SQL expression from user text.
4. Enforce access separately: A valid integer is not proof the caller owns that customer.

```sql
PREPARE customer_orders(integer) AS SELECT id FROM orders WHERE customer_id=$1 ORDER BY id; EXECUTE customer_orders(1); DEALLOCATE customer_orders;
```

Take care:
- Allowlist dynamic identifiers and ordering choices; do not interpolate arbitrary user syntax.
- Do not expose privileged database credentials to frontend code.

### Fetch related counts in one deliberate query

A loop that queries orders separately for every customer can cause N+1 round trips. A grouped join or batched lookup can reduce round trips, but correctness and pagination still matter. Measure the full endpoint, not just SQL execution.

1. N+1 shape: One customer query plus one order query per customer.
2. Choose a grouped result: A join and count can compute one row per customer.
3. Keep the result grain: Count order IDs so unmatched customers have zero.
4. Measure the endpoint: Fewer round trips is one factor; response size, sorting and locks still matter.

```sql
SELECT c.id,c.name,COUNT(o.id)::int AS order_count FROM customers c LEFT JOIN orders o ON o.customer_id=c.id GROUP BY c.id,c.name ORDER BY c.id;
```

Take care:
- Use one acquired pool connection for a transaction.
- A large join that breaks pagination or duplicates results is not automatically a good replacement for N+1.

### Practice

Prepare a parameterized paid-order lookup and execute it for customer 2.

Hint: Use $1 as the customer value in a prepared query.

```sql
PREPARE paid_for(integer) AS SELECT id FROM orders WHERE customer_id=$1 AND status='paid' ORDER BY id; EXECUTE paid_for(2); DEALLOCATE paid_for;
```

Parameters keep the value separate; the application still must determine which customer the caller may access.

### Interview scenarios

**Foundation: Do parameters and validation solve the same problem?**

No. Validation checks whether input is acceptable. Bound parameters keep values separate from SQL syntax. Authorization decides whether the caller may access the requested resource.

Follow-up: Can a valid ID still be forbidden?

Yes. A correctly typed ID can belong to another user or tenant.

**Applied: How do you avoid N+1 when returning customers and order counts?**

Use a correct grouped query or batch lookup, retaining the customer grain and no-order behavior. Compare query counts and endpoint latency.

Follow-up: What pool issue can remain?

Too many concurrent requests or long transactions can create pool wait even after query count is reduced.

**Senior: How would you design tenant isolation?**

Derive tenant identity from trusted authentication, constrain every database path and consider database-level policy such as RLS as appropriate. Control privileged roles, connection/session state, caches and background jobs.

Follow-up: What does this course not prove?

The local fixture does not implement a real authentication or multi-tenant service. Test cross-tenant denial using your actual roles, connection pool and policy setup.

Sources:
- PostgreSQL: Prepared statements: https://www.postgresql.org/docs/current/sql-prepare.html
- PostgreSQL: Row security: https://www.postgresql.org/docs/current/ddl-rowsecurity.html

---

## JSONB, time zones and database maintenance

Use PostgreSQL features while preserving types, access paths and operational discipline.

Mental model: A flexible document pocket can supplement a well-structured register; it should not erase the fields you need to validate and query.

Real use: Product attributes, structured event payloads, local-time reports and growing databases.

### Read structured JSON values

JSONB stores a structured JSON value. The -> operator returns JSON; ->> extracts text. Use explicit columns and constraints for core relationships and frequently validated facts. Index strategy depends on the operators used.

1. Structured metadata: Bag and Pen have a color attribute.
2. Extract text: The ->> operator returns the color as text.
3. Apply a predicate: Keep products whose extracted text equals blue.
4. Choose indexes by workload: A JSONB index is not automatically useful for every operator or expression.

```sql
SELECT title,metadata->>'color' AS color FROM products WHERE metadata->>'color'='blue' ORDER BY id;
```

Take care:
- JSONB is not a substitute for all schema design.
- Missing keys, JSON null and SQL NULL need deliberate handling.

### Display an instant in a business time zone

A timestamptz represents an instant; rendering and calendar grouping depend on the chosen time zone. AT TIME ZONE can produce a local timestamp view. Store business rules for reporting boundaries explicitly.

1. One instant: The input instant is 10:00 UTC.
2. Choose the business zone: This example renders Asia/Kolkata.
3. Render local time: The local clock reads 15:30 for this instant.
4. Keep instant and display distinct: A formatted string is for display, not a replacement for a typed timestamp.

```sql
SELECT to_char(TIMESTAMPTZ '2026-01-10 10:00:00+00' AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD HH24:MI') AS local_time;
```

Take care:
- Autovacuum, statistics, backups and restore tests are operational work, not optional SQL syntax trivia.
- A local browser engine does not model replication, failover or production backup behavior.

### Practice

Return the color of the Notebook from JSONB as text.

Hint: Use ->> rather than -> for a text output.

```sql
SELECT metadata->>'color' AS color FROM products WHERE id=1;
```

The JSONB field contains color green; extracting text returns the string rather than a JSON value.

### Interview scenarios

**Foundation: What is the difference between -> and ->>?**

The first retrieves a JSON value; the second retrieves text. Choose the operator according to the next calculation, comparison or output type.

Follow-up: What if the key is missing?

Handle the resulting SQL NULL intentionally and distinguish it from a present JSON null when that distinction matters.

**Applied: When should a JSON field become a normal column?**

When it is central to identity, relationships, validation or repeated querying and a typed column better enforces the contract. Keep flexible attributes where flexibility is useful.

Follow-up: Should you always add a GIN index?

No. Choose an index for the actual predicates and operators, then measure read and write costs.

**Senior: What must a team know beyond writing SELECT queries?**

Connection limits, transaction duration, vacuum/statistics, migrations, monitoring, backup and restore, permissions and version behavior. Operational readiness requires rehearsals, not just correct syntax.

Follow-up: What is a strong restore test?

Restore into a separate environment, verify data and application invariants, and measure whether the documented recovery objectives are actually met.

Sources:
- PostgreSQL: JSON functions: https://www.postgresql.org/docs/current/functions-json.html
- PostgreSQL: Date/time functions: https://www.postgresql.org/docs/current/functions-datetime.html
- PostgreSQL: Routine vacuuming: https://www.postgresql.org/docs/current/routine-vacuuming.html

---

## Real-world reporting project and interview rehearsal

Build a correct customer revenue report and explain its assumptions, tests and trade-offs.

Mental model: A report is a business agreement written as a query, not merely a collection of SQL keywords.

Real use: An ecommerce admin dashboard showing paid customer totals, inactive customers and monthly revenue.

### Define a correct revenue report

One row per customer, only paid orders, totals in cents, and zero for customers without paid orders. Join items only if you need item-level calculations; joining them to order totals can inflate revenue.

1. Choose business rows: Only paid orders contribute.
2. Aggregate at customer grain: The intermediate result has one row per paying customer.
3. Keep all customers: LEFT JOIN retains Dev with no paid match.
4. Apply the defined zero: For this report, no paid orders deliberately means zero.

```sql
WITH paid AS (SELECT customer_id,SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY customer_id) SELECT c.name,COALESCE(p.paid_cents,0) AS paid_cents FROM customers c LEFT JOIN paid p ON p.customer_id=c.id ORDER BY c.id;
```

Take care:
- Explain grain, statuses, currency units and time boundaries before presenting a number.
- Validate against an independent item calculation rather than only rerunning the same query.

### Check the result through another path

For paid orders, quantity times purchase-time unit price should reconcile with the sum of order totals in this fixture. This is a useful invariant, not a substitute for every real billing rule such as refunds, discounts or taxes.

1. Paid order 101: Two Notebooks plus one Lamp cost 2400 + 3500.
2. Paid order 103: Three Notebooks cost 3600.
3. Add independent item totals: 5900 + 3600 = 9500 cents.
4. Compare with order totals: Both paths agree for this controlled fixture.

```sql
SELECT SUM(oi.quantity*oi.unit_price_cents)::int AS paid_item_cents FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status='paid';
```

Take care:
- Matching totals can still hide offsetting errors; inspect per-order discrepancies.
- Real revenue rules need explicit refunds, fees, discounts, taxes and recognition timing.

### Practice

Return paid order totals per month as YYYY-MM and integer cents.

Hint: Filter paid rows, group by month and format only the output label.

```sql
SELECT to_char(date_trunc('month',created_at),'YYYY-MM') AS month,SUM(total_cents)::int AS paid_cents FROM orders WHERE status='paid' GROUP BY date_trunc('month',created_at) ORDER BY date_trunc('month',created_at);
```

The lab uses UTC. A business-local monthly report must define and apply its own zone consistently.

### Interview scenarios

**Foundation: How do you start a scenario-based SQL problem?**

Clarify what one result row means, which records count, and how missing data should appear. Then sketch expected rows from a small fixture before writing the query.

Follow-up: What is the first manual check?

Check one known case and one boundary case, such as a customer with no orders.

**Applied: The dashboard revenue is wrong. How do you investigate?**

Reproduce it on a small labeled dataset, inspect statuses and time boundaries, check join fan-out, and reconcile order-level totals with independent item-level facts.

Follow-up: What is a useful counterexample?

An order with two items and another order with the same total reveal both join duplication and bad SUM(DISTINCT) fixes.

**Senior: How do you defend a reporting design in an interview?**

State assumptions, show a correct query, identify invariant tests and explain performance and operational risks. Separate measured facts from estimates and mention what has not been tested.

Follow-up: What turns a query into a maintainable feature?

Versioned metric definitions, fixtures and regression tests, ownership, monitoring, access controls and a safe change/rollback process.

Sources:
- PostgreSQL: Queries: https://www.postgresql.org/docs/current/queries.html
- PostgreSQL: EXPLAIN: https://www.postgresql.org/docs/current/using-explain.html

## Daily reference

### COUNT (Function)

Count all customers or only known city values.

```sql
SELECT COUNT(*)::int AS all_rows, COUNT(city)::int AS known_cities FROM customers;
```

Take care: COUNT(column) skips NULL; COUNT(*) counts rows. Joins can multiply those rows.

### SUM (Function)

Report paid revenue without cancelled or pending orders.

```sql
SELECT SUM(total_cents)::int AS paid_cents FROM orders WHERE status = 'paid';
```

Take care: SUM over no input rows returns NULL. COALESCE to zero when that is the intended meaning.

### AVG (Function)

Calculate average product price in whole cents.

```sql
SELECT ROUND(AVG(price_cents), 2)::text AS average_cents FROM products;
```

Take care: AVG ignores NULL. State the population and unit before comparing averages.

### MIN and MAX (Functions)

Find the cheapest and most expensive product.

```sql
SELECT MIN(price_cents) AS cheapest, MAX(price_cents) AS highest FROM products;
```

Take care: These return values, not automatically the row that owns each value.

### COUNT DISTINCT (Aggregate modifier)

Count distinct customer IDs with a paid order.

```sql
SELECT COUNT(DISTINCT customer_id)::int AS buyers FROM orders WHERE status = 'paid';
```

Take care: DISTINCT removes duplicates in its input; it cannot repair an incorrectly defined metric.

### FILTER (SQL construct)

Calculate several status counts in one report.

```sql
SELECT COUNT(*) FILTER (WHERE status = 'paid')::int AS paid, COUNT(*) FILTER (WHERE status = 'pending')::int AS pending FROM orders;
```

Take care: FILTER applies only to its aggregate. WHERE filters rows before all aggregates.

### STRING_AGG (Function)

Combine product titles into an explicitly ordered display list.

```sql
SELECT STRING_AGG(title, ', ' ORDER BY title) AS titles FROM products;
```

Take care: Put ORDER BY inside the aggregate when list order matters; NULL inputs are skipped.

### COALESCE (SQL construct)

Provide a readable fallback for a missing city.

```sql
SELECT COALESCE(city, 'Unknown') AS city FROM customers WHERE id = 3;
```

Take care: A fallback does not change the stored value. NULL is different from an empty string.

### NULLIF (SQL construct)

Avoid a divide-by-zero error while exposing an unknown ratio.

```sql
SELECT 10 / NULLIF(0, 0) AS ratio;
```

Take care: Returns NULL when inputs are equal. Do not hide a data-quality error without deciding its meaning.

### CASE (SQL expression)

Label out-of-stock products for a product card.

```sql
SELECT CASE WHEN stock = 0 THEN 'Sold out' ELSE 'Available' END AS availability FROM products WHERE id = 3;
```

Take care: CASE evaluates branches in order. Include ELSE when unmatched cases need a deliberate value.

### LOWER and UPPER (Functions)

Normalize case for display or a deliberate comparison.

```sql
SELECT LOWER('SuBo') AS lower_name, UPPER('sql') AS upper_name;
```

Take care: Case folding depends on language and collation; email uniqueness needs an explicit product policy.

### TRIM (Function)

Remove leading and trailing spaces from an imported title.

```sql
SELECT TRIM('  Notebook  ') AS cleaned;
```

Take care: Default trimming removes spaces at the ends, not all internal whitespace or arbitrary Unicode characters.

### LENGTH (Function)

Check the number of characters in a text value.

```sql
SELECT LENGTH('Postgres') AS characters;
```

Take care: Character count and encoded byte size are different. Use OCTET_LENGTH for bytes.

### CONCAT (Function)

Build a display label even if an optional field is absent.

```sql
SELECT CONCAT(name, ' / ', city) AS label FROM customers WHERE id = 3;
```

Take care: CONCAT ignores NULL inputs; the || operator propagates NULL. Pick the intended behavior.

### SUBSTRING (Function)

Take a short prefix for a label.

```sql
SELECT SUBSTRING('Notebook' FROM 1 FOR 4) AS prefix;
```

Take care: SQL string positions start at 1. Text slicing is not a reliable way to parse structured documents.

### SPLIT_PART (Function)

Extract a field from a simple delimiter-separated value.

```sql
SELECT SPLIT_PART('subo@example.test', '@', 2) AS domain;
```

Take care: This is a string operation, not an email validator or a general CSV parser.

### REPLACE (Function)

Replace a known literal fragment.

```sql
SELECT REPLACE('order_pending', '_', ' ') AS label;
```

Take care: Literal replacement and regular-expression replacement are different operations.

### ROUND (Function)

Round exact numeric values for presentation.

```sql
SELECT ROUND(12.345::numeric, 2)::text AS rounded;
```

Take care: Choose numeric for exact decimal calculations; rounding cannot fix earlier floating-point error.

### ABS (Function)

Display the magnitude of an adjustment.

```sql
SELECT ABS(-350) AS amount_cents;
```

Take care: Keep the original signed value when distinguishing a charge from a refund matters.

### FLOOR and CEIL (Functions)

Calculate lower and upper whole-number bounds.

```sql
SELECT FLOOR(2.3)::int AS lower_bound, CEIL(2.3)::int AS upper_bound;
```

Take care: For negative values FLOOR moves toward negative infinity, not toward zero.

### DATE_TRUNC (Function)

Group timestamps into reporting months.

```sql
SELECT TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM-DD') AS month_start FROM orders WHERE id = 103;
```

Take care: For timestamptz, the chosen session or explicit zone affects calendar boundaries.

### EXTRACT (SQL expression)

Read a calendar component from a date.

```sql
SELECT EXTRACT(YEAR FROM DATE '2026-02-01')::int AS year;
```

Take care: Calendar fields are useful for display; range predicates are often better for indexed timestamp filters.

### INTERVAL (Type/literal)

Move a fixed date forward by seven days.

```sql
SELECT (DATE '2026-01-10' + INTERVAL '7 days')::date::text AS due_date;
```

Take care: Months, days and elapsed hours differ around calendar and daylight-saving changes.

### AT TIME ZONE (SQL operator)

Show a UTC instant on a user’s local calendar.

```sql
SELECT TO_CHAR(TIMESTAMPTZ '2026-01-10 10:00:00+00' AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') AS local_time;
```

Take care: Its result type depends on input type: timestamp and timestamptz have different meanings.

### TO_CHAR (Function)

Format a date for a report label.

```sql
SELECT TO_CHAR(DATE '2026-02-01', 'YYYY-MM') AS month;
```

Take care: Formatting returns text. Keep actual timestamps or dates for sorting, arithmetic and storage.

### ROW_NUMBER (Window function)

Assign each customer’s orders a deterministic position.

```sql
SELECT ROW_NUMBER() OVER (ORDER BY created_at, id)::int AS position FROM orders WHERE customer_id = 1 ORDER BY created_at, id LIMIT 1;
```

Take care: Add a unique tiebreaker. ROW_NUMBER is not a stored primary key.

### RANK and DENSE_RANK (Window functions)

Rank tied scores and see whether rank positions have gaps.

```sql
SELECT RANK() OVER (ORDER BY score DESC)::int AS rank, DENSE_RANK() OVER (ORDER BY score DESC)::int AS dense_rank FROM (VALUES (10),(10),(5)) AS scores(score) ORDER BY score LIMIT 1;
```

Take care: RANK skips positions after ties; DENSE_RANK does not. Choose what the business means by place.

### LAG and LEAD (Window functions)

Compare a time-series row with its neighbors.

```sql
SELECT LAG(total_cents) OVER (ORDER BY id) AS previous, LEAD(total_cents) OVER (ORDER BY id) AS following FROM orders ORDER BY id LIMIT 1;
```

Take care: Partition per entity and order deterministically; first/last neighbors are NULL unless a fallback is supplied.

### SUM OVER (Window aggregate)

Keep every row while calculating a running total.

```sql
SELECT SUM(total_cents) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)::int AS running_cents FROM orders ORDER BY id LIMIT 1;
```

Take care: Write the intended frame explicitly. GROUP BY instead collapses rows into groups.

### JSONB -> and ->> (JSON operators)

Read a product attribute as JSON or as text.

```sql
SELECT metadata ->> 'color' AS color FROM products WHERE id = 1;
```

Take care: -> returns JSON; ->> returns text. Missing keys can produce SQL NULL; JSON null is a distinct value.

### JSONB_TYPEOF (Function)

Check the kind of JSON value before interpreting it.

```sql
SELECT JSONB_TYPEOF(metadata) AS kind FROM products WHERE id = 1;
```

Take care: JSONB is not a substitute for relational columns, constraints and a clear schema.

### EXISTS (SQL predicate)

Check whether a matching row exists without multiplying customers.

```sql
SELECT EXISTS (SELECT 1 FROM orders WHERE customer_id = 1 AND status = 'paid') AS has_paid;
```

Take care: EXISTS asks for a yes/no condition. It does not return the matching rows.

### IN and ANY (SQL predicates)

Test membership in a known list or typed array.

```sql
SELECT 2 IN (1, 2, 3) AS in_list, 2 = ANY(ARRAY[1, 2, 3]) AS in_array;
```

Take care: NULLs affect three-valued logic. NOT IN with a NULL in its input can surprise you; consider NOT EXISTS.

### ILIKE (PostgreSQL operator)

Perform a case-insensitive pattern search.

```sql
SELECT 'Notebook' ILIKE 'note%' AS matches;
```

Take care: % and _ are wildcards. A leading wildcard usually needs a different indexing strategy from a simple prefix.
