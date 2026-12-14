import {summaries as systemDesignSummaries} from '../system-design/summary';
import {sqlLessons} from '../sql-course/catalog';
import {pathLessonData, pathLessonHref} from '../learning-path/lessons';
import {genSummaries} from '../genai/catalog';
import {dsaProblems} from '../practice/problems';
import {pythonSummaries,pythonHref,pythonLabel} from '../python-course/catalog';
import {workbenchTools} from '../workbench/catalog';
import {visibleCompilerLinks} from '../tool-order';
export type Item={label:string;hint:string;href:string;group:string};
const extra:Item[]=[
 {label:'RxJS playground',hint:'Observable Subject BehaviorSubject ReplaySubject debounceTime switchMap mergeMap concatMap exhaustMap Angular marble tests',href:'/tools/rxjs',group:'Tools'},
 {label:'Python backend and AI engineering path',hint:'learning path roadmap order Python FastAPI SQL PostgreSQL system design RAG agents capstone',href:'/learn/paths/python-backend-ai-engineer',group:'Learn'},
 ...pathLessonData.map(l=>({label:l.title,hint:'learning path lesson '+l.description,href:pathLessonHref(l.id),group:'Learn'})),
 {label:'SQL & PostgreSQL tutorial',hint:'beginner joins transactions indexes optimization animated course interview scenarios',href:'/learn/sql',group:'Learn'},
 {label:'Everyday SQL functions',hint:'COUNT SUM COALESCE date text window JSON functions reference',href:'/learn/sql/functions',group:'Learn SQL'},
 ...sqlLessons.map(l=>({label:l.title,hint:l.goal,href:'/learn/sql/'+l.id,group:'Learn SQL'})),
 {label:'RAG tutorial and project',hint:'Retrieval augmented generation: ingestion metadata BM25 hybrid search ACL citations freshness evaluation GraphRAG agentic RAG',href:'/learn/rag',group:'Learn'},
 ...genSummaries.map(item=>({label:item.title+' tutorial',hint:item.simple+' '+(item.id==='next-token'?'LLM generation language model next token':item.id==='circuit-breakers'?'circuit breaker resilience retry':'GenAI animated explanation'),href:'/learn/gen-ai/'+item.id,group:'Learn GenAI'})),
 ...dsaProblems.map(problem=>({label:problem.title,hint:problem.pattern+' · '+problem.difficulty+' JavaScript checks',href:'/practice/dsa/'+problem.id,group:'DSA practice'})),
 {label:'DSA pattern practice',hint:'JavaScript problems, automatic checks, hints, maps, stacks, sliding windows and binary search',href:'/practice/dsa',group:'Practice'},
 {label:'GenAI engineering course',hint:'Learn tokens, retrieval, evaluation and agents',href:'/learn/gen-ai',group:'Learn'},
 {label:'Python tutorial for beginners',hint:'10 chapters, everyday functions and FastAPI, AI and pandas tracks',href:'/learn/python',group:'Learn'},
 ...pythonSummaries.map(item=>({label:pythonLabel(item),hint:item.description+' '+item.keywords,href:pythonHref(item.id),group:'Learn Python'})),
 ...workbenchTools.map(t=>({label:t.name,hint:t.description,href:'/tools/'+t.slug,group:'File and data tools'})),
 {label:'File and data tools',hint:'CSV, Excel, images, PDF and test fixtures',href:'/tools/data-workbench',group:'Tools'},
 ...systemDesignSummaries.map(l=>({label:l.title,hint:l.simple+' '+l.group,href:'/learn/system-design/'+l.id,group:'Learn system design'})),
 {label:'System design tutorials',hint:'63 lessons, 13 case studies, animations and interview practice',href:'/learn/system-design',group:'Learn'},
 {label:'Interview preparation',hint:'GenAI, React, Angular, mock rounds and project defence',href:'/interview-prep',group:'Learn'},
 {label:'GenAI interview preparation',hint:'RAG, evaluation, agents and engineering judgement',href:'/interview-prep/genai',group:'Learn'},
 {label:'Frontend interview preparation',hint:'JavaScript, React, Angular, TypeScript and system design',href:'/interview-prep/frontend',group:'Learn'},
 {label:'Tool Schema Generator',hint:'Draft, edit and validate function schemas locally',href:'/tools/tool-schema-generator',group:'AI & LLM'},
 {label:'Portal Photo & PDF Fixer',hint:'Crop, resize, compress and exam checklist',href:'/tools/portal-ready',group:'Photo & Document Tools'},
 {label:'Online tools',hint:'All compilers and playgrounds',href:'/tools',group:'Pages'},
 {label:'Coding practice',hint:'JavaScript, Python, SQL, TypeScript, JSON',href:'/practice',group:'Practice'},
 {label:'JavaScript exercises',hint:'Practice',href:'/practice/javascript',group:'Practice'},
 {label:'Python exercises',hint:'Practice',href:'/practice/python',group:'Practice'},
 {label:'SQL exercises',hint:'Practice',href:'/practice/sql',group:'Practice'},
 {label:'Play & Learn',hint:'Puzzles, bug hunts and challenges',href:'/play',group:'Practice'},
 {label:'Daily coding challenge',hint:'A new one every day',href:'/play/daily',group:'Practice'},
 {label:'Free demo API',hint:'REST, GraphQL and sandboxes',href:'/demo-api',group:'Pages'},
 {label:'Online notepad',hint:'Autosave and Markdown',href:'/tools/notepad',group:'Tools'},
 {label:'JSON Studio',hint:'Format, validate, compare',href:'/tools/json-studio',group:'Tools'},
 {label:'JSON to TypeScript',hint:'Interfaces, types and Zod',href:'/tools/json-to-typescript',group:'Tools'},
 {label:'Regex playground',hint:'Test expressions',href:'/tools/regex',group:'Tools'},
 {label:'Text compare',hint:'Find line differences',href:'/tools/text-compare',group:'Tools'},
 {label:'RAG playground',hint:'Chunking, embeddings and retrieval',href:'/tools/rag-playground',group:'AI'},
 {label:'LLM token counter',hint:'Count GPT tokens',href:'/tools/token-counter',group:'AI'},
 {label:'JWT decoder',hint:'Inspect header, payload and expiry',href:'/tools/jwt-decoder',group:'Tools'},
 {label:'Base64 & URL encoder',hint:'Encode and decode',href:'/tools/base64-url-encoder',group:'Tools'},
 {label:'Hash generator',hint:'SHA-256, HMAC',href:'/tools/hash-generator',group:'Tools'},
 {label:'UUID generator',hint:'v4 and v7',href:'/tools/uuid-generator',group:'Tools'},
 {label:'Colour converter',hint:'HEX, RGB, HSL, contrast',href:'/tools/color-converter',group:'Tools'},
 {label:'LLM API exercises',hint:'Messages, streaming, keys',href:'/play/tracks/llm-api',group:'Practice'},
 {label:'RAG exercises',hint:'Chunks, embeddings, retrieval',href:'/play/tracks/rag',group:'Practice'},
 {label:'Downloads',hint:'Developer projects, FastAPI, PostgreSQL and local starters',href:'/downloads',group:'Pages'},
 {label:'About',hint:'What Sukoaa is building',href:'/about',group:'Pages'},
 {label:'Contact',hint:'Feedback and bug reports',href:'/contact',group:'Pages'},
];
export function buildCommandItems():Item[]{
 const out:Item[]=visibleCompilerLinks.map(tool=>({label:tool.name,hint:(tool.id==='nodejs'?'Experimental · ':'')+tool.info,href:tool.href,group:'Compilers'}));
 const seen=new Set(out.map(item=>item.href));
 for(const item of extra){if(!seen.has(item.href)){out.push(item);seen.add(item.href);}}
 return out;
}
export function searchCommandItems(items:Item[],query:string):Item[]{
 const text=query.trim().toLowerCase();if(!text)return items;
 const compact=(value:string)=>value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
 const needle=compact(text);
 return items.filter(item=>{const haystack=(item.label+' '+item.hint).toLowerCase();return haystack.includes(text)||(needle.length>1&&compact(haystack).includes(needle));}).sort((a,b)=>Number(compact(b.label).startsWith(needle))-Number(compact(a.label).startsWith(needle)));
}
