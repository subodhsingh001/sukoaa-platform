import type * as Monaco from 'monaco-editor';

export function editorLanguage(language:string){return language==='c'?'cpp':language==='react'||language==='nextjs'?'typescript':language;}
export function editorIndentation(language:string){return {tabSize:language==='python'?4:2,indentSize:language==='python'?4:2,insertSpaces:true,detectIndentation:false};}

// Disposing a previous-language model also invalidates in-flight diagnostics.
// Clearing its markers alone is insufficient: the old worker may write later.
export function syncEditorModel(m:Pick<typeof Monaco,'editor'>,editor:Pick<Monaco.editor.IStandaloneCodeEditor,'setModel'>,previous:Monaco.editor.ITextModel|null,value:string,language:string){
 const mode=editorLanguage(language);
 if(!previous||previous.getLanguageId()!==mode){
  const next=m.editor.createModel(value,mode);
  next.updateOptions(editorIndentation(language));
  editor.setModel(next);previous?.dispose();return next;
 }
 previous.updateOptions(editorIndentation(language));
 if(previous.getValue()!==value)previous.setValue(value);
 return previous;
}
