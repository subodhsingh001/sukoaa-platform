import raw from './agentic.json';
export type AgenticFrame={title:string;detail:string;panels:{title:string;text:string}[]};
export type AgenticUnit={intro:string;terms:{term:string;meaning:string}[];frames:AgenticFrame[];code:string;output:string;challenge:string;layout:string};
export const agenticUnits:Record<string,AgenticUnit>=raw.units;
export const agenticPath=raw.path;
export const agenticIds=agenticPath.flatMap(part=>part.ids);
export const coordinationPatterns=[
 {id:'sequential',title:'Sequential',use:'Each dependent worker waits for the previous handoff.',events:[['Research','Analysis','Send source policy-2 and value 30.'],['Analysis','Writer','Send the checked value and source.'],['Writer','Coordinator','Return the cited report; stop.']]},
 {id:'parallel',title:'Parallel with a join',use:'Independent source lookups can overlap. The final comparison waits for both.',events:[['Coordinator','Order + Policy','Start two independent reads.'],['Order','Join','Order age = 12 days; policy still pending.'],['Policy','Join','Window = 30 days; both results ready.'],['Join','Writer','Compare 12 <= 30; now writing may begin.']]},
 {id:'hierarchical',title:'Hierarchical',use:'A manager delegates to a sub-manager, which assigns specialist work.',events:[['Manager','Research lead','Assign the evidence task.'],['Research lead','Research worker','Read the approved policy.'],['Research worker','Research lead','Return policy-2 and 30 days.'],['Research lead','Manager','Return validated evidence for synthesis.']]},
 {id:'hub',title:'Hub-and-spoke',use:'A central coordinator routes messages; workers do not need direct access to each other.',events:[['Coordinator','Research','Request approved evidence.'],['Research','Coordinator','Return policy-2 and 30 days.'],['Coordinator','Writer','Pass checked evidence for the report.'],['Writer','Coordinator','Return the cited report; stop.']]},
 {id:'peer',title:'Peer-to-peer',use:'Peers exchange a bounded request and response; a separate stop rule prevents endless discussion.',events:[['Writer','Research','Request a source for the return window.'],['Research','Writer','Return policy-2 and 30 days.'],['Writer','Task owner','Return report; no further peer requests.']]},
 {id:'broadcast',title:'Broadcast',use:'One message reaches several recipients. Broadcast alone does not define how results are merged.',events:[['Coordinator','Research + Analysis + Writer','Announce the same task ID and deadline.'],['Research','Coordinator','Acknowledge the evidence assignment.'],['Analysis + Writer','Coordinator','Acknowledge; wait for required evidence.']]},
 {id:'event',title:'Event-driven',use:'Subscribed workers react to typed events. Deduplicate delivery when retries are possible.',events:[['Research','Event queue','Publish evidence.ready for report-1.'],['Event queue','Analysis','Deliver evidence.ready once for this demo.'],['Analysis','Event queue','Publish evidence.checked.'],['Event queue','Writer','Deliver evidence.checked; writing may start.']]},
];
export function coordinationStep(current:number,count:number){return Math.min(Math.max(0,current+1),Math.max(0,count-1));}
