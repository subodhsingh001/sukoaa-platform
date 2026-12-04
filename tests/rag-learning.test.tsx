import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {unzipSync} from 'fflate';
import {ragUnits,ragIds,ragPath,agentReliabilityConcepts} from '../lib/genai/rag-course';
import {ragCorpus,runRagLab,bm25Scores,fuseRanks,packEvidence,retrievalMetrics} from '../lib/genai/rag-lab';
import {genLessons,genPaths} from '../lib/genai/catalog';
import {ConceptScenes} from '../components/genai/ConceptScenes';
import {RagLessonGuide} from '../components/genai/RagLessonGuide';
import {RagCoursePath} from '../components/genai/RagCoursePath';
import {animationSteps} from '../lib/genai/animation';
import {buildCommandItems,searchCommandItems} from '../lib/marketing/command-search';

test('RAG learning path covers twenty distinct concepts and a separate twenty-concept agent field guide',()=>{
 assert.equal(ragIds.length,20);assert.equal(new Set(ragIds).size,20);assert.equal(ragPath.length,4);assert.equal(Object.keys(ragUnits).length,21);
 assert.equal(agentReliabilityConcepts.length,20);assert.equal(new Set(agentReliabilityConcepts.map(r=>r[0])).size,20);
 for(const id of ragIds)assert.ok(genPaths.includes('/learn/gen-ai/'+id));
 assert.ok(genPaths.includes('/learn/rag'));
 assert.ok(searchCommandItems(buildCommandItems(),'RAG tutorial').some(x=>x.href==='/learn/rag'));
 const html=renderToStaticMarkup(createElement(RagCoursePath));for(const id of ragIds)assert.ok(html.includes('/learn/gen-ai/'+id));
});
test('RAG Python examples execute with exactly their published outputs and render without JavaScript',()=>{
 for(const [id,u] of Object.entries(ragUnits)){
  const result=spawnSync('python3',['-I','-'],{input:u.code,encoding:'utf8',timeout:5000});
  assert.equal(result.status,0,id+': '+result.stderr);assert.equal(result.stdout.trim(),u.output,id);
  assert.ok(u.worked.length>=2);assert.equal(u.steps.length,4);assert.ok(u.references.every(r=>r.url.startsWith('https:')));
  const html=renderToStaticMarkup(createElement(RagLessonGuide,{id}));assert.ok(html.includes('Check your understanding'));assert.ok(html.includes('Show expected output'));assert.ok(!html.includes('undefined'));
  const lesson=genLessons.find(l=>l.id===id)!;assert.ok(lesson);
  for(let step=0;step<4;step++){assert.equal(animationSteps(lesson)[step].title,u.steps[step].title);const scene=renderToStaticMarkup(createElement(ConceptScenes,{lesson,step,alternate:false}));assert.ok(scene.includes(u.steps[step].title.replaceAll('&','&amp;')));}
 }
});
test('scope and current-version filters happen before any returned rank or context',()=>{
 const caller={tenant:'acme',groups:['staff']};
 for(const q of ['WFH days','payroll','remote allowance','leave'])for(const mode of ['bm25','hybrid'] as const){const run=runRagLab(q,caller,mode,70);assert.ok(run.allowed.every(d=>d.tenant==='acme'&&d.current&&d.groups.includes('staff')));for(const list of [run.allowed,run.candidates,run.context])assert.ok(list.every(d=>!['wfh-v1','payroll','beta-wfh'].includes(d.id)));}
 assert.equal(runRagLab('payroll',caller,'hybrid',70).answer,null);
 assert.equal(runRagLab('WFH',{tenant:'acme',groups:[]},'hybrid',70).answer,null);
 assert.equal(runRagLab('WFH',{tenant:'beta',groups:['staff']},'hybrid',70).answer?.citation,'beta-wfh');
});
test('missing evidence, topic mismatch, no budget and source deletion never fabricate an answer',()=>{
 const caller={tenant:'acme',groups:['staff']};
 assert.equal(runRagLab('WFH days',caller,'hybrid',70).answer?.citation,'wfh-v2');
 assert.equal(runRagLab('home office equipment',caller,'hybrid',70).answer?.citation,'equipment');
 for(const q of ['Can I work from abroad?','quantum chemistry'])assert.equal(runRagLab(q,caller,'hybrid',70).answer,null);
 assert.equal(runRagLab('WFH',caller,'hybrid',0).answer,null);
 const deleted=ragCorpus.filter(d=>d.id!=='wfh-v2');assert.equal(runRagLab('WFH',caller,'hybrid',70,3,true,deleted).answer,null);
});
test('BM25 matches an independently calculated term contribution; RRF is rank based and deduplicated',()=>{
 const d=ragCorpus.find(x=>x.id==='wfh-v2')!;
 const actual=bm25Scores('staff',[d])[0].score;
 const expected=Math.log(1+(.5/1.5));assert.ok(Math.abs(actual-expected)<1e-12);
 const fused=fuseRanks([['A','B'],['B','A']]);assert.equal(fused.length,2);assert.ok(Math.abs(fused[0].score-(1/61+1/62))<1e-12);
 assert.equal(fuseRanks([['A','A']]).length,1);assert.throws(()=>fuseRanks([['A']],0));
});
test('context packer enforces whole-passage budgets and evaluation separates recall from reciprocal rank',()=>{
 const selected=packEvidence(ragCorpus.filter(d=>['wfh-v2','leave-v2'].includes(d.id)),35);assert.deepEqual(selected.map(d=>d.id),['wfh-v2']);
 assert.equal(selected.reduce((sum,d)=>sum+d.tokenCost,0),35);assert.throws(()=>packEvidence(ragCorpus,-1));
 assert.deepEqual(retrievalMetrics(['X','A','Y'],['A','B'],3),{recall:.5,rr:.5});
 assert.deepEqual(retrievalMetrics(['X'],[],3),{recall:null,rr:null});
});
test('browser and Python project implementations agree for the same corpus, query and budget',()=>{
 const cases=[['home office equipment','acme',['staff'],70],['WFH days?','acme',['staff'],70],['Remote allowance?','acme',['staff'],70],['Can I work abroad?','acme',['staff'],70],['leave','acme',['staff'],30],['WFH','beta',['staff'],70],['WFH','acme',[],70],['WFH','acme',['staff'],0]] as const;
 for(const [query,tenant,groups,budget] of cases){
  const script='import json,sys\nfrom main import load_docs\nfrom pipeline import answer\nx=json.load(sys.stdin)\nprint(json.dumps(answer(x["query"],load_docs(),x["caller"],budget=x["budget"])))';
  const result=spawnSync('python3',['-c',script],{cwd:'examples/rag-starter',input:JSON.stringify({query,caller:{tenant,groups},budget}),encoding:'utf8',timeout:5000});assert.equal(result.status,0,result.stderr);
  const py=JSON.parse(result.stdout),browser=runRagLab(query,{tenant,groups:[...groups]},'hybrid',budget);
  assert.equal(browser.answer?.citation??null,py.citation,query);assert.deepEqual(browser.context.map(d=>d.id),py.context,query);
 }
});
test('downloaded starter and generated examples are complete and project plus model-adapter contract tests pass',()=>{
 const zip=unzipSync(readFileSync('public/learn/rag/rag-starter.zip'));
 for(const name of ['corpus.json','cases.json','retrieval.py','pipeline.py','main.py','evaluate.py','ollama_main.py','test_rag.py','test_ollama_contract.py','README.md'])assert.ok(zip['sukoaa-rag-starter/'+name]);
 assert.ok(Object.keys(zip).every(n=>!/__pycache__|\.env|node_modules/.test(n)));
 for(const [id,u] of Object.entries(ragUnits))assert.equal(readFileSync('public/learn/rag/examples/'+id+'.py','utf8'),u.code);
 assert.ok(readFileSync('public/learn/rag/course-guide.md','utf8').includes('20 RAG lessons'));
 const result=spawnSync('python3',['-m','unittest','discover','-s','examples/rag-starter','-v'],{encoding:'utf8',timeout:10000});assert.equal(result.status,0,result.stderr);assert.match(result.stderr,/Ran 11 tests/);
});
