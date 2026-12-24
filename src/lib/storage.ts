import type { AppState } from '../types';
import { buildSampleState, emptyState } from './sampleData';

export const STORAGE_KEY = 'midterm-study-hub:v1';

export function loadState(storage: Storage = localStorage, now = new Date()): AppState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return buildSampleState(now);
    const parsed = JSON.parse(raw) as AppState;
    if (parsed.version !== 1 || !Array.isArray(parsed.decks) || !Array.isArray(parsed.cards)) {
      return buildSampleState(now);
    }
    return {
      ...emptyState(),
      ...parsed,
      settings: { ...emptyState().settings, ...parsed.settings },
      streak: { ...emptyState().streak, ...parsed.streak },
    };
  } catch {
    return buildSampleState(now);
  }
}

export function saveState(state: AppState, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetToSample(storage: Storage = localStorage, now = new Date()): AppState {
  const sample = buildSampleState(now);
  saveState(sample, storage);
  return sample;
}
