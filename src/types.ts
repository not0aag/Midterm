export type ThemePreference = 'light' | 'dark' | 'system';
export type Rating = 'again' | 'hard' | 'good' | 'easy';
export type QuizKind = 'multiple' | 'truefalse' | 'fill';
export type SessionKind = 'review' | 'quiz' | 'pomodoro';

export interface CardSchedule {
  ease: number;
  interval: number;
  repetitions: number;
  due: string;
  lapses: number;
}

export interface Card extends CardSchedule {
  id: string;
  deckId: string;
  front: string;
  back: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Deck {
  id: string;
  name: string;
  course: string;
  description: string;
  color: string;
  notes: string;
  createdAt: string;
}

export interface ReviewLog {
  id: string;
  cardId: string;
  deckId: string;
  rating: Rating;
  quality: number;
  reviewedAt: string;
  intervalAfter: number;
}

export interface Exam {
  id: string;
  title: string;
  course: string;
  date: string;
  notes: string;
  color: string;
}

export interface StudySession {
  id: string;
  kind: SessionKind;
  startedAt: string;
  durationSec: number;
  deckId?: string;
}

export interface QuizMistake {
  prompt: string;
  expected: string;
  given: string;
}

export interface QuizAttempt {
  id: string;
  deckId: string;
  score: number;
  total: number;
  completedAt: string;
  mistakes: QuizMistake[];
}

export interface Settings {
  theme: ThemePreference;
  pomodoroFocus: number;
  pomodoroBreak: number;
  newCardsPerDay: number;
}

export interface Streak {
  current: number;
  longest: number;
  lastStudyDate: string | null;
}

export interface AppState {
  version: 1;
  decks: Deck[];
  cards: Card[];
  reviews: ReviewLog[];
  exams: Exam[];
  sessions: StudySession[];
  quizzes: QuizAttempt[];
  settings: Settings;
  streak: Streak;
}

export interface QuizQuestion {
  id: string;
  cardId: string;
  kind: QuizKind;
  prompt: string;
  answer: string;
  choices?: string[];
  statementTrue?: boolean;
}

export interface SampleCard {
  front: string;
  back: string;
  tags: string[];
}

export interface SampleDeck {
  name: string;
  course: string;
  description: string;
  color: string;
  notes: string;
  cards: SampleCard[];
}
