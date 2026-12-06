export type PlacementArea = 'foundations' | 'projects' | 'api' | 'sql' | 'llm';
export type PlacementQuestion = {id: string; area: PlacementArea; prompt: string; code?: string; options: string[]; answer: number; explanation: string};

export const areaLabels: Record<PlacementArea, string> = {
  foundations: 'Python foundations',
  projects: 'Python for projects',
  api: 'APIs and HTTP',
  sql: 'SQL and databases',
  llm: 'LLM basics',
};
// Areas are checked in path order. The first one with a missed question decides where to start.
export const areaOrder: PlacementArea[] = ['foundations', 'projects', 'api', 'sql', 'llm'];
export const areaStage: Record<PlacementArea, string> = {
  foundations: 'python-foundations',
  projects: 'python-projects',
  api: 'fastapi',
  sql: 'sql-postgresql',
  llm: 'production',
};

export const stageTitles: Record<string, string> = {
  'python-foundations': 'Python foundations',
  'python-projects': 'Python for real projects',
  fastapi: 'Build APIs with FastAPI',
  'sql-postgresql': 'SQL and PostgreSQL',
  production: 'Production patterns',
  rag: 'Retrieval-augmented generation',
};

export const placementQuestions: PlacementQuestion[] = [
  {
    id: 'sort-in-place', area: 'foundations', prompt: 'What does this program print?',
    code: 'items = [3, 1, 2]\nitems.sort()\nprint(items)',
    options: ['[1, 2, 3]', '[3, 1, 2]', 'None', 'An error'], answer: 0,
    explanation: 'list.sort() sorts the list in place, so printing the list afterwards shows [1, 2, 3]. The method itself returns None.',
  },
  {
    id: 'chained-comparison', area: 'foundations', prompt: 'Which expression is True only when x is between 1 and 10, including both ends?',
    options: ['1 <= x <= 10', 'x >= 1 or x <= 10', 'x > 1 and x < 10', 'x in (1, 10)'], answer: 0,
    explanation: 'Python allows chained comparisons. The “or” version is true for every number, the “>” and “<” version excludes 1 and 10, and “in (1, 10)” only matches those two values.',
  },
  {
    id: 'virtual-environment', area: 'projects', prompt: 'Why would you create a virtual environment for a project?',
    options: ['To keep this project’s installed packages separate from other projects', 'To make Python code run faster', 'To compile Python into machine code', 'To store the project in the cloud'], answer: 0,
    explanation: 'A virtual environment gives each project its own set of installed packages, so versions do not clash between projects.',
  },
  {
    id: 'json-loads', area: 'projects', prompt: 'What does json.loads(\'{"a": 1}\') return in Python?',
    options: ['A dict: {"a": 1}', 'A string', 'A list', 'A set'], answer: 0,
    explanation: 'A JSON object becomes a Python dict. json.loads parses text into Python values.',
  },
  {
    id: 'pydantic-body', area: 'api', prompt: 'In FastAPI, what does declaring a Pydantic model for a request body mainly give you?',
    options: ['Automatic validation and a clear error response when the data does not fit', 'Automatic database tables', 'A faster network connection', 'Encryption of the request'], answer: 0,
    explanation: 'FastAPI uses the model to parse and validate the body and returns a structured error when the data is wrong. It does not create tables or encrypt traffic.',
  },
  {
    id: 'idempotent-method', area: 'api', prompt: 'Which HTTP method is defined as idempotent, so repeating the same request has the same effect as sending it once?',
    options: ['POST', 'PUT', 'PATCH', 'None of them'], answer: 1,
    explanation: 'PUT is idempotent by definition (as are GET and DELETE). POST and PATCH are not guaranteed to be, which is why retries need extra care.',
  },
  {
    id: 'having-clause', area: 'sql', prompt: 'Which SQL clause filters groups after GROUP BY has produced them?',
    options: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], answer: 0,
    explanation: 'WHERE filters rows before grouping. HAVING filters the groups, for example groups whose COUNT is above a number.',
  },
  {
    id: 'rollback', area: 'sql', prompt: 'A transaction fails halfway and you roll it back. What happens to earlier row updates in that transaction?',
    options: ['They are undone', 'They are kept', 'Only the failed statement is undone', 'The table is deleted'], answer: 0,
    explanation: 'A rollback undoes transactional row changes. Consumed sequence numbers may leave gaps, and external actions such as sending an email are not undone.',
  },
  {
    id: 'token-meaning', area: 'llm', prompt: 'In a large language model, what is a token?',
    options: ['A chunk of text, often part of a word, that the model reads and writes', 'A password for the API', 'Exactly one sentence', 'Exactly one character'], answer: 0,
    explanation: 'Models split text into tokens, which are often word pieces. Prices and context limits are measured in tokens.',
  },
  {
    id: 'no-evidence', area: 'llm', prompt: 'A retrieval-augmented generation (RAG) system finds no relevant evidence for a question. What is the safest behaviour?',
    options: ['Say there is not enough evidence instead of guessing', 'Answer from general knowledge without saying so', 'Return the longest document', 'Retry until some document matches'], answer: 0,
    explanation: 'A grounded system abstains when the evidence is missing. Guessing or forcing a match produces confident answers that are not supported.',
  },
];

export type PlacementResult = {
  correct: number;
  total: number;
  byArea: {area: PlacementArea; label: string; correct: number; total: number}[];
  stageId: string;
  message: string;
};

// answers[i] is the chosen option index for question i, or undefined when unanswered (counted as missed).
export function placementResult(answers: readonly (number | undefined)[], questions: readonly PlacementQuestion[] = placementQuestions): PlacementResult {
  const byArea = areaOrder.map(area => {
    const own = questions.map((q, i) => ({q, i})).filter(({q}) => q.area === area);
    return {area, label: areaLabels[area], correct: own.filter(({q, i}) => answers[i] === q.answer).length, total: own.length};
  });
  const correct = byArea.reduce((sum, item) => sum + item.correct, 0);
  const missed = byArea.find(item => item.correct < item.total);
  if (!missed) {
    return {correct, total: questions.length, byArea, stageId: 'rag', message: 'You answered every question correctly. Start at retrieval-augmented generation. Production patterns are not tested here, so skim them if you have not run services under load.'};
  }
  if (missed.area === 'llm') {
    return {correct, total: questions.length, byArea, stageId: 'production', message: 'You are comfortable with the earlier areas. Production patterns come next and are not tested here, so skim them and then continue with LLM engineering basics.'};
  }
  return {correct, total: questions.length, byArea, stageId: areaStage[missed.area], message: `Start with “${stageTitles[areaStage[missed.area]]}”. You can skip the earlier stages.`};
}
