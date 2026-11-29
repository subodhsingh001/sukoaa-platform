import raw from './summaries.json';
import type {CourseGroup,PythonSummary} from './types';
export const pythonSummaries:PythonSummary[]=raw as PythonSummary[];
export const pythonGroups:CourseGroup[]=['Core fundamentals','Project-ready Python','Everyday reference','Project tracks'];
export const pythonHref=(id:string)=>'/learn/python/'+id;
export const pythonPaths=['/learn/python',...pythonSummaries.map(x=>pythonHref(x.id))];
export const getPythonSummary=(id:string)=>pythonSummaries.find(x=>x.id===id);
export function pythonLabel(item:PythonSummary){return item.chapter?`Chapter ${item.chapter}: ${item.title}`:item.title;}
