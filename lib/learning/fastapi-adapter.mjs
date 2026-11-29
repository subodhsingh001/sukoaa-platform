export const fastapiAdapter=String.raw`
import json as _json
import sys as _sys, importlib as _importlib, os as _os
from urllib.parse import urlsplit as _urlsplit, unquote as _unquote
async def _direct(func,*args,**kwargs):
    return func(*args,**kwargs)
import starlette.concurrency as _sc, starlette.routing as _sr, starlette.background as _sb
import fastapi.routing as _fr, fastapi.dependencies.utils as _fu
for _module in (_sc,_sr,_sb,_fr,_fu):
    if hasattr(_module,'run_in_threadpool'):
        _module.run_in_threadpool=_direct
_sukoaa_app = None
_sukoaa_lifespan = None
_sys.dont_write_bytecode = True
async def _sukoaa_unload():
    global _sukoaa_app, _sukoaa_lifespan
    try:
        if _sukoaa_lifespan is not None:
            await _sukoaa_lifespan.__aexit__(None, None, None)
    finally:
        _sukoaa_app = None
        _sukoaa_lifespan = None
        _os.chdir('/')
        for name, module in list(_sys.modules.items()):
            filename = str(getattr(module, '__file__', '') or '')
            paths = getattr(module, '__path__', [])
            if filename.startswith('/app/') or any(str(p).startswith('/app/') for p in paths):
                _sys.modules.pop(name, None)
        _importlib.invalidate_caches()
async def _sukoaa_load(entry):
    global _sukoaa_app, _sukoaa_lifespan
    if '/app' not in _sys.path: _sys.path.insert(0, '/app')
    _os.chdir('/app')
    _importlib.invalidate_caches()
    module = _importlib.import_module(entry[:-3].replace('/', '.'))
    app = getattr(module, 'app', None)
    if app is None: raise ValueError('Define app = FastAPI() in the selected entry file, and import your routers there.')
    lifespan = app.router.lifespan_context(app)
    await lifespan.__aenter__()
    _sukoaa_app = app
    _sukoaa_lifespan = lifespan
def _sukoaa_schema():
    return _json.dumps({'status':200,'headers':[['content-type','application/json']],'body':_json.dumps(_sukoaa_app.openapi())})
async def _sukoaa_request(method,path,body,headers_json='{}'):
    app = _sukoaa_app
    parsed=_urlsplit(path)
    raw=body.encode()
    headers={'content-type':'application/json','accept':'application/json'}
    headers.update({k.lower():str(v) for k,v in _json.loads(headers_json).items() if k.lower() not in ('host','cookie','origin','referer','content-length','connection')})
    scope={'type':'http','asgi':{'version':'3.0','spec_version':'2.3'},'http_version':'1.1','method':method,'scheme':'http','path':_unquote(parsed.path),'raw_path':parsed.path.encode(),'query_string':parsed.query.encode(),'root_path':'','headers':[(b'host',b'testserver'),(b'content-length',str(len(raw)).encode())]+[(k.encode('latin1'),v.encode('latin1')) for k,v in headers.items()],'server':('testserver',80),'client':('127.0.0.1',1234)}
    messages=[]
    received=False
    async def receive():
        nonlocal received
        if not received:
            received=True
            return {'type':'http.request','body':raw,'more_body':False}
        return {'type':'http.disconnect'}
    async def send(message):
        messages.append(message)
        if sum(len(m.get('body',b'')) for m in messages)>100000: raise ValueError('Response exceeded 100 KB.')
    await app(scope,receive,send)
    start=next((m for m in messages if m['type']=='http.response.start'),{})
    return _json.dumps({'status':start.get('status',500),'headers':[[k.decode('latin1'),v.decode('latin1')] for k,v in start.get('headers',[])],'body':b''.join(m.get('body',b'') for m in messages).decode('utf-8','replace')})
`;
