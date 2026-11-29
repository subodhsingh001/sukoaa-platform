import {pythonSummaries} from './catalog';
export const PYTHON_PROGRESS_KEY='sukoaa-python-course-v1';
export type PythonProgress={completed:string[];last?:string};
const ids=new Set(pythonSummaries.map(x=>x.id));
export function parsePythonProgress(raw:string|null):PythonProgress{
 try{
  if(!raw||raw.length>10000)return {completed:[]};
  const value:unknown=JSON.parse(raw);
  if(!value||typeof value!=='object'||Array.isArray(value))return {completed:[]};
  const record=value as {completed?:unknown;last?:unknown};
  return {completed:Array.isArray(record.completed)?[...new Set(record.completed.filter((x):x is string=>typeof x==='string'&&ids.has(x)))]:[],...(typeof record.last==='string'&&ids.has(record.last)?{last:record.last}:{})};
 }catch{return {completed:[]};}
}
