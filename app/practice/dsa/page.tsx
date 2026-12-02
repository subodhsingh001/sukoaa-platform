import {SiteFrame,Crumbs} from '@/components/marketing/SiteFrame';
import {StructuredData} from '@/components/marketing/StructuredData';
import {ProblemDirectory} from '@/components/practice/ProblemDirectory';
import {dsaProblems} from '@/lib/practice/problems';
import {breadcrumbs,canonicalOrigin,pageMetadata} from '@/lib/marketing/site';
export const metadata=pageMetadata('DSA Pattern Practice with JavaScript Code Checks','Solve original JavaScript problems using maps, two pointers, sliding windows, prefix sums, stacks and binary search. Run samples and edge-case checks.','/practice/dsa');
export default function DsaPractice(){
 const origin=canonicalOrigin();
 const collection={
  '@context':'https://schema.org','@type':'CollectionPage',name:'DSA pattern practice',url:origin+'/practice/dsa',
  mainEntity:{'@type':'ItemList',numberOfItems:dsaProblems.length,itemListElement:dsaProblems.map((problem,index)=>({'@type':'ListItem',position:index+1,name:problem.title,url:origin+'/practice/dsa/'+problem.id}))},
 };
 return <SiteFrame>
  <Crumbs name="DSA pattern practice" parent={{label:'Coding practice',href:'/practice'}}/>
  <StructuredData data={breadcrumbs([{name:'Home',path:'/'},{name:'Coding practice',path:'/practice'},{name:'DSA pattern practice',path:'/practice/dsa'}])}/>
  {origin&&<StructuredData data={collection}/>}
  <section className="collection-intro">
   <h1>DSA pattern practice</h1>
   <p>Build confidence with {dsaProblems.length} original JavaScript problems. Choose a pattern, trace the samples, then write a function and run the checks. Each problem includes progressive hints and a worked solution.</p>
   <p>Start with set membership or hash maps. Try sliding windows, prefix sums, stacks and binary search after you are comfortable with arrays and functions. Checks compare results; they do not measure complexity or certify interview readiness.</p>
   <a className="product-button light" href="/practice/javascript">Practise JavaScript basics first</a>
  </section>
  <ProblemDirectory/>
 </SiteFrame>;
}
