import type { AppState, Card, Deck, Exam, SampleDeck } from '../types';
import { addDaysKey, todayKey } from './dates';
import { createId } from './id';
import { freshSchedule } from './sm2';

export const SAMPLE_DECKS: SampleDeck[] = [
  {
    name: 'Cell Biology',
    course: 'BIO 201',
    description: 'Organelles, membranes, and the cell cycle.',
    color: '#2f5d50',
    notes:
      '# Cell Biology\n\nFocus on **structure → function**.\n\n- Mitochondria make ATP\n- Ribosomes build proteins\n- Mitosis has four named phases',
    cards: [
      { front: 'What is the powerhouse of the cell?', back: 'Mitochondria', tags: ['organelles'] },
      { front: 'Where are proteins synthesized?', back: 'Ribosomes', tags: ['organelles'] },
      { front: 'Which organelle packages proteins for secretion?', back: 'Golgi apparatus', tags: ['organelles'] },
      { front: 'What is the function of the plasma membrane?', back: 'Selective barrier controlling what enters and leaves the cell', tags: ['membrane'] },
      { front: 'Name the four phases of mitosis in order.', back: 'Prophase, metaphase, anaphase, telophase', tags: ['cell-cycle'] },
      { front: 'What happens during S phase?', back: 'DNA is replicated', tags: ['cell-cycle'] },
      { front: 'What is osmosis?', back: 'Diffusion of water across a selectively permeable membrane', tags: ['membrane'] },
      { front: 'Where is DNA stored in a eukaryotic cell?', back: 'Nucleus', tags: ['organelles'] },
    ],
  },
  {
    name: 'Limits & Derivatives',
    course: 'MATH 141',
    description: 'Core calculus facts you should be able to recall cold.',
    color: '#3d4f8a',
    notes:
      '# Calculus I\n\nKnow the **limit definition**, standard derivatives, and the chain rule.\n\n- A limit exists only if left and right agree\n- Differentiable implies continuous',
    cards: [
      { front: 'Limit definition of the derivative', back: "f'(x) = lim h→0 [f(x+h) − f(x)] / h", tags: ['definition'] },
      { front: 'Derivative of sin(x)', back: 'cos(x)', tags: ['trig'] },
      { front: 'Derivative of cos(x)', back: '−sin(x)', tags: ['trig'] },
      { front: 'Derivative of e^x', back: 'e^x', tags: ['exp'] },
      { front: 'Derivative of ln(x)', back: '1/x', tags: ['log'] },
      { front: 'Power rule for x^n', back: 'n x^(n−1)', tags: ['rules'] },
      { front: 'Chain rule', back: "(f(g(x)))' = f'(g(x)) · g'(x)", tags: ['rules'] },
      { front: 'Product rule', back: "(fg)' = f'g + fg'", tags: ['rules'] },
      { front: 'If a function is differentiable at a point, is it continuous there?', back: 'Yes', tags: ['theory'] },
    ],
  },
  {
    name: 'Industrial Revolution',
    course: 'HIST 110',
    description: 'Causes, inventions, and social change, 1760–1840.',
    color: '#8a4b2f',
    notes:
      '# Industrial Revolution\n\nBritain first, then continental Europe and the United States.\n\n- Coal, iron, and textiles\n- Factory system and urbanization\n- Labor movements follow',
    cards: [
      { front: 'Where did the Industrial Revolution begin?', back: 'Great Britain', tags: ['origins'] },
      { front: 'Which industry mechanized first?', back: 'Textiles', tags: ['industry'] },
      { front: 'Who improved the steam engine in the 1760s–80s?', back: 'James Watt', tags: ['inventions'] },
      { front: 'What crop rotation system boosted British agriculture?', back: 'Norfolk four-course rotation', tags: ['agriculture'] },
      { front: 'What was the factory system?', back: 'Production centralized in mills with wage labor and machines', tags: ['labor'] },
      { front: 'Name one social effect of industrialization.', back: 'Rapid urbanization and a growing industrial working class', tags: ['society'] },
      { front: 'What did the Luddites protest?', back: 'Machines that threatened skilled textile jobs', tags: ['labor'] },
    ],
  },
  {
    name: 'Data Structures',
    course: 'CS 210',
    description: 'Complexity, linear structures, and trees.',
    color: '#5b3d73',
    notes:
      '# Data Structures\n\nAlways pair a structure with its **typical operations and costs**.\n\n- Arrays: O(1) index, O(n) insert in the middle\n- Hash tables: average O(1) lookup\n- Balanced BST: O(log n) search',
    cards: [
      { front: 'Average lookup time in a hash table', back: 'O(1)', tags: ['complexity'] },
      { front: 'What does a stack follow?', back: 'LIFO — last in, first out', tags: ['linear'] },
      { front: 'What does a queue follow?', back: 'FIFO — first in, first out', tags: ['linear'] },
      { front: 'Worst-case search in an unbalanced BST', back: 'O(n)', tags: ['trees'] },
      { front: 'Search time in a balanced binary search tree', back: 'O(log n)', tags: ['trees'] },
      { front: 'What is a heap typically used for?', back: 'Priority queues', tags: ['trees'] },
      { front: 'Array index access complexity', back: 'O(1)', tags: ['linear'] },
      { front: 'What is a collision in hashing?', back: 'Two keys mapping to the same bucket', tags: ['hashing'] },
    ],
  },
  {
    name: 'Functional Groups',
    course: 'CHEM 241',
    description: 'Recognize the groups that drive organic reactivity.',
    color: '#1f6f78',
    notes:
      '# Organic Chemistry\n\nName the group, then predict polarity and typical reactions.\n\n- Alcohols: –OH\n- Carbonyls: aldehydes and ketones\n- Carboxylic acids: –COOH',
    cards: [
      { front: 'Functional group of an alcohol', back: 'Hydroxyl (–OH)', tags: ['groups'] },
      { front: 'Functional group of a carboxylic acid', back: 'Carboxyl (–COOH)', tags: ['groups'] },
      { front: 'What distinguishes an aldehyde from a ketone?', back: 'Aldehyde carbonyl is terminal; ketone carbonyl is internal', tags: ['carbonyl'] },
      { front: 'Functional group of an amine', back: 'Amino (–NH2 or substituted nitrogen)', tags: ['groups'] },
      { front: 'What is an ester formed from?', back: 'A carboxylic acid and an alcohol', tags: ['reactions'] },
      { front: 'General formula of an alkane', back: 'CnH2n+2', tags: ['hydrocarbons'] },
    ],
  },
];

export const DECK_COLORS = ['#2f5d50', '#3d4f8a', '#8a4b2f', '#5b3d73', '#1f6f78', '#c45c26'];

export function defaultSettings() {
  return {
    theme: 'system' as const,
    pomodoroFocus: 25,
    pomodoroBreak: 5,
    newCardsPerDay: 20,
  };
}

export function emptyState(): AppState {
  return {
    version: 1,
    decks: [],
    cards: [],
    reviews: [],
    exams: [],
    sessions: [],
    quizzes: [],
    settings: defaultSettings(),
    streak: { current: 0, longest: 0, lastStudyDate: null },
  };
}

export function buildSampleState(now = new Date()): AppState {
  const stamp = now.toISOString();
  const today = todayKey(now);
  const decks: Deck[] = [];
  const cards: Card[] = [];

  for (const sample of SAMPLE_DECKS) {
    const deckId = createId('deck');
    decks.push({
      id: deckId,
      name: sample.name,
      course: sample.course,
      description: sample.description,
      color: sample.color,
      notes: sample.notes,
      createdAt: stamp,
    });
    sample.cards.forEach((card, index) => {
      const schedule = freshSchedule(now);
      if (index % 5 === 1) {
        schedule.due = addDaysKey(today, 2);
        schedule.interval = 2;
        schedule.repetitions = 1;
      }
      if (index % 5 === 2) {
        schedule.due = addDaysKey(today, 6);
        schedule.interval = 6;
        schedule.repetitions = 2;
        schedule.ease = 2.6;
      }
      cards.push({
        id: createId('card'),
        deckId,
        front: card.front,
        back: card.back,
        tags: card.tags,
        createdAt: stamp,
        updatedAt: stamp,
        ...schedule,
      });
    });
  }

  const exams: Exam[] = [
    {
      id: createId('exam'),
      title: 'Cell Biology midterm',
      course: 'BIO 201',
      date: addDaysKey(today, 6),
      notes: 'Organelles, membranes, mitosis.',
      color: '#2f5d50',
    },
    {
      id: createId('exam'),
      title: 'Calculus midterm',
      course: 'MATH 141',
      date: addDaysKey(today, 9),
      notes: 'Limits, derivatives, related rates.',
      color: '#3d4f8a',
    },
    {
      id: createId('exam'),
      title: 'Data structures midterm',
      course: 'CS 210',
      date: addDaysKey(today, 12),
      notes: 'Complexity, stacks, trees, hashing.',
      color: '#5b3d73',
    },
  ];

  return {
    ...emptyState(),
    decks,
    cards,
    exams,
  };
}
