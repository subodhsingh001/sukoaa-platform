'use client';
import {useState} from 'react';
import {SqlRunner} from './SqlRunner';
import type {Lesson,Part} from '@/lib/sql-course/catalog';
export function SqlExample({part}:{part:Part}){const [open,setOpen]=useState(false);return <><pre><code>{part.code}</code></pre><button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close editor':'Try this example'}</button>{open&&<SqlRunner initial={part.code} expected={part.expected} label={part.title+' query'}/>}</>}
export function SqlPractice({practice}:{practice:Lesson['practice']}){return <><p>{practice.prompt}</p><SqlRunner initial={practice.starter} expected={practice.expected} label="Your practice query"/><details><summary>Show a hint</summary><p>{practice.hint}</p></details><details><summary>Worked answer and explanation</summary><pre><code>{practice.solution}</code></pre><p>{practice.reason}</p></details></>}
