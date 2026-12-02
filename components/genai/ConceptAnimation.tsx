'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Pause,Play,RotateCcw} from 'lucide-react';
import type {GenLesson} from '@/lib/genai/types';
import {animationSteps,nextAnimationStep,sceneKind} from '@/lib/genai/animation';
import {ConceptScenes} from './ConceptScenes';
import './concept-animation.css';
export function ConceptAnimation({lesson}:{lesson:GenLesson}){
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[ready,setReady]=useState(false),[seconds,setSeconds]=useState(5),[alternate,setAlternate]=useState(false);
 const root=useRef<HTMLElement>(null),title=useId(),steps=animationSteps(lesson,alternate),last=steps.length-1,kind=sceneKind(lesson.id);
 useEffect(()=>{setReady(true);const pauseHidden=()=>{if(document.hidden)setPlaying(false);};document.addEventListener('visibilitychange',pauseHidden);const observer=typeof IntersectionObserver==='undefined'?undefined:new IntersectionObserver(entries=>{if(!entries[0]?.isIntersecting)setPlaying(false);});if(root.current)observer?.observe(root.current);return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',pauseHidden);};},[]);
 useEffect(()=>{if(!playing)return;const timer=setTimeout(()=>{if(step>=last){setPlaying(false);return;}setStep(current=>nextAnimationStep(current,steps.length));},seconds*1000);return()=>clearTimeout(timer);},[playing,step,last,seconds,steps.length]);
 function seek(value:number){setStep(Math.max(0,Math.min(last,value)));setPlaying(false);}
 return <section className="gx-player" ref={root} aria-labelledby={title}>
  <div className="gx-heading"><div><p className="ga-meta">Animated explainer</p><h2 id={title}>{kind==='llm'?'How an LLM generates an answer':kind==='rag'?'Watch a RAG answer take shape':kind==='circuit'?'Watch a circuit breaker protect an API':'See '+lesson.title.toLowerCase()+' in motion'}</h2></div><button className="gx-play" type="button" disabled={!ready} onClick={()=>{if(step===last)setStep(0);setPlaying(value=>!value);}} aria-label={playing?'Pause animation':'Play animation'}>{playing?<Pause size={18} aria-hidden="true"/>:<Play size={18} aria-hidden="true"/>}{playing?'Pause':'Play'}</button></div>
  {(kind==='rag'||kind==='circuit')&&<label className="gx-scenario">Try a different outcome<select aria-label="Animation scenario" disabled={!ready} value={alternate?'alternate':'normal'} onChange={event=>{setAlternate(event.target.value==='alternate');seek(0);}}><option value="normal">{kind==='rag'?'Supporting evidence available':'Recovery probe succeeds'}</option><option value="alternate">{kind==='rag'?'Supporting evidence missing':'Recovery probe fails'}</option></select></label>}
  <div className={'gx-screen'+(playing?' gx-playing':'')}>
   <div className="gx-screen-top"><span>{lesson.title}</span><span>{step+1} / {steps.length}</span></div>
   <ConceptScenes lesson={lesson} step={step} alternate={alternate}/>
   <div className="gx-screen-bottom"><span>Illustrative example</span><span>{playing?'Playing':'Paused'}</span></div>
  </div>
  <div className="gx-caption" aria-live={playing?'off':'polite'} aria-atomic="true"><p className="gx-caption-step">Step {step+1} of {steps.length}</p><h3>{steps[step].title}</h3><p>{steps[step].detail}</p></div>
  <div className="gx-controls" role="group" aria-label="Animation playback">
   <button type="button" disabled={!ready||step===0} onClick={()=>seek(step-1)}>Previous step</button>
   <button type="button" disabled={!ready||step===last} onClick={()=>seek(step+1)}>Next step</button>
   <button type="button" disabled={!ready} onClick={()=>seek(0)}><RotateCcw size={16} aria-hidden="true"/>Replay</button>
   <label className="gx-speed">Pace<select aria-label="Animation pace" disabled={!ready} value={seconds} onChange={event=>setSeconds(Number(event.target.value))}><option value={8}>Slow · 8 seconds</option><option value={5}>Normal · 5 seconds</option><option value={3}>Fast · 3 seconds</option></select></label>
  </div>
  <label className="gx-seek-label">Choose a step<input className="gx-seek" type="range" min={0} max={last} step={1} value={step} disabled={!ready} aria-label="Animation step" aria-valuetext={'Step '+(step+1)+': '+steps[step].title} onChange={event=>seek(Number(event.target.value))}/></label>
  <div className="gx-chapters" role="group" aria-label="Animation chapters">{steps.map((item,index)=><button type="button" disabled={!ready} aria-pressed={index===step} onClick={()=>seek(index)} key={item.title}><span>{index+1}</span>{item.title}</button>)}</div>
  <details className="gx-transcript"><summary>Read the full walkthrough</summary><ol>{steps.map(item=><li key={item.title}><strong>{item.title}</strong><p>{item.detail}</p></li>)}</ol></details>
  <p className="ga-meta">Starts paused. Playback stops at the end or when this explainer leaves the screen. Diagrams use teaching examples, not a live model or API. Reduced-motion preferences are respected.</p>
 </section>;
}
