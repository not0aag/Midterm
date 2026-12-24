import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { reviewsByDay, retentionRate, studyMinutes } from '../lib/analytics';
import { daysUntil, formatLongDate, todayKey } from '../lib/dates';
import { currentStreak } from '../lib/streak';

export function DashboardPage() {
  const { state, dueCount } = useApp();
  const { resolved } = useTheme();
  const today = todayKey();
  const upcoming = [...state.exams].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const chart = reviewsByDay(state.reviews, 7);
  const axis = resolved === 'dark' ? '#b3aa9c' : '#5c564c';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Today’s desk</h1>
          <p>Review what’s due, keep the streak alive, and glance at the next exam.</p>
        </div>
        <div className="row">
          <Link className="btn accent" to="/review">
            Review {dueCount} due
          </Link>
          <Link className="btn secondary" to="/quiz">
            Start a quiz
          </Link>
        </div>
      </div>

      <div className="grid stats">
        <article className="stat">
          <span>Cards due</span>
          <strong>{dueCount}</strong>
        </article>
        <article className="stat">
          <span>Streak</span>
          <strong>{currentStreak(state.streak)}d</strong>
        </article>
        <article className="stat">
          <span>Retention</span>
          <strong>{retentionRate(state.reviews)}%</strong>
        </article>
        <article className="stat">
          <span>Time studied</span>
          <strong>{studyMinutes(state)}m</strong>
        </article>
      </div>

      <div className="grid two-col" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Decks</h2>
          <div className="list">
            {state.decks.map((deck) => {
              const cards = state.cards.filter((card) => card.deckId === deck.id);
              const due = cards.filter((card) => card.due <= today).length;
              return (
                <div className="list-item" key={deck.id}>
                  <div>
                    <strong>{deck.name}</strong>
                    <div className="muted">
                      {deck.course} · {cards.length} cards · {due} due
                    </div>
                  </div>
                  <Link className="btn secondary" to={`/review/${deck.id}`}>
                    Study
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
        <section className="panel">
          <h2>Upcoming exams</h2>
          {upcoming.length === 0 ? (
            <p className="empty">No exams yet. Add one in the planner.</p>
          ) : (
            <div className="list">
              {upcoming.map((exam) => {
                const days = daysUntil(exam.date);
                return (
                  <div className="list-item" key={exam.id}>
                    <div>
                      <strong>{exam.title}</strong>
                      <div className="muted">
                        {exam.course} · {formatLongDate(exam.date)}
                      </div>
                    </div>
                    <strong>{days < 0 ? 'Done' : days === 0 ? 'Today' : `${days}d`}</strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Reviews this week</h2>
        <div className="chart-wrap">
          <ResponsiveContainer>
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="label" stroke={axis} />
              <YAxis allowDecimals={false} stroke={axis} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--accent)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
