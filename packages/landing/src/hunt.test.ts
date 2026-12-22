import { describe, expect, it } from 'vitest';

import { tally } from './hunt';

describe('os escondidos nas capturas', () => {
  it('conta os que faltam e só faz a piada quando estão todos', () => {
    expect(tally(1, 3)).toBe('Faltam 2.');
    expect(tally(2, 3)).toBe('Falta um.');
    expect(tally(3, 3)).toMatch(/^Os três! .*um derrete, uma foge e o outro dorme\.$/);
  });
});
