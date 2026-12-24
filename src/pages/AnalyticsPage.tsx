import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import {
  retentionByDay,
  retentionRate,
  reviewsByDay,
  studyMinutes,
  timeByKind,
  weakCards,
} from '../lib/analytics';
import { currentStreak } from '../lib/streak';

export function AnalyticsPage() {
  const { state } = useApp();
  const { resolved } = useTheme();
  const axis = resolved === 'dark' ? '#b3aa9c' : '#5c564c';
  const reviews = reviewsByDay(state.reviews, 14);
  const retention = retentionByDay(state.reviews, 14);
  const weak = weakCards(state.cards);
  const time = timeByKind(state);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Progress</h1>
          <p>Streaks, retention, weak cards, and where your study time actually goes.</p>
        </div>
      </div>
      <div className="grid stats">
        <article className="stat">
          <span>Current streak</span>
          <strong>{currentStreak(state.streak)}d</strong>
        </article>
        <article className="stat">
          <span>Longest streak</span>
          <strong>{state.streak.longest}d</strong>
        </article>
        <article className="stat">
          <span>Retention</span>
          <strong>{retentionRate(state.reviews)}%</strong>
        </article>
        <article className="stat">
          <span>Minutes studied</span>
          <strong>{studyMinutes(state)}</strong>
        </article>
      </div>
      <div className="grid two-col" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Reviews, last 14 days</h2>
          <div className="chart-wrap">
            <ResponsiveContainer>
              <BarChart data={reviews}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="label" stroke={axis} />
                <YAxis allowDecimals={false} stroke={axis} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <h2>Retention curve</h2>
          <div className="chart-wrap">
            <ResponsiveContainer>
              <LineChart data={retention}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="label" stroke={axis} />
                <YAxis domain={[0, 100]} stroke={axis} />
                <Tooltip />
                <Line type="monotone" dataKey="retention" stroke="var(--forest)" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <div className="grid two-col" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Weak cards</h2>
          {weak.length === 0 ? (
            <p className="empty">No weak cards yet. Miss a few reviews and they will show up here.</p>
          ) : (
            <div className="list">
              {weak.map((card) => (
                <div className="list-item" key={card.id}>
                  <div>
                    <strong>{card.front}</strong>
                    <div className="muted">
                      Ease {card.ease.toFixed(2)} · {card.lapses} lapses
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="panel">
          <h2>Time by activity</h2>
          <div className="chart-wrap">
            <ResponsiveContainer>
              <BarChart data={time}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="name" stroke={axis} />
                <YAxis allowDecimals={false} stroke={axis} />
                <Tooltip />
                <Bar dataKey="minutes" fill="var(--forest)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
