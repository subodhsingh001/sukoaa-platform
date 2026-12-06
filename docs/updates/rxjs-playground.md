# RxJS playground

SUKOAA RXJS PLAYGROUND UPDATE
6 December 2026

New page: /tools/rxjs

This is a built-in playground using RxJS 7.8.2, not an embedded StackBlitz page.
It runs actual JavaScript and RxJS in a sandboxed worker, with an editor, console
and visual stream timeline. observe(stream$, 'Label') subscribes and sends next,
error and completion events to the timeline. Ordinary console.log also works.

15 editable examples:
- of + map + filter
- Subject, BehaviorSubject and ReplaySubject
- debounceTime + distinctUntilChanged
- switchMap, mergeMap, concatMap and exhaustMap
- combineLatest and forkJoin
- catchError and takeUntil
- TestScheduler marble assertions
- new Observable: subscriptions and teardown

Each example has a goal, a real-world scenario, expected behaviour, a challenge
and a hint. The Observable example shows why two subscriptions to a cold stream
start its producer twice. The mapping examples use timer-based fake requests.
No HTTP requests are sent by those examples.

Other exports from rxjs, rxjs/operators and rxjs/testing can be used too.
DOM-dependent APIs and network-based integrations are unavailable in a run.
The runner transforms module syntax; it is not a full TypeScript type checker.

Run, Stop, font size, local draft save/load and JavaScript download are included.
Options uses the existing shared outside-click/Escape dismissal behaviour.
Ctrl/Cmd+Enter runs; Ctrl/Cmd+S saves a local draft. Saving is explicit, not cloud.

The timeline groups emissions within 20 ms into a numbered marker. The console
retains each individual event and timestamp. Browser timings vary; use
TestScheduler for deterministic time assertions.

Limits:
- imports: rxjs, rxjs/operators, rxjs/testing
- 50,000 source characters; 250 output events
- selected run window: 2, 4 or 8 seconds
- the parent watchdog stops an unresponsive worker
- no DOM, browser storage, credentials or network access inside runs
- the self-hosted runtime is downloaded lazily on the first Run (about 3.5 MB
  before HTTP compression); no CDN, account or model key is needed

WHAT WAS VERIFIED
- npm run typecheck: passed
- npm run build: passed; 436 generated HTML pages
- npm test: 540 passed, zero failed
- All 15 examples ran in Chrome, including a real TestScheduler assertion
- The operator tests verify actual RxJS results, deliberate marble-test failure,
  cleanup, source limits, bounded output, restricted imports and discovery
- Browser checks verified blocked network access and unavailable document/storage
- Stop interrupted a busy loop, and a later example ran successfully
- Draft save/load and outside-click Options dismissal worked
- No horizontal page overflow at 320, 375, 768 and 1280 px; a mobile-width run worked

The existing learning-path fixes are retained. Native PostgreSQL examples/tests
from that earlier work remain unverified in this environment; this RxJS change
does not modify or newly validate them. Physical devices and screen readers were
not separately certified.

APPLY ON WINDOWS
1. Extract this ZIP outside your Git repository.
2. Back up or commit your current work.
3. Copy the CONTENTS of the files folder into your project root:
   C:\subodh\Sukoaa-Platform\sukoaa-platform
   Allow matching files to be replaced. Do not create a nested files directory.
4. In that project folder, using Node 24, run:

   npm ci
   npm run typecheck
   npm test
   npm run build

5. Open /tools/rxjs locally, or after your normal Vercel deployment.

This is a cumulative update relative to your uploaded app(10).zip, so it includes
the earlier corrected learning path too. Applying the previous learning-path ZIP
first is not required. It does not contain node_modules, build caches, local
secrets or the private capstone reference solution. The private solution remains
in the previous update package, outside public assets.

The Tools page, Learn menu, command search and sitemap include the new page.
No GitHub push or Vercel deployment was performed. Commit extracted code, not ZIPs.

EXAMPLE TO TRY
import { of, map } from 'rxjs';
observe(of(1, 2, 3).pipe(map(n => n * 2)), 'Result');

Result: 2, 4, 6, then complete.

REFERENCE DOCUMENTATION
https://rxjs.dev/guide/overview
https://rxjs.dev/api/testing/TestScheduler
https://github.com/ReactiveX/rxjs/tree/7.8.2

RxJS and TypeScript upstream licenses are included under public/runtime/rxjs.
