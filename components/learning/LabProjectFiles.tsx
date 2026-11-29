'use client';
import {FileCode,Folder} from 'lucide-react';
type Node={path?:string;children:Map<string,Node>};
export function LabProjectFiles({paths,active,onSelect}:{paths:string[];active:string;onSelect:(path:string)=>void}){
 const root:Node={children:new Map()};
 for(const path of paths){let parent=root;const parts=path.split('/');parts.forEach((part,index)=>{let node=parent.children.get(part);if(!node){node={children:new Map()};parent.children.set(part,node);}if(index===parts.length-1)node.path=path;parent=node;});}
 function items(node:Node):React.ReactNode{return <ul>{[...node.children].sort(([a,x],[b,y])=>Number(!x.children.size)-Number(!y.children.size)||a.localeCompare(b)).map(([name,child])=><li key={name}>{child.children.size?<details open><summary><Folder size={14} aria-hidden="true"/> {name}</summary>{items(child)}</details>:<button type="button" aria-current={child.path===active?'true':undefined} title={child.path} data-compiler-menu-close onClick={()=>onSelect(child.path!)}><FileCode size={14} aria-hidden="true"/> {name}</button>}</li>)}</ul>;}
 return <div className="lab-project-files" aria-label="Project files">{items(root)}</div>;
}
