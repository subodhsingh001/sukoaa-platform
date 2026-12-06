import type {PathExample, PathLessonData} from '@/lib/learning-path/lessons';
import {PathWalkthrough} from '@/components/learning-path/PathWalkthrough';
import {LessonCheck} from '@/components/learning-path/LessonCheck';
import '@/components/learning-path/learning-path.css';

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Example({example}: {example: PathExample}) {
  return (
    <div className="lp-example">
      <h3>{example.title}</h3>
      {example.files.map(file => (
        <figure key={file.name} className="lp-code">
          <figcaption>{file.name}</figcaption>
          <pre tabIndex={0}><code>{file.code}</code></pre>
        </figure>
      ))}
      {example.command && (
        <>
          <p className="lp-code-label">Run it</p>
          <pre tabIndex={0} className="lp-command"><code>$ {example.command}</code></pre>
        </>
      )}
      {example.output && (
        <>
          <p className="lp-code-label">Output</p>
          <pre tabIndex={0} className="lp-output" aria-label="Output"><code>{example.output}</code></pre>
        </>
      )}
      {example.note && <p className="lp-note">{example.note}</p>}
    </div>
  );
}

export function PathLessonView({lesson, stageTitle}: {lesson: PathLessonData; stageTitle: string}) {
  return (
    <div className="lp-shell lp-lesson">
      <section className="lp-hero">
        <p className="lp-eyebrow">Python backend and AI engineering path · {stageTitle}</p>
        <h1>{lesson.title}</h1>
        <p className="lp-lead">{lesson.intro}</p>
        <p className="lp-facts">About {lesson.minutes} minutes · code examples run on your own computer</p>
      </section>
      <section>
        <h2>What you will learn</h2>
        <ul>{lesson.goals.map(goal => <li key={goal}>{goal}</li>)}</ul>
      </section>
      <PathWalkthrough key={lesson.id} lessonId={lesson.id} />
      {lesson.sections.map(section => (
        <section key={section.title} id={slug(section.title)}>
          <h2>{section.title}</h2>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {section.bullets && <ul>{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
          {section.examples?.map(example => <Example key={example.title} example={example} />)}
          {section.links && <p>{section.links.map((link, index) => <span key={link.href}>{index > 0 && ' · '}<a href={link.href}>{link.label}</a></span>)}</p>}
        </section>
      ))}
      <section id="common-mistakes">
        <h2>Common mistakes</h2>
        <ul>{lesson.mistakes.map(item => <li key={item}>{item}</li>)}</ul>
      </section>
      <LessonCheck lessonId={lesson.id} questions={lesson.check} />
      <section id="recap">
        <h2>Recap</h2>
        <ul>{lesson.recap.map(item => <li key={item}>{item}</li>)}</ul>
      </section>
      <section id="references">
        <h2>References</h2>
        <ul>{lesson.references.map(ref => <li key={ref.href}><a href={ref.href} rel="noopener noreferrer">{ref.label}</a></li>)}</ul>
        <p className="lp-note">Check official documentation for the versions you use. Examples use fictional data.</p>
      </section>
    </div>
  );
}
