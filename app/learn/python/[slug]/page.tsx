import {notFound} from 'next/navigation';
import {SiteFrame,Crumbs} from '@/components/marketing/SiteFrame';
import {StructuredData} from '@/components/marketing/StructuredData';
import {breadcrumbs,pageMetadata} from '@/lib/marketing/site';
import {getPythonSummary,pythonHref,pythonSummaries} from '@/lib/python-course/catalog';
import {getPythonLesson} from '@/lib/python-course/content';
import {PathBanner} from '@/components/learning-path/PathBanner';
import {PythonLesson} from '@/components/python-course/PythonLesson';
import '@/components/python-course/python-course.css';
export const dynamicParams=false;
export function generateStaticParams(){return pythonSummaries.map(({id})=>({slug:id}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const item=getPythonSummary(slug);return item?pageMetadata(item.title+' | Python Tutorial',item.description,pythonHref(item.id)):{};}
export default async function PythonLessonPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const lesson=getPythonLesson(slug),summary=getPythonSummary(slug);if(!lesson||!summary)notFound();const crumbs=breadcrumbs([{name:'Home',path:'/'},{name:'Python tutorial',path:'/learn/python'},{name:summary.title,path:pythonHref(slug)}]);return <SiteFrame><Crumbs name={summary.title} parent={{label:'Python tutorial',href:'/learn/python'}}/><PathBanner course="python" id={slug}/>{crumbs&&<StructuredData data={crumbs}/>}<PythonLesson lesson={lesson} summary={summary}/></SiteFrame>;}
