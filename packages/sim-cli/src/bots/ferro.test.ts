import { describe, expect, it } from 'vitest';

import { simulate } from '../simulate';

/**
 * O ferro no simulador (V4B-T1.8): o Explorador acha a Mina Abandonada pela Floresta Antiga, manda
 * a equipe quando a conhece e vende todo o ferro que trouxe (até o Ferreiro, V4B-T2, o ferro não
 * tem uso). O CSV traz a coluna `iron`.
 */
describe('o ferro do Explorador (V4B-T1.8)', () => {
  it('acha a Mina, traz ferro e o vende no Mercado', async () => {
    const result = await simulate({
      // Na v0.6 as histórias e a Promessa mudam o caminho de cada semente: a 003 traz 72 de ferro e
      // vende tudo dentro da semana. Na v0.5, pedra-alta-001 priorizava o Refúgio do Eremita na visita de 144 h e a Mina só parte
      // às 156 h (ainda em viagem ao fim do 7º dia).
      seed: 'pedra-alta-003',
      days: 7,
      timeScale: 3,
      strategy: 'explorador',
      sessionsPerDay: 2,
    });
    const { finalState, rows } = result;
    expect(finalState.map.discovered).toContain('abandonedMine');
    expect(Math.max(...rows.map((row) => row.stock.iron))).toBeGreaterThan(0);
    expect(finalState.stats.sold_iron ?? 0).toBeGreaterThan(0);
    expect(finalState.settlement.resources.iron).toBe(0);
  });
});
