'use client';
import {useEffect,useRef,useState} from 'react';
import {CodeEditor} from '@/components/workspace/CodeEditor';
import {CompilerFontControl,CompilerMenu} from '@/components/workspace/CompilerChrome';
import {rxExamples} from '@/lib/rxjs/examples';
import {rxFrame} from '@/lib/rxjs/frame';
import type {RxMessage} from '@/lib/rxjs/runner';
import './rxjs.css';
type Run={token:string;source:string;bundle:string;duration:number};
const DRAFT='sukoaa-rxjs-draft-v1';
function groupedEvents(events:RxMessage[],lane:string){
 const groups=new Map<number,RxMessage[]>();
 for(const item of events.filter(e=>e.lane===lane&&e.type!=='console')){const bucket=Math.floor((item.ms??0)/20);groups.set(bucket,[...(groups.get(bucket)||[]),item]);}
 return Array.from(groups.values());
}
export function RxjsPlayground(){
 const [exampleId,setExampleId]=useState(rxExamples[0].id),[loadedId,setLoadedId]=useState(rxExamples[0].id);
 const [source,setSource]=useState(rxExamples[0].code),[events,setEvents]=useState<RxMessage[]>([]),[status,setStatus]=useState('Ready'),[font,setFont]=useState(16),[duration,setDuration]=useState(4000),[timelineDuration,setTimelineDuration]=useState(4000),[run,setRun]=useState<Run|null>(null),[notice,setNotice]=useState('');
 const frame=useRef<HTMLIFrameElement>(null),active=useRef(''),bundle=useRef(''),watchdog=useRef<ReturnType<typeof setTimeout>|null>(null),abort=useRef<AbortController|null>(null);
 const current=rxExamples.find(item=>item.id===loadedId)!;
 const busy=status==='Running'||status==='Loading runtime';
 function stop(label='Stopped'){active.current='';abort.current?.abort();if(watchdog.current)clearTimeout(watchdog.current);setRun(null);setStatus(label);}
 useEffect(()=>{
  const receive=(event:MessageEvent)=>{
   const d=event.data;
   if(!active.current||event.source!==frame.current?.contentWindow||!d||d.token!==active.current)return;
   if(d.type==='done'){active.current='';if(watchdog.current)clearTimeout(watchdog.current);setStatus('Finished');setRun(null);return;}
   if(!['next','complete','error','unsubscribe','console'].includes(d.type))return;
   const item:RxMessage={type:d.type,lane:typeof d.lane==='string'?d.lane.slice(0,60):undefined,value:typeof d.value==='string'?d.value.slice(0,2000):undefined,ms:typeof d.ms==='number'&&Number.isFinite(d.ms)?Math.max(0,d.ms):0};
   setEvents(old=>old.length<250?[...old,item]:old);
  };
  window.addEventListener('message',receive);
  return()=>{window.removeEventListener('message',receive);abort.current?.abort();if(watchdog.current)clearTimeout(watchdog.current);};
 },[]);
 async function start(){
  stop();setEvents([]);setNotice('');setTimelineDuration(duration);setStatus('Loading runtime');
  const token=crypto.randomUUID();active.current=token;const controller=new AbortController();abort.current=controller;
  watchdog.current=setTimeout(()=>{if(active.current===token)stop('Runtime load timed out');},15000);
  try{
   if(!bundle.current){const response=await fetch('/runtime/rxjs/runner.js',{signal:controller.signal});if(!response.ok)throw new Error('The RxJS runtime could not load. Try again.');bundle.current=await response.text();}
   if(active.current!==token)return;
   if(watchdog.current)clearTimeout(watchdog.current);
   setRun({token,source,bundle:bundle.current,duration});setStatus('Running');
   watchdog.current=setTimeout(()=>{if(active.current===token)stop('Time limit reached — worker stopped');},duration+2000);
  }catch(error){if(active.current!==token)return;stop('Could not start');setNotice(error instanceof Error?error.message:String(error));}
 }
 function loadExample(){stop('Ready');const item=rxExamples.find(item=>item.id===exampleId)!;setSource(item.code);setLoadedId(item.id);setEvents([]);setNotice('Example loaded. Change it or press Run.');}
 function save(){try{const raw=localStorage.getItem(DRAFT);if(raw){const old=JSON.parse(raw);if(old.version!==1)throw new Error('Unsupported saved format; export this draft to keep it.');}localStorage.setItem(DRAFT,JSON.stringify({version:1,source}));setNotice('Draft saved on this device.');}catch(error){setNotice(error instanceof Error?error.message:'Draft could not be saved. Export it instead.');}}
 function restore(){try{const value=JSON.parse(localStorage.getItem(DRAFT)||'null');if(value?.version!==1||typeof value.source!=='string'||value.source.length>50000)throw new Error('No compatible saved draft found.');stop('Ready');setSource(value.source);setNotice('Saved draft loaded. The example guide still describes the selected example.');}catch(error){setNotice(error instanceof Error?error.message:'Saved draft could not be read.');}}
 function download(){const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));const link=document.createElement('a');link.href=url;link.download='rxjs-practice.js';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const streams=Array.from(new Set(events.filter(item=>item.lane).map(item=>item.lane!)));
 return <div className="rx-shell">
  <div className="rx-toolbar"><strong>RxJS 7.8.2 · JavaScript</strong><div className="rx-actions"><CompilerFontControl fontSize={font} onFontChange={setFont}/><CompilerMenu fontSize={font} onFontChange={setFont}><button type="button" data-compiler-menu-close onClick={save}>Save draft on this device</button><button type="button" data-compiler-menu-close onClick={restore}>Load saved draft</button><button type="button" data-compiler-menu-close onClick={download}>Download JavaScript</button></CompilerMenu><button className="rx-run" type="button" onClick={()=>void start()}>Run</button><button type="button" className="rx-button" disabled={!busy} onClick={()=>stop()}>Stop</button></div></div>
  <div className="rx-example-picker"><label>Example <select value={exampleId} onChange={e=>setExampleId(e.target.value)}>{rxExamples.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label><button type="button" className="rx-button" onClick={loadExample}>Load example</button><label>Run window <select value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={2000}>2 seconds</option><option value={4000}>4 seconds</option><option value={8000}>8 seconds</option></select></label></div>
  <p className="rx-status" role="status">{status}{notice?' · '+notice:''}</p>
  <div className="rx-panels"><section className="rx-source" aria-labelledby="rx-source-title"><h2 id="rx-source-title">Code</h2><div className="rx-editor"><CodeEditor value={source} language="javascript" fontSize={font} diagnostics={[]} onChange={value=>setSource(value.slice(0,50000))} onRun={()=>void start()} onSave={save}/></div><p>Use <code>observe(stream$, 'Label')</code> to add a stream to the timeline. Regular <code>console.log</code> also works. Ctrl/Cmd + Enter runs code.</p></section>
  <section className="rx-results" aria-labelledby="rx-results-title"><div className="rx-results-heading"><h2 id="rx-results-title">Console</h2><button className="rx-button" type="button" onClick={()=>setEvents([])}>Clear output</button></div><p className="rx-note">Actual emissions from your code. Times use the browser clock and may vary.</p><ol className="rx-console" aria-label="Run output">{events.length===0&&<li>Press Run to see values, errors and completion.</li>}{events.map((item,index)=><li key={index} className={item.type==='error'?'rx-error':''}><span>{item.ms??0} ms</span> <strong>{item.lane||'Console'}</strong> {item.type==='console'?item.value:item.type==='next'?'next: '+item.value:item.type+(item.value?': '+item.value:'')}</li>)}</ol></section></div>
  <section className="rx-timeline" aria-labelledby="rx-timeline-title"><h2 id="rx-timeline-title">Stream timeline</h2><p>Dots are next values, | is complete, × is error, and U is automatic unsubscription at the end of the run window. Events within 20 ms share a numbered marker; hover for details. Every event is also listed in the console.</p><div aria-hidden="true">{streams.length===0&&<p className="rx-note">Use observe(...) to create a labelled lane.</p>}{streams.map(lane=><div className="rx-lane" key={lane}><strong>{lane}</strong><div className="rx-track"><span className="rx-zero">0</span><span className="rx-end">{timelineDuration/1000}s</span>{groupedEvents(events,lane).map((group,index)=><span key={index} className={'rx-marker rx-'+group[0].type} style={{left:Math.min(98,Math.max(2,(group[0].ms??0)/timelineDuration*100))+'%'}} title={group.map(item=>(item.ms??0)+' ms · '+item.type+(item.value?': '+item.value:'')).join('\n')}>{group.length>1?group.length:group[0].type==='next'?'●':group[0].type==='complete'?'|':group[0].type==='error'?'×':'U'}</span>)}</div></div>)}</div></section>
  <section className="rx-guide"><h2>{current.title}</h2><p><strong>Learn:</strong> {current.goal}</p><p><strong>Real-world use:</strong> {current.scenario}</p><p><strong>Expected:</strong> {current.expected}</p><p><strong>Try it:</strong> {current.challenge}</p><details><summary>Hint and explanation</summary><p>{current.hint}</p></details></section>
  <p className="rx-note">Imports: rxjs, rxjs/operators and rxjs/testing. No DOM, HTTP or extra npm packages inside runs. A run stops after its chosen window; Stop and Run again discard the previous worker and its subscriptions. Maximum 50,000 source characters and 250 output events. Code runs locally in an isolated worker; no model or account is needed. The first run downloads the self-hosted runtime. Your draft is saved only when you choose Save.</p>
  {run&&<iframe key={run.token} ref={frame} title="Isolated RxJS runtime" className="rx-runtime" sandbox="allow-scripts" srcDoc={rxFrame(run.token)} onLoad={()=>frame.current?.contentWindow?.postMessage({type:'run',...run},'*')}/>}
 </div>;
}
