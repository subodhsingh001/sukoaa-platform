import test from 'node:test';import assert from 'node:assert/strict';import {Worker} from 'node:worker_threads';import {readFile} from 'node:fs/promises';import {fastapiProject} from '../lib/learning/fastapi-project.mjs';const root=new URL('../public/runtime/',import.meta.url);
async function execute(technology,runs){const runner=await readFile(new URL('backend/'+(technology==='fastapi'?'fastapi':'php')+'-worker.js',root),'utf8'),assets={};if(technology==='fastapi'){for(const n of ['pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])assets[n]=await readFile(new URL('python/'+n,root));for(const p of JSON.parse(await readFile(new URL('backend/fastapi/manifest.json',root),'utf8')))assets[p.filename]=await readFile(new URL('backend/fastapi/'+p.filename,root));}else{assets['php.wasm']=await readFile(new URL('backend/php/php.wasm',root));if(technology==='laravel')assets['laravel.zip']=await readFile(new URL('backend/laravel.zip',root));}
const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');globalThis.process=undefined;Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Sukoaa runtime test'},configurable:true});globalThis.WorkerGlobalScope=class{static [Symbol.hasInstance](v){return v===globalThis}};globalThis.self=globalThis;globalThis.location={href:'blob:null/test',origin:'null',toString(){return this.href}};globalThis.importScripts=()=>{throw Error('Unexpected import')};globalThis.postMessage=d=>parentPort.postMessage(d);globalThis.addEventListener=()=>{};globalThis.removeEventListener=()=>{};globalThis.fetch=()=>{throw Error('Unexpected network')};(0,eval)(workerData.runner);parentPort.on('message',data=>globalThis.onmessage({data}));globalThis.onmessage({data:{type:'init',assets:workerData.assets}});`,{eval:true,workerData:{runner,assets}});
return new Promise((resolve,reject)=>{let index=0,ready=false;const results=[],timer=setTimeout(()=>{worker.terminate();reject(Error(technology+' timed out'));},40000);const send=()=>worker.postMessage({type:'run',method:'GET',path:'/',body:'',...runs[index]});worker.on('error',e=>{clearTimeout(timer);worker.terminate();reject(e);});worker.on('message',async d=>{if(d.type==='ready'){ready=true;send();}else if(d.type==='result'||d.type==='error'){if(!ready){clearTimeout(timer);worker.terminate();reject(Error(JSON.stringify(d)));return;}results.push(d);if(++index<runs.length)send();else{clearTimeout(timer);await worker.terminate();resolve(results);}}});});}
test('real PHP WASM executes code, request JSON and syntax errors',async()=>{const r=await execute('php',[{source:'<?php echo json_encode(["answer"=>6*7]);'},{source:'<?php echo json_encode(json_decode(file_get_contents("php://input"),true));',method:'POST',body:'{"name":"Subo"}'},{source:'<?php\ninvalid syntax here;'}]);assert.equal(JSON.parse(r[0].body).answer,42);assert.equal(JSON.parse(r[1].body).name,'Subo');assert.equal(r[2].type,'error');assert.match(r[2].message,/line 2/);});
test('real FastAPI WASM executes sync/async routes, validation and source errors',async()=>{const source=`from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\nimport asyncio\napp=FastAPI()\nclass Item(BaseModel):\n    price:float=Field(gt=0)\n@app.get('/items/{id}')\ndef item(id:int):\n    return {'id':id,'result':42}\n@app.post('/items',status_code=201)\nasync def create(item:Item):\n    await asyncio.sleep(0.01)\n    return item.model_dump()\n`;const r=await execute('fastapi',[{source,path:'/items/3'},{source,path:'/items',method:'POST',body:'{"price":12}'},{source,path:'/items',method:'POST',body:'{"price":-1}'},{source:'raise ValueError("user error")'}]);assert.equal(r[0].status,200,JSON.stringify(r));assert.deepEqual(JSON.parse(r[0].body),{id:3,result:42});assert.equal(r[1].status,201);assert.equal(r[2].status,422);assert.equal(r[3].type,'error');assert.match(r[3].message,/main.py/);});
test('real Laravel executes edited routes, POST validation and syntax errors',async()=>{const source=`<?php\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Route;\nRoute::get('/hello',fn()=>['message'=>'Laravel is running']);\nRoute::post('/items',function(Request $request){return response()->json($request->validate(['price'=>['required','numeric','gt:0']]),201);});`;const r=await execute('laravel',[{source,path:'/api/hello'},{source,path:'/api/items',method:'POST',body:'{"price":12}'},{source,path:'/api/items',method:'POST',body:'{"price":-1}'},{source:'<?php invalid syntax here;',path:'/api/hello'}]);assert.equal(r[0].status,200,JSON.stringify(r));assert.equal(JSON.parse(r[0].body).message,'Laravel is running');assert.equal(r[1].status,201);assert.equal(r[2].status,422);assert.ok(r[3].type==='error'||r[3].status===500);});

test('PHP project files execute real includes and retain source line errors',async()=>{const r=await execute('php',[{entry:'main.php',files:{'main.php':"<?php include __DIR__.'/greeting.php'; echo 'World!';",'greeting.php':"<?php echo 'Hello, ';"}},{entry:'main.php',files:{'main.php':"<?php include __DIR__.'/greeting.php';",'greeting.php':"<?php\ninvalid syntax;"}}]);assert.equal(r[0].body,'Hello, World!');assert.equal(r[1].type,'error');assert.match(r[1].message,/greeting.php.*line 2/);});
test('Laravel project supports HTML web routes and linked JSON API requests',async()=>{const files={'routes/web.php':`<?php use Illuminate\\Support\\Facades\\Route; Route::get('/', fn()=>'<h1>Hello Laravel</h1><a href="/api/hello">API</a>');`,'routes/api.php':`<?php use Illuminate\\Support\\Facades\\Route; Route::get('/hello',fn()=>['message'=>'Hello from API']);`};const r=await execute('laravel',[{files,entry:'routes/web.php',path:'/'},{files,entry:'routes/web.php',path:'/api/hello'}]);assert.equal(r[0].status,200,JSON.stringify(r[0]));assert.match(r[0].body,/<h1>Hello Laravel<\/h1>/);assert.equal(JSON.parse(r[1].body).message,'Hello from API');});

test('FastAPI project validates nested paths, entry files and removal signatures',()=>{
 const a=fastapiProject({entry:'app/main.py',files:{'app/main.py':'app = None','app/__init__.py':''}});
 const b=fastapiProject({entry:'app/main.py',files:{'app/__init__.py':'','app/main.py':'app = None'}});
 assert.equal(a.signature,b.signature);
 assert.notEqual(a.signature,fastapiProject({entry:'app/main.py',files:{'app/main.py':'app = None'}}).signature);
 for(const path of ['../main.py','/main.py','app/../main.py','app\\main.py','.env','app/.secret.py'])assert.throws(()=>fastapiProject({entry:'main.py',files:{'main.py':'', [path]:''}}));
 assert.throws(()=>fastapiProject({entry:'missing.py',files:{'main.py':''}}));
 assert.throws(()=>fastapiProject({files:{'main.py':'x'.repeat(100001)}}));
});
test('real FastAPI router project generates OpenAPI and retains CRUD state across requests',async()=>{
 const starter=JSON.parse(await readFile(new URL('../lib/learning/starters.json',import.meta.url),'utf8')).fastapi;
 const files=Object.fromEntries(Object.entries(starter).filter(([path])=>path.endsWith('.py')&&!path.startsWith('test_'))),project={files,entry:'main.py'};
 const result=await execute('fastapi',[
  {...project,action:'schema'},
  {...project,path:'/products',method:'POST',body:'{"title":"Pen","price":3,"stock":10}'},
  {...project,path:'/products/4'},
  {...project,path:'/products/4',method:'PATCH',body:'{"price":4}'},
  {...project,path:'/products/4',method:'DELETE'},
  {...project,path:'/products/4'},
  {...project,path:'/products',method:'POST',body:'{"title":"Pen","price":-1}'},
  {...project,path:'/products?limit=500'},
  {...project,path:'/openapi.json'},
 ]);
 assert.equal(result[0].status,200,JSON.stringify(result[0]));const spec=JSON.parse(result[0].body);assert.equal(spec.info.title,'Sukoaa Products API');assert.ok(spec.paths['/health']);assert.ok(spec.paths['/products'].post);assert.ok(spec.paths['/products/{product_id}'].patch);assert.ok(spec.components.schemas.ProductInput);
 assert.equal(result[1].status,201,JSON.stringify(result));assert.equal(JSON.parse(result[1].body).id,4);assert.equal(JSON.parse(result[2].body).title,'Pen');assert.equal(JSON.parse(result[3].body).price,4);assert.equal(result[4].status,204);assert.equal(result[4].body,'');assert.equal(result[5].status,404);assert.equal(result[6].status,422);assert.equal(result[7].status,422);assert.equal(result[8].status,200);
});
test('real FastAPI reloads edited modules, removes deleted files and reports router line errors',async()=>{
 const files={'main.py':'from fastapi import FastAPI\nfrom app.routes import router\napp = FastAPI()\napp.include_router(router)\n','app/__init__.py':'','app/routes.py':'from fastapi import APIRouter\nrouter = APIRouter()\n@router.get("/value")\ndef value():\n    return {"value": 1}\n'};
 const edited={...files,'app/routes.py':files['app/routes.py'].replace('"value": 1','"value": 2')};
 const removed={...edited};delete removed['app/routes.py'];
 const invalid={...files,'app/routes.py':'from fastapi import APIRouter\ninvalid syntax here\n'};
 const result=await execute('fastapi',[{files,entry:'main.py',path:'/value'},{files:edited,entry:'main.py',path:'/value'},{files:removed,entry:'main.py',path:'/value'},{files:invalid,entry:'main.py',path:'/value'}]);
 assert.equal(JSON.parse(result[0].body).value,1);assert.equal(JSON.parse(result[1].body).value,2);assert.equal(result[2].type,'error');assert.match(result[2].message,/No module named|cannot import/);assert.equal(result[3].type,'error');assert.match(result[3].message,/routes.py.*line 2|routes.py", line 2/);
});
test('real FastAPI starts lifespan once per project and imports a nested entry with local data files',async()=>{
 const source='from fastapi import FastAPI\nfrom contextlib import asynccontextmanager\nimport json\nstate = {"starts": 0}\n@asynccontextmanager\nasync def lifespan(app):\n    state["starts"] += 1\n    yield\napp = FastAPI(lifespan=lifespan)\n@app.get("/state")\ndef value():\n    return {**state, "data": json.load(open("data.json"))}\n';
 const project={entry:'src/main.py',files:{'src/__init__.py':'','src/main.py':source,'data.json':'{"ready":true}'}};
 const result=await execute('fastapi',[{...project,path:'/state'},{...project,path:'/state'},{...project,action:'schema'}]);
 for(const r of result.slice(0,2)){assert.equal(r.status,200,JSON.stringify(r));assert.deepEqual(JSON.parse(r.body),{starts:1,data:{ready:true}});}assert.ok(JSON.parse(result[2].body).paths['/state']);
});

const pythonCourse=JSON.parse(await readFile(new URL('../lib/python-course/lessons.json',import.meta.url),'utf8'));
const fastapiLesson=pythonCourse.find(x=>x.id==='track-fastapi');
for(const [index,example] of [...fastapiLesson.examples,fastapiLesson.challenge.solution].entries()){
 test(`Python backend course project ${index+1}: real ASGI requests and generated schema`,async()=>{
  const files=Object.fromEntries(example.files.map(f=>[f.name,f.code]));const project={files,entry:'main.py'};
  const requests=[{...project,path:'/users',method:'POST',body:'{"name":"Subo"}'},{...project,path:'/users'},{...project,path:'/users',method:'POST',body:'{"name":""}'},{...project,action:'schema'}];
  if(index===2)requests.push({...project,path:'/users/1'},{...project,path:'/users/99'});
  const results=await execute('fastapi',requests);
  assert.equal(results[0].status,201,JSON.stringify(results));assert.deepEqual(JSON.parse(results[0].body),{id:1,name:'Subo'});
  assert.deepEqual(JSON.parse(results[1].body),[{id:1,name:'Subo'}]);assert.equal(results[2].status,422);
  const schema=JSON.parse(results[3].body);assert.ok(schema.paths['/users'].get);assert.ok(schema.paths['/users'].post);assert.ok(schema.components.schemas.UserInput);
  if(index===2){assert.equal(results[4].status,200);assert.equal(results[5].status,404);}
 });
}
