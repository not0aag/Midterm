import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EASE,
  MIN_EASE,
  freshSchedule,
  nextEase,
  previewIntervals,
  qualityFromRating,
  scheduleReview,
} from './sm2';

const now = new Date('2026-04-10T12:00:00');

describe('SM-2 scheduler', () => {
  it('maps ratings to SuperMemo quality scores', () => {
    expect(qualityFromRating('again')).toBe(1);
    expect(qualityFromRating('hard')).toBe(3);
    expect(qualityFromRating('good')).toBe(4);
    expect(qualityFromRating('easy')).toBe(5);
  });

  it('never lets ease fall below 1.3', () => {
    expect(nextEase(1.3, 0)).toBe(MIN_EASE);
    expect(nextEase(2.5, 5)).toBeGreaterThan(2.5);
  });

  it('resets repetitions after a failed recall', () => {
    const next = scheduleReview(
      { ease: 2.5, interval: 10, repetitions: 4, due: '2026-04-10', lapses: 0 },
      'again',
      now,
    );
    expect(next.repetitions).toBe(0);
    expect(next.interval).toBe(1);
    expect(next.lapses).toBe(1);
    expect(next.due).toBe('2026-04-11');
  });

  it('uses the classic first and second intervals for a good rating', () => {
    const first = scheduleReview(freshSchedule(now), 'good', now);
    expect(first.interval).toBe(1);
    expect(first.repetitions).toBe(1);
    const second = scheduleReview(first, 'good', now);
    expect(second.interval).toBe(6);
    const third = scheduleReview(second, 'good', now);
    expect(third.interval).toBe(Math.round(6 * second.ease));
  });

  it('gives easy cards a longer runway than hard cards', () => {
    const start = freshSchedule(now);
    expect(scheduleReview(start, 'easy', now).interval).toBeGreaterThan(
      scheduleReview(start, 'hard', now).interval,
    );
  });

  it('starts new cards due today with the default ease', () => {
    const card = freshSchedule(now);
    expect(card.ease).toBe(DEFAULT_EASE);
    expect(card.due).toBe('2026-04-10');
    expect(card.repetitions).toBe(0);
  });

  it('previews all four rating intervals', () => {
    const preview = previewIntervals(freshSchedule(now), now);
    expect(preview.again).toBe(1);
    expect(preview.good).toBe(1);
    expect(preview.easy).toBe(2);
  });
});
