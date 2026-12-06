export type RxExample = {id: string; title: string; goal: string; scenario: string; expected: string; challenge: string; hint: string; code: string};
export const rxExamples: RxExample[] = [
 {id:'map-filter',title:'Start here: map and filter',goal:'Transform values, then keep only the values you need.',scenario:'Turn product prices into discounted prices and exclude small orders.',expected:'The result stream emits 40 and 60, then completes.',challenge:'Keep prices of at least 20 instead. Predict the new output before running.',hint:'map transforms each value. filter keeps values for which its condition is true.',code:`import { of, map, filter } from 'rxjs';

const prices$ = of(10, 20, 30);
const result$ = prices$.pipe(
  map(price => price * 2),
  filter(price => price >= 40)
);
observe(prices$, 'Prices');
observe(result$, 'Result');`},
 {id:'subject',title:'Subject: only future values',goal:'See how subscribing late changes what you receive.',scenario:'A live button-click stream does not replay clicks that happened before subscription.',expected:'Early sees 10, 20 and 30. Late sees only 30.',challenge:'Move the late subscription before next(20). What changes?',hint:'A Subject broadcasts new values to subscribers who are present at that time.',code:`import { Subject } from 'rxjs';
const clicks$ = new Subject();
observe(clicks$, 'Early');
clicks$.next(10);
clicks$.next(20);
observe(clicks$, 'Late');
clicks$.next(30);
clicks$.complete();`},
 {id:'behavior-subject',title:'BehaviorSubject: current value',goal:'Compare the current value with the full history.',scenario:'A new subscriber to a login-state store needs the current state immediately.',expected:'Early gets 0, 10, 20, 30. Late immediately gets 20, then 30.',challenge:'Change the initial value to 5 and predict both subscribers.',hint:'BehaviorSubject requires an initial value and replays the latest value to a new active subscriber.',code:`import { BehaviorSubject } from 'rxjs';
const state$ = new BehaviorSubject(0);
observe(state$, 'Early');
state$.next(10);
state$.next(20);
observe(state$, 'Late');
state$.next(30);
state$.complete();`},
 {id:'replay-subject',title:'ReplaySubject: last two values',goal:'See a bounded replay buffer.',scenario:'A new dashboard panel needs the last two measurements, not every past measurement.',expected:'Late sees 20 and 30 immediately, then 40.',challenge:'Change the buffer size to 1. How does it differ from BehaviorSubject?',hint:'ReplaySubject(2) keeps the last two values. It does not require an initial value.',code:`import { ReplaySubject } from 'rxjs';
const readings$ = new ReplaySubject(2);
readings$.next(10);
readings$.next(20);
readings$.next(30);
observe(readings$, 'Late');
readings$.next(40);
readings$.complete();`},
 {id:'debounce-search',title:'Search: debounce and distinctUntilChanged',goal:'Wait for a pause in typing and avoid repeated searches.',scenario:'A search box should not start work for every keystroke. These are timer-based fake keystrokes.',expected:'Only react and redux are emitted by the search stream.',challenge:'Remove distinctUntilChanged. Why does react appear twice?',hint:'debounceTime resets its timer when a new value arrives. distinctUntilChanged compares consecutive emitted values.',code:`import { timer, merge, map, debounceTime, distinctUntilChanged } from 'rxjs';
const key = (ms, text) => timer(ms).pipe(map(() => text));
const typing$ = merge(key(0, 'r'), key(100, 're'), key(200, 'react'), key(850, 'react'), key(1500, 'redux'));
observe(typing$, 'Typing');
observe(typing$.pipe(debounceTime(350), distinctUntilChanged()), 'Search');`},
 ...(['switchMap','mergeMap','concatMap','exhaustMap'] as const).map(operator=>({id:operator.toLowerCase(),title:operator+': compare request handling',goal:'Compare cancellation, concurrency, queuing and ignoring new work.',scenario:'Two fake requests arrive 150 ms apart. Each response takes 500 ms; no HTTP request is sent.',expected:operator==='switchMap'?'Only response B arrives; the A subscription is cancelled.':operator==='mergeMap'?'Responses A and B both arrive from overlapping requests.':operator==='concatMap'?'A finishes first, then B starts and finishes.': 'Only response A arrives; B is ignored while A is active.',challenge:'Load the other mapping examples and compare the same input stream.',hint:operator==='switchMap'?'New input unsubscribes the previous inner stream. This cannot undo server-side work that already happened.':operator==='mergeMap'?'Inner streams run concurrently. In real applications, set an appropriate concurrency bound.':operator==='concatMap'?'Inner streams are queued and processed one at a time.': 'New input is ignored while the current inner stream is active.',code:`import { timer, merge, map, ${operator} } from 'rxjs';
const input$ = merge(timer(0).pipe(map(() => 'A')), timer(150).pipe(map(() => 'B')));
observe(input$, 'Requests');
observe(input$.pipe(
  ${operator}(name => {
    console.log('start', name);
    return timer(500).pipe(map(() => 'response ' + name));
  })
), '${operator}');`})),
 {id:'combine-latest',title:'combineLatest: live combinations',goal:'Wait for every source to emit once, then combine the latest values.',scenario:'A price and quantity form recalculates whenever either field changes.',expected:'Total emits 20, 40 and 60 as the latest price and quantity change.',challenge:'Remove the initial quantity. Why is the first combined value delayed?',hint:'combineLatest needs one value from each source before its first emission.',code:`import { BehaviorSubject, combineLatest, map, timer } from 'rxjs';
const price$ = new BehaviorSubject(10);
const quantity$ = new BehaviorSubject(2);
observe(combineLatest([price$, quantity$]).pipe(map(([p, q]) => p * q)), 'Total');
timer(350).subscribe(() => price$.next(20));
timer(700).subscribe(() => quantity$.next(3));
timer(1000).subscribe(() => { price$.complete(); quantity$.complete(); });`},
 {id:'fork-join',title:'forkJoin: wait for completion',goal:'Collect each source’s last value after all sources complete.',scenario:'Load a profile and settings before rendering a summary. Here both requests are simulated.',expected:'One object with user and theme is emitted after the slower source finishes.',challenge:'Replace a finite source with interval(100). Why does forkJoin not emit?',hint:'forkJoin needs every source to complete and to have emitted a value.',code:`import { timer, map, forkJoin } from 'rxjs';
const user$ = timer(300).pipe(map(() => 'Subo'));
const theme$ = timer(700).pipe(map(() => 'dark'));
observe(user$, 'User');
observe(theme$, 'Theme');
observe(forkJoin({user: user$, theme: theme$}), 'Summary');`},
 {id:'catch-error',title:'catchError: return a fallback',goal:'Recover by returning a replacement observable.',scenario:'A dashboard shows cached data when a simulated service fails.',expected:'The fallback is emitted, then the replacement stream completes.',challenge:'Return EMPTY instead of of(...). What does the subscriber receive?',hint:'catchError must return an observable input, not a plain value.',code:`import { throwError, of, catchError } from 'rxjs';
const failed$ = throwError(() => new Error('Demo service unavailable'));
observe(failed$.pipe(catchError(error => {
  console.warn(error.message);
  return of({source: 'cache', count: 12});
})), 'Dashboard');`},
 {id:'take-until',title:'takeUntil: stop and clean up',goal:'Stop a stream when another stream signals.',scenario:'A component stops listening when its lifecycle ends. The destroy signal here is a timer.',expected:'Ticks 0, 1 and 2 arrive; then takeUntil completes the stream.',challenge:'Change the destroy timer to 650 ms and predict the values.',hint:'takeUntil completes on a notifier emission, not merely on notifier completion.',code:`import { interval, timer, takeUntil, finalize } from 'rxjs';
observe(interval(200).pipe(
  takeUntil(timer(750)),
  finalize(() => console.log('cleanup ran'))
), 'Component ticks');`},
 {id:'marble-test',title:'TestScheduler: a real marble test',goal:'Check stream output in virtual time without waiting for wall-clock delays.',scenario:'Test a transformation before using it in an Angular service.',expected:'The assertion logs PASS. Change the expected value to see a real test failure.',challenge:'Add filter(value => value > 2) before map and update the expected marble.',hint:'Characters mark virtual frames. Parentheses group same-frame events; | marks completion. This test does not use real HTTP or timers.',code:`import { map } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
const scheduler = new TestScheduler((actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Marble assertion failed: ' + JSON.stringify(actual));
  }
  console.log('PASS: expected stream matched');
});
scheduler.run(({cold, expectObservable}) => {
  const input$ = cold('-a-b-|', {a: 2, b: 4});
  expectObservable(input$.pipe(map(value => value * 10)))
    .toBe('-a-b-|', {a: 20, b: 40});
});`},
];

rxExamples.push({
 id:'custom-observable',title:'Observable: create a stream',goal:'Create values, subscribe and see teardown run.',
 scenario:'Wrap a custom source in an Observable. Every subscription below starts its own producer.',
 expected:'First and Second each receive 10 and 20. The producer starts twice, and each subscription cleans up.',
 challenge:'Remove the second observe call. How many times does the producer start now?',
 hint:'new Observable defines the producer. subscribe starts it; observe subscribes for you. A cold Observable starts separately for each subscription. The returned function is teardown.',
 code:`import { Observable } from 'rxjs';

const values$ = new Observable(subscriber => {
  console.log('producer started');
  subscriber.next(10);
  subscriber.next(20);
  subscriber.complete();
  return () => console.log('cleanup ran');
});

observe(values$, 'First');
observe(values$, 'Second');`
});
