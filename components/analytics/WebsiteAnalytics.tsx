'use client';
import Script from 'next/script';
import {usePathname,useSearchParams} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {ANALYTICS_CONSENT_KEY,ANALYTICS_PREFERENCES_EVENT,analyticsHost,analyticsPage,createAnalyticsTracker,readAnalyticsChoice,setAnalyticsTracker,type AnalyticsChoice,type AnalyticsCommand,type AnalyticsTracker} from '@/lib/analytics';
import './analytics.css';

type AnalyticsWindow=Window&{dataLayer?:unknown[];gtag?:AnalyticsCommand};
function clearAnalyticsCookies(){
 try{
 for(const part of document.cookie.split(';')){
  const name=part.trim().split('=')[0];if(!/^_ga(?:_|$)/.test(name))continue;
  for(const domain of ['', '; domain='+location.hostname,'; domain=.sukoaa.com'])document.cookie=name+'=; Max-Age=0; path=/'+domain;
 }
 }catch{/* Cookie access can be blocked by browser privacy settings. */}
}

export function AnalyticsPreferences(){return <button type="button" className="analytics-preferences" onClick={()=>window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT))}>Change analytics choice</button>;}

export function WebsiteAnalytics({measurementId,paths}:{measurementId:string;paths:string[]}){
 const pathname=usePathname(),params=useSearchParams();
 const [choice,setChoice]=useState<AnalyticsChoice>('unknown'),[ready,setReady]=useState(false),[show,setShow]=useState(false),[loadTag,setLoadTag]=useState(false);
 const tracker=useRef<AnalyticsTracker|null>(null),allowed=useRef(new Set([...paths,'/workspace','/studio','/native','/labs/nodejs']));
 const query=params.toString();
 const validId=/^G-[A-Z0-9]+$/.test(measurementId);
 useEffect(()=>{
  if(!validId||!analyticsHost(location.hostname)||window.top!==window.self)return;
  const read=()=>{let next:AnalyticsChoice='unknown';try{next=readAnalyticsChoice(localStorage.getItem(ANALYTICS_CONSENT_KEY));}catch{}setChoice(next);setShow(next==='unknown');};
  const open=()=>setShow(true);
  const sync=(event:StorageEvent)=>{if(event.key===ANALYTICS_CONSENT_KEY||event.key===null)read();};
  read();setReady(true);window.addEventListener(ANALYTICS_PREFERENCES_EVENT,open);window.addEventListener('storage',sync);
  return()=>{window.removeEventListener(ANALYTICS_PREFERENCES_EVENT,open);window.removeEventListener('storage',sync);};
 },[validId]);
 useEffect(()=>{
  if(!ready)return;
  const page=analyticsPage(location.origin+pathname+(query?'?'+query:''),allowed.current);
  const win=window as AnalyticsWindow;
  const enabled=choice==='accepted'&&!!page;
  Object.assign(win,{['ga-disable-'+measurementId]:!enabled});
  if(!enabled){tracker.current?.disable();setAnalyticsTracker(undefined);if(choice!=='accepted')clearAnalyticsCookies();return;}
  if(!tracker.current){
   win.dataLayer=win.dataLayer||[];
   // gtag.js expects an arguments object in dataLayer, not a plain array.
   win.gtag=win.gtag||function(){win.dataLayer!.push(arguments);};
   tracker.current=createAnalyticsTracker(win.gtag,measurementId);
  }
  try{tracker.current.enable();tracker.current.page(page!,document.referrer);setAnalyticsTracker(tracker.current);setLoadTag(true);}catch{tracker.current.disable();setAnalyticsTracker(undefined);Object.assign(win,{['ga-disable-'+measurementId]:true});}
 },[ready,choice,measurementId,pathname,query]);
 function choose(next:'accepted'|'declined'){
  if(next==='declined'){
   Object.assign(window,{['ga-disable-'+measurementId]:true});tracker.current?.disable();setAnalyticsTracker(undefined);clearAnalyticsCookies();
  }
  try{localStorage.setItem(ANALYTICS_CONSENT_KEY,JSON.stringify({choice:next,at:Date.now()}));}catch{}
  setChoice(next);setShow(false);
 }
 return <>
  {loadTag&&<Script id="sukoaa-google-analytics" src={'https://www.googletagmanager.com/gtag/js?id='+measurementId} strategy="afterInteractive"/>}
  {ready&&show&&<section className="analytics-choice" aria-label="Optional analytics">
   <div><strong>Help improve Sukoaa</strong><p>Allow Google Analytics to measure page visits and Run actions? Your code and files are excluded. You can change this on the <a href="/privacy#analytics">Privacy page</a>.</p></div>
   <div className="analytics-choice-actions"><button type="button" onClick={()=>choose('declined')}>No thanks</button><button type="button" onClick={()=>choose('accepted')}>Allow analytics</button>{choice!=='unknown'&&<button type="button" onClick={()=>setShow(false)}>Close</button>}</div>
  </section>}
 </>;
}
