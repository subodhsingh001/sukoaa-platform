import raw from './rag-course.json';
export type RagUnit={title:string;goal:string;why:string;mental:string;steps:{title:string;detail:string}[];worked:{title:string;text:string}[];trap:string;code:string;output:string;challenge:string;quiz:{question:string;options:string[];answer:number;explanation:string};references:{title:string;url:string}[]};
export const ragUnits:Record<string,RagUnit>=raw.units;
export const ragPath=raw.path;
export const ragIds=ragPath.flatMap(part=>part.ids);
export const ragReviewed=raw.reviewed;
export const agentReliabilityConcepts=raw.agentReliabilityConcepts;
