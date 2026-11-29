import test from 'node:test';
import assert from 'node:assert/strict';
import {registerDropdown,type DismissReason} from '../lib/ui/dropdown-dismiss';

class NodeStub {
 parent:NodeStub|null=null;focused=0;tagName='DIV';
 constructor(parent?:NodeStub){this.parent=parent||null;}
 contains(node:unknown):boolean{let current=node as NodeStub|null;while(current){if(current===this)return true;current=current.parent;}return false;}
 focus(){this.focused++;}
}
class DocumentStub extends EventTarget {
 defaultView=new EventTarget();activeElement:NodeStub|null=null;
 added:{type:string;capture:boolean}[]=[];
 override addEventListener(type:string,callback:EventListenerOrEventListenerObject|null,options?:boolean|AddEventListenerOptions){this.added.push({type,capture:options===true||!!(options&&typeof options==='object'&&options.capture)});super.addEventListener(type,callback,options);}
}
function event(doc:DocumentStub,type:string,path:NodeStub[],key?:string){const e=new Event(type,{cancelable:true});Object.defineProperty(e,'composedPath',{value:()=>path});if(key)Object.defineProperty(e,'key',{value:key});doc.dispatchEvent(e);return e;}
function layer(doc:DocumentStub,root=new NodeStub(),trigger=new NodeStub(root)){
 const reasons:DismissReason[]=[];let cleanup=()=>{};
 cleanup=registerDropdown(doc as unknown as Document,{root:root as unknown as HTMLElement,trigger:trigger as unknown as HTMLElement,dismiss:reason=>{reasons.push(reason);cleanup();}});
 return {root,trigger,reasons,cleanup};
}
test('dropdown captures outside pointer/focus events but keeps internal controls open',()=>{
 const doc=new DocumentStub(),menu=layer(doc);const input=new NodeStub(menu.root);
 event(doc,'pointerdown',[input,menu.root]);event(doc,'focusin',[input,menu.root]);assert.deepEqual(menu.reasons,[]);
 assert.ok(doc.added.filter(x=>['pointerdown','focusin','keydown'].includes(x.type)).every(x=>x.capture));
 event(doc,'pointerdown',[new NodeStub()]);assert.deepEqual(menu.reasons,['outside']);
});
test('tabbing outside dismisses without moving keyboard focus back to the trigger',()=>{
 const doc=new DocumentStub(),menu=layer(doc);event(doc,'focusin',[new NodeStub()]);assert.deepEqual(menu.reasons,['focus-out']);assert.equal(menu.trigger.focused,0);
});
test('Escape dismisses the current dropdown and restores its trigger focus',()=>{
 const doc=new DocumentStub(),menu=layer(doc);const e=event(doc,'keydown',[menu.root],'Escape');assert.ok(e.defaultPrevented);assert.deepEqual(menu.reasons,['escape']);assert.equal(menu.trigger.focused,1);
});
test('opening another dropdown retains listeners after synchronous sibling cleanup',()=>{
 const doc=new DocumentStub(),first=layer(doc),second=layer(doc);
 assert.deepEqual(first.reasons,['another-dropdown']);event(doc,'pointerdown',[new NodeStub()]);assert.deepEqual(second.reasons,['outside']);
});
test('nested dropdown Escape closes only the top layer, then the parent on the next press',()=>{
 const doc=new DocumentStub(),parent=layer(doc),child=layer(doc,new NodeStub(parent.root));assert.deepEqual(parent.reasons,[]);
 event(doc,'keydown',[child.root,parent.root],'Escape');assert.deepEqual(child.reasons,['escape']);assert.deepEqual(parent.reasons,[]);
 event(doc,'keydown',[parent.root],'Escape');assert.deepEqual(parent.reasons,['escape']);
});
test('focus entering a preview iframe dismisses even without a parent pointer event',async()=>{
 const doc=new DocumentStub(),menu=layer(doc);doc.activeElement=new NodeStub();doc.activeElement.tagName='IFRAME';doc.defaultView.dispatchEvent(new Event('blur'));await new Promise(resolve=>setTimeout(resolve,10));assert.deepEqual(menu.reasons,['iframe']);
});
test('native select/window blur does not dismiss a menu while choosing a value',async()=>{
 const doc=new DocumentStub(),menu=layer(doc);doc.activeElement=new NodeStub(menu.root);doc.activeElement.tagName='SELECT';doc.defaultView.dispatchEvent(new Event('blur'));await new Promise(resolve=>setTimeout(resolve,10));assert.deepEqual(menu.reasons,[]);menu.cleanup();
});
test('unmount cleanup is idempotent and a later dropdown still receives events',()=>{
 const doc=new DocumentStub(),menu=layer(doc);menu.cleanup();menu.cleanup();event(doc,'pointerdown',[new NodeStub()]);assert.deepEqual(menu.reasons,[]);const next=layer(doc);event(doc,'pointerdown',[new NodeStub()]);assert.deepEqual(next.reasons,['outside']);
});

import {dropdownPosition} from '../lib/ui/dropdown-position';
test('dropdown placement fits a long lab menu below its actual toolbar',()=>{
 const p=dropdownPosition({left:1000,right:1100,top:140,bottom:184},1000,{width:1280,height:820});assert.equal(p.top,192);assert.equal(p.maxHeight,616);assert.ok(p.top+p.maxHeight<=808);assert.equal(p.left,740);
});
test('dropdown placement opens upward near the viewport bottom',()=>{
 const p=dropdownPosition({left:600,right:680,top:700,bottom:744},1000,{width:1280,height:820});assert.equal(p.maxHeight,640);assert.equal(p.top,52);assert.ok(p.top+p.maxHeight<700);
});
test('dropdown placement respects phone gutters and the visual keyboard viewport',()=>{
 const p=dropdownPosition({left:180,right:260,top:160,bottom:204},900,{width:320,height:420});assert.equal(p.left,12);assert.equal(p.width,296);assert.equal(p.maxHeight,196);assert.ok(p.top+p.maxHeight<=408);
 const keyboard=dropdownPosition({left:180,right:260,top:300,bottom:344},900,{width:375,height:360});assert.ok(keyboard.top>=12);assert.ok(keyboard.top+keyboard.maxHeight<=348);
});
test('short dropdown placement grows naturally and supports a shifted visual viewport',()=>{
 const p=dropdownPosition({left:200,right:280,top:600,bottom:644},80,{width:375,height:300,top:420});assert.equal(p.top+80,592);assert.equal(p.maxHeight,160);assert.equal(p.top,512);
});
