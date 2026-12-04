import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {unzipSync,strFromU8} from 'fflate';
import {agenticIds,agenticPath,agenticUnits,coordinationPatterns,coordinationStep} from '../lib/genai/agentic';
import {genLessons,genSummaries,genPaths} from '../lib/genai/catalog';
import {ConceptScenes} from '../components/genai/ConceptScenes';
import {AgentLessonGuide} from '../components/genai/AgentLessonGuide';
import {AgenticPath} from '../components/genai/AgenticPath';
import {buildCommandItems,searchCommandItems} from '../lib/marketing/command-search';
import {animationSteps} from '../lib/genai/animation';

test('agent learning path is ordered, unique and links only to discoverable real lessons',()=>{
 assert.equal(agenticPath.length,4);assert.equal(new Set(agenticIds).size,agenticIds.length);
 assert.equal(agenticIds[0],'ai-agents');assert.ok(agenticIds.indexOf('memory')<agenticIds.indexOf('multi-agent'));
 for(const id of agenticIds)assert.ok(genPaths.includes('/learn/gen-ai/'+id));
 const html=renderToStaticMarkup(createElement(AgenticPath,{items:genSummaries}));
 for(const id of agenticIds)assert.ok(html.includes('href="/learn/gen-ai/'+id+'"'));
 const results=searchCommandItems(buildCommandItems(), 'Plan-and-execute');assert.ok(results.some(x=>x.href==='/learn/gen-ai/plan-and-execute'));
});
test('specialized diagrams render concrete changing states and matching full captions',()=>{
 for(const [id,unit] of Object.entries(agenticUnits)){
  const lesson=genLessons.find(l=>l.id===id)!;assert.ok(lesson,id);
  const renders=unit.frames.map((frame,step)=>{
   assert.equal(frame.panels.length,3);
   assert.equal(animationSteps(lesson)[step].detail,frame.detail);
   const html=renderToStaticMarkup(createElement(ConceptScenes,{lesson,step,alternate:false}));
   for(const panel of frame.panels)assert.ok(html.includes(panel.title.replaceAll('&','&amp;')),id);
   return html;
  });assert.equal(new Set(renders).size,4,id);
 }
 assert.equal(agenticUnits.planning.layout,'fork');assert.equal(agenticUnits['agent-architecture'].layout,'grid');
});
test('all copy-paste Python tutorials execute with their published exact output',()=>{
 for(const [id,unit] of Object.entries(agenticUnits)){
  const result=spawnSync('python3',['-I','-'],{input:unit.code,encoding:'utf8',timeout:5000});
  assert.equal(result.status,0,id+': '+result.stderr);assert.equal(result.stdout.trim(),unit.output,id);
  const html=renderToStaticMarkup(createElement(AgentLessonGuide,{id}));assert.ok(html.includes('Copy Python code'));assert.ok(html.includes('/learn/gen-ai/examples/'+id+'.py'));
 }
});
test('ReAct budget actually terminates when the tool returns no evidence',()=>{
 const code=agenticUnits['react-agents'].code.replace('state["evidence"] = "Returns within 30 days"','state["evidence"] = None');
 const result=spawnSync('python3',['-I','-'],{input:code,encoding:'utf8',timeout:5000});assert.equal(result.status,0);assert.equal(result.stdout.trim(),'Incomplete: call budget reached');
});
test('tool dispatcher rejects unknown names, booleans and unexpected arguments',()=>{
 const checks='\nfor name, args in [("delete_order", {"order_id": 7}), ("lookup_order", {"order_id": True}), ("lookup_order", {"order_id": 7, "extra": 1})]:\n    try:\n        dispatch(name, args)\n    except ValueError:\n        continue\n    raise AssertionError("invalid proposal executed")\n';
 const result=spawnSync('python3',['-I','-'],{input:agenticUnits['tool-calling'].code+checks,encoding:'utf8',timeout:5000});assert.equal(result.status,0,result.stderr);
});
test('collaboration demo covers seven explicit bounded routing patterns',()=>{
 assert.equal(coordinationPatterns.length,7);
 for(const pattern of coordinationPatterns){let step=-1;for(const event of pattern.events){assert.equal(event.length,3);step=coordinationStep(step,pattern.events.length);}assert.equal(step,pattern.events.length-1);assert.equal(coordinationStep(step,pattern.events.length),step);}
 assert.ok(coordinationPatterns.find(p=>p.id==='parallel')!.events[1][2].includes('pending'));
 assert.match(agenticUnits.mcp.intro,/not a complete agent-to-agent/);
 assert.match(agenticUnits.reflection.intro,/Neither arrangement guarantees truth/);
});
test('generated examples and project archive contain runnable source without caches or secrets',()=>{
 for(const [id,unit] of Object.entries(agenticUnits))assert.equal(readFileSync('public/learn/gen-ai/examples/'+id+'.py','utf8'),unit.code);
 const archive=unzipSync(readFileSync('public/learn/gen-ai/agentic-ai-starter.zip'));
 for(const name of ['main.py','tools.py','workers.py','test_project.py','graph_main.py','requirements.txt','README.md'])assert.ok(archive['sukoaa-agentic-ai/'+name],name);
 assert.ok(Object.keys(archive).every(n=>!/__pycache__|\.env|node_modules/.test(n)));
 assert.match(strFromU8(archive['sukoaa-agentic-ai/requirements.txt']),/langgraph==1\.2\.25/);
 const guide=readFileSync('public/learn/gen-ai/course-guide.md','utf8');assert.ok(guide.includes('59 concepts'));assert.ok(guide.includes('Agentic AI learning path'));
 const result=spawnSync('python3',['-m','unittest','discover','-s','examples/agentic-ai','-v'],{encoding:'utf8',timeout:5000});assert.equal(result.status,0,result.stderr);
});
