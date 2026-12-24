import { describe, expect, it } from 'vitest';
import { STORAGE_KEY, loadState, resetToSample, saveState } from './storage';
import { emptyState } from './sampleData';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const data = { ...initial };
  return {
    get length() {
      return Object.keys(data).length;
    },
    clear() {
      for (const key of Object.keys(data)) delete data[key];
    },
    getItem(key: string) {
      return data[key] ?? null;
    },
    key(index: number) {
      return Object.keys(data)[index] ?? null;
    },
    removeItem(key: string) {
      delete data[key];
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
  };
}

describe('storage', () => {
  it('seeds sample decks when nothing is stored', () => {
    const state = loadState(memoryStorage(), new Date('2026-04-10T12:00:00'));
    expect(state.decks.length).toBeGreaterThan(3);
    expect(state.cards.length).toBeGreaterThan(20);
    expect(state.exams.length).toBeGreaterThan(0);
  });

  it('round-trips saved state', () => {
    const storage = memoryStorage();
    const empty = emptyState();
    saveState(empty, storage);
    expect(storage.getItem(STORAGE_KEY)).toContain('"version":1');
    expect(loadState(storage).decks).toEqual([]);
  });

  it('recovers from corrupt JSON by reseeding', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{nope' });
    expect(loadState(storage).decks.length).toBeGreaterThan(0);
  });

  it('can restore the sample library', () => {
    const storage = memoryStorage();
    const sample = resetToSample(storage, new Date('2026-04-10T12:00:00'));
    expect(sample.decks[0].name).toBe('Cell Biology');
  });
});
