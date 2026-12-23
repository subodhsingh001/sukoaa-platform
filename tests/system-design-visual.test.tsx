import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {lessons} from '../lib/system-design/catalog';
import {DiagramWalkthrough} from '../components/system-design/DiagramWalkthrough';
import {balanceTick,initialBalance,setServerOnline} from '../lib/system-design/load-balancer';

test('round robin shares turns and distinguishes accepted requests from completed work',()=>{
  const original=initialBalance(),s=balanceTick(original,6,'round-robin',0);
  assert.deepEqual(s.events.map(e=>e.target),[0,1,2,0,1,2]);
  assert.deepEqual(s.servers.map(s=>s.received),[2,2,2]);
  assert.equal(s.completed,0);assert.equal(s.sent,6);
  assert.equal(original.servers[0].queue.length,0,'input must not be mutated');
  const next=balanceTick(s,0,'round-robin',0);
  assert.deepEqual(next.servers.map(s=>s.completed),[2,1,0]);
  assert.equal(next.completed,3);
});
test('failure drops in-flight work once and a fresh check routes around the failed server',()=>{
  let s=balanceTick(initialBalance(),6,'round-robin',0);
  s=setServerOnline(s,0,false);assert.equal(s.failed,2);assert.equal(s.servers[0].queue.length,0);
  assert.equal(setServerOnline(s,0,false),s);
  const next=balanceTick(s,4,'round-robin',0);
  assert.ok(next.events.every(e=>e.target!==0));assert.equal(next.failed,2);
});
test('delayed health detection can send requests to a failed target, then removes it',()=>{
  let s=setServerOnline(initialBalance(),0,false);
  s=balanceTick(s,3,'round-robin',2);
  assert.equal(s.events[0].outcome,'failed');assert.equal(s.failed,1);assert.equal(s.servers[0].detected,true);
  s=balanceTick(s,3,'round-robin',2);
  assert.equal(s.servers[0].detected,false);assert.ok(s.events.every(e=>e.target!==0));
  s=setServerOnline(s,0,true);
  s=balanceTick(s,3,'round-robin',2);assert.equal(s.servers[0].detected,false);
  s=balanceTick(s,3,'round-robin',2);assert.equal(s.servers[0].detected,true);
});
test('all-down requests fail explicitly; recovery can accept new work',()=>{
  let s=initialBalance();for(let i=0;i<3;i++)s=setServerOnline(s,i,false);
  s=balanceTick(s,5,'least-connections',0);assert.equal(s.failed,5);assert.equal(s.sent,5);
  assert.ok(s.events.every(e=>e.target===-1));
  s=setServerOnline(s,1,true);s=balanceTick(s,3,'least-connections',0);
  assert.ok(s.events.every(e=>e.target===1));assert.equal(s.failed,5);
});
test('least-outstanding routing responds to existing queues',()=>{
  const s=initialBalance();s.servers[0].queue=[99,99,99];s.servers[1].queue=[99];s.servers[2].queue=[99,99];
  const next=balanceTick(s,1,'least-connections',0);
  assert.equal(next.events[0].target,1);
});
test('overload accumulates pending work and stopping incoming traffic drains it',()=>{
  let s=initialBalance();for(let i=0;i<10;i++)s=balanceTick(s,12,'round-robin',0);
  assert.ok(s.servers.reduce((n,s)=>n+s.queue.length,0)>50);
  for(let i=0;i<100;i++)s=balanceTick(s,0,'round-robin',0);
  assert.equal(s.servers.reduce((n,s)=>n+s.queue.length,0),0);assert.equal(s.completed,s.sent);
});
test('accounting conserves every request over policy changes, failure and recovery',()=>{
  let s=initialBalance();
  for(let i=0;i<300;i++){
    if(i%17===0)s=setServerOnline(s,i%3,false);
    if(i%23===0)s=setServerOnline(s,i%3,true);
    s=balanceTick(s,i%13,i%2?'round-robin':'least-connections',i%5);
    assert.equal(s.sent,s.completed+s.failed+s.servers.reduce((n,s)=>n+s.queue.length,0));
    assert.ok(s.servers.every(s=>s.queue.every(n=>n>0)));
  }
});
test('simulation rejects invalid configuration',()=>{
  for(const n of [-1,31,1.5,NaN,Infinity])assert.throws(()=>balanceTick(initialBalance(),n,'round-robin',0));
  for(const n of [-1,6,1.5,NaN])assert.throws(()=>balanceTick(initialBalance(),1,'round-robin',n));
});
test('all 63 lessons receive their own visual scene and six named step controls',()=>{
  for(const lesson of lessons){
    const html=renderToStaticMarkup(createElement(DiagramWalkthrough,{lesson}));
    assert.ok(html.includes('sd-story-scene'),lesson.id);
    for(const node of lesson.flow.nodes)assert.ok(html.includes(node.replaceAll('&','&amp;'))||html.includes(node.split(' ')[0]),lesson.id+': '+node);
    for(let i=0;i<6;i++)assert.ok(html.includes(`aria-label="Step ${i+1}:`),lesson.id);
    assert.ok(html.includes('Current step explanation'));assert.ok(html.includes('Play walkthrough'));
    assert.equal(html.includes('You control the traffic.'),lesson.id==='load-balancing');
  }
});
