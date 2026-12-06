'use client';
import {homeHeading,homeFaqs,learningGoals} from '@/lib/marketing/home-content';
import {homeToolsCatalog as tools, dataToolHrefs, filterHomeTools} from '@/lib/marketing/home-tools';
import {learningModules} from '@/lib/learning/modules';
import {useAccount} from '@/components/AccountSession';
import {toolLandingHref} from '@/lib/marketing/tool-links';
import {SiteHeader} from '@/components/layout/SiteHeader';
import {SiteFooter} from '@/components/layout/SiteFooter';
import './home-extra.css';
import {HomeIntroVisual} from './HomeIntroVisual';
import {useState,useEffect} from 'react';
import {Search,Globe,Code2,Puzzle,Bookmark,ChevronDown,Play,FileCode2,Terminal,BookOpen,FileText,Atom,FileJson,Regex,Diff,Workflow} from 'lucide-react';
type HomeStats = {activities: number; interviewQuestions: number};
function ToolIcon({name}: {name: string}) {
 const Icon = ({browser:Globe,pdf:FileText,reply:Puzzle,terminal:Terminal,interview:BookOpen,play:Play,react:Atom,'{}':FileJson,'</>':Code2,'.*':Regex,'±':Diff,'{ƒ}':Workflow} as Record<string,typeof Code2>)[name] || FileCode2;
 return <Icon size={22} aria-hidden="true"/>;
}
export default function Home({stats}: {stats: HomeStats}){
 const {user,loading:accountLoading}=useAccount();
 const [category,setCategory]=useState('All tools'),[query,setQuery]=useState(''),[saved,setSaved]=useState<string[]>([]),[onlySaved,setOnlySaved]=useState(false),[faq,setFaq]=useState<number|null>(0);
 useEffect(()=>{try{setSaved(JSON.parse(localStorage.getItem('sukoaa-favorites')||'[]'))}catch{}},[]);
 function favorite(name:string){const next=saved.includes(name)?saved.filter(x=>x!==name):[...saved,name];setSaved(next);localStorage.setItem('sukoaa-favorites',JSON.stringify(next))}
 const homeTools=tools.map(tool=>tool.name==='Interview Preparation'?{...tool,desc:`Study ${stats.interviewQuestions} GenAI and Frontend questions, review reference answers and rehearse project explanations.`,tags:[...tool.tags,`${stats.interviewQuestions} questions`]}:tool.name==='Play & Learn'?{...tool,tags:[...tool.tags,`${stats.activities} activities`]}:tool);
 const filtered=filterHomeTools(homeTools,{query,category,onlySaved,saved});
 return <>
 <SiteHeader/>
 <main id="main-content" tabIndex={-1} className="home-page">
  <section className="home-intro" aria-labelledby="home-title">
   <div className="home-intro-copy">
   <h1 id="home-title">{homeHeading}</h1>
   <p>Start with a short lesson, run its example and change one thing. Learn Python, practise JavaScript and SQL, or explore backend and GenAI engineering. Browser playgrounds work without an account.</p>
   <div className="home-intro-actions"><a className="home-primary" href="#start-here">Find your starting point</a><a href="/workspace?language=javascript">Try JavaScript now</a></div>
   {!accountLoading && user && <p className="home-session">You’re signed in. <a href="/workspace?language=javascript">Open your workspace</a>.</p>}
   </div>
   <HomeIntroVisual/>
  </section>
  <section id="start-here" className="home-section" aria-labelledby="home-start-title">
   <h2 id="home-start-title">Start here: choose your goal</h2>
   <p>Pick a path that matches what you want to learn. You can start without signing in.</p>
   <div className="home-goals">{learningGoals.map(goal=><article key={goal.title}><h3>{goal.title}</h3><p>{goal.description}</p><div className="home-goal-links">{goal.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div></article>)}</div>
  </section>
  <section id="tools" className="home-directory" aria-labelledby="home-tools-title">
   <div className="home-section-heading"><h2 id="home-tools-title">Tools</h2><a href="/tools">All tool guides</a></div>
   <div className="home-filters">
    <div className="home-categories" role="group" aria-label="Filter tools by category">{['All tools','Code','Data','Images','Write','Documents'].filter(c=>c==='All tools'||homeTools.some(t=>t.category===c||(c==='Data'&&dataToolHrefs.has(t.href)))).map(c=><button aria-pressed={category===c} onClick={()=>setCategory(c)} key={c}>{c}{c==='All tools'&&<span className="home-count">{homeTools.length}</span>}</button>)}</div>
    <div className="home-search-row"><div className="home-search" role="search"><Search size={18} aria-hidden="true"/><input aria-label="Search tools" placeholder="Search tools" value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="home-saved-filter" aria-label="Show saved tools" title="Show saved tools" aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}><Bookmark size={18} aria-hidden="true"/>Saved</button></div>
   </div>
   <p className="home-results" role="status">{filtered.length} {filtered.length===1?'tool':'tools'}{onlySaved?' in your saved list':''}{category!=='All tools'?` in ${category}`:''}{query?` matching “${query}”`:''}</p>
   <div className="home-tool-grid">{filtered.map(t=><article className="home-tool-card" key={t.name}>
    <div className="home-card-heading"><span className="home-tool-icon"><ToolIcon name={t.icon}/></span>{t.status!=='Available'&&<span className="home-status">{t.status}</span>}<button className="home-save-tool" aria-label={(saved.includes(t.name)?'Unsave ':'Save ')+t.name} aria-pressed={saved.includes(t.name)} onClick={()=>favorite(t.name)}><Bookmark size={18} fill={saved.includes(t.name)?'currentColor':'none'} aria-hidden="true"/></button></div>
    <h3><a href={toolLandingHref(t.href)}>{t.name}</a></h3><p>{t.desc}</p>
    <ul className="home-tool-tags" aria-label={`${t.name} details`}>{t.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
    <a className="home-tool-launch" aria-label={'Open '+t.name} href={toolLandingHref(t.href)}>Open {t.name}</a>
   </article>)}</div>
   {filtered.length===0&&<div className="home-empty"><h3>No tools found</h3><p>Change your search or reset the filters.</p><button className="home-secondary" onClick={()=>{setQuery('');setOnlySaved(false);setCategory('All tools')}}>Reset filters</button></div>}
   <p className="home-directory-note">Saved tools stay in this browser. <a href="#roadmap">Check runtime requirements</a> before opening a project studio.</p>
  </section>
  <section className="home-section" id="learning-tracks" aria-labelledby="home-learning-title">
   <div className="home-section-heading"><h2 id="home-learning-title">Backend and database practice</h2><a href="/play">All Play &amp; Learn activities</a></div>
   <p>{learningModules.length} technology tracks include exercises and browser labs. Download a local starter when you need external services or custom packages.</p>
   <div className="home-learning-grid">{learningModules.map(m=><article key={m.id}><div className="home-learning-title"><h3><a href={m.lab}>{m.name}</a></h3>{m.id==='nodejs'&&<span className="home-status">Experimental</span>}</div><p>{m.description}</p><div className="home-learning-actions"><a href={m.lab}>Open {m.name} compiler</a><a href={'/play/tracks/'+m.id}>{m.name} exercises</a></div></article>)}</div>
  </section>
  <section className="home-section home-example" aria-labelledby="home-example-title">
   <div><h2 id="home-example-title">Run a JavaScript example</h2><p>This function returns a string and prints it to the console. Open the compiler to edit and run the code.</p><a href="/workspace?language=javascript">Open JavaScript compiler</a></div>
   <div><pre aria-label="JavaScript example"><code>{`function makeSomething() {\n  return 'Something wonderful.';\n}\n\nconsole.log(makeSomething());`}</code></pre><p className="home-example-output">Console output: <code>Something wonderful.</code></p></div>
  </section>
  <section id="why" className="home-section" aria-labelledby="home-how-title">
   <h2 id="home-how-title">How Sukoaa works</h2>
   <dl className="home-facts"><div><dt>Execute code</dt><dd>Browser playgrounds run supported code in workers or isolated previews. Project studios have their own runtime requirements.</dd></div><div><dt>Save your work</dt><dd>Use Save local or export a file before leaving an editor. Sign in to use cloud project saves when available.</dd></div><div><dt>Choose external access</dt><dd>Some tools download runtime packages or contact external APIs when you enable the relevant action. <a href="/privacy">Read the privacy policy</a> for these data flows.</dd></div></dl>
  </section>
  <section id="more" className="home-section" aria-labelledby="home-more-title">
   <h2 id="home-more-title">Backend, database and AI learning tools</h2><p>Use the matching lab or utility to inspect a query, request or model prompt. Each page explains its supported features and limits.</p>
   <div className="home-resource-grid">{[['/learn/sql','SQL & PostgreSQL tutorial','Learn real-world queries, joins, transactions and optimization with animations, captioned videos and interview scenarios.'],['/learn/python','Python tutorial for beginners','Learn core Python with simple visuals, runnable examples, everyday functions and three project tracks.'],['/learn/gen-ai','GenAI engineering preparation','Study models, RAG, agents and circuit breakers with animated explanations, coding tasks and interview practice.'],['/learn/system-design','System design tutorials','Study 25 concepts with narrated animations, worked examples and interview practice.'],['/labs/php','PHP online compiler','Run PHP 8.3 with includes and request testing.'],['/labs/laravel','Laravel playground','Test supported routes, JSON responses and validation without Composer.'],['/labs/postgresql','PostgreSQL compiler','Run PostgreSQL queries with PGlite in a disposable browser database.'],['/labs/tailwindcss','Tailwind CSS playground','Compile CSS utilities and inspect responsive previews.'],['/labs/fastapi','FastAPI playground','Test supported Python APIs and validation errors.'],['/tools/rag-playground','RAG playground','Inspect chunking, embeddings, retrieval and the final prompt.'],['/tools/token-counter','LLM token counter','Count tokens with supported GPT encodings and estimate cost.'],['/demo-api','Free demo API','Test REST, GraphQL and simulated streaming chat responses.']].map(([href,title,description])=><article key={href}><h3><a href={href}>{title}</a></h3><p>{description}</p></article>)}</div>
  </section>
  <section id="roadmap" className="home-section" aria-labelledby="home-requirements-title">
   <h2 id="home-requirements-title">What runs in your browser</h2>
   <div className="home-table-scroll" role="region" aria-label="Runtime requirements" tabIndex={0}><table className="home-runtime-table"><thead><tr><th scope="col">Environment</th><th scope="col">What to expect</th></tr></thead><tbody>
    <tr><th scope="row">Browser playgrounds</th><td>JavaScript, TypeScript, Python, HTML/CSS, SQL and JSON work without sign-in. PHP, Laravel, PostgreSQL, Tailwind CSS and FastAPI have dedicated labs with stated compatibility limits.</td></tr>
    <tr><th scope="row">Project Studio</th><td>React and React Native Web support multi-file projects and local previews. Angular and Next.js download project packages and need a compatible browser Node runtime.</td></tr>
    <tr><th scope="row">AI learning tools</th><td>Count tokens and explore RAG retrieval in your browser. Embedding mode downloads a model. To generate an answer, connect an external provider with your own API key in the RAG playground.</td></tr>
   </tbody></table></div>
  </section>
  <section className="home-section home-faq" aria-labelledby="home-faq-title">
   <h2 id="home-faq-title">Frequently asked questions</h2>
   <div>{homeFaqs.map((item,i)=><article key={item.q}><h3><button aria-expanded={faq===i} aria-controls={'home-faq-'+i} onClick={()=>setFaq(faq===i?null:i)}>{item.q}<ChevronDown size={18} aria-hidden="true" style={{transform:faq===i?'rotate(180deg)':''}}/></button></h3><p id={'home-faq-'+i} hidden={faq!==i}>{item.a}</p></article>)}</div>
  </section>
  <section className="home-section home-practice" aria-labelledby="home-practice-title">
   <h2 id="home-practice-title">Keep learning with coding practice</h2><p>Run JavaScript or Python online, try HTML/CSS previews, or explore React projects. Practise arrays, Python dictionaries, typed functions and SQL queries with examples and expected output.</p>
   <p><a href="/practice">Explore practice exercises</a></p>
   <nav aria-label="Coding tool guides">{[['/interview-prep','GenAI & Frontend interview preparation'],['/tools/python','Run Python online'],['/tools/javascript','JavaScript console playground'],['/tools/typescript','TypeScript playground'],['/tools/sql','Practise SQLite queries'],['/tools/json','Validate JSON'],['/tools/html-css','HTML and CSS live preview'],['/tools/react','React project playground'],['/tools/react-native','React Native web preview'],['/tools','Browse all coding tools']].map(([href,label])=><a key={href} href={href}>{label}</a>)}</nav>
   <p className="home-back-link"><a href="#tools">Back to tools</a></p>
  </section>
 </main><SiteFooter/>

 </>
}
