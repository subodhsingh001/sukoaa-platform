import test from 'node:test';
import assert from 'node:assert/strict';
import {SUKOAA_MEASUREMENT_ID,analyticsHost,analyticsPage,analyticsReferrer,readAnalyticsChoice,createAnalyticsTracker,setAnalyticsTracker,trackCompilerRun} from '../lib/analytics';

const paths=new Set(['/','/tools/python','/workspace','/studio','/privacy','/account','/admin','/api/projects']);
const home=analyticsPage('https://www.sukoaa.com/',paths)!;
function recorder(id=SUKOAA_MEASUREMENT_ID){const commands:unknown[][]=[];return {commands,tracker:createAnalyticsTracker((...args)=>commands.push(args),id)};}
function events(commands:unknown[][],name:string){return commands.filter(c=>c[0]==='event'&&c[1]===name);}

test('analytics accepts only the production site and known public routes',()=>{
 assert.equal(analyticsHost('www.sukoaa.com'),true);
 for(const host of ['localhost','sukoaa-platform-silk.vercel.app','www.sukoaa.com.evil.test'])assert.equal(analyticsHost(host),false);
 for(const href of ['http://www.sukoaa.com/','https://localhost/','https://evil.test/','https://www.sukoaa.com/account?token=secret','https://www.sukoaa.com/admin','https://www.sukoaa.com/api/projects','https://www.sukoaa.com/private-project-name','invalid'])assert.equal(analyticsPage(href,paths),null,href);
});
test('analytics removes source, search terms, project IDs and share fragments from page data',()=>{
 const page=analyticsPage('https://www.sukoaa.com/workspace?language=python&code=SECRET&project=private&token=secret#s=SOURCE',paths)!;
 assert.equal(page.location,'https://www.sukoaa.com/workspace?language=python');
 assert.equal(analyticsPage('https://www.sukoaa.com/studio?framework=react-native&name=private',paths)?.location,'https://www.sukoaa.com/studio?framework=react-native');
 assert.equal(analyticsPage('https://www.sukoaa.com/tools/python?q=PRIVATE#SECRET',paths)?.location,'https://www.sukoaa.com/tools/python');
 assert.equal(analyticsPage('https://www.sukoaa.com/workspace?language=private-name',paths)?.location,'https://www.sukoaa.com/workspace?language=other');
 assert.equal(analyticsReferrer('https://example.test/private?token=secret#secret'),'https://example.test/');
 assert.equal(analyticsReferrer('javascript:secret'),'');
 assert.equal(analyticsPage('https://www.sukoaa.com/workspace',paths)?.location,analyticsPage('https://www.sukoaa.com/workspace?language=javascript',paths)?.location);
});
test('analytics choices expire and malformed or future values stay unconsented',()=>{
 const now=2e12;
 assert.equal(readAnalyticsChoice(JSON.stringify({choice:'accepted',at:now-1000}),now),'accepted');
 assert.equal(readAnalyticsChoice(JSON.stringify({choice:'declined',at:now-1000}),now),'declined');
 for(const value of [null,'bad','{}',JSON.stringify({choice:'accepted',at:now+1}),JSON.stringify({choice:'accepted',at:now-181*86400000}),JSON.stringify({choice:'other',at:now})])assert.equal(readAnalyticsChoice(value,now),'unknown');
});
test('analytics emits nothing before enablement, after withdrawal or with an invalid ID',()=>{
 const {tracker,commands}=recorder();tracker.page(home);tracker.run('workspace','python');assert.equal(commands.length,0);
 tracker.enable();tracker.page(home);tracker.disable();const length=commands.length;tracker.page(home);tracker.run('workspace','python');assert.equal(commands.length,length);
 const invalid=recorder('not-an-id');invalid.tracker.enable();invalid.tracker.page(home);assert.equal(invalid.commands.length,0);
});
test('analytics initializes once and counts a page once while retaining return visits',()=>{
 const {tracker,commands}=recorder();tracker.enable();tracker.page(home,'https://search.example/results?q=private');tracker.page(home);
 assert.equal(events(commands,'page_view').length,1);
 const config=commands.find(c=>c[0]==='config')![2] as Record<string,unknown>;
 assert.equal(config.send_page_view,false);assert.equal(config.allow_google_signals,false);assert.equal(config.allow_ad_personalization_signals,false);
 assert.equal(config.page_location,undefined,'Initial config must not override later page-location updates');
 const second=analyticsPage('https://www.sukoaa.com/tools/python',paths)!;tracker.page(second);tracker.page(home);
 assert.equal(events(commands,'page_view').length,3);
 assert.equal(commands.filter(c=>c[0]==='config').length,1);
 assert.equal((events(commands,'page_view')[0][2] as Record<string,unknown>).page_referrer,'https://search.example/');
 assert.equal((events(commands,'page_view')[1][2] as Record<string,unknown>).page_referrer,home.location);
 tracker.disable();tracker.enable();tracker.page(home);assert.equal(events(commands,'page_view').length,4);
});
test('Run events contain only allowed workspace and tool labels, never arbitrary payloads',()=>{
 const {tracker,commands}=recorder();tracker.enable();tracker.run('workspace','python');assert.equal(events(commands,'compiler_run').length,0);
 tracker.page(home);tracker.run('workspace','python');tracker.run('studio','nextjs');tracker.run('lab','nodejs');
 tracker.run('private-project','python');tracker.run('workspace','console.log(secret)');tracker.run('workspace','java');
 assert.deepEqual(events(commands,'compiler_run').map(c=>c[2]),[
  {surface:'workspace',tool:'python',send_to:SUKOAA_MEASUREMENT_ID},
  {surface:'studio',tool:'nextjs',send_to:SUKOAA_MEASUREMENT_ID},
  {surface:'lab',tool:'nodejs',send_to:SUKOAA_MEASUREMENT_ID},
 ]);
});
test('an analytics transport failure cannot block the compiler Run handler',()=>{
 const tracker=createAnalyticsTracker(()=>{throw Error('Blocked analytics transport');},SUKOAA_MEASUREMENT_ID);
 setAnalyticsTracker({...tracker,run(){throw Error('Blocked analytics transport');}});
 try{assert.doesNotThrow(()=>trackCompilerRun('workspace','python'));}finally{setAnalyticsTracker(undefined);}
});
