import type {ReactNode} from 'react';
import {ArrowRight,BrainCircuit,Check,Database,FileText,GitBranch,Layers,Lock,MessageSquare,Search,Server,ShieldCheck,Timer,X,type LucideIcon} from 'lucide-react';
import type {GenLesson} from '@/lib/genai/types';
import {circuitScene,sceneKind} from '@/lib/genai/animation';
import {ragUnits} from '@/lib/genai/rag-course';
import {RagScenes} from './RagScenes';
import './rag-course.css';
import {agenticUnits} from '@/lib/genai/agentic';
import {AgenticScenes} from './AgenticScenes';
import {probabilities} from '@/lib/genai/logic';

function Card({title,icon:Icon,children,tone='normal'}:{title:string;icon:LucideIcon;children:ReactNode;tone?:string}){
 return <div className={'gx-node gx-node--'+tone}><div className="gx-node-title"><Icon size={20} aria-hidden="true"/><strong>{title}</strong></div><div className="gx-node-content">{children}</div></div>;
}
function Connection({blocked=false}:{blocked?:boolean}){return <div className={'gx-link'+(blocked?' gx-link--blocked':'')} aria-label={blocked?'Request blocked here':'Information moves to the next stage'}>{blocked?<X size={20} aria-hidden="true"/>:<><span className="gx-packet"/><ArrowRight size={19} aria-hidden="true"/></>}</div>;}
function Flow({children,blocked=false}:{children:[ReactNode,ReactNode,ReactNode];blocked?:boolean}){return <div className="gx-flow">{children[0]}<Connection/>{children[1]}<Connection blocked={blocked}/>{children[2]}</div>;}
function Pieces({values,active=-1}:{values:string[];active?:number}){return <div className="gx-pieces">{values.map((text,index)=><span className={active===index?'gx-piece-active':''} key={index}>{text}</span>)}</div>;}
function Paper({children,selected=false}:{children:ReactNode;selected?:boolean}){return <div className={'gx-paper'+(selected?' gx-paper--selected':'')}><FileText size={17} aria-hidden="true"/><span>{children}</span>{selected&&<Check size={16} aria-label="Selected evidence"/>}</div>;}
function Bars({labels,values,active=-1}:{labels:string[];values:number[];active?:number}){return <div className="gx-bars">{labels.map((text,i)=><div key={text} className={i===active?'gx-bar-active':''}><span>{text}</span><div><i style={{width:values[i]*100+'%'}}/></div><strong>{(values[i]*100).toFixed(1)}%</strong></div>)}</div>;}
function RAG({step,missing}:{step:number;missing:boolean}){
 if(step===0)return <Flow>{[
  <Card key="sources" icon={FileText} title="Approved sources"><Paper selected>Returns: 30 days · policy §2</Paper><Paper>Shipping: 2 days · shipping §1</Paper></Card>,
  <Card key="index" icon={Layers} title="Parse, chunk, index"><Pieces values={['policy §1','policy §2','shipping §1']}/><p>Keep source IDs and permissions.</p></Card>,
  <Card key="store" icon={Database} title="Searchable evidence"><div className="gx-store"><i/><i/><i/></div><p>Index ready for authorized questions.</p></Card>,
 ]}</Flow>;
 if(step===1)return <Flow>{[
  <Card key="question" icon={MessageSquare} title="The question"><blockquote>How long do I have to return an item?</blockquote></Card>,
  <Card key="search" icon={Search} title="Retrieve permitted text"><div className="gx-scanner"><Search size={32} aria-hidden="true"/></div><p>Check access and relevance.</p></Card>,
  <Card key="evidence" icon={FileText} title={missing?'No supporting evidence':'Selected chunk'} tone={missing?'warning':'success'}>{missing?<p>No authorized returns policy was found.</p>:<><Paper selected>Return items within 30 days.</Paper><span className="gx-source">Source: policy §2</span></>}</Card>,
 ]}</Flow>;
 return <Flow>{[
  <Card key="context" icon={FileText} title={step===2?'Prompt context':'Check the source'}>{missing?<p>Question present. Supporting policy missing.</p>:<><Paper selected>Within 30 days · policy §2</Paper><p>{step===2?'Question + evidence, kept separate from instructions.':'Does this passage support the exact claim?'}</p></>}</Card>,
  <Card key="model" icon={step===2?BrainCircuit:ShieldCheck} title={step===2?'Generate with evidence':'Verify support'} tone={missing?'warning':'normal'}><div className="gx-model"><BrainCircuit size={46} aria-hidden="true"/></div><p>{step===2?'Retrieval does not retrain the model.':missing?'No source to verify.':'Compare the claim with the cited text.'}</p></Card>,
  <Card key="answer" icon={MessageSquare} title={missing?'Abstain':'Answer with a source'} tone={missing?'warning':'success'}><blockquote>{missing?'I could not find a supported return window.':'You can return it within 30 days [policy §2].'}</blockquote>{!missing&&step===3&&<span className="gx-verdict"><Check size={16} aria-hidden="true"/>Claim supported by this example source</span>}</Card>,
 ]}</Flow>;
}
function LLM({step}:{step:number}){
 return <Flow>{[
  <Card key="prefix" icon={MessageSquare} title={step===3?'Updated prefix':'Prompt / prefix'}><blockquote>The sky is{step===3&&<mark> blue</mark>}</blockquote><Pieces values={step===0?['The',' sky',' is']:['101','204','305',...(step===3?['406']:[])]}/><p>Toy IDs, not a real tokenizer.</p></Card>,
  <Card key="model" icon={BrainCircuit} title={step===0?'Tokenize':step===1?'Use allowed context':step===2?'Next-token distribution':'Run the next step'}>{step===0?<div className="gx-tokenizer"><span>Text</span><Layers size={36} aria-hidden="true"/><span>Token IDs</span></div>:step===2?<Bars labels={[' blue',' clear',' dark']} values={[.7,.2,.1]} active={0}/>:<div className="gx-model gx-model--layers"><i/><i/><i/><BrainCircuit size={42} aria-hidden="true"/></div>}<p>{step===1?'Future tokens are masked.':step===2?'A tiny illustrative vocabulary.':step===3?'Condition on the extended prefix.':'Text pieces become model inputs.'}</p></Card>,
  <Card key="output" icon={step===3?GitBranch:Layers} title={step<2?'Prepared context':step===2?'Choose one token':'Append, then repeat'} tone={step>=2?'success':'normal'}>{step===2?<span className="gx-big-token">blue</span>:step===3?<><Pieces values={['The',' sky',' is',' blue']} active={3}/><p>Continue until a stopping rule.</p></>:<><div className="gx-attention-mini"><span>The</span><span>sky</span><span>is</span></div><p>Representations use the available prefix.</p></>}</Card>,
 ]}</Flow>;
}
function Circuit({step,failed}:{step:number;failed:boolean}){
 const state=circuitScene(step,failed);
 return <Flow blocked={state.blocked}>{[
  <Card key="app" icon={MessageSquare} title="Your GenAI app"><div className="gx-requests"><i/><i/><i/></div><p>{step===1?'Three provider attempts have failed.':step===4?'One recovery probe.':'A request to the model provider.'}</p>{state.blocked&&<span className="gx-source">Fail fast locally</span>}</Card>,
  <Card key="breaker" icon={state.blocked?Lock:ShieldCheck} title="Circuit breaker" tone={state.blocked?'warning':state.probe?'probe':'success'}><div className={'gx-switch '+(state.blocked?'gx-switch--open':'') }><i/><b/><i/></div><strong className="gx-state">{state.state}</strong><p>{step===3?'Example cooldown: 30 seconds. No probe yet.':step===4?'Limited probe, not normal traffic.':'Consecutive failures: '+state.failures+' · trip threshold: 3'}</p></Card>,
  <Card key="provider" icon={Server} title="Model provider" tone={state.failed?'warning':'normal'}><Server className="gx-server" size={46} aria-hidden="true"/><p>{state.blocked?'No new ordinary call reaches the provider.':state.failed?'Timeout / provider failure.':step===4?'Probe observes current health.':step===5?'Recovery probe succeeded.':'Requests can reach this dependency.'}</p></Card>,
 ]}</Flow>;
}
function Tokens({step}:{step:number}){return <Flow>{[
 <Card key="text" icon={MessageSquare} title="Exact text"><blockquote>Learning Python.</blockquote><p>Keep spaces and punctuation.</p></Card>,
 <Card key="pieces" icon={Layers} title={step<2?'Example text pieces':'Example token IDs'}><Pieces values={step<2?['Learn','ing',' Python','.']:['101','742','303','14']} active={step}/><p>Illustrative mapping only.</p></Card>,
 <Card key="budget" icon={Database} title={step<3?'Model inputs':'Plan the context budget'}>{step<3?<Pieces values={['101','742','303','14']}/>:<><Bars labels={['Input','Output reserve']} values={[.6,.4]}/><p>Example budget: 60 + 40 = 100 tokens.</p></>}</Card>,
 ]}</Flow>;}
function Embedding({step}:{step:number}){return <Flow>{[
 <Card key="text" icon={FileText} title="Text inputs"><Pieces values={['cat','kitten','airplane']} active={Math.min(step,2)}/></Card>,
 <Card key="space" icon={Layers} title="Illustrative vector space"><svg viewBox="0 0 220 150" role="img" aria-label="A toy two-dimensional plot places cat near kitten and far from airplane"><path d="M20 10V130H210" fill="none" stroke="currentColor" opacity=".4"/><circle cx="62" cy="86" r="7"/><text x="35" y="110">cat</text><circle cx="86" cy="66" r="7"/><text x="78" y="48">kitten</text><circle cx="180" cy="28" r="7"/><text x="132" y="16">airplane</text>{step>0&&<path className="gx-dash" d="M62 86L86 66"/>}</svg></Card>,
 <Card key="check" icon={ShieldCheck} title={step<3?'Compare similarity':'Check relevance'}><p>{step<3?'Nearby vectors can help rank related material.':'Nearness is not proof of truth, permission or freshness.'}</p><span className="gx-source">Toy positions; real embeddings have many dimensions.</span></Card>,
 ]}</Flow>;}
function Attention({step}:{step:number}){return <Flow>{[
 <Card key="prefix" icon={Layers} title="Allowed prefix"><Pieces values={['The',' sky',' is','…']} active={2}/><p>The current position uses allowed earlier positions.</p></Card>,
 <Card key="mask" icon={Lock} title={step<2?'Causal mask':'Normalized example weights'}><div className="gx-attention" role="img" aria-label="Four by four causal mask. Future positions are blocked; the third row has illustrative weights 0.1, 0.2, 0.7 and zero.">{Array.from({length:16},(_,i)=>{const row=Math.floor(i/4),column=i%4,blocked=column>row;return <span key={i} className={blocked?'gx-mask':row===2?'gx-weight':''}>{blocked?'×':step>=2&&row===2?[.1,.2,.7][column]:'•'}</span>;})}</div></Card>,
 <Card key="mix" icon={BrainCircuit} title="Mix value vectors"><Bars labels={['The','sky','is']} values={[.1,.2,.7]}/><p>Weights combine values; they are not a truth score.</p></Card>,
 ]}</Flow>;}
function Chunking({step}:{step:number}){return <Flow>{[
 <Card key="document" icon={FileText} title="Document structure"><div className="gx-document"><b>Returns policy</b><span>Heading and paragraph A</span><span>Paragraph B</span><span>Paragraph C</span></div></Card>,
 <Card key="chunks" icon={Layers} title={step<2?'Choose boundaries':'Deliberate overlap'}><Paper selected>Chunk 1: A + B</Paper><Paper selected={step>=2}>Chunk 2: B + C</Paper><p>Repeat B only when it helps preserve context.</p></Card>,
 <Card key="retrieve" icon={Search} title="Keep retrievable meaning"><Paper selected>Source ID + relevant passage</Paper><p>Check that the answer still has enough context.</p></Card>,
 ]}</Flow>;}
function Agent({step,id}:{step:number;id:string}){return <Flow blocked={id==='human-in-the-loop'&&step<3}>{[
 <Card key="task" icon={MessageSquare} title="Task and context"><blockquote>Look up the order status.</blockquote><Pieces values={['Allowed tool','Call budget']}/></Card>,
 <Card key="tool" icon={GitBranch} title={step<2?'Choose and validate a tool':'Execute an allowed call'}><code>lookup_order(id)</code><div className="gx-model"><GitBranch size={42} aria-hidden="true"/></div><p>Application code checks scope and arguments.</p></Card>,
 <Card key="observation" icon={FileText} title={step<3?'Observe the result':'Continue or finish'}><Paper selected>Demo result: order dispatched</Paper><p>{step<3?'A result is evidence, not new authority.':'Use the observation, then stop or take another bounded step.'}</p></Card>,
 ]}</Flow>;}
function OtherScene({lesson,step}:{lesson:GenLesson;step:number}){
 const kind=sceneKind(lesson.id);
 if(kind==='sampling'){const p=probabilities([2,1,0],step<2?.5:1.5);return <Flow>{[<Card key="scores" icon={Layers} title="Same input scores"><Pieces values={['2','1','0']}/></Card>,<Card key="temp" icon={Timer} title={'Temperature '+(step<2?'0.5':'1.5')}><Bars labels={['A','B','C']} values={p}/></Card>,<Card key="check" icon={ShieldCheck} title="Check the output"><p>Higher temperature flattens this distribution. It does not make the facts more reliable.</p></Card>]}</Flow>;}
 if(kind==='retrieval')return <Flow>{[<Card key="query" icon={Search} title="Question and candidates"><blockquote>Return window?</blockquote><Paper>Shipping page</Paper><Paper selected>Returns policy</Paper></Card>,<Card key="rank" icon={Layers} title={lesson.stages[step].title}><div className="gx-ranking"><span className={step>0?'gx-ranked':''}>Returns policy</span><span>Shipping page</span></div><p>{lesson.stages[step].detail}</p></Card>,<Card key="evidence" icon={FileText} title="Candidate evidence"><Paper selected>30 days · policy §2</Paper><p>Ranking is a step towards evidence, not proof of answer quality.</p></Card>]}</Flow>;
 if(kind==='cache')return <Flow>{[<Card key="prefix" icon={Layers} title="Repeated prefix"><Pieces values={['System','History','New token']} active={2}/><p>Reuse is scoped to a compatible context.</p></Card>,<Card key="cache" icon={Database} title={lesson.id==='kv-cache'?'Stored key/value state':'Eligible prefix cache'}><div className="gx-cache"><span>K</span><span>V</span><i>reuse</i></div><p>{lesson.id==='kv-cache'?'Avoid recomputing previous keys and values.':'Prefix matching and eligibility depend on the provider.'}</p></Card>,<Card key="new" icon={BrainCircuit} title="Compute new work"><Pieces values={['New input','Next output']}/><p>New tokens still require generation work.</p></Card>]}</Flow>;
 if(kind==='trust')return <Flow blocked={step<3}>{[<Card key="input" icon={FileText} title="Incoming content"><Paper>Retrieved text or proposed action</Paper><span className="gx-source">Treat retrieved instructions as untrusted.</span></Card>,<Card key="gate" icon={ShieldCheck} title="Application gate" tone="probe"><Lock size={42} aria-hidden="true"/><p>Check permissions, scope and any required human approval.</p></Card>,<Card key="action" icon={Server} title={step<3?'Action held':'Only an authorized action'}><p>{step<3?'Text alone cannot grant a capability.':'The application enforces the action boundary; model wording is insufficient.'}</p></Card>]}</Flow>;
 if(kind==='quantization'||kind==='lora')return <Flow>{[<Card key="base" icon={BrainCircuit} title="Base weights"><div className="gx-matrix">{Array.from({length:16},(_,i)=><i key={i}/>)}</div><p>{kind==='lora'?'Selected base weights stay frozen.':'Example: 7 billion parameters.'}</p></Card>,<Card key="change" icon={Layers} title={kind==='lora'?'Train low-rank updates':'Lower-precision representation'}>{kind==='lora'?<Pieces values={['A: rank r','B: rank r','ΔW = BA']}/>:<><Pieces values={['16 bit','4 bit']} active={step===0?0:1}/><div className="gx-memory"><span style={{width:step===0?'100%':'25%'}}/></div><p>{step===0?'16-bit weights: 14 GB':'4-bit idealized weights: 3.5 GB'}</p></>}<p>{kind==='lora'?'Small updates can adapt behavior.':'Quantization also needs scales and compatible kernels.'}</p></Card>,<Card key="measure" icon={ShieldCheck} title="Evaluate the trade-off"><p>{kind==='lora'?'Evaluate held-out tasks and regressions. Adapter size is not total training memory.':'Ideal weights: 14 GB vs 3.5 GB. Actual memory includes more than weights.'}</p></Card>]}</Flow>;
 if(kind==='evaluation')return <Flow>{[<Card key="cases" icon={FileText} title="Held-out cases"><Paper>Expected answer + input</Paper><Paper>Failure and adversarial cases</Paper></Card>,<Card key="compare" icon={Search} title={step<2?'Run and compare':'Separate error types'}><Pieces values={['TP 4','FP 1','FN 2','TN 13']}/><p>Illustrative judge confusion counts.</p></Card>,<Card key="decision" icon={ShieldCheck} title="Review before rollout"><p>Precision: 4/5 = 80%</p><p>Recall: 4/6 ≈ 66.7%</p><span className="gx-source">Aggregate agreement can hide missed bad cases.</span></Card>]}</Flow>;
 const stages=lesson.stages;
 return <Flow>{[<Card key="before" icon={FileText} title={stages[Math.max(0,step-1)].title}><div className="gx-document"><span/><span/><span/></div><p>{step===0?'Start from the input and the stated assumptions.':stages[Math.max(0,step-1)].detail}</p></Card>,<Card key="current" icon={GitBranch} title={stages[step].title} tone="probe"><div className="gx-model"><GitBranch size={46} aria-hidden="true"/></div><p>{stages[step].detail}</p></Card>,<Card key="next" icon={ShieldCheck} title={step===stages.length-1?'Check the outcome':stages[step+1].title}><div className="gx-checkpoint"><Check size={34} aria-hidden="true"/></div><p>{step===stages.length-1?'Explain the limit, then test the worked example below.':stages[step+1].detail}</p></Card>]}</Flow>;
}
export function ConceptScenes({lesson,step,alternate}:{lesson:GenLesson;step:number;alternate:boolean}){
 if(ragUnits[lesson.id])return <RagScenes id={lesson.id} step={step} missing={alternate}/>;
 if(agenticUnits[lesson.id])return <AgenticScenes id={lesson.id} step={step}/>;
 const kind=sceneKind(lesson.id);
 return <div className="gx-scene" data-focus={kind==='circuit'?1:[0,1,1,2][Math.min(step,3)]} role="group" aria-label={lesson.title+' animated diagram'}>
  {kind==='rag'?<RAG step={step} missing={alternate}/>:kind==='llm'?<LLM step={step}/>:kind==='circuit'?<Circuit step={step} failed={alternate}/>:kind==='tokens'?<Tokens step={step}/>:kind==='embedding'?<Embedding step={step}/>:kind==='attention'?<Attention step={step}/>:kind==='chunking'?<Chunking step={step}/>:kind==='agent'?<Agent step={step} id={lesson.id}/>:<OtherScene lesson={lesson} step={step}/>}
 </div>;
}
