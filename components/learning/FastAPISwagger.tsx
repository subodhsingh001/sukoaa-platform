'use client';
import {useEffect,useRef,useState} from 'react';
import {swaggerFrame,swaggerRequest,type SwaggerRequest} from '@/lib/learning/swagger-frame';
type Result={status:number;headers:string[][];body:string};
type Props={spec:Record<string,unknown>;onRequest:(request:SwaggerRequest)=>Promise<Result>};
let assets:Promise<[string,string]>|undefined;
function loadAssets(){return assets??=Promise.all(['/runtime/backend/swagger/swagger-ui-bundle.js','/runtime/backend/swagger/swagger-ui.css'].map(async url=>{const response=await fetch(url,{credentials:'omit'});if(!response.ok)throw Error('Swagger assets could not load. Run npm run prepare:runtimes and reload.');return response.text();})).then(values=>values as [string,string]).catch(error=>{assets=undefined;throw error;});}
export function FastAPISwagger({spec,onRequest}:Props){
 const frame=useRef<HTMLIFrameElement>(null),latest=useRef(onRequest);latest.current=onRequest;
 const [doc,setDoc]=useState(''),[error,setError]=useState('');
 useEffect(()=>{
  let active=true;const channel=crypto.randomUUID();
  const listener=async(event:MessageEvent)=>{
   if(event.source!==frame.current?.contentWindow||event.data?.type!=='swagger-request'||event.data.channel!==channel||typeof event.data.id!=='string'||event.data.id.length>80)return;
   const target=frame.current.contentWindow,id=event.data.id;const request=swaggerRequest(event.data.request);
   const reply=(data:object)=>{if(active)target?.postMessage({type:'swagger-response',channel,id,...data},'*');};
   if(!request){reply({error:'Use a local path, valid method and a JSON/text body under 10,000 characters.'});return;}
   try{reply({response:{...await latest.current(request),path:request.path}});}catch(error){reply({error:error instanceof Error?error.message:'Local request failed.'});}
  };
  window.addEventListener('message',listener);setError('');
  void loadAssets().then(([js,css])=>{if(active)setDoc(swaggerFrame(spec,channel,js,css));}).catch(error=>{if(active)setError(error.message);});
  return()=>{active=false;window.removeEventListener('message',listener);};
 },[spec]);
 return error?<p role="alert" className="lab-errors">{error}</p>:doc?<iframe ref={frame} className="fastapi-docs-frame" sandbox="allow-scripts" title="FastAPI Swagger UI — local requests" srcDoc={doc}/>:<p role="status">Opening Swagger UI…</p>;
}
