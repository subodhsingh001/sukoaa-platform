import {SiteFrame,Crumbs} from '@/components/marketing/SiteFrame';
import {pageMetadata} from '@/lib/marketing/site';
import {genSummaries} from '@/lib/genai/catalog';
import {GenCourseDirectory} from '@/components/genai/CourseDirectory';
import '@/components/genai/genai.css';
export const metadata=pageMetadata('GenAI Engineering Preparation: Models, RAG, Agents and Interviews','Study '+genSummaries.length+' GenAI concepts with animated explainers for RAG, LLMs and circuit breakers, an agentic AI learning path, runnable Python projects and interview practice.','/learn/gen-ai');
export default function GenAICourse(){return <SiteFrame><Crumbs name="GenAI preparation"/><GenCourseDirectory items={genSummaries}/></SiteFrame>;}
