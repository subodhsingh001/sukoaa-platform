'use client';
import {useState} from 'react';
import type {WalkStep} from '@/lib/python-course/types';
export function VisualWalkthrough({steps}:{steps:WalkStep[]}){
 const [index,setIndex]=useState(0);const current=steps[index];
 return <section className="py-walkthrough" aria-label="Step-by-step walkthrough"><header><h2>Walk through it</h2><p>Follow one step at a time. These are fixed teaching snapshots, not an execution debugger.</p></header><div className="py-step" aria-live="polite" aria-atomic="true"><p className="py-eyebrow">Step {index+1} of {steps.length}</p><h3>{current.title}</h3><pre tabIndex={0}><code>{current.code}</code></pre><pre className="py-diagram" tabIndex={0} aria-label="State after this step">{current.diagram}</pre><p>{current.explanation}</p></div><div className="py-step-controls"><button type="button" disabled={index===0} onClick={()=>setIndex(x=>x-1)}>Previous step</button><button type="button" disabled={index===steps.length-1} onClick={()=>setIndex(x=>x+1)}>Next step</button><button type="button" disabled={index===0} onClick={()=>setIndex(0)}>Restart</button></div><details><summary>Read all steps</summary><ol>{steps.map(s=><li key={s.title}><strong>{s.title}</strong><p><code>{s.code}</code> — {s.explanation}</p></li>)}</ol></details></section>;
}
