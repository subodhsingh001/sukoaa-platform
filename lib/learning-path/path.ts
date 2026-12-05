import {pythonSummaries, pythonHref, pythonLabel} from '../python-course/catalog';
import {sqlLessons} from '../sql-course/catalog';
import {genSummaries, genHref} from '../genai/catalog';
import {summaries as designSummaries, lessonHref} from '../system-design/catalog';
import {ragIds} from '../genai/rag-course';
import {agenticIds} from '../genai/agentic';
import {pathHref, pathSlug} from './paths';

export type CourseKey = 'python' | 'sql' | 'genai' | 'system-design';
export type PathLesson = {kind: 'lesson'; course: CourseKey; id: string; title: string; href: string; minutes: number};
export type PathResource = {kind: 'resource'; label: 'Practice' | 'Lab' | 'Tool' | 'Reference'; title: string; href: string};
export type PathItem = PathLesson | PathResource;
export type PlannedLesson = {title: string; summary: string};
export type PathStage = {id: string; title: string; goal: string; checkpoint: string; items: PathItem[]; planned: PlannedLesson[]};

// The system-design catalog has no per-lesson minutes. This is a planning estimate, shown as one.
export const SYSTEM_DESIGN_MINUTES = 20;

function lesson(course: CourseKey, id: string): PathLesson {
  if (course === 'python') {
    const x = pythonSummaries.find(s => s.id === id);
    if (x) return {kind: 'lesson', course, id, title: pythonLabel(x), href: pythonHref(id), minutes: x.minutes};
  } else if (course === 'sql') {
    const x = sqlLessons.find(s => s.id === id);
    if (x) return {kind: 'lesson', course, id, title: x.title, href: '/learn/sql/' + id, minutes: x.minutes};
  } else if (course === 'genai') {
    const x = genSummaries.find(s => s.id === id);
    if (x) return {kind: 'lesson', course, id, title: x.title, href: genHref(id), minutes: x.minutes};
  } else {
    const x = designSummaries.find(s => s.id === id);
    if (x) return {kind: 'lesson', course, id, title: x.title, href: lessonHref(id), minutes: SYSTEM_DESIGN_MINUTES};
  }
  // Fail the build loudly if a course renames or removes a lesson that this path points to.
  throw new Error(`The learning path references an unknown ${course} lesson "${id}".`);
}

const used = new Set<string>();
function take(course: CourseKey, ids: readonly string[]): PathLesson[] {
  return ids.map(id => {
    const key = course + ':' + id;
    if (used.has(key)) throw new Error(`The lesson ${key} appears twice in the learning path.`);
    used.add(key);
    return lesson(course, id);
  });
}
const resource = (label: PathResource['label'], title: string, href: string): PathResource => ({kind: 'resource', label, title, href});

const foundations = take('python', ['variables-and-memory', 'conditionals-and-truthiness', 'loops', 'data-structures', 'functions-and-scope', 'errors-and-files', 'classes-and-objects']);
const projectPython = take('python', ['modules-packages-and-venv', 'pythonic-shortcuts', 'apis-and-json', 'everyday-python']);
const apiLessons = take('python', ['track-fastapi']);
const sqlItems = take('sql', sqlLessons.map(l => l.id));
const productionItems = take('system-design', ['caching', 'rate-limiting', 'message-queues', 'circuit-breaker', 'high-availability', 'zero-downtime-deployments', 'distributed-tracing', 'database-replication']);
const llmItems = [
  ...take('genai', ['tokens', 'context-window', 'hallucination', 'system-prompt', 'structured-output', 'tool-calling', 'prompt-caching', 'token-cost']),
  ...take('python', ['track-ai-agents']),
];
const ragItems = take('genai', ragIds);
// The agent path reuses lessons from earlier stages. Each lesson is counted once, in the first stage that uses it.
const agentItems = take('genai', [...agenticIds.filter(id => !used.has('genai:' + id)), 'agent-reliability']);

export const stages: PathStage[] = [
  {
    id: 'python-foundations', title: 'Python foundations',
    goal: 'Write correct small programs and read other people’s code.',
    checkpoint: 'You can explain what each line of a 30-line script does and fix a failing one.',
    items: [...foundations, resource('Practice', 'Python exercises', '/practice/python')], planned: [],
  },
  {
    id: 'python-projects', title: 'Python for real projects',
    goal: 'Organise code into modules, work with virtual environments, and call and return JSON.',
    checkpoint: 'You can create a virtual environment, split a script into modules and read a JSON API response.',
    items: [...projectPython, resource('Tool', 'Python playground', '/tools/python')], planned: [],
  },
  {
    id: 'fastapi', title: 'Build APIs with FastAPI',
    goal: 'Build and run an API with validated requests and clear errors.',
    checkpoint: 'You can build a small API with several endpoints and try it in the interactive docs.',
    items: [...apiLessons, resource('Lab', 'FastAPI lab', '/labs/fastapi'), resource('Practice', 'FastAPI exercises', '/play/tracks/fastapi'), resource('Tool', 'Free demo API', '/demo-api')],
    planned: [
      {title: 'HTTP and REST for API builders', summary: 'Methods, status codes, headers, idempotency and pagination, practised against the demo API.'},
      {title: 'Async Python for FastAPI', summary: 'async and await, blocking calls and concurrency in plain terms.'},
      {title: 'Test a FastAPI app with pytest', summary: 'Fixtures, dependency overrides and a failing-test-first workflow.'},
    ],
  },
  {
    id: 'sql-postgresql', title: 'SQL and PostgreSQL',
    goal: 'Model data, write reliable queries, keep updates safe and investigate slow queries.',
    checkpoint: 'You can design a small schema, write a report with joins and explain a query plan.',
    items: [...sqlItems, resource('Reference', 'Everyday SQL functions', '/learn/sql/functions'), resource('Lab', 'PostgreSQL lab', '/labs/postgresql'), resource('Practice', 'PostgreSQL exercises', '/play/tracks/postgresql')],
    planned: [{title: 'Connect FastAPI to PostgreSQL', summary: 'A connection, a model, transactions and error handling from Python. The SQL course’s API lesson uses Node.'}],
  },
  {
    id: 'production', title: 'Production patterns',
    goal: 'Make services reliable under load and failure.',
    checkpoint: 'You can explain when to add a cache, a queue, a rate limit or a circuit breaker, and what each one costs.',
    items: productionItems, planned: [],
  },
  {
    id: 'llm-basics', title: 'LLM engineering basics',
    goal: 'Use language models safely from code.',
    checkpoint: 'You can estimate token cost, request structured output and describe how a tool call is validated.',
    items: [...llmItems, resource('Tool', 'LLM token counter', '/tools/token-counter'), resource('Tool', 'Tool schema generator', '/tools/tool-schema-generator'), resource('Practice', 'LLM API exercises', '/play/tracks/llm-api')],
    planned: [],
  },
  {
    id: 'rag', title: 'Retrieval-augmented generation',
    goal: 'Build retrieval that is measured, permission-aware and able to say it does not know.',
    checkpoint: 'You can show a cited answer, an abstention when evidence is missing, and a retrieval evaluation.',
    items: [...ragItems, resource('Tool', 'RAG playground', '/tools/rag-playground'), resource('Practice', 'RAG exercises', '/play/tracks/rag')], planned: [],
  },
  {
    id: 'agents', title: 'Agents and reliability',
    goal: 'Build one bounded agent, then add review, evaluation and recovery controls.',
    checkpoint: 'You can run a small agent project and explain how it fails safely.',
    items: [...agentItems, resource('Practice', 'GenAI interview preparation', '/interview-prep/genai')], planned: [],
  },
  {
    id: 'capstone', title: 'Capstone',
    goal: 'Combine an API, a database, retrieval and tests in one project you can explain.',
    checkpoint: 'You can walk an interviewer through your code, your tests and your measured results.',
    items: [resource('Reference', 'RAG project lesson (starter project and tests)', '/learn/gen-ai/rag-project')],
    planned: [{title: 'Handbook assistant API capstone', summary: 'A FastAPI and PostgreSQL service with citations or abstention, tenant isolation, rate limiting and a provided test suite.'}],
  },
];

export const learningPath = {
  slug: pathSlug,
  href: pathHref,
  title: 'Python backend and AI engineering path',
  stages,
};

export const isLesson = (item: PathItem): item is PathLesson => item.kind === 'lesson';
export const pathLessons: PathLesson[] = stages.flatMap(stage => stage.items.filter(isLesson));
export const stageLessons = (stage: PathStage) => stage.items.filter(isLesson);
export const stageMinutes = (stage: PathStage) => stageLessons(stage).reduce((sum, item) => sum + item.minutes, 0);
export const pathMinutes = stages.reduce((sum, stage) => sum + stageMinutes(stage), 0);
export const pathHrefs = [...new Set(stages.flatMap(stage => stage.items.map(item => item.href)))];

export {hours} from './paths';
