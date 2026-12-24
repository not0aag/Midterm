import type { CardSchedule, Rating } from '../types';
import { addDaysKey, todayKey } from './dates';

export const MIN_EASE = 1.3;
export const DEFAULT_EASE = 2.5;

export const RATING_QUALITY: Record<Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

export function qualityFromRating(rating: Rating): number {
  return RATING_QUALITY[rating];
}

export function nextEase(ease: number, quality: number): number {
  const next = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  return Math.max(MIN_EASE, Math.round(next * 100) / 100);
}

export function scheduleReview(
  card: CardSchedule,
  rating: Rating,
  now = new Date(),
): CardSchedule {
  const quality = qualityFromRating(rating);
  const ease = nextEase(card.ease, quality);
  const today = todayKey(now);

  if (quality < 3) {
    return {
      ease,
      interval: 1,
      repetitions: 0,
      due: addDaysKey(today, 1),
      lapses: card.lapses + 1,
    };
  }

  let interval: number;
  if (card.repetitions === 0) {
    interval = rating === 'easy' ? 2 : 1;
  } else if (card.repetitions === 1) {
    interval = rating === 'hard' ? 3 : rating === 'easy' ? 8 : 6;
  } else {
    const factor = rating === 'hard' ? 1.2 : rating === 'easy' ? ease * 1.3 : ease;
    interval = Math.max(1, Math.round(card.interval * factor));
  }

  return {
    ease,
    interval,
    repetitions: card.repetitions + 1,
    due: addDaysKey(today, interval),
    lapses: card.lapses,
  };
}

export function freshSchedule(now = new Date()): CardSchedule {
  return {
    ease: DEFAULT_EASE,
    interval: 0,
    repetitions: 0,
    due: todayKey(now),
    lapses: 0,
  };
}

export function previewIntervals(card: CardSchedule, now = new Date()): Record<Rating, number> {
  return {
    again: scheduleReview(card, 'again', now).interval,
    hard: scheduleReview(card, 'hard', now).interval,
    good: scheduleReview(card, 'good', now).interval,
    easy: scheduleReview(card, 'easy', now).interval,
  };
}
