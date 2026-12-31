// Checked by "npm run test:types". This file is compiled, never run.
import tambola, { generateStrip, generateTicket, getDrawSequence } from '../..';
import type { Strip, Ticket, TicketOptions } from '../..';

const options: TicketOptions = { columns: '1-9' };
const ticket: Ticket = generateTicket(options);
const strip: Strip = generateStrip();
const sequence: number[] = getDrawSequence();
const cell: number = tambola.generateTicket()[0][0];

// @ts-expect-error unknown layout
generateTicket({ columns: '1-8' });
// @ts-expect-error unknown option
generateStrip({ column: '1-9' });

export { cell, sequence, strip, ticket };
