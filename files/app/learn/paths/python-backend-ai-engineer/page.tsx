import {SiteFrame, Crumbs, Questions} from '@/components/marketing/SiteFrame';
import {pageMetadata, jsonLd, canonicalOrigin, breadcrumbs} from '@/lib/marketing/site';
import {learningPath, pathLessons, pathMinutes, hours} from '@/lib/learning-path/path';
import {PlacementQuiz} from '@/components/learning-path/PlacementQuiz';
import {PathStages} from '@/components/learning-path/PathStages';
import '@/components/learning-path/learning-path.css';

export const metadata = pageMetadata(
  'Python Backend and AI Engineering Learning Path',
  'Learn Python, FastAPI, PostgreSQL, RAG and AI agents in one ordered path. Visual lessons, browser practice and local projects; no account needed to start.',
  learningPath.href,
);

export default function PythonBackendAiPath() {
  const origin = canonicalOrigin();
  const lessonCount = pathLessons.length;
  const length = hours(pathMinutes);
  const faq = [
    {q: 'Do I need an account?', a: 'No. Lesson checkmarks are saved in your browser by each course. Clearing your browser data removes them. Python, GenAI and system design offer progress exports; SQL checkmarks currently stay only on this device.'},
    {q: 'Do I need paid model access?', a: 'Most visual lessons and browser exercises use sample data or labelled simulations. Live model examples need the provider access or local model described in that lesson. Local projects also need their listed tools and packages.'},
    {q: 'How long does the path take?', a: `The lessons add up to about ${length} at the listed pace, plus practice and the capstone. Skip the stages you already know.`},
    {q: 'Are all stages published?', a: 'All listed lessons and the capstone starter are available. The capstone is a local backend and retrieval exercise with fictional data; it is not an authenticated hosted service or a complete LLM application.'},
    {q: 'Will this get me a job?', a: 'No path can promise that. It gives you skills to practise and a project you can explain. Keep practising and keep building.'},
  ];
  return (
    <SiteFrame>
      <Crumbs name="Python backend and AI engineering path" />
      <div className="lp-shell">
        <section className="lp-hero">
          <p className="lp-eyebrow">Learning path</p>
          <h1>Python backend and AI engineering path</h1>
          <p className="lp-lead">Follow one ordered path from Python basics to FastAPI, PostgreSQL, retrieval-augmented generation and AI agents. Start with browser examples, practise each stage and use the local setup instructions when a project needs them. Build toward a project you can explain.</p>
          <p className="lp-facts">{lessonCount} lessons from existing Sukoaa courses · about {length} before practice · no account needed to start</p>
        </section>

        <p className="lp-note">You can start in the browser. Virtual environments, a full FastAPI/PostgreSQL server and live model examples need the local tools or provider access listed in their lessons. The four prerequisite lessons and the capstone run locally. The starter uses keyword retrieval; later lessons explain embeddings and model-generated answers.</p>
        <nav className="lp-stage-nav" aria-label="Learning path stages">{learningPath.stages.map((stage,index)=><a key={stage.id} href={'#'+stage.id}>{index+1}. {stage.title}</a>)}</nav>
        <details className="lp-quiz-wrap"><summary>Find your starting point: optional self-check</summary><PlacementQuiz /></details>
        <PathStages stages={learningPath.stages} />

        <section>
          <h2>Who this path is for</h2>
          <div className="lp-columns">
            <div className="lp-card">
              <h3>A good fit</h3>
              <ul>
                <li>Developers who want to build backend services and AI features.</li>
                <li>Learners with a little programming experience who want an ordered route.</li>
                <li>Developers moving from another stack who want to skip stages they know.</li>
              </ul>
            </div>
            <div className="lp-card">
              <h3>Not designed for</h3>
              <ul>
                <li>Anyone looking for a certificate or a guaranteed job outcome.</li>
                <li>Video-only learning. Lessons combine reading, animation and runnable code.</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2>What you will be able to do</h2>
          <ul>
            <li>Write and organise Python programs and small projects.</li>
            <li>Build and try a FastAPI service with validated requests.</li>
            <li>Design a PostgreSQL schema, write reliable queries and keep updates safe.</li>
            <li>Explain when caching, queues, rate limits and circuit breakers help.</li>
            <li>Build a retrieval service that cites its sources or says it does not know.</li>
            <li>Build a bounded agent and test how it fails.</li>
          </ul>
        </section>

        <section>
          <h2>How to use it</h2>
          <p>Work in order, or use a stage’s checkpoint to decide what to review. Each stage lists its lessons, its practice and a checkpoint. Time estimates are guides for the published lessons, not a completion deadline. System design lessons use a 20-minute planning estimate per lesson. Capstone and practice time are additional and have not been measured. The lessons use fictional data and clearly labelled teaching substitutes, so check official documentation before using a pattern in production.</p>
          <p className="lp-facts">Path reviewed 6 December 2026.</p>
        </section>

        <Questions items={faq} />

        {origin && (
          <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLd({
              '@context': 'https://schema.org', '@type': 'Course',
              name: learningPath.title,
              description: 'An ordered path through Python, FastAPI, SQL and PostgreSQL, production patterns, retrieval-augmented generation and AI agents.',
              url: origin + learningPath.href,
              provider: {'@type': 'Organization', name: 'Sukoaa', url: origin},
              inLanguage: 'en', isAccessibleForFree: true,
              timeRequired: 'PT' + Math.round(pathMinutes / 60) + 'H',
            })}} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLd(breadcrumbs([{name: 'Home', path: '/'}, {name: learningPath.title, path: learningPath.href}]))}} />
          </>
        )}
      </div>
    </SiteFrame>
  );
}
