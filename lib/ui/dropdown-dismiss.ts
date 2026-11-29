export type DismissReason='outside'|'focus-out'|'escape'|'iframe'|'another-dropdown'|'selection';
type Layer={root:HTMLElement;trigger?:HTMLElement|null;dismiss:(reason:DismissReason)=>void};
type Controller={layers:Layer[];dispose:()=>void};
const controllers=new WeakMap<Document,Controller>();

/** One capture-phase dismissal policy for transient menus, including editor iframes. */
export function registerDropdown(doc:Document,layer:Layer):()=>void {
 let controller=controllers.get(doc);
 if(!controller){
  const layers:Layer[]=[];let blurTimer:ReturnType<typeof setTimeout>|undefined;
  const inside=(item:Layer,event:Event)=>event.composedPath().includes(item.root)||item.root.contains(event.target as Node);
  function outside(event:Event){for(const item of [...layers].reverse())if(!inside(item,event))item.dismiss(event.type==='focusin'?'focus-out':'outside');}
  function escape(event:KeyboardEvent){
   if(event.key!=='Escape'||event.defaultPrevented)return;
   const top=layers.at(-1);if(!top)return;
   // Let the browser dismiss its own native select popup before its parent menu.
   const select=(event.target as Element|null)?.closest?.('select');
   try{if(select?.matches(':open'))return;}catch{/* Older browsers still own native select behavior. */}
   event.preventDefault();event.stopPropagation();top.dismiss('escape');top.trigger?.focus();
  }
  function blur(){
   clearTimeout(blurTimer);blurTimer=setTimeout(()=>{
    if(doc.activeElement?.tagName!=='IFRAME')return;
    for(const item of [...layers].reverse())if(!item.root.contains(doc.activeElement))item.dismiss('iframe');
   },0);
  }
  doc.addEventListener('pointerdown',outside,true);doc.addEventListener('focusin',outside,true);doc.addEventListener('keydown',escape,true);doc.defaultView?.addEventListener('blur',blur);
  controller={layers,dispose(){clearTimeout(blurTimer);doc.removeEventListener('pointerdown',outside,true);doc.removeEventListener('focusin',outside,true);doc.removeEventListener('keydown',escape,true);doc.defaultView?.removeEventListener('blur',blur);controllers.delete(doc);}};
  controllers.set(doc,controller);
 }
 // Separate dropdowns replace each other. A nested dropdown may keep its parent open.
 const previous=[...controller.layers];controller.layers.push(layer);
 for(const other of previous)if(other.root!==layer.root&&!other.root.contains(layer.root)&&!layer.root.contains(other.root))other.dismiss('another-dropdown');
 let removed=false;
 return()=>{if(removed)return;removed=true;const index=controller!.layers.indexOf(layer);if(index>=0)controller!.layers.splice(index,1);if(!controller!.layers.length)controller!.dispose();};
}

/** Opt in menus, not persistent accordions, with data-dropdown. */
export function watchDropdownDetails(doc:Document):()=>void {
 const registrations=new Map<HTMLDetailsElement,()=>void>();
 function remove(menu:HTMLDetailsElement){registrations.get(menu)?.();registrations.delete(menu);}
 function sync(menu:HTMLDetailsElement){
  if(!menu.open){remove(menu);return;}if(registrations.has(menu))return;
  const stop=registerDropdown(doc,{root:menu,trigger:menu.querySelector('summary'),dismiss(){menu.open=false;remove(menu);}});
  // A register can synchronously close a sibling; keep only this menu's cleanup.
  registrations.set(menu,stop);
 }
 function toggle(event:Event){const menu=event.target as HTMLDetailsElement;if(menu.tagName==='DETAILS'&&menu.hasAttribute('data-dropdown'))sync(menu);}
 function selection(event:Event){
  const target=event.target as Element|null;const action=target?.closest?.('a[href],[data-dropdown-close]');
  const menu=action?.closest<HTMLDetailsElement>('details[data-dropdown]');if(menu){menu.open=false;remove(menu);}
 }
 doc.querySelectorAll<HTMLDetailsElement>('details[data-dropdown][open]').forEach(sync);
 doc.addEventListener('toggle',toggle,true);doc.addEventListener('click',selection);
 // Client navigation may remove an open menu without firing toggle.
 const observer=new MutationObserver(()=>{for(const menu of registrations.keys())if(!menu.isConnected)remove(menu);});
 observer.observe(doc.documentElement,{childList:true,subtree:true});
 return()=>{observer.disconnect();doc.removeEventListener('toggle',toggle,true);doc.removeEventListener('click',selection);for(const stop of registrations.values())stop();registrations.clear();};
}
