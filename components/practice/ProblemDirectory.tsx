'use client';
import {useEffect,useState} from 'react';
import {dsaProblems} from '@/lib/practice/problems';
import './graded-practice.css';
export function ProblemDirectory(){
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const [difficulty,setDifficulty]=useState('all'),[pattern,setPattern]=useState('all'),[query,setQuery]=useState('');
 const visible=dsaProblems.filter(problem=>(difficulty==='all'||problem.difficulty===difficulty)&&(pattern==='all'||problem.pattern===pattern)&&(problem.title+' '+problem.description+' '+problem.pattern).toLowerCase().includes(query.trim().toLowerCase()));
 return <><div className="gp-directory-filters"><label>Search problems<input disabled={!ready} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search a problem or pattern"/></label><label>Difficulty<select disabled={!ready} value={difficulty} onChange={event=>setDifficulty(event.target.value)}><option value="all">All levels</option><option>Beginner</option><option>Intermediate</option></select></label><label>Pattern<select disabled={!ready} value={pattern} onChange={event=>setPattern(event.target.value)}><option value="all">All patterns</option>{dsaProblems.map(problem=><option key={problem.pattern}>{problem.pattern}</option>)}</select></label></div><p role="status">{visible.length} problems match</p><div className="gp-bank">{visible.map(problem=><article key={problem.id}><p className="gp-pattern">{problem.pattern} · {problem.difficulty} · JavaScript</p><h2><a href={'/practice/dsa/'+problem.id}>{problem.title}</a></h2><p>{problem.description}</p><p>{problem.examples.length} sample {problem.examples.length===1?'case':'cases'} + {problem.checks.length} additional checks</p><a className="product-button dark" href={'/practice/dsa/'+problem.id}>Solve this problem</a></article>)}</div>{!visible.length&&<button className="product-button light" onClick={()=>{setDifficulty('all');setPattern('all');setQuery('');}}>Clear filters</button>}</>;
}
