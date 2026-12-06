'use client';
import {useEffect, useState} from 'react';
import {walkthroughs} from '@/lib/learning-path/walkthroughs';

export function PathWalkthrough({lessonId}: {lessonId: string}) {
  const demo = walkthroughs[lessonId];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(4000);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => { setReduced(query.matches); if (query.matches) setPlaying(false); };
    change(); query.addEventListener('change', change);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => { query.removeEventListener('change', change); document.removeEventListener('visibilitychange', hide); };
  }, []);
  useEffect(() => {
    if (!playing || !demo) return;
    const timer = window.setTimeout(() => {
      if (step < demo.steps.length - 1) setStep(step + 1);
      else setPlaying(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, step, delay, demo]);
  if (!demo) return null;
  const current = demo.steps[step];
  function move(next: number) { setPlaying(false); setStep(next); }
  return (
    <section className={'lp-walk' + (playing && !reduced ? ' lp-walk-playing' : '')} aria-labelledby={demo.id + '-walk-title'}>
      <p className="lp-eyebrow">See it happen · local teaching simulation</p>
      <h2 id={demo.id + '-walk-title'}>{demo.title}</h2>
      <p>{demo.summary}</p>
      <div className="lp-walk-lanes" aria-label="Parts of the workflow">
        {demo.lanes.map((lane, index) => (
          <div key={lane} className={'lp-walk-lane' + (current.at === index ? ' lp-walk-active' : '')} aria-current={current.at === index ? 'step' : undefined}>
            <span className="lp-walk-dot" aria-hidden="true" /><span>{lane}</span>
            {current.at === index && <strong>Active</strong>}
          </div>
        ))}
      </div>
      <div className="lp-walk-caption" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <p className="lp-note">Step {step + 1} of {demo.steps.length}</p>
        <h3>{current.title}</h3>
        <p>{current.caption}</p>
        <pre tabIndex={0} aria-label="Current example state"><code>{current.state}</code></pre>
      </div>
      <div className="lp-walk-controls">
        <button type="button" className="lp-secondary" onClick={() => move(Math.max(0, step - 1))} disabled={step === 0}>Previous step</button>
        <button type="button" className="lp-button" aria-pressed={playing} onClick={() => { if (!playing && step === demo.steps.length - 1) setStep(0); setPlaying(!playing); }}>{playing ? 'Pause' : step === demo.steps.length - 1 ? 'Replay' : 'Play walkthrough'}</button>
        <button type="button" className="lp-secondary" onClick={() => move(Math.min(demo.steps.length - 1, step + 1))} disabled={step === demo.steps.length - 1}>Next step</button>
        <label>Step time <select value={delay} onChange={event => setDelay(Number(event.target.value))}><option value={6000}>6 seconds</option><option value={4000}>4 seconds</option><option value={2000}>2 seconds</option></select></label>
      </div>
      <p><strong>Remember:</strong> {demo.takeaway}</p>
      {reduced && <p className="lp-note">Reduced motion is enabled. The moving marker is disabled; use the step controls or play the captions.</p>}
      <details className="lp-walk-transcript"><summary>Read the complete walkthrough</summary><ol>{demo.steps.map(item => <li key={item.title}><strong>{item.title}.</strong> {item.caption}</li>)}</ol></details>
    </section>
  );
}
