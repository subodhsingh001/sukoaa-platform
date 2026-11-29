import test from 'node:test';
import assert from 'node:assert/strict';
import type * as Monaco from 'monaco-editor';
import {editorLanguage,editorIndentation,syncEditorModel} from '../lib/platform/editor-model';

function fixture(){
 const created:{value:string;language:string;disposed:boolean;options:unknown;writes:number}[]=[];
 const api={editor:{createModel(value:string,language:string){
  const state={value,language,disposed:false,options:undefined as unknown,writes:0};created.push(state);
  return {getLanguageId:()=>state.language,getValue:()=>state.value,setValue(value:string){state.value=value;state.writes++;},updateOptions(options:unknown){state.options=options;},dispose(){state.disposed=true;},isDisposed:()=>state.disposed};
 }}} as unknown as Pick<typeof Monaco,'editor'>;
 let attached:Monaco.editor.ITextModel|null=null;
 const editor={setModel(model:Monaco.editor.ITextModel|null){attached=model;}};
 return {api,editor,created,attached:()=>attached};
}
test('switching JavaScript to Python disposes the old validation target, including delayed results',async()=>{
 const f=fixture(),js=syncEditorModel(f.api,f.editor,null,'console.log(1)','javascript');
 let resolve!:()=>void;let staleMarkers=0;
 const pending=new Promise<void>(done=>{resolve=done;}).then(()=>{if(!js.isDisposed())staleMarkers++;});
 const py=syncEditorModel(f.api,f.editor,js,'print([x*x for x in range(1,6)])','python');
 resolve();await pending;
 assert.equal(js.isDisposed(),true);assert.equal(staleMarkers,0);assert.notEqual(py,js);assert.equal(py.getLanguageId(),'python');assert.equal(f.attached(),py);
 const back=syncEditorModel(f.api,f.editor,py,'const value = ;','javascript');
 assert.equal(py.isDisposed(),true);assert.equal(back.getLanguageId(),'javascript');assert.equal(f.created.length,3);
});
test('ordinary typing keeps the model and avoids unnecessary value replacement',()=>{
 const f=fixture(),model=syncEditorModel(f.api,f.editor,null,'print(1)','python');
 assert.equal(syncEditorModel(f.api,f.editor,model,'print(1)','python'),model);assert.equal(f.created[0].writes,0);
 assert.equal(syncEditorModel(f.api,f.editor,model,'print(2)','python'),model);assert.equal(f.created[0].writes,1);assert.equal(model.isDisposed(),false);
 assert.deepEqual(f.created[0].options,editorIndentation('python'));assert.equal(editorIndentation('python').tabSize,4);assert.equal(editorIndentation('javascript').tabSize,2);
 assert.equal(editorLanguage('react'),'typescript');assert.equal(editorLanguage('python'),'python');
});
