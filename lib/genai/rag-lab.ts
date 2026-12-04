import corpus from '../../examples/rag-starter/corpus.json';
export type RagDoc=typeof corpus[number];
export type RagCaller={tenant:string;groups:string[]};
export const ragCorpus:RagDoc[]=corpus;
export function terms(text:string):string[]{return text.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[];}
export function queryTopic(query:string){const words=new Set(terms(query));if(['abroad','overseas'].some(w=>words.has(w)))return 'abroad';if(['equipment','furniture'].some(w=>words.has(w)))return 'equipment';if(['wfh','remote','home'].some(w=>words.has(w)))return 'wfh';if(['leave','holiday','vacation'].some(w=>words.has(w)))return 'leave';if(words.has('payroll'))return 'payroll';return 'unknown';}
export function allowedDocs(docs:RagDoc[],caller:RagCaller){return docs.filter(d=>d.current&&!!caller.tenant&&d.tenant===caller.tenant&&d.groups.some(g=>caller.groups.includes(g)));}
export function bm25Scores(query:string,docs:RagDoc[]){if(!docs.length)return [];const rows=docs.map(d=>terms(d.text)),avg=rows.reduce((sum,r)=>sum+r.length,0)/rows.length||1;return docs.map((d,i)=>{let score=0;for(const term of new Set(terms(query))){const df=rows.filter(row=>row.includes(term)).length,tf=rows[i].filter(t=>t===term).length;const idf=Math.log(1+(rows.length-df+.5)/(df+.5));if(tf)score+=idf*tf*2.2/(tf+1.2*(.25+.75*rows[i].length/avg));}return {id:d.id,score};}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));}
export function fuseRanks(lists:string[][],constant=60){if(!Number.isInteger(constant)||constant<1)throw Error('Use a positive rank constant.');const scores=new Map<string,number>();for(const ranking of lists){const seen=new Set<string>();ranking.forEach((id,i)=>{if(!seen.has(id))scores.set(id,(scores.get(id)||0)+1/(constant+i+1));seen.add(id);});}return [...scores].map(([id,score])=>({id,score})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));}
export function packEvidence(docs:RagDoc[],budget:number){if(!Number.isInteger(budget)||budget<0)throw Error('Budget must be a non-negative integer.');const result:RagDoc[]=[],seen=new Set<string>();for(const d of docs){if(!Number.isInteger(d.tokenCost)||d.tokenCost<0)throw Error('Invalid chunk cost.');if(!seen.has(d.id)&&d.tokenCost<=budget){result.push(d);seen.add(d.id);budget-=d.tokenCost;}}return result;}
export function runRagLab(query:string,caller:RagCaller,mode:'bm25'|'hybrid',budget:number,k=3,rerank=true,docs=ragCorpus){
 if(!['bm25','hybrid'].includes(mode)||!Number.isInteger(k)||k<1||k>10)throw Error('Invalid retrieval settings.');
 const allowed=allowedDocs(docs,caller),lexical=bm25Scores(query,allowed),topic=queryTopic(query),semantic=allowed.filter(d=>d.topic===topic).map(d=>d.id);
 const ranking=(mode==='bm25'?lexical:fuseRanks([lexical.map(r=>r.id),semantic])).slice(0,k);
 const candidates=ranking.map(r=>allowed.find(d=>d.id===r.id)!);
 const ordered=rerank?[...candidates].sort((a,b)=>Number(b.topic===topic)-Number(a.topic===topic)):candidates;
 const context=packEvidence(ordered,budget),support=context.find(d=>d.topic===topic&&topic!=='unknown');
 return {allowed,lexical,semantic,ranking,candidates,context,topic,answer:support?{text:support.text+' ['+support.id+']',citation:support.id}:null};
}
export function retrievalMetrics(ranked:string[],relevant:string[],k:number){const gold=new Set(relevant);if(!gold.size)return {recall:null,rr:null};const top=ranked.slice(0,k),found=new Set(top.filter(id=>gold.has(id)));const first=top.findIndex(id=>gold.has(id));return {recall:found.size/gold.size,rr:first<0?0:1/(first+1)};}
