import {DropdownDismissals} from '@/components/layout/DropdownDismissals';
import {AccountSession,AccountNotice} from '@/components/AccountSession';
import type {Metadata} from 'next';import './globals.css';import {canonicalOrigin,indexingEnabled} from '@/lib/marketing/site';import {StructuredData} from '@/components/marketing/StructuredData';
import '@/components/layout/design-system.css';
import '@/components/layout/documentation.css';
import {Suspense} from 'react';
import {WebsiteAnalytics} from '@/components/analytics/WebsiteAnalytics';
import {SUKOAA_MEASUREMENT_ID} from '@/lib/analytics';
import {publicPaths} from '@/lib/marketing/site';
const origin=canonicalOrigin();const verification=process.env.GOOGLE_SITE_VERIFICATION;
export const metadata:Metadata={metadataBase:new URL(origin||'http://localhost:3000'),title:{default:'Sukoaa — Learn by Running Real Code',template:'%s | Sukoaa'},description:'Learn by running real code. Explore Python lessons, coding practice, backend labs and GenAI engineering in your browser.',icons:{icon:[{url:'/brand/approved-favicon.svg',type:'image/svg+xml'}],apple:'/brand/proposed-logo.png'},robots:{index:indexingEnabled(),follow:true},...(verification?{verification:{google:verification}}:{})};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body><DropdownDismissals/><AccountSession><AccountNotice/>{origin&&<StructuredData data={{'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':origin+'/#organization',name:'Sukoaa',url:origin,logo:origin+'/brand/proposed-logo.png',sameAs:['https://github.com/subodhsingh001/sukoaa-platform']},{'@type':'WebSite','@id':origin+'/#website',name:'Sukoaa',url:origin,publisher:{'@id':origin+'/#organization'}}]}}/>}{children}</AccountSession><Suspense fallback={null}><WebsiteAnalytics measurementId={process.env.GOOGLE_ANALYTICS_ID??SUKOAA_MEASUREMENT_ID} paths={publicPaths}/></Suspense></body></html>}
