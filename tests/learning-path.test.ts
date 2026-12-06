import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {unzipSync, strFromU8} from 'fflate';
import {join} from 'node:path';
import {learningPath, stages, pathLessons, pathHrefs, pathMinutes, hours, isLesson} from '../lib/learning-path/path';
import {pathHref, learningPathPaths, capstoneStarterHref} from '../lib/learning-path/paths';
import {emptyCompleted, nextLesson, overallProgress, parseCompleted, parseCourseCompleted, progressKeys, stageProgress} from '../lib/learning-path/progress';
import {sqlLessons} from '../lib/sql-course/catalog';
import {ragIds} from '../lib/genai/rag-course';
import {publicPaths} from '../lib/marketing/site';
import {learningLinks} from '../lib/navigation';
import {buildCommandItems} from '../lib/marketing/command-search';
import {contentLastModified} from '../lib/marketing/content-updates';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

test('every destination on the learning path is a public page or a shipped file', () => {
  for (const href of pathHrefs) {
    if (href.endsWith('.zip')) assert.ok(existsSync(join(process.cwd(), 'public', href)), href + ' is missing from public/');
    else assert.ok(publicPaths.includes(href), href + ' is not a public path');
  }
});
test('no lesson is counted twice and every stage has something to do', () => {
  const keys = pathLessons.map(item => item.course + ':' + item.id);
  assert.equal(new Set(keys).size, keys.length);
  for (const stage of stages) assert.ok(stage.items.length > 0 || stage.planned.length > 0, stage.id);
  assert.equal(new Set(stages.map(stage => stage.id)).size, stages.length);
});
test('stages that reuse existing courses stay in step with those courses', () => {
  const stage = (id: string) => stages.find(item => item.id === id)!;
  assert.equal(stage('sql-postgresql').items.filter(isLesson).filter(item => item.course === 'sql').length, sqlLessons.length);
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
  assert.equal(learningPathPaths[0], pathHref);
  assert.equal(new Set(learningPathPaths).size, learningPathPaths.length);
  assert.ok(learningLinks.some(link => link.href === pathHref));
  assert.equal(buildCommandItems().filter(item => item.href === pathHref).length, 1);
  assert.equal(publicPaths.filter(path => path === pathHref).length, 1);
  assert.equal(contentLastModified(pathHref, '2026-11-18', undefined).toISOString().slice(0, 10), '2026-12-06');
});

import {areaOrder, areaStage, placementQuestions, placementResult, stageTitles} from '../lib/learning-path/placement';
import {PathBanner} from '../components/learning-path/PathBanner';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

test('placement questions are well formed and every area has two', () => {
  assert.equal(placementQuestions.length, 10);
  assert.equal(new Set(placementQuestions.map(q => q.id)).size, 10);
  for (const q of placementQuestions) {
    assert.ok(q.options.length >= 3 && q.options.length <= 5, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id);
    assert.equal(new Set(q.options).size, q.options.length, q.id + ' has duplicate options');
    assert.ok(q.explanation.length > 20, q.id);
  }
  for (const area of areaOrder) assert.equal(placementQuestions.filter(q => q.area === area).length, 2, area);
});
test('placement recommends a real stage and its title matches the path', () => {
  const stageIds = new Set(stages.map(s => s.id));
  for (const id of [...Object.values(areaStage), 'rag']) {
    assert.ok(stageIds.has(id), id);
    assert.equal(stageTitles[id], stages.find(s => s.id === id)!.title, id);
  }
});
test('placement scoring follows path order', () => {
  const right = placementQuestions.map(q => q.answer);
  assert.equal(placementResult(right).stageId, 'rag');
  assert.equal(placementResult(right).correct, 10);
  const wrong = (area: string) => right.map((a, i) => placementQuestions[i].area === area ? (a + 1) % placementQuestions[i].options.length : a);
  assert.equal(placementResult(wrong('foundations')).stageId, 'python-foundations');
  assert.equal(placementResult(wrong('projects')).stageId, 'python-projects');
  assert.equal(placementResult(wrong('api')).stageId, 'fastapi');
  assert.equal(placementResult(wrong('sql')).stageId, 'sql-postgresql');
  assert.equal(placementResult(wrong('llm')).stageId, 'production');
  // The earliest missed area wins, and unanswered questions count as missed.
  const mixed = right.map((a, i) => ['projects', 'sql'].includes(placementQuestions[i].area) ? (a + 1) % placementQuestions[i].options.length : a);
  assert.equal(placementResult(mixed).stageId, 'python-projects');
  assert.equal(placementResult([]).stageId, 'python-foundations');
  assert.equal(placementResult([]).correct, 0);
});
test('lesson pages show the path banner and off-path lessons show nothing', () => {
  const html = (course: any, id: string) => renderToStaticMarkup(createElement(PathBanner, {course, id}));
  const first = pathLessons[0], middle = pathLessons[10], last = pathLessons[pathLessons.length - 1];
  assert.ok(html(first.course, first.id).includes('Lesson 1 of 7 in this stage'));
  assert.ok(!html(first.course, first.id).includes('Previous on the path'));
  assert.ok(html(middle.course, middle.id).includes(pathLessons[9].href) && html(middle.course, middle.id).includes(pathLessons[11].href));
  assert.ok(html(last.course, last.id).includes('Back to the path'));
  assert.equal(html('python', 'track-pandas'), '');
  assert.equal(html('genai', 'not-a-lesson'), '');
});
test('lesson routes include the banner', () => {
  for (const file of ['app/learn/python/[slug]/page.tsx', 'app/learn/sql/[slug]/page.tsx', 'app/learn/gen-ai/[slug]/page.tsx', 'app/learn/system-design/[slug]/page.tsx'])
    assert.ok(read(file).includes('<PathBanner'), file);
});

test('the capstone starter zip has the project files and nothing private or generated', () => {
  const archive = unzipSync(new Uint8Array(readFileSync(join(process.cwd(), 'public', capstoneStarterHref))));
  const names = Object.keys(archive);
  const required = ['README.md', 'requirements.txt', 'requirements-postgres.txt', 'pytest.ini', 'app/main.py', 'app/store.py', 'app/retrieval.py', 'app/ask.py',
    'app/ratelimit.py', 'app/retry.py', 'app/postgres_store.py', 'data/handbooks.json', 'eval/questions.json', 'eval/run_eval.py', 'postgres/schema.sql'];
  for (const file of required) assert.ok(names.includes('handbook-assistant/' + file), file);
  const steps = names.filter(name => /tests\/test_step\d_/.test(name));
  assert.equal(steps.length, 8);
  assert.equal(names.filter(name => /__pycache__|\.pyc$|\.env$|\.pytest_cache|SOLUTION/.test(name)).length, 0);
  const readme = strFromU8(archive['handbook-assistant/README.md']);
  for (const name of steps) assert.ok(readme.includes(name.split('/').pop()!), name + ' is not described in the README');
  // The starter must not ship the solution: every learner step still raises NotImplementedError.
  const stubbed = ['app/store.py', 'app/retrieval.py', 'app/ask.py', 'app/ratelimit.py', 'app/retry.py', 'app/postgres_store.py'];
  for (const file of stubbed) assert.ok(strFromU8(archive['handbook-assistant/' + file]).includes('NotImplementedError("Step'), file);
});

test('the path page title leaves room for the site-name suffix and the description fits search results', async () => {
  const source = read('app/learn/paths/python-backend-ai-engineer/page.tsx');
  const [, title, description] = /pageMetadata\(\s*'([^']+)',\s*'([^']+)'/.exec(source) ? [0, ...(/pageMetadata\(\s*'([^']+)',\s*'([^']+)'/.exec(source) as RegExpExecArray).slice(1)] : [];
  assert.ok(title && description);
  assert.ok(!title.includes('Sukoaa'), 'the layout adds “| Sukoaa”');
  assert.ok(title.length + ' | Sukoaa'.length <= 60, title);
  assert.ok(description.length >= 70 && description.length <= 160, 'description length ' + description.length);
});

import {getPathLesson, pathLessonData, pathLessonHref} from '../lib/learning-path/lessons';
import {pathLessonIds} from '../lib/learning-path/paths';
import {PathLessonView} from '../components/learning-path/PathLessonView';

test('the lessons written for the path are listed, routable and consistent', () => {
  assert.deepEqual(pathLessonData.map(l => l.id), [...pathLessonIds]);
  for (const id of pathLessonIds) {
    assert.ok(publicPaths.includes(pathLessonHref(id)), id + ' is not in the sitemap paths');
    assert.ok(learningLinks.length > 0 && buildCommandItems().some(item => item.href === pathLessonHref(id)), id + ' is not in header search');
    assert.equal(contentLastModified(pathLessonHref(id), '2026-11-18', undefined).toISOString().slice(0, 10), '2026-12-06');
  }
  const ids = pathLessons.filter(l => l.course === 'path').map(l => l.id);
  assert.deepEqual([...ids].sort(), [...pathLessonIds].sort(), 'every path lesson belongs to exactly one stage');
  assert.equal(progressKeys.path, 'sukoaa-path-lessons-v1');
});
test('each lesson has complete teaching content and valid search-result text', () => {
  for (const lesson of pathLessonData) {
    assert.ok(stages.some(stage => stage.id === lesson.stageId), lesson.id + ' stage');
    assert.ok(lesson.seoTitle.length + ' | Backend Path'.length + ' | Sukoaa'.length <= 60, lesson.id + ' title too long');
    assert.ok(lesson.description.length >= 70 && lesson.description.length <= 160, lesson.id + ' description length ' + lesson.description.length);
    assert.ok(lesson.goals.length >= 3 && lesson.mistakes.length >= 4 && lesson.recap.length >= 3 && lesson.references.length >= 3, lesson.id);
    assert.ok(lesson.sections.length >= 4, lesson.id);
    assert.equal(lesson.check.length, 3, lesson.id);
    for (const q of lesson.check) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length && new Set(q.options).size === q.options.length, lesson.id + ': ' + q.q);
      assert.ok(q.explanation.length > 30);
    }
    for (const ref of lesson.references) assert.ok(/^https:\/\//.test(ref.href), ref.href);
    const examples = lesson.sections.flatMap(section => section.examples ?? []);
    assert.ok(examples.length >= 3, lesson.id + ' needs worked examples');
    for (const example of examples) {
      assert.ok(example.files.length > 0 && example.files.every(file => file.code.trim().length > 20), example.title);
      // Every runnable example shows output that was captured from a real run.
      if (example.command) assert.ok(example.output && example.output.length > 0, example.title + ' has no output');
    }
  }
});
test('the lesson page renders one heading, the examples and the self-check', () => {
  const lesson = getPathLesson('test-fastapi-with-pytest')!;
  const html = renderToStaticMarkup(createElement(PathLessonView, {lesson, stageTitle: 'Build APIs with FastAPI'}));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(html.includes('test_app.py') && html.includes('python -m pytest -q') && html.includes('passed'));
  assert.ok(html.includes('Check your understanding') && html.includes('Mark this lesson complete'));
  assert.equal((html.match(/type="radio"/g) || []).length, lesson.check.reduce((sum, q) => sum + q.options.length, 0));
  assert.ok(html.includes('rel="noopener noreferrer"'));
});
test('the lessons appear in the path in the right order and show the banner', () => {
  const fastapi = stages.find(stage => stage.id === 'fastapi')!.items.filter(isLesson).map(item => item.id);
  assert.deepEqual(fastapi, ['http-and-rest', 'track-fastapi', 'async-python-for-fastapi', 'test-fastapi-with-pytest']);
  const sql = stages.find(stage => stage.id === 'sql-postgresql')!.items.filter(isLesson);
  assert.equal(sql[sql.length - 1].id, 'connect-fastapi-to-postgresql');
  assert.ok(renderToStaticMarkup(createElement(PathBanner, {course: 'path', id: 'http-and-rest'})).includes('Lesson 1 of 4 in this stage'));
  for (const stage of stages) assert.equal(stage.planned.length, 0, stage.id + ' still lists unbuilt lessons');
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


import {readPathProgress, togglePathCompleted} from '../lib/learning-path/progress';
import {walkthroughs} from '../lib/learning-path/walkthroughs';

test('path completion refuses to overwrite unsupported or malformed progress', () => {
  for (const raw of ['broken', '{"version":99,"completed":["http-and-rest"]}', '["http-and-rest"]', '{"version":1,"completed":[42]}']) {
    assert.equal(readPathProgress(raw).writable, false);
    assert.equal(togglePathCompleted(raw, 'http-and-rest'), null);
    assert.deepEqual(parseCourseCompleted('path', raw), []);
  }
});
test('a checkmark toggle preserves compatible extra fields and unknown IDs', () => {
  const old = JSON.stringify({version:1, completed:['future-id'], notes:{keep:'my notes'}});
  const encoded = togglePathCompleted(old, 'http-and-rest')!;
  assert.deepEqual(JSON.parse(encoded), {version:1, completed:['future-id','http-and-rest'], notes:{keep:'my notes'}});
  assert.deepEqual(readPathProgress(encoded).completed, ['http-and-rest']);
  assert.deepEqual(JSON.parse(togglePathCompleted(encoded, 'http-and-rest')!).completed, ['future-id']);
  assert.equal(togglePathCompleted(null, 'not-a-lesson'), null);
});
test('new prerequisite progress participates in the next-lesson calculation', () => {
  const completed = emptyCompleted();
  const firstNew = pathLessons.findIndex(item=>item.course==='path');
  for (const item of pathLessons.slice(0, firstNew)) completed[item.course].add(item.id);
  assert.equal(nextLesson(stages, completed)?.id, 'http-and-rest');
  completed.path = new Set(parseCourseCompleted('path', togglePathCompleted(null,'http-and-rest')));
  assert.equal(nextLesson(stages, completed)?.id, 'track-fastapi');
});
test('each prerequisite visual has a complete, navigable explanation and text alternative', () => {
  for (const id of pathLessonIds) {
    const demo = walkthroughs[id];
    assert.ok(demo && demo.steps.length>=5 && demo.summary.length>40 && demo.takeaway.length>40);
    for (const step of demo.steps) assert.ok(step.at>=0 && step.at<demo.lanes.length && step.caption.length>40 && step.state.length>10);
    const html = renderToStaticMarkup(createElement(PathLessonView, {lesson:getPathLesson(id)!, stageTitle:'Path'}));
    assert.ok(html.includes('Read the complete walkthrough') && html.includes('Play walkthrough') && html.includes('Next step'));
    assert.equal((html.match(/<header/g)||[]).length, 0, 'content hero must not inherit the site navigation header');
  }
});
