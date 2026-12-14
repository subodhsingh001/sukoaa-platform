# System-design course audit and implementation

Reviewed 14 December 2026. Baseline: the latest supplied full Sukoaa project, overlaid with the supplied RxJS direct update and Angular studio fix. This is a source update; it does not publish www.sukoaa.com.

## Before and after

The baseline had 25 concept lessons with narrated video, captions, notes, exercises and two interview prompts each. It had one combined SeatSpot capstone, but no beginner sequence or thirteen complete end-to-end case studies.

The update retains those 25 URLs and media files, adds 25 foundation/method/preparation lessons and 13 case-study lessons, and orders all 63 into 10 modules. Every lesson has a six-step interactive walkthrough. Case studies add five worked design stages, API and data tables, technology choices and a failure drill.

## Coverage against the supplied screenshots

The screenshots are a topical reference only. All added explanations, estimates and cases are original. No access to the paid course’s lectures is claimed.

| Reference topic | Course lesson IDs | Work |
| --- | --- | --- |
| Networking: client/server, IP, forward and reverse proxies | `client-server-and-ip` | Expanded with request boundaries and diagnostics |
| DNS, load balancers, API gateway, CDN | `dns-management`, `load-balancing`, `api-gateway`, `cdn` | Existing lessons retained; linked into networking sequence |
| TCP, UDP, QUIC, HTTP and REST | `tcp-udp-and-quic`, `http-and-rest` | Added transport versus business guarantees and API contracts |
| Real-time and modern APIs | `websockets-sse-and-polling`, `graphql-and-grpc` | Added reconnect, replay, resolver cost and deadlines |
| Architecture styles and multi-tier design | `architecture-patterns` | Added layers, physical tiers and modular monolith trade-offs |
| Microservices and events | `microservices`, `event-driven-architecture`, `service-discovery` | Existing teaching retained and prerequisites clarified |
| Sessions, serialization, CORS | `sessions-and-stateless-services`, `serialization`, `cors-and-browser-security` | Added browser, schema and state boundaries |
| Vertical, horizontal, diagonal and autoscaling | `scaling-strategies`, `vertical-scaling`, `horizontal-scaling`, `auto-scaling` | Added combined sizing and downstream pool budgets |
| CAP and SQL/NoSQL/polyglot | `cap-and-consistency`, `sql-nosql-and-polyglot` | Added per-operation consistency and projection ownership |
| Replication, sharding and partitioning | `database-replication`, `database-sharding`, `data-partitioning` | Existing lessons retained |
| Object storage, filesystems and big data | `object-storage`, `distributed-file-systems`, `big-data-and-stream-processing` | Added upload publication, repair, event time and replay |
| Caching, queues, concurrency and database tuning | `caching`, `message-queues`, `concurrency-and-parallelism`, `database-performance` | Existing cache/queue lessons plus new bounded-concurrency and plan teaching |
| Reliability, failover, backups and recovery | `high-availability`, `fault-tolerance`, `backups-and-point-in-time-recovery`, `disaster-recovery`, `multi-region-setup` | Added backup-chain and complete restore reasoning |
| Authentication, data and network security | `authentication-and-authorization`, `encryption-and-secrets`, `network-segmentation` | Added object/tenant permission, secret and key lifecycle |
| Observability, release safety and tracing | `observability-and-slos`, `distributed-tracing`, `zero-downtime-deployments` | Added user-centred SLIs and budgets |
| Blueprint and final preparation | `system-design-blueprint`, `final-interview-preparation` | Added worksheet, timebox and evidence-based self-review |

## Complete case studies

Every case follows scope/invariants, scale/bottlenecks, APIs/data/normal path, options/decisions, final design/failures. Figures are hypothetical and diagrams are conceptual.

| Case | Main correctness or operating question |
| --- | --- |
| Design a URL shortener | An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time? |
| Design a ticket-booking system | A payment succeeds after the hold expires and another customer acquires the seat. What must the system do? |
| Design a news feed | An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable? |
| Design a notification system | The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk? |
| Design a chat application | A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages? |
| Design an auction platform | A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline? |
| Design an online rental platform | Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient? |
| Design cloud file storage and sync | Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later? |
| Design a video-sharing platform | A worker dies after writing half a rendition. Can the manifest reference its current directory immediately? |
| Design a search engine | A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results? |
| Design an e-commerce platform | Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed? |
| Design a taxi-hailing application | Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness? |
| Design a collaborative document editor | A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted? |

## Learning experience

- Beginner start and ten-module navigation; old progress remains in `sukoaa-system-design-v1`.

- Previous/next navigation uses the expanded sequence; the existing Python backend learning path still resolves its selected original lesson IDs.

- Search indexes every system-design lesson; the sitemap derives routes from the expanded catalogue.

- Learner-started Play/Pause, step speed, restart and manual controls. Moving paths stop on pause. Reduced-motion preferences disable motion.

- Horizontal regions keep diagrams and API/data tables readable at small widths; written steps carry the same teaching information.

- A capacity lab shows units, formulas and calculation limits without claiming instance benchmarks.

- Notes and a practice worksheet are downloadable. The notes exporter reads both original and extended data and includes all cases.

## Delivery size and browser cost

Search, sitemap helpers and the learning path import a lightweight summary catalogue rather than full lesson/transcript JSON. The server catalogue validates it against the full source and fails the build if summaries are stale. The capacity lab has no chart or animation dependency. Media is lazy-loaded (`preload="none"`), and no new package dependency is introduced.

## Media scope

The update preserves 25 actual prerecorded narrated videos (about 95 minutes), captions and audio. The 38 additions are complete written lessons and interactive diagrams; new MP4 recordings were not produced. Pages without recorded media render no video player or fabricated media URL.

## Maintainer files

- `lib/system-design/extended-lessons.json`: 38 added lesson records.

- `lib/system-design/extended-teaching.json`: goals, misconceptions, tasks and practice depths.

- `lib/system-design/case-studies.json`: 13 detailed workshops.

- `lib/system-design/curriculum.json`: explicit route order and module membership.

- `scripts/system-design/export-guide.py`: regenerate notes; optional `--output` creates a portable written handbook and copies existing media unless `--no-media` is used.

## Validation

See the release README for final check results. Database snippets are labelled instructional: the stock condition and rental exclusion were additionally exercised with the project’s PostgreSQL WASM runtime; that check is not a multi-connection race benchmark.

## Technical reference review

Official references include MDN HTTP/CORS/SSE, IETF HTTP/TCP/QUIC/WebSocket/robots protocols, PostgreSQL isolation/locking/ranges/EXPLAIN/backup/time functions, Google SRE, OWASP authorization/secrets/password guidance, S3 multipart uploads, Elastic full-text search and Yjs. Product-specific settings must match the deployed version; the lessons avoid claiming generic exactly-once external effects or global company architectures.
