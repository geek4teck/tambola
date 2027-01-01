import { withSeed } from '../..';
import type { Strip } from '../..';

export const strip: Strip = withSeed('party').generateStrip({ columns: '1-9' });
export const sequence: number[] = withSeed(42).getDrawSequence();

// @ts-expect-error a seed is required
withSeed();
