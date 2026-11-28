// The measurement ID is public configuration, not an API key.
export const SUKOAA_MEASUREMENT_ID='G-KS9TT47WR7';
export const ANALYTICS_CONSENT_KEY='sukoaa-analytics-consent-v1';
export const ANALYTICS_PREFERENCES_EVENT='sukoaa-analytics-preferences';
const choiceLifetime=180*24*60*60*1000;
export type AnalyticsChoice='accepted'|'declined'|'unknown';
export type AnalyticsCommand=(...args:unknown[])=>void;
export type AnalyticsPage={location:string;title:string};

export function analyticsHost(hostname:string){return hostname==='www.sukoaa.com'||hostname==='sukoaa.com';}
export function readAnalyticsChoice(value:string|null,now=Date.now()):AnalyticsChoice{
 try{const saved=JSON.parse(value||'null');return saved&&['accepted','declined'].includes(saved.choice)&&typeof saved.at==='number'&&saved.at<=now&&now-saved.at<choiceLifetime?saved.choice:'unknown';}catch{return 'unknown';}
}

const tools=new Set(['javascript','typescript','python','html','html-css','react','react-native','angular','nextjs','sql','json','php','laravel','postgresql','tailwindcss','fastapi','nodejs']);
const frameworks=new Set(['react','nextjs','angular','react-native']);
export function analyticsPage(href:string,allowedPaths:ReadonlySet<string>):AnalyticsPage|null{
 try{
  const url=new URL(href);
  if(url.protocol!=='https:'||!analyticsHost(url.hostname))return null;
  const path=url.pathname;
  if(!allowedPaths.has(path)||/^\/(?:account|admin|api)(?:\/|$)/.test(path))return null;
  // Never forward arbitrary query strings, shared source fragments or project IDs.
  let suffix='';
  if(path==='/workspace'){
   const language=url.searchParams.get('language')||'javascript';
   suffix='?language='+(tools.has(language)?language:'other');
  }else if(path==='/studio'){
   const framework=url.searchParams.get('framework')||'react';
   suffix='?framework='+(frameworks.has(framework)?framework:'other');
  }
  return {location:url.origin+path+suffix,title:'Sukoaa'+(path==='/'?'':' · '+path)};
 }catch{return null;}
}
export function analyticsReferrer(value:string){
 try{const url=new URL(value);return /^https?:$/.test(url.protocol)?url.origin+'/':'';}catch{return '';}
}

export function createAnalyticsTracker(send:AnalyticsCommand,id:string){
 let enabled=false,initialized=false,lastPage='';
 return {
  enable(){enabled=/^G-[A-Z0-9]+$/.test(id);},
  disable(){enabled=false;lastPage='';},
  page(page:AnalyticsPage,referrer=''){
   if(!enabled||lastPage===page.location)return;
   const fields={page_location:page.location,page_title:page.title,page_referrer:lastPage||analyticsReferrer(referrer)};
   if(!initialized){
    send('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   }
   // Keep page fields at global scope so later Run/engagement events use the
   // current page; initial config-scoped values would override future sets.
   send('set',fields);
   if(!initialized){
    send('js',new Date());
    send('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none'});
    initialized=true;
   }
   send('event','page_view',{...fields,send_to:id});
   lastPage=page.location;
  },
  run(surface:string,tool:string){
   if(!enabled||!lastPage||!['workspace','studio','lab'].includes(surface)||!tools.has(tool))return;
   send('event','compiler_run',{surface,tool,send_to:id});
  },
 };
}
export type AnalyticsTracker=ReturnType<typeof createAnalyticsTracker>;
let currentTracker:AnalyticsTracker|undefined;
export function setAnalyticsTracker(tracker:AnalyticsTracker|undefined){currentTracker=tracker;}
// Deliberately accepts no code, project names, filenames, output or arbitrary fields.
export function trackCompilerRun(surface:'workspace'|'studio'|'lab',tool:string){try{currentTracker?.run(surface,tool);}catch{/* Measurement must never interrupt code execution. */}}
