import { describe, expect, it } from 'vitest';
import {
  addDaysKey,
  daysUntil,
  formatLongDate,
  formatShortDate,
  isDue,
  lastNDays,
  todayKey,
  toDateKey,
  weekdayLabel,
} from './dates';

describe('dates', () => {
  const now = new Date('2026-04-10T15:00:00');

  it('formats keys and due checks', () => {
    expect(todayKey(now)).toBe('2026-04-10');
    expect(toDateKey('2026-04-10T08:00:00.000Z')).toMatch(/2026-04-1/);
    expect(addDaysKey('2026-04-10', 2)).toBe('2026-04-12');
    expect(isDue('2026-04-10', now)).toBe(true);
    expect(isDue('2026-04-11', now)).toBe(false);
    expect(daysUntil('2026-04-16', now)).toBe(6);
  });

  it('builds labels and ranges', () => {
    expect(formatLongDate('2026-04-10')).toContain('Apr');
    expect(formatShortDate('2026-04-10')).toContain('Apr');
    expect(lastNDays(3, now)).toEqual(['2026-04-08', '2026-04-09', '2026-04-10']);
    expect(weekdayLabel('2026-04-10')).toBeTruthy();
  });
});
