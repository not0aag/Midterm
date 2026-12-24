import { useMemo, useState, type FormEvent } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { Pomodoro } from '../components/Pomodoro';
import { useApp } from '../context/AppContext';
import { daysUntil, formatLongDate, todayKey } from '../lib/dates';
import { DECK_COLORS } from '../lib/sampleData';

export function PlannerPage() {
  const { state, addExam, deleteExam } = useApp();
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [date, setDate] = useState(todayKey());
  const [notes, setNotes] = useState('');

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor));
    const end = endOfWeek(endOfMonth(cursor));
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !date) return;
    addExam({
      title: title.trim(),
      course: course.trim() || 'General',
      date,
      notes: notes.trim(),
      color: DECK_COLORS[state.exams.length % DECK_COLORS.length],
    });
    setTitle('');
    setCourse('');
    setNotes('');
  }

  const exams = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Planner</h1>
          <p>Pin exam dates, watch the countdown, and run a focus block.</p>
        </div>
      </div>
      <div className="grid two-col">
        <section className="panel">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>{format(cursor, 'MMMM yyyy')}</h2>
            <div className="row">
              <button className="btn secondary" type="button" onClick={() => setCursor(addMonths(cursor, -1))}>
                Prev
              </button>
              <button className="btn secondary" type="button" onClick={() => setCursor(addMonths(cursor, 1))}>
                Next
              </button>
            </div>
          </div>
          <div className="calendar">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => (
              <div className="dow" key={label}>
                {label}
              </div>
            ))}
            {days.map((day) => {
              const key = format(day, 'yyyy-MM-dd');
              const dayExams = exams.filter((exam) => exam.date === key);
              return (
                <div className={`day ${isSameMonth(day, cursor) ? '' : 'muted-day'}`} key={key}>
                  <div>{format(day, 'd')}</div>
                  {dayExams.map((exam) => (
                    <span key={exam.id} className="dot" style={{ background: exam.color }} title={exam.title} />
                  ))}
                </div>
              );
            })}
          </div>
        </section>
        <div className="grid">
          <Pomodoro />
          <form className="panel form-grid" onSubmit={onSubmit}>
            <h2>Add exam</h2>
            <label className="field">
              <span>Title</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label className="field">
              <span>Course</span>
              <input value={course} onChange={(event) => setCourse(event.target.value)} />
            </label>
            <label className="field">
              <span>Date</span>
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label className="field">
              <span>Notes</span>
              <input value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <button className="btn" type="submit">
              Save exam
            </button>
          </form>
        </div>
      </div>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Countdowns</h2>
        <div className="list">
          {exams.map((exam) => {
            const daysLeft = daysUntil(exam.date);
            return (
              <div className="list-item" key={exam.id}>
                <div>
                  <strong>{exam.title}</strong>
                  <div className="muted">
                    {exam.course} · {formatLongDate(exam.date)}
                    {exam.notes ? ` · ${exam.notes}` : ''}
                  </div>
                </div>
                <div className="row">
                  <strong>{daysLeft < 0 ? 'Past' : daysLeft === 0 ? 'Today' : `${daysLeft} days`}</strong>
                  <button className="btn secondary" type="button" onClick={() => deleteExam(exam.id)}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
