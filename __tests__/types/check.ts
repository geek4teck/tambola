import { checkTicket, generateTicket } from '../..';

export const fullHouse: number | null = checkTicket(
  generateTicket(),
  [1, 2, 3]
).fullHouse;

// @ts-expect-error the called numbers are required
checkTicket(generateTicket());
