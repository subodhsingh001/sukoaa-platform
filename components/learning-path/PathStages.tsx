'use client';
import {useEffect, useState} from 'react';
import type {PathStage} from '@/lib/learning-path/path';
import {hours} from '@/lib/learning-path/format';
import {courseKeys, emptyCompleted, isDone, nextLesson, overallProgress, parseCourseCompleted, progressKeys, stageProgress} from '@/lib/learning-path/progress';
import type {CompletedByCourse} from '@/lib/learning-path/progress';

export function PathStages({stages}: {stages: PathStage[]}) {
  const [completed, setCompleted] = useState<CompletedByCourse>(emptyCompleted);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    function read() {
      const next = emptyCompleted();
      try {
        for (const course of courseKeys) next[course] = new Set(parseCourseCompleted(course,localStorage.getItem(progressKeys[course]),stages.flatMap(stage=>stage.items.filter(item=>item.kind==='lesson'&&item.course===course).map(item=>item.kind==='lesson'?item.id:''))));
        setUnavailable(false);
      } catch {
        setUnavailable(true);
      }
      setCompleted(next);
      setReady(true);
    }
    read();
    // Update when another tab changes a course, or when the learner returns to this tab.
    window.addEventListener('storage', read);
    window.addEventListener('focus', read);
    window.addEventListener('sukoaa-path-progress', read);
    return () => {
      window.removeEventListener('storage', read);
      window.removeEventListener('focus', read);
      window.removeEventListener('sukoaa-path-progress', read);
    };
  }, [stages]);

  const total = overallProgress(stages, completed);
  const next = nextLesson(stages, completed);
  const first = stages[0].items.find(item => item.kind === 'lesson');
  const started = ready && total.done > 0;

  return (
    <>
      <section className="lp-summary" aria-labelledby="lp-progress-heading">
        <h2 id="lp-progress-heading">Your progress</h2>
        <p>
          <strong>{ready ? total.done : 0} of {total.total}</strong> lessons marked complete.
          {' '}Checkmarks come from each course and stay in this browser. This progress summary does not send them to a server. Checkmarks are self-reported, not an assessment of skill.
        </p>
        <progress className="lp-bar" value={ready ? total.done : 0} max={total.total} aria-label="Lessons marked complete on this path" />
        {unavailable && <p role="status" className="lp-note">Progress storage is unavailable in this browser, so checkmarks cannot be shown here.</p>}
        {started && next && <a className="lp-button" href={next.href}>Continue with {next.title}</a>}
        {!started && first && first.kind === 'lesson' && <a className="lp-button" href={first.href}>Start with {first.title}</a>}
        {started && !next && <p><strong>You have marked every lesson on this path complete.</strong> Review the stage checkpoints and build the capstone next.</p>}
      </section>

      <ol className="lp-stages">
        {stages.map((stage, index) => {
          const progress = stageProgress(stage, completed);
          const minutes = stage.items.reduce((sum, item) => sum + (item.kind === 'lesson' ? item.minutes : 0), 0);
          return (
            <li key={stage.id} className="lp-stage" id={stage.id}>
              <h3><span className="lp-number">Stage {index + 1}</span> {stage.title}</h3>
              <p className="lp-goal">{stage.goal}</p>
              <p className="lp-meta">
                {progress.total > 0 ? <>{ready ? progress.done : 0} of {progress.total} lessons complete · about {hours(minutes)}</> : 'Project stage'}
              </p>
              <ul className="lp-items">
                {stage.items.map(item => item.kind === 'lesson' ? (
                  <li key={item.href}>
                    <a href={item.href}>{item.title}</a>
                    <span className="lp-time">{item.minutes} min</span>
                    {ready && isDone(completed, item) && <span className="lp-done">Marked complete</span>}
                  </li>
                ) : (
                  <li key={item.href} className="lp-resource">
                    <span className="lp-label">{item.label}</span> <a href={item.href}>{item.title}</a>
                  </li>
                ))}
                {stage.planned.map(item => (
                  <li key={item.title} className="lp-planned">
                    <span className="lp-label">In preparation</span> <strong>{item.title}</strong>
                    <span className="lp-summary-text">{item.summary}</span>
                  </li>
                ))}
              </ul>
              <p className="lp-checkpoint"><strong>Checkpoint:</strong> {stage.checkpoint}</p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
