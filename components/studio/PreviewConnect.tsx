'use client';
import {useEffect,useRef,useState} from 'react';
export function PreviewConnect(){
 const started=useRef(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(started.current)return;started.current=true;
  // This bridge needs its preview opener. Do not boot a second runtime here.
  if(!window.opener){setError('Open the preview from your running Sukoaa project, then choose Connect to project. Keep the editor tab open.');return;}
  import('@webcontainer/api/connect').then(({setupConnect})=>setupConnect()).catch(()=>setError('The preview could not connect. Keep the editor open, return to the preview tab and try Connect to project again.'));
 },[]);
 return <><p role="status">{error||'Keep your Sukoaa editor open. This tab will close when the connection is ready.'}</p><p>If it stays here, return to the runtime preview and retry the connection.</p><a href="/studio">Open Project Studio</a></>;
}
