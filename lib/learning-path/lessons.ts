import raw from './lessons.json';
import {pathHref} from './paths';

export type PathExampleFile = {name: string; language: string; code: string};
export type PathExample = {title: string; note?: string; files: PathExampleFile[]; command?: string; output?: string};
export type PathSection = {title: string; paragraphs: string[]; bullets?: string[]; examples?: PathExample[]; links?: {label: string; href: string}[]};
export type PathCheckQuestion = {q: string; options: string[]; answer: number; explanation: string};
export type PathLessonData = {
  id: string; title: string; seoTitle: string; description: string; stageId: string; minutes: number;
  intro: string; goals: string[]; sections: PathSection[]; mistakes: string[]; check: PathCheckQuestion[];
  recap: string[]; references: {label: string; href: string}[];
};

// Lessons written for the learning path. They fill gaps between the existing courses.
export const pathLessonData = raw as PathLessonData[];
export const pathLessonHref = (id: string) => pathHref + '/' + id;
export const getPathLesson = (id: string) => pathLessonData.find(lesson => lesson.id === id);
