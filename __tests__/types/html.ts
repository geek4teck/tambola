import { generateStrip, ticketsToHtml } from '../..';

export const page: string = ticketsToHtml(generateStrip(), { title: 'Party' });

// @ts-expect-error a strip list has to be flattened first
ticketsToHtml([generateStrip()]);
