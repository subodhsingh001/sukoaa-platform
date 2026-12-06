import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StudioSplitter} from '../components/studio/StudioSplitter';
import {clampShare,pointerShare,keyboardShare} from '../lib/studio/split-layout';
import nextConfig from '../next.config';

test('split geometry ignores explorer offset and clamps at both ends',()=>{
 assert.equal(pointerShare(640,240,800,25,85),50);
 assert.equal(pointerShare(40,240,800,25,85),25);
 assert.equal(pointerShare(2000,240,800,25,85),85);
 assert.equal(pointerShare(100,0,0),undefined);
 assert.equal(clampShare(NaN,25,85,72),72);
});
test('split keyboard operation supports incremental resizing and Home/End limits',()=>{
 assert.equal(keyboardShare('ArrowLeft',72,25,85),70);
 assert.equal(keyboardShare('ArrowDown',84,25,85),85);
 assert.equal(keyboardShare('Home',72,25,85),25);
 assert.equal(keyboardShare('End',72,25,85),85);
 assert.equal(keyboardShare('Enter',72,25,85),undefined);
});
test('inspector separator exposes its own accessible name, target and bounds',()=>{
 const html=renderToStaticMarkup(createElement(StudioSplitter,{value:72,onChange:()=>{},label:'Resize workspace and console',controls:'studio-project-inspector',max:85,reset:72,stackAt:760}));
 assert.match(html,/role="separator"/);assert.match(html,/aria-label="Resize workspace and console"/);
 assert.match(html,/aria-controls="studio-project-inspector"/);assert.match(html,/aria-valuemax="85"/);assert.match(html,/aria-valuenow="72"/);
});
test('connect bridge headers preserve the opener without changing isolated editor headers',async()=>{
 const rules=await nextConfig.headers!();
 const connect=rules.find(r=>r.source==='/webcontainer/connect/:path*');assert.ok(connect);
 const headers=Object.fromEntries(connect.headers.map(h=>[h.key,h.value]));
 assert.equal(headers['Cross-Origin-Embedder-Policy'],'unsafe-none');
 assert.equal(headers['Cross-Origin-Opener-Policy'],'unsafe-none');
 assert.equal(headers['X-Robots-Tag'],'noindex, nofollow');
 for(const path of ['/studio','/workspace','/labs/nodejs']){
  const rule=rules.find(r=>r.source===path);assert.ok(rule);
  assert.equal(rule.headers.find(h=>h.key==='Cross-Origin-Opener-Policy')?.value,'same-origin');
  assert.equal(rule.headers.find(h=>h.key==='Cross-Origin-Embedder-Policy')?.value,'credentialless');
 }
});
