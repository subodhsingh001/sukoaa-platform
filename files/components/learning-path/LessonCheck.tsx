'use client';
import {useEffect, useState} from 'react';
import type {PathCheckQuestion} from '@/lib/learning-path/lessons';
import {readPathProgress, togglePathCompleted, progressKeys} from '@/lib/learning-path/progress';

const KEY = progressKeys.path;

// A short self-check and a "mark complete" button. Both stay in this browser.
export function LessonCheck({lessonId, questions}: {lessonId: string; questions: PathCheckQuestion[]}) {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const [checked, setChecked] = useState(false);
  const [complete, setComplete] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    try {
      setComplete(readPathProgress(localStorage.getItem(KEY)).completed.includes(lessonId));
    } catch {
      setUnavailable(true);
    }
  }, [lessonId]);

  function toggle() {
    try {
      const encoded = togglePathCompleted(localStorage.getItem(KEY), lessonId);
      if (encoded === null) { setUnavailable(true); return; }
      localStorage.setItem(KEY, encoded);
      setComplete(readPathProgress(encoded).completed.includes(lessonId));
      window.dispatchEvent(new Event('sukoaa-path-progress'));
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    }
  }

  const score = answers.filter((answer, index) => answer === questions[index].answer).length;
  return (
    <section className="lp-quiz" aria-labelledby="lp-check-heading">
      <h2 id="lp-check-heading">Check your understanding</h2>
      <form onSubmit={event => { event.preventDefault(); setChecked(true); }}>
        {questions.map((question, index) => (
          <fieldset key={question.q} className="lp-question">
            <legend>{index + 1}. {question.q}</legend>
            {question.options.map((option, optionIndex) => (
              <label key={option} className="lp-option">
                <input type="radio" name={'lp-check-' + index} checked={answers[index] === optionIndex}
                  onChange={() => { setAnswers(current => current.map((value, i) => (i === index ? optionIndex : value))); setChecked(false); }} />
                <span>{option}</span>
              </label>
            ))}
            {checked && (
              <p role="status" className="lp-note">
                <strong>{answers[index] === question.answer ? 'Correct. ' : answers[index] === undefined ? 'Not answered. ' : 'Not quite. '}</strong>
                {question.explanation}
              </p>
            )}
          </fieldset>
        ))}
        <div className="lp-quiz-actions">
          <button type="submit" className="lp-button">Check my answers</button>
        </div>
      </form>
      <div role="status" aria-live="polite">
        {checked && <p><strong>You answered {score} of {questions.length} correctly.</strong></p>}
      </div>
      <div className="lp-complete">
        <button type="button" className="lp-secondary" aria-pressed={complete} onClick={toggle}>
          {complete ? 'Marked complete. Undo' : 'Mark this lesson complete'}
        </button>
        {unavailable && <p role="status" className="lp-note">Progress could not be saved. Storage may be blocked or use an unsupported format. Your existing saved data has been kept.</p>}
      </div>
    </section>
  );
}
