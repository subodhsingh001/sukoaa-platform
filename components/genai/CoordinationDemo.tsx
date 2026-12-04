'use client';
import {useState} from 'react';
import {coordinationPatterns,coordinationStep} from '@/lib/genai/agentic';
export function CoordinationDemo(){
 const [selected,setSelected]=useState('sequential'),[step,setStep]=useState(-1);
 const pattern=coordinationPatterns.find(p=>p.id===selected)!;
 return <section className="ag-coordination"><h3>Compare communication patterns</h3><p>Choose a pattern and deliver one message at a time. This is a local routing simulation; no agents or APIs are contacted.</p><label>Collaboration pattern<select value={selected} onChange={e=>{setSelected(e.target.value);setStep(-1);}}>{coordinationPatterns.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><p>{pattern.use}</p><ol className="ag-messages">{pattern.events.map(([from,to,message],i)=><li key={i} data-state={i<=step?'delivered':'waiting'} aria-current={i===step?'step':undefined}><strong>{from} <span aria-hidden="true">→</span> {to}</strong><p>{message}</p><span>{i<=step?'Delivered':'Waiting'}</span></li>)}</ol><div className="ga-actions"><button disabled={step===pattern.events.length-1} onClick={()=>setStep(n=>coordinationStep(n,pattern.events.length))}>Deliver next message</button><button onClick={()=>setStep(-1)}>Reset messages</button></div><p role="status">{step<0?'No messages delivered.':step===pattern.events.length-1?'Demo complete. '+pattern.events.length+' messages delivered.':String(step+1)+' of '+pattern.events.length+' messages delivered.'}</p></section>;
}
