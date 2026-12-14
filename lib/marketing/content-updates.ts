import {sqlCoursePaths} from '../sql-course/catalog';
import {learningPathPaths} from '../learning-path/paths';
import {practiceLessonPaths} from './practice-lessons';
import {dsaPaths} from '../practice/problems';
import {pythonPaths} from '../python-course/catalog';
import {genPaths} from '../genai/catalog';
import {interviewPaths} from '../interview/catalog';

import {ragIds} from '../genai/rag-course';
import {agenticIds} from '../genai/agentic';

import {systemDesignPaths} from '../system-design/summary';

// Content revision dates, not build/crawl dates. Update only pages that changed.
const updates: Record<string, string> = Object.fromEntries([
  ...pythonPaths.map(path => [path, '2026-11-29']),
  ['/pg-safe-migrate', '2026-11-25'],
  ...['/', '/about', '/privacy', '/publishing', '/downloads', '/tools',
    '/tools/token-counter', '/tools/json-studio', '/tools/text-compare',
    '/tools/portal-ready', '/tools/portal-ready/custom-photo', '/play/daily',
    ...genPaths.filter(path => path !== '/learn/gen-ai'),
    ...interviewPaths.filter(path => /^\/interview-prep\/(?:genai|frontend)\//.test(path))
  ].map(path => [path, '2026-11-24'])
]);

// Search Console-led presentation updates; lesson data and URLs are unchanged.
for (const path of ['/practice', '/practice/python', '/tools/pdf-organizer',
  '/learn/system-design/microservices', '/learn/system-design/zero-downtime-deployments',
  '/learn/system-design/rate-limiting']) updates[path] = '2026-11-28';

// Learning-first homepage, project downloads and clearer course/lab copy.
for (const path of ['/', '/about', '/privacy', '/tools/json-studio', '/tools/regex', '/tools/jwt-decoder', '/tools/token-counter', '/tools/rag-playground', '/downloads', '/learn/gen-ai', '/labs/postgresql', '/practice', '/practice/javascript', '/practice/python', '/practice/typescript', '/practice/sql', '/practice/json', ...practiceLessonPaths.filter(path=>path.startsWith('/practice/typescript/')), ...dsaPaths]) updates[path] = '2026-12-02';

// Animated explainers and provider-resilience teaching added across the GenAI course.
for(const path of genPaths) updates[path]='2026-12-02';

// Guided agentic AI path, original runnable tutorials and specific animations.
for(const path of ['/learn/gen-ai',...agenticIds.map(id=>'/learn/gen-ai/'+id)]) updates[path]='2026-12-04';

for(const path of ['/learn/rag','/learn/gen-ai','/learn/gen-ai/agent-reliability',...ragIds.map(id=>'/learn/gen-ai/'+id)]) updates[path]='2026-12-04';

for(const path of sqlCoursePaths) updates[path]='2026-12-04';

// New ordered learning path; it links existing lessons and does not change them.
for(const path of ['/learn/rag','/practice/sql','/practice/python','/practice/json']) updates[path]='2026-12-05';
for(const path of learningPathPaths) updates[path]='2026-12-06';

updates['/']='2026-12-06';
updates['/tools/rxjs']='2026-12-06';
updates['/tools']='2026-12-06';

for(const path of systemDesignPaths) updates[path]='2026-12-14';

function validDate(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value ? value : undefined;
}

export function contentLastModified(path: string, fallback: string, override = process.env.SITE_LASTMOD, now = new Date()) {
  // An operator-supplied whole-site revision must not backdate a known page edit.
  let known = updates[path] || fallback;
  // dailyActivity() changes at midnight UTC. Other routes never use build time.
  if (path === '/play/daily') {
    const day = now.toISOString().slice(0, 10);
    if (day > known) known = day;
  }
  const configured = validDate(override);
  return new Date((configured && configured > known ? configured : known) + 'T00:00:00.000Z');
}
