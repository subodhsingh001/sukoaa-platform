# Sukoaa: understand system design

63 lessons in 10 modules, including 13 complete design case studies.

25 existing lessons have prerecorded narrated videos, captions and transcripts. Every lesson has an interactive six-step walkthrough on the website. The 38 additions use written teaching and interactive diagrams, not new MP4 recordings.

All scenarios and scale figures are fictional teaching assumptions. Cases are original exercises, not claims about a company’s internal architecture. Code is an instructional sketch unless setup and execution are explicitly provided.

## How to learn

Begin with the first module. Plan 20–35 minutes per concept and 45–90 minutes per case including an independent attempt. Explain the idea aloud, predict the next step, work the calculation, try the exercise, then compare the reference. Study time is separate from video duration. Completion and rubrics are self-assessment.

## Before starting

Basic programming is enough to begin. Before database-heavy cases, practise SELECT, keys, transactions and conditional updates. Learn request/response, latency versus throughput, and synchronous versus asynchronous work. Follow each case’s prerequisite links.

## Core vocabulary

Invariant: a rule that must stay true. Source of truth: the authority for a fact. Idempotency: one intended logical effect across repeated commands under a defined identity contract. Projection: a derived read view. Backpressure: bounding work when a dependency cannot keep up. Reconciliation: checking durable or external records to resolve uncertainty. RPO limits recovery data loss; RTO limits restoration time. SLI is a measured indicator and SLO its target over a stated window.

## Learning sequence

### 1 · Start here

- Start here: how to think about a system

- Requirements, bottlenecks and capacity estimates

### 2 · Networks and APIs

- Client, server, IP addresses and proxies

- DNS management

- Reverse proxy

- Load balancing

- API gateway

- CDN

- TCP, UDP, QUIC and delivery guarantees

- HTTP and REST: design an understandable API

- Polling, SSE and WebSockets

- GraphQL, gRPC and API protocol choices

### 3 · Architecture and web state

- Architecture styles: layers, modules and services

- Microservices

- Service discovery

- Event-driven architecture

- Sessions, cookies and stateless services

- Serialization and schema evolution

- CORS, origins and browser security

### 4 · Scale and performance

- Vertical, horizontal and diagonal scaling

- Vertical scaling

- Horizontal scaling

- Auto scaling

- Caching

- Rate limiting

- Concurrency, parallelism and safe shared state

- Database performance: plans, indexes and connection budgets

### 5 · Data and storage

- CAP and consistency without the slogans

- SQL, NoSQL and choosing a data model

- Database replication

- Database sharding

- Data partitioning

- Object storage, signed uploads and lifecycle

- File systems and distributed storage

- Big data, batch jobs and stream processing

### 6 · Reliability and operations

- Message queues

- High availability

- Fault tolerance

- Circuit breaker

- SLIs, SLOs, alerts and useful observability

- Distributed tracing

- Backups, restore drills and point-in-time recovery

- Disaster recovery

- Zero-downtime deployments

- Multi-region setup

### 7 · Security

- Authentication, authorization and tenant isolation

- TLS, encryption, passwords and secrets

- Network segmentation

### 8 · Design workshop

- The design blueprint: from question to defended solution

### 9 · Complete case studies

- Design a URL shortener

- Design a ticket-booking system

- Design a news feed

- Design a notification system

- Design a chat application

- Design an auction platform

- Design an online rental platform

- Design cloud file storage and sync

- Design a video-sharing platform

- Design a search engine

- Design an e-commerce platform

- Design a taxi-hailing application

- Design a collaborative document editor

### 10 · Interview readiness

- Final preparation, mock interviews and design reviews

## 1. Start here: how to think about a system

1 · Start here

System design means deciding how software parts cooperate to meet a user need, including what happens when traffic grows or a part fails.

### Before you start

No distributed-systems background is required; familiarity with a website and basic programming is enough

### Goals

- Name the user outcome: System design means deciding how software parts cooperate to meet a user need, including what happens when traffic grows or a part fails.

- Return a truthful outcome: Keep the seat decision in a database transaction. Move receipt delivery to a worker only if it would otherwise delay the user or need independent retries.

- Practise: The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?

### Everyday picture

Think of a small restaurant. A waiter receives an order, a cook prepares it, and a notebook records the bill. A second waiter helps only if taking orders is the slow part. If there is one overloaded stove, more waiters just create a longer queue. Software has the same need to find the real constraint.

### Why this matters

A booking website must show events, take money and avoid selling one seat twice. A diagram of fashionable tools does not prove those promises. Begin with one useful user journey and one rule that must stay true.

### Engineering model

A component is a part with a responsibility: a browser, application, database or worker. A request is a message asking for work. Follow one request before drawing ten services. Distinguish a synchronous reply, which the caller waits for, from work finished later.

Functional requirements describe actions such as reserve a seat. Quality requirements describe measurable behaviour such as search latency under a stated load. An invariant is a rule that must not break: at most one confirmed booking owns a seat for a show.

Start with a modular application and a database when they fit. Add a cache, queue or service boundary for a specific measured pressure. Every extra component also needs ownership, monitoring, security and recovery. A simpler design with clear limits is a strong design.

### Worked estimate

SeatSpot starts with 100 browse requests each second and 5 booking attempts each second. Email can arrive later; seat ownership cannot be approximate.

At 100 requests/second and 0.2 seconds average response time, roughly 20 requests are in flight on average in a stable system: concurrency ≈ arrival rate × time. This is not a server-size benchmark.

Keep the seat decision in a database transaction. Move receipt delivery to a worker only if it would otherwise delay the user or need independent retries.

### Instructional sketch

```text
User need: reserve one available seat
Invariant: one confirmed owner per (show_id, seat_id)
First design: browser → application → database
Later: committed booking → durable outbox → receipt worker
```

This is a design outline, not runnable application code. The arrows describe responsibility and timing. They do not imply that sending a message guarantees delivery.

### Six-step walkthrough

**1. Name the user outcome**

A customer asks for a seat, not a microservice. Write the action and success condition before choosing infrastructure.

Check: One journey

**2. Find the source of truth**

The application asks the database to make an atomic seat decision. A cached picture is useful for browsing but cannot grant ownership.

Check: One invariant

**3. Return a truthful outcome**

Only a committed result may be called confirmed. A timeout can mean unknown, so return a request identifier that can be checked.

Check: Confirmed / pending

**4. Separate later work**

A receipt worker can run after the booking is durable. Its failure must not reverse an already valid booking.

Check: Async boundary

**5. Observe the real constraint**

Measure database wait, application CPU and external calls separately. Do not assume the busiest-looking box is the bottleneck.

Check: Measure first

**6. Explain the compromise**

State why this first release is simple, what load it targets and which failure experiment you will run before growing it.

Check: Decision + evidence

### Predict before checking

The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?

Reference: No. Persist the booking and a receipt event together, return confirmation after that transaction commits, and retry receipt delivery separately with duplicate protection. Show a delivery delay if needed. Test that stopping the worker does not change the seat invariant.

### Misconception

A professional design always starts with many microservices.

Correction: Choose the smallest design that meets stated needs, then justify each extra component with a requirement or evidence.

### Practical task

Work it out on paper or in your own project

- The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?

- Write the assumptions and work through this example: At 100 requests/second and 0.2 seconds average response time, roughly 20 requests are in flight on average in a stable system: concurrency ≈ arrival rate × time. This is not a server-size benchmark.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Persist the booking and a receipt event together, return confirmation after that transaction commits, and retry receipt delivery separately with duplicate protection. Show a delivery delay if needed. Test that stopping the worker does not change the seat invariant.

### Common mistakes

- A professional design always starts with many microservices.

- If the database becomes the limit, which queries and waits would you inspect before splitting the application?

### Exercise

The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?

Hint: The application asks the database to make an atomic seat decision. A cached picture is useful for browsing but cannot grant ownership.

Hint: Measure database wait, application CPU and external calls separately. Do not assume the busiest-looking box is the bottleneck.

Solution: No. Persist the booking and a receipt event together, return confirmation after that transaction commits, and retry receipt delivery separately with duplicate protection. Show a delivery delay if needed. Test that stopping the worker does not change the seat invariant.

### Interview questions

**What makes a system-design answer convincing?**

It connects user needs to explicit invariants, gives estimates with units, traces normal and failed requests, and explains costs and limits. The drawing supports the explanation; it does not replace it.

Follow-up: If the database becomes the limit, which queries and waits would you inspect before splitting the application?

**How would you investigate this failure: The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?**

No. Persist the booking and a receipt event together, return confirmation after that transaction commits, and retry receipt delivery separately with duplicate protection. Show a delivery delay if needed. Test that stopping the worker does not change the seat invariant.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What makes a system-design answer convincing?

**Practical:** The receipt provider is unavailable for ten minutes. Should customers lose their already confirmed seats?

**Advanced:** If the database becomes the limit, which queries and waits would you inspect before splitting the application?

### Knowledge check

Which statement is the safest starting point for start here: how to think about a system?

1. Choose the smallest design that meets stated needs, then justify each extra component with a requirement or evidence.

2. A professional design always starts with many microservices.

3. Adding more servers removes every correctness problem.

Answer: 1. Choose the smallest design that meets stated needs, then justify each extra component with a requirement or evidence.

### Official references

- [Google SRE: simplicity](https://sre.google/sre-book/simplicity/)

## 2. Requirements, bottlenecks and capacity estimates

1 · Start here

Estimate enough to find the likely bottleneck. State your assumptions, keep units visible, and distinguish average traffic, peak traffic, storage and bandwidth.

### Before you start

Start here: how to think about a system

### Goals

- Bound the question: Estimate enough to find the likely bottleneck. State your assumptions, keep units visible, and distinguish average traffic, peak traffic, storage and bandwidth.

- Model the peak: Benchmark the read path near the chosen peak and define latency and error targets there. Do not buy 6 GB of disk and assume the rest of the design is solved.

- Practise: If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?

### Everyday picture

A water tank needs enough daily water, but its pipe must also handle the morning rush. Daily usage and peak flow answer different questions. Likewise, a large disk does not guarantee enough network bandwidth or enough requests per second.

### Why this matters

An interview estimate should help make a decision. If a video service sends far more bytes than it writes, delivery bandwidth deserves attention before the user-table schema.

### Engineering model

Clarify users, important actions, geographic reach, data retention and acceptable delay. Ask what is out of scope. Set example targets as assumptions, not claims about a real company. A latency target needs a percentile, operation, load and measurement boundary.

Average requests/second = daily requests ÷ 86,400. Peak is a separate assumption. Storage = records × bytes per record × retention; then account separately for indexes, replication and backups. Use decimal MB/GB here unless explicitly marked MiB/GiB.

Little’s Law relates long-run averages in a stable system: work in flight = arrival rate × time in system. It does not predict p99 or burst queues. Estimate resource demand by operation, load-test a realistic mix, and allow failure headroom.

### Worked estimate

Assume 1 million daily users, each making 20 reads. A stored event averages 2 kB and there are 100,000 new events per day, kept for 30 days.

20,000,000 ÷ 86,400 ≈ 231 reads/second average. A chosen 10× burst is about 2,315 reads/second. Raw events: 100,000 × 2,000 × 30 = 6,000,000,000 bytes = 6 GB before indexes, copies and backups.

Benchmark the read path near the chosen peak and define latency and error targets there. Do not buy 6 GB of disk and assume the rest of the design is solved.

### Instructional sketch

```text
average_rps = daily_users * reads_per_user / 86400
peak_rps = average_rps * assumed_peak_factor
raw_bytes = records_per_day * bytes_per_record * retention_days
in_flight_average = average_rps * average_seconds
```

These formulas are dimensional checks. Peak factors and record sizes must come from stated exercise assumptions or measurements, not universal constants.

### Six-step walkthrough

**1. Bound the question**

Choose one operation, one population and one day. Separate user reads from background jobs so unrelated workloads are not hidden.

Check: 20M reads/day

**2. Convert time units**

Divide daily requests by 86,400. Carry requests and seconds through the arithmetic before rounding.

Check: ≈231 reads/s

**3. Model the peak**

Apply an explicit peak assumption and check the hottest key or tenant, not just total traffic.

Check: 10× illustrative peak

**4. Estimate retained bytes**

Count records, payload bytes and retention first. Add index, replication and backup budgets as separate terms.

Check: 6 GB raw

**5. Test the weak point**

Measure a realistic read/write mix and response percentiles. Simulate the loss of one instance while holding the target load.

Check: Latency + headroom

**6. Revise the design**

Use measured saturation to change the limiting tier. Repeat the calculation if retention, item size or user activity changes.

Check: Assumptions are revisable

### Predict before checking

If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?

Reference: Raw retained payload rises from 6 GB to 18 GB under the same daily event count. Peak incoming requests stay the same unless usage changes. Query work may still increase if queries scan the larger history, so inspect indexes and plans rather than equating storage growth with request growth.

### Misconception

Average requests per second are enough to size every tier.

Correction: Estimate peak and resource cost by operation; an average hides bursts, slow dependencies and hot keys.

### Practical task

Work it out on paper or in your own project

- If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?

- Write the assumptions and work through this example: 20,000,000 ÷ 86,400 ≈ 231 reads/second average. A chosen 10× burst is about 2,315 reads/second. Raw events: 100,000 × 2,000 × 30 = 6,000,000,000 bytes = 6 GB before indexes, copies and backups.

- Compare your result with the worked solution, then change one assumption.

Expected: Raw retained payload rises from 6 GB to 18 GB under the same daily event count. Peak incoming requests stay the same unless usage changes. Query work may still increase if queries scan the larger history, so inspect indexes and plans rather than equating storage growth with request growth.

### Common mistakes

- Average requests per second are enough to size every tier.

- What happens to queue age if arrival rate stays above service rate for twenty minutes?

### Exercise

If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?

Hint: Divide daily requests by 86,400. Carry requests and seconds through the arithmetic before rounding.

Hint: Measure a realistic read/write mix and response percentiles. Simulate the loss of one instance while holding the target load.

Solution: Raw retained payload rises from 6 GB to 18 GB under the same daily event count. Peak incoming requests stay the same unless usage changes. Query work may still increase if queries scan the larger history, so inspect indexes and plans rather than equating storage growth with request growth.

### Interview questions

**How do you estimate without accurate business numbers?**

Ask for the missing numbers, state a plausible range as an exercise assumption, and calculate the sensitivity. Explain which architectural decision changes if traffic is ten times higher. Precision is less useful than showing the reason for the estimate.

Follow-up: What happens to queue age if arrival rate stays above service rate for twenty minutes?

**How would you investigate this failure: If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?**

Raw retained payload rises from 6 GB to 18 GB under the same daily event count. Peak incoming requests stay the same unless usage changes. Query work may still increase if queries scan the larger history, so inspect indexes and plans rather than equating storage growth with request growth.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How do you estimate without accurate business numbers?

**Practical:** If retention changes from 30 to 90 days, does required peak request capacity necessarily triple?

**Advanced:** What happens to queue age if arrival rate stays above service rate for twenty minutes?

### Knowledge check

Which statement is the safest starting point for requirements, bottlenecks and capacity estimates?

1. Average requests per second are enough to size every tier.

2. Adding more servers removes every correctness problem.

3. Estimate peak and resource cost by operation; an average hides bursts, slow dependencies and hot keys.

Answer: 3. Estimate peak and resource cost by operation; an average hides bursts, slow dependencies and hot keys.

### Official references

- [Google SRE: handling overload](https://sre.google/sre-book/handling-overload/)

## 3. Client, server, IP addresses and proxies

2 · Networks and APIs

A client asks for work, a server answers, and IP addresses help route packets between hosts. Ports select a service; DNS gives people a usable name.

### Before you start

Requirements and estimation; basic use of a browser

### Goals

- Resolve the name: A client asks for work, a server answers, and IP addresses help route packets between hosts. Ports select a service; DNS gives people a usable name.

- Forward the request: Record request IDs and timing boundaries at the edge and app. Trust forwarded client-address headers only from known proxies.

- Practise: A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?

### Everyday picture

An office address gets a courier to the building, while a room number gets the parcel to the correct desk. An IP address is like the building and a port is like the room. A receptionist forwarding requests is like a reverse proxy; an employee’s outbound courier desk is closer to a forward proxy.

### Why this matters

A browser does not magically reach application code. Understanding the path helps diagnose DNS errors, refused connections, TLS failures and application errors as different problems.

### Engineering model

A host may have private addresses inside a network and public reachability through routing or NAT. A TCP connection is identified using source and destination addresses and ports. IPv4 and IPv6 are address families; neither identifies a logged-in user.

A forward proxy acts on behalf of clients making outbound requests. A reverse proxy stands in front of servers and may route, terminate TLS or buffer requests. A load balancer distributes work, and an API gateway applies API policies; one product may combine these roles.

A client-server exchange crosses several boundaries. DNS can succeed while the server is unreachable. A TCP connection can succeed while TLS fails. A 403 is an application or policy outcome, not proof of a broken network. Diagnose from the outside inward.

### Worked estimate

A browser requests https://api.example.test/events. DNS provides an address, traffic reaches port 443, a reverse proxy terminates TLS and forwards an HTTP request to the app.

If the outside request takes 240 ms and the app trace takes 80 ms, about 160 ms lies outside that app span. This subtraction suggests where to investigate; it does not identify DNS alone as the cause.

Record request IDs and timing boundaries at the edge and app. Trust forwarded client-address headers only from known proxies.

### Instructional sketch

```text
Browser → DNS lookup → edge:443
Edge / reverse proxy → app:8080
App → database:5432
Check: name resolution, connection, TLS, HTTP status, app trace
```

The ports are common examples, not requirements. Internal reachability must be restricted; a private address by itself is not an authorization policy.

### Six-step walkthrough

**1. Resolve the name**

The browser resolves a hostname to an address. A cached answer can outlive a deployment change until its cache policy permits refresh.

Check: Name → address

**2. Reach the listener**

Packets are routed to an address and port. A closed port or firewall rejection can stop the request before the app runs.

Check: Connection boundary

**3. Forward the request**

A trusted reverse proxy forwards the HTTP request to an application instance. It should preserve a traceable request identifier.

Check: Edge → app

**4. Read required data**

The application uses its database connection, which is a different network hop and has separate credentials and timeouts.

Check: App → DB

**5. Locate the delay**

Compare edge timing with application and database spans. Missing spans are also evidence that the request never reached that layer.

Check: Observe each boundary

**6. Handle a bad route**

Return a useful error and retry only when the operation is safe. Do not change database code to fix a hostname that cannot resolve.

Check: Classify the failure

### Predict before checking

A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?

Reference: No. Verify routing, the server listener, security rules and connection reachability first. The SQL query cannot run until the request reaches the application. Preserve the failure stage in logs so DNS, connect, TLS and HTTP errors do not collapse into one generic error.

### Misconception

The client IP address proves which user is logged in.

Correction: Authenticate the user explicitly; IP addresses describe network endpoints and can be shared or changed.

### Practical task

Work it out on paper or in your own project

- A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?

- Write the assumptions and work through this example: If the outside request takes 240 ms and the app trace takes 80 ms, about 160 ms lies outside that app span. This subtraction suggests where to investigate; it does not identify DNS alone as the cause.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Verify routing, the server listener, security rules and connection reachability first. The SQL query cannot run until the request reaches the application. Preserve the failure stage in logs so DNS, connect, TLS and HTTP errors do not collapse into one generic error.

### Common mistakes

- The client IP address proves which user is logged in.

- How would you validate forwarded headers when more than one proxy is present?

### Exercise

A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?

Hint: Packets are routed to an address and port. A closed port or firewall rejection can stop the request before the app runs.

Hint: Compare edge timing with application and database spans. Missing spans are also evidence that the request never reached that layer.

Solution: No. Verify routing, the server listener, security rules and connection reachability first. The SQL query cannot run until the request reaches the application. Preserve the failure stage in logs so DNS, connect, TLS and HTTP errors do not collapse into one generic error.

### Interview questions

**How is a reverse proxy different from a forward proxy?**

A forward proxy represents clients towards outside services. A reverse proxy represents servers towards incoming clients. Discuss the direction and trust boundary, because a single software package can implement either role.

Follow-up: How would you validate forwarded headers when more than one proxy is present?

**How would you investigate this failure: A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?**

No. Verify routing, the server listener, security rules and connection reachability first. The SQL query cannot run until the request reaches the application. Preserve the failure stage in logs so DNS, connect, TLS and HTTP errors do not collapse into one generic error.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How is a reverse proxy different from a forward proxy?

**Practical:** A hostname resolves, but connecting to port 443 fails. Should you debug the SQL query first?

**Advanced:** How would you validate forwarded headers when more than one proxy is present?

### Knowledge check

Which statement is the safest starting point for client, server, ip addresses and proxies?

1. Adding more servers removes every correctness problem.

2. Authenticate the user explicitly; IP addresses describe network endpoints and can be shared or changed.

3. The client IP address proves which user is logged in.

Answer: 2. Authenticate the user explicitly; IP addresses describe network endpoints and can be shared or changed.

### Official references

- [MDN: HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)

## 4. DNS management

2 · Networks and APIs

DNS translates names into records such as addresses. Managing DNS includes authoritative records, TTL, delegation and safe changes. It is not an HTTP redirect and does not instantly move every existing connection.

### Before you start

Domain name, resolver and cached record

### Goals

- Separate DNS and redirects

- reason about old TTLs

- validate changes

### Everyday picture

A phone book maps a name to a number. People who wrote down yesterday number may keep using it until they check again. Changing the book cannot hang up every current call. DNS caches and existing network connections behave similarly.

### Why this matters

SeatSpot changes an application endpoint or validates a domain. A safe release must account for record type, current TTL, certificate/host configuration and rollback rather than assuming Save means every user changed immediately.

### Engineering model

Distinguish recursive resolvers from authoritative name servers. A/AAAA map names to IPv4/IPv6 addresses; CNAME aliases a name with DNS constraints; TXT stores verification or other text. An HTTP redirect is an application response after a connection is made.

TTL controls how long compliant caches can retain a record. Lowering TTL at change time does not erase copies cached under the previous higher TTL. Plan ahead and keep the old endpoint safe during migration.

Protect DNS access, validate delegation and keep rollback records. DNS health routing depends on detection and caching, so it is not instantaneous failover. Verify resolution from relevant resolvers and actual HTTP/TLS behavior.

### Worked estimate

A record was cached at 10:00 with a 3,600 second TTL. You lower TTL at 10:10.

That existing cache may retain the old answer until about 11:00. The new shorter TTL affects later fetched answers, not already cached copies.

Reduce TTL in advance when appropriate, prepare both endpoints and monitor the transition. Keep domain ownership, DNS and hosting configuration separate in your explanation.

### Instructional sketch

```text
dig example.com A
dig example.com AAAA
dig example.com NS
dig example.com TXT
# Read-only examples; replace with a domain you manage.
```

These commands inspect records where dig is installed. They do not edit DNS, prove application health or configure a Vercel/Spaceship account.

### Six-step walkthrough

**1. Look up the name**

The browser or operating system asks a resolver for the hostname. Existing local or resolver caches may already contain an answer.

Check: DNS before connection

**2. Query authority if needed**

A resolver without a usable cached answer follows DNS resolution to the authoritative records. Record type and delegation must be configured correctly.

Check: Authority publishes records

**3. Use a cached answer**

A client may connect to the old endpoint while its answer is still valid. Changing the authoritative record does not instantly erase that cached answer.

Check: Original TTL still matters

**4. Fetch the new answer**

Later lookups can obtain the new destination. Clients and resolvers change at different times, so old and new endpoints may both receive traffic.

Check: Gradual convergence

**5. Verify beyond DNS**

The new address also needs the correct certificate, host routing and healthy application. Successful resolution alone does not prove the website works.

Check: Check TLS and HTTP

**6. Plan safe overlap**

Keep a rollback path and an appropriate overlap interval. Lower TTL in advance when useful; do not expect a last-second TTL edit to end existing connections.

Check: Migration, not instant switch

### Predict before checking

A resolver cached a one-hour answer ten minutes ago. Does lowering TTL now erase its cache?

Reference: No. That cached answer can remain until its old expiry. The shorter TTL applies to answers fetched later.

### Misconception

DNS is an HTTP redirect.

Correction: DNS provides records before the HTTP connection; a redirect is a later HTTP response.

### Practical task

Build a DNS migration timeline

- Place a 3,600-second cached answer at 10:00.

- Lower the authoritative TTL at 10:10.

- Mark the old answer’s possible expiry and keep both endpoints safe.

Expected: The old cached answer can remain until about 11:00; existing connections are a separate issue.

### Common mistakes

- Calling a CNAME an HTTP 301 redirect.

- Expecting TTL changes to clear every resolver immediately.

- Forgetting certificates, host routing and the old endpoint.

### Exercise

Why do two users reach different servers after a DNS update?

Hint: Their resolvers may hold different cached answers.

Hint: Existing connections are separate from new lookups.

Solution: Resolvers fetched answers at different times and may retain previous TTLs. Clients may also reuse existing connections. Inspect records and actual request routing before concluding the update failed.

### Interview questions

**What happens when you type a hostname?**

Describe resolver/cache lookup, authoritative resolution when needed, connection establishment and TLS/HTTP. DNS is one stage, not the whole request.

Follow-up: Where can stale information remain?

**How do you prepare a DNS cutover?**

Validate target/TLS, plan TTL ahead, keep overlap/rollback and measure both resolution and application behavior.

Follow-up: What if the old TTL was one day?

### Practice depth

**Foundation:** Explain authoritative and recursive resolution.

**Practical:** Discuss A/AAAA/CNAME/TXT, delegation and TTL planning.

**Advanced:** Defend migration overlap, rollback, resolver differences and actual TLS/HTTP checks.

### Knowledge check

Lowering TTL right now:

1. Erases every previously cached answer

2. Affects future fetched records but not all existing caches instantly

3. Creates an HTTP redirect

Answer: 2. Previously cached answers can remain valid according to their original lifetime.

### Prerecorded video transcript

**Build an intuition**

Let us understand dns management. A phone book maps a name to a number. People who wrote down yesterday number may keep using it until they check again. Changing the book cannot hang up every current call. DNS caches and existing network connections behave similarly. DNS translates names into records such as addresses. Managing DNS includes authoritative records, TTL, delegation and safe changes. It is not an HTTP redirect and does not instantly move every existing connection.

**Follow the normal path**

Follow the normal path. The browser or operating system asks a resolver for the hostname. Existing local or resolver caches may already contain an answer. A resolver without a usable cached answer follows DNS resolution to the authoritative records. Record type and delegation must be configured correctly. SeatSpot changes an application endpoint or validates a domain. A safe release must account for record type, current TTL, certificate/host configuration and rollback rather than assuming Save means every user changed immediately.

**Predict a failure**

Now change one condition. A client may connect to the old endpoint while its answer is still valid. Changing the authoritative record does not instantly erase that cached answer. A common misunderstanding is this: DNS is an HTTP redirect. DNS provides records before the HTTP connection; a redirect is a later HTTP response. Think about this. A resolver cached a one-hour answer ten minutes ago. Does lowering TTL now erase its cache? Pause the video and make your prediction. No. That cached answer can remain until its old expiry. The shorter TTL applies to answers fetched later.

**Work through an example**

Let us reason with a concrete example. A record was cached at 10:00 with a 3,600 second TTL. You lower TTL at 10:10. That existing cache may retain the old answer until about 11:00. The new shorter TTL affects later fetched answers, not already cached copies. Reduce TTL in advance when appropriate, prepare both endpoints and monitor the transition. Keep domain ownership, DNS and hosting configuration separate in your explanation. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Later lookups can obtain the new destination. Clients and resolvers change at different times, so old and new endpoints may both receive traffic. The new address also needs the correct certificate, host routing and healthy application. Successful resolution alone does not prove the website works. When you try the practice task, look for this result. The old cached answer can remain until about 11:00; existing connections are a separate issue.

**Explain it back**

Check your understanding. Keep a rollback path and an appropriate overlap interval. Lower TTL in advance when useful; do not expect a last-second TTL edit to end existing connections. Here is a challenge. Why do two users reach different servers after a DNS update? Pause before the answer. Resolvers fetched answers at different times and may retain previous TTLs. Clients may also reuse existing connections. Inspect records and actual request routing before concluding the update failed. For an interview, discuss A/AAAA/CNAME/TXT, delegation and TTL planning. Say what you would measure, not only which tool you would buy.

### Official references

- [Route 53 and DNS concepts](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html)

- [Kubernetes DNS examples](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)

## 5. Reverse proxy

2 · Networks and APIs

A reverse proxy receives requests on behalf of backend servers and forwards them. It can terminate TLS, route paths or hosts and manage forwarding behavior. It is different from a forward proxy used on behalf of clients.

### Before you start

HTTP request, backend and forwarded header

### Goals

- Trace proxy forwarding

- align limits/timeouts

- define trusted headers

### Everyday picture

A reception desk receives mail for several offices and forwards each envelope internally. Outside visitors know the public address rather than every room. The desk must preserve important information and must not believe a forged note saying that an envelope came from the principal.

### Why this matters

SeatSpot can expose one HTTPS hostname while forwarding application and static paths to different backends. This central entry layer needs deliberate timeout, buffering and trusted-header behavior.

### Engineering model

Decide where TLS terminates and whether backend connections also use TLS. Preserve/transform Host and forwarded headers deliberately. Backend code must trust identity/IP headers only from a known proxy chain.

Set request/body limits, connect/read timeouts and buffering behavior for the workload. A streaming response or WebSocket needs suitable handling rather than assuming ordinary buffered HTTP defaults.

A reverse proxy may also load balance or apply API policies. Avoid treating these roles as mutually exclusive products. Plan proxy redundancy and test backend failure and graceful connection draining.

### Worked estimate

A browser uploads a large image through a proxy to the application.

The application body limit does not help if the proxy rejects it first; conversely, a permissive proxy does not bypass the application validation. The smallest relevant limit wins.

Align intended limits and return understandable errors. For streaming, inspect buffering and timeouts along the full path.

### Instructional sketch

```text
server {
  listen 8080;
  location /api/ {
    proxy_pass http://app:3000;
    proxy_set_header Host $host;
    proxy_connect_timeout 2s;
    proxy_read_timeout 30s;
  }
}
```

A minimal local example, not complete production configuration. proxy_pass URI/trailing-slash behavior matters; configure TLS, trusted headers and workload-specific limits separately.

### Six-step walkthrough

**1. Receive the public request**

The browser talks to one public address. The reverse proxy represents backend servers rather than acting as the browser own outbound proxy.

Check: Server-side entry role

**2. Apply forwarding rules**

Host and path rules select a backend. Request size, deadlines, TLS termination and supported protocols must fit the actual workload.

Check: Explicit proxy policy

**3. Forward the request**

API traffic reaches the API backend and asset traffic can reach another backend. A reverse proxy can also perform load-balancing duties.

Check: Route by host or path

**4. Preserve trusted context**

Forward useful request context, but do not accept forged identity or client-IP headers from arbitrary clients as trusted facts.

Check: Define the trusted proxy chain

**5. Handle streaming deliberately**

Buffering and idle/read timeouts can change what a browser sees. Test streams and long-lived connections end to end instead of assuming default behavior fits.

Check: Observe delivery timing

**6. Protect the proxy tier**

The public entry point needs its own capacity, redundancy and monitoring. Backend replicas do not help if the only proxy is unavailable.

Check: Avoid a new single point

### Predict before checking

A client sends X-Forwarded-For claiming to be an administrator. Should your backend trust it?

Reference: Only through a verified proxy chain with controlled header rewriting. A client-supplied header is not trusted identity.

### Misconception

A reverse proxy and load balancer cannot be the same component.

Correction: These are roles that can overlap in one product.

### Practical task

Inspect a proxy path

- Draw browser → proxy → application.

- Put body limits and timeouts at both boundaries.

- Explain what changes for a long-lived stream or WebSocket.

Expected: The narrowest relevant limit can reject the request; streaming needs deliberate buffering and timeout choices.

### Common mistakes

- Trusting arbitrary forwarded-IP headers.

- Breaking streams with inappropriate buffering/timeouts.

- Assuming proxy and application limits are identical.

### Exercise

An API stream produces tokens but the browser sees them all at once. What might be happening?

Hint: Check intermediary buffering as well as application flushing.

Hint: Observe timing at more than one boundary.

Solution: A proxy/CDN may buffer the response. Verify streaming support, flush behavior, timeout and cache/compression policies across the actual path before changing application logic blindly.

### Interview questions

**Reverse proxy versus forward proxy?**

A reverse proxy represents servers to incoming clients. A forward proxy represents clients making outbound requests. Either can have additional security or caching roles.

Follow-up: Where is the trust boundary for client identity?

**Why is the client IP difficult?**

Multiple proxies can add or rewrite headers. Trust only headers supplied by verified infrastructure and define how the chain is parsed.

Follow-up: What prevents a direct client from spoofing that header?

### Practice depth

**Foundation:** Explain forwarding on behalf of servers.

**Practical:** Discuss TLS termination, headers, limits and connection draining.

**Advanced:** Defend trust boundaries, streaming behavior, redundancy and failure observability.

### Knowledge check

Forwarded identity headers should be:

1. Trusted from any client

2. Trusted only through a verified infrastructure boundary

3. Used instead of authorization

Answer: 2. Untrusted clients can forge ordinary HTTP headers.

### Prerecorded video transcript

**Build an intuition**

Let us understand reverse proxy. A reception desk receives mail for several offices and forwards each envelope internally. Outside visitors know the public address rather than every room. The desk must preserve important information and must not believe a forged note saying that an envelope came from the principal. A reverse proxy receives requests on behalf of backend servers and forwards them. It can terminate TLS, route paths or hosts and manage forwarding behavior. It is different from a forward proxy used on behalf of clients.

**Follow the normal path**

Follow the normal path. The browser talks to one public address. The reverse proxy represents backend servers rather than acting as the browser own outbound proxy. Host and path rules select a backend. Request size, deadlines, TLS termination and supported protocols must fit the actual workload. SeatSpot can expose one HTTPS hostname while forwarding application and static paths to different backends. This central entry layer needs deliberate timeout, buffering and trusted-header behavior.

**Predict a failure**

Now change one condition. API traffic reaches the API backend and asset traffic can reach another backend. A reverse proxy can also perform load-balancing duties. A common misunderstanding is this: A reverse proxy and load balancer cannot be the same component. These are roles that can overlap in one product. Think about this. A client sends X-Forwarded-For claiming to be an administrator. Should your backend trust it? Pause the video and make your prediction. Only through a verified proxy chain with controlled header rewriting. A client-supplied header is not trusted identity.

**Work through an example**

Let us reason with a concrete example. A browser uploads a large image through a proxy to the application. The application body limit does not help if the proxy rejects it first; conversely, a permissive proxy does not bypass the application validation. The smallest relevant limit wins. Align intended limits and return understandable errors. For streaming, inspect buffering and timeouts along the full path. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Forward useful request context, but do not accept forged identity or client-IP headers from arbitrary clients as trusted facts. Buffering and idle/read timeouts can change what a browser sees. Test streams and long-lived connections end to end instead of assuming default behavior fits. When you try the practice task, look for this result. The narrowest relevant limit can reject the request; streaming needs deliberate buffering and timeout choices.

**Explain it back**

Check your understanding. The public entry point needs its own capacity, redundancy and monitoring. Backend replicas do not help if the only proxy is unavailable. Here is a challenge. An API stream produces tokens but the browser sees them all at once. What might be happening? Pause before the answer. A proxy/CDN may buffer the response. Verify streaming support, flush behavior, timeout and cache/compression policies across the actual path before changing application logic blindly. For an interview, discuss TLS termination, headers, limits and connection draining. Say what you would measure, not only which tool you would buy.

### Official references

- [NGINX reverse proxy](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)

## 6. Load balancing

2 · Networks and APIs

One address receives requests and shares them across healthy copies of your application. It chooses a destination; it does not create extra servers or make slow database queries disappear.

### Before you start

Client, request, server and replica

### Goals

- Trace a request to a healthy replica

- distinguish routing from creating capacity

- calculate survivor capacity

### Everyday picture

A school has three lunch counters. A helper sends each child to an open counter instead of letting everyone crowd around the first. If a counter closes, the helper stops using it. But if all counters share one empty kitchen, the helper cannot create food. Likewise, distributing requests does not remove a shared database bottleneck.

### Why this matters

In our fictional SeatSpot ticket app, many people open the same event at once. One application instance becomes overloaded while a second has spare capacity. A load balancer makes the spare capacity reachable through the same public endpoint.

### Engineering model

At layer 4, routing works with transport connections; at layer 7 it can inspect HTTP paths, hosts or headers. Pick based on protocol, routing needs and operational cost rather than assuming layer 7 is always better.

Round robin distributes turns, not equal processing time. Least-connections can help with different connection lifetimes; weights can reflect unequal capacity. Health/readiness checks must represent whether a target can actually serve traffic.

Keep login/session state outside individual application memory when requests may reach different replicas. Drain old connections during removal. Retries of booking/payment requests need idempotency keys so a lost response does not create a second purchase.

### Worked estimate

Suppose one tested replica handles 200 requests/second within the latency objective and the expected peak is 450.

Three replicas provide 600 requests/second in the simplified model. Losing one leaves 400, below the peak. Four leave 600 after one failure. Real capacity must be load-tested with the database and dependencies.

Use four if that failure headroom is required and affordable. Monitor per-target latency, error rate and queueing; do not infer usable capacity from instance count alone.

### Instructional sketch

```text
upstream seatspot {
  server app-a:3000;
  server app-b:3000;
}
server {
  listen 8080;
  location / { proxy_pass http://seatspot; }
}
```

This minimal reverse-proxy configuration shares requests between two targets. It omits production TLS, timeouts and platform-specific health checks. Run such infrastructure locally or in your own environment, not in the browser compiler.

### Six-step walkthrough

**1. One public address**

Visitors send event requests to one endpoint. The load balancer selects an application target so visitors do not need to know individual server addresses.

Check: One entry point

**2. Share requests**

Alternate requests between App A and App B. This shares turns, but a slow request can still occupy one target much longer than another.

Check: Policy: round robin

**3. A target fails**

App A stops passing readiness checks. Detection takes time; requests already in flight may fail and must be handled safely by the client.

Check: App A unavailable

**4. Use the healthy target**

New requests go to App B after the target is removed. App B needs enough spare capacity; routing cannot manufacture capacity during an outage.

Check: Survivor capacity matters

**5. Protect the booking**

Both copies use the same order system. A repeated booking request carries the same idempotency key so a lost response does not charge twice.

Check: One logical order

**6. Measure the whole path**

Check latency and errors at the balancer, application and database. If both applications wait on the database, adding routing rules will not fix that bottleneck.

Check: Watch tail latency

### Predict before checking

App A fails. Can App B always take all its traffic?

Reference: Only if App B and the shared dependencies have enough tested spare capacity. Health checks also take time to remove App A.

### Misconception

Round robin means equal CPU usage.

Correction: It shares turns; request cost and connection lifetime can differ.

### Practical task

Route six paper requests

- Draw two app boxes and one shared database.

- Assign six requests alternately to the apps.

- Cross out App A, then recalculate capacity before rerouting.

Expected: The surviving target receives new traffic, but the database remains shared.

### Common mistakes

- Calling round robin a guarantee of equal CPU usage.

- Making the load balancer a single unprotected instance.

- Retrying a purchase without an idempotency key.

### Exercise

You have three replicas each safe at 150 requests/second. Peak demand is 350. Can you survive one replica failing?

Hint: Calculate surviving capacity, not total capacity.

Hint: Separate the mathematical estimate from measured performance.

Solution: After a failure, two replicas provide 300, below 350. Four total leave 450 after one failure in this simplified model. Also test dependency limits and the actual request mix.

### Interview questions

**How would you choose a load-balancing policy?**

Start with request shape, connection lifetime, replica capacity and state. Use a simple policy, health checks and observed tail latency; change it when measurements show imbalance.

Follow-up: What happens to active WebSocket connections during scale-in?

**Does a load balancer make a system highly available?**

It is one part. The balancing tier, application replicas, data layer and failure detection all need suitable redundancy and recovery. Shared dependencies can still fail the request.

Follow-up: Where would you look when every target is slow at once?

### Practice depth

**Foundation:** Explain one request and a failed target.

**Practical:** Defend a routing policy, session state and failure headroom.

**Advanced:** Discuss correlated failures, draining, retries and measured tail latency.

### Knowledge check

A load balancer is healthy but all database calls are slow. What should you investigate?

1. Only add another DNS record

2. The shared database and dependency saturation

3. Remove health checks

Answer: 2. The application can share work and still wait on the same constrained dependency. Measure the request path before scaling.

### Prerecorded video transcript

**Build an intuition**

Let us understand load balancing. A school has three lunch counters. A helper sends each child to an open counter instead of letting everyone crowd around the first. If a counter closes, the helper stops using it. But if all counters share one empty kitchen, the helper cannot create food. Likewise, distributing requests does not remove a shared database bottleneck. One address receives requests and shares them across healthy copies of your application. It chooses a destination; it does not create extra servers or make slow database queries disappear.

**Follow the normal path**

Follow the normal path. Visitors send event requests to one endpoint. The load balancer selects an application target so visitors do not need to know individual server addresses. Alternate requests between App A and App B. This shares turns, but a slow request can still occupy one target much longer than another. In our fictional SeatSpot ticket app, many people open the same event at once. One application instance becomes overloaded while a second has spare capacity. A load balancer makes the spare capacity reachable through the same public endpoint.

**Predict a failure**

Now change one condition. App A stops passing readiness checks. Detection takes time; requests already in flight may fail and must be handled safely by the client. A common misunderstanding is this: Round robin means equal CPU usage. It shares turns; request cost and connection lifetime can differ. Think about this. App A fails. Can App B always take all its traffic? Pause the video and make your prediction. Only if App B and the shared dependencies have enough tested spare capacity. Health checks also take time to remove App A.

**Work through an example**

Let us reason with a concrete example. Suppose one tested replica handles 200 requests/second within the latency objective and the expected peak is 450. Three replicas provide 600 requests/second in the simplified model. Losing one leaves 400, below the peak. Four leave 600 after one failure. Real capacity must be load-tested with the database and dependencies. Use four if that failure headroom is required and affordable. Monitor per-target latency, error rate and queueing; do not infer usable capacity from instance count alone. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. New requests go to App B after the target is removed. App B needs enough spare capacity; routing cannot manufacture capacity during an outage. Both copies use the same order system. A repeated booking request carries the same idempotency key so a lost response does not charge twice. When you try the practice task, look for this result. The surviving target receives new traffic, but the database remains shared.

**Explain it back**

Check your understanding. Check latency and errors at the balancer, application and database. If both applications wait on the database, adding routing rules will not fix that bottleneck. Here is a challenge. You have three replicas each safe at 150 requests/second. Peak demand is 350. Can you survive one replica failing? Pause before the answer. After a failure, two replicas provide 300, below 350. Four total leave 450 after one failure in this simplified model. Also test dependency limits and the actual request mix. For an interview, defend a routing policy, session state and failure headroom. Say what you would measure, not only which tool you would buy.

### Official references

- [NGINX HTTP load balancing](https://nginx.org/en/docs/http/load_balancing.html)

- [Kubernetes Services](https://kubernetes.io/docs/concepts/services-networking/service/)

## 7. API gateway

2 · Networks and APIs

An API gateway is an entry layer that applies shared API policies and routes requests to services. Authentication, quotas and request validation may live there, but business authorization still belongs near the protected data.

### Before you start

Authentication, service and record ownership

### Goals

- Separate authentication from authorization

- trace routing

- bound fan-out

### Everyday picture

A school reception desk checks visitor identity and sends visitors to the right office. Passing reception does not mean a visitor can open every cupboard. Services still decide which records or actions that person is permitted to access.

### Why this matters

SeatSpot exposes event, order and payment services through one public API. Shared routing and coarse policies can be managed consistently, while each service owns its business rules.

### Engineering model

An API gateway may terminate TLS, validate tokens, apply request limits and route by API version/path. A reverse proxy can overlap with these capabilities; these are roles, not necessarily separate products.

Verify token issuer, audience, expiry and signature using a maintained implementation. Do not trust user-supplied identity headers. The order service must still verify that this user owns the requested order.

Protect the gateway itself with capacity, redundancy and observability. Aggregating many downstream calls can create latency and failure coupling; define deadlines and keep the entry layer from becoming a large business-logic monolith.

### Worked estimate

A mobile screen calls events and orders through one gateway.

Its latency includes gateway work plus downstream waits. Two parallel calls take approximately the slower path plus overhead; two sequential calls add their delays. Real dependency behavior and timeouts determine the result.

Keep routing/coarse policy central but preserve domain authorization and tracing in services. Test a gateway outage and a single unhealthy downstream service.

### Instructional sketch

```text
GET /api/events/:id  -> event service
GET /api/orders/:id  -> order service
Gateway: validate token, request size, coarse quota
Order service: verify ownership for this order
```

Architecture sketch only. Paths and policy wording are illustrative, not a deployed gateway or complete authentication implementation.

### Six-step walkthrough

**1. Enter one API boundary**

The client calls a public API address. The gateway provides a shared routing boundary instead of requiring clients to know every internal service location.

Check: One public API surface

**2. Apply coarse policy**

Validate the request and supported identity credentials with maintained security libraries. Reject oversized or invalid traffic before forwarding expensive work.

Check: Authenticate and limit

**3. Route by responsibility**

Event requests go to the event service; order requests go to the order service. API versions and paths should have deliberate routing rules.

Check: Route to the owner

**4. Authorize the record**

The order service checks ownership and allowed actions using verified identity. Passing gateway authentication does not grant access to another visitor order.

Check: Resource authorization

**5. Bound aggregation**

If one API request fans out, set deadlines and partial-failure behavior. A slow optional service should not hold every gateway worker indefinitely.

Check: Budget downstream work

**6. Operate the entry tier**

Trace requests through the boundary and test gateway capacity and redundancy. Centralizing policy is useful, but it also creates an important operational dependency.

Check: Observe the complete path

### Predict before checking

A valid user changes /orders/17 to /orders/18. Which boundary must still verify ownership?

Reference: The order service or data-access boundary must authorize that record. Passing gateway authentication is insufficient.

### Misconception

The gateway replaces all service authorization.

Correction: Each service must protect its business actions and resources.

### Practical task

Trace a protected order request

- Draw the client, gateway and order owner.

- Mark token validation at the gateway.

- Mark record ownership at the service and test another user’s order ID.

Expected: A verified identity does not grant access to every record.

### Common mistakes

- Assuming token validation proves ownership of every resource.

- Forwarding client-supplied identity headers as trusted identity.

- Creating one unbounded aggregation request.

### Exercise

A signed-in user changes an order ID in the URL. Which component must stop cross-user access?

Hint: Authentication answers who, not whether this order belongs to them.

Hint: Enforce ownership in the data/service boundary.

Solution: The order service must perform resource-level authorization using verified identity. Gateway checks are useful but cannot replace ownership enforcement.

### Interview questions

**API gateway versus reverse proxy?**

A reverse proxy forwards requests on behalf of servers. An API gateway specializes that entry role with API-facing policy and lifecycle features; one product may perform both.

Follow-up: What logic should stay out of the gateway?

**What is your gateway failure strategy?**

Use a suitably redundant entry tier, bounded work and observability. Analyze whether bypass is safe; bypassing authentication or limits is not an acceptable automatic fallback.

Follow-up: How do you rotate validation keys safely?

### Practice depth

**Foundation:** Describe routing through one API boundary.

**Practical:** Explain token checks, quotas, deadlines and resource ownership.

**Advanced:** Defend aggregation budgets, redundancy, key rotation and policy bypass risks.

### Knowledge check

A valid access token means:

1. The user may read every order

2. Identity may be established, but resource authorization is still needed

3. Rate limits no longer apply

Answer: 2. Authentication and resource-level authorization solve different questions.

### Prerecorded video transcript

**Build an intuition**

Let us understand api gateway. A school reception desk checks visitor identity and sends visitors to the right office. Passing reception does not mean a visitor can open every cupboard. Services still decide which records or actions that person is permitted to access. An API gateway is an entry layer that applies shared API policies and routes requests to services. Authentication, quotas and request validation may live there, but business authorization still belongs near the protected data.

**Follow the normal path**

Follow the normal path. The client calls a public API address. The gateway provides a shared routing boundary instead of requiring clients to know every internal service location. Validate the request and supported identity credentials with maintained security libraries. Reject oversized or invalid traffic before forwarding expensive work. SeatSpot exposes event, order and payment services through one public API. Shared routing and coarse policies can be managed consistently, while each service owns its business rules.

**Predict a failure**

Now change one condition. Event requests go to the event service; order requests go to the order service. API versions and paths should have deliberate routing rules. A common misunderstanding is this: The gateway replaces all service authorization. Each service must protect its business actions and resources. Think about this. A valid user changes /orders/17 to /orders/18. Which boundary must still verify ownership? Pause the video and make your prediction. The order service or data-access boundary must authorize that record. Passing gateway authentication is insufficient.

**Work through an example**

Let us reason with a concrete example. A mobile screen calls events and orders through one gateway. Its latency includes gateway work plus downstream waits. Two parallel calls take approximately the slower path plus overhead; two sequential calls add their delays. Real dependency behavior and timeouts determine the result. Keep routing/coarse policy central but preserve domain authorization and tracing in services. Test a gateway outage and a single unhealthy downstream service. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. The order service checks ownership and allowed actions using verified identity. Passing gateway authentication does not grant access to another visitor order. If one API request fans out, set deadlines and partial-failure behavior. A slow optional service should not hold every gateway worker indefinitely. When you try the practice task, look for this result. A verified identity does not grant access to every record.

**Explain it back**

Check your understanding. Trace requests through the boundary and test gateway capacity and redundancy. Centralizing policy is useful, but it also creates an important operational dependency. Here is a challenge. A signed-in user changes an order ID in the URL. Which component must stop cross-user access? Pause before the answer. The order service must perform resource-level authorization using verified identity. Gateway checks are useful but cannot replace ownership enforcement. For an interview, explain token checks, quotas, deadlines and resource ownership. Say what you would measure, not only which tool you would buy.

### Official references

- [Kubernetes service entry concepts](https://kubernetes.io/docs/concepts/services-networking/service/)

- [API Gateway throttling](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)

## 8. CDN

2 · Networks and APIs

A content delivery network serves suitable content from locations closer to users. It can cache public assets and reduce origin traffic. It does not make private or rapidly changing data safe to cache automatically.

### Before you start

HTTP response, public asset and cache key

### Goals

- Follow edge hit/miss paths

- distinguish public/private responses

- use versioned asset URLs

### Everyday picture

A publisher places copies of a book in many nearby libraries. A student borrows locally instead of travelling to the printing factory. A personalized sealed letter should not be put on the shared shelf. Similarly, images and versioned scripts differ from private booking responses.

### Why this matters

SeatSpot posters and JavaScript bundles are useful near visitors. The booking API still needs authorization, correct seat state and an explicit cache policy.

### Engineering model

Distinguish origin, edge cache and cache key. Query parameters, request headers and cookies can affect the representation. A key that combines different users can expose private content.

Use content-hashed names for immutable assets and appropriate Cache-Control. Replacing bytes behind the same long-cached name can leave older copies visible until expiry or invalidation.

CDN routing and cache state vary by location. Measure real-user latency and origin errors. A cache miss, dynamic route or invalidation still depends on the origin.

### Worked estimate

An illustrative 1 MB poster is requested 10,000 times.

Uncached origin transfer would be about 10 GB in decimal units. A 90% edge hit rate would reduce those origin payload reads to roughly 1 GB, ignoring overhead and refresh behavior.

Use explicit public asset policies and versioned filenames; treat booking/account routes separately. Costs, topology and actual hit rate depend on the provider and workload.

### Instructional sketch

```text
Cache-Control: public, max-age=31536000, immutable
# Suitable only when the URL changes with the content:
/assets/event-poster.7f3a9c.webp

# Example private account response:
Cache-Control: private, no-store
```

Header examples, not a complete privacy policy. Verify behavior in browsers and intermediaries; do not apply an immutable public policy to personalized responses.

### Six-step walkthrough

**1. Choose the route**

A visitor requests a public poster. The content delivery network routes the request to a suitable edge location rather than always going directly to the origin.

Check: Distance affects latency

**2. Return a cached asset**

If the edge has a valid copy, it returns that representation. This can reduce both response latency and repeated origin transfer.

Check: Edge hit

**3. Fetch on a miss**

A missing or expired representation needs an origin fetch. The origin and its network path still matter for uncached work.

Check: Origin remains a dependency

**4. Use a versioned URL**

When asset bytes change, publish a new content-versioned name. Long-lived immutable caching only fits a URL whose content will not change.

Check: New bytes, new identity

**5. Separate private data**

An account or booking response may be personal and time-sensitive. Do not place it on the shared public cache path without a deliberately safe policy.

Check: Cache privacy is explicit

**6. Measure each path**

Compare edge hits, misses and private requests separately. A fast cached poster does not show whether the booking API meets its latency and correctness objectives.

Check: Measure user journeys

### Predict before checking

Can an account response use the same public cache policy as a versioned stylesheet?

Reference: No. Private representations need deliberate cache keys and policies. Shared caching can leak another user’s response.

### Misconception

A CDN removes the origin from every request.

Correction: Cache misses and dynamic requests still depend on the origin.

### Practical task

Classify cacheable responses

- List a hashed CSS file, event poster and account statement.

- Assign public immutable or private/no-store policies with reasons.

- Change one asset and decide whether its URL must change.

Expected: A content-hashed public file is a suitable immutable candidate; the account statement is not.

### Common mistakes

- Caching personalized responses without an identity-safe key.

- Calling every CDN request a cache hit.

- Replacing an immutable file without changing its URL.

### Exercise

A new logo is uploaded at the old immutable URL but users see the previous one. What is a safer release approach?

Hint: Content identity belongs in the URL.

Hint: Updating source files is separate from deploying them.

Solution: Deploy the new asset under a content-versioned URL and update references. Confirm the production deployment, response headers and edge behavior; invalidate legacy copies if necessary.

### Interview questions

**Does a CDN remove the need for an origin?**

No. Misses and noncached requests still need origin behavior unless content is fully hosted at the edge. Explain the request classes and failure paths.

Follow-up: How would you test origin failure?

**How do you cache an authenticated API?**

First decide whether caching is allowed. Private identity and authorization vary; bypassing shared cache may be safer. Explicitly validate cache keys and policies.

Follow-up: Which cookie or header changes the response?

### Practice depth

**Foundation:** Explain an edge hit and miss.

**Practical:** Defend cache keys, expiry and invalidation.

**Advanced:** Discuss regional hit rates, origin failures, personalization and bandwidth cost.

### Knowledge check

Which asset suits immutable public caching?

1. A changing account balance at one fixed URL

2. A content-hashed public CSS file

3. A private session token

Answer: 2. The URL changes with the bytes, so clients can retain that exact public representation.

### Prerecorded video transcript

**Build an intuition**

Let us understand cdn. A publisher places copies of a book in many nearby libraries. A student borrows locally instead of travelling to the printing factory. A personalized sealed letter should not be put on the shared shelf. Similarly, images and versioned scripts differ from private booking responses. A content delivery network serves suitable content from locations closer to users. It can cache public assets and reduce origin traffic. It does not make private or rapidly changing data safe to cache automatically.

**Follow the normal path**

Follow the normal path. A visitor requests a public poster. The content delivery network routes the request to a suitable edge location rather than always going directly to the origin. If the edge has a valid copy, it returns that representation. This can reduce both response latency and repeated origin transfer. SeatSpot posters and JavaScript bundles are useful near visitors. The booking API still needs authorization, correct seat state and an explicit cache policy.

**Predict a failure**

Now change one condition. A missing or expired representation needs an origin fetch. The origin and its network path still matter for uncached work. A common misunderstanding is this: A CDN removes the origin from every request. Cache misses and dynamic requests still depend on the origin. Think about this. Can an account response use the same public cache policy as a versioned stylesheet? Pause the video and make your prediction. No. Private representations need deliberate cache keys and policies. Shared caching can leak another user’s response.

**Work through an example**

Let us reason with a concrete example. An illustrative 1 MB poster is requested 10,000 times. Uncached origin transfer would be about 10 GB in decimal units. A 90% edge hit rate would reduce those origin payload reads to roughly 1 GB, ignoring overhead and refresh behavior. Use explicit public asset policies and versioned filenames; treat booking/account routes separately. Costs, topology and actual hit rate depend on the provider and workload. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. When asset bytes change, publish a new content-versioned name. Long-lived immutable caching only fits a URL whose content will not change. An account or booking response may be personal and time-sensitive. Do not place it on the shared public cache path without a deliberately safe policy. When you try the practice task, look for this result. A content-hashed public file is a suitable immutable candidate; the account statement is not.

**Explain it back**

Check your understanding. Compare edge hits, misses and private requests separately. A fast cached poster does not show whether the booking API meets its latency and correctness objectives. Here is a challenge. A new logo is uploaded at the old immutable URL but users see the previous one. What is a safer release approach? Pause before the answer. Deploy the new asset under a content-versioned URL and update references. Confirm the production deployment, response headers and edge behavior; invalidate legacy copies if necessary. For an interview, defend cache keys, expiry and invalidation. Say what you would measure, not only which tool you would buy.

### Official references

- [CloudFront concepts](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html)

- [HTTP caching specification](https://www.rfc-editor.org/rfc/rfc9111)

## 9. TCP, UDP, QUIC and delivery guarantees

2 · Networks and APIs

Transport protocols move bytes or datagrams. Choose them for the application’s delay and delivery needs; no transport proves that a business transaction committed.

### Before you start

Client, server and IP addresses

### Goals

- Choose the message meaning: Transport protocols move bytes or datagrams. Choose them for the application’s delay and delivery needs; no transport proves that a business transaction committed.

- Process at the receiver: Use ordinary HTTPS APIs as the first choice for business commands. For real-time media or telemetry, define freshness, ordering and loss tolerance before choosing a transport.

- Practise: The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?

### Everyday picture

TCP resembles a numbered series of letters with missing pieces resent before the reader sees a complete stream. UDP resembles postcards that may arrive late, out of order or not at all. QUIC builds reliable streams and other features over UDP; using UDP does not automatically make an application unreliable.

### Why this matters

A dropped connection after payment can leave the client unsure whether the order succeeded. Reliable transport and reliable business outcomes are different layers.

### Engineering model

TCP provides an ordered byte stream to an application, with congestion control and retransmission. It has no built-in application message boundaries; a protocol must frame its messages. A timeout or reset still leaves uncertainty about what the remote application processed.

UDP preserves datagram boundaries but does not itself guarantee delivery or ordering. Voice or game state may prefer fresh updates over delayed old data. Applications still need congestion-aware behaviour, size limits and protection against abuse.

QUIC runs over UDP and provides features including reliable streams, encryption and connection migration. HTTP/3 maps HTTP onto QUIC; HTTP/2 usually uses TCP. Compare actual workload and support rather than assuming a protocol removes latency in every environment.

### Worked estimate

A ride app sends fresh driver locations every two seconds. Checkout submits one payment command. The two paths need different recovery behaviour.

A location that is 12 seconds old has missed six 2-second update intervals. Replaying all six stale positions may be less useful than obtaining the latest one. A lost payment reply must instead be reconciled by command ID.

Use ordinary HTTPS APIs as the first choice for business commands. For real-time media or telemetry, define freshness, ordering and loss tolerance before choosing a transport.

### Instructional sketch

```text
payment command_id = "order-42-attempt-1"
Send command
If reply is lost: query outcome using the same command_id
Do not create a new payment just because TCP disconnected
```

This is outcome logic above the transport. An application must store and check command identity; the network stack does not implement payment idempotency.

### Six-step walkthrough

**1. Choose the message meaning**

A position update says where a driver was at a particular time. A payment command requests a durable financial effect. Do not give them identical retry rules.

Check: Freshness vs durability

**2. Send across a transport**

The network may delay or drop packets. TCP or QUIC can retransmit within their connection semantics; UDP alone does not promise that.

Check: Transport boundary

**3. Process at the receiver**

The application validates the message and decides whether to commit data. Delivery to a socket is not a database commit.

Check: App boundary

**4. Lose the reply**

The receiver may commit and then lose its reply. A client timeout cannot distinguish that case from a request that never arrived.

Check: Unknown outcome

**5. Check the durable outcome**

Query by the stable command ID. For telemetry, inspect timestamp and sequence and discard stale state according to policy.

Check: Identity + time

**6. Retry with meaning**

Resend a business command with duplicate protection, or ask for the newest state. The operation’s contract determines the safe action.

Check: Application guarantee

### Predict before checking

The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?

Reference: No. The server may have committed before the reply was lost. Show pending, check the stored outcome by a stable request ID and reconcile with the provider. Repeating with a new identity can charge twice even if the transport was reliable.

### Misconception

TCP guarantees exactly one business transaction.

Correction: Transport reliability does not replace application idempotency, durable state and outcome verification.

### Practical task

Work it out on paper or in your own project

- The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?

- Write the assumptions and work through this example: A location that is 12 seconds old has missed six 2-second update intervals. Replaying all six stale positions may be less useful than obtaining the latest one. A lost payment reply must instead be reconciled by command ID.

- Compare your result with the worked solution, then change one assumption.

Expected: No. The server may have committed before the reply was lost. Show pending, check the stored outcome by a stable request ID and reconcile with the provider. Repeating with a new identity can charge twice even if the transport was reliable.

### Common mistakes

- TCP guarantees exactly one business transaction.

- What can independent QUIC streams improve, and what bandwidth or server limits remain shared?

### Exercise

The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?

Hint: The network may delay or drop packets. TCP or QUIC can retransmit within their connection semantics; UDP alone does not promise that.

Hint: Query by the stable command ID. For telemetry, inspect timestamp and sequence and discard stale state according to policy.

Solution: No. The server may have committed before the reply was lost. Show pending, check the stored outcome by a stable request ID and reconcile with the provider. Repeating with a new identity can charge twice even if the transport was reliable.

### Interview questions

**When would UDP be a reasonable choice?**

When the application can define useful behaviour under loss, delay and reordering, such as fresh interactive media. Explain how it handles congestion, security and stale data rather than saying UDP is simply faster.

Follow-up: What can independent QUIC streams improve, and what bandwidth or server limits remain shared?

**How would you investigate this failure: The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?**

No. The server may have committed before the reply was lost. Show pending, check the stored outcome by a stable request ID and reconcile with the provider. Repeating with a new identity can charge twice even if the transport was reliable.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** When would UDP be a reasonable choice?

**Practical:** The checkout socket closes after the app sends a payment request. Can you conclude that the payment failed?

**Advanced:** What can independent QUIC streams improve, and what bandwidth or server limits remain shared?

### Knowledge check

Which statement is the safest starting point for tcp, udp, quic and delivery guarantees?

1. Transport reliability does not replace application idempotency, durable state and outcome verification.

2. TCP guarantees exactly one business transaction.

3. Adding more servers removes every correctness problem.

Answer: 1. Transport reliability does not replace application idempotency, durable state and outcome verification.

### Official references

- [IETF: TCP](https://www.rfc-editor.org/rfc/rfc9293)

- [IETF: QUIC](https://www.rfc-editor.org/rfc/rfc9000)

## 10. HTTP and REST: design an understandable API

2 · Networks and APIs

HTTP defines request and response messages. REST is an architectural style often used to expose resources through a consistent API; using JSON alone does not make an API RESTful.

### Before you start

Client-server requests and basic JSON

### Goals

- Describe the resource: HTTP defines request and response messages. REST is an architectural style often used to expose resources through a consistent API; using JSON alone does not make an API RESTful.

- Commit or accept work: Offer a bounded page size, document the error schema, and return the existing booking outcome for a replayed command whose identity and payload match.

- Practise: A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?

### Everyday picture

A library catalogue gives each book a stable identifier and defines allowed actions such as viewing or borrowing. An API also needs names, actions and clear outcomes. A successful-looking envelope is not enough if the action inside it failed.

### Why this matters

Good API contracts let a frontend know whether a booking was accepted, rejected or still processing, and make retries and pagination predictable.

### Engineering model

An HTTP request has a method, target, headers and sometimes a body. Responses have a status, headers and optional body. GET should be safe; PUT is defined as idempotent, while a POST command needs an explicit duplicate policy if clients may retry it.

Represent resources with stable identifiers. Validate inputs on the server, return consistent errors, and authorize every resource access. A 202 response means accepted for processing, not completed. Include a status resource for asynchronous jobs.

Pagination needs a stable ordering and a limit. Cursor pagination over (created_at,id) avoids some offset costs but still needs a defined policy for changed data. ETags and conditional requests help cache validation or optimistic updates; they are not a substitute for database constraints.

### Worked estimate

A client creates a booking and then polls its status. Two browser retries carry the same idempotency key and identical request body.

A 100-item page at 1 kB per item is about 100 kB of payload before headers and compression. Fetching 50,000 items at once would be about 50 MB and increases memory and timeout risk.

Offer a bounded page size, document the error schema, and return the existing booking outcome for a replayed command whose identity and payload match.

### Instructional sketch

```text
POST /bookings
Idempotency-Key: booking-attempt-123
{"showId":42,"seatId":"B7"}

202 Accepted
Location: /bookings/b_123
{"id":"b_123","status":"pending"}

GET /bookings/b_123
```

Illustrative HTTP contract. Store the key and payload fingerprint durably with the operation; reject accidental reuse of the key for different inputs.

### Six-step walkthrough

**1. Describe the resource**

The client sends a seat and show identifier with a stable operation key. The server treats body fields as untrusted input.

Check: Request contract

**2. Authenticate and validate**

Check the caller and requested resource, then validate business fields. A well-formed JSON body may still be unauthorized or invalid.

Check: 4xx when rejected

**3. Commit or accept work**

The service either commits a known result or records pending work. The status code and body must describe which happened.

Check: Known vs pending

**4. Expose status**

Return a stable status URL for work that finishes later. The client can refresh without submitting a new command.

Check: GET status

**5. Replay a duplicate**

Look up the operation key and compare inputs. Return the existing result instead of starting the same booking twice.

Check: One logical operation

**6. Check the contract**

Test malformed inputs, forbidden records, duplicate requests and lost replies, not just the successful 200 response.

Check: Contract tests

### Predict before checking

A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?

Reference: No. Show processing and use the returned status resource until the server reports ready or failed. Accepted describes queued responsibility, not completed transcoding. A client refresh should check the same job rather than create another job.

### Misconception

Every successful HTTP status means the whole business process is complete.

Correction: Describe whether an operation is complete or merely accepted, and provide a way to check its durable status.

### Practical task

Work it out on paper or in your own project

- A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?

- Write the assumptions and work through this example: A 100-item page at 1 kB per item is about 100 kB of payload before headers and compression. Fetching 50,000 items at once would be about 50 MB and increases memory and timeout risk.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Show processing and use the returned status resource until the server reports ready or failed. Accepted describes queued responsibility, not completed transcoding. A client refresh should check the same job rather than create another job.

### Common mistakes

- Every successful HTTP status means the whole business process is complete.

- How would cursor pagination behave when records are inserted or removed between requests?

### Exercise

A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?

Hint: Check the caller and requested resource, then validate business fields. A well-formed JSON body may still be unauthorized or invalid.

Hint: Look up the operation key and compare inputs. Return the existing result instead of starting the same booking twice.

Solution: No. Show processing and use the returned status resource until the server reports ready or failed. Accepted describes queued responsibility, not completed transcoding. A client refresh should check the same job rather than create another job.

### Interview questions

**How do you make a POST safe to retry?**

Define a command identity, persist it with a payload fingerprint and the result or pending state, and handle concurrent duplicates atomically. Keep the retention and provider contract explicit. HTTP alone does not deduplicate arbitrary POST requests.

Follow-up: How would cursor pagination behave when records are inserted or removed between requests?

**How would you investigate this failure: A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?**

No. Show processing and use the returned status resource until the server reports ready or failed. Accepted describes queued responsibility, not completed transcoding. A client refresh should check the same job rather than create another job.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How do you make a POST safe to retry?

**Practical:** A server returns 202 Accepted for a video upload. Should the UI say the video is ready to watch?

**Advanced:** How would cursor pagination behave when records are inserted or removed between requests?

### Knowledge check

Which statement is the safest starting point for http and rest: design an understandable api?

1. Every successful HTTP status means the whole business process is complete.

2. Adding more servers removes every correctness problem.

3. Describe whether an operation is complete or merely accepted, and provide a way to check its durable status.

Answer: 3. Describe whether an operation is complete or merely accepted, and provide a way to check its durable status.

### Official references

- [MDN: HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)

- [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110)

## 11. Polling, SSE and WebSockets

2 · Networks and APIs

Real-time delivery means choosing how updates travel, how clients reconnect, and how missed messages are recovered. A permanently open connection is only one part of the design.

### Before you start

HTTP requests and asynchronous work

### Goals

- Open an authorized stream: Real-time delivery means choosing how updates travel, how clients reconnect, and how missed messages are recovered. A permanently open connection is only one part of the design.

- Deliver an event: Start with SSE for one-way progress if infrastructure supports it. Give events monotonic IDs per job and a snapshot fallback when a cursor is too old.

- Practise: A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?

### Everyday picture

Polling is repeatedly asking a receptionist whether a parcel arrived. SSE is asking them to notify you when it arrives. A WebSocket is a two-way conversation kept open. In every case, if your phone disconnects, you still need a way to find messages you missed.

### Why this matters

Chat, live dashboards and job progress have different directions and update rates. Pick the simplest communication pattern that fits those needs.

### Engineering model

Polling is easy to operate and works well for infrequent updates, but adds repeated requests and delay. Long polling waits for an event or timeout before asking again. Use backoff, jitter and bounded server waits.

Server-Sent Events deliver a server-to-browser event stream over HTTP. Event IDs can support resumption if the server keeps replayable history and implements the cursor contract. A connection reopening does not recreate deleted history.

WebSockets support bidirectional messaging. Add authentication at connect and authorization for subscriptions, heartbeat and idle handling, message size limits and slow-consumer policies. Persist important events separately from connection presence.

### Worked estimate

10,000 clients watch a job dashboard. Most jobs change only once every 30 seconds; the dashboard needs updates within a few seconds.

Polling every 2 seconds makes about 10,000 ÷ 2 = 5,000 requests/second even if nothing changes. A push stream reduces empty polling but still holds 10,000 connections and needs capacity for reconnect bursts.

Start with SSE for one-way progress if infrastructure supports it. Give events monotonic IDs per job and a snapshot fallback when a cursor is too old.

### Instructional sketch

```text
event: progress
id: 107
data: {"jobId":"j42","percent":60}

Reconnect with last seen cursor 107
Server: replay later events, or return a fresh snapshot if history expired
```

Wire example for SSE. Resumption requires application support, durable or retained event history and permission checks on every job subscription.

### Six-step walkthrough

**1. Open an authorized stream**

The user subscribes to a specific job or conversation. Check access before sending any event, not after the first payload.

Check: Subscription boundary

**2. Publish a durable update**

Commit important state before announcing it. A connection server should not be the only place a job result exists.

Check: State before push

**3. Deliver an event**

Send an event identifier with the payload. The client can remember its last applied event and ignore duplicate deliveries.

Check: Cursor 107

**4. Disconnect safely**

A mobile network change can break the connection. Keep the result in storage even when the user has no active socket.

Check: Connection ≠ history

**5. Resume or snapshot**

Ask for events after the last cursor. If history was pruned, fetch a snapshot and a new cursor instead of silently skipping data.

Check: Replay boundary

**6. Bound overload**

Slow consumers get bounded buffers and an explicit resync path. Reconnecting clients use jitter so an outage does not trigger a synchronized storm.

Check: Backpressure

### Predict before checking

A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?

Reference: Tell the client its cursor is outside the replay window and return or request a fresh authorized snapshot with a new cursor. Do not claim the stream replayed all missed events. If every event is legally or financially important, choose a retention and history API that meet that requirement.

### Misconception

WebSockets automatically store and replay every missed message.

Correction: Use explicit message IDs, retained history and a resync contract; an open connection is not a durable message log.

### Practical task

Work it out on paper or in your own project

- A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?

- Write the assumptions and work through this example: Polling every 2 seconds makes about 10,000 ÷ 2 = 5,000 requests/second even if nothing changes. A push stream reduces empty polling but still holds 10,000 connections and needs capacity for reconnect bursts.

- Compare your result with the worked solution, then change one assumption.

Expected: Tell the client its cursor is outside the replay window and return or request a fresh authorized snapshot with a new cursor. Do not claim the stream replayed all missed events. If every event is legally or financially important, choose a retention and history API that meet that requirement.

### Common mistakes

- WebSockets automatically store and replay every missed message.

- How will you handle a deploy that causes 100,000 clients to reconnect together?

### Exercise

A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?

Hint: Commit important state before announcing it. A connection server should not be the only place a job result exists.

Hint: Ask for events after the last cursor. If history was pruned, fetch a snapshot and a new cursor instead of silently skipping data.

Solution: Tell the client its cursor is outside the replay window and return or request a fresh authorized snapshot with a new cursor. Do not claim the stream replayed all missed events. If every event is legally or financially important, choose a retention and history API that meet that requirement.

### Interview questions

**When would you choose SSE instead of WebSockets?**

For mainly server-to-client updates such as job progress, SSE can be simpler. Choose WebSockets when sustained two-way messages justify the connection lifecycle. Compare browser authentication, proxies, replay and operational support, not only latency.

Follow-up: How will you handle a deploy that causes 100,000 clients to reconnect together?

**How would you investigate this failure: A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?**

Tell the client its cursor is outside the replay window and return or request a fresh authorized snapshot with a new cursor. Do not claim the stream replayed all missed events. If every event is legally or financially important, choose a retention and history API that meet that requirement.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** When would you choose SSE instead of WebSockets?

**Practical:** A client reconnects after an hour, but the server retains only ten minutes of events. What should happen?

**Advanced:** How will you handle a deploy that causes 100,000 clients to reconnect together?

### Knowledge check

Which statement is the safest starting point for polling, sse and websockets?

1. Adding more servers removes every correctness problem.

2. Use explicit message IDs, retained history and a resync contract; an open connection is not a durable message log.

3. WebSockets automatically store and replay every missed message.

Answer: 2. Use explicit message IDs, retained history and a resync contract; an open connection is not a durable message log.

### Official references

- [MDN: SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

- [WebSocket protocol](https://www.rfc-editor.org/rfc/rfc6455)

## 12. GraphQL, gRPC and API protocol choices

2 · Networks and APIs

GraphQL lets clients request a shaped graph of fields. gRPC defines typed remote service methods, often using Protocol Buffers. Choose an API style for a concrete communication problem.

### Before you start

HTTP and REST; basic structured data

### Goals

- Choose the consumer: GraphQL lets clients request a shaped graph of fields. gRPC defines typed remote service methods, often using Protocol Buffers. Choose an API style for a concrete communication problem.

- Resolve bounded work: Batch author reads, limit list size and measure backend calls per request. Use explicit deadlines for internal RPCs so an abandoned screen does not keep consuming work.

- Practise: A GraphQL page is slow despite returning little JSON. What do you inspect first?

### Everyday picture

REST is like ordering from a menu of dishes. GraphQL is like selecting the ingredients for a particular plate. gRPC resembles a strongly specified conversation between two kitchen stations. Each still needs limits, permission checks and a policy for mistakes.

### Why this matters

A mobile screen may need fields from several domains, while internal services need a typed low-latency contract. One style is not automatically best for both.

### Engineering model

GraphQL uses a schema and resolvers. Nested fields can trigger many backend calls, so batch related lookups and constrain depth, complexity and page size. Authorization belongs at the underlying data boundary as well as the endpoint.

gRPC uses service definitions and supports patterns including unary calls and streaming. Set deadlines and cancellation, distinguish retryable operations, and evolve schemas compatibly. Browser support often involves a gateway or gRPC-Web rather than an ordinary direct browser call.

REST remains useful for resource APIs and HTTP tooling. Compare payload size, call count, cache behaviour, client needs, debuggability and team support. A typed contract catches some mistakes but does not prove authorization or business correctness.

### Worked estimate

A feed shows 20 posts and the author name for each. A naive GraphQL resolver separately fetches every author record.

One post-list query plus 20 author lookups makes 21 backend calls. A batched author query can reduce that to two calls for this simple model, but does not eliminate the need for database indexes.

Batch author reads, limit list size and measure backend calls per request. Use explicit deadlines for internal RPCs so an abandoned screen does not keep consuming work.

### Instructional sketch

```text
query Feed {
  posts(first: 20) { id title author { id name } }
}

// Backend idea: collect author IDs, fetch in one bounded batch.
// RPC idea: request deadline + trace ID + per-method retry policy.
```

The query is illustrative GraphQL, while the comments describe server responsibilities. The shape of the client response does not reveal the total backend cost.

### Six-step walkthrough

**1. Choose the consumer**

Identify whether the caller is a browser screen, a mobile app or an internal service. That determines tooling and transport constraints.

Check: Consumer first

**2. Define the contract**

Specify resource representations, graph fields or service methods. Decide what old clients will see when the schema changes.

Check: Version compatibility

**3. Resolve bounded work**

Fetch related records in batches where appropriate. Count database operations and enforce limits on nested or repeated work.

Check: Avoid N+1 calls

**4. Propagate deadlines**

If a caller cancels, stop downstream work when possible. A timeout should not automatically replay a non-idempotent mutation.

Check: Deadline budget

**5. Enforce data access**

A valid token cannot authorize every graph field or RPC object. Check access to each protected resource before returning data.

Check: Object authorization

**6. Measure before switching**

Compare representative payloads, calls, errors and operational effort. Change protocol when it solves the measured communication problem.

Check: Evidence over fashion

### Predict before checking

A GraphQL page is slow despite returning little JSON. What do you inspect first?

Reference: Inspect resolver traces, database query counts and downstream latency. A small response may hide N+1 lookups or an expensive nested resolver. Batch related reads, cap complexity and verify authorization before adding cache layers.

### Misconception

GraphQL makes every query efficient automatically.

Correction: API shape and backend cost are separate; bound work and measure resolver or RPC behaviour.

### Practical task

Work it out on paper or in your own project

- A GraphQL page is slow despite returning little JSON. What do you inspect first?

- Write the assumptions and work through this example: One post-list query plus 20 author lookups makes 21 backend calls. A batched author query can reduce that to two calls for this simple model, but does not eliminate the need for database indexes.

- Compare your result with the worked solution, then change one assumption.

Expected: Inspect resolver traces, database query counts and downstream latency. A small response may hide N+1 lookups or an expensive nested resolver. Batch related reads, cap complexity and verify authorization before adding cache layers.

### Common mistakes

- GraphQL makes every query efficient automatically.

- How do you evolve a contract when an old mobile app cannot be upgraded immediately?

### Exercise

A GraphQL page is slow despite returning little JSON. What do you inspect first?

Hint: Specify resource representations, graph fields or service methods. Decide what old clients will see when the schema changes.

Hint: A valid token cannot authorize every graph field or RPC object. Check access to each protected resource before returning data.

Solution: Inspect resolver traces, database query counts and downstream latency. A small response may hide N+1 lookups or an expensive nested resolver. Batch related reads, cap complexity and verify authorization before adding cache layers.

### Interview questions

**Why might you use gRPC internally but REST for a public API?**

Internal teams may value generated typed contracts and streaming, while public clients may benefit from broad HTTP tooling and simpler debugging. Explain browser constraints, schema evolution, deadlines and operating experience for this specific team.

Follow-up: How do you evolve a contract when an old mobile app cannot be upgraded immediately?

**How would you investigate this failure: A GraphQL page is slow despite returning little JSON. What do you inspect first?**

Inspect resolver traces, database query counts and downstream latency. A small response may hide N+1 lookups or an expensive nested resolver. Batch related reads, cap complexity and verify authorization before adding cache layers.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why might you use gRPC internally but REST for a public API?

**Practical:** A GraphQL page is slow despite returning little JSON. What do you inspect first?

**Advanced:** How do you evolve a contract when an old mobile app cannot be upgraded immediately?

### Knowledge check

Which statement is the safest starting point for graphql, grpc and api protocol choices?

1. API shape and backend cost are separate; bound work and measure resolver or RPC behaviour.

2. GraphQL makes every query efficient automatically.

3. Adding more servers removes every correctness problem.

Answer: 1. API shape and backend cost are separate; bound work and measure resolver or RPC behaviour.

### Official references

- [GraphQL: queries](https://graphql.org/learn/queries/)

- [gRPC: core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/)

## 13. Architecture styles: layers, modules and services

3 · Architecture and web state

Architecture is how responsibilities and deployment boundaries are arranged. Begin with clear modules; split deployments when independent scaling, ownership or isolation justifies the added complexity.

### Before you start

Start-here lesson; synchronous versus asynchronous requests

### Goals

- Name responsibilities: Architecture is how responsibilities and deployment boundaries are arranged. Begin with clear modules; split deployments when independent scaling, ownership or isolation justifies the added complexity.

- Find an isolation need: Start with a modular monolith. Isolate receipt work if its provider failures and scaling differ; extract booking only when ownership and consistency requirements are understood.

- Practise: A three-person team wants twelve microservices for its first release. What would you ask?

### Everyday picture

A small workshop can keep design, assembly and packing in one building with separate benches. Moving each bench into a different building creates delivery schedules, communication delays and coordination work. It helps only when those separations solve a real problem.

### Why this matters

A new product often needs to change quickly. Premature service boundaries can turn a simple feature into a distributed transaction before the team knows its domain.

### Engineering model

A layered or multi-tier design separates interface, business logic and data access. Logical layers may share one process; physical tiers may run separately. A modular monolith deploys together while enforcing domain boundaries in code.

Microservices introduce independent deployments and data ownership. Cross-service calls add partial failures and compatibility work. Sharing one mutable database across all services can undermine ownership even when processes are separate.

Event-driven architecture describes communication through events and can be used inside a monolith or between services. Serverless describes an execution and operational model, not the removal of servers or limits. Combine styles deliberately rather than treating their names as mutually exclusive.

### Worked estimate

SeatSpot has booking, event catalogue and receipt modules. One team owns all three and booking rules are still changing weekly.

If a screen makes 5 sequential service calls at an illustrative 20 ms each, those hops alone add about 100 ms. Parallel work may overlap latency but still consumes downstream capacity.

Start with a modular monolith. Isolate receipt work if its provider failures and scaling differ; extract booking only when ownership and consistency requirements are understood.

### Instructional sketch

```text
Application
  catalogue/  // owns event descriptions
  booking/    // owns seat invariants
  receipts/   // reacts to committed booking events
Rules: call public module interfaces; avoid arbitrary table writes across modules.
```

Folder names alone do not enforce boundaries. Tests, dependency rules and data ownership make the modules meaningful.

### Six-step walkthrough

**1. Name responsibilities**

Separate catalogue reads from booking invariants and receipt delivery. Assign one owner for each kind of state.

Check: Domain boundaries

**2. Choose the first deployment**

Keep modules together when one team changes them together. Deployment independence is useful only if the team can operate it.

Check: Modular monolith

**3. Find an isolation need**

Receipt-provider failures should not block seat decisions. A worker boundary can isolate this specific failure and retry policy.

Check: Reason to separate

**4. Define communication**

Use a stable module API or durable event. If deployments split, document timeouts, schemas, retries and transaction boundaries.

Check: Explicit contract

**5. Check operational cost**

Count deployments, dashboards, secrets and incidents the team must manage. Extra services are not free reliability.

Check: Ownership matters

**6. Evolve one boundary**

Extract the module with a demonstrated need and test compatibility. Avoid rewriting every part merely to adopt an architectural label.

Check: Incremental evolution

### Predict before checking

A three-person team wants twelve microservices for its first release. What would you ask?

Reference: Ask which boundaries need independent scaling, release schedules or failure isolation, who will operate them, and how cross-service invariants will work. A modular monolith may satisfy the present requirements with fewer failure modes; split a demonstrated boundary later.

### Misconception

Microservices are always more scalable and reliable than a monolith.

Correction: Architecture choices depend on workload, consistency, ownership and operating cost; more services add coordination work.

### Practical task

Work it out on paper or in your own project

- A three-person team wants twelve microservices for its first release. What would you ask?

- Write the assumptions and work through this example: If a screen makes 5 sequential service calls at an illustrative 20 ms each, those hops alone add about 100 ms. Parallel work may overlap latency but still consumes downstream capacity.

- Compare your result with the worked solution, then change one assumption.

Expected: Ask which boundaries need independent scaling, release schedules or failure isolation, who will operate them, and how cross-service invariants will work. A modular monolith may satisfy the present requirements with fewer failure modes; split a demonstrated boundary later.

### Common mistakes

- Microservices are always more scalable and reliable than a monolith.

- How would you migrate a shared database into explicit domain ownership without stopping releases?

### Exercise

A three-person team wants twelve microservices for its first release. What would you ask?

Hint: Keep modules together when one team changes them together. Deployment independence is useful only if the team can operate it.

Hint: Count deployments, dashboards, secrets and incidents the team must manage. Extra services are not free reliability.

Solution: Ask which boundaries need independent scaling, release schedules or failure isolation, who will operate them, and how cross-service invariants will work. A modular monolith may satisfy the present requirements with fewer failure modes; split a demonstrated boundary later.

### Interview questions

**What is the difference between layers and deployment tiers?**

Layers are logical responsibilities, such as presentation and business logic. Tiers are separately running parts. Several layers may live in one process, and a service may contain all three layers while still being a single deployment.

Follow-up: How would you migrate a shared database into explicit domain ownership without stopping releases?

**How would you investigate this failure: A three-person team wants twelve microservices for its first release. What would you ask?**

Ask which boundaries need independent scaling, release schedules or failure isolation, who will operate them, and how cross-service invariants will work. A modular monolith may satisfy the present requirements with fewer failure modes; split a demonstrated boundary later.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What is the difference between layers and deployment tiers?

**Practical:** A three-person team wants twelve microservices for its first release. What would you ask?

**Advanced:** How would you migrate a shared database into explicit domain ownership without stopping releases?

### Knowledge check

Which statement is the safest starting point for architecture styles: layers, modules and services?

1. Microservices are always more scalable and reliable than a monolith.

2. Adding more servers removes every correctness problem.

3. Architecture choices depend on workload, consistency, ownership and operating cost; more services add coordination work.

Answer: 3. Architecture choices depend on workload, consistency, ownership and operating cost; more services add coordination work.

### Official references

- [Microsoft: architecture styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/)

## 14. Microservices

3 · Architecture and web state

Microservices split a system into independently deployable business services. The useful boundary is ownership of a capability and its data, not an arbitrary number of small functions or servers.

### Before you start

Business invariant, transaction and network call

### Goals

- Choose business ownership

- compare synchronous/asynchronous work

- justify a service boundary

### Everyday picture

A school has a library team, accounts team and transport team. Each owns a different responsibility and communicates through clear requests. If every tiny task needs a meeting with every team, work becomes slower. More teams are helpful only when their boundaries reduce coordination rather than create it.

### Why this matters

SeatSpot may separate booking, catalog and notifications when team ownership, scaling or deployment needs justify it. A small team can often start with a modular monolith and preserve those boundaries without network overhead.

### Engineering model

Choose boundaries from domain invariants and team ownership. Avoid a shared database schema that every service edits freely; it couples deployments even if applications have different names.

Network calls fail partially and add latency. Cross-service updates need explicit workflows, idempotency and reconciliation. A local transaction cannot automatically protect a business invariant spread across unrelated stores.

Independent deployment requires compatible contracts, observability, testing and operations. If services must always deploy together, investigate whether the boundary or shared dependencies are wrong.

### Worked estimate

A confirmation requires catalog lookup, seat reservation, payment and notification.

Putting all four behind sequential network calls increases latency and failure combinations. Notification can be asynchronous; reservation/payment need an explicit state machine and reconciliation.

Start with the required invariant and workflow. Separate a capability only when the autonomy benefit outweighs the distributed coordination cost.

### Instructional sketch

```text
Catalog: owns public event descriptions
Booking: owns seat reservation state
Payments: owns provider integration and reconciliation
Notifications: owns delivery jobs
Contracts connect owners; services do not edit each other tables.
```

A proposed domain sketch, not a claim that all systems need four services or that network calls provide atomic transactions.

### Six-step walkthrough

**1. Find the capabilities**

Name business responsibilities before drawing services. Catalog descriptions and authoritative seat reservations have different ownership and correctness requirements.

Check: Boundaries before boxes

**2. Own the data**

Each capability owns its protected state and exposes contracts. Giving every service write access to every table defeats much of the intended independence.

Check: One owner per invariant

**3. Cross a network boundary**

The booking workflow contacts payments. That call can time out or succeed remotely while its response is lost; it is not a local transaction.

Check: Partial failure is normal

**4. Decouple optional work**

Confirmation can publish notification work after reliable business-state coordination. A slow email provider need not occupy the booking request indefinitely.

Check: Asynchronous notification

**5. Deploy compatibly**

Old and new callers may coexist. Test contract compatibility and observe version-specific errors instead of requiring every service to deploy in lockstep.

Check: Independent means compatible

**6. Justify the complexity**

For a small team, a modular monolith may satisfy the same domain boundaries with fewer moving parts. Choose services from requirements rather than fashion.

Check: Architecture is a trade-off

### Predict before checking

Catalog, booking and payment must deploy together after every change. Are they operationally independent?

Reference: Probably not yet. Inspect shared schemas and contracts before calling separate processes independent services.

### Misconception

Every function should become a microservice.

Correction: Fine-grained network boundaries can add latency, coordination and partial failures without useful autonomy.

### Practical task

Draw a booking ownership map

- Assign catalog, booking, payment and notification ownership.

- Mark which operations must protect seat allocation.

- Compare a modular monolith with extracting one justified capability.

Expected: Separate deployment earns its complexity only when ownership and autonomy are useful.

### Common mistakes

- Splitting by technical layer into chatty services.

- Sharing mutable tables without ownership.

- Treating a modular monolith as inherently inferior.

### Exercise

A two-person team has low traffic and no independent deployment needs. Must it use microservices?

Hint: Compare operational cost with the actual requirement.

Hint: Preserve boundaries without requiring network calls.

Solution: No. A modular monolith can keep clear domains with simpler transactions and operations. Revisit extraction when measured scaling, ownership or release constraints justify it.

### Interview questions

**How would you choose service boundaries?**

Find business capabilities, invariants, data ownership and team responsibilities. Model the workflow and failure paths before deciding which boundary becomes a network call.

Follow-up: Which invariant should remain inside one owner?

**What is a distributed monolith?**

Services are physically separate but tightly coupled through shared tables, synchronous dependencies or coordinated releases. The operational cost exists without much autonomy.

Follow-up: How would you reduce one such coupling?

### Practice depth

**Foundation:** Describe one capability and its owner.

**Practical:** Discuss contracts, state machines and asynchronous notification.

**Advanced:** Defend boundary choices, cross-service invariants, deployment independence and operating cost.

### Knowledge check

A strong reason to split a service is:

1. Every class needs its own server

2. A clear independent capability and justified ownership/deployment need

3. Microservices guarantee simpler transactions

Answer: 2. Autonomy must justify the added network and operational complexity.

### Prerecorded video transcript

**Build an intuition**

Let us understand microservices. A school has a library team, accounts team and transport team. Each owns a different responsibility and communicates through clear requests. If every tiny task needs a meeting with every team, work becomes slower. More teams are helpful only when their boundaries reduce coordination rather than create it. Microservices split a system into independently deployable business services. The useful boundary is ownership of a capability and its data, not an arbitrary number of small functions or servers.

**Follow the normal path**

Follow the normal path. Name business responsibilities before drawing services. Catalog descriptions and authoritative seat reservations have different ownership and correctness requirements. Each capability owns its protected state and exposes contracts. Giving every service write access to every table defeats much of the intended independence. SeatSpot may separate booking, catalog and notifications when team ownership, scaling or deployment needs justify it. A small team can often start with a modular monolith and preserve those boundaries without network overhead.

**Predict a failure**

Now change one condition. The booking workflow contacts payments. That call can time out or succeed remotely while its response is lost; it is not a local transaction. A common misunderstanding is this: Every function should become a microservice. Fine-grained network boundaries can add latency, coordination and partial failures without useful autonomy. Think about this. Catalog, booking and payment must deploy together after every change. Are they operationally independent? Pause the video and make your prediction. Probably not yet. Inspect shared schemas and contracts before calling separate processes independent services.

**Work through an example**

Let us reason with a concrete example. A confirmation requires catalog lookup, seat reservation, payment and notification. Putting all four behind sequential network calls increases latency and failure combinations. Notification can be asynchronous; reservation/payment need an explicit state machine and reconciliation. Start with the required invariant and workflow. Separate a capability only when the autonomy benefit outweighs the distributed coordination cost. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Confirmation can publish notification work after reliable business-state coordination. A slow email provider need not occupy the booking request indefinitely. Old and new callers may coexist. Test contract compatibility and observe version-specific errors instead of requiring every service to deploy in lockstep. When you try the practice task, look for this result. Separate deployment earns its complexity only when ownership and autonomy are useful.

**Explain it back**

Check your understanding. For a small team, a modular monolith may satisfy the same domain boundaries with fewer moving parts. Choose services from requirements rather than fashion. Here is a challenge. A two-person team has low traffic and no independent deployment needs. Must it use microservices? Pause before the answer. No. A modular monolith can keep clear domains with simpler transactions and operations. Revisit extraction when measured scaling, ownership or release constraints justify it. For an interview, discuss contracts, state machines and asynchronous notification. Say what you would measure, not only which tool you would buy.

### Official references

- [Microservices architecture](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices)

## 15. Service discovery

3 · Architecture and web state

Service discovery maps a stable service name to current usable destinations. Instances change as they deploy, fail or scale. Discovery finds candidates; routing and health policies decide how requests reach them.

### Before you start

Service name, endpoint and readiness

### Goals

- Resolve a stable name

- distinguish discovery and routing

- handle stale endpoints

### Everyday picture

A school directory lists which rooms currently host each club. Students ask for the chess club rather than memorizing an old room number. The directory can become stale, so someone must update it and decide what happens when a listed room is closed.

### Why this matters

SeatSpot booking replicas should find the payment service even when its pod addresses change. Hard-coded ephemeral IPs become stale during routine operations.

### Engineering model

Discovery can be DNS-based, registry-based or platform-provided. Client-side discovery chooses an instance in the caller; server-side discovery can expose a stable proxy/service address. Clarify which layer owns selection.

Registration, readiness, deregistration and stale caches affect routing. Name resolution can succeed while a returned endpoint is unusable. DNS TTL and connection reuse influence how quickly callers observe changes.

Secure the registry and service identity. Discoverability is not authorization. Timeouts, bounded retries and observability remain necessary when a resolved instance fails.

### Worked estimate

Three payment pods are replaced during a rolling deployment.

Their individual IPs may change while a Kubernetes Service name remains stable. Endpoint/readiness propagation and existing connections still create a transition interval.

Use the platform service abstraction and test replacement with live requests. Do not promise instantaneous convergence from a stable name.

### Instructional sketch

```text
http://payments.default.svc.cluster.local:8080
# Example Kubernetes Service DNS name inside a configured cluster.
# Deployment/pod addresses may change behind the service.
```

This is a private cluster naming example, not an internet URL or a working endpoint supplied by Sukoaa. Service definition, namespace and network policy must exist.

### Six-step walkthrough

**1. Ask for a stable name**

The caller requests the payment capability by service name instead of storing an individual pod address that may disappear during the next deployment.

Check: Name the capability

**2. Maintain endpoints**

The platform or registry tracks service destinations and readiness. Registration and removal need reliable ownership and observable convergence.

Check: Changing instance membership

**3. Choose a destination**

Client or server routing selects a usable endpoint. Discovery and load balancing cooperate, but they describe different responsibilities.

Check: Clarify selection ownership

**4. Replace an instance**

An old instance becomes unready and a replacement joins. Cached addresses and existing connections can outlive the registry update.

Check: Transition is not instantaneous

**5. Retry within a budget**

A failed connection may use a safe bounded retry against current membership. Do not hide repeated errors with unlimited retries.

Check: Deadline and idempotency

**6. Verify service identity**

Knowing an address does not authorize a request. Validate the relevant identity, transport security and resource permissions at the appropriate boundaries.

Check: Discovery is not trust

### Predict before checking

DNS resolves the payment service. Does that prove every connection will succeed?

Reference: No. Name resolution can succeed while endpoints are unhealthy, changing or unreachable. Timeouts and failure handling still apply.

### Misconception

Finding an endpoint authorizes access to it.

Correction: Discovery provides destinations, not identity or business permissions.

### Practical task

Follow a rolling endpoint replacement

- Write a stable service name and three changing instance addresses.

- Replace one instance and mark propagation/readiness delay.

- Trace an existing connection and a newly resolved connection separately.

Expected: Stable naming helps callers, but does not imply instantaneous endpoint convergence.

### Common mistakes

- Treating discovery as authentication.

- Caching endpoint addresses forever.

- Ignoring readiness and stale connections.

### Exercise

DNS resolves the service but requests fail. What do you check next?

Hint: A name is only one part of the path.

Hint: Inspect endpoints, readiness, ports and policy.

Solution: Check ready endpoints, target port, network reachability/policy, TLS identity and the dependency itself. Compare resolution with an actual bounded request and inspect traces.

### Interview questions

**Discovery versus load balancing?**

Discovery identifies current destinations or a stable service address; load balancing chooses how traffic is distributed among usable targets. Platforms may combine them.

Follow-up: Who chooses the instance in your design?

**How do stale records affect recovery?**

Cached addresses and long-lived connections can continue pointing at old instances. Use suitable lifetimes, retries and draining and test convergence.

Follow-up: Does reducing TTL instantly move all clients?

### Practice depth

**Foundation:** Explain a stable name with changing instances.

**Practical:** Compare client-side selection with a stable service/proxy address.

**Advanced:** Discuss stale caches, connection reuse, registry security and convergence evidence.

### Knowledge check

A discovered service name proves:

1. The caller is authorized

2. A naming mechanism returned a destination, not that every call will succeed

3. The database is healthy

Answer: 2. Discovery does not replace health, network checks or authorization.

### Prerecorded video transcript

**Build an intuition**

Let us understand service discovery. A school directory lists which rooms currently host each club. Students ask for the chess club rather than memorizing an old room number. The directory can become stale, so someone must update it and decide what happens when a listed room is closed. Service discovery maps a stable service name to current usable destinations. Instances change as they deploy, fail or scale. Discovery finds candidates; routing and health policies decide how requests reach them.

**Follow the normal path**

Follow the normal path. The caller requests the payment capability by service name instead of storing an individual pod address that may disappear during the next deployment. The platform or registry tracks service destinations and readiness. Registration and removal need reliable ownership and observable convergence. SeatSpot booking replicas should find the payment service even when its pod addresses change. Hard-coded ephemeral IPs become stale during routine operations.

**Predict a failure**

Now change one condition. Client or server routing selects a usable endpoint. Discovery and load balancing cooperate, but they describe different responsibilities. A common misunderstanding is this: Finding an endpoint authorizes access to it. Discovery provides destinations, not identity or business permissions. Think about this. DNS resolves the payment service. Does that prove every connection will succeed? Pause the video and make your prediction. No. Name resolution can succeed while endpoints are unhealthy, changing or unreachable. Timeouts and failure handling still apply.

**Work through an example**

Let us reason with a concrete example. Three payment pods are replaced during a rolling deployment. Their individual IPs may change while a Kubernetes Service name remains stable. Endpoint/readiness propagation and existing connections still create a transition interval. Use the platform service abstraction and test replacement with live requests. Do not promise instantaneous convergence from a stable name. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. An old instance becomes unready and a replacement joins. Cached addresses and existing connections can outlive the registry update. A failed connection may use a safe bounded retry against current membership. Do not hide repeated errors with unlimited retries. When you try the practice task, look for this result. Stable naming helps callers, but does not imply instantaneous endpoint convergence.

**Explain it back**

Check your understanding. Knowing an address does not authorize a request. Validate the relevant identity, transport security and resource permissions at the appropriate boundaries. Here is a challenge. DNS resolves the service but requests fail. What do you check next? Pause before the answer. Check ready endpoints, target port, network reachability/policy, TLS identity and the dependency itself. Compare resolution with an actual bounded request and inspect traces. For an interview, compare client-side selection with a stable service/proxy address. Say what you would measure, not only which tool you would buy.

### Official references

- [Kubernetes Service discovery](https://kubernetes.io/docs/concepts/services-networking/service/)

- [DNS for services and pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)

## 16. Event-driven architecture

3 · Architecture and web state

In event-driven architecture, components announce facts that happened and other components react. An event such as BookingConfirmed differs from a command such as ConfirmBooking, which asks an owner to perform an action.

### Before you start

Event identity, command and eventual consistency

### Goals

- Separate facts from requests

- trace independent consumers

- define replay policy

### Everyday picture

A school posts that sports day has been confirmed. Teachers arrange transport, the canteen plans food and students bring equipment. The announcement is one fact with several independent reactions. If the date is corrected, people need a clear update rather than silently rewriting an announcement they already acted on.

### Why this matters

SeatSpot booking confirmation can trigger receipts, analytics and loyalty updates without the booking service synchronously calling every consumer. This reduces direct coupling but introduces asynchronous coordination.

### Engineering model

Publish event identity, type, version, time and the minimum useful payload. Choose commands versus facts deliberately. Avoid unnecessary personal data because events can be retained or copied to many consumers.

Assume duplicates, late arrivals and ordering limits unless the actual system guarantees otherwise. Consumers must be idempotent, handle compatible schema evolution and monitor their own lag and failure paths.

Independent reactions do not create one cross-service atomic transaction. Use a workflow/saga and compensating actions when needed, with a clear owner and recoverable state. An event log is not automatically a complete event-sourced model.

### Worked estimate

BookingConfirmed has receipt, analytics and loyalty subscribers.

A failed analytics consumer should not roll back a valid booking. Loyalty may remain eventually consistent, while seat ownership must stay authoritative.

Document each subscriber obligation and recovery/replay rules. Replaying an analytics event is different from sending every historical receipt again.

### Instructional sketch

```text
{
  "id": "evt-42",
  "type": "BookingConfirmed",
  "version": 1,
  "bookingId": "bk-17",
  "occurredAt": "2026-11-20T10:00:00Z"
}
```

Fictional event contract. Use real unique IDs, schema checks, access control and a deliberately chosen publication/durability strategy.

### Six-step walkthrough

**1. Commit a business fact**

The booking owner establishes that the booking is confirmed, then reliably publishes the associated fact. Publication and storage must have an explicit failure strategy.

Check: Event: BookingConfirmed

**2. Fan out independently**

The event channel makes the fact available to separate subscribers. Each subscriber has a distinct business responsibility and its own processing state.

Check: One fact, several reactions

**3. One subscriber lags**

Analytics becomes slow while receipt processing continues. Subscriber delay is observable; it should not silently redefine the original booking outcome.

Check: Independent consumer lag

**4. Deliver the event twice**

A repeated delivery uses the same logical event identity. Consumers must avoid awarding points or producing another external effect accidentally.

Check: Idempotent consumers

**5. Evolve the contract**

Add compatible fields carefully and test old consumers. Retained events and delayed subscribers may outlive the latest deployment.

Check: Version the meaning

**6. Plan recovery and replay**

Replay analytics when appropriate, but do not resend historical receipts automatically. Reprocessing policy depends on the side effects owned by each subscriber.

Check: Replay is a product decision

### Predict before checking

BookingConfirmed is replayed. Should every subscriber repeat its old external action?

Reference: No. Rebuilding analytics and resending old receipts have different consequences. Each consumer needs an explicit replay policy.

### Misconception

Publishing an event creates one atomic transaction across subscribers.

Correction: Independent consumers have separate state, delay and failure boundaries.

### Practical task

Classify messages and replay effects

- Classify ConfirmBooking as a command and BookingConfirmed as a fact.

- Draw receipt, analytics and loyalty subscribers.

- Choose which effects can be replayed and how duplicates are handled.

Expected: A repeated event must not award loyalty points twice; replay is a business decision.

### Common mistakes

- Calling every message an event.

- Assuming global ordering across all consumers.

- Replaying side effects without a replay policy.

### Exercise

A loyalty consumer receives BookingConfirmed twice. What must remain true?

Hint: The event ID is stable across redelivery.

Hint: Awarding points is a business effect.

Solution: The booking should earn the intended points once. Deduplicate or make the update idempotent within a durable transaction; account for partial failure around external effects.

### Interview questions

**What do you gain and lose with events?**

Gain looser direct coupling and independent consumption. Accept eventual consistency, operational lag, schema management and harder end-to-end debugging.

Follow-up: When would a synchronous call be simpler?

**How do you evolve an event?**

Prefer compatible additive changes, version deliberately, validate consumers and plan retention/replay. Avoid changing the meaning of an existing field silently.

Follow-up: How does a slow old consumer survive deployment?

### Practice depth

**Foundation:** Explain a business fact and its reactions.

**Practical:** Discuss versioned contracts, lag and idempotent consumers.

**Advanced:** Defend workflow ownership, compensation, retained schemas and controlled replay.

### Knowledge check

Which is a fact rather than a command?

1. Confirm this booking

2. BookingConfirmed

3. Please charge the card

Answer: 2. An event describes something that already happened; a command requests work.

### Prerecorded video transcript

**Build an intuition**

Let us understand event-driven architecture. A school posts that sports day has been confirmed. Teachers arrange transport, the canteen plans food and students bring equipment. The announcement is one fact with several independent reactions. If the date is corrected, people need a clear update rather than silently rewriting an announcement they already acted on. In event-driven architecture, components announce facts that happened and other components react. An event such as BookingConfirmed differs from a command such as ConfirmBooking, which asks an owner to perform an action.

**Follow the normal path**

Follow the normal path. The booking owner establishes that the booking is confirmed, then reliably publishes the associated fact. Publication and storage must have an explicit failure strategy. The event channel makes the fact available to separate subscribers. Each subscriber has a distinct business responsibility and its own processing state. SeatSpot booking confirmation can trigger receipts, analytics and loyalty updates without the booking service synchronously calling every consumer. This reduces direct coupling but introduces asynchronous coordination.

**Predict a failure**

Now change one condition. Analytics becomes slow while receipt processing continues. Subscriber delay is observable; it should not silently redefine the original booking outcome. A common misunderstanding is this: Publishing an event creates one atomic transaction across subscribers. Independent consumers have separate state, delay and failure boundaries. Think about this. BookingConfirmed is replayed. Should every subscriber repeat its old external action? Pause the video and make your prediction. No. Rebuilding analytics and resending old receipts have different consequences. Each consumer needs an explicit replay policy.

**Work through an example**

Let us reason with a concrete example. BookingConfirmed has receipt, analytics and loyalty subscribers. A failed analytics consumer should not roll back a valid booking. Loyalty may remain eventually consistent, while seat ownership must stay authoritative. Document each subscriber obligation and recovery/replay rules. Replaying an analytics event is different from sending every historical receipt again. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A repeated delivery uses the same logical event identity. Consumers must avoid awarding points or producing another external effect accidentally. Add compatible fields carefully and test old consumers. Retained events and delayed subscribers may outlive the latest deployment. When you try the practice task, look for this result. A repeated event must not award loyalty points twice; replay is a business decision.

**Explain it back**

Check your understanding. Replay analytics when appropriate, but do not resend historical receipts automatically. Reprocessing policy depends on the side effects owned by each subscriber. Here is a challenge. A loyalty consumer receives BookingConfirmed twice. What must remain true? Pause before the answer. The booking should earn the intended points once. Deduplicate or make the update idempotent within a durable transaction; account for partial failure around external effects. For an interview, discuss versioned contracts, lag and idempotent consumers. Say what you would measure, not only which tool you would buy.

### Official references

- [Event-driven architecture](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven)

- [Publisher-subscriber pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber)

## 17. Sessions, cookies and stateless services

3 · Architecture and web state

A session connects requests to a signed-in user. Stateless application instances avoid keeping essential user state only in one instance’s memory; the system can still store state elsewhere.

### Before you start

HTTP, cookies and authentication at a basic level

### Goals

- Log in safely: A session connects requests to a signed-in user. Stateless application instances avoid keeping essential user state only in one instance’s memory; the system can still store state elsewhere.

- Route to another replica: Use a secure opaque cookie with a shared session store for this first design. Fail closed for protected actions if identity cannot be verified; never silently grant access on store failure.

- Practise: Users stay signed in on one replica but are logged out on another. What is the likely design problem?

### Everyday picture

A cloakroom gives you a ticket, while the coat stays in a managed store. Any authorized attendant can use the ticket to find the coat. If the only attendant remembers everything in their head, changing attendants loses the customer’s state.

### Why this matters

Adding a second app instance can randomly log people out if sessions live only in the first instance. Authentication and session storage must match the deployment design.

### Engineering model

With an opaque session ID, the browser holds a random identifier and the server stores session state. Rotate it at login or privilege changes and define expiry, revocation and concurrent-session policy. The cookie is a bearer credential and must be protected.

A signed token can let servers verify claims without a session lookup, but revocation and stale privileges still need a strategy. A signature does not encrypt claims. Short lifetimes, audience checks, issuer checks and secure key management matter.

HttpOnly limits script access to a cookie, Secure restricts transmission to HTTPS, and SameSite affects cross-site cookie sending. CSRF protection and XSS prevention are separate needs. Sticky routing may improve affinity but is not a durable session or availability guarantee.

### Worked estimate

Two app replicas serve the same user. The first crashes after login, and the load balancer sends the next request to the second.

If 100,000 sessions need an assumed 1 kB each, raw session data is about 100 MB before store overhead and replicas. Budget lookup latency and store availability as well as memory.

Use a secure opaque cookie with a shared session store for this first design. Fail closed for protected actions if identity cannot be verified; never silently grant access on store failure.

### Instructional sketch

```text
Set-Cookie: session=<random-id>; Secure; HttpOnly; SameSite=Lax; Path=/

Request → verify session → check resource permission → business action
Logout → revoke session → expire browser cookie
```

Cookie policy is an example. Cross-site embedding and identity-provider flows need deliberate settings and CSRF controls; no single cookie flag solves all browser attacks.

### Six-step walkthrough

**1. Log in safely**

Validate credentials through the identity system, then issue a new session identifier. Do not reuse an attacker-supplied pre-login ID.

Check: Session rotation

**2. Store essential state**

Persist the user/session mapping outside a single app process. Set expiry and record revocation information.

Check: Shared state

**3. Route to another replica**

The next request can reach another app instance. It verifies the same credential using the shared identity contract.

Check: Replica independence

**4. Check the specific action**

Being signed in is not permission to modify every booking. Verify ownership or role for the requested object.

Check: Authorization

**5. Revoke a session**

Logout or an administrative action makes the credential unusable under the chosen revocation policy. Expiry alone may be too slow.

Check: Revocation latency

**6. Handle store failure**

A missing or unreachable session store must produce a safe authentication outcome. Track the failure without logging raw session secrets.

Check: Fail closed

### Predict before checking

Users stay signed in on one replica but are logged out on another. What is the likely design problem?

Reference: Check whether sessions or signing keys are instance-local or inconsistent. Share required session state or verification keys according to policy, then test instance loss. Sticky routing may hide the problem during normal operation but fails when the sticky instance disappears.

### Misconception

Stateless services mean the application stores no state anywhere.

Correction: Stateless instances move essential request state to explicit stores or verifiable credentials; the overall system still has state.

### Practical task

Work it out on paper or in your own project

- Users stay signed in on one replica but are logged out on another. What is the likely design problem?

- Write the assumptions and work through this example: If 100,000 sessions need an assumed 1 kB each, raw session data is about 100 MB before store overhead and replicas. Budget lookup latency and store availability as well as memory.

- Compare your result with the worked solution, then change one assumption.

Expected: Check whether sessions or signing keys are instance-local or inconsistent. Share required session state or verification keys according to policy, then test instance loss. Sticky routing may hide the problem during normal operation but fails when the sticky instance disappears.

### Common mistakes

- Stateless services mean the application stores no state anywhere.

- How fast must account suspension take effect across regions, and how will you prove it?

### Exercise

Users stay signed in on one replica but are logged out on another. What is the likely design problem?

Hint: Persist the user/session mapping outside a single app process. Set expiry and record revocation information.

Hint: Logout or an administrative action makes the credential unusable under the chosen revocation policy. Expiry alone may be too slow.

Solution: Check whether sessions or signing keys are instance-local or inconsistent. Share required session state or verification keys according to policy, then test instance loss. Sticky routing may hide the problem during normal operation but fails when the sticky instance disappears.

### Interview questions

**What are the trade-offs between opaque sessions and JWT-style tokens?**

Opaque sessions make central revocation straightforward but add a store lookup and dependency. Signed tokens reduce lookup needs but can carry stale privileges and need careful key and revocation policy. Both require secure transport, validation and object-level authorization.

Follow-up: How fast must account suspension take effect across regions, and how will you prove it?

**How would you investigate this failure: Users stay signed in on one replica but are logged out on another. What is the likely design problem?**

Check whether sessions or signing keys are instance-local or inconsistent. Share required session state or verification keys according to policy, then test instance loss. Sticky routing may hide the problem during normal operation but fails when the sticky instance disappears.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What are the trade-offs between opaque sessions and JWT-style tokens?

**Practical:** Users stay signed in on one replica but are logged out on another. What is the likely design problem?

**Advanced:** How fast must account suspension take effect across regions, and how will you prove it?

### Knowledge check

Which statement is the safest starting point for sessions, cookies and stateless services?

1. Adding more servers removes every correctness problem.

2. Stateless instances move essential request state to explicit stores or verifiable credentials; the overall system still has state.

3. Stateless services mean the application stores no state anywhere.

Answer: 2. Stateless instances move essential request state to explicit stores or verifiable credentials; the overall system still has state.

### Official references

- [OWASP: session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

## 18. Serialization and schema evolution

3 · Architecture and web state

Serialization converts structured values into a format that can be transmitted or stored. A schema tells readers how to interpret those bytes, including when old and new versions coexist.

### Before you start

JSON objects and simple API messages

### Goals

- Define meaning: Serialization converts structured values into a format that can be transmitted or stored. A schema tells readers how to interpret those bytes, including when old and new versions coexist.

- Store or transport: Keep amountMinor and currency explicit, version the event contract where needed, and run compatibility fixtures for both worker versions before deployment.

- Practise: Can you rename a money field and change cents to decimals in one rolling release without coordination?

### Everyday picture

Packing a moving box is not enough; the label must tell the receiver what is inside. If you rename “kitchen” to “room 7” without telling the mover, the box arrives but is interpreted incorrectly. Data contracts have the same distinction between transport and meaning.

### Why this matters

Queues, APIs and saved files often outlive the code version that produced them. A harmless-looking field change can break a worker processing yesterday’s event.

### Engineering model

JSON is human-readable and widely supported but has limited built-in type information. Choose explicit formats for timestamps, money and identifiers. Large integer IDs may lose precision in some consumers, so a string representation can be safer.

Binary formats such as Protocol Buffers use explicit schemas and field identifiers. They can reduce size and support generated clients, but require schema discipline and tooling. Never assume a smaller payload alone fixes an expensive query.

For rolling changes, add compatible optional fields, define defaults, and test readers against old and new messages. Treat semantic changes separately: changing cents to currency units under the same field name breaks meaning even if the type stays numeric.

### Worked estimate

A receipt event changes from amountCents to amount. An old worker still expects integer cents, while a new worker expects decimal currency units.

1299 cents = 12.99 currency units. Misinterpreting 1299 as 1299.00 creates a 100× error. A valid JSON parser will not detect this business meaning mismatch.

Keep amountMinor and currency explicit, version the event contract where needed, and run compatibility fixtures for both worker versions before deployment.

### Instructional sketch

```text
{
  "eventType": "BookingPaid",
  "schemaVersion": 1,
  "bookingId": "9007199254740993",
  "amountMinor": 1299,
  "currency": "USD",
  "occurredAt": "2026-12-14T09:00:00Z"
}
```

This is a contract example. Currency minor units differ across currencies; do not hardcode division by 100 for every currency. Validate bounds and supported versions.

### Six-step walkthrough

**1. Define meaning**

Name fields and units before choosing a wire format. Decide whether an identifier is arithmetic data or an opaque string.

Check: Units + types

**2. Encode the message**

Serialize using the chosen schema. Validate required values, size and version before accepting untrusted input.

Check: Wire contract

**3. Store or transport**

A queue or file may retain this message after the original producer is replaced. The bytes have a lifecycle independent of a process.

Check: Long-lived data

**4. Read with another version**

An old consumer may ignore an additive optional field but cannot safely guess a renamed amount unit. Test actual reader behaviour.

Check: Compatibility

**5. Measure the change**

Check payload size, parse cost and downstream correctness. A parser success does not prove the amount or timestamp was interpreted correctly.

Check: Semantic tests

**6. Roll out safely**

Deploy compatible readers first, then producers, and keep old fixtures through the retention window. Remove old support only after evidence.

Check: Expand then contract

### Predict before checking

Can you rename a money field and change cents to decimals in one rolling release without coordination?

Reference: Not safely. Old consumers may misread the new meaning or reject the field. Add an explicitly named field or version, deploy readers that understand both contracts, verify outputs with fixtures, and only then change producers and retire old support after the retention window.

### Misconception

If JSON parses successfully, the data contract is correct.

Correction: Validate both syntax and meaning, including units, versions, required fields and compatibility with existing readers.

### Practical task

Work it out on paper or in your own project

- Can you rename a money field and change cents to decimals in one rolling release without coordination?

- Write the assumptions and work through this example: 1299 cents = 12.99 currency units. Misinterpreting 1299 as 1299.00 creates a 100× error. A valid JSON parser will not detect this business meaning mismatch.

- Compare your result with the worked solution, then change one assumption.

Expected: Not safely. Old consumers may misread the new meaning or reject the field. Add an explicitly named field or version, deploy readers that understand both contracts, verify outputs with fixtures, and only then change producers and retire old support after the retention window.

### Common mistakes

- If JSON parses successfully, the data contract is correct.

- How will consumers handle an event produced six months before the current schema?

### Exercise

Can you rename a money field and change cents to decimals in one rolling release without coordination?

Hint: Serialize using the chosen schema. Validate required values, size and version before accepting untrusted input.

Hint: Check payload size, parse cost and downstream correctness. A parser success does not prove the amount or timestamp was interpreted correctly.

Solution: Not safely. Old consumers may misread the new meaning or reject the field. Add an explicitly named field or version, deploy readers that understand both contracts, verify outputs with fixtures, and only then change producers and retire old support after the retention window.

### Interview questions

**When would you prefer a binary schema over JSON?**

When measured payload or parsing costs and typed multi-language contracts justify schema tooling. JSON may be preferable for simple public APIs and debugging. In either format, field meaning, compatibility and validation remain necessary.

Follow-up: How will consumers handle an event produced six months before the current schema?

**How would you investigate this failure: Can you rename a money field and change cents to decimals in one rolling release without coordination?**

Not safely. Old consumers may misread the new meaning or reject the field. Add an explicitly named field or version, deploy readers that understand both contracts, verify outputs with fixtures, and only then change producers and retire old support after the retention window.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** When would you prefer a binary schema over JSON?

**Practical:** Can you rename a money field and change cents to decimals in one rolling release without coordination?

**Advanced:** How will consumers handle an event produced six months before the current schema?

### Knowledge check

Which statement is the safest starting point for serialization and schema evolution?

1. Validate both syntax and meaning, including units, versions, required fields and compatibility with existing readers.

2. If JSON parses successfully, the data contract is correct.

3. Adding more servers removes every correctness problem.

Answer: 1. Validate both syntax and meaning, including units, versions, required fields and compatibility with existing readers.

### Official references

- [Protocol Buffers: best practices](https://protobuf.dev/best-practices/dos-donts/)

## 19. CORS, origins and browser security

3 · Architecture and web state

CORS tells a browser when scripts from another origin may read a response. It is not login, object authorization or a firewall for non-browser clients.

### Before you start

HTTP headers, cookies and sessions

### Goals

- Identify the origin: CORS tells a browser when scripts from another origin may read a response. It is not login, object authorization or a firewall for non-browser clients.

- Return a bounded policy: Maintain an explicit origin allowlist and test allowed, disallowed and credentialed cases. Return proper policy headers without using them as an access-control database.

- Practise: An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?

### Everyday picture

A receptionist may be allowed to show a document only to visitors from a particular office. That rule is about who may view the copy at the desk; it does not prove the visitor owns the document. The server still needs to check identity and permission.

### Why this matters

A frontend on app.example.test may call api.example.test. Correct CORS settings solve browser access errors, but permissive settings do not make private data safe.

### Engineering model

An origin includes scheme, hostname and port. Same-site and same-origin are different concepts. Browsers restrict script access across origins; a CORS preflight can ask permission for a method and headers before the actual request.

For credentialed requests, allow specific trusted origins and handle credentials deliberately. Do not reflect arbitrary Origin values. Cache behaviour may require Vary: Origin when response access policy differs by request origin.

CSRF exploits ambient credentials for an unwanted action; XSS runs attacker-controlled script in a trusted page. CORS does not replace CSRF controls, output escaping, Content Security Policy or authorization. A command-line client is not protected by browser same-origin enforcement.

### Worked estimate

The frontend sends an Authorization header to a separate API origin. The browser first makes an OPTIONS preflight; the application then checks the actual request’s token and permissions.

A preflight adding an illustrative 80 ms before a 120 ms API call gives about 200 ms before other page work. A browser may cache eligible preflight results according to policy, but authentication must still run on the real request.

Maintain an explicit origin allowlist and test allowed, disallowed and credentialed cases. Return proper policy headers without using them as an access-control database.

### Instructional sketch

```text
Origin: https://app.example.test
Access-Control-Request-Method: POST

Access-Control-Allow-Origin: https://app.example.test
Access-Control-Allow-Methods: POST
Vary: Origin

Actual POST still requires authentication and resource authorization.
```

Header sketch for teaching, not a complete deployment configuration. Add only required methods and headers; credential handling depends on the chosen cookie or token flow.

### Six-step walkthrough

**1. Identify the origin**

Compare scheme, host and port for the frontend and API. A different subdomain is a different origin even if it belongs to the same company.

Check: Origin tuple

**2. Ask preflight permission**

For a request requiring preflight, the browser sends OPTIONS with the intended method and headers before the business request.

Check: OPTIONS

**3. Return a bounded policy**

The API allows only intended origins, methods and headers. Avoid reflecting arbitrary origins or mixing wildcard access with credentials.

Check: Allowlist

**4. Authenticate the action**

The actual request reaches application logic only after browser checks. The server still verifies the user and permission for the specific record.

Check: Auth remains required

**5. Diagnose the failure**

Inspect the preflight response and browser console separately from application logs. A CORS error may hide a server response from script.

Check: Browser evidence

**6. Test outside the browser**

A direct HTTP client can call the endpoint regardless of browser CORS enforcement. Test that server-side security still rejects unauthorized actions.

Check: Server boundary

### Predict before checking

An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?

Reference: No. CORS is enforced by browsers for script access, not by every HTTP client. The API must authenticate and authorize the request itself. Fix the intended browser origin policy without weakening the resource permission checks.

### Misconception

CORS prevents every unauthorized API call.

Correction: CORS controls browser cross-origin reading; server-side authentication and authorization protect the resource.

### Practical task

Work it out on paper or in your own project

- An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?

- Write the assumptions and work through this example: A preflight adding an illustrative 80 ms before a 120 ms API call gives about 200 ms before other page work. A browser may cache eligible preflight results according to policy, but authentication must still run on the real request.

- Compare your result with the worked solution, then change one assumption.

Expected: No. CORS is enforced by browsers for script access, not by every HTTP client. The API must authenticate and authorize the request itself. Fix the intended browser origin policy without weakening the resource permission checks.

### Common mistakes

- CORS prevents every unauthorized API call.

- How would a shared cache behave if access headers differ by Origin but Vary is missing?

### Exercise

An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?

Hint: For a request requiring preflight, the browser sends OPTIONS with the intended method and headers before the business request.

Hint: Inspect the preflight response and browser console separately from application logs. A CORS error may hide a server response from script.

Solution: No. CORS is enforced by browsers for script access, not by every HTTP client. The API must authenticate and authorize the request itself. Fix the intended browser origin policy without weakening the resource permission checks.

### Interview questions

**What is the difference between CORS and CSRF protection?**

CORS governs when scripts may read cross-origin responses. CSRF protection prevents unwanted state changes using credentials that a browser sends automatically. Some cross-origin requests can be sent even when their responses cannot be read, so permission and CSRF policy remain necessary.

Follow-up: How would a shared cache behave if access headers differ by Origin but Vary is missing?

**How would you investigate this failure: An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?**

No. CORS is enforced by browsers for script access, not by every HTTP client. The API must authenticate and authorize the request itself. Fix the intended browser origin policy without weakening the resource permission checks.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What is the difference between CORS and CSRF protection?

**Practical:** An API blocks your browser with a CORS error. Does that mean an attacker cannot call it with curl?

**Advanced:** How would a shared cache behave if access headers differ by Origin but Vary is missing?

### Knowledge check

Which statement is the safest starting point for cors, origins and browser security?

1. CORS prevents every unauthorized API call.

2. Adding more servers removes every correctness problem.

3. CORS controls browser cross-origin reading; server-side authentication and authorization protect the resource.

Answer: 3. CORS controls browser cross-origin reading; server-side authentication and authorization protect the resource.

### Official references

- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

## 20. Vertical, horizontal and diagonal scaling

4 · Scale and performance

Vertical scaling gives one machine more resources. Horizontal scaling adds machines. Diagonal scaling combines them. None of these choices removes a shared database limit automatically.

### Before you start

Requirements and estimation; load balancing

### Goals

- Measure a baseline: Vertical scaling gives one machine more resources. Horizontal scaling adds machines. Diagonal scaling combines them. None of these choices removes a shared database limit automatically.

- Choose a scaling axis: Budget per-instance pools against the database limit before raising the autoscaler ceiling. Choose targets from load tests at the required latency, not vendor core counts.

- Practise: The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?

### Everyday picture

A shop can buy a faster checkout counter, open more counters, or do both. If every cashier must ask one manager to approve each purchase, more counters do not remove the manager’s bottleneck. That manager is a shared dependency.

### Why this matters

Scaling application replicas is straightforward only when state and downstream capacity are planned. A sudden traffic spike can overwhelm the database while the app tier still looks healthy.

### Engineering model

Vertical scaling can simplify operations but has hardware limits, potential restart time and a larger failure unit. Horizontal scaling needs routing, suitable state placement and partitionable work. Diagonal is a descriptive combination, not a separate consistency guarantee.

A load balancer may use round robin, least outstanding requests, weights or hashing. Layer-4 routing sees connection information; layer-7 routing can use HTTP details. Long-lived connections and uneven request costs can make request counts misleading.

Autoscaling follows a signal such as CPU, queue age or concurrency. Account for startup time, minimum capacity, cooldown and maximum safe database connections. Pre-scale predictable launches and use admission control when added capacity cannot arrive quickly enough.

### Worked estimate

Each tested app instance safely handles an illustrative 300 requests/second. The peak target is 1,800 requests/second and one instance may fail.

ceil(1,800 ÷ 300) = 6 healthy instances at the tested ceiling; 7 gives N+1 capacity at that ceiling. More headroom may be needed for latency, uneven load and startup. Seven 40-connection pools can open 280 DB connections.

Budget per-instance pools against the database limit before raising the autoscaler ceiling. Choose targets from load tests at the required latency, not vendor core counts.

### Instructional sketch

```text
desired_healthy = ceil(peak_rps / measured_safe_rps_per_instance)
provisioned = desired_healthy + failure_reserve
max_db_connections = replicas * pool_limit
Reject or queue bounded work when downstream capacity is exhausted.
```

Illustrative sizing logic. Safe capacity depends on the request mix and latency objective. Connection count is a cap, not proof that the database can perform that much useful work.

### Six-step walkthrough

**1. Measure a baseline**

Load-test one instance with realistic data and a defined response target. Separate CPU-bound work from downstream waiting.

Check: 300 rps assumed

**2. Find the limiting resource**

Observe CPU, memory, connection pools and database waits. Scaling a non-limiting tier can increase cost without useful throughput.

Check: Bottleneck first

**3. Choose a scaling axis**

Use a larger instance, more instances or both based on workload and operational constraints. Make essential state accessible after instance replacement.

Check: Vertical / horizontal

**4. Reserve failure capacity**

Size for the agreed failure case and a realistic distribution of traffic. A healthy average can conceal one saturated instance.

Check: N+1 example

**5. Bound the autoscaler**

Adding app replicas must not create unlimited database connections or provider calls. Couple scaling limits with downstream admission control.

Check: Pool budget

**6. Run a burst drill**

Test startup delay, instance loss and scale-in draining. Confirm the p99 target remains acceptable during the transition.

Check: Test transitions

### Predict before checking

The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?

Reference: Each new replica may add its own connection pool and parallel queries. Check total connections, lock contention and query cost; cap pools and concurrency, then optimize or scale the actual database workload. More app capacity can increase pressure on a shared dependency.

### Misconception

Horizontal scaling always doubles throughput when you double instances.

Correction: Throughput improves only while the added instances can do independent useful work within shared resource limits.

### Practical task

Work it out on paper or in your own project

- The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?

- Write the assumptions and work through this example: ceil(1,800 ÷ 300) = 6 healthy instances at the tested ceiling; 7 gives N+1 capacity at that ceiling. More headroom may be needed for latency, uneven load and startup. Seven 40-connection pools can open 280 DB connections.

- Compare your result with the worked solution, then change one assumption.

Expected: Each new replica may add its own connection pool and parallel queries. Check total connections, lock contention and query cost; cap pools and concurrency, then optimize or scale the actual database workload. More app capacity can increase pressure on a shared dependency.

### Common mistakes

- Horizontal scaling always doubles throughput when you double instances.

- What happens when the maximum instance count is reached during a dependency slowdown?

### Exercise

The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?

Hint: Observe CPU, memory, connection pools and database waits. Scaling a non-limiting tier can increase cost without useful throughput.

Hint: Adding app replicas must not create unlimited database connections or provider calls. Couple scaling limits with downstream admission control.

Solution: Each new replica may add its own connection pool and parallel queries. Check total connections, lock contention and query cost; cap pools and concurrency, then optimize or scale the actual database workload. More app capacity can increase pressure on a shared dependency.

### Interview questions

**How would you choose an autoscaling metric?**

Pick a signal that reflects the limiting work, such as concurrency or queue age, and validate it against user latency and errors. CPU alone misses services that are blocked on external calls. Include startup delay and a safe upper bound.

Follow-up: What happens when the maximum instance count is reached during a dependency slowdown?

**How would you investigate this failure: The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?**

Each new replica may add its own connection pool and parallel queries. Check total connections, lock contention and query cost; cap pools and concurrency, then optimize or scale the actual database workload. More app capacity can increase pressure on a shared dependency.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How would you choose an autoscaling metric?

**Practical:** The app doubles from 5 to 10 replicas and the database becomes slower. Why can this happen?

**Advanced:** What happens when the maximum instance count is reached during a dependency slowdown?

### Knowledge check

Which statement is the safest starting point for vertical, horizontal and diagonal scaling?

1. Adding more servers removes every correctness problem.

2. Throughput improves only while the added instances can do independent useful work within shared resource limits.

3. Horizontal scaling always doubles throughput when you double instances.

Answer: 2. Throughput improves only while the added instances can do independent useful work within shared resource limits.

### Official references

- [Google SRE: overload](https://sre.google/sre-book/handling-overload/)

## 21. Vertical scaling

4 · Scale and performance

Vertical scaling gives one machine more CPU, memory, storage or throughput. It can be the simplest improvement, but it has a size ceiling and does not create a second copy for failover.

### Before you start

CPU, memory and disk waits

### Goals

- Match resources to the bottleneck

- separate resizing from redundancy

- plan rollback

### Everyday picture

A student replaces a tiny desk with a larger desk. More books fit, but there is still one desk. A bigger desk does not solve every problem: a lost key to the room still blocks access. Likewise, extra memory helps a memory bottleneck but may not help a slow external payment call.

### Why this matters

A SeatSpot database may benefit from more memory for its working set before the team considers sharding. First measure the constraint rather than buying a larger machine because the site feels slow.

### Engineering model

Inspect CPU, memory pressure, disk latency and database waits. More RAM may reduce reads from disk; more cores do not remove a serial lock or an external network delay.

An instance-size change can require a restart or failover, depending on the platform. Test supported upgrade paths, rollback and storage compatibility. Never promise downtime-free resizing without verifying the actual service.

Compare total cost and operational effort. Vertical scaling can buy time for a small team; it is not automatically a bad design. Maintain backups and redundancy independently.

### Worked estimate

The database reads a 12 GB hot dataset but has only 4 GB available for useful caching.

A larger memory budget may improve hit rate; the actual benefit depends on access patterns, other memory users and query plans. Doubling RAM is not a promise of double throughput.

Profile the working set and expensive queries, test a larger instance in a safe environment and measure tail latency and restart behavior.

### Instructional sketch

```text
Measure -> resize in test -> repeat load test
Compare: p95/p99 latency, throughput, memory, I/O waits
Verify: restart/failover time and rollback plan
```

This is an operational experiment, not a browser-executable command or a recommendation for a particular paid machine.

### Six-step walkthrough

**1. Measure the wait**

The application is slow. Inspect whether requests wait on CPU, memory, storage, locks or another service before selecting a bigger machine.

Check: Find the constrained resource

**2. Increase resources**

Give the same database more appropriate resources. This is vertical scaling because the number of independent database copies has not increased.

Check: One larger instance

**3. Watch useful memory**

More memory can hold more of the hot working set. If disk reads were the bottleneck, the experiment may show lower latency.

Check: Benefit depends on workload

**4. Plan interruption**

A size change may restart or fail over the database. Use the actual platform procedure and verify what users see during the transition.

Check: Do not assume a live resize

**5. Retest the result**

Repeat the same controlled workload. Compare throughput, tail latency, waits and cost; do not use machine size as the success metric.

Check: Measure before and after

**6. Keep a recovery plan**

The larger machine still needs redundancy and backups. If the machine fails or reaches its size ceiling, a different design decision is needed.

Check: Capacity is not redundancy

### Predict before checking

A payment provider takes five seconds. Will doubling your app RAM necessarily fix it?

Reference: No. Extra RAM does not shorten an external provider delay. Measure the critical path first.

### Misconception

A larger instance is a second failover copy.

Correction: It remains one instance unless a separate redundancy design exists.

### Practical task

Write a resize experiment

- Record latency, memory pressure, CPU and I/O waits.

- Choose one resource change in a test environment.

- Repeat the same workload and measure restart/recovery behavior.

Expected: A resize is justified by observed improvement and operational constraints, not instance size alone.

### Common mistakes

- Calling a larger machine highly available.

- Resizing without checking restart behavior.

- Ignoring an inefficient query that needs indexing.

### Exercise

CPU is idle but one SQL query waits on a lock. Will twice as many cores fix it?

Hint: Identify the wait before choosing a resource.

Hint: Capacity and concurrency correctness are different.

Solution: Probably not. Inspect the blocking transaction, query and locking strategy. Extra cores do not release the lock. Re-test after addressing the measured contention.

### Interview questions

**Why choose vertical before horizontal scaling?**

It can reduce coordination complexity when one larger instance meets requirements. Explain its limit, failure plan and tested upgrade path.

Follow-up: What signals tell you that resizing has stopped helping?

**What remains after resizing?**

Failure risk, backups, correctness and dependency bottlenecks remain. A bigger primary is still one primary.

Follow-up: How would you roll back an unsuccessful upgrade?

### Practice depth

**Foundation:** Explain making one machine larger.

**Practical:** Choose a resource using profiling and compare cost.

**Advanced:** Discuss size ceilings, migration/restart behavior, rollback and alternative query improvements.

### Knowledge check

A larger database server mainly guarantees:

1. An additional failover copy

2. More allocated resources on that server

3. Unlimited write scaling

Answer: 2. Resource allocation and redundancy solve different problems.

### Prerecorded video transcript

**Build an intuition**

Let us understand vertical scaling. A student replaces a tiny desk with a larger desk. More books fit, but there is still one desk. A bigger desk does not solve every problem: a lost key to the room still blocks access. Likewise, extra memory helps a memory bottleneck but may not help a slow external payment call. Vertical scaling gives one machine more CPU, memory, storage or throughput. It can be the simplest improvement, but it has a size ceiling and does not create a second copy for failover.

**Follow the normal path**

Follow the normal path. The application is slow. Inspect whether requests wait on CPU, memory, storage, locks or another service before selecting a bigger machine. Give the same database more appropriate resources. This is vertical scaling because the number of independent database copies has not increased. A SeatSpot database may benefit from more memory for its working set before the team considers sharding. First measure the constraint rather than buying a larger machine because the site feels slow.

**Predict a failure**

Now change one condition. More memory can hold more of the hot working set. If disk reads were the bottleneck, the experiment may show lower latency. A common misunderstanding is this: A larger instance is a second failover copy. It remains one instance unless a separate redundancy design exists. Think about this. A payment provider takes five seconds. Will doubling your app RAM necessarily fix it? Pause the video and make your prediction. No. Extra RAM does not shorten an external provider delay. Measure the critical path first.

**Work through an example**

Let us reason with a concrete example. The database reads a 12 GB hot dataset but has only 4 GB available for useful caching. A larger memory budget may improve hit rate; the actual benefit depends on access patterns, other memory users and query plans. Doubling RAM is not a promise of double throughput. Profile the working set and expensive queries, test a larger instance in a safe environment and measure tail latency and restart behavior. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A size change may restart or fail over the database. Use the actual platform procedure and verify what users see during the transition. Repeat the same controlled workload. Compare throughput, tail latency, waits and cost; do not use machine size as the success metric. When you try the practice task, look for this result. A resize is justified by observed improvement and operational constraints, not instance size alone.

**Explain it back**

Check your understanding. The larger machine still needs redundancy and backups. If the machine fails or reaches its size ceiling, a different design decision is needed. Here is a challenge. CPU is idle but one SQL query waits on a lock. Will twice as many cores fix it? Pause before the answer. Probably not. Inspect the blocking transaction, query and locking strategy. Extra cores do not release the lock. Re-test after addressing the measured contention. For an interview, choose a resource using profiling and compare cost. Say what you would measure, not only which tool you would buy.

### Official references

- [Scaling trade-offs](https://docs.cloud.google.com/architecture/framework/reliability/horizontal-scalability)

## 22. Horizontal scaling

4 · Scale and performance

Horizontal scaling adds more machines or application copies. Work must be shareable between them. It differs from auto scaling: horizontal describes the direction of growth; automatic describes how the decision is made.

### Before you start

Replica, throughput and shared state

### Goals

- Separate scaling direction from automation

- identify serial work

- calculate scaling efficiency

### Everyday picture

A teacher asks three helpers to check homework instead of giving one helper a faster pen. This helps if papers can be divided. It does not help much if every paper must wait for one locked answer book. Shared resources and coordination decide whether more helpers actually increase throughput.

### Why this matters

SeatSpot can run several stateless event-page replicas during a sale. A user may reach a different copy on the next request, so login state, uploaded files and reservations cannot silently live only in one replica memory.

### Engineering model

Separate process-local temporary state from durable shared state. Use a suitable session/token design and shared storage where necessary. Sticky sessions can reduce movement but do not preserve a lost server or make state replication automatic.

Parallel throughput is limited by serial work, locks, downstream quotas and coordination overhead. Measure the actual request mix. Scaling application reads does not automatically scale the primary database write path.

Plan node/zone distribution, load balancing and instance identity. Background jobs need safe work ownership; duplicate consumers must not perform the same side effect twice. More replicas also mean more connections and observability data.

### Worked estimate

One replica safely serves 100 requests/second. A load test with four replicas reaches only 250.

Ideal linear scaling would suggest 400, but the measured efficiency is 250/400 = 62.5%. This number describes the experiment, not a universal law.

Investigate database locking, shared CPU, connection limits and the serial part before adding another four replicas. Re-test after each change.

### Instructional sketch

```text
# In a configured test Kubernetes cluster:
kubectl scale deployment/seatspot --replicas=4
kubectl get pods -l app=seatspot
# Verify readiness and run a controlled load test.
```

The scale command changes desired application replicas. It does not configure load balancing, storage, a cluster autoscaler or database capacity. An HPA may own this value in an automatically scaled deployment.

### Six-step walkthrough

**1. Start with one copy**

One application serves event pages. Its safe measured capacity is finite, and a restart can interrupt every request reaching that copy.

Check: One replica

**2. Add another copy**

Deploy the same application on another machine or process. Horizontal scaling adds peers rather than increasing resources inside the original machine.

Check: Two peers

**3. Share incoming work**

Routing sends requests to ready replicas. Balance according to workload characteristics; more boxes are useful only when requests can reach them.

Check: Work must be shareable

**4. Move durable state**

Both replicas use the same appropriate storage for files, sessions or records. A file written only to Replica A will not magically appear on Replica B.

Check: No local-only durability

**5. Find serial work**

If every request waits on one locked database operation, extra applications may add waiting instead of throughput. Trace and load-test the complete path.

Check: Shared bottlenecks remain

**6. Test the gain**

Compare throughput and tail latency before and after scaling. Also remove one replica to check that remaining copies serve users correctly with available capacity.

Check: Measure, do not assume linear gain

### Predict before checking

Four copies reach 250 requests/second when one reaches 100. Did capacity grow four times?

Reference: No. The measured efficiency is 62.5% of the ideal 400. Investigate the shared bottleneck before adding more replicas.

### Misconception

More app copies automatically scale database writes.

Correction: The write owner, locks and connection limits can still constrain throughput.

### Practical task

Compare ideal and measured growth

- Write the measured single-copy throughput.

- Multiply by four for the ideal reference.

- Compare the real result and name three shared constraints.

Expected: A gap from ideal scaling is a diagnostic clue, not proof which dependency is slow.

### Common mistakes

- Assuming four replicas always give four times throughput.

- Keeping sessions/files only on local ephemeral disk.

- Ignoring extra downstream connections from each copy.

### Exercise

An upload is saved to App A local disk. The next download request reaches App B. Propose a fix.

Hint: A load balancer does not copy files.

Hint: Distinguish durable object storage from a disposable application container.

Solution: Store the file in a shared durable object store and keep metadata/access rules in an authoritative store. Stream or redirect authorized downloads from that shared location. Do not depend on sticky sessions for durability.

### Interview questions

**What must change before scaling a stateful web process horizontally?**

Identify session, file, cache and job state; choose ownership and persistence rules. Add routing/readiness and test a request moving between replicas.

Follow-up: Which state should never be moved into a shared cache without a correctness decision?

**When will more replicas not help?**

When serial work or a shared saturated dependency dominates. Measure tail latency, queueing and dependency waits before choosing the next scaling action.

Follow-up: How would you prove that the database is limiting growth?

### Practice depth

**Foundation:** Describe adding copies and sharing work.

**Practical:** Discuss state, job ownership, database limits and real load tests.

**Advanced:** Defend bottleneck measurements, coordination overhead and the cost of another replica.

### Knowledge check

Horizontal scaling means:

1. Giving one machine more RAM

2. Adding application copies or machines

3. Always enabling an autoscaler

Answer: 2. Direction and automation are different decisions; adding copies can be manual.

### Prerecorded video transcript

**Build an intuition**

Let us understand horizontal scaling. A teacher asks three helpers to check homework instead of giving one helper a faster pen. This helps if papers can be divided. It does not help much if every paper must wait for one locked answer book. Shared resources and coordination decide whether more helpers actually increase throughput. Horizontal scaling adds more machines or application copies. Work must be shareable between them. It differs from auto scaling: horizontal describes the direction of growth; automatic describes how the decision is made.

**Follow the normal path**

Follow the normal path. One application serves event pages. Its safe measured capacity is finite, and a restart can interrupt every request reaching that copy. Deploy the same application on another machine or process. Horizontal scaling adds peers rather than increasing resources inside the original machine. SeatSpot can run several stateless event-page replicas during a sale. A user may reach a different copy on the next request, so login state, uploaded files and reservations cannot silently live only in one replica memory.

**Predict a failure**

Now change one condition. Routing sends requests to ready replicas. Balance according to workload characteristics; more boxes are useful only when requests can reach them. A common misunderstanding is this: More app copies automatically scale database writes. The write owner, locks and connection limits can still constrain throughput. Think about this. Four copies reach 250 requests/second when one reaches 100. Did capacity grow four times? Pause the video and make your prediction. No. The measured efficiency is 62.5% of the ideal 400. Investigate the shared bottleneck before adding more replicas.

**Work through an example**

Let us reason with a concrete example. One replica safely serves 100 requests/second. A load test with four replicas reaches only 250. Ideal linear scaling would suggest 400, but the measured efficiency is 250/400 = 62.5%. This number describes the experiment, not a universal law. Investigate database locking, shared CPU, connection limits and the serial part before adding another four replicas. Re-test after each change. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Both replicas use the same appropriate storage for files, sessions or records. A file written only to Replica A will not magically appear on Replica B. If every request waits on one locked database operation, extra applications may add waiting instead of throughput. Trace and load-test the complete path. When you try the practice task, look for this result. A gap from ideal scaling is a diagnostic clue, not proof which dependency is slow.

**Explain it back**

Check your understanding. Compare throughput and tail latency before and after scaling. Also remove one replica to check that remaining copies serve users correctly with available capacity. Here is a challenge. An upload is saved to App A local disk. The next download request reaches App B. Propose a fix. Pause before the answer. Store the file in a shared durable object store and keep metadata/access rules in an authoritative store. Stream or redirect authorized downloads from that shared location. Do not depend on sticky sessions for durability. For an interview, discuss state, job ownership, database limits and real load tests. Say what you would measure, not only which tool you would buy.

### Official references

- [Google Cloud horizontal scalability](https://docs.cloud.google.com/architecture/framework/reliability/horizontal-scalability)

- [Kubernetes Services](https://kubernetes.io/docs/concepts/services-networking/service/)

## 23. Auto scaling

4 · Scale and performance

Auto scaling changes capacity automatically when measured demand changes. A controller observes a signal, chooses a replica count and waits for new capacity to become ready. It is a delayed feedback loop, not instant unlimited capacity.

### Before you start

Replica, CPU usage and readiness

### Goals

- Identify a useful scaling signal

- explain startup delay

- check downstream limits

### Everyday picture

A shop manager sees a long checkout queue and opens another counter. Opening takes time: someone must arrive, sign in and prepare the till. Closing every quiet counter immediately would cause a new queue a minute later. The manager needs minimum staffing and patience, not just a rule that reacts to every small change.

### Why this matters

SeatSpot traffic grows before a popular sale. Manual scaling may arrive too late, while leaving peak capacity running all day wastes resources. Automatic control can help, provided start-up delay and dependency limits are included.

### Engineering model

Choose a signal related to the bottleneck: CPU for CPU-bound work, queue age/backlog for asynchronous jobs, or concurrency for request workers. Low CPU does not prove health when threads are waiting on a database.

Set minimum/maximum replicas, readiness checks and scale-down stabilization. A controller can request replicas while the cluster lacks nodes or the account lacks quota. Application scaling and infrastructure scaling are different loops.

New instances can amplify database connections or cold-cache misses. Warm up carefully, bound aggregate concurrency and alert when desired capacity cannot become ready. Scheduled pre-scaling may suit a known ticket-sale time.

### Worked estimate

Four replicas average 80% CPU. The target is 50%, assuming similar replicas and CPU-bound work.

A simplified estimate is ceil(4 × 80 / 50) = 7 replicas. This is a teaching estimate; real controllers apply tolerances, readiness handling and other policies.

Check whether seven replicas can start, whether their total database connections fit, and whether latency improves. A replica recommendation is not proof the system is safe.

### Instructional sketch

```text
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: {name: seatspot}
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: seatspot}
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: {type: Utilization, averageUtilization: 60}
```

Illustrative Kubernetes configuration. CPU utilization needs CPU requests on containers and a working metrics pipeline. It does not provision a cluster or guarantee a latency objective.

### Six-step walkthrough

**1. Observe demand**

The application serves visitors while metrics record utilization and request behavior. Select a signal related to the constrained resource, not simply the easiest chart.

Check: Current replicas: 4

**2. Choose a target**

The controller compares the observed signal with a configured target and computes a desired replica count within minimum and maximum limits.

Check: Example target CPU: 50%

**3. Request capacity**

The controller requests more replicas. Scheduling, image download, initialization and health checks take time. Desired capacity and ready capacity can differ.

Check: Desired: 7; ready: 4

**4. Wait for readiness**

Only ready replicas should receive normal traffic. If nodes or quotas are exhausted, a controller cannot create the missing physical capacity by itself.

Check: Capacity arrives gradually

**5. Check dependencies**

More application copies can increase database connections. Limit aggregate concurrency so solving an application bottleneck does not create a database outage.

Check: Downstream limit still applies

**6. Scale down carefully**

After demand falls, stabilization prevents rapid shrinking and regrowth. Drain work before removing replicas and keep enough minimum capacity for the next burst.

Check: Avoid capacity oscillation

### Predict before checking

CPU is low while requests wait on a database. Should CPU scaling be your only signal?

Reference: No. CPU can be low during I/O waits. Inspect latency, concurrency, database waits and the actual constrained resource.

### Misconception

Automatic scaling is instant.

Correction: Observation, scheduling, image startup and readiness all take time.

### Practical task

Work a scaling recommendation

- Start with four replicas at 80% CPU and a 50% target.

- Calculate 4 × 80 / 50 and round up.

- List startup time, cluster quota and database-connection limits.

Expected: Seven is a simplified recommendation, not seven instantly ready or safe servers.

### Common mistakes

- Scaling on CPU while the database is the real bottleneck.

- Ignoring cold starts, quotas and node capacity.

- Rapid scale-down that repeatedly destroys useful warm capacity.

### Exercise

A queue receives 120 jobs/second. Each worker handles 20. How many workers stop backlog growth, and why might you need more?

Hint: Six matches arrivals exactly.

Hint: Recovery from a backlog requires surplus throughput.

Solution: Six workers match the average under ideal assumptions. More are needed to drain existing backlog and tolerate failures or variable duration, within downstream safety limits. Monitor oldest-job age, not just queue size.

### Interview questions

**Why can autoscaling make an outage worse?**

More replicas can open more database connections, retry unhealthy dependencies and miss the same cache. Bound concurrency and investigate the bottleneck; scale only where added capacity helps.

Follow-up: Which metric would reveal that workers are waiting rather than computing?

**How would you avoid oscillation?**

Use suitable sampling, minimum capacity, stabilization and controlled scale-in. Measure startup and shutdown behavior and test repeated bursts.

Follow-up: What would you pre-scale before a scheduled launch?

### Practice depth

**Foundation:** Describe the observe-decide-wait loop.

**Practical:** Choose metrics, minimums, maximums and stabilization.

**Advanced:** Explain quota exhaustion, feedback delay, cold-cache effects and overload protection.

### Knowledge check

What does adding application replicas guarantee?

1. That database throughput doubles

2. That requested capacity immediately becomes ready

3. Neither of these

Answer: 3. Scaling has delays and shared constraints. Observe readiness, capacity and end-to-end latency.

### Prerecorded video transcript

**Build an intuition**

Let us understand auto scaling. A shop manager sees a long checkout queue and opens another counter. Opening takes time: someone must arrive, sign in and prepare the till. Closing every quiet counter immediately would cause a new queue a minute later. The manager needs minimum staffing and patience, not just a rule that reacts to every small change. Auto scaling changes capacity automatically when measured demand changes. A controller observes a signal, chooses a replica count and waits for new capacity to become ready. It is a delayed feedback loop, not instant unlimited capacity.

**Follow the normal path**

Follow the normal path. The application serves visitors while metrics record utilization and request behavior. Select a signal related to the constrained resource, not simply the easiest chart. The controller compares the observed signal with a configured target and computes a desired replica count within minimum and maximum limits. SeatSpot traffic grows before a popular sale. Manual scaling may arrive too late, while leaving peak capacity running all day wastes resources. Automatic control can help, provided start-up delay and dependency limits are included.

**Predict a failure**

Now change one condition. The controller requests more replicas. Scheduling, image download, initialization and health checks take time. Desired capacity and ready capacity can differ. A common misunderstanding is this: Automatic scaling is instant. Observation, scheduling, image startup and readiness all take time. Think about this. CPU is low while requests wait on a database. Should CPU scaling be your only signal? Pause the video and make your prediction. No. CPU can be low during I/O waits. Inspect latency, concurrency, database waits and the actual constrained resource.

**Work through an example**

Let us reason with a concrete example. Four replicas average 80% CPU. The target is 50%, assuming similar replicas and CPU-bound work. A simplified estimate is ceil(4 × 80 / 50) = 7 replicas. This is a teaching estimate; real controllers apply tolerances, readiness handling and other policies. Check whether seven replicas can start, whether their total database connections fit, and whether latency improves. A replica recommendation is not proof the system is safe. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Only ready replicas should receive normal traffic. If nodes or quotas are exhausted, a controller cannot create the missing physical capacity by itself. More application copies can increase database connections. Limit aggregate concurrency so solving an application bottleneck does not create a database outage. When you try the practice task, look for this result. Seven is a simplified recommendation, not seven instantly ready or safe servers.

**Explain it back**

Check your understanding. After demand falls, stabilization prevents rapid shrinking and regrowth. Drain work before removing replicas and keep enough minimum capacity for the next burst. Here is a challenge. A queue receives 120 jobs/second. Each worker handles 20. How many workers stop backlog growth, and why might you need more? Pause before the answer. Six workers match the average under ideal assumptions. More are needed to drain existing backlog and tolerate failures or variable duration, within downstream safety limits. Monitor oldest-job age, not just queue size. For an interview, choose metrics, minimums, maximums and stabilization. Say what you would measure, not only which tool you would buy.

### Official references

- [Kubernetes Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)

- [Autoscaling workloads](https://kubernetes.io/docs/concepts/workloads/autoscaling/)

## 24. Caching

4 · Scale and performance

A cache keeps a reusable copy so future reads can avoid slower work. Copies can become stale or disappear. Decide what may be cached, for how long and who is allowed to read it.

### Before you start

Source of truth, key and expiry

### Goals

- Trace cache-aside hits/misses

- reason about staleness

- protect the cold-cache path

### Everyday picture

You keep a timetable on your desk instead of walking to the office every time. It is fast, but a changed timetable makes your copy wrong. The expiry time tells you when to check again; it does not make the copy correct until then.

### Why this matters

SeatSpot event descriptions change rarely and are read often. They are good cache candidates. Available-seat ownership and payment outcomes need stricter correctness rules than a public description.

### Engineering model

In cache-aside, read the cache, fetch from the source on a miss, then populate the cache. The source remains authoritative. Define keys, TTL, invalidation and serialization; include tenant/user scope when needed.

A popular expired key can cause a cache stampede. Coalesce concurrent loads, add TTL jitter or use controlled stale-while-revalidate where staleness is allowed. Protect the source if the cache is unavailable.

Monitor hit rate, eviction and stale-result impact. A high hit rate can hide a very expensive miss path. Never cache private responses under a shared key that omits the authorization context.

### Worked estimate

An illustrative endpoint receives 1,000 reads/second with an 80% cache hit rate.

About 200 reads/second reach the source in the simplified model. After a cache outage, the source may suddenly receive all 1,000.

Test the cold-cache path, bound concurrent refill work and specify acceptable staleness for descriptions. Do not use the estimate to promise production capacity.

### Instructional sketch

```text
async function description(id: string) {
  const key = `event:v1:${id}`;
  const hit = await cache.get(key);
  if (hit !== null) return hit;
  const value = await db.events.find(id);
  await cache.set(key, value, {ttlSeconds: 60});
  return value;
}
```

Illustrative pseudocode: cache/db adapters are not defined. Real code must handle errors, null values, concurrent misses, validation and invalidation.

### Six-step walkthrough

**1. Request a description**

The reader asks for a public event description. The key identifies the resource and representation; private results need appropriate identity scoping.

Check: Define the cache key

**2. Serve a hit**

A reusable cached value returns quickly. Its age matters: a fast response can still be too stale for the business operation.

Check: Hit: avoid source work

**3. Handle a miss**

If the value is absent or expired, fetch from the source of truth. A miss is normal and must have bounded latency and safe error handling.

Check: Miss: source read

**4. Control refill work**

Many readers may miss the same hot key together. Coalesce loads or bound refill work so the cache does not amplify pressure on the database.

Check: Prevent a stampede

**5. Store a temporary copy**

Populate the cache with an explicit lifetime. Plan what happens after an update and whether serving an older value is acceptable during refresh.

Check: TTL is a staleness decision

**6. Test a cold cache**

Remove the cache in a safe test. Observe source traffic, latency and errors. A warm hit-rate chart alone does not prove the architecture can recover.

Check: Cold-path capacity matters

### Predict before checking

A popular key expires for every visitor at once. What load reaches the database?

Reference: Many concurrent misses can refill the same value. Coalesce work, stagger expiry or serve controlled stale data where allowed.

### Misconception

A cache copy is always current until TTL expires.

Correction: It can become stale immediately after a source update; expiry is not a correctness guarantee.

### Practical task

Trace a cache-aside sequence

- Write a cache key for a public event description.

- Follow miss → source read → cache write, then a hit.

- Remove the cache and estimate load at 80% previous hit rate.

Expected: At 1,000 reads/second, source demand can jump from about 200 to 1,000 when the cache disappears.

### Common mistakes

- Treating a cache as the only durable copy.

- Caching private data with a public shared key.

- Ignoring simultaneous misses after expiry.

### Exercise

An event title changes but users still see the old title. Explain two remedies.

Hint: Identify the source of truth.

Hint: Expiry and invalidation have different timing.

Solution: Invalidate or version the affected cache entry on a successful update, or accept the documented TTL staleness. Consider races between refill and update; test the chosen consistency behavior.

### Interview questions

**How would you choose a TTL?**

Start from the acceptable staleness, update rate, miss cost and refill load. Measure behavior rather than selecting a universal number.

Follow-up: What happens when the hottest key expires?

**Should available seats be cached?**

A read cache may support approximate browsing, but reservation correctness must be checked against authoritative state with concurrency control.

Follow-up: How do you prevent two users booking the same seat?

### Practice depth

**Foundation:** Explain a hit, miss and source of truth.

**Practical:** Choose key scope, invalidation and stampede control.

**Advanced:** Defend consistency boundaries, cold-cache capacity and private-data isolation.

### Knowledge check

When a cache disappears:

1. The source might receive a sudden load spike

2. All data must be permanently lost

3. Queries become free

Answer: 1. A disposable cache needs a safe miss path and enough protection for its source.

### Prerecorded video transcript

**Build an intuition**

Let us understand caching. You keep a timetable on your desk instead of walking to the office every time. It is fast, but a changed timetable makes your copy wrong. The expiry time tells you when to check again; it does not make the copy correct until then. A cache keeps a reusable copy so future reads can avoid slower work. Copies can become stale or disappear. Decide what may be cached, for how long and who is allowed to read it.

**Follow the normal path**

Follow the normal path. The reader asks for a public event description. The key identifies the resource and representation; private results need appropriate identity scoping. A reusable cached value returns quickly. Its age matters: a fast response can still be too stale for the business operation. SeatSpot event descriptions change rarely and are read often. They are good cache candidates. Available-seat ownership and payment outcomes need stricter correctness rules than a public description.

**Predict a failure**

Now change one condition. If the value is absent or expired, fetch from the source of truth. A miss is normal and must have bounded latency and safe error handling. A common misunderstanding is this: A cache copy is always current until TTL expires. It can become stale immediately after a source update; expiry is not a correctness guarantee. Think about this. A popular key expires for every visitor at once. What load reaches the database? Pause the video and make your prediction. Many concurrent misses can refill the same value. Coalesce work, stagger expiry or serve controlled stale data where allowed.

**Work through an example**

Let us reason with a concrete example. An illustrative endpoint receives 1,000 reads/second with an 80% cache hit rate. About 200 reads/second reach the source in the simplified model. After a cache outage, the source may suddenly receive all 1,000. Test the cold-cache path, bound concurrent refill work and specify acceptable staleness for descriptions. Do not use the estimate to promise production capacity. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Many readers may miss the same hot key together. Coalesce loads or bound refill work so the cache does not amplify pressure on the database. Populate the cache with an explicit lifetime. Plan what happens after an update and whether serving an older value is acceptable during refresh. When you try the practice task, look for this result. At 1,000 reads/second, source demand can jump from about 200 to 1,000 when the cache disappears.

**Explain it back**

Check your understanding. Remove the cache in a safe test. Observe source traffic, latency and errors. A warm hit-rate chart alone does not prove the architecture can recover. Here is a challenge. An event title changes but users still see the old title. Explain two remedies. Pause before the answer. Invalidate or version the affected cache entry on a successful update, or accept the documented TTL staleness. Consider races between refill and update; test the chosen consistency behavior. For an interview, choose key scope, invalidation and stampede control. Say what you would measure, not only which tool you would buy.

### Official references

- [Cache-aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

- [Caching guidance](https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching)

## 25. Rate limiting

4 · Scale and performance

Rate limiting controls how much work an identity or client may request over time. It protects capacity and fairness, but it is not a complete defense against every attack.

### Before you start

Identity, elapsed time and concurrency

### Goals

- Distinguish rate and concurrency

- refill a token bucket

- explain shared counters

### Everyday picture

A library lets each student borrow a limited number of books so one student cannot empty the shelves. A short burst may be acceptable, but repeated borrowing must remain within a fair rate. The rule needs a reliable way to identify the student, not just the colour of their shoes.

### Why this matters

SeatSpot protects sign-in and booking attempts from excessive traffic. Public browsing, expensive searches and paid customers may need different budgets; one shared limit for everyone can punish unrelated users.

### Engineering model

Define the principal, scope, sustained rate and burst capacity. A token bucket refills tokens over time; requests consume them. A fixed window is simpler but can admit a boundary burst across adjacent windows.

In a distributed service, per-process counters are not a strict global limit. Use appropriate atomic shared state or a deliberately partitioned budget. Document any best-effort behavior and what happens when the limiter store is unavailable.

A 429 response should communicate a safe retry policy where appropriate. Combine limits with bounded concurrency, authentication and abuse controls. Do not trust a spoofable forwarded-IP header or identify all users behind one NAT as one person without considering fairness.

### Worked estimate

A teaching token bucket has capacity 10 and refills at 2 tokens/second.

If initially full, ten immediate requests can consume ten tokens. After 3 idle seconds it has six tokens, capped at ten. This model ignores distributed races until an atomic implementation is chosen.

Choose a key and storage behavior explicitly. Protect critical actions with a deliberate fail-closed or degraded policy rather than silently giving unlimited access after a store failure.

### Instructional sketch

```text
tokens = min(capacity, tokens + elapsedSeconds * refillRate)
if tokens >= requestCost:
    tokens -= requestCost
    allow
else:
    reject with 429 and retry guidance
```

Conceptual single-key token-bucket algorithm. Reading, refilling and consuming must be atomic for a shared distributed limiter. It is not production middleware.

### Six-step walkthrough

**1. Identify the principal**

Requests are assigned a deliberate identity key, such as a verified account and endpoint. A spoofable header cannot safely define a protected client budget.

Check: Key: identity plus scope

**2. Refill the budget**

The token bucket refills over elapsed time up to its capacity. Capacity permits a bounded burst while the refill rate controls sustained use.

Check: Example: 10 tokens, 2 per second

**3. Consume atomically**

Checking and consuming a token must behave as one operation for shared state. Separate reads and writes can overspend under concurrency.

Check: Atomic admission decision

**4. Allow affordable work**

A request with enough tokens proceeds, but still faces authorization, request validation and downstream concurrency limits. Passing the limiter is not a correctness guarantee.

Check: Token available

**5. Reject excess traffic**

A request without budget receives a clear rejection and retry guidance where appropriate. Clients should wait rather than creating an immediate retry storm.

Check: HTTP 429

**6. Plan storage failure**

If the shared limiter fails, enforce the chosen endpoint policy and alert. Independent local counters do not preserve a strict global quota across replicas.

Check: Declare fail-open or fail-closed

### Predict before checking

Ten tokens are spent immediately. After three idle seconds at two tokens/second, how many tokens remain?

Reference: Six, capped by the bucket capacity of ten. Concurrent updates need an atomic implementation to preserve that rule.

### Misconception

An IP header is always a reliable user identity.

Correction: Client-controlled forwarding headers can be forged, and many people share one NAT address.

### Practical task

Run a paper token bucket

- Start a bucket with capacity ten and ten tokens.

- Spend all ten on a burst, then advance time three seconds.

- Refill six and test another burst before enough time passes.

Expected: Only the available budget is admitted; a 429 response can communicate a retry policy.

### Common mistakes

- Using independent instance counters as a global guarantee.

- Trusting client-provided IP identity.

- Retrying 429 responses immediately in a tight loop.

### Exercise

Three replicas each allow 100 requests/minute for one user. Is the global user limit 100?

Hint: Ask where the state lives.

Hint: A client can reach different replicas.

Solution: Not with independent counters: the user may receive up to roughly 300 across replicas, depending on routing and windows. Use an atomic shared budget or state explicitly that the policy is per instance.

### Interview questions

**Token bucket or fixed window?**

Explain sustained rate, burst tolerance, boundary behavior and storage cost. Pick the policy from requirements and test concurrent enforcement.

Follow-up: What state must be updated atomically?

**What if Redis is down?**

Choose fail-closed, fallback or limited degraded behavior per endpoint risk. Alert and bound capacity; do not silently pretend a global guarantee still holds.

Follow-up: Would browsing and payment creation use the same fallback?

### Practice depth

**Foundation:** Explain sustained rate and burst allowance.

**Practical:** Choose a principal, atomic state and store-failure policy.

**Advanced:** Discuss distributed budgets, hot keys, NAT fairness and overload beyond request rate.

### Knowledge check

Why can a fixed window admit a large short burst?

1. Requests near the end and start of adjacent windows use different budgets

2. It has no counters

3. It requires one server forever

Answer: 1. Window boundaries can allow two budgets in a short interval. Choose the intended burst semantics.

### Prerecorded video transcript

**Build an intuition**

Let us understand rate limiting. A library lets each student borrow a limited number of books so one student cannot empty the shelves. A short burst may be acceptable, but repeated borrowing must remain within a fair rate. The rule needs a reliable way to identify the student, not just the colour of their shoes. Rate limiting controls how much work an identity or client may request over time. It protects capacity and fairness, but it is not a complete defense against every attack.

**Follow the normal path**

Follow the normal path. Requests are assigned a deliberate identity key, such as a verified account and endpoint. A spoofable header cannot safely define a protected client budget. The token bucket refills over elapsed time up to its capacity. Capacity permits a bounded burst while the refill rate controls sustained use. SeatSpot protects sign-in and booking attempts from excessive traffic. Public browsing, expensive searches and paid customers may need different budgets; one shared limit for everyone can punish unrelated users.

**Predict a failure**

Now change one condition. Checking and consuming a token must behave as one operation for shared state. Separate reads and writes can overspend under concurrency. A common misunderstanding is this: An IP header is always a reliable user identity. Client-controlled forwarding headers can be forged, and many people share one NAT address. Think about this. Ten tokens are spent immediately. After three idle seconds at two tokens/second, how many tokens remain? Pause the video and make your prediction. Six, capped by the bucket capacity of ten. Concurrent updates need an atomic implementation to preserve that rule.

**Work through an example**

Let us reason with a concrete example. A teaching token bucket has capacity 10 and refills at 2 tokens/second. If initially full, ten immediate requests can consume ten tokens. After 3 idle seconds it has six tokens, capped at ten. This model ignores distributed races until an atomic implementation is chosen. Choose a key and storage behavior explicitly. Protect critical actions with a deliberate fail-closed or degraded policy rather than silently giving unlimited access after a store failure. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A request with enough tokens proceeds, but still faces authorization, request validation and downstream concurrency limits. Passing the limiter is not a correctness guarantee. A request without budget receives a clear rejection and retry guidance where appropriate. Clients should wait rather than creating an immediate retry storm. When you try the practice task, look for this result. Only the available budget is admitted; a 429 response can communicate a retry policy.

**Explain it back**

Check your understanding. If the shared limiter fails, enforce the chosen endpoint policy and alert. Independent local counters do not preserve a strict global quota across replicas. Here is a challenge. Three replicas each allow 100 requests/minute for one user. Is the global user limit 100? Pause before the answer. Not with independent counters: the user may receive up to roughly 300 across replicas, depending on routing and windows. Use an atomic shared budget or state explicitly that the policy is per instance. For an interview, choose a principal, atomic state and store-failure policy. Say what you would measure, not only which tool you would buy.

### Official references

- [API throttling behavior](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)

- [Throttling pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

## 26. Concurrency, parallelism and safe shared state

4 · Scale and performance

Concurrency means multiple tasks can be in progress; parallelism means work executes at the same time. Correctness depends on coordinating shared state, not just running more tasks.

### Before you start

Transactions and basic asynchronous programming

### Goals

- Start two requests: Concurrency means multiple tasks can be in progress; parallelism means work executes at the same time. Correctness depends on coordinating shared state, not just running more tasks.

- Make an atomic decision: Use a bounded worker pool and a database-enforced stock condition. Increasing concurrency is a tuning decision; it is not a correctness mechanism.

- Practise: Does a JavaScript mutex in one application instance stop another instance from selling the same item?

### Everyday picture

One cook can alternate between two simmering pots: concurrent progress. Two cooks can chop at the same time: parallel work. If both see the last egg and each promises an omelette, neither faster knives nor extra cooks prevent the double promise.

### Why this matters

Async code helps overlap waits, while CPU-heavy work may need parallel workers. Both can increase pressure on databases and expose races if a read-then-write is not atomic.

### Engineering model

An asynchronous task can release an execution thread while waiting for I/O. CPU work still consumes CPU. Bounded concurrency, deadlines and cancellation prevent thousands of pending tasks from consuming memory and downstream capacity.

A race occurs when an outcome depends on interleaving shared access. Reading stock and later decrementing it without a protected condition can oversell. Use database atomic updates, constraints or suitable transaction isolation; in-process locks do not coordinate independent replicas.

Locks can block, deadlock or create hot spots. Keep transactions short, access resources in consistent order, and handle deadlock or serialization failures with bounded whole-transaction retries where safe. A distributed lease also needs fencing at the protected resource.

### Worked estimate

Two requests each try to buy the last unit. Both can read stock=1 before either writes. A conditional update must choose the winner atomically.

An I/O operation averaging 0.1 seconds with concurrency 20 has an idealized upper rate around 200/second while continuously busy. Real throughput is lower when CPU, database or provider limits dominate.

Use a bounded worker pool and a database-enforced stock condition. Increasing concurrency is a tuning decision; it is not a correctness mechanism.

### Instructional sketch

```text
UPDATE inventory
SET available = available - 1
WHERE sku = $1 AND available > 0
RETURNING available;

-- Zero returned rows: no successful reservation.
-- Persist reservation identity in the same transaction.
```

PostgreSQL-style SQL. Real checkout also needs reservation expiry, command deduplication and transaction boundaries. This single update teaches the atomic condition, not the whole payment workflow.

### Six-step walkthrough

**1. Start two requests**

Both buyers reach the application close together. Timing differences are expected and should not decide whether the invariant survives.

Check: Concurrent arrivals

**2. Observe shared state**

A plain read can show both callers stock=1. The value may change before either caller acts on it.

Check: Stale check risk

**3. Make an atomic decision**

A protected conditional update or constraint determines one winner. The business decision and state change share a transaction boundary.

Check: One winner

**4. Return the losing outcome**

The second request receives sold out or retries under the defined policy. Do not turn a failed update into a success message.

Check: Truthful result

**5. Limit parallel pressure**

Bound the number of active database operations. An unbounded async loop can exhaust connections even while CPU is idle.

Check: Pool budget

**6. Test interleavings**

Run competing requests and inject a crash around commit. Assert final stock and outcomes, not merely that both handlers returned.

Check: Invariant test

### Predict before checking

Does a JavaScript mutex in one application instance stop another instance from selling the same item?

Reference: No. It coordinates only that process. Enforce the stock condition at the shared authoritative database or through a correctly fenced ownership protocol. Test concurrent requests across replicas and verify one reservation wins while retries with the same command identity return its result.

### Misconception

Async or parallel code automatically makes shared updates safe.

Correction: Bound concurrency for capacity and enforce shared invariants atomically at the authoritative state boundary.

### Practical task

Work it out on paper or in your own project

- Does a JavaScript mutex in one application instance stop another instance from selling the same item?

- Write the assumptions and work through this example: An I/O operation averaging 0.1 seconds with concurrency 20 has an idealized upper rate around 200/second while continuously busy. Real throughput is lower when CPU, database or provider limits dominate.

- Compare your result with the worked solution, then change one assumption.

Expected: No. It coordinates only that process. Enforce the stock condition at the shared authoritative database or through a correctly fenced ownership protocol. Test concurrent requests across replicas and verify one reservation wins while retries with the same command identity return its result.

### Common mistakes

- Async or parallel code automatically makes shared updates safe.

- How will you detect and retry a deadlock without repeating an external side effect?

### Exercise

Does a JavaScript mutex in one application instance stop another instance from selling the same item?

Hint: A plain read can show both callers stock=1. The value may change before either caller acts on it.

Hint: Bound the number of active database operations. An unbounded async loop can exhaust connections even while CPU is idle.

Solution: No. It coordinates only that process. Enforce the stock condition at the shared authoritative database or through a correctly fenced ownership protocol. Test concurrent requests across replicas and verify one reservation wins while retries with the same command identity return its result.

### Interview questions

**How do concurrency and parallelism differ?**

Concurrency is overlapping task progress, often useful while waiting for I/O. Parallelism is simultaneous execution, useful for divisible CPU work. Either can introduce shared-state races, and neither guarantees higher throughput once a downstream resource saturates.

Follow-up: How will you detect and retry a deadlock without repeating an external side effect?

**How would you investigate this failure: Does a JavaScript mutex in one application instance stop another instance from selling the same item?**

No. It coordinates only that process. Enforce the stock condition at the shared authoritative database or through a correctly fenced ownership protocol. Test concurrent requests across replicas and verify one reservation wins while retries with the same command identity return its result.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How do concurrency and parallelism differ?

**Practical:** Does a JavaScript mutex in one application instance stop another instance from selling the same item?

**Advanced:** How will you detect and retry a deadlock without repeating an external side effect?

### Knowledge check

Which statement is the safest starting point for concurrency, parallelism and safe shared state?

1. Adding more servers removes every correctness problem.

2. Bound concurrency for capacity and enforce shared invariants atomically at the authoritative state boundary.

3. Async or parallel code automatically makes shared updates safe.

Answer: 2. Bound concurrency for capacity and enforce shared invariants atomically at the authoritative state boundary.

### Official references

- [PostgreSQL: explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)

## 27. Database performance: plans, indexes and connection budgets

4 · Scale and performance

Optimize the query and its workload before guessing at infrastructure. Inspect plans, row counts, indexes, lock waits and connection usage with representative data.

### Before you start

SELECT, WHERE, JOIN, ORDER BY and basic indexes

### Goals

- Capture a slow operation: Optimize the query and its workload before guessing at infrastructure. Inspect plans, row counts, indexes, lock waits and connection usage with representative data.

- Change one cause: Test a matching index and stable cursor, compare rows scanned versus returned, and retain the change only if measured read gains justify write and storage cost.

- Practise: A query is fast alone but slow during a sale. Does it definitely need another index?

### Everyday picture

Finding one name in an alphabetized contact list is easier than reading every page. But if you need nearly every contact, walking the list can be sensible. An index is helpful when it matches the question; it is not a free speed switch.

### Why this matters

A slow database path raises latency everywhere above it. Replicas, caches and larger servers can hide inefficient work temporarily while adding cost or stale data.

### Engineering model

Start with a slow query and a realistic data distribution. EXPLAIN shows the chosen plan; EXPLAIN ANALYZE executes it and reports observations. Use safe environments and explicit rollback for modifying statements when appropriate, because measurement can have real effects.

Index order should match filters, joins and ordering. A composite index on (tenant_id, created_at, id) can support a tenant’s ordered history. Extra indexes consume space and write work. Low selectivity or broad scans may make a sequential scan reasonable.

Eliminate N+1 access, unnecessary columns and unbounded pages. Watch locks, vacuum/statistics, memory spills and long transactions. Bound connection pools across all replicas and compare p95/p99 under load, not just one fast query on a laptop.

### Worked estimate

A bookings page filters one user and orders by created_at then id, returning 50 records from a ten-million-row table.

If 100 requests each issue 51 queries, that is 5,100 database queries for those requests. A list query plus a bounded joined or batched lookup may reduce calls, but actual speed still depends on plan and data.

Test a matching index and stable cursor, compare rows scanned versus returned, and retain the change only if measured read gains justify write and storage cost.

### Instructional sketch

```text
CREATE INDEX bookings_user_time_idx
ON bookings (user_id, created_at DESC, id DESC);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at, status FROM bookings
WHERE user_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 50;
```

Run on a practice database with representative data. The selected plan and timings vary. Do not assert that every index scan is good or every sequential scan is bad.

### Six-step walkthrough

**1. Capture a slow operation**

Record the query shape, parameters, frequency and user latency. Mask sensitive values before sharing traces.

Check: Workload first

**2. Inspect the plan**

Compare estimated and actual rows where safe. Identify the scan, join, sort or wait that consumes work.

Check: Plan evidence

**3. Change one cause**

Try a query rewrite, bounded page or relevant index. Keep business ordering and correctness unchanged.

Check: One hypothesis

**4. Measure trade-offs**

Compare read latency and buffer work, then check insert/update cost and index storage under the same workload.

Check: Read / write cost

**5. Check contention**

A fast isolated query can still wait for locks or a connection under load. Inspect long transactions and pool saturation.

Check: Concurrent load

**6. Roll out and observe**

Use an appropriate online index/migration procedure for the deployed database. Watch latency, errors and rollback criteria.

Check: Production evidence

### Predict before checking

A query is fast alone but slow during a sale. Does it definitely need another index?

Reference: No. Check connection waits, lock waits, CPU, I/O and transaction duration. It may be queued behind other work. Compare actual plans and contention under a representative load, then choose a targeted fix such as shorter transactions, bounded concurrency or a relevant index.

### Misconception

Every sequential scan is bad and every extra index improves the system.

Correction: Choose indexes and query changes using representative plans and measured workload costs, including write overhead.

### Practical task

Work it out on paper or in your own project

- A query is fast alone but slow during a sale. Does it definitely need another index?

- Write the assumptions and work through this example: If 100 requests each issue 51 queries, that is 5,100 database queries for those requests. A list query plus a bounded joined or batched lookup may reduce calls, but actual speed still depends on plan and data.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Check connection waits, lock waits, CPU, I/O and transaction duration. It may be queued behind other work. Compare actual plans and contention under a representative load, then choose a targeted fix such as shorter transactions, bounded concurrency or a relevant index.

### Common mistakes

- Every sequential scan is bad and every extra index improves the system.

- How would you introduce an index on a large busy table without unacceptable blocking?

### Exercise

A query is fast alone but slow during a sale. Does it definitely need another index?

Hint: Compare estimated and actual rows where safe. Identify the scan, join, sort or wait that consumes work.

Hint: A fast isolated query can still wait for locks or a connection under load. Inspect long transactions and pool saturation.

Solution: No. Check connection waits, lock waits, CPU, I/O and transaction duration. It may be queued behind other work. Compare actual plans and contention under a representative load, then choose a targeted fix such as shorter transactions, bounded concurrency or a relevant index.

### Interview questions

**What do you look for in EXPLAIN ANALYZE?**

Look at row-estimate errors, loops, rows filtered, scans, join choices, sorting and buffer work, then connect them to the query shape. Timings are observations for that run, not universal promises. Remember the command actually executes the query.

Follow-up: How would you introduce an index on a large busy table without unacceptable blocking?

**How would you investigate this failure: A query is fast alone but slow during a sale. Does it definitely need another index?**

No. Check connection waits, lock waits, CPU, I/O and transaction duration. It may be queued behind other work. Compare actual plans and contention under a representative load, then choose a targeted fix such as shorter transactions, bounded concurrency or a relevant index.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What do you look for in EXPLAIN ANALYZE?

**Practical:** A query is fast alone but slow during a sale. Does it definitely need another index?

**Advanced:** How would you introduce an index on a large busy table without unacceptable blocking?

### Knowledge check

Which statement is the safest starting point for database performance: plans, indexes and connection budgets?

1. Choose indexes and query changes using representative plans and measured workload costs, including write overhead.

2. Every sequential scan is bad and every extra index improves the system.

3. Adding more servers removes every correctness problem.

Answer: 1. Choose indexes and query changes using representative plans and measured workload costs, including write overhead.

### Official references

- [PostgreSQL: EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

## 28. CAP and consistency without the slogans

5 · Data and storage

Consistency describes which results an operation may observe. During a network partition, a distributed service cannot promise both linearizable behaviour and a response from every non-failing node for every request.

### Before you start

Replication, network failures and transaction basics

### Goals

- State the invariant: Consistency describes which results an operation may observe. During a network partition, a distributed service cannot promise both linearizable behaviour and a response from every non-failing node for every request.

- Partition the network: Allow a stale public display name if the product accepts it. Route seat claims to an authoritative owner and reject or wait when ownership cannot be verified.

- Practise: Can two isolated regions each confirm the same last seat and resolve the conflict later?

### Everyday picture

Imagine two ticket desks that cannot call each other. Both see one remaining seat. If each desk must sell immediately, they can promise the same seat twice. If one desk refuses until ownership is known, some customers must wait. The lost communication forces a decision about this operation.

### Why this matters

Browsing an event and claiming its final seat need different correctness rules. Labelling a whole company “CP” or “AP” hides the decision that actually matters.

### Engineering model

In the formal CAP setting, consistency means linearizability: operations appear to occur one at a time in an order compatible with real time. Availability means each request to a non-failing node eventually receives a response under the model. These are not the same as uptime dashboards or ACID consistency.

A partition is a communication failure between parts of the system. It is not a third feature that can simply be turned off. On a conflicting operation, decide whether to wait or reject, or return a result that may be stale. State the contract per operation.

Eventual consistency says replicas converge if updates stop and propagation succeeds under the system’s rules. It does not specify a maximum staleness delay. Read-your-writes, monotonic reads and bounded staleness are additional contracts that should be stated and tested.

### Worked estimate

A user changes their display name and claims the final seat. A replica is five seconds behind, then the inter-region link fails.

At 100 updates/second, five seconds of lag can represent roughly 500 unreplicated updates under a steady illustrative workload. It does not mean every read is exactly five seconds stale.

Allow a stale public display name if the product accepts it. Route seat claims to an authoritative owner and reject or wait when ownership cannot be verified.

### Instructional sketch

```text
Operation: read public profile → stale result may be acceptable
Operation: confirm last seat → authoritative transaction required
Partition: no authority reachable → pending / unavailable, never guessed success
```

This is a per-operation policy. The database and failover design must enforce the chosen ownership rule and prevent two independent writers from claiming authority.

### Six-step walkthrough

**1. State the invariant**

Write the exact rule: no two confirmed bookings own the same show seat. Do not begin by assigning a CAP label to every component.

Check: One seat owner

**2. Read from a replica**

A replica may return an older public profile. Decide whether that is allowed for this specific user action.

Check: Staleness contract

**3. Partition the network**

The application cannot verify the authoritative seat state across the failed link. A local copy alone cannot prove the seat is free.

Check: Missing communication

**4. Choose safe behaviour**

Wait, reject or mark pending for the seat claim. Public browsing may continue with an explicitly stale result.

Check: Different operations

**5. Restore and reconcile**

When communication returns, reconcile allowed concurrent data using documented rules. Conflicting seat ownership should have been prevented, not silently merged.

Check: Conflict policy

**6. Test the promise**

Inject lag and link failure. Assert that no acknowledged seat claim violates ownership and that the UI describes pending outcomes honestly.

Check: History-based test

### Predict before checking

Can two isolated regions each confirm the same last seat and resolve the conflict later?

Reference: Not if the promise is that every confirmed booking is valid. A later winner cannot undo the original double promise. Use one fenced authority or a coordination protocol that refuses progress when it cannot establish ownership; allow browsing to degrade separately.

### Misconception

CAP means you can choose any two features forever.

Correction: CAP concerns conflicting consistency and availability promises during partitions; define the required contract for each operation.

### Practical task

Work it out on paper or in your own project

- Can two isolated regions each confirm the same last seat and resolve the conflict later?

- Write the assumptions and work through this example: At 100 updates/second, five seconds of lag can represent roughly 500 unreplicated updates under a steady illustrative workload. It does not mean every read is exactly five seconds stale.

- Compare your result with the worked solution, then change one assumption.

Expected: Not if the promise is that every confirmed booking is valid. A later winner cannot undo the original double promise. Use one fenced authority or a coordination protocol that refuses progress when it cannot establish ownership; allow browsing to degrade separately.

### Common mistakes

- CAP means you can choose any two features forever.

- How would you check that a promoted writer cannot overlap with the old writer?

### Exercise

Can two isolated regions each confirm the same last seat and resolve the conflict later?

Hint: A replica may return an older public profile. Decide whether that is allowed for this specific user action.

Hint: When communication returns, reconcile allowed concurrent data using documented rules. Conflicting seat ownership should have been prevented, not silently merged.

Solution: Not if the promise is that every confirmed booking is valid. A later winner cannot undo the original double promise. Use one fenced authority or a coordination protocol that refuses progress when it cannot establish ownership; allow browsing to degrade separately.

### Interview questions

**How is eventual consistency different from read-your-writes?**

Eventual consistency allows convergence without a stated bound. Read-your-writes promises a client observes its own completed changes. A system can offer session routing or version tokens to meet the latter for a selected path without making every read globally linearizable.

Follow-up: How would you check that a promoted writer cannot overlap with the old writer?

**How would you investigate this failure: Can two isolated regions each confirm the same last seat and resolve the conflict later?**

Not if the promise is that every confirmed booking is valid. A later winner cannot undo the original double promise. Use one fenced authority or a coordination protocol that refuses progress when it cannot establish ownership; allow browsing to degrade separately.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How is eventual consistency different from read-your-writes?

**Practical:** Can two isolated regions each confirm the same last seat and resolve the conflict later?

**Advanced:** How would you check that a promoted writer cannot overlap with the old writer?

### Knowledge check

Which statement is the safest starting point for cap and consistency without the slogans?

1. CAP concerns conflicting consistency and availability promises during partitions; define the required contract for each operation.

2. CAP means you can choose any two features forever.

3. Adding more servers removes every correctness problem.

Answer: 1. CAP concerns conflicting consistency and availability promises during partitions; define the required contract for each operation.

### Official references

- [PostgreSQL: isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

- [MIT: distributed systems course](https://pdos.csail.mit.edu/6.824/)

## 29. SQL, NoSQL and choosing a data model

5 · Data and storage

Choose storage around access patterns, correctness and operations. SQL databases, document stores, key-value stores and search engines solve overlapping but different problems.

### Before you start

Tables, keys and a basic SELECT query

### Goals

- List the queries: Choose storage around access patterns, correctness and operations. SQL databases, document stores, key-value stores and search engines solve overlapping but different problems.

- Choose the first store: Commit business changes and an outbox record together. Replay into the search index, monitor lag and re-check live booking rules before confirming a purchase.

- Practise: The database update succeeds but the search-index update fails. How do you avoid losing the change?

### Everyday picture

A filing cabinet, a phone book and a library index all store information, but each helps answer a different kind of question. Buying every kind of cabinet creates more copies to keep synchronized. Data stores also need a clear original record and a purpose for each copy.

### Why this matters

Bookings need atomic ownership checks. Search needs flexible text lookup. Large video bytes need economical object storage. Forcing all three into one shape can be awkward; adding three stores before they are needed is also costly.

### Engineering model

Relational databases support structured relations, joins, constraints and transactions. Start by modelling identities and invariants, then design indexes for the queries. SQL does not mean a system cannot scale horizontally; scale depends on architecture and workload.

NoSQL includes distinct models such as key-value, document, wide-column and graph. Products differ in transactions, indexing, consistency and query limits. Do not assume every NoSQL store is eventually consistent or every document store is schema-free in practice.

Polyglot persistence uses multiple store types deliberately. Keep one authoritative owner for each fact and derive caches or search indexes from it. Handle delayed updates, deletions, replay and reconciliation. A dual write to two stores is not one atomic commit.

### Worked estimate

An event catalogue has bookings in PostgreSQL and a derived full-text index. An event is cancelled while the search consumer is briefly offline.

If the catalogue emits 50 changes/second and the consumer is down for 60 seconds, roughly 3,000 changes accumulate. The search copy must catch up or be rebuilt; searching faster does not make it authoritative.

Commit business changes and an outbox record together. Replay into the search index, monitor lag and re-check live booking rules before confirming a purchase.

### Instructional sketch

```text
Authoritative: bookings, seat ownership, event status → relational DB
Derived: text search index ← committed change events
Blob bytes: object store
Never confirm a booking using the search index alone.
```

This split is a teaching design, not a required technology shopping list. A small product can start with relational full-text search and add a separate engine only when justified.

### Six-step walkthrough

**1. List the queries**

Write exact queries such as find an event by ID, search by words, and atomically claim a seat. Different query shapes expose different needs.

Check: Access patterns

**2. Name the authority**

The booking database owns seat state. A derived search document may help discovery but cannot override that state.

Check: Source of truth

**3. Choose the first store**

Use a store whose transactions, indexes and operating model fit the invariant. Check product-specific guarantees rather than category slogans.

Check: Guarantees first

**4. Derive a read model**

A committed event updates a search or cache view. Track version and deletion events so replay does not resurrect removed records.

Check: Async projection

**5. Repair drift**

Measure projection lag and compare samples against the authority. Build a replay or rebuild process before the first incident.

Check: Reconciliation

**6. Add stores selectively**

A new store earns its place by solving a measured query, cost or scale problem. Document its failure and restoration responsibilities.

Check: Operational cost

### Predict before checking

The database update succeeds but the search-index update fails. How do you avoid losing the change?

Reference: Write the domain change and an outbox event in one database transaction. A retrying consumer applies versioned updates to the derived index and records progress. Duplicate events must be safe. Monitor lag and support rebuilding from authoritative data rather than relying on an unprotected dual write.

### Misconception

NoSQL automatically scales and SQL does not.

Correction: Evaluate the specific product and workload: transactions, query patterns, partitioning, indexing and operational limits determine fit.

### Practical task

Work it out on paper or in your own project

- The database update succeeds but the search-index update fails. How do you avoid losing the change?

- Write the assumptions and work through this example: If the catalogue emits 50 changes/second and the consumer is down for 60 seconds, roughly 3,000 changes accumulate. The search copy must catch up or be rebuilt; searching faster does not make it authoritative.

- Compare your result with the worked solution, then change one assumption.

Expected: Write the domain change and an outbox event in one database transaction. A retrying consumer applies versioned updates to the derived index and records progress. Duplicate events must be safe. Monitor lag and support rebuilding from authoritative data rather than relying on an unprotected dual write.

### Common mistakes

- NoSQL automatically scales and SQL does not.

- How would you propagate deletion requests into caches, indexes, analytics and backups under a defined retention policy?

### Exercise

The database update succeeds but the search-index update fails. How do you avoid losing the change?

Hint: The booking database owns seat state. A derived search document may help discovery but cannot override that state.

Hint: Measure projection lag and compare samples against the authority. Build a replay or rebuild process before the first incident.

Solution: Write the domain change and an outbox event in one database transaction. A retrying consumer applies versioned updates to the derived index and records progress. Duplicate events must be safe. Monitor lag and support rebuilding from authoritative data rather than relying on an unprotected dual write.

### Interview questions

**When should a system use more than one database type?**

When materially different access patterns justify the synchronization and operating cost. State which fact each store owns and how derived copies recover from missed, duplicate or reordered updates.

Follow-up: How would you propagate deletion requests into caches, indexes, analytics and backups under a defined retention policy?

**How would you investigate this failure: The database update succeeds but the search-index update fails. How do you avoid losing the change?**

Write the domain change and an outbox event in one database transaction. A retrying consumer applies versioned updates to the derived index and records progress. Duplicate events must be safe. Monitor lag and support rebuilding from authoritative data rather than relying on an unprotected dual write.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** When should a system use more than one database type?

**Practical:** The database update succeeds but the search-index update fails. How do you avoid losing the change?

**Advanced:** How would you propagate deletion requests into caches, indexes, analytics and backups under a defined retention policy?

### Knowledge check

Which statement is the safest starting point for sql, nosql and choosing a data model?

1. NoSQL automatically scales and SQL does not.

2. Adding more servers removes every correctness problem.

3. Evaluate the specific product and workload: transactions, query patterns, partitioning, indexing and operational limits determine fit.

Answer: 3. Evaluate the specific product and workload: transactions, query patterns, partitioning, indexing and operational limits determine fit.

### Official references

- [PostgreSQL: constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

- [Elasticsearch: full text](https://www.elastic.co/docs/solutions/search/full-text)

## 30. Database replication

5 · Data and storage

Replication keeps copies of database data. It can improve resilience or serve reads, but asynchronous copies may lag. A replica is not the same as an independent backup.

### Before you start

Write acknowledgment, primary and read replica

### Goals

- Explain replication lag

- route read-after-write

- distinguish replica and backup

### Everyday picture

Two students copy notes from one teacher. If copying takes time, one notebook may lack the last sentence. If the teacher accidentally deletes an important page and the students copy that deletion, every notebook can lose it. You still need a recoverable older copy.

### Why this matters

SeatSpot may serve public catalog reads from replicas while routing authoritative reservations to the write owner. A user reading immediately after a write must not be surprised by a stale confirmation state.

### Engineering model

In primary/replica arrangements, writes are accepted by the primary and changes are shipped to replicas. Asynchronous acknowledgment can be faster but may leave an acknowledged write unavailable after a primary loss before replication.

Synchronous replication can wait for specified remote durability/visibility guarantees, adding latency or reducing write availability when required replicas cannot reply. Inspect the database-specific guarantee rather than using the word synchronous loosely.

Failover needs promotion rules, client reconnection and fencing of the old writer. Two independent primaries can diverge. Monitor replication lag and use a read-your-writes strategy, such as routing a user to the primary temporarily, when necessary.

### Worked estimate

The primary confirms a booking at 12:00:00. A read replica applies it at 12:00:02.

A read at 12:00:01 may see the earlier state. Two seconds here is fictional teaching lag, not a product guarantee.

Read the confirmation from an authoritative path or implement a documented consistency mechanism. Do not tell the user their purchase disappeared simply because a replica is behind.

### Instructional sketch

```text
-- Inspect your configured PostgreSQL replica in a safe environment:
SELECT pg_is_in_recovery();
-- Primary-side monitoring depends on permissions/configuration:
SELECT application_name, state, sync_state
FROM pg_stat_replication;
```

Read-only diagnostic examples, not a complete replication setup. Permissions, monitoring access and column details depend on the actual database version/service.

### Six-step walkthrough

**1. Write at the owner**

A booking write reaches the current primary. Its acknowledgment policy determines what the application can assume about durability and replication at that moment.

Check: Define acknowledgment semantics

**2. Ship changes**

Changes travel to replicas. With asynchronous replication, the primary can reply before all copies have applied the latest write.

Check: Copies can be behind

**3. Read a lagging copy**

A confirmation read reaches Replica A before the booking arrives there. The user may see an older state even though the primary accepted the write.

Check: Read-after-write surprise

**4. Choose a consistent path**

Use the primary or an explicitly supported consistency mechanism for confirmation. Public catalog reads can have a different staleness allowance.

Check: Consistency per operation

**5. Coordinate failover**

If the primary fails, promotion needs a clear election or orchestration process and fencing. Avoid letting an isolated old writer accept conflicting new changes.

Check: One authoritative writer

**6. Keep recovery separate**

Replication also copies many mistakes. Maintain tested backups and recovery points independently rather than counting live copies as protection against every kind of data loss.

Check: Replica is not backup

### Predict before checking

The primary confirms at 12:00:00; the replica applies at 12:00:02. What can a read at 12:00:01 show?

Reference: The earlier state, even though the primary accepted the write. Read-your-writes requires a suitable authoritative or documented consistency path.

### Misconception

Replication protects against every accidental deletion.

Correction: A replica can copy the same deletion or corruption. Keep restore-tested recovery points separately.

### Practical task

Draw the write/read timeline

- Mark primary acknowledgment at second zero.

- Mark replica application at second two.

- Place a confirmation read at second one and choose a safer read path.

Expected: Lag is different from a failed purchase; a replica is not an independent historical backup.

### Common mistakes

- Using replication instead of backups.

- Promoting a new writer without fencing the old one.

- Ignoring read-after-write behavior.

### Exercise

Why can a replica show an order as missing just after checkout?

Hint: Follow when the write was acknowledged and applied.

Hint: Not every read path has the same consistency.

Solution: Asynchronous replication may not have applied the write yet. Route that confirmation to an appropriate authoritative path or use a supported read-your-writes mechanism. Distinguish lag from a real failed write.

### Interview questions

**Synchronous or asynchronous replication?**

Choose from durability, latency and availability requirements. State exactly what an acknowledgment means and what can be lost during failover.

Follow-up: What happens if the required synchronous replica is unreachable?

**Why retain backups?**

Replication can copy accidental deletes or corruption. Backups and point-in-time recovery address different recovery needs and must be restore-tested.

Follow-up: How do you validate a restored backup?

### Practice depth

**Foundation:** Explain copying changes and temporary lag.

**Practical:** Compare acknowledgment, read consistency and failover fencing.

**Advanced:** Defend recent-write loss windows, promotion safety and measured recovery procedures.

### Knowledge check

Which statement is safest?

1. Every replica is immediately current

2. A replica may lag and is not a backup replacement

3. Failover needs no coordination

Answer: 2. Consistency and recovery guarantees depend on replication and failover configuration.

### Prerecorded video transcript

**Build an intuition**

Let us understand database replication. Two students copy notes from one teacher. If copying takes time, one notebook may lack the last sentence. If the teacher accidentally deletes an important page and the students copy that deletion, every notebook can lose it. You still need a recoverable older copy. Replication keeps copies of database data. It can improve resilience or serve reads, but asynchronous copies may lag. A replica is not the same as an independent backup.

**Follow the normal path**

Follow the normal path. A booking write reaches the current primary. Its acknowledgment policy determines what the application can assume about durability and replication at that moment. Changes travel to replicas. With asynchronous replication, the primary can reply before all copies have applied the latest write. SeatSpot may serve public catalog reads from replicas while routing authoritative reservations to the write owner. A user reading immediately after a write must not be surprised by a stale confirmation state.

**Predict a failure**

Now change one condition. A confirmation read reaches Replica A before the booking arrives there. The user may see an older state even though the primary accepted the write. A common misunderstanding is this: Replication protects against every accidental deletion. A replica can copy the same deletion or corruption. Keep restore-tested recovery points separately. Think about this. The primary confirms at 12:00:00; the replica applies at 12:00:02. What can a read at 12:00:01 show? Pause the video and make your prediction. The earlier state, even though the primary accepted the write. Read-your-writes requires a suitable authoritative or documented consistency path.

**Work through an example**

Let us reason with a concrete example. The primary confirms a booking at 12:00:00. A read replica applies it at 12:00:02. A read at 12:00:01 may see the earlier state. Two seconds here is fictional teaching lag, not a product guarantee. Read the confirmation from an authoritative path or implement a documented consistency mechanism. Do not tell the user their purchase disappeared simply because a replica is behind. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Use the primary or an explicitly supported consistency mechanism for confirmation. Public catalog reads can have a different staleness allowance. If the primary fails, promotion needs a clear election or orchestration process and fencing. Avoid letting an isolated old writer accept conflicting new changes. When you try the practice task, look for this result. Lag is different from a failed purchase; a replica is not an independent historical backup.

**Explain it back**

Check your understanding. Replication also copies many mistakes. Maintain tested backups and recovery points independently rather than counting live copies as protection against every kind of data loss. Here is a challenge. Why can a replica show an order as missing just after checkout? Pause before the answer. Asynchronous replication may not have applied the write yet. Route that confirmation to an appropriate authoritative path or use a supported read-your-writes mechanism. Distinguish lag from a real failed write. For an interview, compare acknowledgment, read consistency and failover fencing. Say what you would measure, not only which tool you would buy.

### Official references

- [PostgreSQL standby/replication](https://www.postgresql.org/docs/current/warm-standby.html)

## 31. Database sharding

5 · Data and storage

Sharding divides records across separate database shards, often using a key. Each record needs a known home. It can spread storage and write load, but cross-shard operations and moving data become harder.

### Before you start

Record key, query pattern and database owner

### Goals

- Choose a shard key from access

- explain hot tenants

- plan data movement

### Everyday picture

A library splits books across buildings by a catalog rule. The catalog must tell you which building owns a book. A rule that sends every popular book to the same building still creates a queue. Finding books across all buildings is more work than visiting one shelf.

### Why this matters

SeatSpot may eventually outgrow one database write/storage boundary. Sharding could place different tenants or events on different shards, but one extremely popular event can still create a hot shard.

### Engineering model

Choose the shard key from access patterns, distribution, locality and growth. Hashing spreads keys but does not guarantee evenly distributed workload. Range sharding helps ordered access but may concentrate newest or popular data.

Keep a routing map/version and plan online rebalancing, ownership transfer and rollback. A simple modulo change remaps many keys; consistent hashing reduces some movement but does not eliminate migration and hot-key problems.

Cross-shard joins, transactions, uniqueness and global ordering need explicit support or application redesign. Try indexing, query fixes, vertical growth or read distribution first when they meet the actual requirement more simply.

### Worked estimate

Ten tenants each produce similar load except one tenant generates half the total.

Hashing tenant IDs across four shards can still put half the traffic on the hot tenant shard. Even key counts do not mean even traffic.

Consider splitting that tenant workload using a suitable finer key, isolation or an alternative ownership model. Test query patterns and transaction boundaries before committing.

### Instructional sketch

```text
// Teaching routing example with a fixed shard count only:
const shardFor = (tenantHash: number) => tenantHash % 4;
// Real systems need a durable routing/migration design.
```

Do not increase 4 to 5 in a live system and assume existing rows move automatically. Routing and stored ownership must change through a controlled migration.

### Six-step walkthrough

**1. Identify the record home**

A request carries a tenant or entity key. The routing rule maps that key to an authoritative shard before data is read or written.

Check: One key, known owner

**2. Distribute independent records**

Different record groups live on different database shards. This can spread storage and write work when the groups are actually independent enough.

Check: Separate data owners

**3. Find a hot key**

One popular event can overload its shard even when every shard has the same row count. Workload distribution matters more than counting keys.

Check: Skew remains possible

**4. Examine a global query**

A query across all events may contact every shard and merge results. Cross-shard joins, transactions and uniqueness require deliberate support or redesign.

Check: Scatter-gather has a cost

**5. Move ownership safely**

Rebalancing needs copying, verification, a write/cutover policy and an updated routing map. Changing a modulo number does not move existing records.

Check: Migration is part of design

**6. Choose the simplest fit**

Shard only when requirements and measurements justify the coordination cost. A suitable index or larger database may solve the current problem with much less complexity.

Check: Prove the need to shard

### Predict before checking

Four shards have similar row counts, but one tenant sends half the traffic. Is the workload balanced?

Reference: Not necessarily. Even row distribution is different from even traffic. A hot tenant may still dominate one shard.

### Misconception

Hashing guarantees equal load.

Correction: It distributes keys; uneven popularity and request cost can still make a hot shard.

### Practical task

Map tenants to owners

- Draw four shards and route several tenant IDs.

- Give one tenant half the requests.

- Explain how a new shard changes routing and migration ownership.

Expected: A routing function alone does not migrate records, rebalance a hot tenant or preserve cross-shard transactions.

### Common mistakes

- Confusing many logical table partitions with separate physical shards.

- Ignoring cross-shard transactions and global uniqueness.

- Treating hash distribution as a guarantee against hot keys.

### Exercise

One event causes 70% of booking writes and eventId is the shard key. Does adding shards fix it?

Hint: The hot event stays one key.

Hint: More shards help only if its work can be partitioned safely.

Solution: Not automatically. That event remains on one shard. Revisit seat ownership/partitioning and concurrency rules, or provide dedicated capacity, without weakening atomic reservation correctness.

### Interview questions

**How do you choose a shard key?**

Use dominant reads/writes, locality, growth and skew; test hot entities and cross-shard operations. Explain migration and ownership, not just a hash function.

Follow-up: How would a single large tenant change your choice?

**What makes resharding difficult?**

Routing and data location must stay consistent during copy and cutover. Handle writes, retries, verification and rollback while preventing conflicting ownership.

Follow-up: Can both old and new shards accept writes during migration?

### Practice depth

**Foundation:** Explain why a record needs one known shard.

**Practical:** Choose a key and discuss joins, transactions and hot tenants.

**Advanced:** Defend ownership transfer, routing versions, rebalancing and simpler alternatives.

### Knowledge check

A shard key with evenly many rows guarantees:

1. Even request load

2. Neither even load nor safe cross-shard transactions

3. No need for routing

Answer: 2. Data volume, request frequency and coordination are distinct concerns.

### Prerecorded video transcript

**Build an intuition**

Let us understand database sharding. A library splits books across buildings by a catalog rule. The catalog must tell you which building owns a book. A rule that sends every popular book to the same building still creates a queue. Finding books across all buildings is more work than visiting one shelf. Sharding divides records across separate database shards, often using a key. Each record needs a known home. It can spread storage and write load, but cross-shard operations and moving data become harder.

**Follow the normal path**

Follow the normal path. A request carries a tenant or entity key. The routing rule maps that key to an authoritative shard before data is read or written. Different record groups live on different database shards. This can spread storage and write work when the groups are actually independent enough. SeatSpot may eventually outgrow one database write/storage boundary. Sharding could place different tenants or events on different shards, but one extremely popular event can still create a hot shard.

**Predict a failure**

Now change one condition. One popular event can overload its shard even when every shard has the same row count. Workload distribution matters more than counting keys. A common misunderstanding is this: Hashing guarantees equal load. It distributes keys; uneven popularity and request cost can still make a hot shard. Think about this. Four shards have similar row counts, but one tenant sends half the traffic. Is the workload balanced? Pause the video and make your prediction. Not necessarily. Even row distribution is different from even traffic. A hot tenant may still dominate one shard.

**Work through an example**

Let us reason with a concrete example. Ten tenants each produce similar load except one tenant generates half the total. Hashing tenant IDs across four shards can still put half the traffic on the hot tenant shard. Even key counts do not mean even traffic. Consider splitting that tenant workload using a suitable finer key, isolation or an alternative ownership model. Test query patterns and transaction boundaries before committing. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A query across all events may contact every shard and merge results. Cross-shard joins, transactions and uniqueness require deliberate support or redesign. Rebalancing needs copying, verification, a write/cutover policy and an updated routing map. Changing a modulo number does not move existing records. When you try the practice task, look for this result. A routing function alone does not migrate records, rebalance a hot tenant or preserve cross-shard transactions.

**Explain it back**

Check your understanding. Shard only when requirements and measurements justify the coordination cost. A suitable index or larger database may solve the current problem with much less complexity. Here is a challenge. One event causes 70% of booking writes and eventId is the shard key. Does adding shards fix it? Pause before the answer. Not automatically. That event remains on one shard. Revisit seat ownership/partitioning and concurrency rules, or provide dedicated capacity, without weakening atomic reservation correctness. For an interview, choose a key and discuss joins, transactions and hot tenants. Say what you would measure, not only which tool you would buy.

### Official references

- [Sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

## 32. Data partitioning

5 · Data and storage

Partitioning splits a dataset into manageable parts using rules such as date ranges or key hashes. Table partitions can remain inside one database; partitioning does not automatically mean physical sharding across servers.

### Before you start

Table, predicate and query plan

### Goals

- Explain pruning

- separate partitions and shards

- plan retention

### Everyday picture

You organize school papers into folders by month. Finding November work becomes easier if you open only the November folder. Putting every folder on the same desk does not create more desks. Likewise, smaller table parts can improve maintenance or pruning without adding another database machine.

### Why this matters

SeatSpot stores an increasing audit/history table. Date partitions can make retention and time-bounded queries easier while keeping current reservation transactions on an appropriate authoritative path.

### Engineering model

Match the partition key to queries and lifecycle operations. Partition pruning avoids irrelevant parts when predicates and the database plan permit it. A query with no usable partition condition may still scan many partitions.

Range, list and hash partitions have different properties. Plan creation of future partitions, default/error behavior for unmatched rows, indexes and retention. Too many tiny partitions can add planning and management overhead.

Check uniqueness and foreign-key capabilities in the specific database. Partitioning may constrain global uniqueness or maintenance operations. It does not remove the need for indexing or automatically solve write contention on one hot record.

### Worked estimate

History contains one million rows per month over two years. A query requests one month.

With useful pruning it may inspect a relevant partition rather than all 24 million rows, but actual I/O depends on predicates, indexes and plans.

Use EXPLAIN in a test environment. Confirm pruning and retention behavior instead of assuming a partitioned table is always faster.

### Instructional sketch

```text
CREATE TABLE booking_history (
  id bigint NOT NULL, created_at date NOT NULL
) PARTITION BY RANGE (created_at);
CREATE TABLE booking_history_2026_11
PARTITION OF booking_history
FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
```

PostgreSQL teaching example. The lower bound is inclusive and upper bound exclusive. Insertions outside defined partitions need another matching/default partition; indexes and constraints are not complete here.

### Six-step walkthrough

**1. Define a partition rule**

History rows are grouped by date. This organization can exist inside one database and should not be confused with distributing ownership across independent shards.

Check: Partition key: date

**2. Create ranges**

Each month has a defined range with explicit boundaries. Future data needs a matching partition or a deliberately configured default behavior.

Check: Plan the next partition

**3. Ask for November**

A date-bounded query reaches the planner. The engine can eliminate irrelevant ranges if its rules and the query expression permit partition pruning.

Check: Inspect the plan

**4. Read the useful part**

The November partition supplies the requested history. An appropriate index and query plan can still be necessary inside that partition.

Check: Pruning plus indexing

**5. Maintain the lifecycle**

Retention can operate on old partitions, but removal is a data-policy decision. Verify dependencies, recovery requirements and correct boundaries before destructive maintenance.

Check: Retention is deliberate

**6. Know the boundary**

A query without the partition key may still inspect many parts. More partitions do not automatically add machines, guarantee speed or fix one hot-row lock.

Check: Partitioning is not magic

### Predict before checking

A monthly partitioned table is queried without a date predicate. Must it read only one month?

Reference: No. Without a usable condition the database may inspect many partitions. Check the query plan instead of assuming pruning.

### Misconception

Table partitioning automatically scales across machines.

Correction: Partitions can remain inside the same database on the same machine.

### Practical task

Work a monthly history query

- Draw 24 monthly partitions with one million rows each.

- Write a predicate for one month and identify removable partitions.

- Remove the predicate and compare the possible work.

Expected: Partitioning can aid pruning and lifecycle management without adding another database server.

### Common mistakes

- Calling all partitioning sharding.

- Missing future partition creation.

- Ignoring query plans and global constraint behavior.

### Exercise

A table is partitioned by date, but a query filters only customer email. Must it be fast?

Hint: Ask whether the date partitions can be pruned.

Hint: A suitable index can still matter.

Solution: No. The engine may inspect many partitions without a useful date restriction. Examine the actual plan and indexing/access pattern rather than assuming partitioning alone helps.

### Interview questions

**Partitioning versus sharding?**

Partitioning is splitting data by a rule. Sharding usually distributes those groups across separate data owners/servers. State the physical topology and transaction boundary.

Follow-up: Can a partitioned table still be one failure domain?

**How would you expire old history?**

Use a retention policy, verify dependencies/backup requirements, then perform the database-supported partition lifecycle operation safely. Dropping data is not a reversible performance trick.

Follow-up: What must happen before removing the oldest partition?

### Practice depth

**Foundation:** Explain folders within a table.

**Practical:** Discuss partition keys, pruning, indexes and retention.

**Advanced:** Defend uniqueness constraints, planning overhead and partition lifecycle automation.

### Knowledge check

Date partitioning helps most when:

1. Queries can eliminate irrelevant date partitions

2. Every query ignores dates

3. All rows share one locked counter

Answer: 1. Useful pruning depends on predicates and the chosen partition design.

### Prerecorded video transcript

**Build an intuition**

Let us understand data partitioning. You organize school papers into folders by month. Finding November work becomes easier if you open only the November folder. Putting every folder on the same desk does not create more desks. Likewise, smaller table parts can improve maintenance or pruning without adding another database machine. Partitioning splits a dataset into manageable parts using rules such as date ranges or key hashes. Table partitions can remain inside one database; partitioning does not automatically mean physical sharding across servers.

**Follow the normal path**

Follow the normal path. History rows are grouped by date. This organization can exist inside one database and should not be confused with distributing ownership across independent shards. Each month has a defined range with explicit boundaries. Future data needs a matching partition or a deliberately configured default behavior. SeatSpot stores an increasing audit/history table. Date partitions can make retention and time-bounded queries easier while keeping current reservation transactions on an appropriate authoritative path.

**Predict a failure**

Now change one condition. A date-bounded query reaches the planner. The engine can eliminate irrelevant ranges if its rules and the query expression permit partition pruning. A common misunderstanding is this: Table partitioning automatically scales across machines. Partitions can remain inside the same database on the same machine. Think about this. A monthly partitioned table is queried without a date predicate. Must it read only one month? Pause the video and make your prediction. No. Without a usable condition the database may inspect many partitions. Check the query plan instead of assuming pruning.

**Work through an example**

Let us reason with a concrete example. History contains one million rows per month over two years. A query requests one month. With useful pruning it may inspect a relevant partition rather than all 24 million rows, but actual I/O depends on predicates, indexes and plans. Use EXPLAIN in a test environment. Confirm pruning and retention behavior instead of assuming a partitioned table is always faster. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. The November partition supplies the requested history. An appropriate index and query plan can still be necessary inside that partition. Retention can operate on old partitions, but removal is a data-policy decision. Verify dependencies, recovery requirements and correct boundaries before destructive maintenance. When you try the practice task, look for this result. Partitioning can aid pruning and lifecycle management without adding another database server.

**Explain it back**

Check your understanding. A query without the partition key may still inspect many parts. More partitions do not automatically add machines, guarantee speed or fix one hot-row lock. Here is a challenge. A table is partitioned by date, but a query filters only customer email. Must it be fast? Pause before the answer. No. The engine may inspect many partitions without a useful date restriction. Examine the actual plan and indexing/access pattern rather than assuming partitioning alone helps. For an interview, discuss partition keys, pruning, indexes and retention. Say what you would measure, not only which tool you would buy.

### Official references

- [PostgreSQL table partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html)

- [Sharding distinctions](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

## 33. Object storage, signed uploads and lifecycle

5 · Data and storage

Object storage holds bytes under keys, usually with metadata and version options. Keep large immutable files separate from the small transactional records that describe them.

### Before you start

HTTP, authorization and metadata records

### Goals

- Authorize an upload: Object storage holds bytes under keys, usually with metadata and version options. Keep large immutable files separate from the small transactional records that describe them.

- Retry a failed part: Issue scoped upload permission, keep the metadata record pending, verify completion and validation, then atomically mark the version ready for readers.

- Practise: The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?

### Everyday picture

A warehouse stores labelled boxes while an inventory database records owners and locations. A box being placed on a shelf does not mean it has been inspected or approved for sale. Likewise, an uploaded object may still need validation before the app calls it ready.

### Why this matters

Proxying every large file through an app server wastes application bandwidth and memory. Direct uploads can help, but access, checksums, incomplete uploads and publication state still need design.

### Engineering model

An object key identifies bytes in a bucket or namespace; it is not necessarily a filesystem path with rename or POSIX locking. Use immutable versioned keys for published assets. Check the selected provider’s consistency and overwrite semantics instead of assuming all object stores behave the same.

An authorized client can receive a short-lived, narrowly scoped signed upload URL. Validate owner, size, content and checksum before publication. Treat the signed URL as a temporary credential; avoid logging it or granting broad bucket access.

Multipart uploads let large files be divided and retried by part. Track upload identity and completion, verify integrity, and clean up abandoned parts. Lifecycle and retention rules control cost, but deletion and legal hold policy must be explicit.

### Worked estimate

A client uploads a 500 MB video using 10 MB parts. One part fails after the other parts succeeded.

500 MB ÷ 10 MB = 50 parts. Retrying one 10 MB part transfers much less than restarting 500 MB. Total throughput still depends on network, parallelism and provider limits.

Issue scoped upload permission, keep the metadata record pending, verify completion and validation, then atomically mark the version ready for readers.

### Instructional sketch

```text
POST /uploads → upload_id + scoped part URLs
Client uploads numbered parts + checksums
POST /uploads/{id}/complete → verify object and ownership
State: initiated → uploaded → validated → ready
Cleanup: abort abandoned uploads after the documented window
```

The state machine belongs to the application. Do not make an object public merely because a client says all parts finished.

### Six-step walkthrough

**1. Authorize an upload**

Check the caller’s quota and destination ownership. Create an upload record before granting narrowly scoped write permission.

Check: Pending metadata

**2. Upload parts directly**

The client sends bytes to object storage. Separate the large data path from the small application control path.

Check: 50 parts assumed

**3. Retry a failed part**

Use the same upload identity and part contract. Verify checksums rather than treating a completed network call as proof of correct bytes.

Check: Bounded retry

**4. Validate completion**

Confirm the assembled object, content policy and owner before publishing a ready metadata version. Unknown completion remains pending.

Check: Validation gate

**5. Serve safely**

Readers request an authorized immutable version through a signed read or controlled CDN policy. Private object keys are not authorization by themselves.

Check: Read boundary

**6. Clean up leftovers**

Remove abandoned multipart data and expired versions according to policy. Monitor pending age and storage growth to catch leaks.

Check: Lifecycle + cost

### Predict before checking

The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?

Reference: No. Keep the upload pending until completion is reconciled and a ready metadata record is committed. A background reconciler can verify the object and finish or clean it up. Publishing based solely on a client callback can expose unvalidated or unowned bytes.

### Misconception

An object appearing in storage proves the complete user upload workflow succeeded.

Correction: Separate byte transfer, integrity validation, authorization and application publication into explicit states.

### Practical task

Work it out on paper or in your own project

- The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?

- Write the assumptions and work through this example: 500 MB ÷ 10 MB = 50 parts. Retrying one 10 MB part transfers much less than restarting 500 MB. Total throughput still depends on network, parallelism and provider limits.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Keep the upload pending until completion is reconciled and a ready metadata record is committed. A background reconciler can verify the object and finish or clean it up. Publishing based solely on a client callback can expose unvalidated or unowned bytes.

### Common mistakes

- An object appearing in storage proves the complete user upload workflow succeeded.

- What happens to a still-valid signed URL after a user loses file access?

### Exercise

The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?

Hint: The client sends bytes to object storage. Separate the large data path from the small application control path.

Hint: Readers request an authorized immutable version through a signed read or controlled CDN policy. Private object keys are not authorization by themselves.

Solution: No. Keep the upload pending until completion is reconciled and a ready metadata record is committed. A background reconciler can verify the object and finish or clean it up. Publishing based solely on a client callback can expose unvalidated or unowned bytes.

### Interview questions

**Why use signed URLs instead of proxying all bytes through the app?**

They let the storage service handle bulk transfer while the application controls permission and metadata. Explain expiry, scope, integrity, quota, publication and revocation limits; a signed URL is a credential, not a public convenience link.

Follow-up: What happens to a still-valid signed URL after a user loses file access?

**How would you investigate this failure: The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?**

No. Keep the upload pending until completion is reconciled and a ready metadata record is committed. A background reconciler can verify the object and finish or clean it up. Publishing based solely on a client callback can expose unvalidated or unowned bytes.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why use signed URLs instead of proxying all bytes through the app?

**Practical:** The object upload finishes but the metadata update fails. Should it appear immediately in the user’s file list?

**Advanced:** What happens to a still-valid signed URL after a user loses file access?

### Knowledge check

Which statement is the safest starting point for object storage, signed uploads and lifecycle?

1. Adding more servers removes every correctness problem.

2. Separate byte transfer, integrity validation, authorization and application publication into explicit states.

3. An object appearing in storage proves the complete user upload workflow succeeded.

Answer: 2. Separate byte transfer, integrity validation, authorization and application publication into explicit states.

### Official references

- [Amazon S3: multipart uploads](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)

## 34. File systems and distributed storage

5 · Data and storage

A file system exposes operations on named files and directories. A distributed file system spreads metadata and data across machines, so failures and coordination become part of file behaviour.

### Before you start

Object storage, replication and throughput estimates

### Goals

- Resolve a file name: A file system exposes operations on named files and directories. A distributed file system spreads metadata and data across machines, so failures and coordination become part of file behaviour.

- Verify integrity: Budget repair bandwidth and metadata availability. During a failure, avoid letting rebuild traffic starve normal reads and writes.

- Practise: Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?

### Everyday picture

A large library may keep its catalogue at a desk and actual books on several floors. Losing a shelf is different from losing the only catalogue. Copying books helps only when the catalogue can still find valid copies and permissions remain correct.

### Why this matters

Applications that expect mounted paths, shared writes or rename semantics need a different contract from applications that only fetch immutable objects by key.

### Engineering model

Separate metadata such as path, permissions and block locations from data blocks. A metadata service can become a bottleneck or availability dependency. Cache metadata carefully and define what happens when it is stale.

Replication adds copies; erasure coding encodes recoverable fragments with different storage, network and repair costs. Neither removes the need for integrity checks, failure-domain placement, backups or tested recovery.

Different systems offer different read/write, append, rename and locking semantics. Do not assume a cloud object API implements a local POSIX filesystem. Choose the contract the application requires, then evaluate repair traffic, small-file overhead and hot metadata paths.

### Worked estimate

A data platform stores 10 TB of logical files. It uses three replicas placed across independent failure domains for this exercise.

10 TB × 3 = 30 TB raw replicated bytes before metadata, free space and repair headroom. Rebuilding a missing 1 TB at a sustained 100 MB/second takes about 10,000 seconds, or 2.8 hours, ignoring contention.

Budget repair bandwidth and metadata availability. During a failure, avoid letting rebuild traffic starve normal reads and writes.

### Instructional sketch

```text
Path lookup → metadata owner → valid block locations
Client reads data blocks → verifies checksums
Lost block → choose healthy copy → schedule bounded repair
Track: under-replicated bytes, metadata latency, repair queue age
```

This is a conceptual design. A real filesystem’s consistency and recovery protocol must be checked in its own documentation.

### Six-step walkthrough

**1. Resolve a file name**

The client asks for the file’s metadata and block map. Permissions are checked before returning usable locations.

Check: Metadata path

**2. Read data blocks**

The client reads bytes from a selected healthy storage node. Block size and placement affect throughput and repair cost.

Check: Data path

**3. Verify integrity**

Checksums detect corrupted data. A second valid copy can repair bytes only when the system can identify a good source.

Check: Integrity check

**4. Lose a storage node**

The system marks affected blocks under-replicated and serves valid copies where possible. It must distinguish temporary loss from permanent failure.

Check: Degraded redundancy

**5. Repair with a budget**

Rebuild missing copies while limiting network and disk load. Preserve enough headroom for user traffic and additional failures.

Check: Repair bandwidth

**6. Validate metadata recovery**

A restored block is not useful if names, versions or permissions are lost. Test metadata and data recovery together.

Check: End-to-end restore

### Predict before checking

Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?

Reference: Not necessarily. Clients may be unable to locate files or verify ownership even when bytes survive. Design redundant and recoverable metadata, test its failover, and verify that recovered metadata points to valid data versions. Count the entire read path, not only block durability.

### Misconception

Replicating data blocks alone solves every storage failure.

Correction: Data, metadata, permissions and repair capacity all need explicit failure and recovery plans.

### Practical task

Work it out on paper or in your own project

- Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?

- Write the assumptions and work through this example: 10 TB × 3 = 30 TB raw replicated bytes before metadata, free space and repair headroom. Rebuilding a missing 1 TB at a sustained 100 MB/second takes about 10,000 seconds, or 2.8 hours, ignoring contention.

- Compare your result with the worked solution, then change one assumption.

Expected: Not necessarily. Clients may be unable to locate files or verify ownership even when bytes survive. Design redundant and recoverable metadata, test its failover, and verify that recovered metadata points to valid data versions. Count the entire read path, not only block durability.

### Common mistakes

- Replicating data blocks alone solves every storage failure.

- How do many tiny files stress a system differently from a few large sequential files?

### Exercise

Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?

Hint: The client reads bytes from a selected healthy storage node. Block size and placement affect throughput and repair cost.

Hint: Rebuild missing copies while limiting network and disk load. Preserve enough headroom for user traffic and additional failures.

Solution: Not necessarily. Clients may be unable to locate files or verify ownership even when bytes survive. Design redundant and recoverable metadata, test its failover, and verify that recovered metadata points to valid data versions. Count the entire read path, not only block durability.

### Interview questions

**How is object storage different from a shared filesystem?**

An object API usually addresses whole objects by key, while a filesystem exposes file and directory operations with a defined mutation and naming contract. Compare the actual semantics and workload; do not treat a mounted adapter as proof of local filesystem behaviour.

Follow-up: How do many tiny files stress a system differently from a few large sequential files?

**How would you investigate this failure: Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?**

Not necessarily. Clients may be unable to locate files or verify ownership even when bytes survive. Design redundant and recoverable metadata, test its failover, and verify that recovered metadata points to valid data versions. Count the entire read path, not only block durability.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How is object storage different from a shared filesystem?

**Practical:** Three copies of every block exist, but the metadata service has no recovery plan. Is the storage system highly available?

**Advanced:** How do many tiny files stress a system differently from a few large sequential files?

### Knowledge check

Which statement is the safest starting point for file systems and distributed storage?

1. Data, metadata, permissions and repair capacity all need explicit failure and recovery plans.

2. Replicating data blocks alone solves every storage failure.

3. Adding more servers removes every correctness problem.

Answer: 1. Data, metadata, permissions and repair capacity all need explicit failure and recovery plans.

### Official references

- [Google Research: GFS](https://research.google/pubs/the-google-file-system/)

## 35. Big data, batch jobs and stream processing

5 · Data and storage

Large-scale data processing divides work across partitions. Batch processes bounded datasets; streaming processes ongoing events with explicit state, time and replay rules.

### Before you start

Queues, partitions and basic aggregation

### Goals

- Ingest an identified event: Large-scale data processing divides work across partitions. Batch processes bounded datasets; streaming processes ongoing events with explicit state, time and replay rules.

- Update a time window: Keep a replayable log, partition by a suitable key and define late-event updates. Size both sustained ingest and state recovery, not only the final count table.

- Practise: A worker restarts and replays 10,000 events. Must an external email be sent again for every event?

### Everyday picture

Counting all ballots after a polling station closes is a batch task. Updating a live scoreboard as ballots arrive is streaming. Late ballots, corrected ballots and a counting machine restarting require rules in either case; distributing the counters does not decide those rules.

### Why this matters

Analytics can tolerate delayed summaries while checkout needs immediate correctness. Keep large scans off the transaction path and define how event corrections reach reports.

### Engineering model

Partition work by a key that balances load while keeping required state together. A hot key can overload one worker even when the total cluster is mostly idle. Repartitioning and aggregation have network and state costs.

Event time is when something happened; processing time is when a worker observes it. Windows group data over time, and watermarks express a system’s progress assumption about late data. Decide whether late events update old results, are quarantined or are dropped under policy.

Checkpoints and offsets support recovery, but exactly-once claims have a scope. A framework’s internal guarantees do not automatically make an external email or payment exactly once. Use idempotent sinks, transactional boundaries or reconciliation for external effects.

### Worked estimate

A click stream receives 10,000 events/second at 500 bytes each. A five-minute window counts clicks per campaign and permits late correction.

10,000 × 500 = 5,000,000 bytes/second, about 5 MB/second raw. Five minutes contain 3 million events or 1.5 GB raw. State for aggregated counts can be smaller, but retention and replay logs add storage.

Keep a replayable log, partition by a suitable key and define late-event updates. Size both sustained ingest and state recovery, not only the final count table.

### Instructional sketch

```text
event: {id, campaign_id, occurred_at, received_at}
partition by campaign_id
window by occurred_at
checkpoint: input offsets + aggregation state
sink key: (campaign_id, window_start, result_version)
```

Conceptual stream contract. Highly skewed campaigns may need partial aggregation and a second merge stage; do not invent extra partitions without checking ordering and state semantics.

### Six-step walkthrough

**1. Ingest an identified event**

Give each event an identity and event timestamp. Validate schema and size before the event enters the retained log.

Check: Durable input

**2. Assign a partition**

Route related state to a known owner. Monitor skew so one popular campaign does not silently determine whole-job latency.

Check: Key distribution

**3. Update a time window**

Aggregate by the chosen event-time rule. A late event can belong to an older window even if it was received now.

Check: Event time

**4. Checkpoint state**

Persist offsets and state under the processor’s recovery contract. Acknowledging input too early can lose work after a crash.

Check: Recovery point

**5. Replay after failure**

Restart from the checkpoint and apply duplicate-safe sink updates. External side effects need their own idempotency or reconciliation.

Check: Replay boundary

**6. Handle late corrections**

Version or amend the result according to the published lateness policy. Make dropped or quarantined events observable.

Check: Result semantics

### Predict before checking

A worker restarts and replays 10,000 events. Must an external email be sent again for every event?

Reference: No. Internal replay and external effects are different boundaries. Store a durable delivery identity or use a provider’s documented duplicate protection, then reconcile unknown outcomes. For analytics, use deterministic result keys or transactional sink behaviour so replay does not inflate counts.

### Misconception

A streaming framework guarantees exactly once for every external effect automatically.

Correction: State the guarantee’s boundary and protect external effects with appropriate identities, transactions or reconciliation.

### Practical task

Work it out on paper or in your own project

- A worker restarts and replays 10,000 events. Must an external email be sent again for every event?

- Write the assumptions and work through this example: 10,000 × 500 = 5,000,000 bytes/second, about 5 MB/second raw. Five minutes contain 3 million events or 1.5 GB raw. State for aggregated counts can be smaller, but retention and replay logs add storage.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Internal replay and external effects are different boundaries. Store a durable delivery identity or use a provider’s documented duplicate protection, then reconcile unknown outcomes. For analytics, use deterministic result keys or transactional sink behaviour so replay does not inflate counts.

### Common mistakes

- A streaming framework guarantees exactly once for every external effect automatically.

- How will you correct yesterday’s aggregate after a late or amended event arrives?

### Exercise

A worker restarts and replays 10,000 events. Must an external email be sent again for every event?

Hint: Route related state to a known owner. Monitor skew so one popular campaign does not silently determine whole-job latency.

Hint: Restart from the checkpoint and apply duplicate-safe sink updates. External side effects need their own idempotency or reconciliation.

Solution: No. Internal replay and external effects are different boundaries. Store a durable delivery identity or use a provider’s documented duplicate protection, then reconcile unknown outcomes. For analytics, use deterministic result keys or transactional sink behaviour so replay does not inflate counts.

### Interview questions

**When should you choose batch instead of streaming?**

When delayed results meet the business need and bounded jobs simplify cost, debugging and recomputation. Streaming earns its complexity when timely incremental results matter. Both need reproducible input, failure recovery and data-quality checks.

Follow-up: How will you correct yesterday’s aggregate after a late or amended event arrives?

**How would you investigate this failure: A worker restarts and replays 10,000 events. Must an external email be sent again for every event?**

No. Internal replay and external effects are different boundaries. Store a durable delivery identity or use a provider’s documented duplicate protection, then reconcile unknown outcomes. For analytics, use deterministic result keys or transactional sink behaviour so replay does not inflate counts.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** When should you choose batch instead of streaming?

**Practical:** A worker restarts and replays 10,000 events. Must an external email be sent again for every event?

**Advanced:** How will you correct yesterday’s aggregate after a late or amended event arrives?

### Knowledge check

Which statement is the safest starting point for big data, batch jobs and stream processing?

1. A streaming framework guarantees exactly once for every external effect automatically.

2. Adding more servers removes every correctness problem.

3. State the guarantee’s boundary and protect external effects with appropriate identities, transactions or reconciliation.

Answer: 3. State the guarantee’s boundary and protect external effects with appropriate identities, transactions or reconciliation.

### Official references

- [Apache Kafka: documentation](https://kafka.apache.org/documentation/)

- [Apache Flink: concepts](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)

## 36. Message queues

6 · Reliability and operations

A message queue holds work until a consumer can process it. It separates accepting work from finishing it. Durability, retries, ordering and duplicate delivery depend on the queue and configuration.

### Before you start

Producer, consumer and durable side effect

### Goals

- Trace publish/process/acknowledge

- predict duplicates

- calculate backlog growth

### Everyday picture

A restaurant writes orders on tickets. The cook takes a ticket when ready instead of making every customer stand at the stove. A ticket can be picked up twice after confusion, so the kitchen needs an order number to avoid preparing and charging the same order twice.

### Why this matters

SeatSpot sends receipts asynchronously after booking. The booking request should not wait for an email provider, but it must reliably record that a receipt needs to be sent.

### Engineering model

Producers publish jobs; consumers receive, process and acknowledge them. A crash before acknowledgment can cause redelivery. Design idempotent business effects using a stable job ID and durable deduplication where required.

Backlog is stored delay, not free capacity. Monitor oldest-message age, arrival rate, service rate, retention and dead-letter messages. If arrivals exceed safe processing over time, the queue grows until a limit is reached.

To coordinate a database commit and publication, consider a transactional outbox: commit business state and an outgoing record together, then relay it with duplicate-safe consumers. A database transaction cannot automatically include an unrelated broker.

### Worked estimate

Jobs arrive at 90/second and each worker safely processes 20/second.

Four workers provide 80/second, so backlog grows by about 10/second. Five provide 100/second and drain only about 10/second of existing backlog in the simplified model.

Add safe capacity or shed work, respecting the email provider quota. More consumers are not safe if they collectively exceed the next dependency limit.

### Instructional sketch

```text
BEGIN
  insert booking
  insert outbox(event_id, type="ReceiptRequested", booking_id)
COMMIT
Relay: publish outbox event; retry safely
Consumer: apply effect once per event_id; acknowledge
```

Conceptual outbox flow. A real implementation needs polling/CDC, durable state, concurrent ownership and an external side-effect reconciliation strategy.

### Six-step walkthrough

**1. Record outgoing work**

A booking succeeds and records a receipt job reliably. Coordinate this with business storage, for example using an outbox, so a crash does not lose the obligation.

Check: Accepting is not finishing

**2. Buffer a burst**

The queue stores work while consumers catch up. Stored backlog buys time, but retention, storage and acceptable delay remain finite.

Check: Watch oldest-job age

**3. Process within limits**

Workers pull jobs at a safe rate. Their combined concurrency must respect email provider quotas and other downstream capacity.

Check: Bound aggregate throughput

**4. A worker crashes**

A worker can send an email and fail before acknowledging its job. The queue may deliver that same logical job again.

Check: Redelivery is possible

**5. Protect the effect**

Use stable job identity and an appropriate idempotency or reconciliation strategy. A delivery guarantee alone does not guarantee exactly one external effect.

Check: One intended receipt

**6. Handle persistent failure**

After bounded attempts, move a poison job to a monitored dead-letter path. Investigate and repair before controlled replay instead of retrying forever.

Check: DLQ plus repair process

### Predict before checking

A worker sends a receipt then crashes before acknowledgment. What can happen next?

Reference: The job may be delivered again. A stable event ID and appropriate idempotency or reconciliation are needed around the external effect.

### Misconception

At-least-once delivery means exactly one business effect.

Correction: Delivery and the external effect have different failure gaps.

### Practical task

Calculate a queue backlog

- Use arrivals of 90 jobs/second and four workers at 20 each.

- Compute the 10-jobs/second backlog growth.

- Add a fifth worker and calculate how slowly the old backlog drains.

Expected: At a constant arrival rate, five workers leave only about ten jobs/second to drain the backlog.

### Common mistakes

- Acknowledging before durable work is safe.

- Assuming at-least-once delivery prevents duplicates.

- Treating the queue as an unlimited buffer.

### Exercise

A worker sends an email then crashes before acknowledging. What happens?

Hint: The job may be delivered again.

Hint: The effect and the acknowledgment are different events.

Solution: Redelivery may send another email unless the consumer/provider has an idempotency or deduplication strategy. A durable order/event identity and reconciliation make this case explicit.

### Interview questions

**How do you handle poison messages?**

Bound attempts, move persistent failures to a dead-letter path, alert and provide a controlled repair/replay process. Do not silently discard business-critical work.

Follow-up: What if the replay schema has changed?

**Does a queue give exactly-once effects?**

Not universally. Broker delivery guarantees and external business effects differ. Explain acknowledgment gaps, idempotency and the scope of any deduplication guarantee.

Follow-up: How do you make an external payment safe?

### Practice depth

**Foundation:** Explain producer, queue, consumer and acknowledgment.

**Practical:** Discuss backlog age, retries, poison jobs and idempotency.

**Advanced:** Defend outbox ownership, replay, provider quotas and reconciliation across crash gaps.

### Knowledge check

A crash before acknowledgment may cause:

1. Redelivery of a job

2. Automatic rollback of an email already sent

3. Unlimited consumer capacity

Answer: 1. The queue can retry delivery but cannot unsend an external side effect.

### Prerecorded video transcript

**Build an intuition**

Let us understand message queues. A restaurant writes orders on tickets. The cook takes a ticket when ready instead of making every customer stand at the stove. A ticket can be picked up twice after confusion, so the kitchen needs an order number to avoid preparing and charging the same order twice. A message queue holds work until a consumer can process it. It separates accepting work from finishing it. Durability, retries, ordering and duplicate delivery depend on the queue and configuration.

**Follow the normal path**

Follow the normal path. A booking succeeds and records a receipt job reliably. Coordinate this with business storage, for example using an outbox, so a crash does not lose the obligation. The queue stores work while consumers catch up. Stored backlog buys time, but retention, storage and acceptable delay remain finite. SeatSpot sends receipts asynchronously after booking. The booking request should not wait for an email provider, but it must reliably record that a receipt needs to be sent.

**Predict a failure**

Now change one condition. Workers pull jobs at a safe rate. Their combined concurrency must respect email provider quotas and other downstream capacity. A common misunderstanding is this: At-least-once delivery means exactly one business effect. Delivery and the external effect have different failure gaps. Think about this. A worker sends a receipt then crashes before acknowledgment. What can happen next? Pause the video and make your prediction. The job may be delivered again. A stable event ID and appropriate idempotency or reconciliation are needed around the external effect.

**Work through an example**

Let us reason with a concrete example. Jobs arrive at 90/second and each worker safely processes 20/second. Four workers provide 80/second, so backlog grows by about 10/second. Five provide 100/second and drain only about 10/second of existing backlog in the simplified model. Add safe capacity or shed work, respecting the email provider quota. More consumers are not safe if they collectively exceed the next dependency limit. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A worker can send an email and fail before acknowledging its job. The queue may deliver that same logical job again. Use stable job identity and an appropriate idempotency or reconciliation strategy. A delivery guarantee alone does not guarantee exactly one external effect. When you try the practice task, look for this result. At a constant arrival rate, five workers leave only about ten jobs/second to drain the backlog.

**Explain it back**

Check your understanding. After bounded attempts, move a poison job to a monitored dead-letter path. Investigate and repair before controlled replay instead of retrying forever. Here is a challenge. A worker sends an email then crashes before acknowledging. What happens? Pause before the answer. Redelivery may send another email unless the consumer/provider has an idempotency or deduplication strategy. A durable order/event identity and reconciliation make this case explicit. For an interview, discuss backlog age, retries, poison jobs and idempotency. Say what you would measure, not only which tool you would buy.

### Official references

- [SQS at-least-once delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)

- [Queue-based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

## 37. High availability

6 · Reliability and operations

High availability means meeting an agreed target for successful service over time. Redundant components and recovery reduce downtime, but a system can never promise that nothing will ever fail.

### Before you start

User operation, replica and failure domain

### Goals

- Define a user-visible objective

- find shared failures

- budget recovery time

### Everyday picture

A school keeps two water pumps so one can help when the other stops. If both use the same broken power line, two pumps do not solve the problem. Availability depends on the whole chain and on how quickly people notice and recover, not just the number of pumps.

### Why this matters

SeatSpot must keep ticket browsing and booking usable when a machine or zone fails. Different features can have different objectives: cached event descriptions may remain available even if booking is temporarily paused to protect correct seat allocation.

### Engineering model

Define a user-visible service level indicator, such as the fraction of valid booking attempts that finish correctly within a latency boundary. State the measurement window and exclusions before quoting an availability percentage.

Distribute replicas across relevant failure domains, such as machines or zones, and examine shared data stores, network paths, credentials and deployment systems. Two replicas on one failed host do not survive that host failure.

Redundancy needs health detection, failover and survivor capacity. Test the complete user operation during a controlled failure. Maintenance, bad configuration and deployment errors can consume the error budget as well as hardware faults.

### Worked estimate

An agreed objective is 99.9% time availability over an illustrative 30-day month.

30 × 24 × 60 = 43,200 minutes. A 0.1% unavailability budget is 43.2 minutes. Request-based indicators use failed eligible requests instead, so do not mix the two measurements.

Choose the objective from business needs and recovery cost. Measure actual booking success separately from whether the homepage responds.

### Instructional sketch

```text
# Fragment, not a complete Deployment
spec:
  replicas: 3
  template:
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels: {app: seatspot}
```

This fragment illustrates spreading matching pods across zones. A working cluster, complete pod template and matching labels are required. It does not make the database multi-zone or remove all shared failure modes.

### Six-step walkthrough

**1. Define success**

For this example, success means a correct booking response within its latency objective. A homepage response alone does not measure the same user outcome.

Check: Measure user-visible success

**2. Spread the copies**

Applications run in separate zones behind a resilient entry point. The goal is to avoid losing every application copy to the same local failure.

Check: Different failure domains

**3. Lose one zone**

Zone A becomes unavailable. Detection and rerouting consume time, and requests already in flight may fail. The objective allows an explicitly measured error budget.

Check: A failure still occurs

**4. Use remaining capacity**

Zone B receives new work. It must have enough capacity, network access and working credentials to serve the actual user operation.

Check: Verify survivor headroom

**5. Follow the data**

Both application copies need a suitable data service. A single unprotected database can still interrupt bookings even when both application zones are healthy.

Check: No hidden shared dependency

**6. Test the objective**

Run a controlled failure and measure booking success and recovery time. Availability is demonstrated by user outcomes, not by counting boxes in a diagram.

Check: Example: 99.9% objective

### Predict before checking

Two apps run on different machines but use one unprotected database. Is the complete booking path redundant?

Reference: No. A database failure can still stop both apps. Follow the entire user operation, not only the web tier.

### Misconception

Two replicas guarantee availability.

Correction: Shared power, data, credentials or control planes can fail both replicas.

### Practical task

Find shared failure domains

- Draw two apps, their host/zone and shared dependencies.

- Mark what a machine, zone and database failure would remove.

- Calculate the 99.9% budget in a 30-day teaching month.

Expected: The illustrative time budget is 43.2 minutes; a request-based SLI uses different units.

### Common mistakes

- Equating a green server-health page with successful purchases.

- Putting all redundant copies in one failure domain.

- Ignoring the capacity needed after failover.

### Exercise

Two application replicas run in one zone. A second zone is added. List three things to verify before calling the service highly available.

Hint: Follow a real booking from entry point to storage.

Hint: Ask what fails together and whether survivors can handle the peak.

Solution: Check traffic failover/detection, data-layer availability and consistency, and survivor capacity. Also test shared authentication, DNS and configuration dependencies using the agreed user-visible indicator.

### Interview questions

**What is the difference between availability and reliability?**

Availability asks whether the required service is usable in its measurement window. Reliability is broader: consistent correct behavior across time and conditions. Define the actual user outcome before choosing a metric.

Follow-up: Can a fast HTTP 200 response still represent a failed booking?

**Would you promise five nines for a small startup?**

Only after requirements, architecture, operations and evidence support it. A stricter target increases redundancy and operating demands; start with a justified objective and measure an error budget.

Follow-up: Which failure would you test first?

### Practice depth

**Foundation:** Explain a shared single point of failure.

**Practical:** Define the SLI, time window, failover and survivor capacity.

**Advanced:** Defend error budgets, correlated-failure drills and business-operation evidence.

### Knowledge check

Two replicas share the only database. What remains?

1. A possible shared single point of failure

2. Guaranteed zero downtime

3. Automatic disaster recovery

Answer: 1. Application redundancy alone does not cover the shared database or its dependencies.

### Prerecorded video transcript

**Build an intuition**

Let us understand high availability. A school keeps two water pumps so one can help when the other stops. If both use the same broken power line, two pumps do not solve the problem. Availability depends on the whole chain and on how quickly people notice and recover, not just the number of pumps. High availability means meeting an agreed target for successful service over time. Redundant components and recovery reduce downtime, but a system can never promise that nothing will ever fail.

**Follow the normal path**

Follow the normal path. For this example, success means a correct booking response within its latency objective. A homepage response alone does not measure the same user outcome. Applications run in separate zones behind a resilient entry point. The goal is to avoid losing every application copy to the same local failure. SeatSpot must keep ticket browsing and booking usable when a machine or zone fails. Different features can have different objectives: cached event descriptions may remain available even if booking is temporarily paused to protect correct seat allocation.

**Predict a failure**

Now change one condition. Zone A becomes unavailable. Detection and rerouting consume time, and requests already in flight may fail. The objective allows an explicitly measured error budget. A common misunderstanding is this: Two replicas guarantee availability. Shared power, data, credentials or control planes can fail both replicas. Think about this. Two apps run on different machines but use one unprotected database. Is the complete booking path redundant? Pause the video and make your prediction. No. A database failure can still stop both apps. Follow the entire user operation, not only the web tier.

**Work through an example**

Let us reason with a concrete example. An agreed objective is 99.9% time availability over an illustrative 30-day month. 30 × 24 × 60 = 43,200 minutes. A 0.1% unavailability budget is 43.2 minutes. Request-based indicators use failed eligible requests instead, so do not mix the two measurements. Choose the objective from business needs and recovery cost. Measure actual booking success separately from whether the homepage responds. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Zone B receives new work. It must have enough capacity, network access and working credentials to serve the actual user operation. Both application copies need a suitable data service. A single unprotected database can still interrupt bookings even when both application zones are healthy. When you try the practice task, look for this result. The illustrative time budget is 43.2 minutes; a request-based SLI uses different units.

**Explain it back**

Check your understanding. Run a controlled failure and measure booking success and recovery time. Availability is demonstrated by user outcomes, not by counting boxes in a diagram. Here is a challenge. Two application replicas run in one zone. A second zone is added. List three things to verify before calling the service highly available. Pause before the answer. Check traffic failover/detection, data-layer availability and consistency, and survivor capacity. Also test shared authentication, DNS and configuration dependencies using the agreed user-visible indicator. For an interview, define the SLI, time window, failover and survivor capacity. Say what you would measure, not only which tool you would buy.

### Official references

- [AWS reliability pillar](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html)

- [Google Cloud reliability](https://docs.cloud.google.com/architecture/framework/reliability)

## 38. Fault tolerance

6 · Reliability and operations

Fault tolerance is the ability to keep required behavior correct when specified components fail. Name the failure you tolerate and the degraded behavior you allow. It is not a claim of immunity to every possible fault.

### Before you start

Timeout, request deadline and side effect

### Goals

- Name the tolerated fault

- choose safe degradation

- handle unknown write outcomes

### Everyday picture

A bicycle with a spare light can still be seen when the main light breaks. But that spare light cannot fix a broken frame. A useful plan names the fault and the remaining safe behavior. A website might keep showing events when its recommendation feature fails while refusing to sell a seat it cannot confirm.

### Why this matters

A slow optional recommendation service should not use every request thread and prevent checkout. SeatSpot isolates optional work and keeps a safe core path instead of treating every dependency as equally critical.

### Engineering model

Set timeouts based on a request deadline and propagate cancellation where supported. A dependency that never replies should not hold scarce resources forever. Bound concurrency separately for unrelated dependencies to limit the blast radius.

Retries can help transient failures but multiply load. Use a bounded attempt count, backoff and jitter, and only retry operations that are safe or protected by idempotency. A timeout does not prove the remote operation did nothing.

Choose degradation from business semantics. An older event description may be acceptable with a timestamp; inventing a payment result is not. Test partial failures and network timeouts, including a successful write whose response is lost.

### Worked estimate

A page fans out to three optional services with an overall 800 ms deadline. One dependency stalls for ten seconds.

A 200 ms dependency timeout can preserve some page budget, but sequential calls, retries and rendering time must also fit inside 800 ms. Timeouts are not independent free budgets.

Return the essential event page without recommendations; keep seat reservations and payment outcomes authoritative. Isolate resource pools so optional failures cannot consume core capacity.

### Instructional sketch

```text
async function optionalRecommendations(signal: AbortSignal) {
  try {
    const response = await fetch("/recommendations", {signal});
    if (!response.ok) return [];
    return await response.json();
  } catch { return []; }
}
// Caller supplies a bounded deadline and validates returned data.
```

This illustrates fallback for a genuinely optional read. Do not use an empty success result for a payment or booking operation. Runtime/schema validation and resource isolation are separate responsibilities.

### Six-step walkthrough

**1. Separate essential work**

The event page needs correct booking information, but recommendations are optional. Give these paths different deadlines and resource budgets.

Check: Classify critical dependencies

**2. An optional call stalls**

Recommendations stop responding. Without a boundary, waiting calls can consume all connections or workers and affect otherwise healthy operations.

Check: Dependency latency rises

**3. Enforce a deadline**

The timeout guard ends waiting for optional work. This protects local resources but does not prove a remote write was cancelled or never happened.

Check: Bound waiting time

**4. Degrade honestly**

Render the essential page without suggestions. Do not turn an uncertain payment outcome into a success message just to make the page appear healthy.

Check: Optional content omitted

**5. Bound retries**

If a retry is appropriate, limit attempts and use backoff with jitter. Preserve one operation identity for side effects so retries do not create duplicate business actions.

Check: Prevent retry amplification

**6. Test partial failure**

Inject a slow response and a lost reply in a safe test environment. Verify core capacity and user-visible correctness rather than only testing a clean server shutdown.

Check: Name the tolerated fault

### Predict before checking

A payment call times out. Is it safe to retry with a fresh order ID?

Reference: No. The first charge may have succeeded. Reuse a stable idempotency identity and reconcile the unknown outcome.

### Misconception

A timeout means the remote action did not happen.

Correction: A timeout describes your observation, not the remote side effect.

### Practical task

Classify failure responses

- List event browsing, recommendations and seat purchase.

- Give each an explicit acceptable degraded behavior.

- Fit dependency timeouts and bounded retries inside one request deadline.

Expected: Recommendations can be omitted; a confirmed payment must not be invented.

### Common mistakes

- Retrying every error indefinitely.

- Returning fabricated success after a payment timeout.

- Testing only clean disconnections instead of partial failure.

### Exercise

The payment provider times out after you send a charge. What should the booking UI say and what should the backend do?

Hint: A missing response does not prove a missing charge.

Hint: Use an operation identity that survives retries.

Solution: Show a pending/unknown outcome rather than success or automatic failure. Reconcile by the same idempotency key/provider reference and update the order state. Avoid issuing a new independent charge.

### Interview questions

**How do retries cause cascading failure?**

They increase offered load while the dependency has reduced capacity. Bound attempts and concurrency, respect deadlines, add jitter and use a circuit breaker when appropriate.

Follow-up: What changes when the operation is a non-idempotent write?

**Does graceful degradation always mean returning cached data?**

No. The allowed fallback depends on correctness and privacy. Cached public descriptions may be acceptable; stale seat ownership or payment state may be unsafe.

Follow-up: Which feature would you drop first in SeatSpot?

### Practice depth

**Foundation:** Describe a failure and safe fallback.

**Practical:** Bound retries, cancellation and concurrency independently.

**Advanced:** Reason about ambiguous outcomes, reconciliation and isolation of resource pools.

### Knowledge check

A timed-out charge means:

1. The provider definitely did not charge

2. The outcome may be unknown and needs reconciliation

3. The app should send ten new charges

Answer: 2. Network failure can hide a successful remote write. Preserve operation identity and reconcile.

### Prerecorded video transcript

**Build an intuition**

Let us understand fault tolerance. A bicycle with a spare light can still be seen when the main light breaks. But that spare light cannot fix a broken frame. A useful plan names the fault and the remaining safe behavior. A website might keep showing events when its recommendation feature fails while refusing to sell a seat it cannot confirm. Fault tolerance is the ability to keep required behavior correct when specified components fail. Name the failure you tolerate and the degraded behavior you allow. It is not a claim of immunity to every possible fault.

**Follow the normal path**

Follow the normal path. The event page needs correct booking information, but recommendations are optional. Give these paths different deadlines and resource budgets. Recommendations stop responding. Without a boundary, waiting calls can consume all connections or workers and affect otherwise healthy operations. A slow optional recommendation service should not use every request thread and prevent checkout. SeatSpot isolates optional work and keeps a safe core path instead of treating every dependency as equally critical.

**Predict a failure**

Now change one condition. The timeout guard ends waiting for optional work. This protects local resources but does not prove a remote write was cancelled or never happened. A common misunderstanding is this: A timeout means the remote action did not happen. A timeout describes your observation, not the remote side effect. Think about this. A payment call times out. Is it safe to retry with a fresh order ID? Pause the video and make your prediction. No. The first charge may have succeeded. Reuse a stable idempotency identity and reconcile the unknown outcome.

**Work through an example**

Let us reason with a concrete example. A page fans out to three optional services with an overall 800 ms deadline. One dependency stalls for ten seconds. A 200 ms dependency timeout can preserve some page budget, but sequential calls, retries and rendering time must also fit inside 800 ms. Timeouts are not independent free budgets. Return the essential event page without recommendations; keep seat reservations and payment outcomes authoritative. Isolate resource pools so optional failures cannot consume core capacity. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Render the essential page without suggestions. Do not turn an uncertain payment outcome into a success message just to make the page appear healthy. If a retry is appropriate, limit attempts and use backoff with jitter. Preserve one operation identity for side effects so retries do not create duplicate business actions. When you try the practice task, look for this result. Recommendations can be omitted; a confirmed payment must not be invented.

**Explain it back**

Check your understanding. Inject a slow response and a lost reply in a safe test environment. Verify core capacity and user-visible correctness rather than only testing a clean server shutdown. Here is a challenge. The payment provider times out after you send a charge. What should the booking UI say and what should the backend do? Pause before the answer. Show a pending/unknown outcome rather than success or automatic failure. Reconcile by the same idempotency key/provider reference and update the order state. Avoid issuing a new independent charge. For an interview, bound retries, cancellation and concurrency independently. Say what you would measure, not only which tool you would buy.

### Official references

- [Circuit breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)

- [AWS reliability](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html)

## 39. Circuit breaker

6 · Reliability and operations

A circuit breaker temporarily stops calls to a dependency that appears unhealthy, then cautiously tests recovery. It prevents repeated waiting and extra pressure; it does not repair the dependency.

### Before you start

Dependency, timeout and failure measurement

### Goals

- Follow closed/open/half-open

- bound recovery probes

- separate breaker and retry

### Everyday picture

A home fuse interrupts an unsafe circuit instead of letting every appliance keep drawing current. A software breaker is not the same physical mechanism, but the useful idea is similar: stop repeated harmful attempts, observe conditions and restore access carefully.

### Why this matters

If SeatSpot recommendations repeatedly time out, continuing to call them can occupy every connection. A breaker can reject or use a safe optional fallback while core booking work continues.

### Engineering model

Closed means normal calls are allowed while failures are measured. Open means calls are rejected quickly for a period. Half-open allows a limited probe set; success can close the breaker and failure can reopen it.

Define eligible failures, a minimum sample, threshold, window and reset policy. A small number of failures at low traffic can mislead a naive ratio. Per-instance breakers can reach different states, which must be understood operationally.

Combine timeouts, concurrency isolation and bounded retries. A breaker protects resources only if requests cannot pile up elsewhere. Fallback must preserve business meaning; do not fabricate a successful charge.

### Worked estimate

An illustrative breaker opens after enough samples show a 50% eligible-failure rate in its window.

A minimum of 20 calls avoids opening after one failure out of one call in this example. The numbers are teaching choices, not recommended universal settings.

Define which timeouts/errors count, limit half-open probes and watch false trips alongside recovery time.

### Instructional sketch

```text
CLOSED: allow calls and record eligible outcomes
OPEN: reject quickly or use a safe fallback
After reset interval -> HALF_OPEN
HALF_OPEN: limited probes; success -> CLOSED
Failed probe -> OPEN
```

State-machine sketch only. Production libraries must handle concurrency, cancellation and metric windows correctly.

### Six-step walkthrough

**1. Closed: calls flow**

The breaker allows normal calls and records eligible outcomes. Timeouts still bound each attempt; a closed breaker is not a guarantee of health.

Check: State: CLOSED

**2. Observe repeated failures**

The dependency times out repeatedly. A minimum sample and measurement window help distinguish a pattern from a single unlucky request.

Check: Threshold and window

**3. Open: stop pressure**

The breaker opens and rejects dependency calls quickly. This frees local resources and avoids repeating expensive failures while recovery is investigated.

Check: State: OPEN

**4. Choose an honest fallback**

Optional recommendations can be omitted. Essential payment outcomes must remain pending or failed according to verified state, not invented to hide the outage.

Check: Fallback depends on meaning

**5. Half-open: probe**

After a reset interval, allow a limited probe set. Sending every waiting caller at once can overload a dependency that is only partly recovered.

Check: State: HALF_OPEN

**6. Recover or reopen**

Successful probes restore normal traffic; failed probes reopen the breaker. Observe both false trips and recovery behavior under controlled failure tests.

Check: Test the state transitions

### Predict before checking

The breaker opens. Has it repaired the failed payment provider?

Reference: No. It stops repeated calls quickly. Recovery probes only test whether the dependency can be used again.

### Misconception

An open breaker makes every fallback safe.

Correction: A fallback must preserve business meaning; it cannot fabricate a successful payment.

### Practical task

Walk the breaker states

- Record eligible failures while the breaker is closed.

- Open after an explicit minimum sample and threshold.

- Permit a small half-open probe set, then decide whether to close or reopen.

Expected: Few probes avoid a recovery stampede; thresholds are workload choices.

### Common mistakes

- Treating an open breaker as proof of root cause.

- Allowing every caller to probe recovery at once.

- Returning fake success for essential writes.

### Exercise

What should a breaker do after the reset interval?

Hint: Allow a small probe set.

Hint: Avoid sending all queued work immediately.

Solution: Move to half-open with bounded probes. Evaluate actual outcomes before restoring full traffic; otherwise recovering capacity may be overwhelmed again.

### Interview questions

**Circuit breaker versus retry?**

Retry attempts an operation again; a breaker stops attempts temporarily when failure evidence justifies it. They need a shared time and load budget.

Follow-up: Can retries stop the breaker from detecting real errors?

**How do you select a threshold?**

Use traffic volume, failure types, latency objective and cost of false trips. Include minimum samples and test recovery rather than copying arbitrary percentages.

Follow-up: How does low request volume change the design?

### Practice depth

**Foundation:** Name the three states and their purpose.

**Practical:** Define eligible failures, thresholds and bounded probes.

**Advanced:** Discuss low-traffic bias, per-instance state, false trips and interactions with retries.

### Knowledge check

Half-open should usually:

1. Let every caller through at once

2. Allow bounded recovery probes

3. Delete the database

Answer: 2. Limited probes avoid overwhelming a dependency before recovery is established.

### Prerecorded video transcript

**Build an intuition**

Let us understand circuit breaker. A home fuse interrupts an unsafe circuit instead of letting every appliance keep drawing current. A software breaker is not the same physical mechanism, but the useful idea is similar: stop repeated harmful attempts, observe conditions and restore access carefully. A circuit breaker temporarily stops calls to a dependency that appears unhealthy, then cautiously tests recovery. It prevents repeated waiting and extra pressure; it does not repair the dependency.

**Follow the normal path**

Follow the normal path. The breaker allows normal calls and records eligible outcomes. Timeouts still bound each attempt; a closed breaker is not a guarantee of health. The dependency times out repeatedly. A minimum sample and measurement window help distinguish a pattern from a single unlucky request. If SeatSpot recommendations repeatedly time out, continuing to call them can occupy every connection. A breaker can reject or use a safe optional fallback while core booking work continues.

**Predict a failure**

Now change one condition. The breaker opens and rejects dependency calls quickly. This frees local resources and avoids repeating expensive failures while recovery is investigated. A common misunderstanding is this: An open breaker makes every fallback safe. A fallback must preserve business meaning; it cannot fabricate a successful payment. Think about this. The breaker opens. Has it repaired the failed payment provider? Pause the video and make your prediction. No. It stops repeated calls quickly. Recovery probes only test whether the dependency can be used again.

**Work through an example**

Let us reason with a concrete example. An illustrative breaker opens after enough samples show a 50% eligible-failure rate in its window. A minimum of 20 calls avoids opening after one failure out of one call in this example. The numbers are teaching choices, not recommended universal settings. Define which timeouts/errors count, limit half-open probes and watch false trips alongside recovery time. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Optional recommendations can be omitted. Essential payment outcomes must remain pending or failed according to verified state, not invented to hide the outage. After a reset interval, allow a limited probe set. Sending every waiting caller at once can overload a dependency that is only partly recovered. When you try the practice task, look for this result. Few probes avoid a recovery stampede; thresholds are workload choices.

**Explain it back**

Check your understanding. Successful probes restore normal traffic; failed probes reopen the breaker. Observe both false trips and recovery behavior under controlled failure tests. Here is a challenge. What should a breaker do after the reset interval? Pause before the answer. Move to half-open with bounded probes. Evaluate actual outcomes before restoring full traffic; otherwise recovering capacity may be overwhelmed again. For an interview, define eligible failures, thresholds and bounded probes. Say what you would measure, not only which tool you would buy.

### Official references

- [Circuit breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)

## 40. SLIs, SLOs, alerts and useful observability

6 · Reliability and operations

Measure whether users can complete important actions. An SLI is an indicator, an SLO is its target over a window, and an alert should help someone act on a meaningful failure.

### Before you start

Latency, errors, basic metrics and request tracing

### Goals

- Define a good event: Measure whether users can complete important actions. An SLI is an indicator, an SLO is its target over a window, and an alert should help someone act on a meaningful failure.

- Set the objective: Track user outcomes and dependency signals separately. Page on fast budget burn or severe correctness failure; use lower urgency for trends with time to act.

- Practise: All app instances are healthy, but bookings time out. What should your service dashboard reveal?

### Everyday picture

A restaurant may have every stove switched on while customers wait an hour for food. Counting powered stoves measures equipment, not service. A useful measure follows the customer’s meal from order to delivery.

### Why this matters

A booking service can return HTTP 200 while failing to confirm seats or delivering stale status. User-centred metrics catch failures that CPU graphs alone miss.

### Engineering model

Define the service boundary and eligible events. A booking-success SLI might count valid attempts that reach a durable accepted outcome, excluding clearly invalid input under a documented policy. A latency SLI needs a named operation and percentile or threshold.

An error budget expresses the allowed amount of failure for the chosen SLO window. Use it to reason about risk and release pace. A target such as 99.9% is incomplete without the denominator, window and meaning of success.

Metrics show trends, logs describe events and traces connect request spans. Carry correlation IDs across async boundaries while avoiding secret or high-cardinality labels. Alert on actionable symptoms, use runbooks, and verify the monitoring path itself.

### Worked estimate

A fictional API targets 99.9% good eligible requests over a window containing one million requests. Good means correct outcome within the defined latency threshold.

1,000,000 × (1 − 0.999) = 1,000 allowed bad requests in that request-based window. A time-based 30-day availability budget would be 43.2 minutes, which is a different denominator.

Track user outcomes and dependency signals separately. Page on fast budget burn or severe correctness failure; use lower urgency for trends with time to act.

### Instructional sketch

```text
good = correct eligible outcomes within latency threshold
SLI = good / eligible
error_budget = eligible * (1 - target)
Trace: edge_request_id → booking_id → outbox_event_id → worker_attempt_id
```

Illustrative request-based SLI. Define excluded events carefully so an SLO cannot be improved merely by hiding difficult traffic.

### Six-step walkthrough

**1. Define a good event**

Describe the actual user outcome and measurement boundary. A process being alive does not prove a booking is correct.

Check: User success

**2. Collect the indicator**

Count eligible attempts and good outcomes consistently. Separate invalid input from service failures using a published rule.

Check: SLI numerator / denominator

**3. Set the objective**

Choose a target and window that reflect the user need and operating cost. Do not copy a number without understanding its budget.

Check: SLO window

**4. Follow a failed request**

Use a trace and safe structured logs to connect edge, app, database and worker. Do not put personal data in metric labels.

Check: Cross-boundary evidence

**5. Alert on actionable burn**

Notify an owner when the user promise is threatened at a rate needing action. Include a runbook and a clear first investigation step.

Check: Symptoms + action

**6. Learn from the incident**

Compare observed impact with the SLI and test the repaired path. Add the failure as a repeatable drill or regression case.

Check: Feedback loop

### Predict before checking

All app instances are healthy, but bookings time out. What should your service dashboard reveal?

Reference: It should show eligible booking outcomes, latency distribution, pending age and errors, then break down database waits, provider calls and queue lag. Infrastructure health alone misses a shared dependency failure. Use correlation IDs to follow one affected request without exposing credentials.

### Misconception

Healthy CPU and HTTP 200 rates prove users are succeeding.

Correction: Define and measure correct user outcomes over an explicit boundary, denominator and window.

### Practical task

Work it out on paper or in your own project

- All app instances are healthy, but bookings time out. What should your service dashboard reveal?

- Write the assumptions and work through this example: 1,000,000 × (1 − 0.999) = 1,000 allowed bad requests in that request-based window. A time-based 30-day availability budget would be 43.2 minutes, which is a different denominator.

- Compare your result with the worked solution, then change one assumption.

Expected: It should show eligible booking outcomes, latency distribution, pending age and errors, then break down database waits, provider calls and queue lag. Infrastructure health alone misses a shared dependency failure. Use correlation IDs to follow one affected request without exposing credentials.

### Common mistakes

- Healthy CPU and HTTP 200 rates prove users are succeeding.

- Which release or traffic action should follow if the service burns most of its error budget in an hour?

### Exercise

All app instances are healthy, but bookings time out. What should your service dashboard reveal?

Hint: Count eligible attempts and good outcomes consistently. Separate invalid input from service failures using a published rule.

Hint: Notify an owner when the user promise is threatened at a rate needing action. Include a runbook and a clear first investigation step.

Solution: It should show eligible booking outcomes, latency distribution, pending age and errors, then break down database waits, provider calls and queue lag. Infrastructure health alone misses a shared dependency failure. Use correlation IDs to follow one affected request without exposing credentials.

### Interview questions

**How is an SLO different from an SLA?**

An SLO is an operational target for a defined indicator. An SLA is an agreement with consequences and may use different scope or exclusions. State the measurement contract rather than using the terms interchangeably.

Follow-up: Which release or traffic action should follow if the service burns most of its error budget in an hour?

**How would you investigate this failure: All app instances are healthy, but bookings time out. What should your service dashboard reveal?**

It should show eligible booking outcomes, latency distribution, pending age and errors, then break down database waits, provider calls and queue lag. Infrastructure health alone misses a shared dependency failure. Use correlation IDs to follow one affected request without exposing credentials.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How is an SLO different from an SLA?

**Practical:** All app instances are healthy, but bookings time out. What should your service dashboard reveal?

**Advanced:** Which release or traffic action should follow if the service burns most of its error budget in an hour?

### Knowledge check

Which statement is the safest starting point for slis, slos, alerts and useful observability?

1. Healthy CPU and HTTP 200 rates prove users are succeeding.

2. Adding more servers removes every correctness problem.

3. Define and measure correct user outcomes over an explicit boundary, denominator and window.

Answer: 3. Define and measure correct user outcomes over an explicit boundary, denominator and window.

### Official references

- [Google SRE: service-level objectives](https://sre.google/sre-book/service-level-objectives/)

## 41. Distributed tracing

6 · Reliability and operations

Distributed tracing follows one operation across multiple components using linked spans and propagated context. It helps locate time and errors, but traces are sampled evidence, not proof that every request behaved the same way.

### Before you start

Request duration, span and parallel work

### Goals

- Trace one request

- find the critical path

- protect telemetry data

### Everyday picture

A parcel carries a tracking number through several delivery centres. Each centre records when its part began and ended. You can find where this parcel waited. That does not mean every parcel took the same path, and missing a tracking scan does not prove the parcel disappeared.

### Why this matters

SeatSpot checkout passes through gateway, booking, database and payment. One total latency number cannot show which hop waited or whether two operations ran in parallel.

### Engineering model

A trace groups related spans; spans record operation timing, parent relationships and attributes. Propagate context across HTTP and messaging boundaries using compatible instrumentation. Broken context creates disconnected fragments.

Nested and parallel span durations must not be blindly added. Inspect the critical path and missing time. Sampling affects which requests are visible; pair traces with aggregated metrics and contextual logs.

Avoid secrets, payment data and unnecessary personal identifiers in span attributes. Bound high-cardinality fields and restrict observability access/retention. Instrumenting everything without a budget can add cost and overhead.

### Worked estimate

Checkout has a 100 ms database call and a 300 ms provider call in parallel, plus about 40 ms sequential overhead.

A simplified total is about 340 ms, not 440 ms. Actual scheduling, serialization and network effects require measured traces.

Investigate the critical path and compare slow traces with broader metrics. Do not optimize a fast database span just because it is easiest to see.

### Instructional sketch

```text
trace: checkout
  gateway                 0–340 ms
    booking              10–330 ms
      database           20–120 ms
      payment            20–320 ms
# database/payment overlap; do not add them blindly.
```

Illustrative timing data, not production telemetry or benchmark results. A real trace also needs propagated identity, errors and instrumentation context.

### Six-step walkthrough

**1. Start one operation**

The gateway starts or receives trace context for checkout. Its span represents one part of the operation, not all system traffic.

Check: One causal request path

**2. Propagate context**

Booking receives compatible context and creates a related span. Without propagation, downstream records can appear as unrelated operations.

Check: Keep the causal link

**3. Record parallel work**

Database and payment calls run in parallel in this teaching example. Their intervals overlap, so adding both durations would overstate wall-clock time.

Check: Observe the critical path

**4. Collect span evidence**

Instrumentation exports spans to an observability backend. Export buffering, sampling and failures mean a trace view is not a complete audit of every request.

Check: Sampling has limits

**5. Find the slow boundary**

Compare the critical path, errors and dependency waits. Combine traces with aggregate metrics to determine whether the visible slow request reflects a widespread problem.

Check: Correlate multiple signals

**6. Protect telemetry data**

Do not attach secrets or unnecessary personal data to spans. Keep attribute cardinality, access, sampling and retention within a deliberate observability budget.

Check: Useful evidence without secrets

### Predict before checking

A 100 ms database call overlaps a 300 ms payment call, with 40 ms overhead. Is total duration necessarily 440 ms?

Reference: No. In the simplified parallel example it is about 340 ms. Inspect overlap and missing time rather than summing every child span.

### Misconception

A sampled trace proves every request behaved the same way.

Correction: Sampling selects evidence, not every operation. Missing context also creates incomplete traces.

### Practical task

Draw a trace timeline

- Draw database from 20 to 120 ms.

- Draw payment from 20 to 320 ms on a second row.

- Add sequential overhead and identify the critical path.

Expected: Parallel work overlaps in wall-clock time; sampled traces must be compared with aggregate metrics.

### Common mistakes

- Adding parallel durations as if sequential.

- Putting access tokens or card details in attributes.

- Assuming sampled traces represent all traffic.

### Exercise

Two 200 ms spans run in parallel inside a 250 ms request. Is the request necessarily missing 150 ms?

Hint: Draw the time intervals.

Hint: Parent and child durations overlap.

Solution: No. Parallel spans overlap, so their sum can exceed wall-clock request duration. Inspect start/end times and the critical path before inferring missing time.

### Interview questions

**Logs, metrics or traces?**

Metrics show aggregate behavior, logs capture contextual records and traces link work across a request path. Use them together; no single signal answers every question.

Follow-up: How do you find whether a slow sampled trace is common?

**What if a message starts a new trace?**

Explain propagation and span links/asynchronous boundaries. A consumer may continue or link causal context depending on instrumentation and semantics.

Follow-up: What sensitive attributes would you prohibit?

### Practice depth

**Foundation:** Explain a trace ID and linked spans.

**Practical:** Discuss context propagation, critical paths and useful attributes.

**Advanced:** Defend sampling, cardinality, retention, privacy and observability cost.

### Knowledge check

Two child spans overlap. Their durations:

1. Always add to the parent duration

2. Can sum to more than request wall-clock time

3. Prove the instrumentation is broken

Answer: 2. Parallel work and nested timing overlap; inspect the timeline.

### Prerecorded video transcript

**Build an intuition**

Let us understand distributed tracing. A parcel carries a tracking number through several delivery centres. Each centre records when its part began and ended. You can find where this parcel waited. That does not mean every parcel took the same path, and missing a tracking scan does not prove the parcel disappeared. Distributed tracing follows one operation across multiple components using linked spans and propagated context. It helps locate time and errors, but traces are sampled evidence, not proof that every request behaved the same way.

**Follow the normal path**

Follow the normal path. The gateway starts or receives trace context for checkout. Its span represents one part of the operation, not all system traffic. Booking receives compatible context and creates a related span. Without propagation, downstream records can appear as unrelated operations. SeatSpot checkout passes through gateway, booking, database and payment. One total latency number cannot show which hop waited or whether two operations ran in parallel.

**Predict a failure**

Now change one condition. Database and payment calls run in parallel in this teaching example. Their intervals overlap, so adding both durations would overstate wall-clock time. A common misunderstanding is this: A sampled trace proves every request behaved the same way. Sampling selects evidence, not every operation. Missing context also creates incomplete traces. Think about this. A 100 ms database call overlaps a 300 ms payment call, with 40 ms overhead. Is total duration necessarily 440 ms? Pause the video and make your prediction. No. In the simplified parallel example it is about 340 ms. Inspect overlap and missing time rather than summing every child span.

**Work through an example**

Let us reason with a concrete example. Checkout has a 100 ms database call and a 300 ms provider call in parallel, plus about 40 ms sequential overhead. A simplified total is about 340 ms, not 440 ms. Actual scheduling, serialization and network effects require measured traces. Investigate the critical path and compare slow traces with broader metrics. Do not optimize a fast database span just because it is easiest to see. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Instrumentation exports spans to an observability backend. Export buffering, sampling and failures mean a trace view is not a complete audit of every request. Compare the critical path, errors and dependency waits. Combine traces with aggregate metrics to determine whether the visible slow request reflects a widespread problem. When you try the practice task, look for this result. Parallel work overlaps in wall-clock time; sampled traces must be compared with aggregate metrics.

**Explain it back**

Check your understanding. Do not attach secrets or unnecessary personal data to spans. Keep attribute cardinality, access, sampling and retention within a deliberate observability budget. Here is a challenge. Two 200 ms spans run in parallel inside a 250 ms request. Is the request necessarily missing 150 ms? Pause before the answer. No. Parallel spans overlap, so their sum can exceed wall-clock request duration. Inspect start/end times and the critical path before inferring missing time. For an interview, discuss context propagation, critical paths and useful attributes. Say what you would measure, not only which tool you would buy.

### Official references

- [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)

- [OpenTelemetry concepts](https://opentelemetry.io/docs/concepts/)

## 42. Backups, restore drills and point-in-time recovery

6 · Reliability and operations

A backup is useful only if it can be restored into a correct working system. Replication handles some failures but also copies accidental deletes and corrupted logical changes.

### Before you start

Replication, transactions and disaster recovery objectives

### Goals

- Define recovery promises: A backup is useful only if it can be restored into a correct working system. Replication handles some failures but also copies accidental deletes and corrupted logical changes.

- Detect the bad change: Restore into an isolated environment, replay to the chosen point, validate booking counts and constraints, and choose a safe reconciliation/cutover plan for later legitimate writes.

- Practise: The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?

### Everyday picture

Photocopying today’s notebook onto a second desk helps if one desk burns. It does not help if both copies immediately receive the same wrong erasure. A dated archive helps, but you still need to find it, read it and rebuild the office before work resumes.

### Why this matters

A healthy replica is not an independent history. Recovery needs a stated data-loss target, a restoration-time target, protected backups and evidence from realistic drills.

### Engineering model

RPO is the maximum acceptable data loss expressed as a time objective; RTO is the restoration-time objective. Define the affected service and clock boundaries. A database restore duration alone excludes provisioning, validation, secrets and traffic cutover.

PostgreSQL-style point-in-time recovery uses a suitable base backup plus a continuous WAL archive to replay to a target. Missing required log segments can prevent recovery to that target. Backup credentials and keys must remain available when primary systems fail.

Keep recovery copies isolated according to threat and retention needs. Test restores, integrity, permissions and application invariants. Include accidental deletion, lost keys and a compromised production identity in the exercise, not only a failed disk.

### Worked estimate

An operator deletes bookings at 10:00. A valid base backup and continuous archived logs are available, and the desired recovery point is just before the deletion.

Copying 600 GB at a sustained 100 MB/second takes about 6,000 seconds, or 100 minutes, before log replay and validation. A 30-minute RTO needs a different tested recovery plan.

Restore into an isolated environment, replay to the chosen point, validate booking counts and constraints, and choose a safe reconciliation/cutover plan for later legitimate writes.

### Instructional sketch

```text
Drill checklist:
1. Provision isolated recovery target
2. Fetch base backup and required WAL
3. Recover to an explicit target time / transaction
4. Validate data and application invariants
5. Reconcile later writes; approve controlled cutover
6. Record measured RTO and achievable RPO
```

Operational outline, not a copy-paste restore command. Recovery settings and log compatibility are version-specific; rehearse with the deployed PostgreSQL version.

### Six-step walkthrough

**1. Define recovery promises**

Agree what data loss and service outage the business can tolerate. Name which workflows are included in the recovery clock.

Check: RPO + RTO

**2. Capture protected history**

Create a valid base backup and retain required logs in an isolated location. Replication is not a substitute for this history.

Check: Backup chain

**3. Detect the bad change**

Identify the destructive operation and desired recovery point. Stop unplanned writes that would complicate recovery decisions.

Check: Known target

**4. Restore separately**

Recover into an isolated target and keep the original for investigation. Do not overwrite the only surviving evidence.

Check: Isolated restore

**5. Validate the application**

Check invariants, permissions, keys and sample user workflows. File presence alone does not establish a successful restore.

Check: Correctness evidence

**6. Reconcile and resume**

Plan treatment of legitimate later writes and cut traffic over under controlled ownership. Record full elapsed time and gaps for the next drill.

Check: Measured recovery

### Predict before checking

The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?

Reference: No. A nightly backup alone can lose nearly a day of changes, and restore time is unknown without a drill. Continuous log protection or another strategy may meet the RPO, but the full provisioning, replay, validation and cutover must be timed to support the RTO.

### Misconception

A successful backup job proves the service can recover within its target.

Correction: Verify the entire restore chain and user workflow in timed drills; backup creation and service recovery are different outcomes.

### Practical task

Work it out on paper or in your own project

- The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?

- Write the assumptions and work through this example: Copying 600 GB at a sustained 100 MB/second takes about 6,000 seconds, or 100 minutes, before log replay and validation. A 30-minute RTO needs a different tested recovery plan.

- Compare your result with the worked solution, then change one assumption.

Expected: No. A nightly backup alone can lose nearly a day of changes, and restore time is unknown without a drill. Continuous log protection or another strategy may meet the RPO, but the full provisioning, replay, validation and cutover must be timed to support the RTO.

### Common mistakes

- A successful backup job proves the service can recover within its target.

- How would recovery work if the production identity or encryption key is compromised?

### Exercise

The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?

Hint: Create a valid base backup and retain required logs in an isolated location. Replication is not a substitute for this history.

Hint: Check invariants, permissions, keys and sample user workflows. File presence alone does not establish a successful restore.

Solution: No. A nightly backup alone can lose nearly a day of changes, and restore time is unknown without a drill. Continuous log protection or another strategy may meet the RPO, but the full provisioning, replay, validation and cutover must be timed to support the RTO.

### Interview questions

**Why can replication fail to protect against accidental deletion?**

A replica normally reproduces committed changes, including a valid but unwanted delete. Independent retained history can permit recovery before that change. You still need to reconcile legitimate later writes and validate the restored service.

Follow-up: How would recovery work if the production identity or encryption key is compromised?

**How would you investigate this failure: The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?**

No. A nightly backup alone can lose nearly a day of changes, and restore time is unknown without a drill. Continuous log protection or another strategy may meet the RPO, but the full provisioning, replay, validation and cutover must be timed to support the RTO.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why can replication fail to protect against accidental deletion?

**Practical:** The backup job reports success every night. Is that enough to promise a 15-minute RPO and 30-minute RTO?

**Advanced:** How would recovery work if the production identity or encryption key is compromised?

### Knowledge check

Which statement is the safest starting point for backups, restore drills and point-in-time recovery?

1. A successful backup job proves the service can recover within its target.

2. Adding more servers removes every correctness problem.

3. Verify the entire restore chain and user workflow in timed drills; backup creation and service recovery are different outcomes.

Answer: 3. Verify the entire restore chain and user workflow in timed drills; backup creation and service recovery are different outcomes.

### Official references

- [PostgreSQL: continuous archiving](https://www.postgresql.org/docs/current/continuous-archiving.html)

## 43. Disaster recovery

6 · Reliability and operations

Disaster recovery is a tested plan for restoring required service and data after a serious disruption. Define the acceptable recovery time and acceptable data-loss window, then prove your procedure can meet them.

### Before you start

Backup, restore and business operation

### Goals

- Define RTO and RPO

- find missing recovery dependencies

- measure a restore

### Everyday picture

A student keeps a second copy of schoolwork in another safe place and practises opening it on a different computer. Knowing a copy exists is not enough if it is unreadable, its password is lost or it takes days to find. Recovery is the complete ability to resume useful work.

### Why this matters

SeatSpot needs a response to regional loss, accidental deletion or corruption. Application replicas alone do not restore deleted orders or missing secrets/configuration.

### Engineering model

Recovery time objective (RTO) is the target time to restore required service; recovery point objective (RPO) is the acceptable data-loss window measured in time. State the business operation and how these targets are measured.

Choose backup/restore, pilot light, warm standby or an active multi-site design according to requirements and cost. Include infrastructure definitions, secrets recovery, dependencies, credentials, DNS, monitoring and people/runbooks, not just a database snapshot.

Perform restore drills in an isolated environment and validate actual data, integrity and application behavior. Replication can reproduce deletion/corruption, so backups and point-in-time recovery remain separate protections.

### Worked estimate

The business requires an illustrative RTO of 60 minutes and RPO of 15 minutes. Backups run every hour.

Hourly-only backups can leave nearly an hour of missing data, exceeding a 15-minute RPO. A 60-minute RTO also includes provisioning, restore, validation and traffic recovery, not just file download time.

Select a suitable backup/log capture strategy and rehearse the whole path. Targets are objectives; measured drill results establish whether the current plan meets them.

### Instructional sketch

```text
Recovery drill checklist:
1. Isolate recovery environment
2. Restore infrastructure, secrets and data
3. Verify counts, integrity and critical workflows
4. Measure recovery time and lost-data window
5. Record gaps and retest
```

A non-destructive planning checklist, not instructions to restore over a live production database. Real recovery needs approved environment-specific procedures.

### Six-step walkthrough

**1. Set recovery objectives**

Define how long the required user operation may be unavailable and how much recent data loss is acceptable. These are explicit business objectives, not product defaults.

Check: RTO and RPO

**2. Preserve recoverable state**

Capture suitable backups and change logs with recoverable keys and configuration. Live replication alone may copy deletion or corruption to every current replica.

Check: Protect data and dependencies

**3. Lose production**

A serious failure interrupts the production environment. Recovery needs an environment, permissions and an executable runbook, not merely a promise that a backup exists.

Check: Practice for a defined disaster

**4. Restore in isolation**

Rebuild required infrastructure and restore data in a safe environment. Include secrets, certificates, queues and other dependencies required for actual user workflows.

Check: Recover the full workload

**5. Validate before routing**

Query restored data and run correctness checks. A process reporting restore complete does not prove that bookings, ownership and payment reconciliation are usable.

Check: Integrity and workflow checks

**6. Measure and improve**

Restore traffic safely and compare measured end-to-end recovery and data loss with the objectives. Record gaps, improve the runbook and repeat the drill.

Check: Evidence, not assumption

### Predict before checking

Hourly-only backups are available. Do they satisfy a 15-minute recovery-point objective by themselves?

Reference: No. The missing-data window can approach an hour. Use a suitable capture/recovery strategy and prove it in a drill.

### Misconception

Replication replaces recovery backups.

Correction: Replication may reproduce corruption or deletion. Independent recovery points solve a different problem.

### Practical task

Plan a recovery drill on paper

- Set RTO to 60 minutes and RPO to 15 minutes.

- Budget provisioning, data restore, validation and traffic recovery.

- List credentials, dependencies and people needed to finish.

Expected: An existing backup is not proof of a usable recovery plan; measured restoration is the evidence.

### Common mistakes

- Confusing an RPO objective with a guarantee.

- Never testing a restore.

- Keeping every backup in the same compromised failure boundary.

### Exercise

A restore finishes in 40 minutes but application validation and routing take another 35. Does it meet a 60-minute RTO?

Hint: Measure usable service, not one step.

Hint: Include all recovery dependencies.

Solution: No: the measured end-to-end recovery is 75 minutes. Improve or revise the plan based on business requirements and repeat the drill.

### Interview questions

**How do you prove backups are useful?**

Restore them in isolation, query and validate data, run critical workflows and measure the full recovery time and achievable data-loss window.

Follow-up: Which credential or encryption key might prevent a restore?

**HA versus DR?**

High availability addresses defined ongoing service failures; disaster recovery restores service/data after a larger disruption. Their scopes can overlap, but replicas do not replace a tested restore plan.

Follow-up: What if accidental deletion replicates to every live copy?

### Practice depth

**Foundation:** Explain acceptable downtime and data-loss windows.

**Practical:** Choose a recovery strategy and measure the complete drill.

**Advanced:** Defend recovery/failback dependencies, secret access and data-integrity evidence.

### Knowledge check

RPO describes:

1. Acceptable data-loss time window

2. How many application replicas exist

3. The time taken by DNS lookup

Answer: 1. RTO concerns recovery duration; RPO concerns how far back recoverable data may be.

### Prerecorded video transcript

**Build an intuition**

Let us understand disaster recovery. A student keeps a second copy of schoolwork in another safe place and practises opening it on a different computer. Knowing a copy exists is not enough if it is unreadable, its password is lost or it takes days to find. Recovery is the complete ability to resume useful work. Disaster recovery is a tested plan for restoring required service and data after a serious disruption. Define the acceptable recovery time and acceptable data-loss window, then prove your procedure can meet them.

**Follow the normal path**

Follow the normal path. Define how long the required user operation may be unavailable and how much recent data loss is acceptable. These are explicit business objectives, not product defaults. Capture suitable backups and change logs with recoverable keys and configuration. Live replication alone may copy deletion or corruption to every current replica. SeatSpot needs a response to regional loss, accidental deletion or corruption. Application replicas alone do not restore deleted orders or missing secrets/configuration.

**Predict a failure**

Now change one condition. A serious failure interrupts the production environment. Recovery needs an environment, permissions and an executable runbook, not merely a promise that a backup exists. A common misunderstanding is this: Replication replaces recovery backups. Replication may reproduce corruption or deletion. Independent recovery points solve a different problem. Think about this. Hourly-only backups are available. Do they satisfy a 15-minute recovery-point objective by themselves? Pause the video and make your prediction. No. The missing-data window can approach an hour. Use a suitable capture/recovery strategy and prove it in a drill.

**Work through an example**

Let us reason with a concrete example. The business requires an illustrative RTO of 60 minutes and RPO of 15 minutes. Backups run every hour. Hourly-only backups can leave nearly an hour of missing data, exceeding a 15-minute RPO. A 60-minute RTO also includes provisioning, restore, validation and traffic recovery, not just file download time. Select a suitable backup/log capture strategy and rehearse the whole path. Targets are objectives; measured drill results establish whether the current plan meets them. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Rebuild required infrastructure and restore data in a safe environment. Include secrets, certificates, queues and other dependencies required for actual user workflows. Query restored data and run correctness checks. A process reporting restore complete does not prove that bookings, ownership and payment reconciliation are usable. When you try the practice task, look for this result. An existing backup is not proof of a usable recovery plan; measured restoration is the evidence.

**Explain it back**

Check your understanding. Restore traffic safely and compare measured end-to-end recovery and data loss with the objectives. Record gaps, improve the runbook and repeat the drill. Here is a challenge. A restore finishes in 40 minutes but application validation and routing take another 35. Does it meet a 60-minute RTO? Pause before the answer. No: the measured end-to-end recovery is 75 minutes. Improve or revise the plan based on business requirements and repeat the drill. For an interview, choose a recovery strategy and measure the complete drill. Say what you would measure, not only which tool you would buy.

### Official references

- [AWS recovery testing](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel_backing_up_data_periodic_recovery_testing_data.html)

- [Disaster recovery strategies](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)

## 44. Zero-downtime deployments

6 · Reliability and operations

A zero-downtime deployment aims to release a change without interrupting required user operations. Rolling or blue-green rollout helps, but database compatibility, readiness and connection draining are part of the design.

### Before you start

Readiness, old/new versions and schema compatibility

### Goals

- Trace a rollout

- budget extra capacity

- use expand/contract

### Everyday picture

A school repairs one classroom while students use another ready room. Moving students before the new room has desks causes disruption. Throwing away the old room key before every class moves makes rollback difficult. Old and new arrangements must coexist safely during the transition.

### Why this matters

SeatSpot must release a booking API while active users and old mobile clients remain. New code and old code may run simultaneously against the same data.

### Engineering model

Rolling deployment gradually replaces replicas; blue-green prepares a separate version then switches traffic; canaries expose a limited audience first. Each approach has different capacity and rollback requirements.

Readiness should mean the instance can serve intended traffic, not merely that its process started. Drain in-flight requests, close long-lived connections deliberately and allow graceful shutdown. Available spare capacity must cover the rollout.

Use expand/contract schema changes: introduce a compatible representation, migrate/backfill safely, switch readers/writers and only later remove old structures. Rolling back code does not undo an irreversible data migration.

### Worked estimate

Four replicas must remain available; one replacement is created before one old replica is removed.

The rollout temporarily needs capacity for five. If no spare capacity exists, readiness and rollout policy can stall. This simple count excludes node limits and dependency capacity.

Test old/new coexistence and rollback with real requests. Treat zero downtime as a measured release goal, not an unconditional Kubernetes flag.

### Instructional sketch

```text
# Deployment strategy fragment
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 0
    maxSurge: 1
# Also define readiness and graceful termination.
```

This fragment requires a complete Deployment and spare scheduling capacity. It does not guarantee database compatibility, successful probes or uninterrupted long-lived connections.

### Six-step walkthrough

**1. Serve the old version**

Visitors use the existing version while the next release is prepared. Establish user-visible metrics and rollback conditions before shifting traffic.

Check: Baseline behavior

**2. Start the replacement**

Create new capacity without immediately removing all old instances. Download, initialization and dependency setup take time and need spare resources.

Check: Surge needs headroom

**3. Check readiness**

The readiness gate verifies the instance can serve the intended request. A running process with missing dependencies should not receive normal traffic yet.

Check: Ready is more than started

**4. Shift traffic gradually**

Send a bounded share to the new version and drain old work deliberately. Monitor errors and latency for real user operations, not only process health.

Check: Old and new coexist

**5. Keep data compatible**

Both versions can access the database during rollout. Expand and migrate safely before removing fields or behavior the old version still needs.

Check: Expand, migrate, contract

**6. Validate rollback**

Stop or reverse traffic movement if the release violates its criteria. Code rollback cannot magically reverse incompatible or destructive data changes.

Check: Rollback includes data constraints

### Predict before checking

Old code still reads a column while new code deploys. Can you drop that column immediately?

Reference: No. Keep old/new versions compatible during coexistence and rollback. Remove obsolete structures only after the transition is proven safe.

### Misconception

maxUnavailable: 0 guarantees the whole application is correct.

Correction: It expresses a rollout constraint; readiness, data compatibility and spare capacity remain necessary.

### Practical task

Stage an expand/contract rollout

- Add a compatible new field without removing the old one.

- Migrate/backfill, switch readers/writers and monitor.

- Remove the obsolete representation in a later verified release.

Expected: Rolling back code does not automatically reverse a destructive data migration.

### Common mistakes

- Marking a pod ready before initialization is complete.

- Dropping a database column still read by the old version.

- Assuming code rollback reverses data changes.

### Exercise

Version B renames a database field and Version A still runs. What safer migration sequence can you use?

Hint: Make old and new versions compatible first.

Hint: Destructive cleanup belongs after migration and verification.

Solution: Expand with the new field, implement compatible reads/writes, backfill and validate, switch traffic/readers, then contract only when old users are gone. Plan failure/rollback at each step.

### Interview questions

**Why can rolling deployment still cause downtime?**

Bad readiness, insufficient headroom, incompatible contracts/schema, connection interruption or a shared dependency can break users while replicas appear available.

Follow-up: How do you test WebSockets or long-running jobs?

**Canary success metric?**

Compare user-visible errors, latency and correctness with a control, watch dependency saturation and use explicit rollback criteria. Small samples can hide rare failures.

Follow-up: Which operation would you validate for a ticket sale?

### Practice depth

**Foundation:** Explain replacing one ready replica at a time.

**Practical:** Discuss surge capacity, draining and compatible schemas.

**Advanced:** Defend canary evidence, irreversible migrations, long-lived requests and rollback limits.

### Knowledge check

maxUnavailable: 0 guarantees:

1. No possible user-visible failures

2. A desired rollout availability constraint, not complete application correctness

3. Automatic reversible schema migration

Answer: 2. Controller settings do not prove readiness, compatibility or dependency health.

### Prerecorded video transcript

**Build an intuition**

Let us understand zero-downtime deployments. A school repairs one classroom while students use another ready room. Moving students before the new room has desks causes disruption. Throwing away the old room key before every class moves makes rollback difficult. Old and new arrangements must coexist safely during the transition. A zero-downtime deployment aims to release a change without interrupting required user operations. Rolling or blue-green rollout helps, but database compatibility, readiness and connection draining are part of the design.

**Follow the normal path**

Follow the normal path. Visitors use the existing version while the next release is prepared. Establish user-visible metrics and rollback conditions before shifting traffic. Create new capacity without immediately removing all old instances. Download, initialization and dependency setup take time and need spare resources. SeatSpot must release a booking API while active users and old mobile clients remain. New code and old code may run simultaneously against the same data.

**Predict a failure**

Now change one condition. The readiness gate verifies the instance can serve the intended request. A running process with missing dependencies should not receive normal traffic yet. A common misunderstanding is this: maxUnavailable: 0 guarantees the whole application is correct. It expresses a rollout constraint; readiness, data compatibility and spare capacity remain necessary. Think about this. Old code still reads a column while new code deploys. Can you drop that column immediately? Pause the video and make your prediction. No. Keep old/new versions compatible during coexistence and rollback. Remove obsolete structures only after the transition is proven safe.

**Work through an example**

Let us reason with a concrete example. Four replicas must remain available; one replacement is created before one old replica is removed. The rollout temporarily needs capacity for five. If no spare capacity exists, readiness and rollout policy can stall. This simple count excludes node limits and dependency capacity. Test old/new coexistence and rollback with real requests. Treat zero downtime as a measured release goal, not an unconditional Kubernetes flag. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. Send a bounded share to the new version and drain old work deliberately. Monitor errors and latency for real user operations, not only process health. Both versions can access the database during rollout. Expand and migrate safely before removing fields or behavior the old version still needs. When you try the practice task, look for this result. Rolling back code does not automatically reverse a destructive data migration.

**Explain it back**

Check your understanding. Stop or reverse traffic movement if the release violates its criteria. Code rollback cannot magically reverse incompatible or destructive data changes. Here is a challenge. Version B renames a database field and Version A still runs. What safer migration sequence can you use? Pause before the answer. Expand with the new field, implement compatible reads/writes, backfill and validate, switch traffic/readers, then contract only when old users are gone. Plan failure/rollback at each step. For an interview, discuss surge capacity, draining and compatible schemas. Say what you would measure, not only which tool you would buy.

### Official references

- [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

## 45. Multi-region setup

6 · Reliability and operations

A multi-region design runs required components in more than one geographic region. It can support regional recovery or lower user latency, but distant data coordination adds latency, consistency and operational trade-offs.

### Before you start

Write owner, replication lag and network partition

### Goals

- Separate read/write topology

- preserve seat ownership

- plan failover and failback

### Everyday picture

A school keeps a working campus in another city. Classes can move after a local disaster, but both campuses must agree which student records are current. If both sell the last seat in the same bus independently, simply having two campuses creates a conflict instead of solving it.

### Why this matters

SeatSpot might serve public catalog reads near users in two regions while keeping seat reservation ownership in one write region. Choosing active-active writes requires an explicit conflict/coordination strategy, not merely deploying the same containers twice.

### Engineering model

Active-passive keeps one site serving while another can take over; active-active serves from multiple sites. These labels must be defined for each operation because reads and writes can have different topologies.

Synchronous cross-region coordination adds distance-dependent latency and can refuse work when required peers cannot communicate. Asynchronous replication allows lag and possible recent-data loss/conflicts after failure. During a partition, state the consistency/availability choice precisely rather than saying pick any two without conditions.

Plan routing, data placement, write fencing, regional dependency independence, failback and drills. A second region that depends on the first region secrets, database or control plane may not survive the failure you intended to tolerate.

### Worked estimate

Two regions can both see one remaining seat while cross-region communication is interrupted.

If both independently confirm the seat, availability was preserved but the uniqueness invariant was broken. Preventing that requires a single owner, coordinated decision or a product model that explicitly tolerates/reconciles conflict.

Keep authoritative seat allocation under a clear ownership/consistency rule. Use regional catalog caches separately and test failover and failback with realistic lag.

### Instructional sketch

```text
Public catalog: regional reads with bounded staleness
Seat allocation: one authoritative owner per seat
Failover: promote only after fencing old writer
Recovery: reconcile lag, route safely, test failback
```

A conceptual topology, not an automatic cloud failover script. The correct design depends on business invariants, supported storage guarantees and measured recovery requirements.

### Six-step walkthrough

**1. Define the regional goal**

Decide whether another region is for disaster recovery, nearby reads or active writes. Each operation can have different latency, availability and consistency requirements.

Check: Requirements before geography

**2. Copy suitable state**

Region A sends changes toward Region B. Asynchronous copying can lag; synchronous coordination adds waiting and depends on the communication path.

Check: Distance changes trade-offs

**3. Lose the connection**

The regions cannot communicate. Allowing both to confirm the same last seat independently can violate correctness even though both applications are running.

Check: Partition: choose write policy

**4. Fence and promote**

A safe failover establishes which writer owns new decisions and prevents the old writer from conflicting. Routing alone does not settle database ownership.

Check: One authoritative allocation

**5. Route and validate**

Direct eligible traffic to the recovery region and validate the actual booking workflow. Its capacity, credentials and dependencies must work independently enough for the failure scenario.

Check: Recovery is end to end

**6. Plan reconciliation and failback**

After recovery, reconcile lag and in-flight work before moving ownership back. Test both failover and failback instead of treating the first traffic switch as the whole plan.

Check: Operate the full lifecycle

### Predict before checking

Two disconnected regions each see the same last seat. Can both confirm it independently while preserving uniqueness?

Reference: No. Use a clear owner or coordinated decision, or choose a product model that explicitly accepts and reconciles conflicts.

### Misconception

Two regions automatically double availability with no trade-off.

Correction: Distant coordination adds latency and failure choices; shared dependencies can still fail both.

### Practical task

Compare regional booking designs

- Draw active-passive and active-active read paths.

- Mark the authoritative owner of each seat and simulate a partition.

- Explain promotion, fencing, lag and return to the original region.

Expected: A second region is useful only if required dependencies and recovery procedures survive the chosen regional failure.

### Common mistakes

- Calling two deployments an independent multi-region service.

- Ignoring conflicting writes and fencing.

- Promising zero latency or zero data loss without a supported guarantee.

### Exercise

Both regions can independently book the last seat during a partition. What requirement is missing?

Hint: Name the invariant first.

Hint: Decide who is allowed to confirm a write.

Solution: There is no safe authoritative allocation/coordination rule for the uniqueness requirement. Define ownership, fencing and the partition policy; refuse or defer some writes if necessary rather than double-sell.

### Interview questions

**How would you choose active-passive versus active-active?**

Start with regional failure, latency, data-loss and consistency requirements for each operation. Compare operating cost, recovery evidence and write conflict handling.

Follow-up: Can catalog reads and seat writes use different models?

**What makes failback hard?**

Data may diverge, clients may keep old routes and in-flight work may exist in both sites. Reconcile ownership/state and drain safely before routing back.

Follow-up: How do you prove the old writer cannot accept new writes?

### Practice depth

**Foundation:** Explain why a distant working copy can help.

**Practical:** Compare per-operation consistency, routing and recovery objectives.

**Advanced:** Defend ownership, fencing, partition behavior, failback and regional operating cost.

### Knowledge check

During a network partition, confirming the same last seat independently in both regions can:

1. Guarantee global uniqueness

2. Break the seat-allocation invariant

3. Eliminate reconciliation

Answer: 2. Write ownership and coordination are business correctness decisions, not consequences of adding a region.

### Prerecorded video transcript

**Build an intuition**

Let us understand multi-region setup. A school keeps a working campus in another city. Classes can move after a local disaster, but both campuses must agree which student records are current. If both sell the last seat in the same bus independently, simply having two campuses creates a conflict instead of solving it. A multi-region design runs required components in more than one geographic region. It can support regional recovery or lower user latency, but distant data coordination adds latency, consistency and operational trade-offs.

**Follow the normal path**

Follow the normal path. Decide whether another region is for disaster recovery, nearby reads or active writes. Each operation can have different latency, availability and consistency requirements. Region A sends changes toward Region B. Asynchronous copying can lag; synchronous coordination adds waiting and depends on the communication path. SeatSpot might serve public catalog reads near users in two regions while keeping seat reservation ownership in one write region. Choosing active-active writes requires an explicit conflict/coordination strategy, not merely deploying the same containers twice.

**Predict a failure**

Now change one condition. The regions cannot communicate. Allowing both to confirm the same last seat independently can violate correctness even though both applications are running. A common misunderstanding is this: Two regions automatically double availability with no trade-off. Distant coordination adds latency and failure choices; shared dependencies can still fail both. Think about this. Two disconnected regions each see the same last seat. Can both confirm it independently while preserving uniqueness? Pause the video and make your prediction. No. Use a clear owner or coordinated decision, or choose a product model that explicitly accepts and reconciles conflicts.

**Work through an example**

Let us reason with a concrete example. Two regions can both see one remaining seat while cross-region communication is interrupted. If both independently confirm the seat, availability was preserved but the uniqueness invariant was broken. Preventing that requires a single owner, coordinated decision or a product model that explicitly tolerates/reconciles conflict. Keep authoritative seat allocation under a clear ownership/consistency rule. Use regional catalog caches separately and test failover and failback with realistic lag. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A safe failover establishes which writer owns new decisions and prevents the old writer from conflicting. Routing alone does not settle database ownership. Direct eligible traffic to the recovery region and validate the actual booking workflow. Its capacity, credentials and dependencies must work independently enough for the failure scenario. When you try the practice task, look for this result. A second region is useful only if required dependencies and recovery procedures survive the chosen regional failure.

**Explain it back**

Check your understanding. After recovery, reconcile lag and in-flight work before moving ownership back. Test both failover and failback instead of treating the first traffic switch as the whole plan. Here is a challenge. Both regions can independently book the last seat during a partition. What requirement is missing? Pause before the answer. There is no safe authoritative allocation/coordination rule for the uniqueness requirement. Define ownership, fencing and the partition policy; refuse or defer some writes if necessary rather than double-sell. For an interview, compare per-operation consistency, routing and recovery objectives. Say what you would measure, not only which tool you would buy.

### Official references

- [AWS multi-region data trade-offs](https://docs.aws.amazon.com/prescriptive-guidance/latest/aws-multi-region-fundamentals/fundamental-2.html)

- [Disaster recovery strategies](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)

## 46. Authentication, authorization and tenant isolation

7 · Security

Authentication establishes who is calling. Authorization decides what that caller may do to a particular resource. A valid login never means access to every record.

### Before you start

HTTP, sessions and database predicates

### Goals

- Verify identity: Authentication establishes who is calling. Authorization decides what that caller may do to a particular resource. A valid login never means access to every record.

- Authorize this object: Resolve trusted tenant membership from verified identity, then fetch the booking only within that scope. Test cross-tenant requests and permission changes explicitly.

- Practise: A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?

### Everyday picture

An office badge identifies an employee, but it does not open every cupboard. A contractor may enter the building yet have no right to read payroll. Software must check both the badge and the requested room every time.

### Why this matters

An attacker can change a booking ID or tenant ID in a request. Resource access must be enforced on the server, including background jobs and live subscriptions.

### Engineering model

Validate credentials or tokens through the chosen identity system. For tokens, check issuer, audience, signature, expiry and accepted algorithms under the library’s documented contract. OAuth delegates access; OpenID Connect adds identity semantics for sign-in.

Use deny-by-default permissions. RBAC groups permissions by role; ABAC uses attributes; resource ownership adds object-specific rules. Scope database queries to the authorized tenant and action. An unguessable ID is not a permission check.

Keep service identities narrowly scoped, rotate secrets and audit sensitive actions without logging raw credentials. Re-check permissions when actions execute later: a queued job should not inherit unlimited power merely because a frontend created it.

### Worked estimate

A user from tenant A requests GET /bookings/812, but booking 812 belongs to tenant B. The user’s token is otherwise valid.

One missing tenant predicate can expose many rows regardless of whether there are 10 users or 10 million. This is a correctness boundary, not a throughput problem solved by a larger cluster.

Resolve trusted tenant membership from verified identity, then fetch the booking only within that scope. Test cross-tenant requests and permission changes explicitly.

### Instructional sketch

```text
SELECT id, status FROM bookings
WHERE id = $booking_id
  AND tenant_id = $verified_tenant_id;

// Still check the action-specific role or ownership policy.
// Never trust a tenant ID from the body without membership validation.
```

SQL shape for teaching. Row-level security can add defence in depth when configured correctly, but application identity, connection reuse and administrative bypass paths still need design.

### Six-step walkthrough

**1. Verify identity**

The edge or app validates the credential using the correct issuer and audience. Unverified token contents are not trusted claims.

Check: Authentication

**2. Resolve trusted scope**

Determine tenant membership and role from trusted policy. A caller-supplied tenant ID is a request, not proof.

Check: Tenant boundary

**3. Authorize this object**

Check the action against the actual resource. Reading, changing, sharing and deleting can have different permissions.

Check: Object + action

**4. Execute least privilege**

Use an application or worker identity that can perform only its intended tasks. Do not hand out broad database or bucket credentials.

Check: Service scope

**5. Audit without leakage**

Record who acted on what and the decision. Avoid raw tokens, passwords and sensitive payloads in telemetry.

Check: Safe audit

**6. Test permission loss**

Revoke a role and test API, cache, export and subscription paths. Permission changes must not leave an unbounded stale access path.

Check: Revocation drill

### Predict before checking

A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?

Reference: No. IDs can leak through logs, links or another endpoint. Authenticate the caller, resolve trusted tenant membership and authorize the requested action on that booking. Add negative tests where a valid user supplies another tenant’s valid UUID.

### Misconception

A valid JWT or a hard-to-guess ID authorizes every requested record.

Correction: Verify identity and enforce object-, tenant- and action-specific permission on every protected access path.

### Practical task

Work it out on paper or in your own project

- A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?

- Write the assumptions and work through this example: One missing tenant predicate can expose many rows regardless of whether there are 10 users or 10 million. This is a correctness boundary, not a throughput problem solved by a larger cluster.

- Compare your result with the worked solution, then change one assumption.

Expected: No. IDs can leak through logs, links or another endpoint. Authenticate the caller, resolve trusted tenant membership and authorize the requested action on that booking. Add negative tests where a valid user supplies another tenant’s valid UUID.

### Common mistakes

- A valid JWT or a hard-to-guess ID authorizes every requested record.

- How quickly will role revocation affect cached data and an already-open WebSocket subscription?

### Exercise

A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?

Hint: Determine tenant membership and role from trusted policy. A caller-supplied tenant ID is a request, not proof.

Hint: Record who acted on what and the decision. Avoid raw tokens, passwords and sensitive payloads in telemetry.

Solution: No. IDs can leak through logs, links or another endpoint. Authenticate the caller, resolve trusted tenant membership and authorize the requested action on that booking. Add negative tests where a valid user supplies another tenant’s valid UUID.

### Interview questions

**How would you isolate tenants in a shared application?**

Carry verified tenant scope through queries, cache keys, jobs, object keys and live subscriptions. Use least privilege and, where suitable, database row policies as defence in depth. Test cross-tenant reads and writes, not only successful requests.

Follow-up: How quickly will role revocation affect cached data and an already-open WebSocket subscription?

**How would you investigate this failure: A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?**

No. IDs can leak through logs, links or another endpoint. Authenticate the caller, resolve trusted tenant membership and authorize the requested action on that booking. Add negative tests where a valid user supplies another tenant’s valid UUID.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How would you isolate tenants in a shared application?

**Practical:** A booking ID is a UUID. Can you skip the ownership check because guessing it is difficult?

**Advanced:** How quickly will role revocation affect cached data and an already-open WebSocket subscription?

### Knowledge check

Which statement is the safest starting point for authentication, authorization and tenant isolation?

1. Adding more servers removes every correctness problem.

2. Verify identity and enforce object-, tenant- and action-specific permission on every protected access path.

3. A valid JWT or a hard-to-guess ID authorizes every requested record.

Answer: 2. Verify identity and enforce object-, tenant- and action-specific permission on every protected access path.

### Official references

- [OWASP: authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 47. TLS, encryption, passwords and secrets

7 · Security

Encryption protects bytes under a key, while identity and authorization decide who may use them. Protect transport, stored data, passwords and operational secrets with the appropriate separate mechanisms.

### Before you start

Authentication, trust boundaries and backup basics

### Goals

- Identify sensitive data: Encryption protects bytes under a key, while identity and authorization decide who may use them. Protect transport, stored data, passwords and operational secrets with the appropriate separate mechanisms.

- Use scoped credentials: Use managed key storage and documented recovery access, test key availability in drills, and log access decisions rather than raw secret values.

- Practise: A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?

### Everyday picture

A sealed delivery box protects contents on the road, but the warehouse still needs locks and a policy for who holds keys. Writing the key on the box defeats the seal. Encryption and secret management have the same dependence on handling and access policy.

### Why this matters

A private API can leak through logs, copied backups or an exposed signing key even when every browser connection uses HTTPS.

### Engineering model

TLS protects an authenticated transport connection when certificates and endpoints are verified correctly. It does not make the application’s input trustworthy, prevent SQL injection or protect plaintext after termination. Decide whether internal hops also need TLS and identity verification.

Use established password-hashing schemes with per-password salts and reviewed parameters; do not encrypt passwords for routine login or invent a custom hash. Use maintained libraries and an identity provider where appropriate. Rate limits and account recovery also affect credential security.

Encrypt stored data and backups when required, separate keys from data access, and rotate secrets with overlap and revocation plans. Keep secrets out of source, browser bundles, URLs and logs. Recovery must include access to the right keys without granting production identities unlimited backup power.

### Worked estimate

A database backup is copied to an isolated recovery account. Its encryption key is stored only on the application instance that later fails.

A 10 TB encrypted backup with no recoverable decryption key can yield zero usable restored data. Backup size and successful byte transfer do not establish recoverability.

Use managed key storage and documented recovery access, test key availability in drills, and log access decisions rather than raw secret values.

### Instructional sketch

```text
Client -- verified TLS --> edge -- authenticated secure hop --> app
App identity → secret manager → scoped DB credential
Backup identity → protected backup + separately controlled key access
Logs: request ID and outcome; never password or bearer token
```

Trust-boundary sketch. Select concrete cipher and password-hash settings from current maintained standards and library guidance rather than freezing them in a tutorial.

### Six-step walkthrough

**1. Identify sensitive data**

List credentials, personal fields and business secrets. Decide which paths and copies need protection, including exports and backups.

Check: Data inventory

**2. Protect the connection**

Verify the destination identity and use TLS on intended trust boundaries. Do not bypass certificate checks to silence an error.

Check: Transport security

**3. Use scoped credentials**

Fetch secrets through a controlled identity and restrict their use. A public frontend bundle cannot keep a private API key secret.

Check: Least privilege

**4. Protect stored copies**

Apply encryption and access policy to database, objects and backups. Keep key-management responsibility explicit.

Check: At-rest policy

**5. Rotate and observe**

Rotate credentials with a tested overlap period, revoke old ones and inspect authentication errors. Redact secrets in traces and debug snapshots.

Check: Rotation drill

**6. Test recovery and exposure**

Confirm backups can be decrypted by the recovery role, then exercise a compromised credential. Encryption is useful only with workable key lifecycle controls.

Check: Key lifecycle

### Predict before checking

A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?

Reference: No. Anyone who receives the browser bundle may inspect its contents. Revoke the exposed secret, remove it from the bundle and move privileged calls behind a server-side authorization boundary. HTTPS protects transit, not secrets intentionally delivered to the browser.

### Misconception

HTTPS or encryption at rest removes the need for authorization and key management.

Correction: Protect the bytes and separately control identities, permissions, secrets, logging and key recovery.

### Practical task

Work it out on paper or in your own project

- A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?

- Write the assumptions and work through this example: A 10 TB encrypted backup with no recoverable decryption key can yield zero usable restored data. Backup size and successful byte transfer do not establish recoverability.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Anyone who receives the browser bundle may inspect its contents. Revoke the exposed secret, remove it from the bundle and move privileged calls behind a server-side authorization boundary. HTTPS protects transit, not secrets intentionally delivered to the browser.

### Common mistakes

- HTTPS or encryption at rest removes the need for authorization and key management.

- How do you revoke an exposed signing key while keeping legitimate sessions and service traffic understandable?

### Exercise

A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?

Hint: Verify the destination identity and use TLS on intended trust boundaries. Do not bypass certificate checks to silence an error.

Hint: Rotate credentials with a tested overlap period, revoke old ones and inspect authentication errors. Redact secrets in traces and debug snapshots.

Solution: No. Anyone who receives the browser bundle may inspect its contents. Revoke the exposed secret, remove it from the bundle and move privileged calls behind a server-side authorization boundary. HTTPS protects transit, not secrets intentionally delivered to the browser.

### Interview questions

**Why should passwords be hashed with a dedicated password-hashing scheme?**

Routine login needs to verify a guess, not recover the original password. A suitable salted password hash limits offline guessing more appropriately than a fast general hash or reversible encryption. Use maintained guidance and libraries rather than custom cryptography.

Follow-up: How do you revoke an exposed signing key while keeping legitimate sessions and service traffic understandable?

**How would you investigate this failure: A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?**

No. Anyone who receives the browser bundle may inspect its contents. Revoke the exposed secret, remove it from the bundle and move privileged calls behind a server-side authorization boundary. HTTPS protects transit, not secrets intentionally delivered to the browser.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why should passwords be hashed with a dedicated password-hashing scheme?

**Practical:** A secret was placed in a frontend environment variable and bundled into JavaScript. Is it safe because the site uses HTTPS?

**Advanced:** How do you revoke an exposed signing key while keeping legitimate sessions and service traffic understandable?

### Knowledge check

Which statement is the safest starting point for tls, encryption, passwords and secrets?

1. Protect the bytes and separately control identities, permissions, secrets, logging and key recovery.

2. HTTPS or encryption at rest removes the need for authorization and key management.

3. Adding more servers removes every correctness problem.

Answer: 1. Protect the bytes and separately control identities, permissions, secrets, logging and key recovery.

### Official references

- [OWASP: password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

- [OWASP: secrets management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

## 48. Network segmentation

7 · Security

Network segmentation limits which systems may communicate across network boundaries. It reduces reachability and blast radius. It does not replace identity checks, encryption or resource-level authorization.

### Before you start

Source, destination, port and application authorization

### Goals

- Map required flows

- separate ingress/egress

- test allowed and denied paths

### Everyday picture

A school separates the public reception, classrooms and locked records room. A visitor can enter reception without getting a path to every room. A classroom door being reachable still does not authorize reading a student file. Network access and application permission remain different checks.

### Why this matters

SeatSpot public web traffic should not directly reach the orders database or administrative services. Booking may need a narrow database connection while an unrelated image worker does not.

### Engineering model

Map the required flows by source, destination, protocol and port. Apply least privilege and explicitly allow required DNS, monitoring and other dependencies. A deny rule that breaks name resolution can look like an application outage.

Kubernetes NetworkPolicy needs a network implementation that enforces it. Ingress and egress isolation are separate; namespace and pod selectors have specific semantics. Test actual allowed and denied connections from the relevant workloads.

Segmentation can limit lateral movement, but compromised allowed callers still need authentication/authorization boundaries. Protect management access, credentials and encrypted transport separately, and observe unexpected denied flows.

### Worked estimate

Only the booking workload should initiate the database application connection on its configured port.

A rule allowing the whole namespace may expose more callers than intended; a narrower pod selector can express the required source if labels and enforcement are trustworthy.

Test a permitted booking connection and a denied unrelated-worker connection. Also verify DNS and any cross-namespace behavior in the actual cluster.

### Instructional sketch

```text
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: database-ingress}
spec:
  podSelector: {matchLabels: {role: database}}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: {matchLabels: {role: booking}}
      ports: [{protocol: TCP, port: 5432}]
```

Example ingress policy within one namespace; it needs an enforcing network plugin and correct labels. It does not configure egress, TLS, database credentials or application ownership checks.

### Six-step walkthrough

**1. Map required flows**

The public client needs the web tier, which needs booking. Booking needs the database. Record required ports and dependencies before introducing isolation.

Check: Flow inventory

**2. Remove unnecessary paths**

The unrelated worker has no business requirement to contact the orders database. Blocking that path reduces reachability and potential blast radius.

Check: Least-privilege reachability

**3. Allow a narrow connection**

Permit the actual booking workload to use the configured database port. Broad namespace-wide rules may allow more callers than intended.

Check: Specific source and destination

**4. Verify enforcement**

A policy object is only configuration intent. The cluster network implementation must support and enforce it, and selectors must match the intended workloads.

Check: Test actual network behavior

**5. Keep identity checks**

An allowed TCP connection is not permission to read every order. Database credentials, encrypted transport and application ownership checks remain separate controls.

Check: Reachable is not authorized

**6. Test both directions**

Verify allowed traffic, denied traffic and necessary DNS/monitoring dependencies. Observe unexpected failures and refine the policy without silently opening everything.

Check: Positive and negative checks

### Predict before checking

A database port is reachable from a booking pod. Does that authorize every SQL operation?

Reference: No. Network reachability is one boundary. Database credentials and application resource authorization still matter.

### Misconception

NetworkPolicy automatically works in every Kubernetes cluster.

Correction: Enforcement depends on the network implementation and correct selector semantics.

### Practical task

Create an allow/deny matrix

- List booking → database and unrelated-worker → database.

- Specify protocol/port and trustworthy selectors.

- Test allowed and denied paths, including required DNS.

Expected: A supporting network implementation must actually enforce the policy; a YAML file alone proves nothing.

### Common mistakes

- Assuming a policy object guarantees enforcement.

- Blocking DNS or observability accidentally.

- Using network reachability instead of authorization.

### Exercise

A pod has a NetworkPolicy but unwanted traffic still reaches it. What do you verify?

Hint: Check the selected pods and applicable policy set.

Hint: Check whether the network implementation enforces the policy.

Solution: Verify enforcement support, labels/selectors, namespace semantics, ingress/egress direction and other allowed rules. Test from the real source workload rather than only inspecting YAML.

### Interview questions

**How would you design segmentation?**

Inventory required flows, default-deny where appropriate, allow narrow dependencies, test both success and denial, and observe effects. Keep identity and application permissions separate.

Follow-up: How do you avoid blocking DNS?

**Is a private subnet enough?**

No. Routing and network placement are one boundary. Credentials, application authorization, transport protection and management controls still matter.

Follow-up: What can a compromised allowed client still attempt?

### Practice depth

**Foundation:** Explain reducing unnecessary reachability.

**Practical:** Discuss ingress, egress, DNS and actual connection tests.

**Advanced:** Defend lateral-movement limits, workload identity, encrypted transport and policy rollout.

### Knowledge check

NetworkPolicy enforcement requires:

1. Only saving YAML

2. A supporting network implementation and correct selectors/rules

3. Removing database authorization

Answer: 2. Intent and actual enforced network behavior must be verified.

### Prerecorded video transcript

**Build an intuition**

Let us understand network segmentation. A school separates the public reception, classrooms and locked records room. A visitor can enter reception without getting a path to every room. A classroom door being reachable still does not authorize reading a student file. Network access and application permission remain different checks. Network segmentation limits which systems may communicate across network boundaries. It reduces reachability and blast radius. It does not replace identity checks, encryption or resource-level authorization.

**Follow the normal path**

Follow the normal path. The public client needs the web tier, which needs booking. Booking needs the database. Record required ports and dependencies before introducing isolation. The unrelated worker has no business requirement to contact the orders database. Blocking that path reduces reachability and potential blast radius. SeatSpot public web traffic should not directly reach the orders database or administrative services. Booking may need a narrow database connection while an unrelated image worker does not.

**Predict a failure**

Now change one condition. Permit the actual booking workload to use the configured database port. Broad namespace-wide rules may allow more callers than intended. A common misunderstanding is this: NetworkPolicy automatically works in every Kubernetes cluster. Enforcement depends on the network implementation and correct selector semantics. Think about this. A database port is reachable from a booking pod. Does that authorize every SQL operation? Pause the video and make your prediction. No. Network reachability is one boundary. Database credentials and application resource authorization still matter.

**Work through an example**

Let us reason with a concrete example. Only the booking workload should initiate the database application connection on its configured port. A rule allowing the whole namespace may expose more callers than intended; a narrower pod selector can express the required source if labels and enforcement are trustworthy. Test a permitted booking connection and a denied unrelated-worker connection. Also verify DNS and any cross-namespace behavior in the actual cluster. These figures are teaching examples, not production guarantees.

**Choose and apply**

Turn the idea into a design decision. A policy object is only configuration intent. The cluster network implementation must support and enforce it, and selectors must match the intended workloads. An allowed TCP connection is not permission to read every order. Database credentials, encrypted transport and application ownership checks remain separate controls. When you try the practice task, look for this result. A supporting network implementation must actually enforce the policy; a YAML file alone proves nothing.

**Explain it back**

Check your understanding. Verify allowed traffic, denied traffic and necessary DNS/monitoring dependencies. Observe unexpected failures and refine the policy without silently opening everything. Here is a challenge. A pod has a NetworkPolicy but unwanted traffic still reaches it. What do you verify? Pause before the answer. Verify enforcement support, labels/selectors, namespace semantics, ingress/egress direction and other allowed rules. Test from the real source workload rather than only inspecting YAML. For an interview, discuss ingress, egress, DNS and actual connection tests. Say what you would measure, not only which tool you would buy.

### Official references

- [Kubernetes NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/)

## 49. The design blueprint: from question to defended solution

8 · Design workshop

Use a repeatable design process: clarify the problem, estimate the pressures, draw the smallest working data path, then test its decisions against failures and trade-offs.

### Before you start

Requirements and estimation; storage, queues and failure basics

### Goals

- Clarify the problem: Use a repeatable design process: clarify the problem, estimate the pressures, draw the smallest working data path, then test its decisions against failures and trade-offs.

- Define APIs and data: Spend the deep dive on atomic holds, payment uncertainty and burst admission, rather than drawing a recommendation service outside the agreed scope.

- Practise: You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?

### Everyday picture

An architect first asks what a house must do, checks the site and loads, sketches the structure, and tests safety and cost. Drawing an impressive roof before checking the foundation is risky. A system diagram also needs requirements and calculations behind it.

### Why this matters

A strong interview answer is a sequence of justified decisions. A strong real-world design also leaves records of assumptions, ownership and tests so another engineer can challenge or implement it.

### Engineering model

Step 1: scope. Name users, top actions and non-goals. Separate functional requirements from latency, availability, durability, privacy and cost needs. Write invariants and ask which outcomes may be stale or pending.

Step 2: estimate. Calculate traffic, peaks, bytes, retention and hotspot distribution with units. Step 3: model. Define APIs, keys, state transitions and the authoritative path before adding a cache or queue. Trace one successful request completely.

Step 4: challenge. Deep-dive into the most important bottleneck or invariant. Walk through a timeout, duplicate, crash and recovery. Compare at least two options, state operational evidence, and summarize remaining risks. Expand only where requirements justify it.

### Worked estimate

Design a ticket service in a 45-minute practice session. The interviewer cares most about one seat not being confirmed twice during a flash sale.

An illustrative timebox is 5 minutes for scope, 5 for estimates, 12 for the initial model, 18 for deep dives and 5 for recap. Adapt to the interviewer rather than treating this as an exam rule.

Spend the deep dive on atomic holds, payment uncertainty and burst admission, rather than drawing a recommendation service outside the agreed scope.

### Instructional sketch

```text
Design record
- Users, actions, non-goals
- Invariants and quality targets
- Estimates with assumptions and units
- APIs + data ownership + normal request trace
- One bottleneck, one failure, two options
- Chosen trade-off + evidence + open questions
```

A reusable worksheet. Fill it with system-specific facts; writing the headings alone is not a design.

### Six-step walkthrough

**1. Clarify the problem**

Ask whether seats are assigned, how holds expire and what confirmation means. Name features deliberately excluded from the first design.

Check: Scope

**2. Estimate the pressure**

Calculate browsing and booking separately. Model the sale burst and the hottest show, not only daily totals.

Check: Scale

**3. Define APIs and data**

Sketch booking identity, seat ownership, hold expiry and operation status. Choose the transaction that protects the core invariant.

Check: Contract

**4. Trace a normal request**

Follow a seat claim through validation, atomic hold, payment status and confirmation. Show when the user may trust the answer.

Check: Happy path

**5. Break one boundary**

Lose the payment reply after success. Explain pending state, identity reuse, reconciliation and what the customer sees.

Check: Failure deep dive

**6. Defend and summarize**

Compare the selected design with a plausible alternative. Explain the cost, limit and test that would cause the team to revisit the choice.

Check: Trade-off + evidence

### Predict before checking

You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?

Reference: No. Trace the most important failure against the invariant, explain the user-visible outcome and recovery evidence, then summarize trade-offs and open risks. A small design with understood failure semantics is more defensible than a large unexplained diagram.

### Misconception

A complete design interview answer is a diagram containing every popular component.

Correction: Tie every component and guarantee to a requirement, and defend one complete success and failure path.

### Practical task

Work it out on paper or in your own project

- You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?

- Write the assumptions and work through this example: An illustrative timebox is 5 minutes for scope, 5 for estimates, 12 for the initial model, 18 for deep dives and 5 for recap. Adapt to the interviewer rather than treating this as an exam rule.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Trace the most important failure against the invariant, explain the user-visible outcome and recovery evidence, then summarize trade-offs and open risks. A small design with understood failure semantics is more defensible than a large unexplained diagram.

### Common mistakes

- A complete design interview answer is a diagram containing every popular component.

- Which design decision would change first if the team, geography or traffic changed by an order of magnitude?

### Exercise

You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?

Hint: Calculate browsing and booking separately. Model the sale burst and the hottest show, not only daily totals.

Hint: Lose the payment reply after success. Explain pending state, identity reuse, reconciliation and what the customer sees.

Solution: No. Trace the most important failure against the invariant, explain the user-visible outcome and recovery evidence, then summarize trade-offs and open risks. A small design with understood failure semantics is more defensible than a large unexplained diagram.

### Interview questions

**How do you handle an ambiguous design prompt?**

Ask focused questions, state assumptions and negotiate a scope. Then proceed with a small coherent design while keeping uncertain decisions visible. Do not silently assume global scale, zero data loss or unlimited budget.

Follow-up: Which design decision would change first if the team, geography or traffic changed by an order of magnitude?

**How would you investigate this failure: You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?**

No. Trace the most important failure against the invariant, explain the user-visible outcome and recovery evidence, then summarize trade-offs and open risks. A small design with understood failure semantics is more defensible than a large unexplained diagram.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How do you handle an ambiguous design prompt?

**Practical:** You have five minutes left and have not discussed failures. Should you add more boxes to the diagram?

**Advanced:** Which design decision would change first if the team, geography or traffic changed by an order of magnitude?

### Knowledge check

Which statement is the safest starting point for the design blueprint: from question to defended solution?

1. Adding more servers removes every correctness problem.

2. Tie every component and guarantee to a requirement, and defend one complete success and failure path.

3. A complete design interview answer is a diagram containing every popular component.

Answer: 2. Tie every component and guarantee to a requirement, and defend one complete success and failure path.

### Official references

- [Google SRE: reliable product launches](https://sre.google/sre-book/reliable-product-launches/)

## 50. Design a URL shortener

9 · Complete case studies

Users create a short alias for an HTTP or HTTPS URL and later redirect through that alias. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Users create a short alias for an HTTP or HTTPS URL and later redirect through that alias. An active alias identifies one intended destination; it must not silently change because two creators collide. Include expiry, ownership and abuse reporting. Keep advertising, recommendation and global analytics outside the first release. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The read/write ratio is about 100:1, and a single popular alias can dominate traffic. Cache hit rate and per-key load matter more than the size of the creator API fleet. A mutable or revoked alias introduces cache freshness and abuse-response constraints.

### 1. Understand the problem and define the scope

Users create a short alias for an HTTP or HTTPS URL and later redirect through that alias. An active alias identifies one intended destination; it must not silently change because two creators collide. Include expiry, ownership and abuse reporting. Keep advertising, recommendation and global analytics outside the first release.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

### 2. Estimate scale and identify bottlenecks

Assume 1 million new links/day, 100 million redirects/day, 500 bytes of raw metadata/link and 365-day retention. Creates average about 11.6/s; redirects about 1,157/s. At an assumed 10× read peak, plan about 11,574 redirects/s. Raw metadata is about 182.5 GB before indexes and copies. Seven base62 characters offer 62^7 ≈ 3.52 trillion strings, but random collisions still require handling.

The read/write ratio is about 100:1, and a single popular alias can dominate traffic. Cache hit rate and per-key load matter more than the size of the creator API fleet. A mutable or revoked alias introduces cache freshness and abuse-response constraints.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Creation validates the destination and atomically inserts a unique alias with the command identity. If a generated alias collides, retry a bounded number of new candidates rather than overwriting. Redirect first checks a bounded cache, then the authoritative store on a miss. Return an explicitly chosen redirect status: permanent caching can obstruct later edits or blocking, so mutable links often need a temporary or controlled-cache policy. Analytics must be asynchronous and must not block the redirect. Do not fetch arbitrary destination URLs on the server without a separate SSRF-safe design.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /links | Authenticated create with destination, optional expiry and stable command identity; return alias or a conflict. |
| GET | /{alias} | Resolve an active alias and return the chosen redirect status and Location; expired or blocked aliases do not redirect. |
| DELETE | /links/{alias} | Owner-authorized revoke; make propagation and cache invalidation policy explicit. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Link | alias PK, destination, owner_id, created_at, expires_at, status, version | Unique alias; validate destination scheme and bound URL length. |
| CreateCommand | owner_id + key UNIQUE, payload_hash, link_id, outcome | Concurrent retries resolve to the same creation result. |
| ClickEvent | event_id, alias, coarse timestamp | Optional async analytics with privacy and retention policy. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Alias generation | Random aliases never collide, so a uniqueness check is unnecessary. | Enforce a unique key and retry bounded collisions; choose sequential/base62 IDs only after considering predictability and enumeration. |
| Read path | Send every redirect and analytics write through one transaction. | Cache hot active mappings with expiry/version handling and enqueue optional click data independently. |
| Revocation | A cached redirect can remain valid forever. | Bound caching and define how blocks or changes reach edge and browser caches; sensitive revocation may require a live check. |

### 5. Defend the final design and test failures

Begin with one application, a database with unique aliases and an optional cache once reads justify it. Use per-tenant creation quotas and destination policy to reduce abuse. Measure redirect success, p99, cache misses, collision retries and block-propagation delay. Expand reads separately from the alias authority; never let two writers overwrite the same key independently.

If the cache fails, protect the database with bounded fallback and admission control instead of opening unlimited reads. If a create reply is lost, replay the same command identity. A deleted alias cached at an edge can continue redirecting until invalidated or expired, so the revocation promise must match the actual cache contract. Audit access to destination and owner data without storing unnecessary click identities.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Users create a short alias for an HTTP or HTTPS URL and later redirect through that alias. An active alias identifies one intended destination; it must not silently change because two creators collide. Include expiry, ownership and abuse reporting. Keep advertising, recommendation and global analytics outside the first release.

Creation validates the destination and atomically inserts a unique alias with the command identity. If a generated alias collides, retry a bounded number of new candidates rather than overwriting. Redirect first checks a bounded cache, then the authoritative store on a miss. Return an explicitly chosen redirect status: permanent caching can obstruct later edits or blocking, so mutable links often need a temporary or controlled-cache policy. Analytics must be asynchronous and must not block the redirect. Do not fetch arbitrary destination URLs on the server without a separate SSRF-safe design.

If the cache fails, protect the database with bounded fallback and admission control instead of opening unlimited reads. If a create reply is lost, replay the same command identity. A deleted alias cached at an edge can continue redirecting until invalidated or expired, so the revocation promise must match the actual cache contract. Audit access to destination and owner data without storing unnecessary click identities.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 1 million new links/day, 100 million redirects/day, 500 bytes of raw metadata/link and 365-day retention. Creates average about 11.6/s; redirects about 1,157/s. At an assumed 10× read peak, plan about 11,574 redirects/s. Raw metadata is about 182.5 GB before indexes and copies. Seven base62 characters offer 62^7 ≈ 3.52 trillion strings, but random collisions still require handling.

Begin with one application, a database with unique aliases and an optional cache once reads justify it. Use per-tenant creation quotas and destination policy to reduce abuse. Measure redirect success, p99, cache misses, collision retries and block-propagation delay. Expand reads separately from the alias authority; never let two writers overwrite the same key independently.

### Instructional sketch

```text
INSERT INTO links (alias, destination, owner_id, status)
VALUES ($1, $2, $3, 'active')
ON CONFLICT (alias) DO NOTHING
RETURNING alias;
-- Zero rows: choose another candidate; never overwrite the destination.
```

The database arbitrates collisions. Persist command identity in the same transaction in a full implementation, and distinguish expiry from missing or blocked outcomes.

### Six-step walkthrough

**1. Create an alias**

Validate the URL and caller. A unique insert chooses the alias owner; a collision cannot overwrite another destination.

Check: Unique insert

**2. Resolve a short link**

The browser requests one alias. A cache may answer only within the chosen expiry and revocation policy.

Check: Hot-key read

**3. Read the authoritative mapping**

On a miss, read active status, expiry and destination, then populate a bounded cache if policy allows.

Check: Status + version

**4. Return the redirect**

Return Location with deliberate cache semantics. The browser follows the destination; the service need not fetch arbitrary destination bytes.

Check: Redirect contract

**5. Record optional analytics**

Publish click information outside the critical redirect path. A failed analytics consumer must not make every redirect fail.

Check: Async reporting

**6. Revoke and observe**

Block an abusive alias and invalidate or expire derived mappings. Measure actual propagation rather than assuming instant cache deletion.

Check: Revocation delay

### Predict before checking

An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

Reference: You cannot promise immediate global blocking with an unrevocable one-hour cache. Shorten the cache window, implement and verify invalidation where available, or add a live block check for the required risk. Include browser caching in the contract. Test by warming a cache, blocking the alias and measuring when each path stops redirecting.

### Misconception

Random aliases never collide, so a uniqueness check is unnecessary.

Correction: Enforce a unique key and retry bounded collisions; choose sequential/base62 IDs only after considering predictability and enumeration.

### Practical task

Work it out on paper or in your own project

- An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

- Write the assumptions and work through this example: Assume 1 million new links/day, 100 million redirects/day, 500 bytes of raw metadata/link and 365-day retention. Creates average about 11.6/s; redirects about 1,157/s. At an assumed 10× read peak, plan about 11,574 redirects/s. Raw metadata is about 182.5 GB before indexes and copies. Seven base62 characters offer 62^7 ≈ 3.52 trillion strings, but random collisions still require handling.

- Compare your result with the worked solution, then change one assumption.

Expected: You cannot promise immediate global blocking with an unrevocable one-hour cache. Shorten the cache window, implement and verify invalidation where available, or add a live block check for the required risk. Include browser caching in the contract. Test by warming a cache, blocking the alias and measuring when each path stops redirecting.

### Common mistakes

- Random aliases never collide, so a uniqueness check is unnecessary.

- How would an emergency block propagate through CDN, application cache and browser caches?

### Exercise

An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

Hint: The browser requests one alias. A cache may answer only within the chosen expiry and revocation policy.

Hint: Publish click information outside the critical redirect path. A failed analytics consumer must not make every redirect fail.

Solution: You cannot promise immediate global blocking with an unrevocable one-hour cache. Shorten the cache window, implement and verify invalidation where available, or add a live block check for the required risk. Include browser caching in the contract. Test by warming a cache, blocking the alias and measuring when each path stops redirecting.

### Interview questions

**Why is a large alias namespace not enough to guarantee uniqueness?**

Capacity is the number of possible strings, while collisions are events when creators choose the same string. A large random namespace makes collisions uncommon, not impossible. Use a unique insert and bounded retry, and also distinguish a replayed create from a genuinely new link.

Follow-up: How would an emergency block propagate through CDN, application cache and browser caches?

**How would you investigate this failure: An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?**

You cannot promise immediate global blocking with an unrevocable one-hour cache. Shorten the cache window, implement and verify invalidation where available, or add a live block check for the required risk. Include browser caching in the contract. Test by warming a cache, blocking the alias and measuring when each path stops redirecting.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why is a large alias namespace not enough to guarantee uniqueness?

**Practical:** An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

**Advanced:** How would an emergency block propagate through CDN, application cache and browser caches?

### Knowledge check

Which statement is the safest starting point for design a url shortener?

1. Random aliases never collide, so a uniqueness check is unnecessary.

2. Adding more servers removes every correctness problem.

3. Enforce a unique key and retry bounded collisions; choose sequential/base62 IDs only after considering predictability and enumeration.

Answer: 3. Enforce a unique key and retry bounded collisions; choose sequential/base62 IDs only after considering predictability and enumeration.

### Official references

- [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110)

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

## 51. Design a ticket-booking system

9 · Complete case studies

Customers browse shows, hold assigned seats for a short period, pay and receive confirmation. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Customers browse shows, hold assigned seats for a short period, pay and receive confirmation. At most one confirmed booking owns a given (show, seat). A hold is temporary and a payment timeout is not proof of failure. Exclude resale and seat recommendations from the first design. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The seat decision is a contention problem on a hot key, not just a high total request count. A cached seating map can be stale. The authoritative conditional transition must decide whether a hold still owns the seat when payment completes.

### 1. Understand the problem and define the scope

Customers browse shows, hold assigned seats for a short period, pay and receive confirmation. At most one confirmed booking owns a given (show, seat). A hold is temporary and a payment timeout is not proof of failure. Exclude resale and seat recommendations from the first design.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

### 2. Estimate scale and identify bottlenecks

Assume a launch burst of 20,000 browsers, each refreshing every 5 seconds: about 4,000 browse requests/s. Booking attempts peak at 100/s for ten minutes: 60,000 attempts. One hot show can receive most of them. A chosen hold duration of 5 minutes at 100 successful holds/s would reach 30,000 active holds if seats existed; actual seat capacity bounds success.

The seat decision is a contention problem on a hot key, not just a high total request count. A cached seating map can be stale. The authoritative conditional transition must decide whether a hold still owns the seat when payment completes.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

A browse request may use cached availability, but a hold request uses the database’s clock and atomic seat transitions. For a group of seats, lock or update them in a consistent order within one transaction and roll back if the whole group cannot be obtained. Commit a pending booking before external payment work. Use one provider intent/command identity, then process signed provider results idempotently. Confirm only if the hold or its fenced checkout transition still owns the seats. Expiry and late payment need a written refund or reconciliation policy, not a silent second sale.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /shows/{show}/holds | Stable command key; requested seats; return hold ID and server expiry, or conflict. |
| POST | /holds/{id}/checkout | Create or resume one payment intent for the authorized hold; return pending/confirmed status. |
| GET | /bookings/{id} | Owner-authorized durable outcome; never derive confirmation from a browser timer. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| ShowSeat | (show_id, seat_id) PK, state, hold_id, expires_at, version | One authoritative seat row; claim and confirmation are conditional transitions. |
| Booking | id PK, user_id, hold_id, status, payment_ref UNIQUE | Pending is a real state; confirmation requires valid ownership and payment policy. |
| Outbox | event_id PK, booking_id, type, payload, published_at | Commit booking change and downstream event together. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Seat authority | A Redis expiry or browser countdown alone guarantees no double booking. | Enforce ownership in the authoritative transactional store; a cache or countdown is a view of the rule. |
| Payment | A network timeout means payment failed, so start another charge. | Persist pending outcome, reuse identity and reconcile before deciding whether to confirm or refund. |
| Flash sale | Allow every request into an unbounded database queue. | Use admission limits or a waiting room, bounded retries and per-show monitoring; fairness requires an explicit policy. |

### 5. Defend the final design and test failures

A first version can use PostgreSQL transactions, bounded app replicas and an outbox worker. Add a cache for show descriptions and safe browse views. Separate browse SLOs from confirmation correctness. Track conflicting claims, active/expired holds, pending-payment age, provider reconciliation and overbooking invariant checks. A regional failover must fence the old seat writer before the new writer confirms seats.

Exercise the race between expiry and payment completion. A client clock is never the expiry authority. A late success after seats are released cannot simply reconfirm a seat now owned by someone else; reconcile and compensate under a visible policy. Duplicate provider callbacks must converge to one state. Restore drills should verify booking ownership and payment references, not merely row counts.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Customers browse shows, hold assigned seats for a short period, pay and receive confirmation. At most one confirmed booking owns a given (show, seat). A hold is temporary and a payment timeout is not proof of failure. Exclude resale and seat recommendations from the first design.

A browse request may use cached availability, but a hold request uses the database’s clock and atomic seat transitions. For a group of seats, lock or update them in a consistent order within one transaction and roll back if the whole group cannot be obtained. Commit a pending booking before external payment work. Use one provider intent/command identity, then process signed provider results idempotently. Confirm only if the hold or its fenced checkout transition still owns the seats. Expiry and late payment need a written refund or reconciliation policy, not a silent second sale.

Exercise the race between expiry and payment completion. A client clock is never the expiry authority. A late success after seats are released cannot simply reconfirm a seat now owned by someone else; reconcile and compensate under a visible policy. Duplicate provider callbacks must converge to one state. Restore drills should verify booking ownership and payment references, not merely row counts.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume a launch burst of 20,000 browsers, each refreshing every 5 seconds: about 4,000 browse requests/s. Booking attempts peak at 100/s for ten minutes: 60,000 attempts. One hot show can receive most of them. A chosen hold duration of 5 minutes at 100 successful holds/s would reach 30,000 active holds if seats existed; actual seat capacity bounds success.

A first version can use PostgreSQL transactions, bounded app replicas and an outbox worker. Add a cache for show descriptions and safe browse views. Separate browse SLOs from confirmation correctness. Track conflicting claims, active/expired holds, pending-payment age, provider reconciliation and overbooking invariant checks. A regional failover must fence the old seat writer before the new writer confirms seats.

### Instructional sketch

```text
UPDATE show_seat
SET state = 'held', hold_id = $hold, expires_at = $expiry
WHERE show_id = $show AND seat_id = $seat
  AND (state = 'available' OR (state = 'held' AND expires_at <= now()))
RETURNING seat_id;
-- Confirm later only with the expected hold_id and checkout state.
```

Illustrates a single-seat claim. Multi-seat atomicity, transaction retry, stable operation records and late-payment handling must be added; inspect returned rows before reporting success.

### Six-step walkthrough

**1. Browse a snapshot**

Show descriptions and an availability view can be cached. Tell the learner that seeing green is not ownership of a seat.

Check: Browse only

**2. Claim atomically**

Validate the user and perform one conditional seat transition with an operation identity. Competing claims cannot both win.

Check: Hold owner

**3. Persist pending checkout**

Store the booking and payment work before contacting the provider. Record server expiry and the intended next state.

Check: Pending is durable

**4. Send one payment intent**

The worker sends a stable provider identity. Duplicate attempts follow the provider contract and do not invent a fresh charge.

Check: Idempotent boundary

**5. Handle an uncertain reply**

A lost reply leaves payment pending. Query or reconcile the existing intent; do not assume failure and release promises blindly.

Check: Unknown outcome

**6. Confirm or compensate**

Apply the result only to the expected ownership state. If the hold has genuinely lost ownership, use the documented refund/reconciliation path.

Check: Invariant preserved

### Predict before checking

A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

Reference: Keep the seat invariant. Do not confirm the late payment against a different owner. Record the provider result, transition the old booking to a visible reconciliation state and refund or apply the documented compensation policy idempotently. Test expiry, reassignment and the late callback in a deterministic interleaving.

### Misconception

A Redis expiry or browser countdown alone guarantees no double booking.

Correction: Enforce ownership in the authoritative transactional store; a cache or countdown is a view of the rule.

### Practical task

Work it out on paper or in your own project

- A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

- Write the assumptions and work through this example: Assume a launch burst of 20,000 browsers, each refreshing every 5 seconds: about 4,000 browse requests/s. Booking attempts peak at 100/s for ten minutes: 60,000 attempts. One hot show can receive most of them. A chosen hold duration of 5 minutes at 100 successful holds/s would reach 30,000 active holds if seats existed; actual seat capacity bounds success.

- Compare your result with the worked solution, then change one assumption.

Expected: Keep the seat invariant. Do not confirm the late payment against a different owner. Record the provider result, transition the old booking to a visible reconciliation state and refund or apply the documented compensation policy idempotently. Test expiry, reassignment and the late callback in a deterministic interleaving.

### Common mistakes

- A Redis expiry or browser countdown alone guarantees no double booking.

- How will you fence the old region and reconcile payment outcomes during a regional failover?

### Exercise

A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

Hint: Validate the user and perform one conditional seat transition with an operation identity. Competing claims cannot both win.

Hint: A lost reply leaves payment pending. Query or reconcile the existing intent; do not assume failure and release promises blindly.

Solution: Keep the seat invariant. Do not confirm the late payment against a different owner. Record the provider result, transition the old booking to a visible reconciliation state and refund or apply the documented compensation policy idempotently. Test expiry, reassignment and the late callback in a deterministic interleaving.

### Interview questions

**Why is a seat map not enough to decide a booking?**

The map is a snapshot and may already be stale when a customer clicks. Only an atomic transition at the seat authority can grant ownership. Cache the display if useful, then handle the conflict honestly when a claim loses.

Follow-up: How will you fence the old region and reconcile payment outcomes during a regional failover?

**How would you investigate this failure: A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?**

Keep the seat invariant. Do not confirm the late payment against a different owner. Record the provider result, transition the old booking to a visible reconciliation state and refund or apply the documented compensation policy idempotently. Test expiry, reassignment and the late callback in a deterministic interleaving.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why is a seat map not enough to decide a booking?

**Practical:** A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

**Advanced:** How will you fence the old region and reconcile payment outcomes during a regional failover?

### Knowledge check

Which statement is the safest starting point for design a ticket-booking system?

1. Adding more servers removes every correctness problem.

2. Enforce ownership in the authoritative transactional store; a cache or countdown is a view of the rule.

3. A Redis expiry or browser countdown alone guarantees no double booking.

Answer: 2. Enforce ownership in the authoritative transactional store; a cache or countdown is a view of the rule.

### Official references

- [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

- [Stripe: idempotent requests](https://docs.stripe.com/api/idempotent_requests)

## 52. Design a news feed

9 · Complete case studies

Users publish posts, follow accounts and read a personalized chronological feed in the first release. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Users publish posts, follow accounts and read a personalized chronological feed in the first release. Users must not see posts they are forbidden to read. A short freshness delay is acceptable by assumption; removing access must follow an explicit propagation policy. Exclude machine-learned ranking initially. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The key choice is where to pay the join cost: on post creation or on feed reading. Hot authors, graph changes and permissions dominate the hard cases. Raw post bytes are separate from the number of copied feed references.

### 1. Understand the problem and define the scope

Users publish posts, follow accounts and read a personalized chronological feed in the first release. Users must not see posts they are forbidden to read. A short freshness delay is acceptable by assumption; removing access must follow an explicit propagation policy. Exclude machine-learned ranking initially.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

### 2. Estimate scale and identify bottlenecks

Assume 1 million active users each read 20 feed pages/day and publish 2 posts/day. That is 20 million page reads/day, about 231/s average, and 2 million posts/day, about 23/s average. If each post fans out to 200 followers on average, write-time fanout creates about 400 million feed references/day. A single account with 10 million followers breaks the average.

The key choice is where to pay the join cost: on post creation or on feed reading. Hot authors, graph changes and permissions dominate the hard cases. Raw post bytes are separate from the number of copied feed references.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Commit a post and an outbox event. For ordinary authors, workers insert deduplicated post references into follower inboxes. For very large authors, read recent posts at feed time and merge them with the inbox. Fetch a bounded set of candidates, check visibility and hydration, then return a cursor. Unfollow and deletion events invalidate or remove derived references, but reads still enforce current permissions where required. Keep feed IDs separate from large media bytes so delivery storage is not copied for every follower.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /posts | Create content with visibility and stable operation identity. |
| GET | /feed?cursor=... | Bounded page ordered by stable (time,id) cursor; enforce current view permission. |
| POST | /follows | Follow or unfollow a target with versioned graph changes. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Post | id PK, author_id, body_ref, created_at, visibility, version, deleted_at | Authoritative content and visibility; tombstones propagate to views. |
| Follow | (follower_id, author_id) UNIQUE, created_at, version | Graph relationship used by feed builders. |
| FeedEntry | (reader_id, post_id) UNIQUE, sort_key, source_version | Derived reference, not an independent permission grant. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Fanout | Copy every celebrity post to every follower synchronously. | Use a measured hybrid: write-time fanout for ordinary authors and read-time merge for very large fanout. |
| Consistency | A feed entry proves the reader may see the post forever. | Treat entries as candidates and enforce the chosen current visibility/revocation contract at read time. |
| Pagination | Offset pagination is stable while posts arrive and disappear. | Use a deterministic cursor and document how deletions and ranking changes affect subsequent pages. |

### 5. Defend the final design and test failures

Begin with a relational follow graph and post store plus a derived feed table if measured needs justify it. Add queue partitioning by reader or author under a clear ordering contract. Track feed freshness, queue age, fanout size, dropped jobs and forbidden-content tests. If ranking is added later, define candidate retrieval and a separate ranking budget rather than rewriting the ownership model.

A failed fanout worker can replay a post event using a unique (reader,post) key. During backlog, serve a degraded recent feed rather than pretending it is current. Deleted or private content must not leak through caches, media URLs or an old entry. For privacy-sensitive access loss, long-lived public cache URLs may be incompatible with the promise.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Users publish posts, follow accounts and read a personalized chronological feed in the first release. Users must not see posts they are forbidden to read. A short freshness delay is acceptable by assumption; removing access must follow an explicit propagation policy. Exclude machine-learned ranking initially.

Commit a post and an outbox event. For ordinary authors, workers insert deduplicated post references into follower inboxes. For very large authors, read recent posts at feed time and merge them with the inbox. Fetch a bounded set of candidates, check visibility and hydration, then return a cursor. Unfollow and deletion events invalidate or remove derived references, but reads still enforce current permissions where required. Keep feed IDs separate from large media bytes so delivery storage is not copied for every follower.

A failed fanout worker can replay a post event using a unique (reader,post) key. During backlog, serve a degraded recent feed rather than pretending it is current. Deleted or private content must not leak through caches, media URLs or an old entry. For privacy-sensitive access loss, long-lived public cache URLs may be incompatible with the promise.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 1 million active users each read 20 feed pages/day and publish 2 posts/day. That is 20 million page reads/day, about 231/s average, and 2 million posts/day, about 23/s average. If each post fans out to 200 followers on average, write-time fanout creates about 400 million feed references/day. A single account with 10 million followers breaks the average.

Begin with a relational follow graph and post store plus a derived feed table if measured needs justify it. Add queue partitioning by reader or author under a clear ordering contract. Track feed freshness, queue age, fanout size, dropped jobs and forbidden-content tests. If ranking is added later, define candidate retrieval and a separate ranking budget rather than rewriting the ownership model.

### Instructional sketch

```text
INSERT INTO feed_entry (reader_id, post_id, sort_key)
VALUES ($reader, $post, $sort)
ON CONFLICT (reader_id, post_id) DO NOTHING;
-- Candidate hydration still checks post visibility and deletion.
```

Deduplicates derived references only. It neither computes the follow graph nor authorizes the final content read.

### Six-step walkthrough

**1. Publish a durable post**

Store content, visibility and an event together. Do not build a feed from an uncommitted post.

Check: Authoritative post

**2. Choose a fanout policy**

Estimate follower count and backlog. Large-author posts can take a read-time path rather than flooding every inbox immediately.

Check: Skew-aware choice

**3. Build deduplicated entries**

Workers add references with a unique reader/post key. Replaying the event cannot create repeated copies in one inbox.

Check: Idempotent projection

**4. Read bounded candidates**

The reader requests one page. Merge ordinary inbox entries with any read-time sources under a stable order.

Check: Bounded merge

**5. Check visibility**

Hydrate candidates from allowed, current content. A cached feed ID is not an authorization token.

Check: Permission gate

**6. Repair freshness**

Observe projection lag and replay missing work. Apply deletions and graph changes without silently resurrecting old entries.

Check: Lag + tombstones

### Predict before checking

An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

Reference: Do not synchronously write ten million entries on the request path. Apply a measured celebrity/read-time merge policy, partition and rate-limit background fanout, and prioritize bounded freshness for ordinary work. Monitor queue age by class, not only total queue length. Verify visibility when merged candidates are read.

### Misconception

Copy every celebrity post to every follower synchronously.

Correction: Use a measured hybrid: write-time fanout for ordinary authors and read-time merge for very large fanout.

### Practical task

Work it out on paper or in your own project

- An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

- Write the assumptions and work through this example: Assume 1 million active users each read 20 feed pages/day and publish 2 posts/day. That is 20 million page reads/day, about 231/s average, and 2 million posts/day, about 23/s average. If each post fans out to 200 followers on average, write-time fanout creates about 400 million feed references/day. A single account with 10 million followers breaks the average.

- Compare your result with the worked solution, then change one assumption.

Expected: Do not synchronously write ten million entries on the request path. Apply a measured celebrity/read-time merge policy, partition and rate-limit background fanout, and prioritize bounded freshness for ordinary work. Monitor queue age by class, not only total queue length. Verify visibility when merged candidates are read.

### Common mistakes

- Copy every celebrity post to every follower synchronously.

- How would a private-account change remove access from already-built feeds and cached media?

### Exercise

An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

Hint: Estimate follower count and backlog. Large-author posts can take a read-time path rather than flooding every inbox immediately.

Hint: Hydrate candidates from allowed, current content. A cached feed ID is not an authorization token.

Solution: Do not synchronously write ten million entries on the request path. Apply a measured celebrity/read-time merge policy, partition and rate-limit background fanout, and prioritize bounded freshness for ordinary work. Monitor queue age by class, not only total queue length. Verify visibility when merged candidates are read.

### Interview questions

**What is the trade-off between fanout on write and fanout on read?**

Write fanout makes common reads cheaper but multiplies writes and celebrity bursts. Read fanout avoids many prewrites but makes reads merge more sources. A hybrid can fit skew, with explicit freshness, pagination and graph-change semantics.

Follow-up: How would a private-account change remove access from already-built feeds and cached media?

**How would you investigate this failure: An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?**

Do not synchronously write ten million entries on the request path. Apply a measured celebrity/read-time merge policy, partition and rate-limit background fanout, and prioritize bounded freshness for ordinary work. Monitor queue age by class, not only total queue length. Verify visibility when merged candidates are read.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What is the trade-off between fanout on write and fanout on read?

**Practical:** An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

**Advanced:** How would a private-account change remove access from already-built feeds and cached media?

### Knowledge check

Which statement is the safest starting point for design a news feed?

1. Use a measured hybrid: write-time fanout for ordinary authors and read-time merge for very large fanout.

2. Copy every celebrity post to every follower synchronously.

3. Adding more servers removes every correctness problem.

Answer: 1. Use a measured hybrid: write-time fanout for ordinary authors and read-time merge for very large fanout.

### Official references

- [PostgreSQL: constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 53. Design a notification system

9 · Complete case studies

Deliver transactional and optional notifications through email, SMS and push. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Deliver transactional and optional notifications through email, SMS and push. Respect current user preferences and tenant boundaries. A request being accepted is not the same as a provider accepting it or a person reading it. Exclude campaign optimization from the first release. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The difficult boundary is an uncertain provider result. Retrying after a timeout may duplicate a message, while refusing to retry may drop it. Provider-specific idempotency, lookup and delivery callbacks determine which guarantees are possible.

### 1. Understand the problem and define the scope

Deliver transactional and optional notifications through email, SMS and push. Respect current user preferences and tenant boundaries. A request being accepted is not the same as a provider accepting it or a person reading it. Exclude campaign optimization from the first release.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

### 2. Estimate scale and identify bottlenecks

Assume 5 million notification requests/day: about 58/s average. A launch generates 100,000 requests in 60 seconds, about 1,667/s. If a provider quota is 200 sends/s, that burst cannot drain in one minute through that provider. A 30-second provider timeout and 1,000 concurrent attempts could also tie up the whole worker pool.

The difficult boundary is an uncertain provider result. Retrying after a timeout may duplicate a message, while refusing to retry may drop it. Provider-specific idempotency, lookup and delivery callbacks determine which guarantees are possible.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

A business transaction writes a notification event to its outbox. A dispatcher validates the schema, resolves the template version and routes by channel and priority. Workers check current applicable preferences, apply per-provider quotas and send with stable provider identities where supported. Delivery callbacks are authenticated and deduplicated. Status records distinguish the logical notification from each physical attempt. A dead-letter path needs an owner and replay procedure, not an unmonitored graveyard.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /notifications | Tenant-scoped request identity, template, recipient reference and channel intent; return notification ID. |
| GET | /notifications/{id} | Return accepted/queued/sending/provider-accepted/delivered/failed/unknown where supported. |
| PATCH | /preferences | Authorize recipient settings; distinguish mandatory service notices from opt-in communication. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Notification | id PK, tenant_id, request_key UNIQUE per tenant, template_version, recipient_ref, status | Persist the logical message before sending. |
| Attempt | id PK, notification_id, provider, provider_ref, outcome, next_retry_at | Retain unknown outcomes; bound retry count and age. |
| Preference | user_id + channel + topic, consent_version, allowed | Re-check applicable consent before delayed delivery. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Delivery semantics | Every provider timeout means the message was not sent. | Preserve unknown outcomes, query or reconcile when supported, and define duplicate-tolerant fallback where exact deduplication is unavailable. |
| Priorities | Marketing bursts may consume the entire shared worker pool. | Use bounded priority queues or separate quotas so urgent transactional work retains capacity. |
| Preferences | Consent checked at enqueue time remains valid forever. | Re-check applicable current preferences before sending delayed optional messages and record policy version. |

### 5. Defend the final design and test failures

Use a durable queue, logical message store, versioned templates and channel-specific adapters. Enforce tenant budgets and recipient abuse limits. Track queue age by priority, delivery outcome by channel, unknown attempts, retry volume and dead letters. Protect phone numbers, addresses and rendered content in logs. Choose retention deliberately because delivery data can be personal.

A crash after provider acceptance but before local status update creates uncertainty. Reusing a stable identity helps only within that provider’s documented scope and retention. Switching to another provider may still duplicate a successful first send. For urgent notices, make the product policy explicit: delayed, possibly duplicated or manual reconciliation. No generic queue can promise that a human reads a message exactly once.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Deliver transactional and optional notifications through email, SMS and push. Respect current user preferences and tenant boundaries. A request being accepted is not the same as a provider accepting it or a person reading it. Exclude campaign optimization from the first release.

A business transaction writes a notification event to its outbox. A dispatcher validates the schema, resolves the template version and routes by channel and priority. Workers check current applicable preferences, apply per-provider quotas and send with stable provider identities where supported. Delivery callbacks are authenticated and deduplicated. Status records distinguish the logical notification from each physical attempt. A dead-letter path needs an owner and replay procedure, not an unmonitored graveyard.

A crash after provider acceptance but before local status update creates uncertainty. Reusing a stable identity helps only within that provider’s documented scope and retention. Switching to another provider may still duplicate a successful first send. For urgent notices, make the product policy explicit: delayed, possibly duplicated or manual reconciliation. No generic queue can promise that a human reads a message exactly once.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 5 million notification requests/day: about 58/s average. A launch generates 100,000 requests in 60 seconds, about 1,667/s. If a provider quota is 200 sends/s, that burst cannot drain in one minute through that provider. A 30-second provider timeout and 1,000 concurrent attempts could also tie up the whole worker pool.

Use a durable queue, logical message store, versioned templates and channel-specific adapters. Enforce tenant budgets and recipient abuse limits. Track queue age by priority, delivery outcome by channel, unknown attempts, retry volume and dead letters. Protect phone numbers, addresses and rendered content in logs. Choose retention deliberately because delivery data can be personal.

### Instructional sketch

```text
Logical key: (tenant_id, business_event_id, recipient_id, channel)
Attempt state: queued → sending → accepted | failed | unknown
Retry only with bounded backoff + jitter + age limit
Callback: verify provider → deduplicate event → update allowed transition
```

Design sketch. Provider-accepted, delivered and read are different outcomes and may not all be available or trustworthy for every channel.

### Six-step walkthrough

**1. Accept logical work**

Validate tenant, recipient reference and request identity. Persist a notification rather than relying on a transient worker call.

Check: Accepted ≠ delivered

**2. Route by channel and priority**

Choose an appropriate bounded queue and provider quota. Urgent service messages need a policy separate from bulk traffic.

Check: Quota budget

**3. Check applicable preferences**

Before delayed optional sends, check current consent and suppression rules. Keep the policy decision auditable without leaking recipient data.

Check: Consent gate

**4. Send with stable identity**

Reuse the provider-supported message identity for a retry. Record attempt state before making the uncertain external call.

Check: Provider boundary

**5. Reconcile uncertainty**

A timeout leaves an unknown attempt until a lookup, callback or policy resolves it. Do not label it unsent merely to make metrics neat.

Check: Unknown status

**6. Observe and repair**

Monitor age, retries and failed or unknown messages. Give dead letters an owner and a safe, duplicate-aware replay procedure.

Check: Outcome metrics

### Predict before checking

The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

Reference: No. The first provider may already have sent it. Persist unknown state, query or reconcile using the original identity where supported, and follow the documented urgency/duplicate policy. A second provider is a new side-effect boundary and cannot magically deduplicate the first provider’s send.

### Misconception

Every provider timeout means the message was not sent.

Correction: Preserve unknown outcomes, query or reconcile when supported, and define duplicate-tolerant fallback where exact deduplication is unavailable.

### Practical task

Work it out on paper or in your own project

- The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

- Write the assumptions and work through this example: Assume 5 million notification requests/day: about 58/s average. A launch generates 100,000 requests in 60 seconds, about 1,667/s. If a provider quota is 200 sends/s, that burst cannot drain in one minute through that provider. A 30-second provider timeout and 1,000 concurrent attempts could also tie up the whole worker pool.

- Compare your result with the worked solution, then change one assumption.

Expected: No. The first provider may already have sent it. Persist unknown state, query or reconcile using the original identity where supported, and follow the documented urgency/duplicate policy. A second provider is a new side-effect boundary and cannot magically deduplicate the first provider’s send.

### Common mistakes

- Every provider timeout means the message was not sent.

- How do you prevent a marketing backlog or compromised tenant from starving password-reset traffic?

### Exercise

The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

Hint: Choose an appropriate bounded queue and provider quota. Urgent service messages need a policy separate from bulk traffic.

Hint: A timeout leaves an unknown attempt until a lookup, callback or policy resolves it. Do not label it unsent merely to make metrics neat.

Solution: No. The first provider may already have sent it. Persist unknown state, query or reconcile using the original identity where supported, and follow the documented urgency/duplicate policy. A second provider is a new side-effect boundary and cannot magically deduplicate the first provider’s send.

### Interview questions

**What does at-least-once queue delivery mean for notifications?**

A worker may receive the same message again. Deduplicate logical work and use provider-specific protection where possible, while tracking uncertain sends. Queue delivery guarantees do not establish exactly-once external delivery or human reading.

Follow-up: How do you prevent a marketing backlog or compromised tenant from starving password-reset traffic?

**How would you investigate this failure: The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?**

No. The first provider may already have sent it. Persist unknown state, query or reconcile using the original identity where supported, and follow the documented urgency/duplicate policy. A second provider is a new side-effect boundary and cannot magically deduplicate the first provider’s send.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** What does at-least-once queue delivery mean for notifications?

**Practical:** The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

**Advanced:** How do you prevent a marketing backlog or compromised tenant from starving password-reset traffic?

### Knowledge check

Which statement is the safest starting point for design a notification system?

1. Every provider timeout means the message was not sent.

2. Adding more servers removes every correctness problem.

3. Preserve unknown outcomes, query or reconcile when supported, and define duplicate-tolerant fallback where exact deduplication is unavailable.

Answer: 3. Preserve unknown outcomes, query or reconcile when supported, and define duplicate-tolerant fallback where exact deduplication is unavailable.

### Official references

- [Google SRE: overload](https://sre.google/sre-book/handling-overload/)

- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 54. Design a chat application

9 · Complete case studies

Users send one-to-one and small-group messages, receive new-message updates and catch up after reconnecting. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Users send one-to-one and small-group messages, receive new-message updates and catch up after reconnecting. A server-acknowledged message must have durable history under the stated durability policy. Presence and typing may be approximate. End-to-end encrypted content is an optional separate scope requiring explicit key management. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The important order is usually within a conversation, not one global order across every user. Offline delivery, duplicate sends and membership changes matter more than merely keeping a WebSocket open.

### 1. Understand the problem and define the scope

Users send one-to-one and small-group messages, receive new-message updates and catch up after reconnecting. A server-acknowledged message must have durable history under the stated durability policy. Presence and typing may be approximate. End-to-end encrypted content is an optional separate scope requiring explicit key management.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

### 2. Estimate scale and identify bottlenecks

Assume 100,000 concurrent connections, 10 million messages/day and 1 kB stored per message before attachments and indexes. That is about 116 messages/s average and 10 GB/day raw history. At a chosen 10× peak, plan about 1,160 messages/s. Connection count, recipient fanout and payload bandwidth are separate capacity dimensions.

The important order is usually within a conversation, not one global order across every user. Offline delivery, duplicate sends and membership changes matter more than merely keeping a WebSocket open.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

The sender assigns a client message ID and sends it to a conversation owner. The server checks membership, appends a durable record and only then acknowledges under the selected durability contract. A fanout path notifies connected recipients; disconnected recipients fetch after their last cursor. Repeated sends with the same identity return the existing message. Assign ordering per conversation through a suitable store or owner; do not use unrelated client clocks as a total order. Attachments use separately authorized storage and scanning.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /conversations/{id}/messages | Client message ID plus body; authenticate membership and return durable message identity/sequence. |
| GET | /conversations/{id}/messages?after=... | Authorized ordered history with a bounded page and cursor. |
| WS | /realtime | Authorized subscriptions, message events and resume cursors; bounded slow-consumer policy. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| ConversationMember | conversation_id + user_id, role, joined_at, revoked_at | Current membership controls read and send policy. |
| Message | conversation_id + sequence UNIQUE, message_id, sender_id, client_message_id UNIQUE per sender/conversation | Durable ordering and duplicate-send identity. |
| Receipt | conversation_id + user_id, delivered_cursor, read_cursor | Define delivered and read separately; never infer either from online presence alone. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Acknowledgement | A WebSocket write proves the receiver read the message. | Distinguish durable server acceptance, device delivery and user read; model separate acknowledgements. |
| Ordering | Wall-clock timestamps from every phone establish a perfect order. | Use a defined per-conversation sequence/ordering contract and treat client timestamps as metadata. |
| Presence | Presence must share the same durable database guarantees as message history. | Use expiring presence state and tolerate brief inaccuracies while keeping important history durable. |

### 5. Defend the final design and test failures

Start with a message store partitioned around conversations, a connection gateway and async fanout. Keep replayable history independent of active sockets. Monitor append latency, history durability, fanout lag, reconnect rate and slow consumers. Rate-limit sends and new group membership. If true end-to-end encryption is required, teach key distribution, multi-device recovery and its impact on search/moderation separately rather than calling TLS end-to-end encryption.

A lost server acknowledgement causes the sender to resend with the same client ID, not create a second bubble. A lagging connection server should instruct resync instead of retaining an unbounded buffer. Membership removal must affect history and subscriptions under the chosen policy. Region failover must preserve the conversation sequence and prevent overlapping owners; otherwise acknowledgements and order become ambiguous.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Users send one-to-one and small-group messages, receive new-message updates and catch up after reconnecting. A server-acknowledged message must have durable history under the stated durability policy. Presence and typing may be approximate. End-to-end encrypted content is an optional separate scope requiring explicit key management.

The sender assigns a client message ID and sends it to a conversation owner. The server checks membership, appends a durable record and only then acknowledges under the selected durability contract. A fanout path notifies connected recipients; disconnected recipients fetch after their last cursor. Repeated sends with the same identity return the existing message. Assign ordering per conversation through a suitable store or owner; do not use unrelated client clocks as a total order. Attachments use separately authorized storage and scanning.

A lost server acknowledgement causes the sender to resend with the same client ID, not create a second bubble. A lagging connection server should instruct resync instead of retaining an unbounded buffer. Membership removal must affect history and subscriptions under the chosen policy. Region failover must preserve the conversation sequence and prevent overlapping owners; otherwise acknowledgements and order become ambiguous.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 100,000 concurrent connections, 10 million messages/day and 1 kB stored per message before attachments and indexes. That is about 116 messages/s average and 10 GB/day raw history. At a chosen 10× peak, plan about 1,160 messages/s. Connection count, recipient fanout and payload bandwidth are separate capacity dimensions.

Start with a message store partitioned around conversations, a connection gateway and async fanout. Keep replayable history independent of active sockets. Monitor append latency, history durability, fanout lag, reconnect rate and slow consumers. Rate-limit sends and new group membership. If true end-to-end encryption is required, teach key distribution, multi-device recovery and its impact on search/moderation separately rather than calling TLS end-to-end encryption.

### Instructional sketch

```text
Logical send key: (conversation_id, sender_id, client_message_id)
Server transaction: authorize → allocate sequence → append → commit
ACK: {message_id, sequence}
Reconnect: GET history after last applied sequence
Duplicate ID + same payload → same message; different payload → conflict
```

A protocol sketch, not an implemented sequence allocator. Allocating sequences safely under concurrency and failover must match the selected database or ownership protocol.

### Six-step walkthrough

**1. Send an identified message**

The sender includes a stable client message ID. Retries reuse it, and the server checks current conversation membership.

Check: Send identity

**2. Append before acknowledging**

Commit the message under the stated durability policy and assign a per-conversation order. Only then send the server acknowledgement.

Check: Durable acceptance

**3. Notify connected recipients**

A worker or stream delivers the new message to authorized connections. Device delivery remains distinct from a user reading it.

Check: Live fanout

**4. Lose a connection**

Important history remains in storage. Typing and presence may expire, but an offline recipient must still have a catch-up path.

Check: History independent

**5. Resume from a cursor**

Fetch messages after the last applied sequence and deduplicate IDs. If history retention has expired, return a documented resync outcome.

Check: Replay

**6. Bound and observe**

Disconnect or resync slow consumers instead of buffering forever. Watch append errors, lag and forbidden-subscription tests.

Check: Backpressure

### Predict before checking

A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

Reference: Persist and reuse the client message ID. The server atomically deduplicates that identity within the conversation and sender scope, checks that the payload matches, and returns the original durable message and sequence. The client applies received messages by identity and resumes history from its cursor.

### Misconception

A WebSocket write proves the receiver read the message.

Correction: Distinguish durable server acceptance, device delivery and user read; model separate acknowledgements.

### Practical task

Work it out on paper or in your own project

- A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

- Write the assumptions and work through this example: Assume 100,000 concurrent connections, 10 million messages/day and 1 kB stored per message before attachments and indexes. That is about 116 messages/s average and 10 GB/day raw history. At a chosen 10× peak, plan about 1,160 messages/s. Connection count, recipient fanout and payload bandwidth are separate capacity dimensions.

- Compare your result with the worked solution, then change one assumption.

Expected: Persist and reuse the client message ID. The server atomically deduplicates that identity within the conversation and sender scope, checks that the payload matches, and returns the original durable message and sequence. The client applies received messages by identity and resumes history from its cursor.

### Common mistakes

- A WebSocket write proves the receiver read the message.

- How does membership revocation affect buffered events, cached attachments and replay history?

### Exercise

A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

Hint: Commit the message under the stated durability policy and assign a per-conversation order. Only then send the server acknowledgement.

Hint: Fetch messages after the last applied sequence and deduplicate IDs. If history retention has expired, return a documented resync outcome.

Solution: Persist and reuse the client message ID. The server atomically deduplicates that identity within the conversation and sender scope, checks that the payload matches, and returns the original durable message and sequence. The client applies received messages by identity and resumes history from its cursor.

### Interview questions

**Why is presence easier than message durability?**

Presence can often expire and be briefly wrong without losing a promised message. Acknowledged history has a stronger durability and replay contract. Keeping those stores and guarantees separate avoids paying durable-write cost for every heartbeat or pretending a socket is history.

Follow-up: How does membership revocation affect buffered events, cached attachments and replay history?

**How would you investigate this failure: A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?**

Persist and reuse the client message ID. The server atomically deduplicates that identity within the conversation and sender scope, checks that the payload matches, and returns the original durable message and sequence. The client applies received messages by identity and resumes history from its cursor.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why is presence easier than message durability?

**Practical:** A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

**Advanced:** How does membership revocation affect buffered events, cached attachments and replay history?

### Knowledge check

Which statement is the safest starting point for design a chat application?

1. Adding more servers removes every correctness problem.

2. Distinguish durable server acceptance, device delivery and user read; model separate acknowledgements.

3. A WebSocket write proves the receiver read the message.

Answer: 2. Distinguish durable server acceptance, device delivery and user read; model separate acknowledgements.

### Official references

- [WebSocket protocol](https://www.rfc-editor.org/rfc/rfc6455)

- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 55. Design an auction platform

9 · Complete case studies

Sellers publish timed auctions and buyers submit bids. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Sellers publish timed auctions and buyers submit bids. For this first design, bids are explicit amounts rather than proxy bidding. A bid is accepted only under one authoritative ordering and closing rule. The winning accepted bid and final outcome must agree. Exclude live video and recommendation ranking. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

The difficult boundary is the race between a bid and closing, including duplicate commands and failover. Define acceptance time at the server authority, tie-break ordering and any anti-sniping extension policy before choosing a queue or database.

### 1. Understand the problem and define the scope

Sellers publish timed auctions and buyers submit bids. For this first design, bids are explicit amounts rather than proxy bidding. A bid is accepted only under one authoritative ordering and closing rule. The winning accepted bid and final outcome must agree. Exclude live video and recommendation ranking.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

### 2. Estimate scale and identify bottlenecks

Assume 100,000 live auctions and 2 million bids/day: about 23 bids/s average across the platform. One popular auction may see 1,000 bids/s near close. A 300-byte bid record gives about 600 MB/day raw bid data. The global average does not describe the hot auction’s serialized decision load.

The difficult boundary is the race between a bid and closing, including duplicate commands and failover. Define acceptance time at the server authority, tie-break ordering and any anti-sniping extension policy before choosing a queue or database.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Route a bid to the auction authority, verify bidder eligibility and amount, and serialize its decision with closing using a row lock or an equivalent per-auction ownership protocol. Under the lock, use the authoritative decision time to check whether the auction is still open; do not rely on an earlier browser or transaction-start clock. Validate the increment and record the accepted sequence and top bid atomically. The close operation uses the same authority. A separate payment settlement workflow handles the winner’s payment and uncertainty without changing who won.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /auctions/{id}/bids | Authenticated bidder, amount in minor units and command key; return accepted sequence or rejection. |
| GET | /auctions/{id} | Return current authoritative or explicitly delayed display state and server closing time. |
| GET | /auctions/{id}/result | Return final winner only after an authoritative close transition. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Auction | id PK, seller_id, currency, closes_at, status, top_bid_id, version | One ordered authority for bid and close transitions. |
| Bid | id PK, auction_id, bidder_id, amount_minor, accepted_sequence, command_key | Unique command scope; immutable accepted bid history. |
| Settlement | auction_id UNIQUE, winner_bid_id, payment_status | Settlement does not rewrite accepted bidding history silently. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Ordering | A queue timestamp or the client clock alone decides every close race. | Define one authoritative bid/close order and enforce it at the state owner; document receipt versus acceptance semantics. |
| Scale | Partition bids randomly to spread one auction over many independent writers. | Partition by auction or use coordinated ownership; a hot auction may need admission control rather than conflicting decisions. |
| Settlement | An accepted winning bid proves payment succeeded. | Separate auction result from payment and settlement states, with a documented nonpayment policy. |

### 5. Defend the final design and test failures

Start with a transactional auction row and append-only accepted bids. Push display updates through SSE or WebSockets, but keep the UI’s highest bid explicitly non-authoritative until acknowledged. Monitor per-auction contention, rejected bids, close latency, duplicate keys and settlement age. Fenced failover and an audit trail matter more than a globally distributed animation.

A bid may commit and lose its reply; replay the same command key to recover its accepted or rejected result. A delayed close worker must use the published closing policy rather than accepting bids indefinitely because its timer was late. If product policy extends the auction near closing, persist the extension atomically with the bid so every participant observes one revised deadline.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Sellers publish timed auctions and buyers submit bids. For this first design, bids are explicit amounts rather than proxy bidding. A bid is accepted only under one authoritative ordering and closing rule. The winning accepted bid and final outcome must agree. Exclude live video and recommendation ranking.

Route a bid to the auction authority, verify bidder eligibility and amount, and serialize its decision with closing using a row lock or an equivalent per-auction ownership protocol. Under the lock, use the authoritative decision time to check whether the auction is still open; do not rely on an earlier browser or transaction-start clock. Validate the increment and record the accepted sequence and top bid atomically. The close operation uses the same authority. A separate payment settlement workflow handles the winner’s payment and uncertainty without changing who won.

A bid may commit and lose its reply; replay the same command key to recover its accepted or rejected result. A delayed close worker must use the published closing policy rather than accepting bids indefinitely because its timer was late. If product policy extends the auction near closing, persist the extension atomically with the bid so every participant observes one revised deadline.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 100,000 live auctions and 2 million bids/day: about 23 bids/s average across the platform. One popular auction may see 1,000 bids/s near close. A 300-byte bid record gives about 600 MB/day raw bid data. The global average does not describe the hot auction’s serialized decision load.

Start with a transactional auction row and append-only accepted bids. Push display updates through SSE or WebSockets, but keep the UI’s highest bid explicitly non-authoritative until acknowledged. Monitor per-auction contention, rejected bids, close latency, duplicate keys and settlement age. Fenced failover and an audit trail matter more than a globally distributed animation.

### Instructional sketch

```text
BEGIN;
SELECT * FROM auction WHERE id = $id FOR UPDATE;
-- Capture decision_time AFTER acquiring ownership.
-- Check OPEN, decision_time < closes_at, increment and command key.
-- Insert accepted bid and update top_bid_id in this transaction.
COMMIT;
```

Transaction outline. In PostgreSQL now() is the transaction-start time, so time-sensitive lock-wait decisions need a deliberate clock function and documented acceptance policy.

### Six-step walkthrough

**1. Submit a bid**

Validate identity, currency, amount bounds and stable command identity. Client time is metadata, not the final acceptance authority.

Check: Command identity

**2. Acquire auction ownership**

Serialize this bid with other bids and closing. Independent writers must not each choose a winner from stale state.

Check: One order

**3. Check decision time**

After acquiring ownership, check the open state, published deadline rule and minimum increment. Record accepted or rejected outcome.

Check: Deadline policy

**4. Publish committed state**

Send the committed bid version to the live result stream. A reconnecting viewer can fetch a fresh authoritative snapshot.

Check: Projection

**5. Close through the same authority**

The close transition chooses the winner from accepted history. A late background timer does not silently redefine the deadline.

Check: Final result

**6. Settle separately**

Payment and fulfilment continue under their own retries and reconciliation rules. A lost payment reply does not rewrite bid ordering.

Check: Settlement state

### Predict before checking

A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

Reference: Only if the published protocol explicitly grants acceptance based on a trusted earlier receipt ordering and can enforce that ordering. Under this case’s decision-time policy, the authority checks time after ownership is acquired and rejects a late decision. The important requirement is one enforced, auditable rule for bids and closing, not each server’s guess.

### Misconception

A queue timestamp or the client clock alone decides every close race.

Correction: Define one authoritative bid/close order and enforce it at the state owner; document receipt versus acceptance semantics.

### Practical task

Work it out on paper or in your own project

- A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

- Write the assumptions and work through this example: Assume 100,000 live auctions and 2 million bids/day: about 23 bids/s average across the platform. One popular auction may see 1,000 bids/s near close. A 300-byte bid record gives about 600 MB/day raw bid data. The global average does not describe the hot auction’s serialized decision load.

- Compare your result with the worked solution, then change one assumption.

Expected: Only if the published protocol explicitly grants acceptance based on a trusted earlier receipt ordering and can enforce that ordering. Under this case’s decision-time policy, the authority checks time after ownership is acquired and rejects a late decision. The important requirement is one enforced, auditable rule for bids and closing, not each server’s guess.

### Common mistakes

- A queue timestamp or the client clock alone decides every close race.

- How would you change the design for proxy bidding, tie rules and anti-sniping deadline extensions?

### Exercise

A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

Hint: Serialize this bid with other bids and closing. Independent writers must not each choose a winner from stale state.

Hint: The close transition chooses the winner from accepted history. A late background timer does not silently redefine the deadline.

Solution: Only if the published protocol explicitly grants acceptance based on a trusted earlier receipt ordering and can enforce that ordering. Under this case’s decision-time policy, the authority checks time after ownership is acquired and rejects a late decision. The important requirement is one enforced, auditable rule for bids and closing, not each server’s guess.

### Interview questions

**How do you keep bidding and closing consistent?**

Serialize both transitions through the same auction authority and persist an accepted order and final close result. Live display is a projection. Replayed bid commands return their original outcome, and settlement is a separate workflow.

Follow-up: How would you change the design for proxy bidding, tie rules and anti-sniping deadline extensions?

**How would you investigate this failure: A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?**

Only if the published protocol explicitly grants acceptance based on a trusted earlier receipt ordering and can enforce that ordering. Under this case’s decision-time policy, the authority checks time after ownership is acquired and rejects a late decision. The important requirement is one enforced, auditable rule for bids and closing, not each server’s guess.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How do you keep bidding and closing consistent?

**Practical:** A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

**Advanced:** How would you change the design for proxy bidding, tie rules and anti-sniping deadline extensions?

### Knowledge check

Which statement is the safest starting point for design an auction platform?

1. Define one authoritative bid/close order and enforce it at the state owner; document receipt versus acceptance semantics.

2. A queue timestamp or the client clock alone decides every close race.

3. Adding more servers removes every correctness problem.

Answer: 1. Define one authoritative bid/close order and enforce it at the state owner; document receipt versus acceptance semantics.

### Official references

- [PostgreSQL locking](https://www.postgresql.org/docs/current/explicit-locking.html)

- [PostgreSQL time functions](https://www.postgresql.org/docs/current/functions-datetime.html)

## 56. Design an online rental platform

9 · Complete case studies

Guests search listings and request reservations for date ranges. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Guests search listings and request reservations for date ranges. A confirmed listing-night cannot belong to overlapping reservations. Hosts manage availability and guests pay through a separate pending workflow. Use one listing timezone and half-open date ranges for the first design. Exclude pricing recommendations and multi-property bundles. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Search combines geography, dates and filters, while reservation confirmation needs an authoritative overlap check. A search index’s available badge is a candidate result, not a booking guarantee. Timezone boundaries, cancellations and payment deadlines affect the reservation state machine.

### 1. Understand the problem and define the scope

Guests search listings and request reservations for date ranges. A confirmed listing-night cannot belong to overlapping reservations. Hosts manage availability and guests pay through a separate pending workflow. Use one listing timezone and half-open date ranges for the first design. Exclude pricing recommendations and multi-property bundles.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

### 2. Estimate scale and identify bottlenecks

Assume 1 million listings, 10 million searches/day and 100,000 reservation attempts/day. Search averages about 116/s and attempts about 1.16/s before peak factors. A 365-day availability view at 1 byte per listing-day would be 365 MB raw, but indexes, metadata and realistic representation add substantial overhead. A popular listing still requires serialized overlap decisions.

Search combines geography, dates and filters, while reservation confirmation needs an authoritative overlap check. A search index’s available badge is a candidate result, not a booking guarantee. Timezone boundaries, cancellations and payment deadlines affect the reservation state machine.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Search reads a geospatial/text projection and returns candidates. A reservation command revalidates listing status, dates and policy at the authoritative store. Model [check-in,check-out) so adjacent stays can share a boundary without overlap. Enforce overlap exclusion for active rows or atomically claim listing-day inventory. Do not use a time-dependent index predicate to make expired holds disappear by magic: transition expired rows or claim calendar units transactionally. Payment confirmation checks the reservation’s current ownership before committing.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| GET | /listings/search | Destination, date range, filters and bounded cursor; result availability may be delayed. |
| POST | /listings/{id}/reservations | Dates and stable command key; atomically hold or reject overlap. |
| POST | /reservations/{id}/cancel | Authorized state transition with refund and availability-release policy. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Listing | id PK, host_id, timezone, status | Owner and timezone anchor the availability contract. |
| Reservation | id PK, listing_id, guest_id, start_date, end_date, status, expires_at | No overlapping active held/confirmed date range under the chosen policy. |
| Payment | reservation_id, provider_ref, status, amount_minor, currency | Payment uncertainty and compensation are explicit. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Availability | Search results prove the dates are still bookable. | Re-check and atomically enforce availability at reservation time; show a conflict if another guest won. |
| Data model | A unique listing_id prevents all double bookings. | Use date-overlap exclusion or per-night inventory uniqueness, since one listing supports many non-overlapping stays. |
| Cancellation | Refund and inventory release always commit atomically with the provider. | Persist cancellation state and reconcile external refund separately; define when dates may be offered again. |

### 5. Defend the final design and test failures

Begin with a relational reservation authority and a search projection when needed. Use stable reservation commands, server-side hold expiry and an outbox for follow-up work. Monitor overlap violations, stale-search conflicts, expiring holds, pending payments and refund age. Keep host/guest access separate and expose only the location detail justified by the booking stage.

Race two overlapping date requests and verify only one active reservation wins. Then inject a late payment after hold expiry and cancellation during provider uncertainty. A repair process must compare authoritative dates and payment state without silently confirming a stay whose nights were reassigned. Regional recovery needs a fenced listing owner or equivalent coordination.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Guests search listings and request reservations for date ranges. A confirmed listing-night cannot belong to overlapping reservations. Hosts manage availability and guests pay through a separate pending workflow. Use one listing timezone and half-open date ranges for the first design. Exclude pricing recommendations and multi-property bundles.

Search reads a geospatial/text projection and returns candidates. A reservation command revalidates listing status, dates and policy at the authoritative store. Model [check-in,check-out) so adjacent stays can share a boundary without overlap. Enforce overlap exclusion for active rows or atomically claim listing-day inventory. Do not use a time-dependent index predicate to make expired holds disappear by magic: transition expired rows or claim calendar units transactionally. Payment confirmation checks the reservation’s current ownership before committing.

Race two overlapping date requests and verify only one active reservation wins. Then inject a late payment after hold expiry and cancellation during provider uncertainty. A repair process must compare authoritative dates and payment state without silently confirming a stay whose nights were reassigned. Regional recovery needs a fenced listing owner or equivalent coordination.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 1 million listings, 10 million searches/day and 100,000 reservation attempts/day. Search averages about 116/s and attempts about 1.16/s before peak factors. A 365-day availability view at 1 byte per listing-day would be 365 MB raw, but indexes, metadata and realistic representation add substantial overhead. A popular listing still requires serialized overlap decisions.

Begin with a relational reservation authority and a search projection when needed. Use stable reservation commands, server-side hold expiry and an outbox for follow-up work. Monitor overlap violations, stale-search conflicts, expiring holds, pending payments and refund age. Keep host/guest access separate and expose only the location detail justified by the booking stage.

### Instructional sketch

```text
-- PostgreSQL concept; requires btree_gist extension.
EXCLUDE USING gist (
  listing_id WITH =,
  daterange(start_date, end_date, '[)') WITH &&
) WHERE (status IN ('held', 'confirmed'));
-- Explicitly transition expired holds before re-offering their dates.
```

Schema fragment, not a complete CREATE TABLE. Add start_date < end_date, identity, payment and expiry transitions. Confirm operator and extension support in the deployed database.

### Six-step walkthrough

**1. Search candidate listings**

Use geography, dates and filters to find a bounded page. Search freshness is documented; a result is not a held reservation.

Check: Discovery

**2. Validate the dates**

Use the listing timezone and half-open date range. Reject empty or invalid ranges before attempting an authoritative claim.

Check: Date contract

**3. Claim without overlap**

The reservation database atomically enforces no conflicting active stay. Two requests with different start dates can still conflict.

Check: Overlap invariant

**4. Record pending payment**

Persist the hold and stable payment work. A provider call is outside the reservation transaction and may have an unknown result.

Check: Pending workflow

**5. Confirm or release**

Apply payment only to the still-valid reservation owner. Expiry and cancellation are explicit transitions, not client clock assumptions.

Check: State transition

**6. Repair derived availability**

Publish committed availability changes to search. Measure lag and re-check the authoritative claim on every new reservation.

Check: Projection lag

### Predict before checking

Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

Reference: No. [June 1, June 5) and [June 3, June 7) have different starts but overlap. Use a supported range-exclusion rule or atomic per-night claims, and test adjacent, nested and identical ranges. Handle expiring holds explicitly so they cannot remain permanent blockers or be ignored before ownership actually changes.

### Misconception

Search results prove the dates are still bookable.

Correction: Re-check and atomically enforce availability at reservation time; show a conflict if another guest won.

### Practical task

Work it out on paper or in your own project

- Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

- Write the assumptions and work through this example: Assume 1 million listings, 10 million searches/day and 100,000 reservation attempts/day. Search averages about 116/s and attempts about 1.16/s before peak factors. A 365-day availability view at 1 byte per listing-day would be 365 MB raw, but indexes, metadata and realistic representation add substantial overhead. A popular listing still requires serialized overlap decisions.

- Compare your result with the worked solution, then change one assumption.

Expected: No. [June 1, June 5) and [June 3, June 7) have different starts but overlap. Use a supported range-exclusion rule or atomic per-night claims, and test adjacent, nested and identical ranges. Handle expiring holds explicitly so they cannot remain permanent blockers or be ignored before ownership actually changes.

### Common mistakes

- Search results prove the dates are still bookable.

- How do date-only stays, timezones, daylight-saving changes and cancellation cutoffs affect the model?

### Exercise

Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

Hint: Use the listing timezone and half-open date range. Reject empty or invalid ranges before attempting an authoritative claim.

Hint: Apply payment only to the still-valid reservation owner. Expiry and cancellation are explicit transitions, not client clock assumptions.

Solution: No. [June 1, June 5) and [June 3, June 7) have different starts but overlap. Use a supported range-exclusion rule or atomic per-night claims, and test adjacent, nested and identical ranges. Handle expiring holds explicitly so they cannot remain permanent blockers or be ignored before ownership actually changes.

### Interview questions

**Why separate search availability from reservation authority?**

Search can be optimized for discovery and tolerate documented lag. The reservation path must enforce the non-overlap invariant atomically. Combining them conceptually makes stale search results look like promises they cannot keep.

Follow-up: How do date-only stays, timezones, daylight-saving changes and cancellation cutoffs affect the model?

**How would you investigate this failure: Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?**

No. [June 1, June 5) and [June 3, June 7) have different starts but overlap. Use a supported range-exclusion rule or atomic per-night claims, and test adjacent, nested and identical ranges. Handle expiring holds explicitly so they cannot remain permanent blockers or be ignored before ownership actually changes.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why separate search availability from reservation authority?

**Practical:** Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

**Advanced:** How do date-only stays, timezones, daylight-saving changes and cancellation cutoffs affect the model?

### Knowledge check

Which statement is the safest starting point for design an online rental platform?

1. Search results prove the dates are still bookable.

2. Adding more servers removes every correctness problem.

3. Re-check and atomically enforce availability at reservation time; show a conflict if another guest won.

Answer: 3. Re-check and atomically enforce availability at reservation time; show a conflict if another guest won.

### Official references

- [PostgreSQL range types](https://www.postgresql.org/docs/current/rangetypes.html)

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

## 57. Design cloud file storage and sync

9 · Complete case studies

Users upload files, organize folders, share access and synchronize versions across devices. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Users upload files, organize folders, share access and synchronize versions across devices. A ready file version must identify complete validated bytes owned by an authorized user. Concurrent edits must not silently erase a version. Exclude a full collaborative text editor from this file-sync design. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Separate the control plane—identity, folders, versions and permissions—from the bulk byte transfer. Upload retries, concurrent device versions, quota enforcement and permission loss are more important than merely listing a bucket.

### 1. Understand the problem and define the scope

Users upload files, organize folders, share access and synchronize versions across devices. A ready file version must identify complete validated bytes owned by an authorized user. Concurrent edits must not silently erase a version. Exclude a full collaborative text editor from this file-sync design.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

### 2. Estimate scale and identify bottlenecks

Assume 100,000 users upload 5 files/day averaging 10 MB. That is 500,000 files/day and 5 TB/day of raw new bytes, or about 58 MB/s averaged across the day. At 1 kB metadata per version, metadata adds about 500 MB/day raw. Thirty days retain 150 TB of new content before replication, compression or retention changes.

Separate the control plane—identity, folders, versions and permissions—from the bulk byte transfer. Upload retries, concurrent device versions, quota enforcement and permission loss are more important than merely listing a bucket.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

The app creates an upload record after authorizing the parent and quota, then grants scoped multipart permissions. The client sends bytes directly to storage, retries parts and calls complete. The server verifies checksums, size and content policy, then compares the expected file metadata version before publishing a new immutable content version. A conflict creates a visible alternate version or asks the user to resolve it. Sync clients consume a cursor-based change log; if history is too old, they rebuild from an authorized snapshot.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /files/{id}/uploads | Authorize parent and quota, base version and content size; return upload identity and scoped part permissions. |
| POST | /uploads/{id}/complete | Verify assembled content and compare expected metadata version; publish ready or return conflict. |
| GET | /changes?cursor=... | Authorized versioned change feed or snapshot fallback for sync clients. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| File | id PK, owner_id, parent_id, current_version, metadata_version, deleted_at | Stable identity separate from mutable path/name. |
| FileVersion | file_id + version UNIQUE, object_key, bytes, checksum, status | Immutable ready content; pending upload is not published. |
| ShareGrant | file_id, subject_id, permission, policy_version | Reads and downloads require current applicable permission. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Conflict policy | The device with the latest wall clock may silently overwrite every other version. | Use metadata compare-and-swap and explicit conflict handling; phone clocks are not an ownership protocol. |
| Deduplication | A global content hash may reveal that another user owns the same private file. | Deduplicate only within a justified trust scope and account for authorization, encryption and side-channel risks. |
| Sharing | An object key or permanent signed URL is sufficient access control. | Check grants and scope download credentials with deliberate expiry and revocation limits. |

### 5. Defend the final design and test failures

Use a transactional metadata store, immutable object versions and a retained change log. Start with a simple conflict-copy policy rather than inventing byte-level merge. Monitor incomplete-upload age, orphan bytes, version conflicts, sync lag and authorization failures. Back up metadata and keys as well as object bytes, and define trash/retention behaviour across all copies.

If metadata publication fails after bytes arrive, keep a pending upload that a reconciler can finish or clean. If a file is moved or access is revoked during an upload, completion must re-check authority. Signed download URLs may remain usable until expiry; immediate revocation requires a compatible serving boundary. A deleted file must not reappear when an old device later uploads stale metadata.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Users upload files, organize folders, share access and synchronize versions across devices. A ready file version must identify complete validated bytes owned by an authorized user. Concurrent edits must not silently erase a version. Exclude a full collaborative text editor from this file-sync design.

The app creates an upload record after authorizing the parent and quota, then grants scoped multipart permissions. The client sends bytes directly to storage, retries parts and calls complete. The server verifies checksums, size and content policy, then compares the expected file metadata version before publishing a new immutable content version. A conflict creates a visible alternate version or asks the user to resolve it. Sync clients consume a cursor-based change log; if history is too old, they rebuild from an authorized snapshot.

If metadata publication fails after bytes arrive, keep a pending upload that a reconciler can finish or clean. If a file is moved or access is revoked during an upload, completion must re-check authority. Signed download URLs may remain usable until expiry; immediate revocation requires a compatible serving boundary. A deleted file must not reappear when an old device later uploads stale metadata.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 100,000 users upload 5 files/day averaging 10 MB. That is 500,000 files/day and 5 TB/day of raw new bytes, or about 58 MB/s averaged across the day. At 1 kB metadata per version, metadata adds about 500 MB/day raw. Thirty days retain 150 TB of new content before replication, compression or retention changes.

Use a transactional metadata store, immutable object versions and a retained change log. Start with a simple conflict-copy policy rather than inventing byte-level merge. Monitor incomplete-upload age, orphan bytes, version conflicts, sync lag and authorization failures. Back up metadata and keys as well as object bytes, and define trash/retention behaviour across all copies.

### Instructional sketch

```text
UPDATE file
SET current_version = $new_version, metadata_version = metadata_version + 1
WHERE id = $file AND metadata_version = $expected_version
RETURNING metadata_version;
-- Zero rows: explicit conflict, not silent overwrite.
-- Publish only after upload integrity and authorization checks.
```

Compare-and-swap metadata example. Version records, command identity and change-log publication belong in the same appropriate transaction boundary.

### Six-step walkthrough

**1. Begin an authorized upload**

Validate parent access, quota and expected version. Create a pending upload before issuing scoped write credentials.

Check: Control plane

**2. Transfer bytes**

Upload parts directly under the upload identity. Checksums and bounded retries protect integrity without routing all bytes through the app.

Check: Data plane

**3. Verify completion**

The server checks stored size, checksums, content and current permission. A client success callback alone is not publication.

Check: Validation gate

**4. Compare the base version**

Publish metadata only if the expected version still matches, otherwise preserve the conflict explicitly. Do not trust device wall clocks.

Check: Optimistic conflict

**5. Notify sync clients**

Append a committed version or tombstone to the change log. Authorized clients resume from their last cursor or request a snapshot.

Check: Versioned changes

**6. Reconcile and clean**

Find pending/orphan uploads and apply retention rules. A restore drill verifies metadata, permissions, keys and bytes together.

Check: Lifecycle

### Predict before checking

Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

Reference: No. Compare the device’s base metadata version with the current server version. If both diverged, preserve content and create a visible conflict or use an explicitly supported merge rule. Do not discard bytes silently because one device clock is ahead. Sync tombstones and permission changes must also win under documented rules.

### Misconception

The device with the latest wall clock may silently overwrite every other version.

Correction: Use metadata compare-and-swap and explicit conflict handling; phone clocks are not an ownership protocol.

### Practical task

Work it out on paper or in your own project

- Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

- Write the assumptions and work through this example: Assume 100,000 users upload 5 files/day averaging 10 MB. That is 500,000 files/day and 5 TB/day of raw new bytes, or about 58 MB/s averaged across the day. At 1 kB metadata per version, metadata adds about 500 MB/day raw. Thirty days retain 150 TB of new content before replication, compression or retention changes.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Compare the device’s base metadata version with the current server version. If both diverged, preserve content and create a visible conflict or use an explicitly supported merge rule. Do not discard bytes silently because one device clock is ahead. Sync tombstones and permission changes must also win under documented rules.

### Common mistakes

- The device with the latest wall clock may silently overwrite every other version.

- How do you prevent a stale offline client from resurrecting a deleted or newly private file?

### Exercise

Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

Hint: Upload parts directly under the upload identity. Checksums and bounded retries protect integrity without routing all bytes through the app.

Hint: Append a committed version or tombstone to the change log. Authorized clients resume from their last cursor or request a snapshot.

Solution: No. Compare the device’s base metadata version with the current server version. If both diverged, preserve content and create a visible conflict or use an explicitly supported merge rule. Do not discard bytes silently because one device clock is ahead. Sync tombstones and permission changes must also win under documented rules.

### Interview questions

**Why separate file identity from its path?**

Names and folders can change while the underlying file remains the same. Stable identity lets versions, shares and sync history refer to the same object. Path-based identity alone makes moves look like unrelated deletes and creates.

Follow-up: How do you prevent a stale offline client from resurrecting a deleted or newly private file?

**How would you investigate this failure: Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?**

No. Compare the device’s base metadata version with the current server version. If both diverged, preserve content and create a visible conflict or use an explicitly supported merge rule. Do not discard bytes silently because one device clock is ahead. Sync tombstones and permission changes must also win under documented rules.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why separate file identity from its path?

**Practical:** Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

**Advanced:** How do you prevent a stale offline client from resurrecting a deleted or newly private file?

### Knowledge check

Which statement is the safest starting point for design cloud file storage and sync?

1. Adding more servers removes every correctness problem.

2. Use metadata compare-and-swap and explicit conflict handling; phone clocks are not an ownership protocol.

3. The device with the latest wall clock may silently overwrite every other version.

Answer: 2. Use metadata compare-and-swap and explicit conflict handling; phone clocks are not an ownership protocol.

### Official references

- [S3 multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)

- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 58. Design a video-sharing platform

9 · Complete case studies

Creators upload videos and viewers play authorized ready videos on varied networks. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Creators upload videos and viewers play authorized ready videos on varied networks. Publication follows validation and successful required renditions, not merely byte upload. Transcoding and moderation are asynchronous. Exclude live streaming, ads and recommendation ranking from the first design. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Delivery bytes can dwarf upload traffic. Compute for transcoding and bandwidth for playback are different bottlenecks. One celebrity video can be a cache hot key, while a transcoding backlog delays publication without necessarily breaking playback of existing ready videos.

### 1. Understand the problem and define the scope

Creators upload videos and viewers play authorized ready videos on varied networks. Publication follows validation and successful required renditions, not merely byte upload. Transcoding and moderation are asynchronous. Exclude live streaming, ads and recommendation ranking from the first design.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

### 2. Estimate scale and identify bottlenecks

Assume 10,000 uploads/day averaging 100 MB: 1 TB/day of originals. Assume 1 million daily viewers watch 10 minutes at an average 2 megabits/s: 1,000,000 × 600 × 2,000,000 ÷ 8 = 150 TB/day delivered, about 1.74 GB/s average. Renditions, bursts, region and CDN hit rate change both storage and origin bandwidth.

Delivery bytes can dwarf upload traffic. Compute for transcoding and bandwidth for playback are different bottlenecks. One celebrity video can be a cache hot key, while a transcoding backlog delays publication without necessarily breaking playback of existing ready videos.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

The creator uploads directly to object storage. Validation checks integrity, type and content policy in a constrained processing environment. A durable job creates several bitrate/resolution renditions and segmented output. Publish a versioned manifest only when the required output set is verified; keep incomplete assets hidden. The playback API authorizes the viewer and returns a manifest or signed delivery contract. The player selects a supported bitrate while a CDN serves immutable segments and protects the origin.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /videos/uploads | Creator authorization, quotas and scoped upload identity. |
| GET | /videos/{id}/status | Return uploaded/validating/transcoding/ready/failed with visible retry policy. |
| GET | /videos/{id}/playback | Check view permission and return an authorized versioned manifest or unavailable outcome. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Video | id PK, creator_id, visibility, state, source_object, version | Only approved ready versions are playable. |
| Rendition | video_id + source_version + profile UNIQUE, object_key, checksum, state | Retries cannot mix output from different source versions. |
| ProcessingJob | id PK, video_id, source_version, attempt, outcome | Bound retry and quarantine persistently failed input. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Processing | Upload completion means the video is ready to watch. | Use a durable processing state machine and publish only verified required renditions. |
| Delivery | Every segment must pass through the application server. | Use controlled CDN/object delivery for bulk bytes; keep access and publication in the application control plane. |
| Quality | Always force the largest rendition. | Provide supported adaptive choices and measure startup time, rebuffering, quality and delivery cost together. |

### 5. Defend the final design and test failures

Separate upload, processing and playback responsibilities. Use immutable source/output versions, deduplicated jobs and a manifest publication gate. Track time-to-ready, oldest job age, processing failure by profile, player startup, rebuffer ratio, CDN hit rate and origin bytes. Rate-limit uploads and sandbox parsers because untrusted media can stress CPU, memory and decoders.

A worker crash may leave partial rendition objects; replay the same source-version/profile job and publish only the complete verified set. Quarantine poison files rather than retrying forever. A cache outage can drive a huge origin burst, so bound fallback and plan popular-content warming if justified. Privacy changes must affect manifests, segment credentials and existing caches under a stated revocation window.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Creators upload videos and viewers play authorized ready videos on varied networks. Publication follows validation and successful required renditions, not merely byte upload. Transcoding and moderation are asynchronous. Exclude live streaming, ads and recommendation ranking from the first design.

The creator uploads directly to object storage. Validation checks integrity, type and content policy in a constrained processing environment. A durable job creates several bitrate/resolution renditions and segmented output. Publish a versioned manifest only when the required output set is verified; keep incomplete assets hidden. The playback API authorizes the viewer and returns a manifest or signed delivery contract. The player selects a supported bitrate while a CDN serves immutable segments and protects the origin.

A worker crash may leave partial rendition objects; replay the same source-version/profile job and publish only the complete verified set. Quarantine poison files rather than retrying forever. A cache outage can drive a huge origin burst, so bound fallback and plan popular-content warming if justified. Privacy changes must affect manifests, segment credentials and existing caches under a stated revocation window.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 10,000 uploads/day averaging 100 MB: 1 TB/day of originals. Assume 1 million daily viewers watch 10 minutes at an average 2 megabits/s: 1,000,000 × 600 × 2,000,000 ÷ 8 = 150 TB/day delivered, about 1.74 GB/s average. Renditions, bursts, region and CDN hit rate change both storage and origin bandwidth.

Separate upload, processing and playback responsibilities. Use immutable source/output versions, deduplicated jobs and a manifest publication gate. Track time-to-ready, oldest job age, processing failure by profile, player startup, rebuffer ratio, CDN hit rate and origin bytes. Rate-limit uploads and sandbox parsers because untrusted media can stress CPU, memory and decoders.

### Instructional sketch

```text
Video state: uploaded → validating → transcoding → ready | failed
Job key: (video_id, source_version, rendition_profile)
Manifest version: immutable list of verified segment objects
Publish pointer only after required renditions are ready
Player telemetry: startup_ms, rebuffer_ms, watched_ms, selected_bitrate
```

Protocol/state sketch. Codec licensing, browser support, accessibility captions and content policy require explicit product decisions; adaptive delivery is not just an MP4 URL.

### Six-step walkthrough

**1. Upload a source**

Authorize the creator and transfer bytes under a scoped upload record. The video remains unavailable for playback.

Check: Uploaded, not ready

**2. Validate the input**

Check integrity and policy before handing untrusted media to constrained processors. Reject or quarantine invalid content.

Check: Validation

**3. Create renditions**

Workers build deterministic output per source version and profile. Retry a failed job without mixing generations.

Check: Async compute

**4. Publish a manifest**

Verify required outputs and update the ready pointer. The manifest names immutable segments, not half-written temporary output.

Check: Publication gate

**5. Play through controlled delivery**

Authorize the viewer, then deliver supported renditions through object/CDN infrastructure. Adapt quality to observed conditions.

Check: Bulk byte path

**6. Measure user playback**

Watch startup and buffering alongside origin traffic and processing lag. A healthy upload API is not proof viewers can watch.

Check: Playback SLI

### Predict before checking

A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

Reference: No. Keep output unpublished until the expected segments and integrity checks are complete. Retry using a deterministic source-version/profile identity, clean abandoned partial data and atomically publish a ready manifest version. Test player behaviour while processing fails; existing ready videos should remain playable.

### Misconception

Upload completion means the video is ready to watch.

Correction: Use a durable processing state machine and publish only verified required renditions.

### Practical task

Work it out on paper or in your own project

- A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

- Write the assumptions and work through this example: Assume 10,000 uploads/day averaging 100 MB: 1 TB/day of originals. Assume 1 million daily viewers watch 10 minutes at an average 2 megabits/s: 1,000,000 × 600 × 2,000,000 ÷ 8 = 150 TB/day delivered, about 1.74 GB/s average. Renditions, bursts, region and CDN hit rate change both storage and origin bandwidth.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Keep output unpublished until the expected segments and integrity checks are complete. Retry using a deterministic source-version/profile identity, clean abandoned partial data and atomically publish a ready manifest version. Test player behaviour while processing fails; existing ready videos should remain playable.

### Common mistakes

- Upload completion means the video is ready to watch.

- How will a private video’s permission change affect already-issued manifests and segment URLs?

### Exercise

A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

Hint: Check integrity and policy before handing untrusted media to constrained processors. Reject or quarantine invalid content.

Hint: Authorize the viewer, then deliver supported renditions through object/CDN infrastructure. Adapt quality to observed conditions.

Solution: No. Keep output unpublished until the expected segments and integrity checks are complete. Retry using a deterministic source-version/profile identity, clean abandoned partial data and atomically publish a ready manifest version. Test player behaviour while processing fails; existing ready videos should remain playable.

### Interview questions

**Why separate playback bandwidth from upload throughput?**

Many viewers repeatedly read a small number of popular videos, while each original uploads once. Delivery can dominate network cost and origin pressure. CDN hit rate, bitrate and watch time matter more to that path than the upload API’s request count.

Follow-up: How will a private video’s permission change affect already-issued manifests and segment URLs?

**How would you investigate this failure: A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?**

No. Keep output unpublished until the expected segments and integrity checks are complete. Retry using a deterministic source-version/profile identity, clean abandoned partial data and atomically publish a ready manifest version. Test player behaviour while processing fails; existing ready videos should remain playable.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why separate playback bandwidth from upload throughput?

**Practical:** A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

**Advanced:** How will a private video’s permission change affect already-issued manifests and segment URLs?

### Knowledge check

Which statement is the safest starting point for design a video-sharing platform?

1. Use a durable processing state machine and publish only verified required renditions.

2. Upload completion means the video is ready to watch.

3. Adding more servers removes every correctness problem.

Answer: 1. Use a durable processing state machine and publish only verified required renditions.

### Official references

- [MDN: Media Source Extensions](https://developer.mozilla.org/en-US/docs/Web/API/Media_Source_Extensions_API)

- [S3 multipart](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)

## 59. Design a search engine

9 · Complete case studies

Crawl an explicitly allowed collection of web pages, index their text and return relevant keyword results with snippets. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Crawl an explicitly allowed collection of web pages, index their text and return relevant keyword results with snippets. Respect crawl rules and deletion policy. The first scope is a bounded corpus, not the entire public web. Exclude ad auctions and personalized ranking initially. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Crawling is a scheduled network workload with per-host constraints; query serving is a latency-sensitive retrieval workload. Freshness, relevance and coverage compete for budget. A crawler allowed to fetch arbitrary URLs also needs SSRF and redirect controls.

### 1. Understand the problem and define the scope

Crawl an explicitly allowed collection of web pages, index their text and return relevant keyword results with snippets. Respect crawl rules and deletion policy. The first scope is a bounded corpus, not the entire public web. Exclude ad auctions and personalized ranking initially.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

### 2. Estimate scale and identify bottlenecks

Assume 10 million pages averaging 50 kB of fetched content: about 500 GB raw. Refreshing all once per day would require about 116 fetches/s average, before retries, politeness and skew. Assume 1 million searches/day: about 11.6 queries/s average. A chosen 20× query peak is about 232/s. Index size depends on analysis, postings, fields and replicas, not a fixed ratio.

Crawling is a scheduled network workload with per-host constraints; query serving is a latency-sensitive retrieval workload. Freshness, relevance and coverage compete for budget. A crawler allowed to fetch arbitrary URLs also needs SSRF and redirect controls.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

A scheduler chooses allowed crawl tasks using host budgets and freshness signals. Fetchers validate destinations and redirects, parse supported content, canonicalize and deduplicate documents. An analyzer tokenizes text and builds an inverted index: a term points to candidate document IDs rather than scanning every page. Query serving applies compatible analysis, retrieves and ranks candidates, and creates safe snippets. Publish index generations or versioned updates with deletion support. The authoritative document metadata and retained content permit rebuilding derived indexes.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| POST | /crawl-jobs | Administrative allowed seed set, policy and budget; never an unrestricted public fetch proxy. |
| GET | /search?q=... | Bounded query, filters and cursor; return document IDs, snippets and freshness metadata. |
| DELETE | /documents/{id} | Authorized removal/tombstone that propagates to serving indexes and caches. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Document | id PK, canonical_url, content_version, fetched_at, status, source_hash | Stable identity, deduplicated/canonical source and deletion state. |
| Posting | term → ordered document references, positions and field statistics | Derived inverted index; compatible analyzer/query semantics. |
| CrawlTask | url, host, next_fetch_at, attempt, policy_version | Bound per-host rate, redirects and retry age. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Retrieval | Scan every raw page for every user query. | Use a derived inverted index for lexical candidates and rank a bounded set under a latency budget. |
| Freshness | Crawl every site as fast as possible. | Respect allowed scope, host policies, per-host budgets, conditional fetches and a measured freshness schedule. |
| Modern additions | Vector search replaces all exact-term retrieval automatically. | Add semantic/hybrid retrieval only when relevance evaluation shows value; exact names and codes still need lexical behaviour. |

### 5. Defend the final design and test failures

Start with a bounded corpus, durable crawl queue, document store and a search engine for the derived index. Separate crawl and query capacity. Evaluate relevance with judged query examples, including typos, identifiers, empty results and removed content. Track crawl failures, index age, query p99, result relevance and deletion lag. Snippets must escape untrusted text.

A malformed or blocked host must not monopolize workers. Bound redirects and payload size, and prevent access to internal metadata/private addresses under a robust fetch policy. During index rebuild, serve a validated generation and cut over deliberately. Deletions must not reappear after an older crawl task or index replay. A query cache must carry the relevant index/policy version.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Crawl an explicitly allowed collection of web pages, index their text and return relevant keyword results with snippets. Respect crawl rules and deletion policy. The first scope is a bounded corpus, not the entire public web. Exclude ad auctions and personalized ranking initially.

A scheduler chooses allowed crawl tasks using host budgets and freshness signals. Fetchers validate destinations and redirects, parse supported content, canonicalize and deduplicate documents. An analyzer tokenizes text and builds an inverted index: a term points to candidate document IDs rather than scanning every page. Query serving applies compatible analysis, retrieves and ranks candidates, and creates safe snippets. Publish index generations or versioned updates with deletion support. The authoritative document metadata and retained content permit rebuilding derived indexes.

A malformed or blocked host must not monopolize workers. Bound redirects and payload size, and prevent access to internal metadata/private addresses under a robust fetch policy. During index rebuild, serve a validated generation and cut over deliberately. Deletions must not reappear after an older crawl task or index replay. A query cache must carry the relevant index/policy version.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 10 million pages averaging 50 kB of fetched content: about 500 GB raw. Refreshing all once per day would require about 116 fetches/s average, before retries, politeness and skew. Assume 1 million searches/day: about 11.6 queries/s average. A chosen 20× query peak is about 232/s. Index size depends on analysis, postings, fields and replicas, not a fixed ratio.

Start with a bounded corpus, durable crawl queue, document store and a search engine for the derived index. Separate crawl and query capacity. Evaluate relevance with judged query examples, including typos, identifiers, empty results and removed content. Track crawl failures, index age, query p99, result relevance and deletion lag. Snippets must escape untrusted text.

### Instructional sketch

```text
Documents:
D1: "red running shoes"
D2: "blue walking shoes"
Postings:
red → [D1]
shoes → [D1, D2]
Query "red shoes" → combine candidates → rank → safe snippet
Delete D1 → tombstone + remove from active index generation
```

Tiny inverted-index example. Real analysis needs language rules, positions, statistics, ranking and update semantics; no claim is made that this matches a commercial search company’s internal design.

### Six-step walkthrough

**1. Schedule an allowed crawl**

Select a permitted URL under host rate and freshness policy. Bound destinations, redirects and object size before fetching.

Check: Crawl budget

**2. Parse and version content**

Validate and normalize content, preserve document identity and record the fetched version. Untrusted text remains untrusted.

Check: Document version

**3. Build postings**

Analyze text into terms and candidate references. Publish updates with tombstones so replay cannot undo a newer deletion.

Check: Inverted index

**4. Analyze a query**

Apply compatible query analysis and retrieve a bounded candidate set. Do not scan the entire raw corpus per request.

Check: Candidate retrieval

**5. Rank and explain results**

Rank candidates and create escaped snippets with useful source and freshness information. An empty result is a valid outcome.

Check: Relevance + safety

**6. Evaluate and rebuild**

Use judged queries, latency and deletion tests before switching index versions. Keep a controlled rollback or rebuild procedure.

Check: Quality evidence

### Predict before checking

A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

Reference: Version document state and deletion policy. Reject a stale crawl/index update that precedes the current tombstone or authorization decision. Apply deletion to active indexes and caches, verify with a query test and preserve the rule during a full rebuild.

### Misconception

Scan every raw page for every user query.

Correction: Use a derived inverted index for lexical candidates and rank a bounded set under a latency budget.

### Practical task

Work it out on paper or in your own project

- A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

- Write the assumptions and work through this example: Assume 10 million pages averaging 50 kB of fetched content: about 500 GB raw. Refreshing all once per day would require about 116 fetches/s average, before retries, politeness and skew. Assume 1 million searches/day: about 11.6 queries/s average. A chosen 20× query peak is about 232/s. Index size depends on analysis, postings, fields and replicas, not a fixed ratio.

- Compare your result with the worked solution, then change one assumption.

Expected: Version document state and deletion policy. Reject a stale crawl/index update that precedes the current tombstone or authorization decision. Apply deletion to active indexes and caches, verify with a query test and preserve the rule during a full rebuild.

### Common mistakes

- Scan every raw page for every user query.

- How do you compare a new analyzer or ranking method without relying only on click-through rate?

### Exercise

A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

Hint: Validate and normalize content, preserve document identity and record the fetched version. Untrusted text remains untrusted.

Hint: Rank candidates and create escaped snippets with useful source and freshness information. An empty result is a valid outcome.

Solution: Version document state and deletion policy. Reject a stale crawl/index update that precedes the current tombstone or authorization decision. Apply deletion to active indexes and caches, verify with a query test and preserve the rule during a full rebuild.

### Interview questions

**Why keep raw or normalized documents as well as an index?**

The index is a derived structure optimized for retrieval. Retained authoritative content and metadata allow re-analysis, auditing and rebuilding when analyzers or ranking features change. Retention and deletion policies still apply to those copies.

Follow-up: How do you compare a new analyzer or ranking method without relying only on click-through rate?

**How would you investigate this failure: A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?**

Version document state and deletion policy. Reject a stale crawl/index update that precedes the current tombstone or authorization decision. Apply deletion to active indexes and caches, verify with a query test and preserve the rule during a full rebuild.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why keep raw or normalized documents as well as an index?

**Practical:** A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

**Advanced:** How do you compare a new analyzer or ranking method without relying only on click-through rate?

### Knowledge check

Which statement is the safest starting point for design a search engine?

1. Scan every raw page for every user query.

2. Adding more servers removes every correctness problem.

3. Use a derived inverted index for lexical candidates and rank a bounded set under a latency budget.

Answer: 3. Use a derived inverted index for lexical candidates and rank a bounded set under a latency budget.

### Official references

- [Elastic: full-text search](https://www.elastic.co/docs/solutions/search/full-text)

- [Robots exclusion protocol](https://www.rfc-editor.org/rfc/rfc9309)

## 60. Design an e-commerce platform

9 · Complete case studies

Customers discover products, keep a cart, place an order, pay and track fulfilment. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Customers discover products, keep a cart, place an order, pay and track fulfilment. A confirmed order must have a valid inventory and payment outcome under the stated policy. The cart is an intention, not an inventory reservation. Exclude multi-seller settlement and recommendation ranking initially. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Read-heavy catalogue traffic and scarce-inventory writes need separate contracts. A single discounted SKU can be hotter than the rest of the catalogue combined. Price, promotion, tax and shipping must be snapshotted or versioned when an order is accepted so later catalogue edits do not rewrite history.

### 1. Understand the problem and define the scope

Customers discover products, keep a cart, place an order, pay and track fulfilment. A confirmed order must have a valid inventory and payment outcome under the stated policy. The cart is an intention, not an inventory reservation. Exclude multi-seller settlement and recommendation ranking initially.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

### 2. Estimate scale and identify bottlenecks

Assume 1 million daily users make 20 catalogue reads and 0.05 orders each. That is 20 million reads/day, about 231/s average, and 50,000 orders/day, about 0.58/s average. An assumed 100× sale peak gives about 58 orders/s. Ten lines at 200 bytes each add about 100 MB/day raw line snapshots, separate from product media and indexes.

Read-heavy catalogue traffic and scarce-inventory writes need separate contracts. A single discounted SKU can be hotter than the rest of the catalogue combined. Price, promotion, tax and shipping must be snapshotted or versioned when an order is accepted so later catalogue edits do not rewrite history.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Catalogue and search can be cached, but checkout revalidates current terms. The first design can use one transactional database to create an order and reserve stock together. Record an outbox event for payment work. A worker uses a stable provider intent, while the order remains pending until the outcome is resolved. After payment and reservation ownership are verified, commit confirmation and publish fulfilment work. If inventory later moves to another service, model the workflow as explicit state transitions and compensations; a saga is not an ACID transaction across providers.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| GET | /products?query=... | Search/browse with bounded pages and documented freshness. |
| POST | /orders | Stable checkout key, cart version and shipping intent; revalidate price and reserve inventory atomically where required. |
| GET | /orders/{id} | Owner-authorized pending/paid/confirmed/fulfilling/cancelled outcome and next action. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Order | id PK, customer_id, command_key, status, total_minor, currency | One logical checkout result per scoped key; retain price/policy snapshot. |
| OrderLine | order_id + line_id, sku, quantity, unit_price_minor, tax_snapshot | Immutable accepted commercial terms or explicit revisions. |
| InventoryReservation | id PK, order_id, sku, quantity, expires_at, state | Atomic stock budget; release/confirm under known ownership. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Checkout | The browser cart total is the final price and stock promise. | Revalidate server-side, snapshot accepted terms and atomically reserve the authoritative stock budget. |
| Transactions | A saga rolls back every external effect instantly. | Persist each step and compensation, allow pending/failed compensation states, and reconcile uncertain provider outcomes. |
| Catalogue scale | A cache is the source of truth for the last unit. | Use cache for discovery and an authoritative conditional reservation for scarce stock. |

### 5. Defend the final design and test failures

Start with a modular application, relational order/inventory authority, object delivery for media and a durable outbox. Add service boundaries only with clear ownership and operating needs. Monitor checkout conversion separately from correctness, stock conflicts, pending-payment age, outbox lag and fulfilment duplicates. Protect customer addresses and do not store raw payment card data in a learning architecture.

Race two checkouts for one unit, then lose one provider reply. The losing inventory command must not become a confirmed order, and the pending payment must not spawn a new charge identity. If a reservation expires before late payment success, refund or otherwise compensate under policy. A fulfilment consumer must deduplicate so a replay does not ship two parcels.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Customers discover products, keep a cart, place an order, pay and track fulfilment. A confirmed order must have a valid inventory and payment outcome under the stated policy. The cart is an intention, not an inventory reservation. Exclude multi-seller settlement and recommendation ranking initially.

Catalogue and search can be cached, but checkout revalidates current terms. The first design can use one transactional database to create an order and reserve stock together. Record an outbox event for payment work. A worker uses a stable provider intent, while the order remains pending until the outcome is resolved. After payment and reservation ownership are verified, commit confirmation and publish fulfilment work. If inventory later moves to another service, model the workflow as explicit state transitions and compensations; a saga is not an ACID transaction across providers.

Race two checkouts for one unit, then lose one provider reply. The losing inventory command must not become a confirmed order, and the pending payment must not spawn a new charge identity. If a reservation expires before late payment success, refund or otherwise compensate under policy. A fulfilment consumer must deduplicate so a replay does not ship two parcels.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 1 million daily users make 20 catalogue reads and 0.05 orders each. That is 20 million reads/day, about 231/s average, and 50,000 orders/day, about 0.58/s average. An assumed 100× sale peak gives about 58 orders/s. Ten lines at 200 bytes each add about 100 MB/day raw line snapshots, separate from product media and indexes.

Start with a modular application, relational order/inventory authority, object delivery for media and a durable outbox. Add service boundaries only with clear ownership and operating needs. Monitor checkout conversion separately from correctness, stock conflicts, pending-payment age, outbox lag and fulfilment duplicates. Protect customer addresses and do not store raw payment card data in a learning architecture.

### Instructional sketch

```text
Order: created → stock_reserved → payment_pending → confirmed → fulfilling
Failure branch: payment_failed → release_stock
Unknown branch: reconcile_payment before release/confirm policy
Outbox keys: order_id + event_type + version
Fulfilment key: order_id + shipment_plan_version
```

State-machine outline. Returns, partial shipment, split payment and multiple warehouses require additional states and invariants; the first scope deliberately excludes them.

### Six-step walkthrough

**1. Revalidate the cart**

The server checks current price, eligibility and cart version. A cached product page cannot promise final stock or price.

Check: Server terms

**2. Reserve stock and order**

Atomically reserve inventory and persist the order under a stable checkout identity. Reject conflicts without reporting a successful order.

Check: Stock invariant

**3. Publish follow-up work**

Commit an outbox event with the state change. A retrying worker can resume without relying on the original HTTP process.

Check: Durable intent

**4. Resolve payment**

Use the original payment identity and preserve pending outcomes. A timeout is not a new instruction to charge.

Check: External boundary

**5. Confirm or compensate**

Check reservation ownership before confirmation. If it is lost, apply a visible refund/reconciliation policy instead of inventing stock.

Check: State machine

**6. Fulfil once logically**

Deduplicate shipment work and monitor pending exceptions. Replayed events must not cause a second parcel for the same shipment plan.

Check: Operational recovery

### Predict before checking

Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

Reference: No. Verify current reservation ownership. If stock was reassigned, preserve the truth of the inventory invariant and reconcile or refund the payment under a documented policy. Record the compensation durably and retry it idempotently. A customer-visible pending exception is more honest than selling stock that no longer exists.

### Misconception

The browser cart total is the final price and stock promise.

Correction: Revalidate server-side, snapshot accepted terms and atomically reserve the authoritative stock budget.

### Practical task

Work it out on paper or in your own project

- Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

- Write the assumptions and work through this example: Assume 1 million daily users make 20 catalogue reads and 0.05 orders each. That is 20 million reads/day, about 231/s average, and 50,000 orders/day, about 0.58/s average. An assumed 100× sale peak gives about 58 orders/s. Ten lines at 200 bytes each add about 100 MB/day raw line snapshots, separate from product media and indexes.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Verify current reservation ownership. If stock was reassigned, preserve the truth of the inventory invariant and reconcile or refund the payment under a documented policy. Record the compensation durably and retry it idempotently. A customer-visible pending exception is more honest than selling stock that no longer exists.

### Common mistakes

- The browser cart total is the final price and stock promise.

- How would you migrate inventory into its own service without losing the existing stock invariant?

### Exercise

Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

Hint: Atomically reserve inventory and persist the order under a stable checkout identity. Reject conflicts without reporting a successful order.

Hint: Check reservation ownership before confirmation. If it is lost, apply a visible refund/reconciliation policy instead of inventing stock.

Solution: No. Verify current reservation ownership. If stock was reassigned, preserve the truth of the inventory invariant and reconcile or refund the payment under a documented policy. Record the compensation durably and retry it idempotently. A customer-visible pending exception is more honest than selling stock that no longer exists.

### Interview questions

**Why is an outbox useful at checkout?**

It commits the order change and intent to publish follow-up work together in one database boundary. A publisher can retry after crashes. Consumers still need duplicate handling, and external payment or shipment effects still need their own outcome contracts.

Follow-up: How would you migrate inventory into its own service without losing the existing stock invariant?

**How would you investigate this failure: Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?**

No. Verify current reservation ownership. If stock was reassigned, preserve the truth of the inventory invariant and reconcile or refund the payment under a documented policy. Record the compensation durably and retry it idempotently. A customer-visible pending exception is more honest than selling stock that no longer exists.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why is an outbox useful at checkout?

**Practical:** Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

**Advanced:** How would you migrate inventory into its own service without losing the existing stock invariant?

### Knowledge check

Which statement is the safest starting point for design an e-commerce platform?

1. Adding more servers removes every correctness problem.

2. Revalidate server-side, snapshot accepted terms and atomically reserve the authoritative stock budget.

3. The browser cart total is the final price and stock promise.

Answer: 2. Revalidate server-side, snapshot accepted terms and atomically reserve the authoritative stock budget.

### Official references

- [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

- [Stripe idempotency](https://docs.stripe.com/api/idempotent_requests)

## 61. Design a taxi-hailing application

9 · Complete case studies

Riders request trips, nearby eligible drivers receive offers, one driver accepts, and both see trip status and recent location. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Riders request trips, nearby eligible drivers receive offers, one driver accepts, and both see trip status and recent location. One driver must not hold two active assignments, and one trip must not confirm two drivers. Exclude pooled rides, dynamic pricing optimization and navigation routing internals. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Location search is approximate and freshness-sensitive, while assignment is a transactional decision. A nearby driver in a geo index can already be busy or have stale coordinates. Search candidates broadly enough near cell boundaries, then verify availability and timestamp before an offer.

### 1. Understand the problem and define the scope

Riders request trips, nearby eligible drivers receive offers, one driver accepts, and both see trip status and recent location. One driver must not hold two active assignments, and one trip must not confirm two drivers. Exclude pooled rides, dynamic pricing optimization and navigation routing internals.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

### 2. Estimate scale and identify bottlenecks

Assume 100,000 online drivers send a location every 4 seconds: 25,000 updates/s before retries. At 100 bytes/update, raw input is about 2.5 MB/s or 216 GB/day if every point is retained. Storing only a recent searchable position is much smaller. Assume 100 trip requests/s at peak; matching and location ingest have very different workloads.

Location search is approximate and freshness-sensitive, while assignment is a transactional decision. A nearby driver in a geo index can already be busy or have stale coordinates. Search candidates broadly enough near cell boundaries, then verify availability and timestamp before an offer.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Ingest driver locations into a bounded recent-location index, dropping obsolete sequences and retaining only the history justified by policy. A matcher queries nearby cells, expands across boundaries, filters stale/ineligible candidates and sends bounded offers. A driver accept command checks offer expiry and atomically claims both the trip and driver under one authority or an equivalent coordinated assignment protocol. Publish committed assignment events to rider and driver connections. Later state transitions—arrived, started, completed, cancelled—validate the actor and expected version.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| PUT | /drivers/me/location | Driver-authenticated position with sequence, device time and server receipt time; validate bounds and rate. |
| POST | /trips | Rider-authorized pickup/drop-off and stable command identity; return searching state. |
| POST | /offers/{id}/accept | Authorized driver and offer version; atomic assignment or expired/conflict result. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| DriverState | driver_id PK, active_trip_id, availability_version | One active assignment under authoritative control. |
| RecentLocation | driver_id, geo_cell, lat, lon, sequence, received_at, expires_at | Derived candidate index; stale/out-of-order points cannot replace newer state silently. |
| TripOffer | id PK, trip_id, driver_id, expires_at, status, assignment_version | A temporary offer is distinct from a confirmed assignment. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Geo search | The nearest indexed driver is guaranteed free and current. | Treat geo results as candidates; verify freshness and authoritative availability before confirming an assignment. |
| Matching | Two independent matchers may confirm the same driver and fix it later. | Enforce atomic trip/driver ownership with version or transaction checks; losing offers return conflict. |
| Location retention | Keep every precise location forever because storage is cheap. | Minimize precision and retention according to product, safety and privacy requirements; separate live lookup from justified history. |

### 5. Defend the final design and test failures

Use separate location-ingest and assignment paths, a geo index for candidates, transactional trip/driver state and push updates with replayable status. Partition geography carefully but keep cross-cell ownership rules explicit. Measure location age, match delay, offer expiry, duplicate assignments and reconnection recovery. In dense zones, limit candidate fanout and use admission controls instead of a notification storm.

A driver can disconnect after accepting. The rider should query the durable assignment rather than creating another trip immediately. A stale or duplicate accept cannot override a newer assignment. Test two matchers, two offers and one driver in a controlled race. During partition or failover, do not let independent regions confirm conflicting assignments merely to keep both UIs responsive.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Riders request trips, nearby eligible drivers receive offers, one driver accepts, and both see trip status and recent location. One driver must not hold two active assignments, and one trip must not confirm two drivers. Exclude pooled rides, dynamic pricing optimization and navigation routing internals.

Ingest driver locations into a bounded recent-location index, dropping obsolete sequences and retaining only the history justified by policy. A matcher queries nearby cells, expands across boundaries, filters stale/ineligible candidates and sends bounded offers. A driver accept command checks offer expiry and atomically claims both the trip and driver under one authority or an equivalent coordinated assignment protocol. Publish committed assignment events to rider and driver connections. Later state transitions—arrived, started, completed, cancelled—validate the actor and expected version.

A driver can disconnect after accepting. The rider should query the durable assignment rather than creating another trip immediately. A stale or duplicate accept cannot override a newer assignment. Test two matchers, two offers and one driver in a controlled race. During partition or failover, do not let independent regions confirm conflicting assignments merely to keep both UIs responsive.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 100,000 online drivers send a location every 4 seconds: 25,000 updates/s before retries. At 100 bytes/update, raw input is about 2.5 MB/s or 216 GB/day if every point is retained. Storing only a recent searchable position is much smaller. Assume 100 trip requests/s at peak; matching and location ingest have very different workloads.

Use separate location-ingest and assignment paths, a geo index for candidates, transactional trip/driver state and push updates with replayable status. Partition geography carefully but keep cross-cell ownership rules explicit. Measure location age, match delay, offer expiry, duplicate assignments and reconnection recovery. In dense zones, limit candidate fanout and use admission controls instead of a notification storm.

### Instructional sketch

```text
BEGIN;
-- Lock trip and candidate driver in a consistent global order.
-- Check offer version, server expiry, trip SEARCHING and driver FREE.
-- Set trip.driver_id and driver.active_trip_id atomically.
-- Record assignment event and original command outcome.
COMMIT;
```

Transaction outline. A real schema needs uniqueness constraints and a deadlock/retry policy. A geo-cell entry or a cache lock alone does not enforce the two-sided assignment invariant.

### Six-step walkthrough

**1. Receive recent locations**

Validate driver identity and sequence, then update a bounded recent-location view. Do not let an old point overwrite a newer one.

Check: 25k updates/s assumed

**2. Create a trip request**

Persist one searching trip under a stable command identity. A retried mobile request must not spawn duplicate rides.

Check: Searching

**3. Find candidate drivers**

Query neighbouring cells and filter age, eligibility and estimated distance. Geo proximity is not confirmed availability.

Check: Candidates only

**4. Send bounded offers**

Create expiring offers and notify selected drivers. Limit fanout and measure offer age instead of broadcasting to everyone.

Check: Offer state

**5. Accept atomically**

Claim the still-searching trip and free driver under one authoritative transition. A second acceptance loses explicitly.

Check: One assignment

**6. Resume from durable status**

After a lost reply or reconnect, fetch the committed trip version. Push and location views must not invent a second assignment.

Check: Recovery

### Predict before checking

Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

Reference: The authoritative accept transition checks both driver and trip state atomically. Only one command can claim the driver; the other receives an explicit conflict or expired offer and resumes matching. Persist command identities so a lost reply returns the existing assignment rather than creating another trip.

### Misconception

The nearest indexed driver is guaranteed free and current.

Correction: Treat geo results as candidates; verify freshness and authoritative availability before confirming an assignment.

### Practical task

Work it out on paper or in your own project

- Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

- Write the assumptions and work through this example: Assume 100,000 online drivers send a location every 4 seconds: 25,000 updates/s before retries. At 100 bytes/update, raw input is about 2.5 MB/s or 216 GB/day if every point is retained. Storing only a recent searchable position is much smaller. Assume 100 trip requests/s at peak; matching and location ingest have very different workloads.

- Compare your result with the worked solution, then change one assumption.

Expected: The authoritative accept transition checks both driver and trip state atomically. Only one command can claim the driver; the other receives an explicit conflict or expired offer and resumes matching. Persist command identities so a lost reply returns the existing assignment rather than creating another trip.

### Common mistakes

- The nearest indexed driver is guaranteed free and current.

- How do cross-cell matching, clock skew and stale driver locations affect fairness and assignment safety?

### Exercise

Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

Hint: Persist one searching trip under a stable command identity. A retried mobile request must not spawn duplicate rides.

Hint: Claim the still-searching trip and free driver under one authoritative transition. A second acceptance loses explicitly.

Solution: The authoritative accept transition checks both driver and trip state atomically. Only one command can claim the driver; the other receives an explicit conflict or expired offer and resumes matching. Persist command identities so a lost reply returns the existing assignment rather than creating another trip.

### Interview questions

**Why separate recent location from trip authority?**

Locations are high-rate, stale-tolerant candidate data. Confirmed assignment is a lower-rate invariant requiring coordinated ownership. Separating them lets the location path degrade or drop old points without weakening the trip promise.

Follow-up: How do cross-cell matching, clock skew and stale driver locations affect fairness and assignment safety?

**How would you investigate this failure: Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?**

The authoritative accept transition checks both driver and trip state atomically. Only one command can claim the driver; the other receives an explicit conflict or expired offer and resumes matching. Persist command identities so a lost reply returns the existing assignment rather than creating another trip.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** Why separate recent location from trip authority?

**Practical:** Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

**Advanced:** How do cross-cell matching, clock skew and stale driver locations affect fairness and assignment safety?

### Knowledge check

Which statement is the safest starting point for design a taxi-hailing application?

1. Treat geo results as candidates; verify freshness and authoritative availability before confirming an assignment.

2. The nearest indexed driver is guaranteed free and current.

3. Adding more servers removes every correctness problem.

Answer: 1. Treat geo results as candidates; verify freshness and authoritative availability before confirming an assignment.

### Official references

- [PostGIS: spatial indexing](https://postgis.net/workshops/postgis-intro/indexing.html)

- [PostgreSQL locking](https://www.postgresql.org/docs/current/explicit-locking.html)

## 62. Design a collaborative document editor

9 · Complete case studies

Authorized users edit a shared text document, see other cursors and reconnect after brief offline work. Work from the user promise through estimates, APIs, data ownership, trade-offs and recovery.

### Before you start

Study the linked prerequisites below, then try the problem before opening its worked decisions

### Goals

- State the user promise, scope and correctness rule in plain language.

- Estimate scale, then connect APIs and data to one complete request path.

- Defend two design choices and explain the case-specific failure drill.

### Everyday picture

Picture the smallest real service that could fulfil this promise: Authorized users edit a shared text document, see other cursors and reconnect after brief offline work. Concurrent edits must converge under a chosen algorithm without losing acknowledged durable operations. Cursor presence is temporary. Exclude spreadsheets, arbitrary rich-layout fidelity and end-to-end encryption in the first release. The hard part is keeping that promise when a reply is late, a request arrives twice or a machine disappears.

### Why this matters

Sending whole text on every keystroke with last-write-wins loses concurrent changes. The core choice is an operation/merge model such as OT or CRDT, plus durable update storage, document authorization, compaction and reconnect semantics. Neither algorithm automatically supplies those operating boundaries.

### 1. Understand the problem and define the scope

Authorized users edit a shared text document, see other cursors and reconnect after brief offline work. Concurrent edits must converge under a chosen algorithm without losing acknowledged durable operations. Cursor presence is temporary. Exclude spreadsheets, arbitrary rich-layout fidelity and end-to-end encryption in the first release.

Write the user promise before selecting products. Separate an acknowledged success from accepted or pending work. List what is deliberately outside this first design, then confirm those boundaries with your reviewer.

- A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

### 2. Estimate scale and identify bottlenecks

Assume 100,000 connected editors and 2 editing operations/s each at peak: 200,000 operations/s. At an assumed 200 bytes/operation before fanout, input is 40 MB/s. A ten-editor document can multiply outgoing delivery; a very popular single document is a hot partition. Snapshot frequency trades replay cost against write and storage work.

Sending whole text on every keystroke with last-write-wins loses concurrent changes. The core choice is an operation/merge model such as OT or CRDT, plus durable update storage, document authorization, compaction and reconnect semantics. Neither algorithm automatically supplies those operating boundaries.

- Treat these values as exercise assumptions, not real-company figures or benchmarks. Change one assumption and identify which component is affected first.

### 3. Design APIs, data and the normal path

Choose an established synchronization algorithm/library and define its document type before implementing networking. A CRDT can support mergeable concurrent updates; OT generally transforms operations against a coordinated history. Their storage and coordination trade-offs differ, so do not mix informal custom rules. On connect, authorize the user and exchange a snapshot plus missing updates or a state vector. Persist validated updates, then acknowledge durability and broadcast. Compact snapshots with a verified replay boundary while preserving any history needed for supported offline clients.

The contracts below are sketches for a whiteboard design. Add authentication, input bounds, error schemas and version rules before implementing a production API.

| Method | Path | Contract |
| --- | --- | --- |
| GET | /documents/{id} | Authorize and return a snapshot plus synchronization version/state vector. |
| WS | /documents/{id}/sync | Authorized document subscription carrying bounded algorithm-specific updates and acknowledgements. |
| POST | /documents/{id}/shares | Owner-authorized policy change with explicit effect on existing sessions and offline updates. |
| Entity | Fields | Invariant |
| --- | --- | --- |
| Document | id PK, owner_id, policy_version, snapshot_ref, snapshot_version | Stable ownership and permission authority. |
| UpdateLog | document_id + update_id UNIQUE, payload, committed_at, algorithm_version | Persist updates before durable acknowledgement under the chosen contract. |
| Presence | document_id + session_id, cursor, expires_at | Ephemeral bounded data; not part of the permanent document content. |

### 4. Compare technology and infrastructure decisions

Choose components by the invariant and the access pattern. Each option below changes an operational or correctness cost; none is a universal product recommendation.

| Decision | Tempting shortcut | Defended approach |
| --- | --- | --- |
| Concurrency | Last-write-wins whole-document replacement preserves everyone’s typing. | Use a tested OT or CRDT model with explicit update identity, convergence tests and a defined content type. |
| Persistence | A CRDT library automatically makes every update durably stored. | Separate merge semantics from server storage, acknowledgement, backup and replay contracts. |
| Access loss | An offline editor may replay every old update after permission is revoked. | Re-check current edit permission and document policy on reconnect and receipt; define rejection or recovery for disallowed updates. |

### 5. Defend the final design and test failures

Start with a proven text CRDT or OT implementation, per-document access control, durable updates/snapshots and a bounded sync gateway. Keep presence separate and allow it to expire. Track update acknowledgement latency, reconnect replay bytes, snapshot verification, document hot spots and unauthorized updates. Test convergence using multiple clients, duplicate/out-of-order delivery and offline edits; then test durability separately by restarting the server.

A server crash after broadcasting but before persistence can make clients believe changes survived when they did not. Define the meaning of acknowledgement and persist before promising durability. Compaction must not drop causal or replay information still needed under the supported offline window. Permission revocation should close or downgrade active sessions and reject stale writes; algorithmic mergeability does not grant authorization.

- Walk through a duplicate request, a lost reply, an unavailable dependency and a restart. Name the durable state and the user-visible result at each point.

- Start with one deployment region unless the prompt needs more. Add regional recovery only with explicit ownership, RPO, RTO and failover tests.

### Engineering model

Authorized users edit a shared text document, see other cursors and reconnect after brief offline work. Concurrent edits must converge under a chosen algorithm without losing acknowledged durable operations. Cursor presence is temporary. Exclude spreadsheets, arbitrary rich-layout fidelity and end-to-end encryption in the first release.

Choose an established synchronization algorithm/library and define its document type before implementing networking. A CRDT can support mergeable concurrent updates; OT generally transforms operations against a coordinated history. Their storage and coordination trade-offs differ, so do not mix informal custom rules. On connect, authorize the user and exchange a snapshot plus missing updates or a state vector. Persist validated updates, then acknowledge durability and broadcast. Compact snapshots with a verified replay boundary while preserving any history needed for supported offline clients.

A server crash after broadcasting but before persistence can make clients believe changes survived when they did not. Define the meaning of acknowledgement and persist before promising durability. Compaction must not drop causal or replay information still needed under the supported offline window. Permission revocation should close or downgrade active sessions and reject stale writes; algorithmic mergeability does not grant authorization.

### Worked estimate

All scale figures in this case are fictional assumptions for design practice.

Assume 100,000 connected editors and 2 editing operations/s each at peak: 200,000 operations/s. At an assumed 200 bytes/operation before fanout, input is 40 MB/s. A ten-editor document can multiply outgoing delivery; a very popular single document is a hot partition. Snapshot frequency trades replay cost against write and storage work.

Start with a proven text CRDT or OT implementation, per-document access control, durable updates/snapshots and a bounded sync gateway. Keep presence separate and allow it to expire. Track update acknowledgement latency, reconnect replay bytes, snapshot verification, document hot spots and unauthorized updates. Test convergence using multiple clients, duplicate/out-of-order delivery and offline edits; then test durability separately by restarting the server.

### Instructional sketch

```text
// Yjs illustration: model merge, not server durability.
import * as Y from 'yjs';
const a = new Y.Doc();
const b = new Y.Doc();
a.getText('body').insert(0, 'Hello');
const update = Y.encodeStateAsUpdate(a);
Y.applyUpdate(b, update);
Y.applyUpdate(b, update); // duplicate update is merge-safe
console.log(b.getText('body').toString()); // Hello
```

Requires the separately installed Yjs package in a practice project. This example demonstrates a mergeable update; it does not implement authentication, durable server storage, transport or a complete editor.

### Six-step walkthrough

**1. Authorize and synchronize**

Check document access, then exchange the snapshot and missing update information under the chosen algorithm.

Check: Policy + state

**2. Create a local update**

The editor produces a bounded algorithm-specific operation. Cursor presence is a different temporary message type.

Check: Edit vs presence

**3. Persist before a durable ACK**

Validate and store the update identity/payload under the server contract. Broadcasting alone is not a durability guarantee.

Check: Acknowledgement boundary

**4. Merge concurrent updates**

Authorized peers apply the tested OT/CRDT protocol, including duplicate and reordered delivery behaviour. Avoid homemade text overwrite rules.

Check: Convergence

**5. Reconnect and re-check rights**

Exchange only missing permitted state. An offline update does not bypass a later permission revocation.

Check: Replay + authorization

**6. Compact and verify**

Create a snapshot with a known replay boundary and test reconstruction before pruning history. Keep the supported offline contract explicit.

Check: Bounded history

### Predict before checking

A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

Reference: No. Mergeability and permission are separate. Re-check current document policy before accepting updates or sending history. Reject disallowed writes and provide a product-defined local recovery/export path if appropriate. Test active sessions and offline replays after revocation, without revealing newly protected content.

### Misconception

Last-write-wins whole-document replacement preserves everyone’s typing.

Correction: Use a tested OT or CRDT model with explicit update identity, convergence tests and a defined content type.

### Practical task

Work it out on paper or in your own project

- A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

- Write the assumptions and work through this example: Assume 100,000 connected editors and 2 editing operations/s each at peak: 200,000 operations/s. At an assumed 200 bytes/operation before fanout, input is 40 MB/s. A ten-editor document can multiply outgoing delivery; a very popular single document is a hot partition. Snapshot frequency trades replay cost against write and storage work.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Mergeability and permission are separate. Re-check current document policy before accepting updates or sending history. Reject disallowed writes and provide a product-defined local recovery/export path if appropriate. Test active sessions and offline replays after revocation, without revealing newly protected content.

### Common mistakes

- Last-write-wins whole-document replacement preserves everyone’s typing.

- How will snapshot compaction preserve the supported offline window while limiting replay and metadata growth?

### Exercise

A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

Hint: The editor produces a bounded algorithm-specific operation. Cursor presence is a different temporary message type.

Hint: Exchange only missing permitted state. An offline update does not bypass a later permission revocation.

Solution: No. Mergeability and permission are separate. Re-check current document policy before accepting updates or sending history. Reject disallowed writes and provide a product-defined local recovery/export path if appropriate. Test active sessions and offline replays after revocation, without revealing newly protected content.

### Interview questions

**How is collaborative editing different from a WebSocket text broadcast?**

A broadcast only delivers messages. Collaborative editing needs a defined merge/order algorithm, update identity, reconnect protocol, persistence, compaction and access policy. Test convergence and durability as separate promises.

Follow-up: How will snapshot compaction preserve the supported offline window while limiting replay and metadata growth?

**How would you investigate this failure: A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?**

No. Mergeability and permission are separate. Re-check current document policy before accepting updates or sending history. Reject disallowed writes and provide a product-defined local recovery/export path if appropriate. Test active sessions and offline replays after revocation, without revealing newly protected content.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How is collaborative editing different from a WebSocket text broadcast?

**Practical:** A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

**Advanced:** How will snapshot compaction preserve the supported offline window while limiting replay and metadata growth?

### Knowledge check

Which statement is the safest starting point for design a collaborative document editor?

1. Last-write-wins whole-document replacement preserves everyone’s typing.

2. Adding more servers removes every correctness problem.

3. Use a tested OT or CRDT model with explicit update identity, convergence tests and a defined content type.

Answer: 3. Use a tested OT or CRDT model with explicit update identity, convergence tests and a defined content type.

### Official references

- [Yjs documentation](https://docs.yjs.dev/)

- [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 63. Final preparation, mock interviews and design reviews

10 · Interview readiness

Interview readiness means explaining decisions under changing requirements, not memorizing a company diagram. Practise aloud, review with a rubric and repeat the parts where your reasoning is weak.

### Before you start

Complete at least one case study independently before using the rubric

### Goals

- Choose a prompt: Interview readiness means explaining decisions under changing requirements, not memorizing a company diagram. Practise aloud, review with a rubric and repeat the parts where your reasoning is weak.

- Accept a constraint change: Repeat the same case after fixing the weakest category, then attempt a different system to check whether the reasoning transfers.

- Practise: You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?

### Everyday picture

Knowing a recipe by heart is different from cooking when one ingredient is missing and six more guests arrive. Good practice changes the conditions so you learn why the recipe works. System design practice should change traffic, failure and correctness assumptions too.

### Why this matters

A learner can recognize every architecture word yet struggle to connect them. A timed design, a written decision record and a failure drill reveal what is actually understood.

### Engineering model

For foundation practice, trace requests and define terms without jargon. For practical depth, add data models, estimates, atomic updates, timeouts and operating signals. For advanced depth, defend migrations, ownership, correlated failures, cost, recovery and organizational constraints.

Run a mock with a clear scope and timebox. Record assumptions before drawing. When challenged, revise a decision using the new requirement instead of defending an obsolete assumption. Honest uncertainty plus a test plan is better than an invented guarantee.

Assess reasoning separately from fluency. Score requirements, math, data ownership, normal path, failure handling and trade-offs. Keep a short list of missed concepts and revisit their lessons. No fixed years-of-experience label guarantees an employer’s expected depth.

### Worked estimate

First design chat for 10,000 connected users. Then change the prompt to poor mobile connectivity, a regional outage and strict deletion requirements.

Use six rubric categories scored 0, 1 or 2, for a maximum of 12 self-assessment points. The score guides revision only; it is not a hiring predictor or a pass certificate.

Repeat the same case after fixing the weakest category, then attempt a different system to check whether the reasoning transfers.

### Instructional sketch

```text
0 = absent / unsupported
1 = stated but incomplete
2 = justified with scenario-specific evidence

Score: scope, estimates, model, request path, failure, trade-offs
Next practice: one changed assumption + one written improvement
```

Use the worksheet after answering, not while reading a reference solution. Peer review should cite a specific omission or strength rather than only a total score.

### Six-step walkthrough

**1. Choose a prompt**

Select one case study and read only its scope first. Write your own assumptions before opening the worked design.

Check: Independent attempt

**2. Explain the first model**

State users, invariants, estimates and data ownership aloud. Make the request path understandable to a teammate unfamiliar with the drawing.

Check: Clarity

**3. Accept a constraint change**

Change traffic, consistency or geography. Identify which earlier assumption no longer holds and revise the affected part.

Check: Adaptation

**4. Walk a failure**

Choose a duplicate, timeout or unavailable owner. Explain the durable state and user-visible result before discussing retries.

Check: Correctness

**5. Score with evidence**

Use the six-category rubric and cite one concrete improvement for each weak category. A fluent answer can still miss the invariant.

Check: Self-assessment

**6. Schedule another attempt**

Revisit the relevant lesson, then solve again without notes. Move to a different case to test transfer rather than recall.

Check: Deliberate practice

### Predict before checking

You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?

Reference: No. Revisit pending outcomes, durable command identity and reconciliation, then repeat that failure path aloud. Update the diagram only to make ownership and recovery explicit. Practise a second case with the same uncertain-outcome pattern to verify understanding transfers.

### Misconception

Memorizing a reference architecture makes someone interview-ready for every role.

Correction: Practise explaining and revising decisions with explicit assumptions, failure paths and evidence.

### Practical task

Work it out on paper or in your own project

- You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?

- Write the assumptions and work through this example: Use six rubric categories scored 0, 1 or 2, for a maximum of 12 self-assessment points. The score guides revision only; it is not a hiring predictor or a pass certificate.

- Compare your result with the worked solution, then change one assumption.

Expected: No. Revisit pending outcomes, durable command identity and reconciliation, then repeat that failure path aloud. Update the diagram only to make ownership and recovery explicit. Practise a second case with the same uncertain-outcome pattern to verify understanding transfers.

### Common mistakes

- Memorizing a reference architecture makes someone interview-ready for every role.

- What evidence would make you reject your preferred design after a load test or recovery drill?

### Exercise

You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?

Hint: State users, invariants, estimates and data ownership aloud. Make the request path understandable to a teammate unfamiliar with the drawing.

Hint: Use the six-category rubric and cite one concrete improvement for each weak category. A fluent answer can still miss the invariant.

Solution: No. Revisit pending outcomes, durable command identity and reconciliation, then repeat that failure path aloud. Update the diagram only to make ownership and recovery explicit. Practise a second case with the same uncertain-outcome pattern to verify understanding transfers.

### Interview questions

**How should a senior answer differ from an early-career answer?**

Depth should grow in trade-offs, ownership, migrations, correlated failures and operational evidence, while the basic explanation remains clear. Experience is not an excuse for more jargon or unsupported product guarantees.

Follow-up: What evidence would make you reject your preferred design after a load test or recovery drill?

**How would you investigate this failure: You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?**

No. Revisit pending outcomes, durable command identity and reconciliation, then repeat that failure path aloud. Update the diagram only to make ownership and recovery explicit. Practise a second case with the same uncertain-outcome pattern to verify understanding transfers.

Follow-up: Which assumption would you test first, and what evidence would make you change your design?

### Practice depth

**Foundation:** How should a senior answer differ from an early-career answer?

**Practical:** You finish a mock with a polished diagram but cannot explain what happens after a payment timeout. Are you finished?

**Advanced:** What evidence would make you reject your preferred design after a load test or recovery drill?

### Knowledge check

Which statement is the safest starting point for final preparation, mock interviews and design reviews?

1. Practise explaining and revising decisions with explicit assumptions, failure paths and evidence.

2. Memorizing a reference architecture makes someone interview-ready for every role.

3. Adding more servers removes every correctness problem.

Answer: 1. Practise explaining and revising decisions with explicit assumptions, failure paths and evidence.

### Official references

- [Google SRE: postmortem culture](https://sre.google/sre-book/postmortem-culture/)
