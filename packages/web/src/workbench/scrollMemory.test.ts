import { describe, expect, it } from 'vitest';

import { ScrollMemory } from './scrollMemory';

describe('a rolagem de cada aba (T-1)', () => {
  it('a aba nova abre no alto, e a visitada volta onde ficou', () => {
    const memory = new ScrollMemory('fief', 1, null);
    memory.scrolled(3000);
    expect(memory.moveTo('today', 1, null)).toBe(0);
    memory.scrolled(120);
    expect(memory.moveTo('fief', 1, null)).toBe(3000);
    expect(memory.moveTo('today', 1, null)).toBe(120);
  });

  it('um redesenho da mesma aba não mexe na rolagem', () => {
    const memory = new ScrollMemory('fief', 1, null);
    memory.scrolled(500);
    expect(memory.moveTo('fief', 1, null)).toBeNull();
  });

  it('outra partida começa do alto; a aba da conta fica onde está', () => {
    const memory = new ScrollMemory('fief', 1, null);
    memory.scrolled(900);
    expect(memory.moveTo('fief', 2, null)).toBe(0);
    expect(memory.moveTo('kingdom', 2, null)).toBe(0);
    memory.scrolled(300);
    expect(memory.moveTo('kingdom', 3, null)).toBeNull();
  });

  it('um relatório novo é lido do começo', () => {
    const memory = new ScrollMemory('today', 1, null);
    memory.scrolled(700);
    expect(memory.moveTo('fief', 1, null)).toBe(0);
    expect(memory.moveTo('today', 1, { awaySeconds: 1 })).toBe(0);
  });
});
