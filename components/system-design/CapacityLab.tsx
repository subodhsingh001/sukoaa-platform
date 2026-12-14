'use client';
import {useState} from 'react';
import {calculateCapacity,type CapacityInputs} from '@/lib/system-design/capacity';
const defaults:CapacityInputs={dailyRequests:20000000,peakFactor:10,responseMs:200,recordsPerDay:100000,bytesPerRecord:2000,retentionDays:30,copies:3};
const fields:{key:keyof CapacityInputs;label:string;min:number}[]=[
 {key:'dailyRequests',label:'Requests per day',min:0},{key:'peakFactor',label:'Assumed peak multiplier',min:1},
 {key:'responseMs',label:'Average response time (ms)',min:0},{key:'recordsPerDay',label:'New records per day',min:0},
 {key:'bytesPerRecord',label:'Payload bytes per record',min:0},{key:'retentionDays',label:'Retention days',min:1},
 {key:'copies',label:'Stored copies',min:1}
];
const format=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2});
export function CapacityLab(){
 const [values,setValues]=useState<Record<keyof CapacityInputs,string>>(()=>Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,String(v)])) as Record<keyof CapacityInputs,string>);
 let result:ReturnType<typeof calculateCapacity>|undefined,error='';
 try{
  if(Object.values(values).some(v=>v.trim()===''))throw new Error('Complete each assumption to calculate the result.');
  result=calculateCapacity(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)])) as CapacityInputs);
 }catch(e){error=(e as Error).message;}
 return <section className="sd-capacity" aria-labelledby="capacity-title"><h2 id="capacity-title">Try the capacity lab</h2>
 <p>Change one assumption and predict the result first. These defaults are a separate fictional workload, not the case study’s traffic or a production benchmark.</p>
 <div className="sd-input-grid">{fields.map(f=><label key={f.key}>{f.label}<input type="number" min={f.min} max="1000000000000000" step="any" value={values[f.key]} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}/></label>)}</div>
 <div className="sd-capacity-results" aria-live="polite" aria-atomic="true">{error?<p role="status">{error}</p>:result&&<dl>
 <div><dt>Average requests/s</dt><dd>{format(result.averageRps)}</dd></div><div><dt>Assumed peak requests/s</dt><dd>{format(result.peakRps)}</dd></div>
 <div><dt>Average requests in flight</dt><dd>{format(result.averageInFlight)}</dd></div><div><dt>Raw retained payload</dt><dd>{format(result.rawBytes/1e9)} GB</dd></div>
 <div><dt>Payload including copies</dt><dd>{format(result.storedBytes/1e9)} GB</dd></div></dl>}</div>
 <details><summary>Show formulas and limits</summary><ul><li>Average requests/s = daily requests ÷ 86,400.</li><li>Assumed peak = average requests/s × chosen peak multiplier.</li><li>Average in flight = average requests/s × average response seconds. This uses long-run averages in a stable system; it does not predict p99 or burst queues.</li><li>Raw bytes = new records/day × bytes/record × retention days. Copies multiply payload only; indexes, metadata, backups and headroom are extra.</li></ul><p>GB uses decimal bytes. This calculator does not recommend instance sizes or estimate query cost, hot keys, compression or failure capacity.</p></details>
 <button onClick={()=>setValues(Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,String(v)])) as Record<keyof CapacityInputs,string>)}>Reset lab assumptions</button></section>;
}
