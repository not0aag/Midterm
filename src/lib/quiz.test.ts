import { describe, expect, it } from 'vitest';
import type { Card } from '../types';
import { answersMatch, buildQuestion, generateQuiz, normalizeAnswer, scoreQuiz, shuffle } from './quiz';

function card(id: string, front: string, back: string): Card {
  return {
    id,
    deckId: 'deck',
    front,
    back,
    tags: [],
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    due: '2026-04-10',
    lapses: 0,
    createdAt: '2026-04-10T00:00:00.000Z',
    updatedAt: '2026-04-10T00:00:00.000Z',
  };
}

const cards = [
  card('1', 'Powerhouse?', 'Mitochondria'),
  card('2', 'Protein factory?', 'Ribosome'),
  card('3', 'DNA home?', 'Nucleus'),
  card('4', 'Packaging?', 'Golgi'),
];

describe('quiz helpers', () => {
  it('normalizes answers for scoring', () => {
    expect(normalizeAnswer('  Golgi  Apparatus ')).toBe('golgi apparatus');
    expect(answersMatch('Mitochondria', 'mitochondria')).toBe(true);
    expect(answersMatch('nucleus', 'ribosome')).toBe(false);
  });

  it('shuffles without dropping items', () => {
    const result = shuffle([1, 2, 3, 4], () => 0.3);
    expect(result.sort()).toEqual([1, 2, 3, 4]);
  });

  it('builds a multiple-choice question with the correct answer present', () => {
    const question = buildQuestion(cards[0], cards, 'multiple', () => 0.2);
    expect(question.choices).toHaveLength(4);
    expect(question.choices).toContain('Mitochondria');
    expect(question.answer).toBe('Mitochondria');
  });

  it('builds true/false and fill-in questions', () => {
    const tf = buildQuestion(cards[0], cards, 'truefalse', () => 0.9);
    expect(tf.choices).toEqual(['True', 'False']);
    expect(['True', 'False']).toContain(tf.answer);
    const fill = buildQuestion(cards[1], cards, 'fill');
    expect(fill.kind).toBe('fill');
    expect(fill.answer).toBe('Ribosome');
  });

  it('generates a mixed quiz and scores mistakes', () => {
    const questions = generateQuiz(cards, {
      count: 3,
      kinds: ['multiple', 'fill'],
      random: () => 0.1,
    });
    expect(questions).toHaveLength(3);
    const answers = Object.fromEntries(questions.map((question) => [question.id, question.answer]));
    answers[questions[0].id] = 'wrong';
    const scored = scoreQuiz(questions, answers);
    expect(scored.total).toBe(3);
    expect(scored.score).toBe(2);
    expect(scored.mistakes).toHaveLength(1);
  });
});
