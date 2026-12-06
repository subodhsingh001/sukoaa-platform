import {workbenchTools} from '../workbench/catalog';
import {isPubliclyReady} from './availability';
import {toolLandingHref} from './tool-links';

export const dataToolHrefs = new Set<string>(workbenchTools.map(tool => '/tools/' + tool.slug));
export const homeToolsCatalog=[
 {href:'/tools/rxjs',name:'RxJS Playground',category:'Code',desc:'Run Observables, of, map, forkJoin and switchMap with real output, stream timelines and marble tests.',icon:'Rx',color:'pink',status:'Available',tags:['RxJS','rx.js','rx js','Observables','Subjects','Operators','Angular']},
 ...workbenchTools.map(t=>({href:'/tools/'+t.slug,name:t.name,category:t.group,desc:t.description,icon:'{}',color:'green',status:'Available',tags:['No AI','Local files']})),
 {href:'/tools/tool-schema-generator',name:'Tool Schema Generator',category:'Code',desc:'Draft and edit AI tool schemas locally. Review unclear inputs, validate arguments and export JSON for your API.',icon:'{ƒ}',color:'green',status:'Available',tags:['JSON Schema','No AI calls','Local']},
 {href:'/tools/portal-ready',name:'Portal Photo & PDF Fixer',category:'Documents',desc:'Crop, resize and compress photos or signatures, create an A4 PDF, and keep an exam checklist on your device.',icon:'PDF',color:'green',status:'Available',tags:['Photos','PDF','Local']},
 {href:'/tools/json-to-typescript',name:'Types Studio',category:'Code',desc:'Turn JSON into TypeScript interfaces, type aliases and Zod schemas. Merge arrays, infer optional fields and keep your data local.',icon:'TS',color:'purple',status:'Available',tags:['JSON to TS','Zod','No upload']},
 {href:'/interview-prep',name:'Interview Preparation',category:'Code',desc:'Study GenAI and Frontend interview questions, review reference answers and rehearse project explanations.',icon:'interview',color:'green',status:'Available',tags:['GenAI','Frontend']},
 {href:'/play',name:'Play & Learn',category:'Code',desc:'Predict output, order code, find bugs and solve practical CSS, SQL and API challenges. Guest progress stays on your device.',icon:'play',color:'green',status:'Available',tags:['Games','Learning']},
 {href:'/demo-api',name:'Sukoaa Demo API',category:'Code',desc:'Fictional users, products and posts for prototypes. Try pagination, error scenarios and simulated writes.',icon:'API',color:'green',status:'Available',tags:['REST','Fake data','Docs']},
 {href:'/tools/json-studio',name:'JSON Studio',category:'Code',desc:'Format, validate and compare JSON locally. Explore nested values and copy their paths.',icon:'{}',color:'green',status:'Available',tags:['JSON','Compare','Local']},
 {href:'/tools/regex',name:'Regex Playground',category:'Code',desc:'Test expressions, highlight matches and inspect capture groups in a bounded browser worker.',icon:'.*',color:'green',status:'Available',tags:['Regex','Text','Local']},
 {href:'/tools/text-compare',name:'Text Compare',category:'Write',desc:'Compare text line by line with additions, removals and optional whitespace handling.',icon:'±',color:'green',status:'Available',tags:['Diff','Text','Local']},
 {href:'/tools/notepad',name:'Online Notepad',category:'Write',desc:'Write, organize and recover notes. Local autosave, Markdown preview, snapshots and portable backups without sign-in.',icon:'N',color:'green',status:'Available',tags:['Notes','Markdown','Local autosave']},
 {href:'/studio?framework=angular',name:'Angular Project Studio',category:'Code',desc:'Build Angular 22 projects with templates, modules, signals, npm libraries and live preview. Browser runtime requirements apply.',icon:'A',color:'pink',status:'Available',tags:['Angular 22','CLI','Files']},
 {"href": "/workspace?language=c", "name": "C Compiler", "category": "Code", "desc": "Write C with standard-library imports, input and error locations. Execution requires runner setup and sign-in.", "icon": "C", "color": "blue", "status": "Needs runner", "tags": ["C", "Isolated runner", "Sign-in"]},
 {"href": "/workspace?language=cpp", "name": "C++ Compiler", "category": "Code", "desc": "Write C++ with standard-library imports, input and error locations. Execution requires runner setup and sign-in.", "icon": "C++", "color": "blue", "status": "Needs runner", "tags": ["C++", "Isolated runner", "Sign-in"]},
 {"href": "/workspace?language=rust", "name": "Rust Compiler", "category": "Code", "desc": "Write Rust with standard-library imports, input and error locations. Execution requires runner setup and sign-in.", "icon": "Rs", "color": "blue", "status": "Needs runner", "tags": ["Rust", "Isolated runner", "Sign-in"]},
 {"href": "/workspace?language=csharp", "name": "C# Compiler", "category": "Code", "desc": "Write C# with standard-library imports, input and error locations. Execution requires runner setup and sign-in.", "icon": "C#", "color": "blue", "status": "Needs runner", "tags": ["C#", "Isolated runner", "Sign-in"]},
 {"href": "/workspace?language=java", "name": "Java Compiler", "category": "Code", "desc": "Write Java with standard-library imports, input and error locations. Execution requires runner setup and sign-in.", "icon": "Jv", "color": "blue", "status": "Needs runner", "tags": ["Java", "Isolated runner", "Sign-in"]},

 {href:'/native',name:'React Native Playground',category:'Code',desc:'Edit React Native files and run a local web preview. Optional Expo mode supports phone testing.',icon:'RN',color:'blue',status:'Available',tags:['React Native','Web preview','TSX']},
 {href:'/workspace?language=python',name:'Python Playground',category:'Code',desc:'Run Python in your browser with standard input, console output and error locations. No account or local installation needed.',icon:'Py',color:'blue',status:'Available',tags:['Python','Browser runtime','No setup']},
 {href:'/workspace?language=sql',name:'SQL Playground',category:'Code',desc:'Create tables, run SQLite queries and explore results locally. No database server or sign-in needed.',icon:'terminal',color:'blue',status:'Available',tags:['SQLite','SQL','No setup']},
 {href:'/workspace?language=json',name:'JSON Validator',category:'Code',desc:'Validate JSON, locate syntax errors and read a neatly formatted result in your browser.',icon:'</>',color:'purple',status:'Available',tags:['JSON','Formatting','No setup']},
 {href:'/workspace?language=javascript',name:'JavaScript Playground',category:'Code',desc:'Run JavaScript in an isolated browser worker. Read console output and jump to error locations.',icon:'JS',color:'yellow',status:'Available',tags:['JavaScript','No setup']},
 {href:'/workspace?language=html',name:'HTML & CSS Studio',category:'Code',desc:'Edit HTML and CSS and inspect the result in a side-by-side browser preview.',icon:'</>',color:'orange',status:'Available',tags:['HTML','CSS','Live preview']},
 {href:'/studio?framework=react',name:'React Project Studio',category:'Code',desc:'Build React projects with files, folders, imports, preview and console.',icon:'react',color:'blue',status:'Available',tags:['React','TSX','Files']},
 {href:'/studio?framework=nextjs',name:'Next.js Project Studio',category:'Code',desc:'Try a Next.js project with a browser Node runtime and terminal. Runtime requirements apply.',icon:'N',color:'green',status:'Available',tags:['Next.js','Node','Files']},
 {href:'/workspace?language=typescript',name:'TypeScript Playground',category:'Code',desc:'Transpile TypeScript and inspect console output with source error locations.',icon:'TS',color:'blue',status:'Available',tags:['TypeScript','Console']}
].filter(tool=>isPubliclyReady(toolLandingHref(tool.href)));
const displayOrder=['JavaScript Playground','Python Playground','HTML & CSS Studio','React Project Studio','Angular Project Studio','Next.js Project Studio','React Native Playground','TypeScript Playground','RxJS Playground','SQL Playground','JSON Validator','C Compiler','C++ Compiler','Rust Compiler','C# Compiler','Java Compiler'];
homeToolsCatalog.sort((a,b)=>(displayOrder.includes(a.name)?displayOrder.indexOf(a.name):99)-(displayOrder.includes(b.name)?displayOrder.indexOf(b.name):99));

export type HomeTool = (typeof homeToolsCatalog)[number];
export function filterHomeTools(items: readonly HomeTool[], options: {query: string; category: string; onlySaved: boolean; saved: readonly string[]}) {
 const query = options.query.trim().toLowerCase();
 return items.filter(tool =>
  (options.category === 'All tools' || tool.category === options.category || (options.category === 'Data' && dataToolHrefs.has(tool.href))) &&
  (!options.onlySaved || options.saved.includes(tool.name)) &&
  (tool.name + ' ' + tool.desc + ' ' + tool.tags.join(' ')).toLowerCase().includes(query));
}
