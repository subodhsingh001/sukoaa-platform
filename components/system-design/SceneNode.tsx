import { Activity, Archive, ArrowLeftRight, BookOpen, Boxes, CheckCheck, Clock3, Cloud, Database, FileText, Globe2, HardDrive, KeyRound, Layers3, ListOrdered, Monitor, Network, Search, Server, ShieldCheck, Users, Workflow } from 'lucide-react';

// Meaningful, locally rendered vector illustrations. No image requests or 3D runtime.
function symbol(name: string) {
  if (/app.*replica|replica [ab]$|ready [ab]$/i.test(name)) return Server;
  if (/database|\bdb\b|primary|replica|authority|stock|history|store|snapshot/i.test(name)) return Database;
  if (/queue|channel|log$|inbox/i.test(name)) return ListOrdered;
  if (/cache|cdn|edge/i.test(name)) return Layers3;
  if (/browser|device|client|editor/i.test(name)) return Monitor;
  if (/user|visitor|customer|buyer|rider|guest|bidder|reader|sender|consumer/i.test(name)) return Users;
  if (/balance|router|gateway|proxy|resolver|dns|discovery|endpoint/i.test(name)) return Network;
  if (/metric|trace|measure|telemetry|slo|sli/i.test(name)) return Activity;
  if (/secret|identity|auth|key/i.test(name)) return KeyRound;
  if (/policy|guard|valid|test|readiness/i.test(name)) return ShieldCheck;
  if (/object|backup|archive|wal/i.test(name)) return Archive;
  if (/file|document|schema|bytes|contract/i.test(name)) return FileText;
  if (/region|global|zone/i.test(name)) return Globe2;
  if (/search|index|query|planner/i.test(name)) return Search;
  if (/clock|time|rate|bucket/i.test(name)) return Clock3;
  if (/storage|disk|ram|cpu/i.test(name)) return HardDrive;
  if (/worker|process|controller|projector|matcher/i.test(name)) return Workflow;
  if (/cloud|origin/i.test(name)) return Cloud;
  if (/scope|prompt|rubric|decision|estimate|assumption/i.test(name)) return BookOpen;
  if (/sync|transport|link/i.test(name)) return ArrowLeftRight;
  if (/result|outcome|confirm|response/i.test(name)) return CheckCheck;
  if (/app|server|service|api|backend/i.test(name)) return Server;
  return Boxes;
}
export function SceneNode({name,x,y,active=false,failed=false,tag}:{name:string;x:number;y:number;active?:boolean;failed?:boolean;tag?:string}) {
  const Icon = symbol(name);
  const words=name.split(' '), lines:string[]=[];
  for (const word of words) { if (!lines.length || (lines[lines.length-1]+' '+word).length>19) lines.push(word); else lines[lines.length-1]+=' '+word; }
  return <g className={'sd-scene-node'+(active?' is-active':'')+(failed?' is-failed':'')} transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="43" rx="76" ry="15" className="sd-node-shadow"/>
    <path d="M-76 9 L0 -27 L76 9 L0 47 Z" className="sd-node-base"/>
    <path d="M-76 9 L0 47 L0 59 L-76 21 Z M0 47 L76 9 L76 21 L0 59 Z" className="sd-node-side"/>
    <rect x="-36" y="-67" width="72" height="72" rx="18" className="sd-node-face"/>
    <Icon x={-19} y={-50} width={38} height={38} strokeWidth={1.65} aria-hidden="true"/>
    {failed&&<g><circle cx="31" cy="-62" r="13" fill="#a33240"/><path d="M26 -67L36 -57M36 -67L26 -57" stroke="white" strokeWidth="2.5"/></g>}
    {lines.map((line,i)=><text key={i} x="0" y={86+i*21} textAnchor="middle" className="sd-node-label">{line}</text>)}
    {tag&&<text x="0" y={89+lines.length*21} textAnchor="middle" className="sd-node-tag">{tag}</text>}
  </g>;
}
