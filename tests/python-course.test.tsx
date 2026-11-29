import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {pythonGroups,pythonHref,pythonPaths,pythonSummaries} from '../lib/python-course/catalog';
import {pythonLessons} from '../lib/python-course/content';
import {pythonExampleLink} from '../lib/python-course/example-link';
import {parsePythonProgress} from '../lib/python-course/progress';
import {decodeShare} from '../lib/share-link';
import {learningLinks} from '../lib/navigation';
import {buildCommandItems,searchCommandItems} from '../lib/marketing/command-search';
import {publicPaths} from '../lib/marketing/site';
import {contentLastModified} from '../lib/marketing/content-updates';
import {PythonLesson} from '../components/python-course/PythonLesson';

test('Python curriculum has ten ordered chapters, one daily reference and three complete tracks',()=>{
 assert.deepEqual(pythonSummaries.filter(x=>x.chapter).map(x=>x.chapter),[1,2,3,4,5,6,7,8,9,10]);
 assert.equal(pythonSummaries.length,14);assert.equal(pythonLessons.length,14);
 assert.equal(new Set(pythonSummaries.map(x=>x.id)).size,14);
 assert.deepEqual([...new Set(pythonSummaries.map(x=>x.group))],pythonGroups);
 for(const item of pythonSummaries){
  const lesson=pythonLessons.find(x=>x.id===item.id);assert.ok(lesson,item.id);
  assert.ok(lesson.goals.length>=3);assert.ok(lesson.sections.length>=3);
  assert.ok(lesson.sections.some(x=>x.diagram||x.table),item.id+' has a visual');
  assert.ok(lesson.examples.length>=2);assert.ok(lesson.challenge.task&&lesson.challenge.hint&&lesson.challenge.solution.files.length);
  for(const ex of [...lesson.examples,lesson.challenge.solution]){
   assert.ok(ex.explanation);assert.ok(ex.files.some(x=>x.name==='main.py'));
   if(ex.mode==='python')assert.notEqual(ex.output,undefined,item.id+' offline output');
   if(ex.mode==='local'&&item.group==='Project tracks')assert.ok(ex.commands?.length);
   assert.ok(ex.files.every(x=>!x.name.startsWith('/')&&!x.name.split('/').includes('..')));
  }
 }
});
test('Python course can be found through Learn, search and the sitemap',()=>{
 assert.ok(learningLinks.some(x=>x.href==='/learn/python'));
 const items=buildCommandItems();
 for(const path of pythonPaths){assert.ok(publicPaths.includes(path),path);assert.ok(items.some(x=>x.href===path),path);}
 for(const word of ['enumerate','zip','Pandas','APIRouter','__init__','venv'])assert.ok(searchCommandItems(items,word).some(x=>x.href.startsWith('/learn/python/')),word);
 for(const path of pythonPaths)assert.equal(contentLastModified(path,'2026-11-18',undefined,new Date('2026-11-29')).toISOString().slice(0,10),'2026-11-29');
 assert.equal(contentLastModified('/tools/python','2026-11-18',undefined,new Date('2026-11-29')).toISOString().slice(0,10),'2026-11-18');
});
test('daily reference covers common built-ins and change-in-place mistakes',()=>{
 const daily=pythonLessons.find(x=>x.id==='everyday-python')!;const text=JSON.stringify(daily);
 for(const name of ['enumerate','zip','len','sorted','sum','min','max','any','all','isinstance','strip','split','join','append','extend','items','update','next','input','round'])assert.ok(text.includes(name),name);
 assert.match(text,/strict=True/);assert.match(text,/returns None/);assert.match(text,/all\(\[\]\) is True/);
});
test('progress rejects malformed values, unknown lessons and duplicate completion marks',()=>{
 const id=pythonSummaries[0].id;
 for(const raw of [null,'{bad','null','[]','"string"','x'.repeat(10001)])assert.deepEqual(parsePythonProgress(raw),{completed:[]});
 assert.deepEqual(parsePythonProgress(JSON.stringify({completed:[id,id,'unknown',2],last:id})),{completed:[id],last:id});
 assert.deepEqual(parsePythonProgress(JSON.stringify({completed:'all',last:'unknown'})),{completed:[]});
});
test('playground links preserve exact Python code without executing it',async()=>{
 const example=pythonLessons[0].examples[0];const link=await pythonExampleLink(example);assert.ok(link);assert.ok(link.startsWith('/workspace?language=python#s='));
 assert.deepEqual(await decodeShare(link.split('#s=')[1]),{l:'python',c:example.files[0].code,i:'',n:example.title});
 const local=pythonLessons.find(x=>x.id==='track-ai-agents')!.examples[0];assert.equal(await pythonExampleLink(local),undefined);
 const withInput=pythonLessons.find(x=>x.id==='everyday-python')!.examples.find(x=>x.stdin)!;const inputLink=await pythonExampleLink(withInput);assert.ok(inputLink);const input=await decodeShare(inputLink.split('#s=')[1]) as {i:string};assert.equal(input.i,'Subo');
});
test('FastAPI links retain package paths and empty __init__ files',async()=>{
 const example=pythonLessons.find(x=>x.id==='track-fastapi')!.examples[1];const link=await pythonExampleLink(example);assert.ok(link);assert.ok(link.startsWith('/labs/fastapi#s='));
 const data=await decodeShare(link.split('#s=')[1]) as {t:string;f:Record<string,string>;e:string};
 assert.equal(data.t,'fastapi');assert.equal(data.e,'main.py');assert.equal(data.f['app/__init__.py'],'');assert.ok(data.f['app/routers/users.py'].includes('APIRouter'));
});
test('every lesson has server-rendered teaching, code, practice, sources and navigation',()=>{
 for(const summary of pythonSummaries){const lesson=pythonLessons.find(x=>x.id===summary.id)!;const html=renderToStaticMarkup(createElement(PythonLesson,{lesson,summary}));
  assert.equal((html.match(/<h1>/g)||[]).length,1);assert.ok(html.includes('id="examples"'));assert.ok(html.includes('id="practice"'));assert.ok(html.includes('Show a hint'));assert.ok(html.includes('Show one worked solution'));assert.ok(html.includes('Expected output')||html.includes('Example successful responses')||summary.id==='track-ai-agents');
  assert.ok(html.includes('aria-current="page"'));assert.ok(html.includes(pythonHref(summary.id)));assert.ok(html.includes(lesson.references[0].href));
  assert.ok(html.includes('Progress is stored only on this device.'));assert.ok(!html.includes('<iframe'));assert.ok(!html.includes('<details open'));
 }
});
