import type { Card, QuizKind, QuizQuestion } from '../types';
import { createId } from './id';

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function answersMatch(given: string, expected: string): boolean {
  return normalizeAnswer(given) === normalizeAnswer(expected);
}

function distractors(cards: Card[], card: Card, count: number, random: () => number): string[] {
  const pool = shuffle(
    cards.filter((item) => item.id !== card.id && item.back !== card.back).map((item) => item.back),
    random,
  );
  const unique = [...new Set(pool)];
  while (unique.length < count) {
    unique.push(`None of these (${unique.length + 1})`);
  }
  return unique.slice(0, count);
}

export function buildQuestion(
  card: Card,
  cards: Card[],
  kind: QuizKind,
  random: () => number = Math.random,
): QuizQuestion {
  if (kind === 'multiple') {
    const choices = shuffle([card.back, ...distractors(cards, card, 3, random)], random);
    return {
      id: createId('q'),
      cardId: card.id,
      kind,
      prompt: card.front,
      answer: card.back,
      choices,
    };
  }

  if (kind === 'truefalse') {
    const statementTrue = random() >= 0.5;
    const other = distractors(cards, card, 1, random)[0] ?? 'something else';
    const shown = statementTrue ? card.back : other;
    return {
      id: createId('q'),
      cardId: card.id,
      kind,
      prompt: `Is the answer to “${card.front}” equal to “${shown}”?`,
      answer: statementTrue ? 'True' : 'False',
      statementTrue,
      choices: ['True', 'False'],
    };
  }

  return {
    id: createId('q'),
    cardId: card.id,
    kind: 'fill',
    prompt: card.front,
    answer: card.back,
  };
}

export function generateQuiz(
  cards: Card[],
  options: { count?: number; kinds?: QuizKind[]; random?: () => number } = {},
): QuizQuestion[] {
  const random = options.random ?? Math.random;
  const kinds = options.kinds?.length ? options.kinds : (['multiple', 'truefalse', 'fill'] as QuizKind[]);
  const count = Math.min(options.count ?? 8, cards.length);
  const selected = shuffle(cards, random).slice(0, count);
  return selected.map((card, index) => buildQuestion(card, cards, kinds[index % kinds.length], random));
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: Record<string, string>,
): { score: number; total: number; mistakes: { prompt: string; expected: string; given: string }[] } {
  const mistakes = questions
    .filter((question) => !answersMatch(answers[question.id] ?? '', question.answer))
    .map((question) => ({
      prompt: question.prompt,
      expected: question.answer,
      given: answers[question.id] ?? '',
    }));
  return {
    score: questions.length - mistakes.length,
    total: questions.length,
    mistakes,
  };
}
