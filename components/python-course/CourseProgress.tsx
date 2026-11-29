'use client';
import {useEffect,useMemo,useState,useSyncExternalStore} from 'react';
import {getPythonSummary,pythonHref,pythonSummaries} from '@/lib/python-course/catalog';
import {parsePythonProgress,PYTHON_PROGRESS_KEY,type PythonProgress} from '@/lib/python-course/progress';
const changed='sukoaa-python-progress-change';
function subscribe(notify:()=>void){window.addEventListener('storage',notify);window.addEventListener(changed,notify);return()=>{window.removeEventListener('storage',notify);window.removeEventListener(changed,notify);};}
function snapshot(){try{return localStorage.getItem(PYTHON_PROGRESS_KEY)||'';}catch{return '';}}
const serverSnapshot=()=>'';
function useProgress(){const raw=useSyncExternalStore(subscribe,snapshot,serverSnapshot);return useMemo(()=>parsePythonProgress(raw),[raw]);}
function save(progress:PythonProgress){try{localStorage.setItem(PYTHON_PROGRESS_KEY,JSON.stringify(progress));window.dispatchEvent(new Event(changed));return true;}catch{return false;}}
export function CourseProgress(){
 const progress=useProgress();const next=getPythonSummary(progress.last||'')||pythonSummaries.find(x=>!progress.completed.includes(x.id))||pythonSummaries[0];
 return <div className="py-progress"><div><strong>Your learning progress</strong><p>{progress.completed.length} of {pythonSummaries.length} lessons marked complete on this device. These are your own checkmarks, not graded results.</p></div><a href={pythonHref(next.id)}>{progress.last?'Continue learning':'Start chapter 1'}</a></div>;
}
export function LessonProgress({id}:{id:string}){
 const progress=useProgress();const complete=progress.completed.includes(id);const [notice,setNotice]=useState('');
 useEffect(()=>{const current=parsePythonProgress(snapshot());if(current.last!==id)save({...current,last:id});},[id]);
 function toggle(){const current=parsePythonProgress(snapshot());const done=current.completed.includes(id);const saved=save({last:id,completed:done?current.completed.filter(x=>x!==id):[...current.completed,id]});setNotice(saved?(done?'Completion mark removed.':'Marked complete on this device.'):'Progress could not be saved in this browser.');}
 return <div className="py-completion"><button type="button" aria-pressed={complete} onClick={toggle}>{complete?'Marked complete':'Mark lesson complete'}</button><p>Mark this when you can explain the idea and have tried the practice task. Progress is stored only on this device.</p><span role="status">{notice}</span></div>;
}
