'use client';

import {useEffect, useId, useRef, useState, type ReactNode} from 'react';
import {Maximize2, Minimize2, Settings2} from 'lucide-react';
import {EditorFontControl} from '@/components/EditorFontControl';
import './compiler-chrome.css';

type FontControlProps={fontSize:number;onFontChange:(size:number)=>void};

export function CompilerFontControl({fontSize,onFontChange}:FontControlProps) {
  return <div className="compiler-font-desktop"><span>Text size</span><EditorFontControl fontSize={fontSize} onChange={onFontChange}/></div>;
}

/** React owns the open state; the browser cannot toggle it before hydration. */
export function CompilerMenu({children,fontSize,onFontChange}: FontControlProps & {children:ReactNode}) {
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const panelId=useId();
  useEffect(()=>{
    function closeOutside(event:PointerEvent) {
      if(root.current&&!root.current.contains(event.target as Node))setOpen(false);
    }
    function escape(event:KeyboardEvent) {
      if(event.key!=='Escape'||!open)return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',escape)};
  },[open]);
  return <div ref={root} className="compiler-menu" onClick={event=>{
    if(event.target instanceof Element&&event.target.closest('[data-compiler-menu-close]'))setOpen(false);
  }}>
    <button ref={trigger} type="button" className="compiler-menu-trigger" aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(value=>!value)}>
      <Settings2 size={16} aria-hidden="true"/><span>Options</span>
    </button>
    <div id={panelId} className="compiler-menu-panel" role="group" aria-label="Compiler options" hidden={!open}>
      <div className="compiler-font-mobile"><span>Editor text size</span><EditorFontControl fontSize={fontSize} onChange={onFontChange}/></div>
      {children}
    </div>
  </div>;
}

export function FullscreenButton({active,onToggle}:{active:boolean;onToggle:()=>void}) {
  const label=active?'Exit full-page view':'Open full-page view';
  return <button type="button" className="compiler-fullscreen" aria-label={label} aria-pressed={active} title={label} onClick={onToggle}>
    {active?<Minimize2 size={18} aria-hidden="true"/>:<Maximize2 size={18} aria-hidden="true"/>}
  </button>;
}

export function PanelExpandButton({panel,expanded,onToggle}:{panel:string;expanded:boolean;onToggle:()=>void}) {
  const label=expanded?'Restore split view':'Expand '+panel+' panel';
  return <button type="button" className="compiler-panel-expand" aria-label={label} aria-pressed={expanded} title={label} onClick={onToggle}>
    {expanded?<Minimize2 size={16} aria-hidden="true"/>:<Maximize2 size={16} aria-hidden="true"/>}
  </button>;
}
