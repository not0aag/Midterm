import { describe, expect, it } from 'vitest';
import { SAMPLE_DECKS, buildSampleState, emptyState } from './sampleData';

describe('sample data', () => {
  it('ships immediately usable decks and exams', () => {
    expect(SAMPLE_DECKS.length).toBeGreaterThanOrEqual(5);
    const state = buildSampleState(new Date('2026-04-10T12:00:00'));
    expect(state.decks).toHaveLength(SAMPLE_DECKS.length);
    expect(state.cards.length).toBeGreaterThan(30);
    expect(state.exams.length).toBe(3);
    expect(emptyState().decks).toEqual([]);
  });
});
