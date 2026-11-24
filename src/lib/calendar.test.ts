import { describe, expect, it } from 'vitest';
import { fromIso, grids, headWords, iso, monthWeeks, rollEnd, rollStart, weekday } from './calendar';

const at = (s: string) => fromIso(s);
const keys = (days: (Date | null)[]) => days.map((d) => (d ? iso(d) : null));

describe('dates', () => {
  it('round-trips a local date', () => {
    expect(iso(at('2026-11-25'))).toBe('2026-11-25');
    expect(iso(at('2027-01-01'))).toBe('2027-01-01');
  });
  it('counts the week from Monday', () => {
    expect(weekday(at('2026-11-23'))).toBe(1);
    expect(weekday(at('2026-11-29'))).toBe(7);
  });
});

describe('monthWeeks', () => {
  it('lays a month out Monday first, the days either side empty', () => {
    // November 2026 starts on a Sunday and ends on a Monday.
    const w = monthWeeks(at('2026-11-01'));
    expect(w).toHaveLength(6);
    expect(keys(w[0].days)).toEqual([null, null, null, null, null, null, '2026-11-01']);
    expect(keys(w[5].days)).toEqual(['2026-11-30', null, null, null, null, null, null]);
    expect(w[0].key).toBe('2026-10-26');
  });
  it('fits a February that starts on a Monday in four weeks', () => {
    expect(monthWeeks(at('2027-02-01'))).toHaveLength(4);
  });
});

describe('the rolling month', () => {
  const today = at('2026-11-25');
  it('starts on the Monday of this week and runs five weeks', () => {
    expect(iso(rollStart(today, 0))).toBe('2026-11-23');
    expect(iso(rollEnd(today, 0))).toBe('2026-12-27');
  });
  it('moves a month at a time from the same date', () => {
    // 25 December 2026 is a Friday.
    expect(iso(rollStart(today, 1))).toBe('2026-12-21');
  });
  it('takes the last of a shorter month', () => {
    // 31 January, a month on: 28 February 2027 is a Sunday.
    expect(iso(rollStart(at('2027-01-31'), 1))).toBe('2027-02-22');
  });
  it('is one grid of five full weeks', () => {
    const [g] = grids(today, 0, 1);
    expect(g.weeks).toHaveLength(5);
    expect(g.weeks.every((w) => w.days.every(Boolean))).toBe(true);
    expect(iso(g.last!)).toBe('2026-12-27');
  });
});

describe('grids', () => {
  it('shows that many months, naming the year on the first and on January', () => {
    const g = grids(at('2026-11-25'), 0, 6);
    expect(g.map((m) => iso(m.first))).toEqual([
      '2026-11-01',
      '2026-12-01',
      '2027-01-01',
      '2027-02-01',
      '2027-03-01',
      '2027-04-01',
    ]);
    expect(g.map((m) => m.year)).toEqual([true, false, true, false, false, false]);
  });
  it('words the header by the months shown', () => {
    expect(headWords(at('2026-11-25'), 0, 6)).toEqual(['November', '2026', '–', 'April', '2027']);
    expect(headWords(at('2026-11-25'), 0, 1)).toEqual(['23', 'Nov', '2026', '–', '27', 'Dec', '2026']);
  });
});
