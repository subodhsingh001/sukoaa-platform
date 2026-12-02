import test from 'node:test';
import assert from 'node:assert/strict';
import {footerGroups, learningLinks, primaryLinks, resourceLinks} from '../lib/navigation';
import {publicPaths} from '../lib/marketing/site';
import {learningModules} from '../lib/learning/modules';

test('shared footer uses four labelled groups with at most six existing destinations each', () => {
  assert.deepEqual(footerGroups.map(group => group.label), ['Compilers', 'Practice', 'Resources', 'Company']);
  for (const group of footerGroups) {
    assert.ok(group.links.length > 0 && group.links.length <= 6);
    assert.equal(new Set(group.links.map(link => link.href)).size, group.links.length);
    for (const link of group.links) assert.ok(publicPaths.includes(link.href), link.href);
  }
});
test('shared navigation preserves primary workspaces, learning labs and company destinations', () => {
  const links = [...primaryLinks, ...learningLinks, ...resourceLinks, ...footerGroups.flatMap(group => group.links)];
  const hrefs = new Set(links.map(link => link.href));
  for (const href of ['/tools', '/practice', '/studio', '/downloads', '/interview-prep', '/play', '/demo-api', '/tools/portal-ready', '/privacy', '/security', '/contact', '/about']) assert.ok(hrefs.has(href), href);
  for (const href of ['/browser', '/extensions', '/publishing']) assert.equal(hrefs.has(href), false, href);
  for (const module of learningModules) assert.ok(learningLinks.some(link => link.href === module.lab));
  assert.match(learningLinks.find(link => link.href === '/labs/nodejs')!.label, /experimental/);
});


import {buildCommandItems,searchCommandItems} from '../lib/marketing/command-search';
import {toolLinks,visibleCompilerLinks} from '../lib/tool-order';

test('header search includes every discoverable compiler, including experimental Node.js',()=>{
 const items=buildCommandItems();
 for(const tool of visibleCompilerLinks)assert.equal(items.filter(item=>item.href===tool.href).length,1,tool.name);
 const node=items.find(item=>item.href==='/labs/nodejs');
 assert.ok(node);assert.match(node.hint,/Experimental/);
 assert.equal(publicPaths.includes('/labs/nodejs'),false,'Discovery must not change the indexing policy');
 assert.equal(new Set(items.map(item=>item.href)).size,items.length);
});
test('unconfigured compiled languages stay out of compiler navigation and search',()=>{
 const items=buildCommandItems();
 for(const id of ['c','cpp','java','rust','csharp','go']){
  const tool=toolLinks.find(item=>item.id===id);assert.ok(tool,'Keep the direct-link runtime catalog');
  assert.equal(visibleCompilerLinks.some(item=>item.id===id),false,id);
  assert.equal(items.some(item=>item.href===tool.href),false,id);
 }
});
test('compiler search handles common punctuation and spacing aliases',()=>{
 const items=buildCommandItems();
 for(const query of ['nodejs','Node.js','node js',' NODE JS '])assert.equal(searchCommandItems(items,query)[0]?.href,'/labs/nodejs',query);
 for(const [query,path] of [['fast api','/labs/fastapi'],['tailwind css','/labs/tailwindcss'],['postgresql','/labs/postgresql'],['php','/labs/php'],['laravel','/labs/laravel']])assert.ok(searchCommandItems(items,query).some(item=>item.href===path),query);
 assert.equal(searchCommandItems(items,'compiler-that-does-not-exist-9933').length,0);
});
