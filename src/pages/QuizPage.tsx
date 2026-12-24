import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { generateQuiz, scoreQuiz } from '../lib/quiz';
import type { QuizKind, QuizQuestion } from '../types';

export function QuizPage() {
  const { deckId } = useParams();
  const { state, logQuiz, logSession } = useApp();
  const decks = state.decks;
  const [selectedDeck, setSelectedDeck] = useState(deckId ?? decks[0]?.id ?? '');
  const [kinds, setKinds] = useState<QuizKind[]>(['multiple', 'truefalse', 'fill']);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof scoreQuiz> | null>(null);

  const cards = useMemo(
    () => state.cards.filter((card) => card.deckId === selectedDeck),
    [state.cards, selectedDeck],
  );

  function start() {
    const quiz = generateQuiz(cards, { count: Math.min(8, cards.length), kinds });
    setQuestions(quiz);
    setIndex(0);
    setAnswers({});
    setResult(null);
    setStartedAt(new Date().toISOString());
  }

  function submit() {
    if (!questions || !startedAt) return;
    const scored = scoreQuiz(questions, answers);
    setResult(scored);
    logQuiz({
      deckId: selectedDeck,
      score: scored.score,
      total: scored.total,
      completedAt: new Date().toISOString(),
      mistakes: scored.mistakes,
    });
    logSession({
      kind: 'quiz',
      startedAt,
      durationSec: Math.max(1, Math.round((Date.now() - Date.parse(startedAt)) / 1000)),
      deckId: selectedDeck,
    });
  }

  if (result && questions) {
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>
              {result.score} / {result.total}
            </h1>
            <p>
              {result.mistakes.length === 0
                ? 'Perfect score. Run another round whenever you want.'
                : 'Review the misses, then run another round.'}
            </p>
          </div>
          <button className="btn accent" type="button" onClick={start}>
            Try again
          </button>
        </div>
        <section className="panel">
          <h2>Mistakes</h2>
          {result.mistakes.length === 0 ? (
            <p>Perfect score. Every answer landed.</p>
          ) : (
            <div className="list">
              {result.mistakes.map((mistake) => (
                <div className="list-item" key={mistake.prompt}>
                  <div>
                    <strong>{mistake.prompt}</strong>
                    <div className="muted">You wrote: {mistake.given || '—'}</div>
                    <div>Answer: {mistake.expected}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (questions) {
    const question = questions[index];
    const value = answers[question.id] ?? '';
    return (
      <div className="review-stage">
        <div className="page-head">
          <div>
            <h1>Quiz</h1>
            <p>
              Question {index + 1} of {questions.length}
            </p>
          </div>
        </div>
        <section className="panel">
          <p className="muted">{question.kind === 'truefalse' ? 'True or false' : 'Answer the prompt'}</p>
          <h2>{question.prompt}</h2>
          {question.choices ? (
            <div className="list">
              {question.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`quiz-choice ${value === choice ? 'selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: choice }))}
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : (
            <label className="field">
              <span>Your answer</span>
              <input
                value={value}
                onChange={(event) =>
                  setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))
                }
              />
            </label>
          )}
          <div className="row" style={{ marginTop: 16 }}>
            <button
              className="btn secondary"
              type="button"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Back
            </button>
            {index + 1 < questions.length ? (
              <button className="btn" type="button" onClick={() => setIndex(index + 1)}>
                Next
              </button>
            ) : (
              <button className="btn accent" type="button" onClick={submit}>
                Submit quiz
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Quiz</h1>
          <p>Generate a mixed round from any deck: multiple choice, true/false, and fill-in.</p>
        </div>
      </div>
      <section className="panel form-grid">
        <label className="field">
          <span>Deck</span>
          <select value={selectedDeck} onChange={(event) => setSelectedDeck(event.target.value)}>
            {decks.map((deck) => (
              <option key={deck.id} value={deck.id}>
                {deck.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="field">
          <span>Question types</span>
          {(['multiple', 'truefalse', 'fill'] as QuizKind[]).map((kind) => (
            <label key={kind} className="row">
              <input
                type="checkbox"
                checked={kinds.includes(kind)}
                onChange={() =>
                  setKinds((prev) =>
                    prev.includes(kind) ? prev.filter((item) => item !== kind) : [...prev, kind],
                  )
                }
                style={{ width: 'auto' }}
              />
              {kind === 'multiple' ? 'Multiple choice' : kind === 'truefalse' ? 'True / false' : 'Fill in'}
            </label>
          ))}
        </fieldset>
        <button className="btn accent" type="button" disabled={cards.length < 2 || kinds.length === 0} onClick={start}>
          Start quiz
        </button>
        {cards.length < 2 && (
          <p className="muted">
            Need at least two cards. <Link to="/decks">Add some in a deck</Link>.
          </p>
        )}
      </section>
    </div>
  );
}
