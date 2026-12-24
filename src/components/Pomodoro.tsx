import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export function Pomodoro() {
  const { state, logSession } = useApp();
  const focus = state.settings.pomodoroFocus * 60;
  const brk = state.settings.pomodoroBreak * 60;
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [remaining, setRemaining] = useState(focus);
  const [running, setRunning] = useState(false);
  const startedAt = useRef<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          if (mode === 'focus' && startedAt.current) {
            logSession({
              kind: 'pomodoro',
              startedAt: startedAt.current,
              durationSec: focus,
            });
          }
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setRunning(false);
          setMode(nextMode);
          startedAt.current = null;
          return nextMode === 'focus' ? focus : brk;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, focus, brk, logSession]);

  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');

  return (
    <section className="panel">
      <h2>Focus timer</h2>
      <p className="muted">{mode === 'focus' ? 'Focus block' : 'Short break'}</p>
      <div className="timer" aria-live="polite">
        {minutes}:{seconds}
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button
          className="btn accent"
          type="button"
          onClick={() => {
            if (!running && mode === 'focus' && !startedAt.current) {
              startedAt.current = new Date().toISOString();
            }
            setRunning((value) => !value);
          }}
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            setRunning(false);
            startedAt.current = null;
            setMode('focus');
            setRemaining(focus);
          }}
        >
          Reset
        </button>
      </div>
    </section>
  );
}
