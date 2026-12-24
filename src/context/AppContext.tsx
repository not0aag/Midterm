import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppState,
  Card,
  Deck,
  Exam,
  QuizAttempt,
  Rating,
  Settings,
  StudySession,
} from '../types';
import { todayKey } from '../lib/dates';
import { createId } from '../lib/id';
import { loadState, resetToSample, saveState } from '../lib/storage';
import { emptyState } from '../lib/sampleData';
import { freshSchedule, qualityFromRating, scheduleReview } from '../lib/sm2';
import { recordStudyDay } from '../lib/streak';
import { exportState, parseImportedState } from '../lib/importExport';

interface AppContextValue {
  state: AppState;
  dueCount: number;
  addDeck: (input: Omit<Deck, 'id' | 'createdAt'>) => Deck;
  updateDeck: (id: string, patch: Partial<Deck>) => void;
  deleteDeck: (id: string) => void;
  addCard: (deckId: string, front: string, back: string, tags?: string[]) => Card;
  updateCard: (id: string, patch: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  reviewCard: (cardId: string, rating: Rating) => void;
  addExam: (input: Omit<Exam, 'id'>) => void;
  updateExam: (id: string, patch: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  logSession: (session: Omit<StudySession, 'id'>) => void;
  logQuiz: (attempt: Omit<QuizAttempt, 'id'>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  importBackup: (raw: string) => void;
  exportBackup: () => string;
  restoreSample: () => void;
  clearAll: () => void;
  addCards: (cards: Card[]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const dueCount = useMemo(
    () => state.cards.filter((card) => card.due <= todayKey()).length,
    [state.cards],
  );

  const addDeck = useCallback((input: Omit<Deck, 'id' | 'createdAt'>) => {
    const deck: Deck = { ...input, id: createId('deck'), createdAt: new Date().toISOString() };
    setState((prev) => ({ ...prev, decks: [...prev.decks, deck] }));
    return deck;
  }, []);

  const updateDeck = useCallback((id: string, patch: Partial<Deck>) => {
    setState((prev) => ({
      ...prev,
      decks: prev.decks.map((deck) => (deck.id === id ? { ...deck, ...patch } : deck)),
    }));
  }, []);

  const deleteDeck = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      decks: prev.decks.filter((deck) => deck.id !== id),
      cards: prev.cards.filter((card) => card.deckId !== id),
    }));
  }, []);

  const addCard = useCallback((deckId: string, front: string, back: string, tags: string[] = []) => {
    const stamp = new Date().toISOString();
    const card: Card = {
      id: createId('card'),
      deckId,
      front,
      back,
      tags,
      createdAt: stamp,
      updatedAt: stamp,
      ...freshSchedule(),
    };
    setState((prev) => ({ ...prev, cards: [...prev.cards, card] }));
    return card;
  }, []);

  const addCards = useCallback((cards: Card[]) => {
    setState((prev) => ({ ...prev, cards: [...prev.cards, ...cards] }));
  }, []);

  const updateCard = useCallback((id: string, patch: Partial<Card>) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === id ? { ...card, ...patch, updatedAt: new Date().toISOString() } : card,
      ),
    }));
  }, []);

  const deleteCard = useCallback((id: string) => {
    setState((prev) => ({ ...prev, cards: prev.cards.filter((card) => card.id !== id) }));
  }, []);

  const reviewCard = useCallback((cardId: string, rating: Rating) => {
    setState((prev) => {
      const card = prev.cards.find((item) => item.id === cardId);
      if (!card) return prev;
      const next = scheduleReview(card, rating);
      return {
        ...prev,
        cards: prev.cards.map((item) =>
          item.id === cardId ? { ...item, ...next, updatedAt: new Date().toISOString() } : item,
        ),
        reviews: [
          ...prev.reviews,
          {
            id: createId('rev'),
            cardId,
            deckId: card.deckId,
            rating,
            quality: qualityFromRating(rating),
            reviewedAt: new Date().toISOString(),
            intervalAfter: next.interval,
          },
        ],
        streak: recordStudyDay(prev.streak),
      };
    });
  }, []);

  const addExam = useCallback((input: Omit<Exam, 'id'>) => {
    setState((prev) => ({ ...prev, exams: [...prev.exams, { ...input, id: createId('exam') }] }));
  }, []);

  const updateExam = useCallback((id: string, patch: Partial<Exam>) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((exam) => (exam.id === id ? { ...exam, ...patch } : exam)),
    }));
  }, []);

  const deleteExam = useCallback((id: string) => {
    setState((prev) => ({ ...prev, exams: prev.exams.filter((exam) => exam.id !== id) }));
  }, []);

  const logSession = useCallback((session: Omit<StudySession, 'id'>) => {
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, { ...session, id: createId('ses') }],
      streak: recordStudyDay(prev.streak),
    }));
  }, []);

  const logQuiz = useCallback((attempt: Omit<QuizAttempt, 'id'>) => {
    setState((prev) => ({
      ...prev,
      quizzes: [...prev.quizzes, { ...attempt, id: createId('quiz') }],
      streak: recordStudyDay(prev.streak),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const importBackup = useCallback((raw: string) => {
    setState(parseImportedState(raw));
  }, []);

  const exportBackup = useCallback(() => exportState(state), [state]);

  const restoreSample = useCallback(() => {
    setState(resetToSample());
  }, []);

  const clearAll = useCallback(() => {
    setState(emptyState());
  }, []);

  const value = useMemo(
    () => ({
      state,
      dueCount,
      addDeck,
      updateDeck,
      deleteDeck,
      addCard,
      updateCard,
      deleteCard,
      reviewCard,
      addExam,
      updateExam,
      deleteExam,
      logSession,
      logQuiz,
      updateSettings,
      importBackup,
      exportBackup,
      restoreSample,
      clearAll,
      addCards,
    }),
    [
      state,
      dueCount,
      addDeck,
      updateDeck,
      deleteDeck,
      addCard,
      updateCard,
      deleteCard,
      reviewCard,
      addExam,
      updateExam,
      deleteExam,
      logSession,
      logQuiz,
      updateSettings,
      importBackup,
      exportBackup,
      restoreSample,
      clearAll,
      addCards,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used within AppProvider');
  return value;
}
