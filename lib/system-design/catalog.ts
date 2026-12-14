import raw from './lessons.json';
import mediaRaw from './media.json';
import type {Lesson,Teaching,CaseStudy} from './types';
import teachingRaw from './teaching.json';
import extended from './extended-lessons.json';
import extendedTeaching from './extended-teaching.json';
import caseRaw from './case-studies.json';
import curriculumRaw from './curriculum.json';
import {summaries} from './summary';
export {summaries,lessonHref,systemDesignPaths} from './summary';
export type {LessonSummary} from './summary';
export const teaching={...teachingRaw,...extendedTeaching} as Record<string,Teaching>;
export const caseStudies=caseRaw as Record<string,CaseStudy>;
export const curriculum=curriculumRaw as {title:string;ids:string[]}[];
const byId=new Map(([...raw,...extended] as Lesson[]).map(l=>[l.id,l]));
export const lessons:Lesson[]=curriculum.flatMap(module=>module.ids.map(id=>{
 const lesson=byId.get(id);
 if(!lesson)throw new Error('Missing system-design lesson: '+id);
 return {...lesson,group:module.title};
}));
export type Chapter={start:number;end:number;title:string;text:string};
export type Media={duration:number;chapters:Chapter[];bytes:number;width:number;height:number;fps:number;narration:string;version?:number;audioFile?:string;captionsFile?:string;voice?:string;sampleRate?:number;audioBitrate?:number;captionCues?:number};
export const media=mediaRaw as Record<string,Media>;
if(summaries.length!==lessons.length||lessons.some((l,i)=>{
 const s=summaries[i];return !s||s.id!==l.id||s.title!==l.title||s.simple!==l.simple||s.group!==l.group||s.index!==i||s.isCase!==!!caseStudies[l.id]||s.hasVideo!==!!media[l.id];
}))throw new Error('Stale system-design summaries. Run python3 scripts/system-design/export-guide.py before building.');
export const getLesson=(id:string)=>lessons.find(l=>l.id===id);
