export function fastapiProject(data){
 const entry=data.entry||'main.py',input=data.files||{[entry]:data.source};
 const safe=path=>typeof path==='string'&&path.length<=180&&/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:py|json|txt)$/.test(path);
 if(!safe(entry)||!entry.endsWith('.py'))throw Error('Choose a Python entry file, for example main.py or app/main.py.');
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Use a project containing text files.');
 const entries=Object.entries(input).sort(([a],[b])=>a.localeCompare(b));
 if(!entries.length||entries.length>40)throw Error('Use 1–40 project files.');
 let size=0;
 for(const [path,text]of entries){if(!safe(path)||typeof text!=='string')throw Error('Use relative .py, .json or .txt files; parent paths and hidden files are not allowed.');size+=text.length;}
 if(size>100000)throw Error('Keep the project under 100,000 characters.');
 if(!Object.hasOwn(input,entry))throw Error('The selected entry file is missing.');
 return {entry,entries,signature:JSON.stringify([entry,entries])};
}
