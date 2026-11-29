import {encodeShare} from '../share-link';
import type {PythonExample} from './types';
export async function pythonExampleLink(example:PythonExample):Promise<string|undefined>{
 if(example.mode==='local')return undefined;
 if(example.mode==='fastapi'){
  const token=await encodeShare({t:'fastapi',f:Object.fromEntries(example.files.map(f=>[f.name,f.code])),e:'main.py'});
  return '/labs/fastapi#s='+token;
 }
 const token=await encodeShare({l:'python',c:example.files[0].code,i:example.stdin||'',n:example.title.slice(0,80)});
 return '/workspace?language=python#s='+token;
}
