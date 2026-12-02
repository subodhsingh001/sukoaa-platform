import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import HomePage from '../app/page';
import Downloads from '../app/downloads/page';
import {homeFaqs,learningGoals} from '../lib/marketing/home-content';
import {activities,tracks} from '../lib/play/catalog';
import {learningModules} from '../lib/learning/modules';
import {pageMetadata,publicPaths} from '../lib/marketing/site';

test('homepage renders complete FAQ answers and matching structured data before hydration',()=>{
 const html=renderToStaticMarkup(createElement(HomePage));
 const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
 assert.equal(data['@type'],'FAQPage');
 assert.equal(data.mainEntity.length,homeFaqs.length);
 for(const [index,item] of homeFaqs.entries()){
  assert.equal(data.mainEntity[index].name,item.q);
  assert.equal(data.mainEntity[index].acceptedAnswer.text,item.a);
  assert.ok(html.includes(item.a),item.q);
  assert.match(html,new RegExp('aria-controls="home-faq-'+index+'"'));
 }
 for(const goal of learningGoals)for(const link of goal.links){
  assert.ok(publicPaths.includes(link.href),link.href);
  assert.ok(html.includes('href="'+link.href+'"'),link.href);
 }
 assert.ok(html.indexOf('id="start-here"')<html.indexOf('id="tools"'));
 assert.ok(html.includes(activities.length+' activities'));
 assert.equal(tracks.reduce((total,track)=>total+activities.filter(a=>a.track===track.id).length,0),activities.length);
});

test('homepage share image uses the page-specific 1200 by 630 image contract',()=>{
 for(const path of ['/','/tools/python']){
  const meta=pageMetadata('Learn to code','Runnable examples',path);
  const images=meta.openGraph!.images as {url:string;width:number;height:number}[];
  assert.equal(images[0].width,1200);assert.equal(images[0].height,630);
  const image=new URL(images[0].url,'https://example.com');
  assert.equal(image.pathname,'/og');assert.equal(image.searchParams.get('path'),path);
 }
});

async function withCatalogResponse(fetcher:typeof fetch,run:()=>Promise<void>){
 const before={fetch:globalThis.fetch,url:process.env.SUPABASE_URL,key:process.env.SUPABASE_PUBLISHABLE_KEY};
 globalThis.fetch=fetcher;
 process.env.SUPABASE_URL='https://catalog.example';process.env.SUPABASE_PUBLISHABLE_KEY='test-publishable';
 try{await run();}finally{
  globalThis.fetch=before.fetch;
  for(const [key,value] of [['SUPABASE_URL',before.url],['SUPABASE_PUBLISHABLE_KEY',before.key]] as const){if(value===undefined)delete process.env[key];else process.env[key]=value;}
 }
}

test('developer downloads remain usable when the optional browser catalog fails',async()=>{
 await withCatalogResponse(async()=>{throw new Error('Unavailable');},async()=>{
  const html=renderToStaticMarkup(await Downloads());
  for(const module of learningModules)assert.ok(html.includes('href="/api/learning/starters/'+module.id+'"'),module.id);
  assert.ok(html.includes('href="/templates/sukoaa-nextjs-starter.zip"'));
  assert.ok(html.includes('Browser package downloads are temporarily unavailable'));
  assert.ok(!html.includes('Store listing not linked here'));
  assert.ok(!html.includes('The package catalog is unavailable'));
 });
});

test('downloads preserve valid published packages and omit invalid package URLs',async()=>{
 const release={id:'browser-v1',title:'Browser fixture',version:'1.0.0',platform:'Windows',download_url:'https://example.com/installer.exe',sha256:'a'.repeat(64)};
 await withCatalogResponse(async()=>Response.json([release,{...release,id:'bad',title:'Unsafe fixture',download_url:'javascript:alert(1)'}]),async()=>{
  const html=renderToStaticMarkup(await Downloads());
  assert.ok(html.includes('href="'+release.download_url+'"'));
  assert.ok(html.includes(release.sha256));
  assert.ok(!html.includes('Unsafe fixture'));
 });
});
