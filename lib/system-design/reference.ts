export const glossary = [
 ['Invariant','A rule that must remain true, such as one confirmed owner for a show seat.'],
 ['Latency','Time taken by one operation. State where the measurement starts and ends.'],
 ['Throughput','Completed work per unit of time, such as successful requests per second.'],
 ['p99','The latency value at or below which 99% of the measured observations fall; it is not an average.'],
 ['Idempotency','Repeating the same logical operation has its intended single effect under a defined identity and retention contract.'],
 ['Replica','A copy of data or a service. Specify whether it accepts writes and how current it is.'],
 ['Partition','Either a division of data/work or, in network-failure discussions, a communication break. Say which meaning you intend.'],
 ['Source of truth','The authoritative owner used to decide a fact; a cache or search projection may be only a derived copy.'],
 ['Backpressure','A way for a downstream limit to slow, reject or bound incoming work instead of accumulating it forever.'],
 ['Fencing','Rejecting actions from an old or invalid owner at the protected resource, not merely hoping its lease expired.'],
 ['Outbox','A durable record of follow-up work committed with a business change, then published by a retrying process.'],
 ['RPO / RTO','Recovery-point objective limits acceptable data loss; recovery-time objective limits restoration time for a stated service.'],
 ['SLI / SLO','A service indicator and its target over a defined window. Define good events and eligible events explicitly.'],
 ['TOCTOU','Time of check to time of use: state may change after a check but before an action; protect the actual decision boundary.'],
 ['Projection','A derived view built for a query, such as a feed inbox or search index; it needs replay, deletion and freshness rules.'],
 ['Reconciliation','Checking durable records or an external authority to resolve an uncertain or inconsistent outcome.']
] as const;
export const courseFaq = [
 ['What should I know before starting?','Basic programming helps, but the course begins with clients, servers and requests. Before database-heavy cases, practise SELECT, keys, transactions and conditional updates. Follow each case’s prerequisite links rather than skipping unfamiliar terms.'],
 ['Do I need cloud accounts or paid tools?','The explanations, animations, calculations and design exercises work without a cloud account. Code blocks are instructional sketches unless explicitly described as a runnable example. Try implementation work in a local practice project; provider-specific experiments may need separate setup.'],
 ['How should I use the videos and animations?','The existing 25 lessons have prerecorded video, captions and transcripts. Every lesson has a six-step interactive diagram. The 38 additions use written teaching and interactive walkthroughs. Play is optional, and reduced-motion users can read and step manually.'],
 ['How do I know I understand a topic?','Explain the normal path without looking, state the invariant, then introduce a timeout, duplicate or crash. Work the exercise before opening the answer. For a case study, write your own APIs and data model and defend two trade-offs. Mark completion only after this self-check.'],
 ['Which questions fit my experience?','Foundation prompts focus on vocabulary and request paths. Practical prompts add estimates, atomic state and operations. Advanced prompts add migration, ownership, correlated failure and recovery. These are practice depths rather than a promise about a particular employer or years-of-experience cutoff.']
] as const;
