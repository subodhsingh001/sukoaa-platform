export type SwaggerRequest={method:string;path:string;body:string;headers:Record<string,string>};
export function swaggerRequest(value:unknown):SwaggerRequest|null{
 if(!value||typeof value!=='object')return null;const v=value as SwaggerRequest;
 if(!['GET','POST','PUT','PATCH','DELETE','HEAD','OPTIONS'].includes(v.method)||typeof v.path!=='string'||!v.path.startsWith('/')||v.path.startsWith('//')||/[\\\r\n#]/.test(v.path)||v.path.length>1000||typeof v.body!=='string'||v.body.length>10000)return null;
 if(!v.headers||typeof v.headers!=='object'||Array.isArray(v.headers))return null;
 const headers:Record<string,string>={};let bytes=0;
 for(const [name,value]of Object.entries(v.headers)){
  if(!/^[a-zA-Z0-9-]{1,80}$/.test(name)||typeof value!=='string'||/[\r\n]/.test(value))return null;
  bytes+=name.length+value.length;if(bytes>10000)return null;
  if(!['host','cookie','origin','referer','content-length','connection'].includes(name.toLowerCase()))headers[name.toLowerCase()]=value;
 }
 return {method:v.method,path:v.path,body:v.body,headers};
}

export function swaggerBootstrap(spec:Record<string,unknown>,channel:string){
 const json=(v:unknown)=>JSON.stringify(v).replace(/</g,'\\u003c');
 return `const channel=${json(channel)},spec=${json(spec)},pending=new Map();let sequence=0;
window.fetch=async function(input,init={}){
 const url=new URL(typeof input==='string'?input:input.url,'https://sukoaa-fastapi.invalid');
 if(url.origin!=='https://sukoaa-fastapi.invalid'||url.username||url.password)throw Error('Only local playground requests are allowed.');
 const method=String(init.method||input.method||'GET').toUpperCase();
 let body=init.body;if(body===undefined&&typeof input!=='string'&&input.text)body=await input.text();body=body||'';
 if(typeof body!=='string'||body.length>10000)throw Error('Use a JSON/text body under 10,000 characters.');
 const headers=Object.fromEntries(new Headers(init.headers||input.headers||{}));
 return new Promise((resolve,reject)=>{
  const id='swagger-'+(++sequence),signal=init.signal;let timer;
  const fail=()=>{clearTimeout(timer);pending.delete(id);reject(Error('Request cancelled.'));};
  if(signal?.aborted){fail();return;}signal?.addEventListener('abort',fail,{once:true});
  timer=setTimeout(()=>{pending.delete(id);signal?.removeEventListener('abort',fail);reject(Error('Local request timed out.'));},12000);
  pending.set(id,{resolve:result=>{clearTimeout(timer);signal?.removeEventListener('abort',fail);resolve(result);},reject:error=>{clearTimeout(timer);signal?.removeEventListener('abort',fail);reject(error);}});
  parent.postMessage({type:'swagger-request',channel,id,request:{method,path:url.pathname+url.search,body,headers}},'*');
 });
};
addEventListener('message',event=>{
 if(event.source!==parent||event.data?.channel!==channel||event.data.type!=='swagger-response')return;
 const {id,response,error}=event.data,request=pending.get(id);if(!request)return;pending.delete(id);
 if(error){request.reject(Error(error));return;}
 try{const result=new Response([204,205,304].includes(response.status)?null:response.body,{status:response.status,headers:response.headers});Object.defineProperty(result,'url',{value:'https://sukoaa-fastapi.invalid'+(response.path||'/')});request.resolve(result);}catch(error){request.reject(error);}
});
document.addEventListener('click',event=>{const link=event.target.closest?.('a');if(link&&link.getAttribute('href')&&!link.getAttribute('href').startsWith('#'))event.preventDefault();},true);
spec.servers=[{url:'https://sukoaa-fastapi.invalid',description:'Local browser ASGI app'}];
for(const path of Object.values(spec.paths||{})){if(!path||typeof path!=='object')continue;delete path.servers;for(const op of Object.values(path))if(op&&typeof op==='object')delete op.servers;}
window.ui=SwaggerUIBundle({dom_id:'#swagger-ui',spec,validatorUrl:null,withCredentials:false,persistAuthorization:false,deepLinking:false,displayRequestDuration:true,filter:true,requestInterceptor:request=>{request.userFetch=window.fetch;return request;}});`;
}
export function swaggerFrame(spec:Record<string,unknown>,channel:string,javascript:string,css:string){
 const nonce=crypto.randomUUID().replaceAll('-','');
 return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'nonce-'+nonce+'\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><style>'+css+'</style><style>body{margin:0;background:#fff}.swagger-ui .info{margin:20px 0}.swagger-ui .wrapper{padding:0 14px}</style></head><body><div id="swagger-ui"></div><script nonce="'+nonce+'">'+javascript.replace(/<\/script/gi,'<\\/script')+'</script><script nonce="'+nonce+'">'+swaggerBootstrap(spec,channel)+'</script></body></html>';
}
