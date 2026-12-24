import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { exportDeckCsv, importDeckCsv } from '../lib/importExport';
import { renderMarkdown } from '../lib/markdown';

export function DeckDetailPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { state, addCard, deleteCard, deleteDeck, updateDeck, addCards } = useApp();
  const deck = state.decks.find((item) => item.id === deckId);
  const cards = useMemo(
    () => state.cards.filter((card) => card.deckId === deckId),
    [state.cards, deckId],
  );
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [notes, setNotes] = useState(deck?.notes ?? '');

  if (!deck) {
    return (
      <div className="panel empty">
        Deck not found. <Link to="/decks">Back to decks</Link>
      </div>
    );
  }

  function onAdd(event: FormEvent) {
    event.preventDefault();
    if (!front.trim() || !back.trim() || !deck) return;
    addCard(deck.id, front.trim(), back.trim());
    setFront('');
    setBack('');
  }

  function downloadCsv() {
    if (!deck) return;
    const blob = new Blob([exportDeckCsv(deck, state.cards)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${deck.name.replaceAll(' ', '-').toLowerCase()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(file: File) {
    if (!deck) return;
    const text = await file.text();
    addCards(importDeckCsv(deck.id, text));
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{deck.name}</h1>
          <p>
            {deck.course} · {cards.length} cards
          </p>
        </div>
        <div className="row">
          <Link className="btn accent" to={`/review/${deck.id}`}>
            Review
          </Link>
          <Link className="btn secondary" to={`/quiz/${deck.id}`}>
            Quiz
          </Link>
          <button className="btn secondary" type="button" onClick={downloadCsv}>
            Export CSV
          </button>
          <label className="btn secondary">
            Import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onImport(file);
              }}
            />
          </label>
          <button
            className="btn danger"
            type="button"
            onClick={() => {
              deleteDeck(deck.id);
              navigate('/decks');
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid two-col">
        <section className="panel">
          <h2>Cards</h2>
          <form className="form-grid" onSubmit={onAdd} style={{ marginBottom: 16 }}>
            <label className="field">
              <span>Front</span>
              <input value={front} onChange={(event) => setFront(event.target.value)} required />
            </label>
            <label className="field">
              <span>Back</span>
              <input value={back} onChange={(event) => setBack(event.target.value)} required />
            </label>
            <button className="btn" type="submit">
              Add card
            </button>
          </form>
          <div className="list">
            {cards.map((card) => (
              <div className="list-item" key={card.id}>
                <div>
                  <strong>{card.front}</strong>
                  <div className="muted">{card.back}</div>
                </div>
                <button className="btn secondary" type="button" onClick={() => deleteCard(card.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Notes</h2>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            onBlur={() => updateDeck(deck.id, { notes })}
            aria-label="Deck notes"
          />
          <div
            className="notes"
            style={{ marginTop: 16 }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(notes) }}
          />
        </section>
      </div>
    </div>
  );
}
