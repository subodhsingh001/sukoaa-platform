import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {learningPath, stages, pathLessons, pathHrefs, pathMinutes, hours, isLesson} from '../lib/learning-path/path';
import {pathHref, learningPathPaths} from '../lib/learning-path/paths';
import {emptyCompleted, nextLesson, overallProgress, parseCompleted, parseCourseCompleted, progressKeys, stageProgress} from '../lib/learning-path/progress';
import {sqlLessons} from '../lib/sql-course/catalog';
import {ragIds} from '../lib/genai/rag-course';
import {publicPaths} from '../lib/marketing/site';
import {learningLinks} from '../lib/navigation';
import {buildCommandItems} from '../lib/marketing/command-search';
import {contentLastModified} from '../lib/marketing/content-updates';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

test('every destination on the learning path is a public page', () => {
  for (const href of pathHrefs) assert.ok(publicPaths.includes(href), href + ' is not a public path');
});
test('no lesson is counted twice and every stage has something to do', () => {
  const keys = pathLessons.map(item => item.course + ':' + item.id);
  assert.equal(new Set(keys).size, keys.length);
  for (const stage of stages) assert.ok(stage.items.length > 0 || stage.planned.length > 0, stage.id);
  assert.equal(new Set(stages.map(stage => stage.id)).size, stages.length);
});
test('stages that reuse existing courses stay in step with those courses', () => {
  const stage = (id: string) => stages.find(item => item.id === id)!;
  assert.equal(stage('sql-postgresql').items.filter(isLesson).length, sqlLessons.length);
  assert.equal(stage('rag').items.filter(isLesson).length, ragIds.length);
  const agents = stage('agents').items.filter(isLesson).map(item => item.id);
  assert.ok(agents.includes('agent-reliability'));
  assert.equal(agents.includes('tool-calling'), false, 'tool-calling belongs to the LLM basics stage');
});
test('planned lessons are never linked as if they existed', () => {
  for (const stage of stages) for (const item of stage.planned) {
    assert.ok(item.title && item.summary);
    assert.equal(pathHrefs.some(href => href.includes(item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))), false);
  }
});
test('time is derived from lesson minutes and formatted plainly', () => {
  assert.equal(pathMinutes, pathLessons.reduce((sum, item) => sum + item.minutes, 0));
  assert.equal(hours(60), '1 hour');
  assert.equal(hours(90), '1.5 hours');
  assert.equal(hours(200), '3.5 hours');
  assert.equal(hours(600), '10 hours');
});
test('saved progress is read from every stored shape and bad data is ignored', () => {
  assert.deepEqual(parseCompleted('["a","b","a"]'), ['a', 'b']);
  assert.deepEqual(parseCompleted('{"version":1,"completed":["x"],"notes":{}}'), ['x']);
  assert.deepEqual(parseCompleted('{"completed":["x",1,null]}'), ['x']);
  assert.deepEqual(parseCompleted('not json'), []);
  assert.deepEqual(parseCompleted('{"completed":"x"}'), []);
  assert.deepEqual(parseCompleted('42'), []);
  assert.deepEqual(parseCompleted(null), []);
  assert.deepEqual(parseCompleted('["' + 'x'.repeat(200_001) + '"]'), []);
});
test('progress counts and the next lesson follow path order', () => {
  const none = emptyCompleted();
  assert.equal(overallProgress(stages, none).done, 0);
  assert.equal(overallProgress(stages, none).total, pathLessons.length);
  assert.equal(nextLesson(stages, none)?.href, pathLessons[0].href);
  const some = emptyCompleted();
  some[pathLessons[0].course].add(pathLessons[0].id);
  assert.equal(stageProgress(stages[0], some).done, 1);
  assert.equal(nextLesson(stages, some)?.href, pathLessons[1].href);
  const all = emptyCompleted();
  for (const item of pathLessons) all[item.course].add(item.id);
  assert.equal(nextLesson(stages, all), undefined);
  assert.equal(overallProgress(stages, all).done, pathLessons.length);
});
test('the path reads the same storage keys that each course writes', () => {
  assert.ok(read('lib/python-course/progress.ts').includes(`'${progressKeys.python}'`));
  assert.ok(read('components/sql-course/SqlProgress.tsx').includes(`'${progressKeys.sql}'`));
  assert.ok(read('components/genai/useGenProgress.ts').includes(`'${progressKeys.genai}'`));
  assert.ok(read('components/system-design/useProgress.ts').includes(`'${progressKeys['system-design']}'`));
});
test('the path is discoverable, listed once and dated for the sitemap', () => {
  assert.equal(learningPath.href, pathHref);
  assert.deepEqual(learningPathPaths, [pathHref]);
  assert.ok(learningLinks.some(link => link.href === pathHref));
  assert.equal(buildCommandItems().filter(item => item.href === pathHref).length, 1);
  assert.equal(publicPaths.filter(path => path === pathHref).length, 1);
  assert.equal(contentLastModified(pathHref, '2026-11-18', undefined).toISOString().slice(0, 10), '2026-12-05');
});

test('path progress agrees with course formats, even with extensive valid notes',()=>{
 assert.deepEqual(parseCourseCompleted('python','["loops"]'),[]);
 assert.deepEqual(parseCourseCompleted('python',JSON.stringify({completed:['loops'],notes:'x'.repeat(11000)})),[]);
 assert.deepEqual(parseCourseCompleted('sql',JSON.stringify({completed:['joins']})),[]);
 assert.deepEqual(parseCourseCompleted('sql','["joins","joins"]'),['joins']);
 assert.deepEqual(parseCourseCompleted('genai',JSON.stringify({version:2,completed:['tokens'],bookmarks:[],notes:{}})),[]);
 assert.deepEqual(parseCourseCompleted('system-design',JSON.stringify({version:1,completed:['caching']})),[]);
 const notes=Object.fromEntries(Array.from({length:20},(_,i)=>['lesson'+i,'n'.repeat(11000)]));
 assert.deepEqual(parseCourseCompleted('genai',JSON.stringify({version:1,completed:['tokens'],bookmarks:[],notes})),['tokens']);
 const complete=emptyCompleted();complete.sql.add('made-up');complete.genai.add('unknown');assert.equal(overallProgress(stages,complete).done,0);
});
