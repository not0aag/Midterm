import { describe, expect, it } from 'vitest';
import type { AppState, Card, ReviewLog } from '../types';
import {
  cardsForDeck,
  deckMastery,
  dueCards,
  retentionByDay,
  retentionRate,
  reviewsByDay,
  reviewsOnDay,
  studyMinutes,
  timeByKind,
  weakCards,
} from './analytics';
import { emptyState } from './sampleData';

const cards: Card[] = [
  {
    id: 'a',
    deckId: 'd1',
    front: 'A',
    back: '1',
    tags: [],
    ease: 2.1,
    interval: 1,
    repetitions: 0,
    due: '2026-04-10',
    lapses: 2,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'b',
    deckId: 'd1',
    front: 'B',
    back: '2',
    tags: [],
    ease: 2.6,
    interval: 8,
    repetitions: 3,
    due: '2026-04-18',
    lapses: 0,
    createdAt: '',
    updatedAt: '',
  },
];

const reviews: ReviewLog[] = [
  {
    id: 'r1',
    cardId: 'a',
    deckId: 'd1',
    rating: 'good',
    quality: 4,
    reviewedAt: '2026-04-10T10:00:00.000Z',
    intervalAfter: 1,
  },
  {
    id: 'r2',
    cardId: 'a',
    deckId: 'd1',
    rating: 'again',
    quality: 1,
    reviewedAt: '2026-04-10T11:00:00.000Z',
    intervalAfter: 1,
  },
];

describe('analytics', () => {
  it('filters due cards and deck cards', () => {
    expect(dueCards(cards, '2026-04-10')).toHaveLength(1);
    expect(cardsForDeck(cards, 'd1')).toHaveLength(2);
  });

  it('computes retention and daily review counts', () => {
    expect(retentionRate([])).toBe(0);
    expect(retentionRate(reviews)).toBe(50);
    expect(reviewsOnDay(reviews, '2026-04-10')).toHaveLength(2);
    const days = reviewsByDay(reviews, 3, new Date('2026-04-10T12:00:00'));
    expect(days.at(-1)?.count).toBe(2);
    const curve = retentionByDay(reviews, 3, new Date('2026-04-10T12:00:00'));
    expect(curve.at(-1)?.retention).toBe(50);
  });

  it('ranks weak cards and deck mastery', () => {
    expect(weakCards(cards)[0].id).toBe('a');
    expect(
      deckMastery(
        {
          id: 'd1',
          name: 'Deck',
          course: 'X',
          description: '',
          color: '#000',
          notes: '',
          createdAt: '',
        },
        cards,
      ),
    ).toBe(50);
  });

  it('sums study minutes by kind', () => {
    const state: AppState = {
      ...emptyState(),
      sessions: [
        { id: '1', kind: 'review', startedAt: '', durationSec: 120 },
        { id: '2', kind: 'pomodoro', startedAt: '', durationSec: 1500 },
      ],
    };
    expect(studyMinutes(state)).toBe(27);
    expect(timeByKind(state).find((row) => row.name === 'Focus')?.minutes).toBe(25);
  });
});
