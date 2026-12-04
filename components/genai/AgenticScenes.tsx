import {ArrowRight,Check,GitBranch} from 'lucide-react';
import {agenticUnits} from '@/lib/genai/agentic';
import './agentic.css';
export function AgenticScenes({id,step}:{id:string;step:number}){
 const unit=agenticUnits[id];if(!unit)return null;
 const frame=unit.frames[Math.min(step,unit.frames.length-1)];
 return <div className={'ag-scene ag-scene--'+unit.layout} role="group" aria-label={frame.title}><div className="ag-scene-label"><GitBranch size={18} aria-hidden="true"/><span>{unit.layout==='fork'?'Independent reads; dependent join':id==='multi-agent'||id==='first-agent-project'?'Coordinator tracks each handoff':'Application-controlled example'}</span></div><div className="ag-panels">{frame.panels.map((panel,i)=><div className="ag-panel-wrap" key={i}><div className="ag-panel"><span className="ag-panel-index">{step===3?<Check size={16} aria-hidden="true"/>:i+1}</span><strong>{panel.title}</strong><p>{panel.text}</p></div>{unit.layout==='flow'&&i<2&&<span className="ag-connection" aria-hidden="true"><span className="gx-packet"/><ArrowRight size={20}/></span>}</div>)}</div><p className="ag-scene-summary">{unit.layout==='fork'?'The comparison waits until both required results are available.':id==='reflection'?'Review against evidence; revise; recheck; stop at the cap.':id==='memory'?'Writes change application data, not model weights.':'Proposals and recorded observations are separate.'}</p></div>;
}
