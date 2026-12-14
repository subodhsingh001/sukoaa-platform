# System-design practice worksheet

Try each prompt before reading the worked design. All scale figures are fictional.

## Reusable design record

1. Users, actions and non-goals.

2. Invariant and authoritative owner.

3. Traffic, peak, bytes and retention with units.

4. APIs, keys, states and one complete normal path.

5. Duplicate, timeout, crash, restore and permission-loss paths.

6. Two options, chosen compromise, metrics and validation.

## Mock-interview rubric

Score scope, estimates, data model, request path, failure and trade-offs: 0 absent, 1 stated, 2 justified. Maximum 12. This is a revision tool, not a hiring prediction.

## Case prompts

### Design a URL shortener

Users create a short alias for an HTTP or HTTPS URL and later redirect through that alias. An active alias identifies one intended destination; it must not silently change because two creators collide. Include expiry, ownership and abuse reporting. Keep advertising, recommendation and global analytics outside the first release.

Failure drill: An alias is blocked for abuse while it is cached for an hour. What can you honestly promise about blocking time?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a ticket-booking system

Customers browse shows, hold assigned seats for a short period, pay and receive confirmation. At most one confirmed booking owns a given (show, seat). A hold is temporary and a payment timeout is not proof of failure. Exclude resale and seat recommendations from the first design.

Failure drill: A payment succeeds after the hold expires and another customer acquires the seat. What must the system do?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a news feed

Users publish posts, follow accounts and read a personalized chronological feed in the first release. Users must not see posts they are forbidden to read. A short freshness delay is acceptable by assumption; removing access must follow an explicit propagation policy. Exclude machine-learned ranking initially.

Failure drill: An author with 10 million followers posts during a queue backlog. How do you keep ordinary feeds usable?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a notification system

Deliver transactional and optional notifications through email, SMS and push. Respect current user preferences and tenant boundaries. A request being accepted is not the same as a provider accepting it or a person reading it. Exclude campaign optimization from the first release.

Failure drill: The provider accepted an SMS, but the reply was lost and the worker crashed. Can a second provider be used immediately without duplication risk?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a chat application

Users send one-to-one and small-group messages, receive new-message updates and catch up after reconnecting. A server-acknowledged message must have durable history under the stated durability policy. Presence and typing may be approximate. End-to-end encrypted content is an optional separate scope requiring explicit key management.

Failure drill: A phone sends a message, loses the acknowledgement and reconnects. How do you avoid duplicate messages?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design an auction platform

Sellers publish timed auctions and buyers submit bids. For this first design, bids are explicit amounts rather than proxy bidding. A bid is accepted only under one authoritative ordering and closing rule. The winning accepted bid and final outcome must agree. Exclude live video and recommendation ranking.

Failure drill: A bid waits for a lock until after the closing time. Can it win simply because the browser sent it before the deadline?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design an online rental platform

Guests search listings and request reservations for date ranges. A confirmed listing-night cannot belong to overlapping reservations. Hosts manage availability and guests pay through a separate pending workflow. Use one listing timezone and half-open date ranges for the first design. Exclude pricing recommendations and multi-property bundles.

Failure drill: Two guests request overlapping stays but different check-in dates. Is a unique key on (listing_id, start_date) sufficient?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design cloud file storage and sync

Users upload files, organize folders, share access and synchronize versions across devices. A ready file version must identify complete validated bytes owned by an authorized user. Concurrent edits must not silently erase a version. Exclude a full collaborative text editor from this file-sync design.

Failure drill: Two offline devices edit the same file and later reconnect. Should the server use whichever device clock is later?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a video-sharing platform

Creators upload videos and viewers play authorized ready videos on varied networks. Publication follows validation and successful required renditions, not merely byte upload. Transcoding and moderation are asynchronous. Exclude live streaming, ads and recommendation ranking from the first design.

Failure drill: A worker dies after writing half a rendition. Can the manifest reference its current directory immediately?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a search engine

Crawl an explicitly allowed collection of web pages, index their text and return relevant keyword results with snippets. Respect crawl rules and deletion policy. The first scope is a bounded corpus, not the entire public web. Exclude ad auctions and personalized ranking initially.

Failure drill: A page is deleted, but an older queued crawl finishes later. How do you prevent it from returning to results?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design an e-commerce platform

Customers discover products, keep a cart, place an order, pay and track fulfilment. A confirmed order must have a valid inventory and payment outcome under the stated policy. The cart is an intention, not an inventory reservation. Exclude multi-seller settlement and recommendation ranking initially.

Failure drill: Payment succeeded, but the inventory reservation expired before confirmation. Can you simply mark the order confirmed?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a taxi-hailing application

Riders request trips, nearby eligible drivers receive offers, one driver accepts, and both see trip status and recent location. One driver must not hold two active assignments, and one trip must not confirm two drivers. Exclude pooled rides, dynamic pricing optimization and navigation routing internals.

Failure drill: Two riders receive an offer from the same driver, and the driver taps accept on both. How do you preserve correctness?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:

### Design a collaborative document editor

Authorized users edit a shared text document, see other cursors and reconnect after brief offline work. Concurrent edits must converge under a chosen algorithm without losing acknowledged durable operations. Cursor presence is temporary. Exclude spreadsheets, arbitrary rich-layout fidelity and end-to-end encryption in the first release.

Failure drill: A user edits offline, loses access to the document, then reconnects. Should mergeable updates automatically be accepted?

Your assumptions:

Your estimates and model:

Your failure response:

Evidence and next improvement:
