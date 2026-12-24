import { describe, expect, it } from 'vitest';
import { emptyState } from './sampleData';
import { exportDeckCsv, exportState, importDeckCsv, parseImportedState } from './importExport';

describe('import and export', () => {
  it('round-trips a JSON backup', () => {
    const state = emptyState();
    const parsed = parseImportedState(exportState(state));
    expect(parsed.version).toBe(1);
  });

  it('rejects unrelated JSON', () => {
    expect(() => parseImportedState('{"hello":true}')).toThrow(/backup/);
  });

  it('exports and imports CSV cards, including quoted commas', () => {
    const deck = {
      id: 'd1',
      name: 'Deck',
      course: 'X',
      description: '',
      color: '#000',
      notes: '',
      createdAt: '',
    };
    const csv = exportDeckCsv(deck, [
      {
        id: 'c1',
        deckId: 'd1',
        front: 'Hello, world',
        back: 'Hi',
        tags: ['a', 'b'],
        ease: 2.5,
        interval: 0,
        repetitions: 0,
        due: '2026-04-10',
        lapses: 0,
        createdAt: '',
        updatedAt: '',
      },
    ]);
    expect(csv).toContain('"Hello, world"');
    const imported = importDeckCsv('d1', csv, new Date('2026-04-10T12:00:00'));
    expect(imported).toHaveLength(1);
    expect(imported[0].front).toBe('Hello, world');
    expect(imported[0].tags).toEqual(['a', 'b']);
  });

  it('imports CSV without a header', () => {
    const imported = importDeckCsv('d1', 'Hello,World,tag', new Date('2026-04-10T12:00:00'));
    expect(imported[0].back).toBe('World');
  });
});
