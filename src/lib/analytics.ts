import type { AppState, Card, Deck, ReviewLog } from '../types';
import { lastNDays, toDateKey, weekdayLabel } from './dates';

export function dueCards(cards: Card[], today: string): Card[] {
  return cards.filter((card) => card.due <= today);
}

export function cardsForDeck(cards: Card[], deckId: string): Card[] {
  return cards.filter((card) => card.deckId === deckId);
}

export function reviewsOnDay(reviews: ReviewLog[], day: string): ReviewLog[] {
  return reviews.filter((review) => toDateKey(review.reviewedAt) === day);
}

export function studyMinutes(state: AppState): number {
  const seconds = state.sessions.reduce((sum, session) => sum + session.durationSec, 0);
  return Math.round(seconds / 60);
}

export function retentionRate(reviews: ReviewLog[]): number {
  if (reviews.length === 0) return 0;
  const remembered = reviews.filter((review) => review.quality >= 3).length;
  return Math.round((remembered / reviews.length) * 100);
}

export function reviewsByDay(reviews: ReviewLog[], days = 14, now = new Date()) {
  return lastNDays(days, now).map((day) => ({
    day,
    label: weekdayLabel(day),
    count: reviewsOnDay(reviews, day).length,
  }));
}

export function retentionByDay(reviews: ReviewLog[], days = 14, now = new Date()) {
  return lastNDays(days, now).map((day) => {
    const dayReviews = reviewsOnDay(reviews, day);
    return {
      day,
      label: weekdayLabel(day),
      retention: retentionRate(dayReviews),
      reviews: dayReviews.length,
    };
  });
}

export function weakCards(cards: Card[], limit = 6): Card[] {
  return [...cards]
    .sort((a, b) => {
      if (a.lapses !== b.lapses) return b.lapses - a.lapses;
      return a.ease - b.ease;
    })
    .filter((card) => card.lapses > 0 || card.ease < 2.3)
    .slice(0, limit);
}

export function deckMastery(deck: Deck, cards: Card[]): number {
  const deckCards = cardsForDeck(cards, deck.id);
  if (deckCards.length === 0) return 0;
  const mature = deckCards.filter((card) => card.interval >= 6 && card.repetitions >= 2).length;
  return Math.round((mature / deckCards.length) * 100);
}

export function timeByKind(state: AppState) {
  const totals = { review: 0, quiz: 0, pomodoro: 0 };
  for (const session of state.sessions) {
    totals[session.kind] += session.durationSec;
  }
  return [
    { name: 'Reviews', minutes: Math.round(totals.review / 60) },
    { name: 'Quizzes', minutes: Math.round(totals.quiz / 60) },
    { name: 'Focus', minutes: Math.round(totals.pomodoro / 60) },
  ];
}
