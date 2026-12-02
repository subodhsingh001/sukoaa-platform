import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {genLessons} from '../lib/genai/catalog';
import {animationSteps,sceneKind,circuitScene,nextAnimationStep} from '../lib/genai/animation';
import {initialCircuit,advanceCircuit} from '../lib/genai/circuit-breaker';
import {ConceptAnimation} from '../components/genai/ConceptAnimation';
import {ConceptScenes} from '../components/genai/ConceptScenes';
import {buildCommandItems,searchCommandItems} from '../lib/marketing/command-search';
import {publicPaths} from '../lib/marketing/site';

test('every GenAI lesson has a paused, captioned, server-rendered explainer',()=>{
 for(const lesson of genLessons){
  const steps=animationSteps(lesson),html=renderToStaticMarkup(createElement(ConceptAnimation,{lesson}));
  assert.ok(steps.length>=4,lesson.id);assert.equal(new Set(steps.map(step=>step.title)).size,steps.length,lesson.id);
  assert.ok(html.includes('aria-label="Play animation"'),lesson.id);assert.ok(!html.includes('gx-playing'),lesson.id);
  assert.ok(html.includes('Read the full walkthrough'),lesson.id);
  for(const step of steps)assert.ok(html.includes(step.title.replaceAll('&','&amp;')),lesson.id+': '+step.title);
  assert.ok(!/<(?:video|iframe)\b/.test(html));
  assert.ok(!/\bNaN\b|undefined%/.test(html));
  const final=steps.length-1;
  assert.equal(nextAnimationStep(final,steps.length),final);
 }
});

test('RAG animation follows evidence and explicitly abstains when support is missing',()=>{
 const lesson=genLessons.find(item=>item.id==='rag')!;
 const supported=renderToStaticMarkup(createElement(ConceptScenes,{lesson,step:3,alternate:false}));
 assert.ok(supported.includes('Within 30 days'));assert.ok(supported.includes('Claim supported'));
 const missing=renderToStaticMarkup(createElement(ConceptScenes,{lesson,step:3,alternate:true}));
 assert.ok(missing.includes('I could not find a supported return window.'));
 assert.ok(!missing.includes('You can return it within 30 days'));
 assert.ok(animationSteps(lesson,true)[2].detail.includes('Do not invent'));
});

test('LLM animation shows the extended prefix and keeps causal masking explicit',()=>{
 const llm=genLessons.find(item=>item.id==='next-token')!;
 assert.equal(sceneKind(llm.id),'llm');
 const final=renderToStaticMarkup(createElement(ConceptScenes,{lesson:llm,step:3,alternate:false}));
 assert.ok(final.includes('Updated prefix'));assert.ok(final.includes('<mark> blue</mark>'));
 const attention=genLessons.find(item=>item.id==='attention')!;
 const mask=renderToStaticMarkup(createElement(ConceptScenes,{lesson:attention,step:2,alternate:false}));
 assert.equal((mask.match(/class="gx-mask"/g)||[]).length,6);
 assert.ok(mask.includes('0.1, 0.2, 0.7 and zero'));
});

test('circuit animation reaches all six stages and never treats cooldown as proof of recovery',()=>{
 const lesson=genLessons.find(item=>item.id==='circuit-breakers')!;
 assert.equal(animationSteps(lesson).length,6);
 let index=0;for(let i=0;i<5;i++)index=nextAnimationStep(index,6);assert.equal(index,5);
 assert.equal(circuitScene(0).state,'Closed');
 for(const stage of [1,2,3]){assert.equal(circuitScene(stage).state,'Open');assert.equal(circuitScene(stage).blocked,true);}
 assert.equal(circuitScene(4).state,'Half-open');assert.equal(circuitScene(4).probe,true);
 assert.equal(circuitScene(5).state,'Closed');assert.equal(circuitScene(5,true).state,'Open');
 assert.ok(animationSteps(lesson,true)[5].detail.includes('fresh cooldown'));
});

test('circuit experiment blocks locally, probes after cooldown and reopens after a failed probe',()=>{
 let state=initialCircuit();state=advanceCircuit(state,'failure');state=advanceCircuit(state,'failure');assert.equal(state.mode,'closed');
 state=advanceCircuit(state,'success');assert.equal(state.failures,0);
 for(let i=0;i<3;i++)state=advanceCircuit(state,'failure');assert.equal(state.mode,'open');
 const calls=state.providerCalls;state=advanceCircuit(state,'success');assert.equal(state.providerCalls,calls);assert.equal(state.blocked,1);assert.equal(state.mode,'open');
 state=advanceCircuit(state,'advance');assert.equal(state.mode,'half-open');
 state=advanceCircuit(state,'failure');assert.equal(state.mode,'open');assert.equal(state.retryAt,60);
 state=advanceCircuit(state,'advance');state=advanceCircuit(state,'success');assert.equal(state.mode,'closed');assert.equal(state.failures,0);
});

test('circuit lesson is discoverable and motion is constrained by user preference and playback',()=>{
 assert.ok(publicPaths.includes('/learn/gen-ai/circuit-breakers'));
 const items=buildCommandItems();
 assert.ok(searchCommandItems(items,'circuit breaker').some(item=>item.href==='/learn/gen-ai/circuit-breakers'));
 assert.ok(searchCommandItems(items,'LLM generation').some(item=>item.href==='/learn/gen-ai/next-token'));
 const css=readFileSync('components/genai/concept-animation.css','utf8');
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));assert.ok(css.includes('.gx-playing .gx-packet'));
 assert.ok(css.includes('animation:none!important'));
});
