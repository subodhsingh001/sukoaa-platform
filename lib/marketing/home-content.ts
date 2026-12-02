// Shared visitor-facing copy keeps the page, metadata and FAQ schema in sync.
export const learningTagline = 'Learn by running real code.';
export const homeTitle = 'Learn to Code in Your Browser | Sukoaa';
export const homeDescription = 'Learn Python, practise JavaScript and SQL, and explore FastAPI and GenAI with runnable examples in your browser. Start without an account.';
export const homeHeading = 'Learn by running real code in your browser';
export const homeFaqs = [
  {q: 'Can I learn without an account?', a: 'Yes. Read the Python, GenAI and system design lessons, run supported browser playgrounds and try practice activities without signing in. Accounts are optional for supported cloud saves.'},
  {q: 'Where should I start?', a: 'New to coding? Start with Python chapter 1. If you already know the basics, choose JavaScript or SQL practice, the FastAPI lab, or the GenAI engineering course. Each explains what to try next.'},
  {q: 'Which code can I run in my browser?', a: 'JavaScript, TypeScript, Python, HTML/CSS and SQLite have browser playgrounds. Dedicated labs cover FastAPI, PostgreSQL, PHP, Laravel and Tailwind CSS. React projects have local previews; Angular, Next.js and experimental Node.js need a compatible browser runtime. Each guide explains package support and limits.'},
  {q: 'How do I keep my code and learning progress?', a: 'Use Save local or export your work before leaving a tool. Local progress stays on this device and can be lost when browser data is cleared. Play & Learn offers optional account sync; Python course checkmarks stay on this device. Supported tools also offer cloud project saves when sign-in is available.'},
] as const;
export const learningGoals = [
  {title: 'I’m new to Python', description: 'Learn one idea at a time with diagrams, small examples and a practice task. Start with variables and build towards a project.', links: [{label: 'Start Python chapter 1', href: '/learn/python/variables-and-memory'}, {label: 'See the Python course', href: '/learn/python'}]},
  {title: 'I want coding practice', description: 'Work through JavaScript or SQL exercises with hints, expected output and explained solutions. Then solve DSA problems with automatic checks.', links: [{label: 'Practise JavaScript', href: '/practice/javascript'}, {label: 'Practise SQL', href: '/practice/sql'}, {label: 'Try graded DSA problems', href: '/practice/dsa'}]},
  {title: 'I want to build APIs', description: 'Follow the Python backend project, test FastAPI requests and explore PostgreSQL queries in separate browser labs.', links: [{label: 'Follow the FastAPI project', href: '/learn/python/track-fastapi'}, {label: 'Open the PostgreSQL lab', href: '/labs/postgresql'}]},
  {title: 'I’m learning GenAI engineering', description: 'Study tokens, retrieval and agents through lessons and worked tasks. Use the interview library to practise explaining your decisions.', links: [{label: 'Start the GenAI course', href: '/learn/gen-ai'}, {label: 'Practise interview answers', href: '/interview-prep/genai'}]},
] as const;
