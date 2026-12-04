import {ragUnits} from './rag-course';
import {agenticUnits} from './agentic';
import type {GenLesson} from './types';
export type SceneKind='rag'|'llm'|'circuit'|'tokens'|'embedding'|'attention'|'sampling'|'chunking'|'retrieval'|'agent'|'trust'|'cache'|'quantization'|'lora'|'evaluation'|'flow';
export type AnimationStep={title:string;detail:string};
const kinds:Record<string,SceneKind>={rag:'rag','next-token':'llm','circuit-breakers':'circuit',tokens:'tokens',embeddings:'embedding',attention:'attention',temperature:'sampling',chunking:'chunking','vector-search':'retrieval','hybrid-search':'retrieval',reranking:'retrieval','query-rewriting':'retrieval','document-parsing':'flow','evidence-grounded-abstention':'retrieval','tool-calling':'agent','agent-loop':'agent','workflow-vs-agent':'agent',mcp:'agent','human-in-the-loop':'trust','prompt-injection':'trust',guardrails:'trust','prompt-caching':'cache','kv-cache':'cache',quantization:'quantization','fine-tuning-and-lora':'lora',evals:'evaluation','llm-as-judge':'evaluation'};
export function sceneKind(id:string):SceneKind{return kinds[id]||'flow';}
export function animationSteps(lesson:GenLesson,alternate=false):AnimationStep[]{
 if(ragUnits[lesson.id])return ragUnits[lesson.id].steps.map((item,index)=>lesson.id==='rag'&&alternate&&index>=2?{title:index===2?'Withhold an unsupported answer':'Explain the missing evidence',detail:index===2?'Do not invent a WFH allowance when no authorized source supports it. Retrieval has not supplied the required evidence.':'The safe result is an explicit statement that the WFH allowance is unsupported by the available sources. Request the applicable handbook instead.'}:item);
 if(agenticUnits[lesson.id])return agenticUnits[lesson.id].frames.map(({title,detail})=>({title,detail}));
 if(lesson.id==='rag')return [
  {title:'Prepare the knowledge',detail:'Our example store has an approved returns policy and an unrelated shipping page. Parse sources, preserve permissions and source IDs, and index their chunks before a question arrives.'},
  {title:'Retrieve evidence',detail:alternate?'The question asks about returns, but no authorized supporting chunk is available. An empty or irrelevant result is a reason to withhold a factual answer.':'The question is “How long do I have to return an item?” Retrieve the authorized returns chunk, not the unrelated shipping text.'},
  {title:'Build the prompt and answer',detail:alternate?'Do not invent a return period. This example follows an insufficient-evidence path and asks for a source instead.':'The application puts the question and the selected policy text in the prompt. The model drafts “Within 30 days [policy §2].” The model weights are not changed by this retrieval step.'},
  {title:'Check the claim',detail:alternate?'The safe outcome is an explicit “I could not find a supported return window.” A fluent answer would not fix the missing evidence.':'Compare “30 days” with the cited policy text. A citation marker alone is not verification: the source must actually support the answer.'},
 ];
 if(lesson.id==='next-token')return [
  {title:'Turn the prompt into tokens',detail:'Start with “The sky is”. A tokenizer maps text pieces to token IDs. The labels and IDs shown here are illustrative, not the output of a specific tokenizer.'},
  {title:'Use the allowed context',detail:'A decoder model processes the existing prefix. Causal attention prevents a position from reading future tokens; each layer combines allowed information.'},
  {title:'Choose one next token',detail:'The model produces scores over its vocabulary. Decoding chooses a token using a rule such as greedy selection or sampling. The three probabilities here are a small teaching example, not a live model prediction.'},
  {title:'Append and repeat',detail:'Append “ blue” to the prefix and generate again. Real systems stop at an end token or another stopping rule. Likely text can still be factually wrong.'},
 ];
 if(lesson.id==='circuit-breakers')return [
  {title:'Closed: allow requests',detail:'Closed means the route to the provider is connected. Requests can pass. This teaching example trips after three consecutive provider failures.'},
  {title:'Observe repeated failures',detail:'Count three consecutive timeouts from this provider. The third failure opens the breaker. A bad user input should not be counted as a provider outage.'},
  {title:'Open: fail fast',detail:'New calls are blocked locally. They do not reach the struggling model provider. Return a clear temporary-unavailable result or an appropriate fallback.'},
  {title:'Wait for the cooldown',detail:'Our example cooldown is 30 seconds. Elapsed time permits a recovery probe; it does not prove that the provider has recovered.'},
  {title:'Half-open: test recovery',detail:'Allow one limited probe in this example. Keep ordinary traffic from flooding the provider while its health is still uncertain.'},
  {title:alternate?'Probe failed: reopen':'Probe succeeded: close',detail:alternate?'The provider still fails. Reopen the breaker and start a fresh cooldown. Do not immediately resume normal traffic.':'The probe succeeds. Reset the failure count and close the breaker so calls can resume. Continue monitoring; recovery is not a permanent guarantee.'},
 ];
 return lesson.stages;
}
export function nextAnimationStep(current:number,count:number){return Math.min(Math.max(0,count-1),current+1);}
export function circuitScene(stage:number,failedProbe=false){
 const state=stage===0?'Closed':stage<4?'Open':stage===4?'Half-open':failedProbe?'Open':'Closed';
 return {state,blocked:state==='Open',probe:stage===4,failed:stage===1||(stage===5&&failedProbe),failures:stage===0||stage===5&&!failedProbe?0:stage===5?4:3};
}
