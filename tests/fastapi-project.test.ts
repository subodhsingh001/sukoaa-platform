import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {swaggerRequest,swaggerBootstrap,swaggerFrame} from '../lib/learning/swagger-frame';
import {backendProject} from '../lib/learning/backend-projects';
import {LabProjectFiles} from '../components/learning/LabProjectFiles';

function bridge(){
 const sent:{id:string;request:Record<string,unknown>}[]=[],listeners=new Map<string,(event:unknown)=>void>(),parent={postMessage(data:{id:string;request:Record<string,unknown>}){sent.push(data);}};
 let config:Record<string,unknown>={};const win={} as {fetch:(url:string,init?:RequestInit)=>Promise<Response>};
 const context=vm.createContext({window:win,parent,URL,Headers,Response,Map,Error,setTimeout,clearTimeout,document:{addEventListener(){}},addEventListener:(name:string,listener:(event:unknown)=>void)=>listeners.set(name,listener),SwaggerUIBundle:(value:Record<string,unknown>)=>{config=value;return {};}});
 vm.runInContext(swaggerBootstrap({openapi:'3.1.0',info:{title:'Project',version:'1'},servers:[{url:'https://external.test'}],paths:{'/products':{servers:[{url:'https://external.test'}],get:{servers:[{url:'https://external.test'}]}}}},'test-channel'),context);
 return {sent,win,config,reply(response:unknown,source:unknown=parent){listeners.get('message')?.({source,data:{type:'swagger-response',channel:'test-channel',id:sent.at(-1)?.id,response}});}};
}
test('Swagger bridge forwards JSON, query parameters and headers and returns real HTTP errors',async()=>{
 const b=bridge(),pending=b.win.fetch('https://sukoaa-fastapi.invalid/products?limit=2',{method:'POST',body:'{"title":"Pen"}',headers:{'content-type':'application/json','x-test':'local'}});
 assert.equal(b.sent.length,1);assert.equal(b.sent[0].request.path,'/products?limit=2');assert.equal(b.sent[0].request.method,'POST');assert.equal(b.sent[0].request.body,'{"title":"Pen"}');
 b.reply({status:422,headers:[['content-type','application/json']],body:'{"detail":"invalid"}',path:'/products?limit=2'},{});
 b.reply({status:422,headers:[['content-type','application/json']],body:'{"detail":"invalid"}',path:'/products?limit=2'});
 const result=await pending;assert.equal(result.status,422);assert.equal(result.ok,false);assert.equal((await result.json()).detail,'invalid');assert.equal(result.headers.get('content-type'),'application/json');
});
test('Swagger bridge handles an empty DELETE response and blocks remote requests',async()=>{
 const b=bridge(),pending=b.win.fetch('https://sukoaa-fastapi.invalid/products/4',{method:'DELETE'});
 b.reply({status:204,headers:[],body:'',path:'/products/4'});assert.equal((await pending).status,204);
 for(const url of ['https://example.com/products','https://sukoaa-fastapi.invalid.evil.test/products','https://user:secret@sukoaa-fastapi.invalid/products'])await assert.rejects(()=>b.win.fetch(url),/Only local/);
 await assert.rejects(()=>b.win.fetch('/products',{method:'POST',body:'x'.repeat(10001)}),/under 10,000/);
 assert.equal(b.sent.length,1);assert.equal(b.config.validatorUrl,null);assert.equal(b.config.persistAuthorization,false);assert.equal(b.config.withCredentials,false);
 const spec=b.config.spec as {servers:{url:string}[];paths:Record<string,{servers?:unknown;get:{servers?:unknown}}>};assert.equal(spec.servers[0].url,'https://sukoaa-fastapi.invalid');assert.equal(spec.paths['/products'].servers,undefined);assert.equal(spec.paths['/products'].get.servers,undefined);
});
test('parent validates Swagger paths and body size and excludes browser-managed headers',()=>{
 const request={method:'GET',path:'/products?limit=2',body:'',headers:{Host:'evil',Cookie:'private',Origin:'evil',Authorization:'Bearer local-test'}};
 assert.deepEqual(swaggerRequest(request),{...request,headers:{authorization:'Bearer local-test'}});
 for(const patch of [{path:'//example.com'},{path:'/foo\\bar'},{path:'/foo\nbar'},{path:'https://example.com'},{method:'CONNECT'},{body:'x'.repeat(10001)},{headers:{'x-test':'bad\r\nHeader: yes'}}])assert.equal(swaggerRequest({...request,...patch}),null);
});
test('Swagger frame contains no external scripts or connection permission and escapes spec markup',()=>{
 const frame=swaggerFrame({openapi:'3.1.0',info:{title:'</script><script>bad()</script>'}},'channel','window.test="</script>";','body{color:black}');
 assert.equal((frame.match(/<\/script>/g)||[]).length,2);assert.ok(frame.includes("connect-src 'none'"));assert.ok(frame.includes("form-action 'none'"));assert.ok(!/<script[^>]+src=/.test(frame));assert.ok(!frame.includes('<script>bad()'));
});
test('FastAPI starter and project file menu expose separate importable routers and schemas',()=>{
 const project=backendProject('fastapi');assert.equal(project.entry,'main.py');assert.ok(project.files['main.py'].includes('include_router'));assert.ok(project.files['app/routers/products.py'].includes('APIRouter'));assert.ok(project.files['app/schemas.py']);assert.ok(project.files['app/store.py']);
 const html=renderToStaticMarkup(createElement(LabProjectFiles,{paths:Object.keys(project.files),active:'main.py',onSelect:()=>{}}));assert.ok(html.includes('routers'));assert.ok(html.includes('products.py'));assert.ok(html.includes('aria-current="true"'));assert.ok(html.includes('title="app/routers/products.py"'));
});
