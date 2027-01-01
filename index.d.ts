/** A ticket: 3 rows of 9 cells. A 0 is a blank square. */
export type Ticket = number[][];

/** 6 tickets that use every number from 1 to 90 exactly once. */
export type Strip = Ticket[];

export interface TicketOptions {
  /**
   * Column ranges: '1-10' (1-10, 11-20 ... 81-90) or
   * '1-9' (1-9, 10-19 ... 80-90).
   * @default '1-10'
   */
  columns?: '1-10' | '1-9';
}

export interface HtmlOptions {
  /**
   * Text printed on every ticket.
   * @default 'Tambola'
   */
  title?: string;
}

/**
 * Turns tickets into one HTML page that is ready to print, 6 on each sheet.
 * Use `strips.flat()` to print several strips.
 */
export function ticketsToHtml(tickets: Ticket[], options?: HtmlOptions): string;

/** Makes one ticket with 15 numbers, 5 in each row. */
export function generateTicket(options?: TicketOptions): Ticket;

/** Makes 6 tickets that use every number from 1 to 90 exactly once. */
export function generateStrip(options?: TicketOptions): Strip;

/** The call that completed each prize, counted from 1, or null if not won yet. */
export interface TicketWins {
  /** Any 5 numbers of the ticket. */
  earlyFive: number | null;
  topRow: number | null;
  middleRow: number | null;
  bottomRow: number | null;
  /** The first and last numbers of the top and bottom rows. */
  corners: number | null;
  /** All 15 numbers. */
  fullHouse: number | null;
}

/** Finds which prizes a ticket has won, and on which call. */
export function checkTicket(
  ticket: Ticket,
  calledNumbers: number[]
): TicketWins;

/** Returns the numbers from 1 to 90 in random order. */
export function getDrawSequence(): number[];

export interface SeededGenerators {
  generateTicket(options?: TicketOptions): Ticket;
  generateStrip(options?: TicketOptions): Strip;
  getDrawSequence(): number[];
}

/**
 * Makes tickets and draws that can be repeated: the same seed gives the same
 * results in the same order. Keep the seed private until the game is over.
 */
export function withSeed(seed: string | number): SeededGenerators;
