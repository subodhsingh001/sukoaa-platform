import raw from './lessons.json';
import type {PythonLesson} from './types';
export const pythonLessons=raw as PythonLesson[];
export const getPythonLesson=(id:string)=>pythonLessons.find(x=>x.id===id);
