SUKOAA SYSTEM DESIGN COURSE UPDATE
14 December 2026

WHAT CHANGED
63 lessons in 10 ordered modules: the original 25 concept URLs, 25 new foundation/method/preparation lessons, and 13 complete case studies.

Case studies: URL shortener, ticket booking, news feed, notifications, chat, auctions, rentals, cloud file storage, video sharing, search engine, e-commerce, taxi matching, collaborative document editor.

Each case has five worked stages: scope/invariant, scale/bottlenecks, APIs/data/normal path, competing choices, final design/failure handling. There are original scenarios, estimates, API/data tables, worked answers, misconceptions and foundation/practical/advanced interview prompts.

Every lesson has a six-step interactive diagram. Added Play/Pause, pace and restart controls; moving paths pause with the walkthrough. Existing videos use lazy loading. Mobile tables and diagrams have their own scroll regions. Progress and notes keep the original storage key and format.

Includes a glossary, prerequisite links, capacity calculator, downloadable complete notes and a practice worksheet. Search discovers every lesson, and sitemap paths come from the expanded catalogue.

MEDIA SCOPE
The existing 25 prerecorded narrated videos, captions and audio are retained (about 95 minutes). The 38 added lessons use complete written teaching and interactive walkthroughs. New MP4 recordings are not included. No page advertises a recording that does not exist.

INSTALL IN YOUR CURRENT PROJECT
This is a focused update ZIP, not a complete standalone project. The flat ZIP contains app/, components/, lib/, public/, scripts/ and tests/ directly. Do not put them inside a directory named files/.

1. Keep the downloaded ZIP outside your repository. Back up or commit your current work and create a branch, for example:
   git switch -c feature/system-design-course

2. Extract Sukoaa-System-Design-Course-Update.zip into the folder containing your existing package.json, merging directories and replacing the listed files. Keep the existing public/learn/system-design media files. This ZIP does not delete them.

3. Use Node 24. No new dependencies were introduced. If dependencies are not installed, run npm ci first. Then run:
   npm run typecheck
   npm test
   npm run build

4. Run npm run dev and open /learn/system-design. Check /learn/system-design/design-ticket-booking and /learn/system-design/design-collaborative-editor as examples.

5. Review git diff --stat and your deployment preview before publishing through your normal process. This delivery does not deploy www.sukoaa.com.

BASELINE AND COMPATIBILITY
Built from the latest supplied Sukoaa full-project ZIP, with the supplied RxJS direct update and Angular studio fix overlaid. All original system-design IDs, media paths and progress format remain. The Python backend path still selects its existing system-design lessons by ID. A single import in that path now uses a small summary module to avoid shipping full lesson content to the browser.

Files outside this update remain in your project. The earlier compiler fixes are not reimplemented or removed by this package. Check your own diff if your local branch has newer edits to any replaced file.

MAINTAINING THE COURSE
- lib/system-design/extended-lessons.json: new concepts and case overview/practice data.
- extended-teaching.json: goals, predictions, labs and interview depths.
- case-studies.json: detailed five-stage case workshops, APIs, records and decisions.
- curriculum.json: ordering and module membership.
- reference.ts: glossary and course FAQ.
- summary.ts + summaries.json: lightweight browser search/path data.

After editing lesson titles, IDs, summaries, media membership or case membership, run:
   python3 scripts/system-design/export-guide.py
This regenerates summaries and downloadable notes. The server catalogue fails the build if the summaries are stale, rather than leaving renamed or missing lessons hidden.

Optional portable written handbook:
   python3 scripts/system-design/export-guide.py --output ../system-design-offline --no-media
Omit --no-media to copy the 25 existing video/audio/caption sets too. The portable handbook has written traces; interactive diagrams and saved progress are on the website.

TEACHING LIMITS
All scale figures are stated fictional assumptions, not company metrics or benchmarks. Cases are hypothetical designs, not claims about actual company internals. Instructional snippets are labelled sketches rather than complete production services. The capacity calculator shows dimensional estimates, not server-sizing recommendations. Self-assessment is not automatic interview grading.

FINAL VALIDATION
- Node 24.24.0.
- npm run typecheck: passed.
- npm test: 556 passed, 0 failed, 0 skipped.
- npm run build and source-completeness check: passed.
- All 63 lessons server-render; original media/caption integrity checks pass.
- Browser QA: directory and ticket case at 320, 375, 768 and 1280 px, no page-wide horizontal overflow; scroll regions contain wide tables/diagrams.
- Play/Pause/manual diagram steps, keyboard tabs, calculator updates/invalid input, saved notes and completion after returning: passed.
- Existing load-balancing video decoded and played (231.802 seconds).
- PostgreSQL WASM: single conditional stock claim, overlapping rental rejected, adjacent rental accepted. This is not a multi-connection concurrency benchmark.
- Reduced-motion styles reviewed in source; no OS-level media emulation or full screen-reader user study.

See docs/36-SYSTEM-DESIGN-COVERAGE-AUDIT.md for the topic-by-topic comparison and docs/system-design-verification.json for the check record.
