import type { GameEvent } from '@lotg/engine';

/** Dias reais de cada faixa do relógio de novidade. */
export const PERIOD_DAYS = 10;

export type Period = {
  /** Cartas que chegaram, repetidas inclusive. */
  cards: number;
  /** Cartas cujo `cardId` nunca tinha aparecido naquela partida. */
  fresh: number;
  /** Cartas diferentes entre si dentro da faixa, somadas partida a partida. */
  distinct: number;
  stories: number;
  bonds: number;
  /** Respostas do jogador a carta, história ou laço. */
  decisions: number;
};

export const emptyPeriod = (): Period => ({
  cards: 0,
  fresh: 0,
  distinct: 0,
  stories: 0,
  bonds: 0,
  decisions: 0,
});

/**
 * Soma em `rows` as chegadas de uma partida. A memória das cartas vistas é da partida e atravessa
 * as faixas. O dia 11 começa no instante em que o décimo termina; só o instante final da partida
 * fica na última faixa.
 */
export function countArrivals(
  events: readonly Pick<GameEvent, 'atMs' | 'type' | 'data'>[],
  timeScale: number,
  days: number,
  rows: readonly Period[],
): void {
  const dayMs = 86_400_000 * timeScale;
  const seen = new Set<string>();
  const inPeriod = rows.map(() => new Set<string>());
  for (const { atMs, type, data } of events) {
    const day = atMs === days * dayMs ? days - 1 : Math.floor(atMs / dayMs);
    const index = Math.floor(day / PERIOD_DAYS);
    const row = rows[index];
    if (row === undefined) {
      throw new Error(`Evento fora das faixas: ${type} em ${atMs}.`);
    }
    if (type === 'cardDrawn') {
      const id = String(data.cardId);
      row.cards += 1;
      row.fresh += seen.has(id) ? 0 : 1;
      row.distinct += inPeriod[index]?.has(id) ? 0 : 1;
      seen.add(id);
      inPeriod[index]?.add(id);
    } else if (type === 'storyArrived') {
      row.stories += 1;
    } else if (type === 'bondStirred') {
      row.bonds += 1;
    } else if (type === 'cardAnswered' || type === 'storyAnswered' || type === 'bondDecided') {
      row.decisions += 1;
    }
  }
}

/** A conta do roadmap da v0.6, §7: inéditas, histórias e laços sobre tudo o que chega. */
export function noveltyOf({ cards, fresh, stories, bonds }: Period) {
  return { novel: fresh + stories + bonds, all: cards + stories + bonds };
}
