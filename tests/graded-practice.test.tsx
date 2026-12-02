import test from 'node:test';
import assert from 'node:assert/strict';
import {createContext,Script} from 'node:vm';
import {createRequire} from 'node:module';
const ts:typeof import('typescript')=createRequire(process.cwd()+'/package.json')('typescript');
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {practiceCheckWorker} from '../lib/practice/check-worker';
import {dsaProblems,dsaPaths,type PracticeProblem} from '../lib/practice/problems';
import {typedPracticeCheck} from '../lib/practice/typed-checks';
import {PracticeChecker} from '../components/practice/PracticeChecker';
import type {CheckResult} from '../lib/practice/check-client';
import {publicPaths} from '../lib/marketing/site';
import {practiceExercises} from '../lib/marketing/practice';
import {playSandbox} from '../lib/play/sandbox';
function run(problem:PracticeProblem,source:string):CheckResult{
 let result:CheckResult|undefined;
 const context=createContext({structuredClone,console:{},postMessage:(data:CheckResult)=>{result=data;}});
 context.self=context;
 new Script(practiceCheckWorker).runInContext(context);
 const code=problem.language==='typescript'?ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText:source;
 context.request={source:code,entry:problem.entry,tests:[...problem.examples,...problem.checks],preserveInput:problem.preserveInput};
 new Script('self.onmessage({data:request})').runInContext(context,{timeout:1000});
 assert.ok(result);return result;
}
const typed=practiceExercises.filter(e=>e.language==='typescript').map(e=>typedPracticeCheck(e.id)!);

test('every original DSA and existing typed reference passes real return-value checks',()=>{
 for(const problem of [...dsaProblems,...typed]){
  const result=run(problem,problem.reference);
  assert.equal(result.error,undefined,problem.id+': '+result.error);
  assert.equal(result.results.length,problem.examples.length+problem.checks.length);
  assert.ok(result.results.every(row=>row.passed),problem.id+': '+JSON.stringify(result));
  const starter=run(problem,problem.starter);
  assert.ok(starter.error||starter.results.some(row=>!row.passed),problem.id+' starter must need work');
 }
});

test('additional checks reject a hard-coded sample and common boundary mistakes',()=>{
 const repeat=dsaProblems.find(p=>p.id==='first-repeat-in-queue')!;
 const hardcoded=run(repeat,'function solve(input){return 2;}');
 assert.equal(hardcoded.results[0].passed,true);assert.ok(hardcoded.results.slice(1).some(row=>!row.passed));
 const bracket=dsaProblems.find(p=>p.id==='balanced-template')!;
 assert.ok(run(bracket,'function solve(input){return input.length % 2 === 0;}').results.some(row=>!row.passed));
 const first=typed.find(p=>p.entry==='first')!;
 const falsy=run(first,'function first(items){return items[0] || undefined;}');
 assert.ok(falsy.results.some(row=>!row.passed));
 const merge=dsaProblems.find(p=>p.id==='merge-maintenance-windows')!;
 const mutating=run(merge,'function solve(input){input.sort((a,b)=>a[0]-b[0]);return input;}');
 assert.ok(mutating.results.some(row=>row.error?.includes('new array')));
});

test('checker reports syntax, missing functions, non-finite returns and per-case errors',()=>{
 const problem=dsaProblems[0];
 assert.ok(run(problem,'function solve( {').error);
 assert.ok(run(problem,'const somethingElse = 1;').error);
 const thrown=run(problem,'function solve(){throw new Error("Try the next case");}');
 assert.equal(thrown.results.length,problem.examples.length+problem.checks.length);
 assert.ok(thrown.results.every(row=>row.error==='Try the next case'));
 assert.ok(run(problem,'function solve(){return NaN;}').results.every(row=>row.error?.includes('finite')));
 assert.ok(run(problem,'async function solve(){return 2;}').results.every(row=>row.error?.includes('async')));
});

test('graded problem pages are discoverable and teach distinct patterns with edge cases',()=>{
 assert.equal(new Set(dsaProblems.map(p=>p.id)).size,dsaProblems.length);
 assert.equal(new Set(dsaProblems.map(p=>p.pattern)).size,dsaProblems.length);
 for(const path of dsaPaths)assert.ok(publicPaths.includes(path),path);
 for(const problem of dsaProblems){assert.ok(problem.examples.length>0);assert.ok(problem.checks.length>=5);assert.ok(problem.hints.length>=2);assert.ok(problem.constraints);assert.ok(problem.explanation);}
 assert.equal(typedPracticeCheck('__proto__'),undefined);
});

test('extra test inputs do not render in initial HTML and the runner frame has no same-origin or network privilege',()=>{
 const problem=dsaProblems[0];const html=renderToStaticMarkup(createElement(PracticeChecker,{problem}));
 assert.ok(html.includes('Run all checks'));assert.ok(html.includes('Additional inputs are hidden'));
 for(const check of problem.checks)assert.ok(!html.includes(check.name),check.name);
 const frame=playSandbox();
 assert.ok(frame.includes("connect-src 'none'"));assert.ok(!frame.includes('allow-same-origin'));
 assert.ok(frame.includes('entry:d.entry'));assert.ok(frame.includes('preserveInput:d.preserveInput'));
});

import {checkPractice} from '../lib/practice/check-client';
test('browser runner bounds untrusted worker text and removes its frame and listeners',async()=>{
 const savedDocument=Object.getOwnPropertyDescriptor(globalThis,'document'),savedWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 let listener:((event:unknown)=>void)|undefined,removed=false,posted=false;
 const problem=dsaProblems[0],count=problem.examples.length+problem.checks.length;
 const contentWindow={postMessage:(request:{channel:string})=>{
  posted=true;
  queueMicrotask(()=>listener?.({source:contentWindow,data:{type:'sukoaa-play-result',channel:request.channel,results:Array.from({length:count},()=>({passed:false,error:{unsafe:'object'},actualText:'x'.repeat(3000),expectedText:['unsafe']}))}}));
 }};
 const frame={hidden:false,title:'',sandbox:{add:(flag:string)=>assert.equal(flag,'allow-scripts')},contentWindow,srcdoc:'',remove:()=>{removed=true;}};
 Object.defineProperty(globalThis,'window',{configurable:true,value:{addEventListener:(_type:string,callback:(event:unknown)=>void)=>{listener=callback;},removeEventListener:()=>{listener=undefined;}}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(tag:string)=>{assert.equal(tag,'iframe');return frame;},body:{append:()=>queueMicrotask(()=>listener?.({source:contentWindow,data:{type:'sukoaa-play-ready'}}))}}});
 try{
  const result=await checkPractice(problem,problem.starter,new AbortController().signal);
  assert.ok(posted);assert.ok(removed);assert.equal(listener,undefined);
  assert.equal(result.results.length,count);assert.equal(result.results[0].error,undefined);
  assert.equal(result.results[0].expectedText,undefined);assert.equal(result.results[0].actualText?.length,2000);
  assert.ok(frame.srcdoc.includes("connect-src 'none'"));
  removed=false;const active=new AbortController();const pending=checkPractice(problem,problem.starter,active.signal);active.abort();
  await assert.rejects(pending,error=>error instanceof DOMException&&error.name==='AbortError');
  assert.ok(removed);assert.equal(listener,undefined);
  const stopped=new AbortController();stopped.abort();
  await assert.rejects(checkPractice(problem,problem.starter,stopped.signal),error=>error instanceof DOMException&&error.name==='AbortError');
 }finally{
  if(savedDocument)Object.defineProperty(globalThis,'document',savedDocument);else Reflect.deleteProperty(globalThis,'document');
  if(savedWindow)Object.defineProperty(globalThis,'window',savedWindow);else Reflect.deleteProperty(globalThis,'window');
 }
});

import {ProblemDirectory} from '../components/practice/ProblemDirectory';
test('problem links render on the server while filters wait for client event handlers',()=>{
 const html=renderToStaticMarkup(createElement(ProblemDirectory));
 for(const problem of dsaProblems)assert.ok(html.includes('href="/practice/dsa/'+problem.id+'"'));
 assert.equal((html.match(/disabled=""/g)||[]).length,3);
});
