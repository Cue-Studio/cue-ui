// The Cue Sheet's dates (cue-studio's CueSheet, #434, #1243): months laid out a week to a row, Monday first, and the
// month rolling on from this week that shows when one month is asked for. Days are local dates, keyed `YYYY-MM-DD`.

export type Week = { key: string; days: (Date | null)[] };
export type Grid = {
  /** Months from this one: 0 is this month. */
  i: number;
  first: Date;
  /** Set on a rolling month, which runs on into the next: its last day. */
  last: Date | null;
  /** Its year is named: the first month shown, and January. */
  year: boolean;
  weeks: Week[];
};

const pad = (n: number) => String(n).padStart(2, '0');
/** A local date as `YYYY-MM-DD`. */
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** `YYYY-MM-DD` as a local date at midnight. */
export const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Where a day sits in its week, Monday 1 to Sunday 7. */
export const weekday = (d: Date) => ((d.getDay() + 6) % 7) + 1;
export const monthStart = (today: Date, i: number) => new Date(today.getFullYear(), today.getMonth() + i, 1);

/** A month's weeks, Monday to Sunday; the days either side of it are null. */
export function monthWeeks(first: Date): Week[] {
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const weeks: Week[] = [];
  for (let monday = plus(first, 1 - weekday(first)); monday <= last; monday = plus(monday, 7)) {
    const days = Array.from({ length: 7 }, (_, n) => plus(monday, n)).map((d) => (d < first || d > last ? null : d));
    weeks.push({ key: iso(monday), days });
  }
  return weeks;
}

/** How many weeks a rolling month runs. */
export const ROLL = 5;
/**
 * The month rolling on from a week: `ROLL` weeks from the Monday of the week holding today's date in month `i` (the
 * last of the month where it's shorter), so month 0 has today in its top row.
 */
export function rollStart(today: Date, i: number) {
  const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
  d.setDate(Math.min(today.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return plus(d, 1 - weekday(d));
}
export const rollEnd = (today: Date, i: number) => plus(rollStart(today, i), ROLL * 7 - 1);

/** The grids `count` months show from month `from`: one rolling month, or that many calendar months. */
export function grids(today: Date, from: number, count: number): Grid[] {
  if (count === 1) {
    const start = rollStart(today, from);
    const weeks = Array.from({ length: ROLL }, (_, w) => {
      const days = Array.from({ length: 7 }, (_, n) => plus(start, w * 7 + n));
      return { key: iso(days[0]), days };
    });
    return [{ i: from, first: start, last: rollEnd(today, from), year: true, weeks }];
  }
  return Array.from({ length: count }, (_, n) => {
    const first = monthStart(today, from + n);
    return { i: from + n, first, last: null, year: n === 0 || first.getMonth() === 0, weeks: monthWeeks(first) };
  });
}

const monthName = (d: Date) => d.toLocaleDateString('en-AU', { month: 'long' });
const exact = (d: Date) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
/** What the header says is showing, a word at a time so each can roll as it changes. */
export function headWords(today: Date, from: number, count: number): string[] {
  if (count === 1)
    return [...exact(rollStart(today, from)).split(' '), '–', ...exact(rollEnd(today, from)).split(' ')];
  const a = monthStart(today, from);
  const b = monthStart(today, from + count - 1);
  return [monthName(a), String(a.getFullYear()), '–', monthName(b), String(b.getFullYear())];
}
