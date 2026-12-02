import {notFound} from 'next/navigation';
import {SiteFrame,Crumbs} from '@/components/marketing/SiteFrame';
import {StructuredData} from '@/components/marketing/StructuredData';
import {PracticeChecker} from '@/components/practice/PracticeChecker';
import {dsaProblems,findDsaProblem} from '@/lib/practice/problems';
import {breadcrumbs,canonicalOrigin,pageMetadata} from '@/lib/marketing/site';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export const generateStaticParams=()=>dsaProblems.map(problem=>({slug:problem.id}));
export async function generateMetadata({params}:Props){
 const problem=findDsaProblem((await params).slug);
 return problem?pageMetadata(problem.title+' — DSA Practice','Solve a JavaScript '+problem.pattern.toLowerCase()+' problem with examples, progressive hints, a worked solution and automatic edge-case checks.','/practice/dsa/'+problem.id):{};
}
export default async function DsaProblem({params}:Props){
 const problem=findDsaProblem((await params).slug);if(!problem)notFound();
 const path='/practice/dsa/'+problem.id,origin=canonicalOrigin();
 const resource={'@context':'https://schema.org','@type':'LearningResource',name:problem.title,description:problem.description,url:origin+path,inLanguage:'en',educationalLevel:problem.difficulty,learningResourceType:'Coding exercise',teaches:problem.pattern,isAccessibleForFree:true,publisher:{'@id':origin+'/#organization'}};
 return <SiteFrame>
  <Crumbs name={problem.title} parent={{label:'DSA practice',href:'/practice/dsa'}}/>
  <StructuredData data={breadcrumbs([{name:'Home',path:'/'},{name:'DSA practice',path:'/practice/dsa'},{name:problem.title,path}])}/>
  {origin&&<StructuredData data={resource}/>}
  <section className="collection-intro"><p>{problem.pattern} · {problem.difficulty} · JavaScript</p><h1>{problem.title}</h1><p>{problem.description}</p></section>
  <PracticeChecker problem={problem}/>
  <section className="product-note"><h2>Keep practising</h2><p><a href="/practice/dsa">Choose another DSA pattern</a> · <a href="/practice/javascript">JavaScript foundations</a> · <a href="/interview-prep/frontend">Frontend interview preparation</a></p></section>
 </SiteFrame>;
}
