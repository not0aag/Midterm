import type { Streak } from '../types';
import { addDaysKey, todayKey } from './dates';

export function recordStudyDay(streak: Streak, now = new Date()): Streak {
  const today = todayKey(now);
  if (streak.lastStudyDate === today) return streak;

  const yesterday = addDaysKey(today, -1);
  const current = streak.lastStudyDate === yesterday ? streak.current + 1 : 1;
  return {
    current,
    longest: Math.max(streak.longest, current),
    lastStudyDate: today,
  };
}

export function currentStreak(streak: Streak, now = new Date()): number {
  if (!streak.lastStudyDate) return 0;
  const today = todayKey(now);
  const yesterday = addDaysKey(today, -1);
  if (streak.lastStudyDate === today || streak.lastStudyDate === yesterday) {
    return streak.current;
  }
  return 0;
}
