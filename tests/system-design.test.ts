import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {lessons,media,systemDesignPaths,curriculum,caseStudies} from '../lib/system-design/catalog';
import {emptyProgress,parseProgress,mergeProgress} from '../lib/system-design/progress';
import {learningLinks} from '../lib/navigation';
const ids=lessons.map(x=>x.id);
const recordedLessons=Object.keys(media).map(id=>lessons.find(l=>l.id===id)!);
test('expanded sequence preserves the 25 original topic URLs and adds foundations and full cases',()=>{
 assert.deepEqual(recordedLessons.map(x=>x.title),['Load balancing','Auto scaling','High availability','Fault tolerance','Horizontal scaling','Vertical scaling','Caching','CDN','API gateway','Rate limiting','Circuit breaker','Message queues','Event-driven architecture','Database replication','Database sharding','Data partitioning','Microservices','Service discovery','Reverse proxy','DNS management','Disaster recovery','Zero-downtime deployments','Distributed tracing','Network segmentation','Multi-region setup']);
 assert.equal(new Set(ids).size,63);assert.equal(new Set(systemDesignPaths).size,64);assert.ok(learningLinks.some(x=>x.href==='/learn/system-design'));
});
test('each lesson has a coherent graph, complete exercises and a playable narrated-media entry',()=>{
 for(const l of lessons){assert.ok(l.simple.length>70);assert.ok(l.analogy.length>100);assert.equal(l.engineering.length,3);assert.equal(l.interview.length,2);assert.equal(l.flow.steps.length,6);assert.ok(l.quiz.correct>=0&&l.quiz.correct<l.quiz.options.length);assert.ok(l.exercise.solution.length>50);assert.equal(l.exercise.hints.length,2);
  for(const [a,b] of l.flow.edges){assert.ok(a>=0&&a<l.flow.nodes.length);assert.ok(b>=0&&b<l.flow.nodes.length);assert.notEqual(a,b);}
  for(const s of l.flow.steps){assert.ok(s.detail.length>50);for(const e of s.edges)assert.ok(e>=0&&e<l.flow.edges.length);for(const n of s.failed||[])assert.ok(n>=0&&n<l.flow.nodes.length);}
  for(const r of l.references)assert.equal(new URL(r.url).protocol,'https:');
  const clip=media[l.id];if(!clip)continue;assert.ok(clip.duration>40);assert.equal(clip.chapters.length,6);assert.equal(clip.chapters[0].start,0);for(let i=1;i<6;i++)assert.equal(clip.chapters[i].start,clip.chapters[i-1].end);assert.ok(Math.abs(clip.duration-clip.chapters[5].end)<.02);
  for(const ext of ['mp4','vtt','jpg'])assert.ok(existsSync('public/learn/system-design/'+l.id+'.'+ext));
  const captions=readFileSync('public/learn/system-design/'+l.id+'.vtt','utf8');assert.ok(captions.startsWith('WEBVTT'));assert.equal((captions.match(/ --> /g)||[]).length,6);assert.ok(captions.includes(l.flow.steps[5].detail));for(const r of l.references)assert.equal(new URL(r.url).protocol,'https:');
 }
});
test('progress import validates shape, bounds notes and ignores unknown lesson IDs',()=>{
 assert.throws(()=>parseProgress(null,ids));assert.throws(()=>parseProgress({version:2,completed:[],notes:{}},ids));assert.throws(()=>parseProgress({version:1,completed:[7],notes:{}},ids));assert.throws(()=>parseProgress({version:1,completed:[],notes:{[ids[0]]:'x'.repeat(8001)}},ids));
 const result=parseProgress(JSON.parse('{"version":1,"completed":["load-balancing","unknown","load-balancing"],"notes":{"load-balancing":"my explanation","__proto__":"bad"}}'),ids);assert.deepEqual(result.completed,['load-balancing']);assert.equal(result.notes['load-balancing'],'my explanation');assert.equal(Object.prototype.hasOwnProperty.call(result.notes,'__proto__'),false);
});
test('progress merge retains existing non-empty notes and combines completion without duplicates',()=>{
 const local={...emptyProgress(),completed:[ids[0]],notes:{[ids[0]]:'local answer',[ids[1]]:''}};
 const incoming={...emptyProgress(),completed:[ids[0],ids[1]],notes:{[ids[0]]:'backup answer',[ids[1]]:'imported answer'}};
 const result=mergeProgress(local,incoming);assert.deepEqual(result.completed,[ids[0],ids[1]]);assert.equal(result.notes[ids[0]],'local answer');assert.equal(result.notes[ids[1]],'imported answer');assert.equal(local.notes[ids[0]],'local answer');
});

import {teaching} from '../lib/system-design/catalog';
import {activePaths} from '../lib/system-design/walkthrough';
import {calculateCapacity} from '../lib/system-design/capacity';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {LessonMentor} from '../components/system-design/LessonMentor';
import {summaries} from '../lib/system-design/catalog';
test('every system-design topic has specific goals, a prediction and a practical task',()=>{
 assert.deepEqual(Object.keys(teaching).sort(),[...ids].sort());
 for(const l of lessons){const t=teaching[l.id];assert.equal(t.goals.length,3);assert.equal(new Set(t.goals).size,3);assert.equal(t.lab.steps.length,3);assert.ok(t.prerequisites.length>15);assert.ok(t.prediction.question.length>30);assert.ok(t.prediction.answer.length>60);assert.ok(t.lab.expected.length>40);assert.notEqual(t.misconception.claim,t.misconception.correction);for(const v of Object.values(t.interviewLevels))assert.ok(v.length>25);}
});
test('narration teaches the analogy, concrete reasoning and the actual lesson exercise',()=>{
 for(const l of lessons){const t=teaching[l.id];assert.equal(t.narration.length,6);assert.ok(t.narration[0].includes(l.analogy));assert.ok(t.narration[3].includes(l.worked.calculation));assert.ok(t.narration[5].includes(l.exercise.prompt));assert.ok(t.narration[5].includes(l.exercise.solution));for(const n of t.narration)assert.ok(n.length>120);assert.ok(new Set(t.narration).size===6);}
});
test('conceptual animation never presents an unavailable node as a live request path',()=>{
 for(const l of lessons)for(let i=0;i<l.flow.steps.length;i++){const failed=new Set(l.flow.steps[i].failed||[]),active=activePaths(l,i);for(const e of active){const [a,b]=l.flow.edges[e];assert.ok(!failed.has(a)&&!failed.has(b));}assert.deepEqual(active,l.flow.steps[i].edges.filter(e=>!l.flow.edges[e].some(n=>failed.has(n))));}
 assert.deepEqual(activePaths(lessons[0],-1),[]);
});


test('all refreshed lessons ship neural audio with aligned bounded caption cues',()=>{
 const manifest=JSON.parse(readFileSync('public/learn/system-design/manifest.json','utf8'));
 const seconds=(s:string)=>{const [h,m,v]=s.split(':').map(Number);return h*3600+m*60+v;};
 for(const lesson of recordedLessons){const clip=manifest[lesson.id];assert.equal(clip.version,2);assert.equal(clip.sampleRate,24000);assert.equal(clip.chapters.length,6);assert.equal(clip.captionAlignment.method,'whisper-reference-word-alignment-v1');assert.ok(clip.captionAlignment.referenceWordMatchRatio>=.7);assert.ok(existsSync('public/learn/system-design/'+clip.audioFile));const vtt=readFileSync('public/learn/system-design/'+clip.captionsFile,'utf8');let last=0,count=0;for(const block of vtt.trim().split(/\n\n/).slice(1)){const rows=block.split('\n');const at=rows.findIndex((x:string)=>x.includes(' --> '));assert.ok(at>=0);const [a,b]=rows[at].split(' --> ').map(seconds);assert.ok(a>=last-.01);assert.ok(b>a);assert.ok(b<=clip.duration+.1);assert.ok(rows.slice(at+1).length<=2);last=b;count++;}assert.equal(count,clip.captionCues);}
});

test('curriculum has one home for every lesson and a true beginner start',()=>{
 assert.equal(curriculum.length,10);
 assert.equal(lessons[0].id,'system-design-start-here');
 assert.equal(lessons.at(-1)?.id,'final-interview-preparation');
 assert.deepEqual(curriculum.flatMap(m=>m.ids),ids);
 assert.equal(Object.keys(media).length,25);
 assert.equal(lessons.length-Object.keys(media).length,38);
 for(const module of curriculum){assert.ok(module.ids.length>0);for(const id of module.ids)assert.equal(lessons.find(l=>l.id===id)?.group,module.title);}
});

test('all thirteen requested case families have five complete stages and valid prerequisites',()=>{
 const required=['url-shortener','ticket-booking','news-feed','notifications','chat','auctions','rentals','cloud-storage','video-sharing','search-engine','ecommerce','taxi-hailing','collaborative-editor'];
 assert.deepEqual(Object.keys(caseStudies).sort(),required.map(x=>'design-'+x).sort());
 for(const [id,g] of Object.entries(caseStudies)){
  assert.ok(ids.includes(id));assert.equal(g.stages.length,5);
  assert.ok(g.invariant.length>150);assert.ok(g.apis.length>=3);assert.ok(g.models.length>=3);assert.ok(g.decisions.length>=3);
  assert.equal(new Set(g.stages.map(s=>s.title)).size,5);
  for(const stage of g.stages)assert.ok(stage.paragraphs.join(' ').length>150,id+': '+stage.title);
  for(const p of g.prerequisiteIds)assert.ok(ids.includes(p),id+' prerequisite '+p);
  assert.ok(g.failureDrill.solution.length>150);
 }
});

test('new foundations explicitly cover every missing subject family from the reference outline',()=>{
 const required=['client-server-and-ip','tcp-udp-and-quic','http-and-rest','websockets-sse-and-polling','graphql-and-grpc','architecture-patterns','sessions-and-stateless-services','serialization','cors-and-browser-security','scaling-strategies','cap-and-consistency','sql-nosql-and-polyglot','object-storage','distributed-file-systems','big-data-and-stream-processing','concurrency-and-parallelism','database-performance','backups-and-point-in-time-recovery','authentication-and-authorization','encryption-and-secrets','observability-and-slos','system-design-blueprint'];
 for(const id of required){const l=lessons.find(l=>l.id===id);assert.ok(l,id);assert.ok(l.engineering.join(' ').length>400,id);}
});

test('every lesson server-renders with one heading and only real recorded-media URLs',()=>{
 for(const l of lessons){
  const html=renderToStaticMarkup(createElement(LessonMentor,{lesson:l,items:summaries,clip:media[l.id],material:teaching[l.id],guide:caseStudies[l.id]}));
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,l.id);
  assert.ok(html.includes('Play walkthrough'),l.id);
  assert.ok(html.includes('Your explanation and interview notes'));
  if(media[l.id])assert.ok(html.includes(l.id+'.mp4'));
  else assert.ok(!html.includes('<video'),l.id+' must not fabricate a video');
  if(caseStudies[l.id]){
   assert.equal((html.match(/<table[ >]/g)||[]).length,3,l.id);
   for(let i=1;i<=5;i++)assert.ok(html.includes('id="design-stage-'+i+'"'));
  }
  const domIds=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(domIds).size,domIds.length,l.id+' duplicate DOM ID');
 }
});

test('capacity lab preserves units and distinguishes retention from incoming traffic',()=>{
 const base={dailyRequests:20000000,peakFactor:10,responseMs:200,recordsPerDay:100000,bytesPerRecord:2000,retentionDays:30,copies:3};
 const result=calculateCapacity(base),longer=calculateCapacity({...base,retentionDays:90});
 assert.ok(Math.abs(result.averageRps-231.481481)<.00001);
 assert.ok(Math.abs(result.peakRps-2314.81481)<.0001);
 assert.ok(Math.abs(result.averageInFlight-46.296296)<.00001);
 assert.equal(result.rawBytes,6e9);assert.equal(result.storedBytes,18e9);
 assert.equal(longer.rawBytes,18e9);assert.equal(longer.peakRps,result.peakRps);
 assert.equal(calculateCapacity({...base,dailyRequests:0}).averageInFlight,0);
 for(const value of [NaN,Infinity,-1,1e16])assert.throws(()=>calculateCapacity({...base,dailyRequests:value}));
 assert.throws(()=>calculateCapacity({...base,copies:0}));assert.throws(()=>calculateCapacity({...base,peakFactor:0}));
 assert.throws(()=>calculateCapacity({...base,recordsPerDay:1e15,bytesPerRecord:1e15}));
});

test('case content preserves the important ownership, uncertainty and privacy boundaries',()=>{
 const content=(id:string)=>JSON.stringify(caseStudies['design-'+id])+' '+JSON.stringify(lessons.find(l=>l.id==='design-'+id));
 const checks:{[key:string]:RegExp[]}={
  'ticket-booking':[/late payment/i,/compensat|refund/i,/ownership/i],
  'auctions':[/decision.time/i,/closing|close transition/i,/same authority/i],
  'rentals':[/overlap/i,/half.open/i,/expired holds/i],
  'notifications':[/unknown/i,/preferences/i,/second provider/i],
  'chat':[/client message ID/i,/durab/i,/membership/i],
  'cloud-storage':[/conflict/i,/metadata version/i,/permission/i],
  'video-sharing':[/manifest/i,/required rendition/i,/rebuffer/i],
  'search-engine':[/inverted index/i,/tombstone/i,/SSRF/i],
  'ecommerce':[/reservation/i,/compensat/i,/outbox/i],
  'taxi-hailing':[/both.*trip.*driver|trip.*driver.*atomic/i,/stale/i,/geo/i],
  'collaborative-editor':[/CRDT/i,/OT/i,/revocation/i,/persist before/i]
 };
 for(const [id,patterns] of Object.entries(checks))for(const pattern of patterns)assert.match(content(id),pattern,id);
});

test('expanded progress accepts earlier backups without changing their completed IDs or notes',()=>{
 const old={version:1,completed:['caching','load-balancing'],notes:{caching:'My existing cache explanation'}};
 const parsed=parseProgress(old,ids);
 assert.deepEqual(parsed.completed,old.completed);assert.equal(parsed.notes.caching,old.notes.caching);
 assert.ok(!parsed.completed.includes('system-design-start-here'));
});

test('downloadable notes include every case, written trace, estimate and interview reference',()=>{
 const notes=readFileSync('public/learn/system-design/course-guide.md','utf8');
 const worksheet=readFileSync('public/learn/system-design/design-worksheet.md','utf8');
 for(const lesson of lessons){assert.ok(notes.includes(lesson.title),lesson.id);assert.ok(notes.includes(lesson.exercise.solution),lesson.id);assert.ok(notes.includes(lesson.worked.calculation),lesson.id);}
 for(const [id,g] of Object.entries(caseStudies)){assert.ok(notes.includes(g.stages[4].paragraphs[0]),id);assert.ok(worksheet.includes(g.failureDrill.prompt),id);}
});

test('search and learning-path clients use only lightweight system-design summaries',()=>{
 for(const path of ['lib/marketing/command-search.ts','lib/marketing/site.ts','lib/marketing/content-updates.ts','lib/learning-path/path.ts']){
  const source=readFileSync(path,'utf8');assert.ok(source.includes('../system-design/summary'),path);assert.ok(!source.includes('../system-design/catalog'),path);
 }
 const lean=readFileSync('lib/system-design/summary.ts','utf8');
 assert.ok(!lean.includes('./extended-lessons'));assert.ok(!lean.includes('./teaching'));assert.ok(!lean.includes('./media'));
});
