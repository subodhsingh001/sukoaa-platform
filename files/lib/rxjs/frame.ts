export function rxFrame(token: string) {
 const safe=JSON.stringify(token).replace(/</g,'\\u003c');
 return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; img-src 'none'; style-src 'none'"></head><body><script>
 const token=${safe};let worker;
 addEventListener('pagehide',()=>worker?.terminate());
 addEventListener('message',event=>{
  if(event.source!==parent||event.data?.token!==token||event.data?.type!=='run')return;
  worker?.terminate();
  const url=URL.createObjectURL(new Blob([event.data.bundle],{type:'text/javascript'}));
  worker=new Worker(url);URL.revokeObjectURL(url);
  worker.onmessage=e=>{parent.postMessage({token,...e.data},'*');if(e.data.type==='done')worker.terminate();};
  worker.onerror=e=>{parent.postMessage({token,type:'error',lane:'Runtime',value:e.message},'*');parent.postMessage({token,type:'done'},'*');worker.terminate();};
  worker.postMessage({source:event.data.source,duration:event.data.duration});
 });parent.postMessage({token,type:'ready'},'*');
 </script></body></html>`;
}
