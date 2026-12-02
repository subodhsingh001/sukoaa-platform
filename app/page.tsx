import Home from '@/components/Home';
import {pageMetadata} from '@/lib/marketing/site';
import {homeTitle,homeDescription,homeFaqs} from '@/lib/marketing/home-content';
import {StructuredData} from '@/components/marketing/StructuredData';
import {activities} from '@/lib/play/catalog';
import {questions} from '@/lib/interview/catalog';
const baseMetadata = pageMetadata(homeTitle,homeDescription,'/');
export const metadata = {...baseMetadata,title:{absolute:homeTitle}};
export default function Page(){return <><StructuredData data={{'@context':'https://schema.org','@type':'FAQPage',mainEntity:homeFaqs.map(item=>({'@type':'Question',name:item.q,acceptedAnswer:{'@type':'Answer',text:item.a}}))}}/><Home stats={{activities:activities.length,interviewQuestions:questions.length}}/></>}
