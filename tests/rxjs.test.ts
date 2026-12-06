import test from 'node:test';
import assert from 'node:assert/strict';
import {TestScheduler} from 'rxjs/testing';
import {runRxjs,type RxMessage} from '../lib/rxjs/runner';
import {rxExamples} from '../lib/rxjs/examples';
import {rxFrame} from '../lib/rxjs/frame';
import {publicPaths} from '../lib/marketing/site';
import {buildCommandItems} from '../lib/marketing/command-search';
function execute(code:string){const events:RxMessage[]=[];let stop=()=>{};new TestScheduler(()=>{}).run(()=>{stop=runRxjs(code,e=>events.push(e));});stop();return events;}
const values=(events:RxMessage[],lane:string)=>events.filter(e=>e.type==='next'&&e.lane===lane).map(e=>e.value);
const expected:Record<string,Record<string,string[]>>={
 'custom-observable':{First:['10','20'],Second:['10','20']},
 'map-filter':{Result:['40','60']},subject:{Early:['10','20','30'],Late:['30']},'behavior-subject':{Early:['0','10','20','30'],Late:['20','30']},'replay-subject':{Late:['20','30','40']},'debounce-search':{Search:['react','redux']},switchmap:{switchMap:['response B']},mergemap:{mergeMap:['response A','response B']},concatmap:{concatMap:['response A','response B']},exhaustmap:{exhaustMap:['response A']},'combine-latest':{Total:['20','40','60']},'fork-join':{Summary:['{"user":"Subo","theme":"dark"}']},'catch-error':{Dashboard:['{"source":"cache","count":12}']},'take-until':{'Component ticks':['0','1','2']},
};
for(const example of rxExamples)test('real RxJS example: '+example.id,()=>{const events=execute(example.code);assert.deepEqual(events.filter(e=>e.type==='error'),[],JSON.stringify(events));for(const [lane,list] of Object.entries(expected[example.id]||{}))assert.deepEqual(values(events,lane),list,example.id);if(example.id==='marble-test')assert.ok(events.some(e=>e.value?.includes('PASS: expected stream matched')));assert.equal(events.at(-1)?.type,'done');});
test('marble assertion failures are real failures',()=>{const example=rxExamples.find(e=>e.id==='marble-test')!;assert.ok(execute(example.code.replace('a: 20, b: 40','a: 999, b: 40')).some(e=>e.type==='error'&&e.value?.includes('Marble assertion failed')));});
test('syntax errors and unbundled imports produce clear errors',()=>{assert.ok(execute('const broken = ;').some(e=>e.type==='error'&&e.value?.includes('Line')));assert.ok(execute("import fs from 'node:fs'; console.log(fs);").some(e=>e.type==='error'&&e.value?.includes('Only rxjs')));});
test('stopping unsubscribes active observed streams exactly once',()=>{const events:RxMessage[]=[];new TestScheduler(()=>{}).run(()=>{const stop=runRxjs("import {interval,finalize} from 'rxjs'; observe(interval(100).pipe(finalize(()=>console.log('cleanup'))),'ticks');",e=>events.push(e));stop();stop();});assert.equal(events.filter(e=>e.type==='unsubscribe').length,1);assert.equal(events.filter(e=>e.value?.includes('cleanup')).length,1);assert.equal(events.filter(e=>e.type==='done').length,1);assert.deepEqual(values(events,'ticks'),[]);});
test('output is bounded and unsupported source sizes are rejected',()=>{const events=execute("import {range} from 'rxjs';observe(range(0,1000),'many');");assert.ok(events.length<=251);assert.throws(()=>runRxjs('x'.repeat(50001),()=>{}),/50,000/);});
test('playground is discoverable and its sandbox denies network access',()=>{assert.ok(publicPaths.includes('/tools/rxjs'));assert.equal(buildCommandItems().filter(item=>item.href==='/tools/rxjs').length,1);const html=rxFrame('</script>');assert.ok(html.includes("connect-src 'none'"));assert.ok(!html.includes('const token="</script>"'));});


import {homeToolsCatalog, filterHomeTools} from '../lib/marketing/home-tools';
const homeFilter=(query:string,category='All tools',onlySaved=false,saved:readonly string[]=[])=>filterHomeTools(homeToolsCatalog,{query,category,onlySaved,saved});
test('homepage search finds RxJS and operator names, with correct destination',()=>{
 for(const query of ['rxjs','RXJS',' rxjs ','rx.js','rx js','forkJoin','switchMap'])assert.ok(homeFilter(query).some(tool=>tool.href==='/tools/rxjs'),query);
 assert.equal(homeFilter('rxjs').length,1);
 assert.ok(homeFilter('rxjs','Code').some(tool=>tool.href==='/tools/rxjs'));
 assert.equal(homeFilter('rxjs','Write').length,0);
});
test('RxJS participates in saved filtering without breaking compiler order',()=>{
 assert.equal(homeFilter('rxjs','Code',true).length,0);
 assert.equal(homeFilter('rxjs','Code',true,['RxJS Playground']).length,1);
 assert.equal(new Set(homeToolsCatalog.map(tool=>tool.href)).size,homeToolsCatalog.length);
 assert.deepEqual(homeToolsCatalog.slice(0,4).map(tool=>tool.name),['JavaScript Playground','Python Playground','HTML & CSS Studio','React Project Studio']);
});
