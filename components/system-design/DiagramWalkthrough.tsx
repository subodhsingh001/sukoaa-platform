'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Play, Pause, Lightbulb, BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import type { Lesson } from '@/lib/system-design/types';
import { activePaths } from '@/lib/system-design/walkthrough';
import { useCompactScene } from './useCompactScene';
import { SceneNode } from './SceneNode';
import { LoadBalancerLab } from './LoadBalancerLab';
const desktopPositions = [[120,145],[450,145],[780,145],[285,385],[615,385]];
const mobilePositions = [[105,115],[395,115],[105,365],[395,365],[250,615]];
export function DiagramWalkthrough({lesson}:{lesson:Lesson}) {
  const [at,setAt]=useState(0),[playing,setPlaying]=useState(false),[seconds,setSeconds]=useState(12),[wide,setWide]=useState(false);
  const compact=useCompactScene(), positions=compact?mobilePositions:desktopPositions;
  const surface=useRef<HTMLElement>(null);
  const id=useId().replace(/:/g,'');
  useEffect(()=>{if(!playing)return;const timer=setTimeout(()=>{if(at>=lesson.flow.steps.length-1)setPlaying(false);else setAt(at+1);},seconds*1000);return()=>clearTimeout(timer);},[playing,at,seconds,lesson.flow.steps.length]);
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setWide(false);};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
  useEffect(()=>{
    if(!wide)return;
    const previous=document.activeElement as HTMLElement|null, overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';surface.current?.focus();
    const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab')return;const targets=Array.from(surface.current?.querySelectorAll<HTMLElement>('button:not(:disabled),select,summary,a[href],input,textarea')||[]).filter(el=>!el.closest('details:not([open])')||el.tagName==='SUMMARY');const first=targets[0],last=targets.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===surface.current)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===surface.current)){e.preventDefault();first?.focus();}};
    document.addEventListener('keydown',trap);
    return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',trap);previous?.focus();};
  },[wide]);
  function select(index:number){setPlaying(false);setAt(index);}
  const step=lesson.flow.steps[at],active=new Set(activePaths(lesson,at)),failed=new Set(step.failed||[]);
  const activeNodes=new Set([...active].flatMap(i=>lesson.flow.edges[i]));
  return <>
    <section ref={surface} tabIndex={-1} role={wide?'dialog':undefined} aria-modal={wide?true:undefined} className={'sd-visual-lesson'+(wide?' sd-visual-wide':'')} data-playing={playing} aria-label={lesson.title+' visual lesson'}>
      <div className="sd-visual-top"><span className="sd-eyebrow">Explore the mechanism</span><div><button aria-label="Restart diagram walkthrough" onClick={()=>select(0)}><RotateCcw size={16}/></button><button aria-pressed={wide} aria-label={wide?'Exit expanded lesson':'Expand lesson'} onClick={()=>setWide(p=>!p)}>{wide?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button></div></div>
      <div className="sd-story-layout">
        <div className="sd-scene-column"><div className="sd-scene-heading"><p className="sd-eyebrow">{String(at+1).padStart(2,'0')} / {lesson.flow.steps.length}</p><h2>{step.title}</h2><p>{step.metric}</p></div>
          <div className="sd-scene-frame"><svg viewBox={compact?'0 0 500 800':'0 0 900 590'} className="sd-story-scene" role="img" aria-label={lesson.title+': '+step.title+'. '+step.metric}>
            <defs><pattern id={id+'grid'} width="35" height="35" patternUnits="userSpaceOnUse" patternTransform="skewY(-25)"><path d="M35 0H0V35" fill="none" stroke="#d9e7e0" strokeWidth=".7"/></pattern><marker id={id+'arrow'} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#087f86"/></marker></defs>
            <rect width={compact?500:900} height={compact?800:590} fill={`url(#${id}grid)`}/>
            {lesson.flow.edges.map(([a,b],i)=>{const [ax,ay]=positions[a],[bx,by]=positions[b],dx=bx-ax,dy=by-ay;const ra=Math.min(dx?94/Math.abs(dx):Infinity,dy?(dy>0?132:78)/Math.abs(dy):Infinity),rb=Math.min(dx?94/Math.abs(dx):Infinity,dy?(dy>0?78:132)/Math.abs(dy):Infinity);const x1=ax+dx*ra,y1=ay+dy*ra,x2=bx-dx*rb,y2=by-dy*rb;return <path key={i} d={`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2-18} ${x2} ${y2}`} className={active.has(i)?'sd-story-path is-active':'sd-story-path'} markerEnd={active.has(i)?`url(#${id}arrow)`:undefined}/>;})}
            {lesson.flow.nodes.map((name,i)=><SceneNode key={name} name={name} x={positions[i][0]} y={positions[i][1]} active={activeNodes.has(i)} failed={failed.has(i)} tag={failed.has(i)?'Unavailable':undefined}/>)}
          </svg></div>
          <div className="sd-scene-legend"><span><i/>Current path</span><span><i/>Other relationship</span>{failed.size>0&&<span><i/>Unavailable</span>}</div>
        </div>
        <aside className="sd-step-explanation" aria-label="Current step explanation"><div className="sd-step-prose" aria-live="polite" aria-atomic="true"><p className="sd-eyebrow">Step {at+1} · {at===0?'Build an intuition':failed.size?'Follow a failure':'How it works'}</p><h3>{step.title}</h3><p>{step.detail}</p><div className="sd-insight"><Lightbulb size={19} aria-hidden="true"/><div><strong>Keep this in mind</strong><p>{at<2?lesson.simple:at<4?lesson.pitfalls[0]:lesson.worked.decision}</p></div></div></div><details><summary><BookOpen size={16} aria-hidden="true"/>Explain it with an analogy</summary><p>{lesson.analogy}</p></details><p className="sd-visual-disclaimer">A conceptual model. Arrows show relationships active in this step; they are not measured traffic.</p></aside>
      </div>
      <div className="sd-story-controls"><div className="sd-story-play"><button aria-pressed={playing} aria-label={playing?'Pause walkthrough':'Play walkthrough'} onClick={()=>{if(!playing&&at===lesson.flow.steps.length-1)setAt(0);setPlaying(p=>!p);}}>{playing?<Pause size={17}/>:<Play size={17}/>}</button><label><span className="sd-sr-only">Time per step</span><select aria-label="Time per step" value={seconds} onChange={e=>setSeconds(Number(e.target.value))}>{[6,12,20].map(n=><option key={n} value={n}>{n}s / step</option>)}</select></label></div><nav className="sd-story-steps" aria-label="Diagram step">{lesson.flow.steps.map((s,i)=><button key={s.title} aria-label={`Step ${i+1}: ${s.title}`} aria-current={at===i?'step':undefined} aria-pressed={at===i} onClick={()=>select(i)}><span>{i+1}</span><span>{s.title}</span></button>)}</nav><div className="sd-story-next"><button aria-label="Previous step" disabled={!at} onClick={()=>select(at-1)}><ChevronLeft size={18}/></button><button className="sd-primary" disabled={at===lesson.flow.steps.length-1} onClick={()=>select(at+1)}>Next step<ChevronRight size={18}/></button></div></div>
    </section>
    {lesson.id==='load-balancing'&&<LoadBalancerLab/>}
  </>;
}
