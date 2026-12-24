import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';

export function todayKey(now = new Date()): string {
  return format(startOfDay(now), 'yyyy-MM-dd');
}

export function toDateKey(iso: string): string {
  return format(startOfDay(parseISO(iso)), 'yyyy-MM-dd');
}

export function addDaysKey(key: string, days: number): string {
  return format(addDays(parseISO(key), days), 'yyyy-MM-dd');
}

export function daysUntil(dateKey: string, now = new Date()): number {
  return differenceInCalendarDays(parseISO(dateKey), startOfDay(now));
}

export function isDue(due: string, now = new Date()): boolean {
  return due <= todayKey(now);
}

export function formatLongDate(dateKey: string): string {
  return format(parseISO(dateKey), 'EEE, MMM d');
}

export function formatShortDate(dateKey: string): string {
  return format(parseISO(dateKey), 'MMM d');
}

export function lastNDays(n: number, now = new Date()): string[] {
  const end = startOfDay(now);
  return Array.from({ length: n }, (_, index) => format(addDays(end, index - (n - 1)), 'yyyy-MM-dd'));
}

export function weekdayLabel(dateKey: string): string {
  return format(parseISO(dateKey), 'EEE');
}
