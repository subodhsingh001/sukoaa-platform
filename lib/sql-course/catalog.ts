import data from './course.json';
export type Row=Record<string,unknown>;
export type Frame={title:string;detail:string;columns:string[];rows:unknown[][];active:number[]};
export type Part={id:string;title:string;explanation:string;code:string;expected:Row[]|null;frames:Frame[];care:string[];video?:string};
export type Level='Foundation'|'Applied'|'Senior';
export type Lesson={id:string;title:string;level:Level;minutes:number;goal:string;analogy:string;where:string;parts:Part[];practice:{prompt:string;starter:string;solution:string;expected:Row[];hint:string;reason:string};interviews:Record<Level,{question:string;answer:string;followUp:string;followUpAnswer:string}>;references:{title:string;url:string}[]};
export const sqlLessons=data.lessons as Lesson[];
export const sqlSetup=data.setup;
export const sqlCoursePaths=['/learn/sql','/learn/sql/functions',...sqlLessons.map(l=>'/learn/sql/'+l.id)];
export function sqlLesson(id:string){return sqlLessons.find(l=>l.id===id)}
export function sameRows(actual:Row[],expected:Row[]){const normalize=(rows:Row[])=>JSON.stringify(rows.map(row=>Object.fromEntries(Object.keys(row).sort().map(k=>[k,row[k]]))));return normalize(actual)===normalize(expected)}
