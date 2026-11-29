'use client';
import {useEffect,useState} from 'react';
import {pythonExampleLink} from '@/lib/python-course/example-link';
import type {PythonExample} from '@/lib/python-course/types';
export function CopyCode({code,label='Copy code'}:{code:string;label?:string}){
 const [notice,setNotice]=useState('');
 async function copy(){try{await navigator.clipboard.writeText(code);setNotice('Copied.');}catch{setNotice('Copy unavailable. Select and copy the code below.');}}
 return <div className="py-copy"><button type="button" onClick={copy}>{label}</button><span role="status">{notice}</span></div>;
}
export function ExampleCard({example,id}:{example:PythonExample;id?:string}){
 const [url,setUrl]=useState<string|undefined>();const [notice,setNotice]=useState('');
 useEffect(()=>{let active=true;void pythonExampleLink(example).then(value=>{if(active)setUrl(value);}).catch(()=>{if(active)setNotice('Use Copy code to open this example manually.');});return()=>{active=false;};},[example]);
 const label=example.mode==='local'?'Local Python project':example.mode==='python-http'?'Python playground · demo API access needed':example.mode==='fastapi'?'FastAPI lab or local server':'Python playground · no network needed';
 return <article className="py-example" id={id}><header><span className="py-tag">{label}</span><h3>{example.title}</h3><p>{example.explanation}</p></header>
 {example.files.map(file=><div className="py-source" key={file.name}><div className="py-code-heading"><strong>{file.name}</strong><CopyCode code={file.code} label={'Copy '+file.name}/></div><pre tabIndex={0} aria-label={file.name+' source code'}><code>{file.code||'# This file is intentionally empty.\n'}</code></pre></div>)}
 {example.commands&&<div className="py-commands"><h4>Run from the project folder</h4>{example.commands.map(command=><details key={command.label}><summary>{command.label}</summary><p>Run these terminal commands, one line at a time.</p><CopyCode code={command.code} label={'Copy '+command.label+' commands'}/><pre tabIndex={0} aria-label={command.label+' commands'}><code>{command.code}</code></pre></details>)}</div>}
 {example.stdin!==undefined&&<div className="py-output"><h4>Input (one answer per line)</h4><pre tabIndex={0}><code>{example.stdin}</code></pre><p>This input is prefilled when you open the playground example.</p></div>}
 {example.output!==undefined&&<div className="py-output"><h4>{example.mode==='fastapi'||example.mode==='python-http'?'Example successful responses':'Expected output'}</h4><pre tabIndex={0}><code>{example.output}</code></pre></div>}
 {example.outputNote&&<p className="py-note">{example.outputNote}</p>}
 {example.notes.length>0&&<ul>{example.notes.map(note=><li key={note}>{note}</li>)}</ul>}
 {example.mode!=='local'&&<div className="py-example-actions">{url?<a href={url} target="_blank" rel="noopener noreferrer">{example.mode==='fastapi'?'Open project in FastAPI lab':'Open in Python playground'}<span className="py-sr-only"> (new tab)</span></a>:<span>{notice||'Preparing playground link…'}</span>}<p>Opens in a new tab. Press Run when ready.{example.mode==='python-http'?' Enable demo API access in Options first.':''}</p></div>}
 </article>;
}
