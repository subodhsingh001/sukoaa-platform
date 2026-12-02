import {practiceExercises} from '@/lib/marketing/practice';
import {completeSolution,practiceLessons} from '@/lib/marketing/practice-lessons';
import type {PracticeProblem} from './problems';
const definitions={
 'typescript-typed-function':{entry:'describeTicket',examples:[{name:'Sample ticket',input:{passenger:'Subo',seat:12},expected:'Subo — 12'}],checks:[{name:'Another passenger',input:{passenger:'Asha',seat:3},expected:'Asha — 3'},{name:'Zero seat',input:{passenger:'Ravi',seat:0},expected:'Ravi — 0'},{name:'Empty passenger',input:{passenger:'',seat:9},expected:' — 9'}]},
 'typescript-filter-active-users':{entry:'activeNames',examples:[{name:'Mixed users',input:[{name:'Asha',active:true},{name:'Ravi',active:false}],expected:['Asha']}],checks:[{name:'No users',input:[],expected:[]},{name:'All inactive',input:[{name:'Meera',active:false}],expected:[]},{name:'Keep order',input:[{name:'Zara',active:true},{name:'Ben',active:true}],expected:['Zara','Ben']},{name:'Keep duplicate names',input:[{name:'A',active:true},{name:'A',active:true}],expected:['A','A']}]},
 'typescript-generic-first':{entry:'first',examples:[{name:'Number list',input:[10,20,30],expected:10},{name:'String list',input:['a','b'],expected:'a'}],checks:[{name:'Empty list',input:[],expected:undefined},{name:'Keep zero',input:[0,9],expected:0},{name:'Keep false',input:[false,true],expected:false},{name:'Object list',input:[{id:2},{id:3}],expected:{id:2}}]},
} satisfies Record<string,Pick<PracticeProblem,'entry'|'examples'|'checks'>>;
export function typedPracticeCheck(id:string):PracticeProblem|undefined{
 if(!Object.hasOwn(definitions,id))return;
 const exercise=practiceExercises.find(e=>e.id===id)!;
 const spec=definitions[id as keyof typeof definitions];
 return {id:exercise.id,title:exercise.title,description:exercise.goal,pattern:exercise.topic,difficulty:'Beginner',language:'typescript',starter:exercise.source,reference:completeSolution(exercise),...spec,hints:[practiceLessons[exercise.id].hint],explanation:exercise.explanation,constraints:'Keep the required function name. The checker calls it with new inputs and compares its returned value. TypeScript is transpiled; these checks do not replace a static type checker.'};
}
