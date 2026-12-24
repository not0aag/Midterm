import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ThemePreference } from '../types';

export function SettingsPage() {
  const { state, updateSettings, exportBackup, importBackup, restoreSample, clearAll } = useApp();
  const [message, setMessage] = useState('');

  function download() {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'midterm-study-hub-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(file: File) {
    try {
      importBackup(await file.text());
      setMessage('Backup restored.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not import that file.');
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Theme, timer lengths, and local backup. Everything stays in this browser.</p>
        </div>
      </div>
      <div className="grid two-col">
        <section className="panel form-grid">
          <h2>Study preferences</h2>
          <label className="field">
            <span>Theme</span>
            <select
              value={state.settings.theme}
              onChange={(event) => updateSettings({ theme: event.target.value as ThemePreference })}
            >
              <option value="system">Match system</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label className="field">
            <span>Focus minutes</span>
            <input
              type="number"
              min={1}
              max={90}
              value={state.settings.pomodoroFocus}
              onChange={(event) => updateSettings({ pomodoroFocus: Number(event.target.value) || 25 })}
            />
          </label>
          <label className="field">
            <span>Break minutes</span>
            <input
              type="number"
              min={1}
              max={30}
              value={state.settings.pomodoroBreak}
              onChange={(event) => updateSettings({ pomodoroBreak: Number(event.target.value) || 5 })}
            />
          </label>
        </section>
        <section className="panel form-grid">
          <h2>Data</h2>
          <p className="muted">Guest mode stores decks, reviews, exams, and stats in local storage.</p>
          <button className="btn" type="button" onClick={download}>
            Export JSON backup
          </button>
          <label className="btn secondary">
            Import JSON backup
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onImport(file);
              }}
            />
          </label>
          <button className="btn secondary" type="button" onClick={restoreSample}>
            Restore sample decks
          </button>
          <button className="btn danger" type="button" onClick={clearAll}>
            Clear all local data
          </button>
          {message && <p>{message}</p>}
        </section>
      </div>
    </div>
  );
}
