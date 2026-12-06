'use client';
import {useState} from 'react';
import {placementQuestions, placementResult} from '@/lib/learning-path/placement';
import type {PlacementResult} from '@/lib/learning-path/placement';

const total = placementQuestions.length;

// A short self-check that recommends a starting stage. Answers stay in this component; nothing is saved or sent.
export function PlacementQuiz() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => placementQuestions.map(() => undefined));
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [notice, setNotice] = useState('');

  function choose(question: number, option: number) {
    setAnswers(current => current.map((value, index) => (index === question ? option : value)));
    setResult(null);
    setNotice('');
  }
  function check() {
    if (answers.some(value => value === undefined)) {
      setResult(null);
      setNotice(`Answer all ${total} questions to see where to start.`);
      return;
    }
    setNotice('');
    setResult(placementResult(answers));
  }
  function reset() {
    setAnswers(placementQuestions.map(() => undefined));
    setResult(null);
    setNotice('');
  }

  return (
    <section className="lp-quiz" aria-labelledby="lp-quiz-heading">
      <h2 id="lp-quiz-heading">Find your starting point</h2>
      <p>Ten short questions across five areas. Your answers are not saved or sent anywhere, and this is a guide, not a grade.</p>
      <form onSubmit={event => { event.preventDefault(); check(); }}>
        {placementQuestions.map((question, index) => (
          <fieldset key={question.id} className="lp-question">
            <legend>{index + 1}. {question.prompt}</legend>
            {question.code && <pre tabIndex={0} aria-label="Code example"><code>{question.code}</code></pre>}
            {question.options.map((option, optionIndex) => (
              <label key={option} className="lp-option">
                <input type="radio" name={'lp-q-' + question.id} checked={answers[index] === optionIndex} onChange={() => choose(index, optionIndex)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <div className="lp-quiz-actions">
          <button type="submit" className="lp-button">Check my answers</button>
          <button type="button" className="lp-secondary" onClick={reset}>Start over</button>
        </div>
      </form>
      <div role="status" aria-live="polite">
        {notice && <p className="lp-note">{notice}</p>}
        {result && (
          <div className="lp-result">
            <h3>You answered {result.correct} of {result.total} correctly</h3>
            <ul>
              {result.byArea.map(item => <li key={item.area}>{item.label}: {item.correct} of {item.total}</li>)}
            </ul>
            <p><strong>{result.message}</strong></p>
            <p><a className="lp-button" href={'#' + result.stageId}>Go to that stage</a></p>
            {result.correct < result.total && (
              <>
                <h4>Questions to review</h4>
                <ul>
                  {placementQuestions.map((question, index) => answers[index] === question.answer ? null : (
                    <li key={question.id}><strong>{index + 1}.</strong> {question.explanation}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
