'use client';
import {useEffect,useRef,useState} from 'react';
import {checkPractice,type CheckResult} from '@/lib/practice/check-client';
import type {PracticeProblem} from '@/lib/practice/problems';
import './graded-practice.css';
const format=(value:unknown)=>value===undefined?'undefined':JSON.stringify(value,null,2);
export function PracticeChecker({problem}:{problem:PracticeProblem}){
 const [source,setSource]=useState(problem.starter),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[hints,setHints]=useState(0),[revealed,setRevealed]=useState(false),[result,setResult]=useState<CheckResult|null>(null),[notice,setNotice]=useState(''),[previous,setPrevious]=useState(false);
 const running=useRef<AbortController|null>(null),hasRevealed=useRef(false),sourceAtRun=useRef('');
 const key='sukoaa-graded-practice-v1:'+problem.id;
 useEffect(()=>{
  try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved?.version===1){if(typeof saved.source==='string'&&saved.source.length<=50000)setSource(saved.source);setPrevious(saved.passed===true);}}catch{setNotice('Device storage is unavailable. You can still run checks; copy your work before leaving.');}
  setReady(true);
  return()=>{running.current?.abort();running.current=null;};
 },[key]);
 function saveDraft(next:string){setSource(next);setResult(null);try{localStorage.setItem(key,JSON.stringify({version:1,source:next,passed:previous}));}catch{setNotice('Your draft could not be saved. Copy it before leaving.');}}
 async function check(){
  if(busy)return;const controller=new AbortController();running.current=controller;sourceAtRun.current=source;
  setBusy(true);setResult(null);setNotice('');
  try{
   const outcome=await checkPractice(problem,source,controller.signal);
   if(running.current!==controller||controller.signal.aborted)return;
   setResult(outcome);
   if(!outcome.error&&outcome.results.length>0&&outcome.results.every(row=>row.passed)&&!hasRevealed.current){
    try{localStorage.setItem(key,JSON.stringify({version:1,source:sourceAtRun.current,passed:true}));setPrevious(true);setNotice('Passed checks saved on this device.');}catch{setNotice('All checks passed, but the result could not be saved on this device.');}
   }
  }catch(error){if(running.current===controller&&!controller.signal.aborted)setResult({results:[],error:error instanceof Error?error.message:'The checker could not start.'});}
  finally{if(running.current===controller){running.current=null;setBusy(false);}}
 }
 function stop(){running.current?.abort();running.current=null;setBusy(false);setResult(null);setNotice('Check stopped. Your code is still here.');}
 const cases=[...problem.examples,...problem.checks],passed=result?.results.filter(row=>row.passed).length||0;
 return <section className="gp-checker" aria-label="Automatic code checks">
  <h2>Write it, then check it</h2>
  <p>{problem.constraints}</p>
  <p className="gp-note">Return the answer from <code>{problem.entry}(input)</code>. Console output is ignored. Checks run on this device; your code is not uploaded.</p>
  <details className="gp-about-checks"><summary>About the checks</summary><p className="gp-note">Samples and additional edge cases run locally. Additional inputs are hidden in this view but can be inspected in the browser. These are learning checks, not a secure assessment.</p></details>
  <div className="gp-workbench"><div>
   <label className="gp-editor-label" htmlFor={'solution-'+problem.id}>{problem.language==='typescript'?'TypeScript':'JavaScript'} solution</label>
   <textarea id={'solution-'+problem.id} className="gp-editor" spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={50000} disabled={!ready||busy} value={source} onChange={event=>saveDraft(event.target.value)}/>
   <div className="gp-actions"><button type="button" className="product-button dark" disabled={!ready||busy} onClick={check}>{busy?'Checking…':'Run all checks'}</button>{busy&&<button type="button" className="product-button light" onClick={stop}>Stop checks</button>}<button type="button" className="product-button light" disabled={!ready||busy} onClick={()=>{if(!window.confirm('Replace this draft with the starter? Copy your changes first.'))return;saveDraft(problem.starter);setHints(0);setRevealed(false);hasRevealed.current=false;setNotice('Starter restored.');}}>Reset starter</button></div>
   <p className="gp-note">Drafts and passed results stay on this device. {previous?'You previously passed these checks here.':''}</p>
  </div><div className="gp-examples"><h3>Examples you can trace</h3>{problem.examples.map(example=><div key={example.name}><h4>{example.name}</h4><p>Input</p><pre>{format(example.input)}</pre><p>Expected return value</p><pre>{format(example.expected)}</pre></div>)}</div></div>
  <div className="gp-actions"><button type="button" className="product-button light" disabled={hints>=problem.hints.length} aria-expanded={hints>0} onClick={()=>setHints(value=>Math.min(value+1,problem.hints.length))}>{hints===0?'Show a hint':hints<problem.hints.length?'Show another hint':'All hints shown'}</button></div>
  {hints>0&&<ol className="gp-hints">{problem.hints.slice(0,hints).map(hint=><li key={hint}>{hint}</li>)}</ol>}
  <div className="gp-results" role="status" aria-live="polite">
   {result&&(result.error?<p className="gp-error">{result.error}</p>:<><h3>{passed===cases.length?'All checks passed':passed+' of '+cases.length+' checks passed'}</h3><ul>{result.results.map((row,index)=><li key={index} className={row.passed?'gp-pass':'gp-fail'}><strong>{row.passed?'Passed':'Try again'}: {index<problem.examples.length?'Sample':'Additional check'} — {cases[index].name}</strong>{row.error&&<p>{row.error}</p>}{!row.passed&&index<problem.examples.length&&<><p>Expected: <code>{row.expectedText}</code></p><p>Received: <code>{row.actualText}</code></p></>}</li>)}</ul><p>Checks compare returned values. They do not prove correctness for every input or measure algorithmic complexity.</p></>)}
   {notice&&<p>{notice}</p>}
  </div>
  <details className="gp-reference" onToggle={event=>{if(event.currentTarget.open){hasRevealed.current=true;setRevealed(true);}}}><summary>Show the worked solution</summary><pre><code>{problem.reference}</code></pre><p>{problem.explanation}</p></details>
  {revealed&&<p className="gp-note">You opened the solution. Checks still work, but this attempt will not add a new passed result. Reset the starter to practise independently.</p>}
 </section>;
}
