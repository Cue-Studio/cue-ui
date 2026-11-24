export type Week = {
    key: string;
    days: (Date | null)[];
};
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
/** A local date as `YYYY-MM-DD`. */
export declare const iso: (d: Date) => string;
/** `YYYY-MM-DD` as a local date at midnight. */
export declare const fromIso: (s: string) => Date;
export declare const plus: (d: Date, n: number) => Date;
/** Where a day sits in its week, Monday 1 to Sunday 7. */
export declare const weekday: (d: Date) => number;
export declare const monthStart: (today: Date, i: number) => Date;
/** A month's weeks, Monday to Sunday; the days either side of it are null. */
export declare function monthWeeks(first: Date): Week[];
/** How many weeks a rolling month runs. */
export declare const ROLL = 5;
/**
 * The month rolling on from a week: `ROLL` weeks from the Monday of the week holding today's date in month `i` (the
 * last of the month where it's shorter), so month 0 has today in its top row.
 */
export declare function rollStart(today: Date, i: number): Date;
export declare const rollEnd: (today: Date, i: number) => Date;
/** The grids `count` months show from month `from`: one rolling month, or that many calendar months. */
export declare function grids(today: Date, from: number, count: number): Grid[];
/** What the header says is showing, a word at a time so each can roll as it changes. */
export declare function headWords(today: Date, from: number, count: number): string[];
