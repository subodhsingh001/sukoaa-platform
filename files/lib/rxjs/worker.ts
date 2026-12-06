import {runRxjs} from './runner';
// Runs inside an opaque-origin sandbox with a network-denying CSP.
for(const name of ['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts']) {
  Object.defineProperty(self,name,{value:()=>{throw new Error('Network access is disabled. Use timer-based examples.');},writable:false,configurable:false});
}
self.onmessage=event=>{
 try{runRxjs(event.data.source,record=>self.postMessage(record),event.data.duration);}
 catch(error){self.postMessage({type:'error',lane:'Program',value:String(error)});self.postMessage({type:'done'});}
};
