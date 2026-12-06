import * as rxjs from 'rxjs';
import * as operators from 'rxjs/operators';
import * as testing from 'rxjs/testing';
import ts from 'typescript';
export type RxMessage = {type: 'next'|'complete'|'error'|'unsubscribe'|'console'|'done'; lane?: string; value?: string; ms?: number};
export function runRxjs(source: string, send: (event: RxMessage)=>void, duration=4000) {
  if (typeof source!=='string'||source.length>50000) throw new Error('Keep source under 50,000 characters.');
  duration=Math.min(10000,Math.max(1000,duration));
  const started=performance.now(); let count=0, stopped=false;
  const subs: {label:string; sub:rxjs.Subscription}[]=[];
  const text=(value:unknown):string=>{try {return (typeof value==='string'?value:value instanceof Error?value.message:JSON.stringify(value)??String(value)).slice(0,2000);}catch{return '[unserializable value]';}};
  const emit=(event:RxMessage)=>{if(!stopped&&count++<250)send({...event,ms:Math.round(performance.now()-started)});};
  const observe=(stream:rxjs.Observable<unknown>,label='Stream')=>{
    if(!stream||typeof stream.subscribe!=='function')throw new Error('observe expects an Observable.');
    label=String(label).slice(0,60);
    const sub=stream.subscribe({next:value=>emit({type:'next',lane:label,value:text(value)}),error:error=>emit({type:'error',lane:label,value:text(error)}),complete:()=>emit({type:'complete',lane:label})});
    subs.push({label,sub});return sub;
  };
  function stop(){if(stopped)return;for(const {label,sub} of subs)if(!sub.closed){sub.unsubscribe();emit({type:'unsubscribe',lane:label});}stopped=true;send({type:'done',ms:Math.round(performance.now()-started)});}
  const timeout=setTimeout(stop,duration);
  const localConsole=Object.fromEntries(['log','info','warn','error','debug','table'].map(kind=>[kind,(...args:unknown[])=>emit({type:'console',value:kind+': '+args.map(text).join(' ')})]));
  const require=(name:string)=>{if(name==='rxjs')return rxjs;if(name==='rxjs/operators')return operators;if(name==='rxjs/testing')return testing;throw new Error('Only rxjs, rxjs/operators and rxjs/testing imports are available.');};
  try {
    const result=ts.transpileModule(source,{fileName:'rxjs-practice.ts',reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
    const issue=result.diagnostics?.find(d=>d.category===ts.DiagnosticCategory.Error);
    if(issue){const pos=issue.file&&issue.start!==undefined?issue.file.getLineAndCharacterOfPosition(issue.start):undefined;throw new Error((pos?'Line '+(pos.line+1)+': ':'')+ts.flattenDiagnosticMessageText(issue.messageText,' '));}
    const module={exports:{}};
    new Function('require','exports','module','observe','console',result.outputText+'\n//# sourceURL=rxjs-practice.js')(require,module.exports,module,observe,localConsole);
  }catch(error){emit({type:'error',lane:'Program',value:text(error)});clearTimeout(timeout);stop();}
  return ()=>{clearTimeout(timeout);stop();};
}
