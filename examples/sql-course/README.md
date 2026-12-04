# Shop reporting project

Use a disposable local PostgreSQL database. Do not run schema.sql on a production database: it drops and recreates the sql_school schema. Install PostgreSQL and its psql client first using the official installer: https://www.postgresql.org/download/

All commands work in PowerShell and macOS/Linux terminals with PostgreSQL tools on PATH:

    createdb sukoaa_sql_learning
    psql -X -v ON_ERROR_STOP=1 -d sukoaa_sql_learning -f schema.sql
    psql -X -v ON_ERROR_STOP=1 -d sukoaa_sql_learning -f reports.sql
    psql -X -v ON_ERROR_STOP=1 -d sukoaa_sql_learning -f verify.sql

If your PostgreSQL installation requires a username, add -U YOUR_USER to createdb and psql. Use your normal local authentication setup; keep passwords out of scripts and source control. These commands assume a local server is already running.

The real database keeps your changes between commands. The website instead resets the fixture on every Run. Browser PGlite is not a test of simultaneous server sessions.

One output row in the customer report means one customer. Revenue includes only paid orders, in whole cents, with zero for customers without paid orders. The monthly report uses UTC. Total paid revenue is 9500 cents, independently reconciled from purchase-time item prices.

Exercises:
1. Explain why joining order totals to items doubles some order totals.
2. Add a customer with no orders and preserve that customer in a LEFT JOIN report.
3. Add a refund model deliberately; write its revenue rule before changing SQL.
4. Compare EXPLAIN plans before/after an index with representative data. Record data size, version, warm/cold cache, estimated/actual rows and latency; do not claim a speedup from this tiny fixture.
5. Practice concurrent reservations using two psql sessions and bounded retries. Inspect isolation and lock behavior; a single browser connection does not prove it.

See handbook.md for the worked lessons and scenario answers, and verify.sql for example assertions. No real customer or production data is included.
