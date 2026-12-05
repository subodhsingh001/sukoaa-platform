import {parsePythonProgress} from '../python-course/progress';
import {parseGenProgress} from '../genai/logic';
import {parseProgress as parseDesignProgress} from '../system-design/progress';
import type {CourseKey, PathLesson, PathStage} from './path';

// These are the keys the existing courses already write. The path page only reads them,
// so it never changes or migrates a course's saved progress.
export const progressKeys: Record<CourseKey, string> = {
  python: 'sukoaa-python-course-v1',
  sql: 'sukoaa-sql-progress-v1',
  genai: 'sukoaa-genai-course-v1',
  'system-design': 'sukoaa-system-design-v1',
};
export type CompletedByCourse = Record<CourseKey, Set<string>>;
export const courseKeys = Object.keys(progressKeys) as CourseKey[];
export const emptyCompleted = (): CompletedByCourse => ({python: new Set(), sql: new Set(), genai: new Set(), 'system-design': new Set()});

// Accepts the two stored shapes: a plain array of ids (SQL) or an object with a `completed` array
// (Python, GenAI, system design). Anything else, or anything oversized, counts as no progress.
export function parseCompleted(raw: string | null | undefined): string[] {
  try {
    if (!raw || raw.length > 200_000) return [];
    const value: unknown = JSON.parse(raw);
    const list: unknown = Array.isArray(value) ? value : value && typeof value === 'object' ? (value as {completed?: unknown}).completed : undefined;
    return Array.isArray(list) ? [...new Set(list.filter((id): id is string => typeof id === 'string'))] : [];
  } catch {
    return [];
  }
}

export const isDone = (completed: CompletedByCourse, item: PathLesson) => completed[item.course].has(item.id);

export function stageProgress(stage: PathStage, completed: CompletedByCourse) {
  const lessons = stage.items.filter((item): item is PathLesson => item.kind === 'lesson');
  return {done: lessons.filter(item => isDone(completed, item)).length, total: lessons.length};
}

export function overallProgress(stages: PathStage[], completed: CompletedByCourse) {
  return stages.reduce((sum, stage) => {
    const {done, total} = stageProgress(stage, completed);
    return {done: sum.done + done, total: sum.total + total};
  }, {done: 0, total: 0});
}

// The first lesson, in path order, that is not marked complete.
export function nextLesson(stages: PathStage[], completed: CompletedByCourse): PathLesson | undefined {
  for (const stage of stages) for (const item of stage.items) if (item.kind === 'lesson' && !isDone(completed, item)) return item;
  return undefined;
}

// Reuse the existing course validators; only the path's known lesson IDs count.
export function parseCourseCompleted(course:CourseKey,raw:string|null,allowedIds?:readonly string[]):string[]{
 try{
  if(!raw||raw.length>6500000)return [];
  if(course==='python')return parsePythonProgress(raw).completed;
  const value:unknown=JSON.parse(raw);
  if(course==='sql')return Array.isArray(value)?parseCompleted(raw):[];
  const list=value&&typeof value==='object'&&!Array.isArray(value)?(value as {completed?:unknown}).completed:[];
  const allowed=allowedIds||(Array.isArray(list)?list.filter((id):id is string=>typeof id==='string'):[]);
  return (course==='genai'?parseGenProgress(value,allowed):parseDesignProgress(value,allowed)).completed;
 }catch{return []}
}
