'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {buildCommandItems,searchCommandItems,type Item} from '@/lib/marketing/command-search';
import {Search, X} from 'lucide-react';
import './command-palette.css';
export function CommandPalette(){
 const [open,setOpen]=useState(false),[q,setQ]=useState(''),[i,setI]=useState(0);
 const input=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDivElement>(null),opener=useRef<HTMLElement|null>(null);
 const id=useId(),listId=id+'-results';
 const items=useMemo(buildCommandItems,[]);
 const list=useMemo(()=>searchCommandItems(items,q),[q,items]);
 const visible=list.slice(0,40);
 function show(){opener.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setOpen(true);}
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(open)setOpen(false);else show();}else if(e.key==='Escape')setOpen(false);else if(e.key==='/'&&!/input|textarea|select/i.test((e.target as HTMLElement)?.tagName||'')&&!(e.target as HTMLElement)?.isContentEditable){e.preventDefault();show();}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[open]);
 useEffect(()=>{
  if(!open)return;
  setQ('');setI(0);
  const previous=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const frame=requestAnimationFrame(()=>input.current?.focus());
  return()=>{cancelAnimationFrame(frame);document.body.style.overflow=previous;if(opener.current?.isConnected)opener.current.focus();};
 },[open]);
 useEffect(()=>setI(0),[q]);
 useEffect(()=>{if(open)document.getElementById(listId+'-'+i)?.scrollIntoView({block:'nearest'});},[open,i,listId]);
 function go(x?:Item){if(x){setOpen(false);location.href=x.href;}}
 return <>
  <button type="button" className="cp-trigger" onClick={show} aria-label="Search tools and pages (Ctrl+K)" aria-haspopup="dialog" aria-expanded={open}><Search size={17} aria-hidden="true"/><span>Search</span><kbd>Ctrl K</kbd></button>
  {open&&<div className="cp-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><div ref={dialog} className="cp-box" role="dialog" aria-modal="true" aria-labelledby={id+'-title'} onKeyDown={e=>{
   if(e.key!=='Tab')return;
   const focusable=dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input,[href],[tabindex="0"]');
   if(!focusable?.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }}>
   <div className="cp-heading"><h2 id={id+'-title'}>Search tools and pages</h2><button className="cp-close" type="button" aria-label="Close search" onClick={()=>setOpen(false)}><X size={20} aria-hidden="true"/></button></div>
   <input ref={input} role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls={listId} aria-activedescendant={visible[i]?listId+'-'+i:undefined} value={q} onChange={e=>setQ(e.target.value)} placeholder="Search compilers, tools, exercises…" aria-label="Search" onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setI(v=>Math.min(v+1,Math.max(0,visible.length-1)));}else if(e.key==='ArrowUp'){e.preventDefault();setI(v=>Math.max(v-1,0));}else if(e.key==='Enter'){e.preventDefault();go(visible[i]);}}}/>
   <p className="cp-count" role="status">{list.length} {list.length===1?'result':'results'}{list.length>40?' · showing the first 40; type to narrow your search':''}</p>
   <ul id={listId} role="listbox" aria-label="Search results">{visible.map((x,n)=><li id={listId+'-'+n} key={x.href+x.label} role="option" aria-selected={n===i} className={n===i?'is-active':''} onMouseEnter={()=>setI(n)} onMouseDown={e=>e.preventDefault()} onClick={()=>go(x)}><b>{x.label}</b><span>{x.hint}</span><em>{x.group}</em></li>)}</ul>
   {visible.length===0&&<p className="cp-empty">No match. Try “python”, “sql” or “json”.</p>}
   <p className="cp-foot"><span>Arrow keys to move</span><span>Enter to open</span><span>Escape to close</span></p>
  </div></div>}
 </>;
}
