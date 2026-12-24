import { describe, expect, it } from 'vitest';
import { currentStreak, recordStudyDay } from './streak';

describe('streaks', () => {
  it('starts, continues, and resets a streak', () => {
    const day1 = recordStudyDay({ current: 0, longest: 0, lastStudyDate: null }, new Date('2026-04-10T12:00:00'));
    expect(day1.current).toBe(1);
    const same = recordStudyDay(day1, new Date('2026-04-10T18:00:00'));
    expect(same.current).toBe(1);
    const day2 = recordStudyDay(day1, new Date('2026-04-11T09:00:00'));
    expect(day2.current).toBe(2);
    expect(day2.longest).toBe(2);
    const broken = recordStudyDay(day2, new Date('2026-04-14T09:00:00'));
    expect(broken.current).toBe(1);
  });

  it('hides a streak after a missed day', () => {
    const streak = { current: 4, longest: 4, lastStudyDate: '2026-04-10' };
    expect(currentStreak(streak, new Date('2026-04-11T12:00:00'))).toBe(4);
    expect(currentStreak(streak, new Date('2026-04-13T12:00:00'))).toBe(0);
    expect(currentStreak({ current: 0, longest: 0, lastStudyDate: null })).toBe(0);
  });
});
