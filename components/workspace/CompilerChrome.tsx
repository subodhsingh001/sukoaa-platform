'use client';

import {useId, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {Maximize2, Minimize2, Settings2} from 'lucide-react';
import {EditorFontControl} from '@/components/EditorFontControl';
import {useDropdownDismiss} from '@/hooks/useDropdownDismiss';
import {dropdownPosition} from '@/lib/ui/dropdown-position';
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
  const panel=useRef<HTMLDivElement>(null);
  const [placement,setPlacement]=useState<ReturnType<typeof dropdownPosition>>();
  const panelId=useId();
  useDropdownDismiss(open,root,trigger,()=>setOpen(false));
  useLayoutEffect(()=>{
    if(!open||!panel.current||!trigger.current)return;
    const menu=panel.current,button=trigger.current,doc=menu.ownerDocument,win=doc.defaultView!;
    function position(){
      const view=win.visualViewport,rect=button.getBoundingClientRect();
      const viewport={width:view?.width||doc.documentElement.clientWidth,height:view?.height||win.innerHeight,top:view?.offsetTop||0,left:view?.offsetLeft||0};
      if(rect.bottom<viewport.top||rect.top>viewport.top+viewport.height){setOpen(false);return;}
      const next=dropdownPosition(rect,menu.scrollHeight+2,viewport);
      setPlacement(old=>old&&Object.keys(next).every(key=>old[key as keyof typeof next]===next[key as keyof typeof next])?old:next);
    }
    position();const observer=new ResizeObserver(position);observer.observe(menu);
    win.addEventListener('resize',position);doc.addEventListener('scroll',position,true);win.visualViewport?.addEventListener('resize',position);win.visualViewport?.addEventListener('scroll',position);
    return()=>{observer.disconnect();win.removeEventListener('resize',position);doc.removeEventListener('scroll',position,true);win.visualViewport?.removeEventListener('resize',position);win.visualViewport?.removeEventListener('scroll',position);};
  },[open]);
  return <div ref={root} className="compiler-menu" onClick={event=>{
    if(event.target instanceof Element&&event.target.closest('[data-compiler-menu-close]')){setOpen(false);trigger.current?.focus();}
  }}>
    <button ref={trigger} type="button" className="compiler-menu-trigger" aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(value=>!value)}>
      <Settings2 size={16} aria-hidden="true"/><span>Options</span>
    </button>
    <div ref={panel} id={panelId} className="compiler-menu-panel" role="group" aria-label="Compiler options" hidden={!open} style={placement?{...placement,position:'fixed',right:'auto',bottom:'auto'}:undefined}>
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
