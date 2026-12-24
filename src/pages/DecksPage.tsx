import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { deckMastery } from '../lib/analytics';
import { todayKey } from '../lib/dates';
import { DECK_COLORS } from '../lib/sampleData';

export function DecksPage() {
  const { state, addDeck } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [description, setDescription] = useState('');
  const today = todayKey();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    addDeck({
      name: name.trim(),
      course: course.trim() || 'General',
      description: description.trim(),
      color: DECK_COLORS[state.decks.length % DECK_COLORS.length],
      notes: '',
    });
    setName('');
    setCourse('');
    setDescription('');
    setOpen(false);
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Decks</h1>
          <p>Organise courses, keep notes nearby, and jump into review.</p>
        </div>
        <button className="btn accent" type="button" onClick={() => setOpen((value) => !value)}>
          {open ? 'Close' : 'New deck'}
        </button>
      </div>

      {open && (
        <form className="panel form-grid" onSubmit={onSubmit} style={{ marginBottom: 16 }}>
          <label className="field">
            <span>Deck name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label className="field">
            <span>Course</span>
            <input value={course} onChange={(event) => setCourse(event.target.value)} />
          </label>
          <label className="field">
            <span>Description</span>
            <input value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <button className="btn" type="submit">
            Create deck
          </button>
        </form>
      )}

      <div className="grid deck-grid">
        {state.decks.map((deck) => {
          const cards = state.cards.filter((card) => card.deckId === deck.id);
          const due = cards.filter((card) => card.due <= today).length;
          return (
            <Link className="deck-card" key={deck.id} to={`/decks/${deck.id}`}>
              <span className="swatch" style={{ background: deck.color }} />
              <h2>{deck.name}</h2>
              <p className="muted">{deck.course}</p>
              <p className="muted">{deck.description}</p>
              <div className="row">
                <span>{cards.length} cards</span>
                <span>{due} due</span>
                <span>{deckMastery(deck, state.cards)}% mature</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
