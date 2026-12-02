export type CheckCase = {name:string;input:unknown;expected:unknown};
export type PracticeProblem = {
 id:string;title:string;description:string;pattern:string;difficulty:'Beginner'|'Intermediate';
 language:'javascript'|'typescript';preserveInput?:boolean;entry:string;starter:string;reference:string;
 examples:CheckCase[];checks:CheckCase[];hints:string[];explanation:string;constraints:string;
};
const example=(name:string,input:unknown,expected:unknown):CheckCase=>({name,input,expected});
const starter='function solve(input) {\n  // Return the answer; do not print it.\n}\n';
export const dsaProblems:PracticeProblem[]=[
 {
  id:'first-repeat-in-queue',title:'Find the first repeated job',description:'A worker reads job IDs from left to right. Return the first ID seen for a second time, or null when every job is unique.',pattern:'Set membership',difficulty:'Beginner',language:'javascript',entry:'solve',starter,
  constraints:'Input: at most 500 non-negative integer job IDs. Return a number or null. Aim for one pass.',
  examples:[example('A repeated job',[7,2,9,2,7],2),example('Unique jobs',[4,8,1],null)],
  checks:[example('No jobs',[],null),example('One job',[0],null),example('Repeated zero',[0,0],0),example('Immediate repeat',[5,5,3],5),example('First repeated occurrence',[3,1,1,3],1),example('Not the smallest ID',[1,3,3,1],3)],
  hints:['Keep a Set of IDs you have already read.','Check membership before adding the current ID. Return immediately when it is already present.'],
  reference:'function solve(input) {\n  const seen = new Set();\n  for (const id of input) {\n    if (seen.has(id)) return id;\n    seen.add(id);\n  }\n  return null;\n}',
  explanation:'The Set remembers previous IDs. The first membership hit is the first repeated occurrence, which may be different from the smallest duplicated ID. This uses O(n) time and up to O(n) extra space.'
 },
 {
  id:'pair-for-budget',title:'Find two purchases within a budget',description:'Return the indexes of two different prices whose sum equals the target. Return the pair with the earliest second index; if several earlier indexes match, use the earliest first index. Return null if no pair exists.',pattern:'Hash map',difficulty:'Beginner',language:'javascript',entry:'solve',starter,
  constraints:'Input: {prices: number[], target: number}, with at most 500 integer prices. Negative prices and duplicates are allowed. Return [firstIndex, secondIndex] or null.',
  examples:[example('A matching pair',{prices:[8,3,6,5],target:11},[0,1]),example('No pair',{prices:[2,4],target:9},null)],
  checks:[example('Empty prices',{prices:[],target:1},null),example('Cannot reuse an item',{prices:[5],target:10},null),example('Duplicate values',{prices:[5,5],target:10},[0,1]),example('Negative price',{prices:[-2,7,4],target:2},[0,2]),example('Earliest matching index',{prices:[1,1,4],target:5},[0,2])],
  hints:['For each price, the partner must be target minus that price.','Store the first index for each earlier price in a Map. Look up the partner before storing the current item.'],
  reference:'function solve({prices, target}) {\n  const first = new Map();\n  for (let j = 0; j < prices.length; j++) {\n    const partner = target - prices[j];\n    if (first.has(partner)) return [first.get(partner), j];\n    if (!first.has(prices[j])) first.set(prices[j], j);\n  }\n  return null;\n}',
  explanation:'A Map makes each complement lookup constant time on average. Looking before inserting prevents an index from pairing with itself. Keeping the first index resolves ties. Time and extra space are O(n).'
 },
 {
  id:'mirror-label',title:'Check a mirrored label',description:'Ignore ASCII spaces and letter case, then check whether a label reads the same forwards and backwards. Keep all other characters meaningful.',pattern:'Two pointers',difficulty:'Beginner',language:'javascript',entry:'solve',starter,
  constraints:'Input: an ASCII string up to 500 characters. Remove only the space character (U+0020). Return a boolean. An empty label is a palindrome.',
  examples:[example('Spaces and case','Never odd or even',true),example('Different ends','backend',false)],
  checks:[example('Empty label','',true),example('Only spaces','   ',true),example('One character','Z',true),example('Punctuation matters','a!a',true),example('Unmatched punctuation','a! a?',false),example('Even length','ab BA',true)],
  hints:['Normalize the case and remove spaces first.','Compare the leftmost and rightmost characters, then move both positions towards the middle.'],
  reference:'function solve(input) {\n  const text = input.toLowerCase().replace(/ /g, "");\n  let left = 0, right = text.length - 1;\n  while (left < right) {\n    if (text[left] !== text[right]) return false;\n    left++;\n    right--;\n  }\n  return true;\n}',
  explanation:'Each mismatch proves the label is not mirrored. At most half the character pairs are checked after normalization. Time is O(n); the normalized string uses O(n) extra space.'
 },
 {
  id:'peak-support-window',title:'Find the busiest support window',description:'Given hourly ticket counts and a window size k, return the largest total across any k consecutive hours. A size of zero or a size larger than the data returns 0.',pattern:'Sliding window',difficulty:'Intermediate',language:'javascript',entry:'solve',starter,
  constraints:'Input: {counts: number[], k: number}. There are at most 500 non-negative integer counts; k is a non-negative integer. Return a number.',
  examples:[example('Three-hour window',{counts:[2,5,1,8,3],k:3},14),example('One-hour window',{counts:[4,9,2],k:1},9)],
  checks:[example('Empty day',{counts:[],k:1},0),example('Zero-sized window',{counts:[1,2],k:0},0),example('Window too large',{counts:[1,2],k:3},0),example('Whole day',{counts:[1,2,3],k:3},6),example('Peak at the end',{counts:[0,0,5,6],k:2},11),example('No tickets',{counts:[0,0,0],k:2},0)],
  hints:['Compute the first window once.','When the window moves, add the incoming count and subtract the outgoing count. Track the best sum.'],
  reference:'function solve({counts, k}) {\n  if (k === 0 || k > counts.length) return 0;\n  let sum = 0;\n  for (let i = 0; i < k; i++) sum += counts[i];\n  let best = sum;\n  for (let i = k; i < counts.length; i++) {\n    sum += counts[i] - counts[i - k];\n    best = Math.max(best, sum);\n  }\n  return best;\n}',
  explanation:'Adjacent windows share k−1 values. Updating only the entering and leaving values avoids summing every window again. Time is O(n) and extra space is O(1).'
 },
 {
  id:'daily-balance-range',title:'Total a range of daily changes',description:'For each inclusive [start, end] query, return the sum of the daily changes in that range. Negative changes represent refunds.',pattern:'Prefix sums',difficulty:'Intermediate',language:'javascript',entry:'solve',starter,
  constraints:'Input: {changes: number[], ranges: [number, number][]}. At most 500 changes and 500 valid ranges; 0 <= start <= end < changes.length. With no changes, ranges is empty. Return an array of totals.',
  examples:[example('Several ranges',{changes:[10,-3,5,2],ranges:[[0,1],[1,3],[2,2]]},[7,4,5])],
  checks:[example('No data',{changes:[],ranges:[]},[]),example('No questions',{changes:[3],ranges:[]},[]),example('Negative total',{changes:[-5,-2,1],ranges:[[0,2],[1,1]]},[-6,-2]),example('First and last day',{changes:[2,4,8],ranges:[[0,0],[2,2],[0,2]]},[2,8,14]),example('All zeros',{changes:[0,0],ranges:[[0,1]]},[0])],
  hints:['Build a running-total array beginning with 0.','The sum from start to end is prefix[end + 1] minus prefix[start].'],
  reference:'function solve({changes, ranges}) {\n  const prefix = [0];\n  for (const change of changes) prefix.push(prefix[prefix.length - 1] + change);\n  return ranges.map(([start, end]) => prefix[end + 1] - prefix[start]);\n}',
  explanation:'The leading zero makes ranges beginning at index 0 work without a special case. Building the prefix array costs O(n), then each query costs O(1). Total time is O(n + q), with O(n + q) space including the output.'
 },
 {
  id:'balanced-template',title:'Check template brackets',description:'Check whether parentheses, square brackets and braces are correctly nested and closed. Ignore all other characters.',pattern:'Stack',difficulty:'Intermediate',language:'javascript',entry:'solve',starter,
  constraints:'Input: an ASCII string up to 500 characters. Return a boolean. The empty string is balanced.',
  examples:[example('Nested template','card({items: [1, 2]})',true),example('Crossed brackets','([)]',false)],
  checks:[example('Empty template','',true),example('Only text','hello',true),example('Unclosed bracket','(()',false),example('Closing first',']',false),example('Several groups','()[]{}',true),example('Wrong closer','{]',false)],
  hints:['Push each opening bracket onto a stack.','For a closing bracket, pop the most recent opener and check that it matches. The stack must be empty at the end.'],
  reference:'function solve(input) {\n  const stack = [];\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  for (const char of input) {\n    if ("([{".includes(char)) stack.push(char);\n    else if (Object.hasOwn(pairs, char) && stack.pop() !== pairs[char]) return false;\n  }\n  return stack.length === 0;\n}',
  explanation:'Nested brackets must close in reverse order, which is exactly what a stack provides. Popping a missing or different opener fails the check. Time and worst-case extra space are O(n).'
 },
 {
  id:'first-log-position',title:'Find the first matching log entry',description:'In a sorted array of integer timestamps, return the index of the first occurrence of the target, or -1 if it is absent.',pattern:'Binary search',difficulty:'Intermediate',language:'javascript',entry:'solve',starter,
  constraints:'Input: {timestamps: number[], target: number}. At most 500 timestamps, sorted from low to high. Duplicates and negative values are allowed. Aim for O(log n) search time.',
  examples:[example('Repeated timestamp',{timestamps:[1,4,4,4,9],target:4},1),example('Absent target',{timestamps:[1,3,8],target:5},-1)],
  checks:[example('Empty log',{timestamps:[],target:3},-1),example('One matching entry',{timestamps:[0],target:0},0),example('All repeated',{timestamps:[2,2,2],target:2},0),example('Target at the end',{timestamps:[-4,-1,7],target:7},2),example('Smaller than every entry',{timestamps:[2,5],target:1},-1)],
  hints:['Keep searching the left half after finding a match.','Find the first position whose timestamp is at least the target, then check that it actually equals the target.'],
  reference:'function solve({timestamps, target}) {\n  let left = 0, right = timestamps.length;\n  while (left < right) {\n    const mid = left + Math.floor((right - left) / 2);\n    if (timestamps[mid] < target) left = mid + 1;\n    else right = mid;\n  }\n  return timestamps[left] === target ? left : -1;\n}',
  explanation:'The half-open interval [left, right) shrinks each turn. Moving right to mid on a match preserves the possibility of an earlier duplicate. Search time is O(log n), with O(1) extra space.'
 },
 {
  id:'merge-maintenance-windows',title:'Merge maintenance windows',description:'Combine overlapping or touching [start, end] maintenance windows. Return merged windows sorted by start. An endpoint shared by two windows counts as touching.',pattern:'Sort and merge intervals',difficulty:'Intermediate',language:'javascript',preserveInput:true,entry:'solve',starter,
  constraints:'Input: at most 500 [start, end] integer pairs with start <= end. The input can be unsorted and contain zero-length windows. Return a new array of interval pairs.',
  examples:[example('Unsorted overlaps',[[5,8],[1,3],[3,6],[12,14]],[[1,8],[12,14]])],
  checks:[example('No windows',[],[]),example('Single window',[[2,2]],[[2,2]]),example('Nested windows',[[1,9],[3,4]],[[1,9]]),example('Separated windows',[[8,9],[1,2]],[[1,2],[8,9]]),example('Duplicate windows',[[1,3],[1,3]],[[1,3]]),example('Touching windows',[[0,1],[1,2],[2,4]],[[0,4]])],
  hints:['Sort a copy of the windows by start time.','Compare each window with the last merged window. Extend its end when they overlap or touch; otherwise append a new window.'],
  reference:'function solve(input) {\n  const sorted = input.map(pair => [...pair]).sort((a, b) => a[0] - b[0]);\n  const merged = [];\n  for (const [start, end] of sorted) {\n    const last = merged[merged.length - 1];\n    if (last && start <= last[1]) last[1] = Math.max(last[1], end);\n    else merged.push([start, end]);\n  }\n  return merged;\n}',
  explanation:'Sorting puts potentially overlapping windows next to each other. Copying each pair avoids changing the caller’s input. Sorting dominates the O(n log n) time; copying and the result need O(n) space.'
 }
];
export const dsaPaths=['/practice/dsa',...dsaProblems.map(problem=>'/practice/dsa/'+problem.id)];
export const findDsaProblem=(id:string)=>dsaProblems.find(problem=>problem.id===id);
