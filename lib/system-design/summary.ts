// Keep search and learning-path clients free of full lesson/transcript payloads.
import raw from './summaries.json';
export type LessonSummary={id:string;title:string;group:string;simple:string;index:number;isCase:boolean;hasVideo:boolean};
export const summaries=raw as LessonSummary[];
export const lessonHref=(id:string)=>'/learn/system-design/'+id;
export const systemDesignPaths=['/learn/system-design',...summaries.map(l=>lessonHref(l.id))];
