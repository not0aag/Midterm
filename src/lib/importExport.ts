import type { AppState, Card, Deck } from '../types';
import { createId } from './id';
import { freshSchedule } from './sm2';

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(raw: string): AppState {
  const parsed = JSON.parse(raw) as Partial<AppState>;
  if (parsed.version !== 1 || !Array.isArray(parsed.decks) || !Array.isArray(parsed.cards)) {
    throw new Error('This file is not a Midterm Study Hub backup.');
  }
  return parsed as AppState;
}

export function exportDeckCsv(deck: Deck, cards: Card[]): string {
  const rows = cards
    .filter((card) => card.deckId === deck.id)
    .map((card) => [csvCell(card.front), csvCell(card.back), csvCell(card.tags.join('|'))].join(','));
  return ['front,back,tags', ...rows].join('\n');
}

export function importDeckCsv(deckId: string, csv: string, now = new Date()): Card[] {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const start = lines[0].toLowerCase().startsWith('front,') ? 1 : 0;
  const stamp = now.toISOString();
  return lines.slice(start).map((line) => {
    const [front = '', back = '', tags = ''] = splitCsv(line);
    return {
      id: createId('card'),
      deckId,
      front,
      back,
      tags: tags ? tags.split('|').map((tag) => tag.trim()).filter(Boolean) : [],
      createdAt: stamp,
      updatedAt: stamp,
      ...freshSchedule(now),
    };
  });
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

function splitCsv(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}
