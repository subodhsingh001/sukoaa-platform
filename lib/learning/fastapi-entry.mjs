import {loadPyodide} from 'pyodide';
import createPyodideModule from 'pyodide/pyodide.asm.mjs';
import {fastapiAdapter} from './fastapi-adapter.mjs';
import {fastapiProject} from './fastapi-project.mjs';
let py,signature='';let queue=Promise.resolve();
function removeTree(path){for(const item of py.FS.readdir(path)){if(item==='.'||item==='..')continue;const file=path+'/'+item;if(py.FS.isDir(py.FS.stat(file).mode))removeTree(file);else py.FS.unlink(file);}py.FS.rmdir(path);}
async function handle(data){
 try{
  if(data.type==='init'){
   const files=data.assets;
   self.fetch=async input=>{const name=String(typeof input==='string'?input:input.url||String(input)).split('/').pop();if(!files[name])throw Error('Network access is blocked: '+name);return new Response(files[name],{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});};
   postMessage({type:'phase',message:'Starting Python and loading FastAPI…'});
   py=await loadPyodide({indexURL:'https://runtime.invalid/',createPyodideModule,lockFileContents:JSON.parse(new TextDecoder().decode(files['pyodide-lock.json'])),stdout:line=>postMessage({type:'log',line}),stderr:line=>postMessage({type:'log',line})});
   await py.loadPackage(['pydantic-core','markupsafe']);const purelib=py.runPython("import sysconfig; sysconfig.get_paths()['purelib']");
   for(const [name,bytes]of Object.entries(files))if(name.endsWith('.whl'))py.unpackArchive(new Uint8Array(bytes),'zip',{extractDir:purelib});
   py.runPython(fastapiAdapter);postMessage({type:'ready'});return;
  }
  if(!py)throw Error('Runtime is not ready.');
  const project=fastapiProject(data);
  if(signature!==project.signature){
   signature='';await py.runPythonAsync('await _sukoaa_unload()');
   if(py.FS.analyzePath('/app').exists)removeTree('/app');py.FS.mkdir('/app');
   for(const [path,text]of project.entries){const target='/app/'+path,slash=target.lastIndexOf('/');py.FS.mkdirTree(target.slice(0,slash));py.FS.writeFile(target,text);}
   py.globals.set('_entry',project.entry);await py.runPythonAsync('await _sukoaa_load(_entry)');signature=project.signature;
  }
  for(const key of ['method','path','body'])py.globals.set('_'+key,data[key]||({method:'GET',path:'/',body:''})[key]);
  py.globals.set('_headers_json',JSON.stringify(data.headers||{}));
  const text=data.action==='schema'?py.runPython('_sukoaa_schema()'):await py.runPythonAsync('await _sukoaa_request(_method, _path, _body, _headers_json)');
  postMessage({type:'result',requestId:data.requestId,...JSON.parse(text)});
 }catch(e){postMessage({type:'error',requestId:data.requestId,message:String(e.message||e).slice(-15000)});}
}
self.onmessage=({data})=>{queue=queue.then(()=>handle(data));};
