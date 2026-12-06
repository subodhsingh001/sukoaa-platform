"use client";
import {useEffect,useRef,useState} from 'react';
import {keyboardShare,pointerShare} from '@/lib/studio/split-layout';
type Props={value:number;onChange:(value:number)=>void;label?:string;className?:string;stackAt?:number;max?:number;reset?:number;controls?:string};
export function StudioSplitter({value,onChange,label='Resize code and preview',className='',stackAt=1100,max=75,reset=55,controls}:Props){
 const cleanup=useRef<()=>void>(()=>{}),[stacked,setStacked]=useState(false);
 useEffect(()=>{const media=window.matchMedia(`(max-width:${stackAt}px)`);const update=()=>setStacked(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[stackAt]);
 useEffect(()=>()=>cleanup.current(),[]);
 return <div className={'studio-splitter '+className} role="separator" aria-label={label} aria-controls={controls} aria-orientation={stacked?'horizontal':'vertical'} aria-valuemin={25} aria-valuemax={max} aria-valuenow={Math.round(value)} tabIndex={0} title="Drag to resize · double-click to reset" onDoubleClick={()=>onChange(reset)} onKeyDown={event=>{const next=keyboardShare(event.key,value,25,max);if(next!==undefined){event.preventDefault();onChange(next)}}} onPointerDown={event=>{
  if(event.button!==0)return;cleanup.current();const handle=event.currentTarget,parent=handle.parentElement!;
  const before=handle.previousElementSibling,after=handle.nextElementSibling;if(!before||!after)return;
  const pointerId=event.pointerId;handle.setPointerCapture(pointerId);parent.setAttribute('data-dragging','true');
  const move=(e:PointerEvent)=>{
   const a=before.getBoundingClientRect(),b=after.getBoundingClientRect(),grip=handle.getBoundingClientRect(),vertical=window.matchMedia(`(max-width:${stackAt}px)`).matches;
   const next=pointerShare(vertical?e.clientY:e.clientX,vertical?a.top:a.left,vertical?b.bottom-a.top-grip.height:b.right-a.left-grip.width,25,max);
   if(next!==undefined)onChange(next);
  };
  const end=()=>{parent.removeAttribute('data-dragging');handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);handle.removeEventListener('lostpointercapture',end);if(handle.hasPointerCapture(pointerId))handle.releasePointerCapture(pointerId)};
  cleanup.current=end;handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);handle.addEventListener('lostpointercapture',end);
 }}><span/></div>;
}
