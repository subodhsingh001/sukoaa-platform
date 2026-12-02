import {playSandbox} from '@/lib/play/sandbox';
import {transpile} from '@/lib/platform/client';
import {practiceCheckWorker} from './check-worker';
import type {PracticeProblem} from './problems';
export type CaseResult={passed:boolean;actualText?:string;expectedText?:string;error?:string};
export type CheckResult={results:CaseResult[];error?:string};
export async function checkPractice(problem:PracticeProblem,source:string,signal:AbortSignal):Promise<CheckResult>{
 if(source.length>50000)throw new Error('Keep the solution under 50,000 characters.');
 if(signal.aborted)throw new DOMException('Check stopped.','AbortError');
 const code=problem.language==='typescript'?(await transpile(source)).code:source;
 if(signal.aborted)throw new DOMException('Check stopped.','AbortError');
 const tests=[...problem.examples,...problem.checks];
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe');frame.hidden=true;frame.sandbox.add('allow-scripts');frame.title='Isolated practice test runner';
  const channel=crypto.randomUUID();let finished=false,started=false;
  const cleanup=()=>{clearTimeout(timer);signal.removeEventListener('abort',cancel);window.removeEventListener('message',receive);frame.remove();};
  const finish=(result:CheckResult)=>{if(finished)return;finished=true;cleanup();resolve(result);};
  const cancel=()=>{if(finished)return;finished=true;cleanup();reject(new DOMException('Check stopped.','AbortError'));};
  const receive=(event:MessageEvent)=>{
   if(event.source!==frame.contentWindow)return;
   const data=event.data;
   if(data?.type==='sukoaa-play-ready'&&!started){started=true;frame.contentWindow?.postMessage({type:'sukoaa-play-run',channel,worker:practiceCheckWorker,source:code,tests,entry:problem.entry,preserveInput:problem.preserveInput},'*');}
   if(data?.type==='sukoaa-play-result'&&data.channel===channel){
    if(typeof data.error==='string'){finish({results:[],error:data.error.slice(0,400)});return;}
    if(!Array.isArray(data.results)||data.results.length!==tests.length||!data.results.every((row:unknown)=>row&&typeof row==='object'&&typeof (row as CaseResult).passed==='boolean')){finish({results:[],error:'The checker returned an incomplete result. Try again.'});return;}
    finish({results:data.results.map((row:CaseResult)=>({passed:row.passed,error:typeof row.error==='string'?row.error.slice(0,400):undefined,actualText:typeof row.actualText==='string'?row.actualText.slice(0,2000):undefined,expectedText:typeof row.expectedText==='string'?row.expectedText.slice(0,2000):undefined}))});
   }
  };
  const timer=setTimeout(()=>finish({results:[],error:'Stopped after 3 seconds. Check for an infinite loop or an expensive calculation.'}),3000);
  signal.addEventListener('abort',cancel,{once:true});window.addEventListener('message',receive);
  frame.srcdoc=playSandbox();document.body.append(frame);
  if(signal.aborted)cancel();
 });
}
