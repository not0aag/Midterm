import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { todayKey } from '../lib/dates';
import { previewIntervals } from '../lib/sm2';
import type { Rating } from '../types';

const RATINGS: { rating: Rating; label: string; key: string }[] = [
  { rating: 'again', label: 'Again', key: '1' },
  { rating: 'hard', label: 'Hard', key: '2' },
  { rating: 'good', label: 'Good', key: '3' },
  { rating: 'easy', label: 'Easy', key: '4' },
];

export function ReviewPage() {
  const { deckId } = useParams();
  const { state, reviewCard, logSession } = useApp();
  const startedAt = useMemo(() => new Date().toISOString(), []);
  const queue = useMemo(() => {
    const today = todayKey();
    return state.cards.filter((card) => card.due <= today && (!deckId || card.deckId === deckId));
    // Snapshot the due queue when the session starts or the deck changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const card = queue[index];
  const deck = state.decks.find((item) => item.id === card?.deckId);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        setFlipped(true);
      }
      if (!flipped) return;
      const match = RATINGS.find((item) => item.key === event.key);
      if (match) rate(match.rating);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function finish() {
    const durationSec = Math.max(1, Math.round((Date.now() - Date.parse(startedAt)) / 1000));
    logSession({ kind: 'review', startedAt, durationSec, deckId });
  }

  function rate(rating: Rating) {
    if (!card) return;
    reviewCard(card.id, rating);
    const nextDone = done + 1;
    setDone(nextDone);
    setFlipped(false);
    if (index + 1 >= queue.length) {
      finish();
      setIndex(queue.length);
    } else {
      setIndex(index + 1);
    }
  }

  if (queue.length === 0) {
    return (
      <div className="panel empty">
        <h1>Nothing due</h1>
        <p>You’re caught up. Add cards or come back when the next interval lands.</p>
        <Link className="btn accent" to="/decks">
          Browse decks
        </Link>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="panel empty">
        <h1>Session complete</h1>
        <p>
          You reviewed {done} card{done === 1 ? '' : 's'}. Nice work.
        </p>
        <Link className="btn accent" to="/">
          Back home
        </Link>
      </div>
    );
  }

  const preview = previewIntervals(card);

  return (
    <div className="review-stage">
      <div className="page-head">
        <div>
          <h1>Review</h1>
          <p>
            {deck?.name ?? 'Mixed decks'} · {index + 1} of {queue.length}
          </p>
        </div>
      </div>
      <div className="progress-bar" aria-hidden="true">
        <span style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>
      <button
        className="flashcard"
        type="button"
        onClick={() => setFlipped(true)}
        style={{ marginTop: 16, width: '100%' }}
      >
        <span className="kicker">{flipped ? 'Answer' : 'Prompt'}</span>
        <h2>{flipped ? card.back : card.front}</h2>
        <p className="muted">{flipped ? 'How well did you remember?' : 'Space or click to flip'}</p>
      </button>
      {flipped && (
        <div className="ratings">
          {RATINGS.map((item) => (
            <button key={item.rating} type="button" onClick={() => rate(item.rating)}>
              {item.label}
              <small>
                {item.key} · {preview[item.rating]}d
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
