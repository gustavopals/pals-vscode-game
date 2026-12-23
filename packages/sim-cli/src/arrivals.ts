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

export type ArrivalKind = 'card' | 'story' | 'bond' | 'sheet' | 'lesson';

/** Uma chegada da régua nova: a carta, o Eco ou carta de vizinho, o laço, a folha do Sino e a lição. */
export type Arrival = {
  /** Dia real, a partir de zero. */
  day: number;
  kind: ArrivalKind;
  /** O que o jogador lê, igual em qualquer partida: é o que diz se já foi visto. */
  id: string;
  /** A opção do ano que veio na carta, se veio. */
  option: string | null;
  /** Nunca vista nesta partida. Histórias e laços contam sempre, como na conta antiga. */
  novel: boolean;
  /** Carta já vista que trouxe uma opção do ano inédita. */
  novelOption: boolean;
};

const KIND_OF: Partial<Record<string, [ArrivalKind, string]>> = {
  cardDrawn: ['card', 'cardId'],
  storyArrived: ['story', 'storyId'],
  // O laço muda de heróis a cada partida; o texto que se lê é o do humor.
  bondStirred: ['bond', 'mood'],
  bellSheetArrived: ['sheet', 'sheet'],
  lessonLearned: ['lesson', 'lessonId'],
};

/** As chegadas de uma partida, em ordem. */
export function arrivalsOf(
  events: readonly Pick<GameEvent, 'atMs' | 'type' | 'data'>[],
  timeScale: number,
  days: number,
): Arrival[] {
  const dayMs = 86_400_000 * timeScale;
  const seen = new Set<string>();
  const first = (key: string) => {
    const novel = !seen.has(key);
    seen.add(key);
    return novel;
  };
  return events.flatMap(({ atMs, type, data }) => {
    const entry = KIND_OF[type];
    if (entry === undefined) return [];
    const [kind, field] = entry;
    const id = `${kind}:${String(data[field])}`;
    const option =
      kind === 'card' && data.yearId !== undefined ? `${id}:${String(data.yearId)}` : null;
    const unseen = first(id);
    const unseenOption = option !== null && first(option);
    const novel = unseen || kind === 'story' || kind === 'bond';
    return [
      {
        day: Math.min(days - 1, Math.floor(atMs / dayMs)),
        kind,
        id,
        option,
        novel,
        novelOption: unseenOption && !novel,
      },
    ];
  });
}

/** Uma faixa de dez dias na régua nova. */
export type FullPeriod = {
  arrivals: number;
  novel: number;
  options: number;
  sheets: number;
  lessons: number;
  /** Dias sem carta inédita, história nem laço: os da conta antiga. */
  emptyOld: number;
  /** Dias sem nada novo, contando também opções do ano, folhas e lições. */
  empty: number;
};

export function fullPeriods(arrivals: readonly Arrival[], days: number): FullPeriod[] {
  return Array.from({ length: Math.ceil(days / PERIOD_DAYS) }, (_, index) => {
    const from = index * PERIOD_DAYS;
    const until = Math.min(days, from + PERIOD_DAYS);
    const here = arrivals.filter(({ day }) => day >= from && day < until);
    const news = here.filter((entry) => entry.novel || entry.novelOption);
    const old = news.filter(({ novel, kind }) => novel && kind !== 'sheet' && kind !== 'lesson');
    const emptyDays = (entries: readonly Arrival[]) =>
      until - from - new Set(entries.map(({ day }) => day)).size;
    return {
      arrivals: here.length,
      novel: news.length,
      options: news.filter((entry) => entry.novelOption).length,
      sheets: news.filter(({ kind }) => kind === 'sheet').length,
      lessons: news.filter(({ kind }) => kind === 'lesson').length,
      emptyOld: emptyDays(old),
      empty: emptyDays(news),
    };
  });
}

/**
 * Os `window` primeiros dias de uma partida para quem já jogou `playedDays` dias de outra. Nova é a
 * chegada que ele não viu em nenhuma das duas. `cards` e `cardsNovel` contam só cartas e histórias,
 * como na medida do planejamento da v0.8; `all` e `novel` contam tudo, com as opções do ano.
 */
export function secondGame(
  first: readonly Arrival[],
  playedDays: number,
  second: readonly Arrival[],
  window: number,
): { cards: number; cardsNovel: number; all: number; novel: number } {
  const seen = new Set<string>();
  for (const { day, id, option } of first) {
    if (day >= playedDays) continue;
    seen.add(id);
    if (option !== null) seen.add(option);
  }
  const count = { cards: 0, cardsNovel: 0, all: 0, novel: 0 };
  for (const { day, kind, id, option } of second) {
    if (day >= window) continue;
    const fresh = !seen.has(id);
    const freshOption = option !== null && !seen.has(option);
    seen.add(id);
    if (option !== null) seen.add(option);
    count.all += 1;
    count.novel += fresh || freshOption ? 1 : 0;
    if (kind === 'card' || kind === 'story') {
      count.cards += 1;
      count.cardsNovel += fresh ? 1 : 0;
    }
  }
  return count;
}

/** O que não é acontecimento: a virada do dia, o depósito e a ordem do próprio jogador. */
const NOT_A_HAPPENING = new Set<string>([
  'dayStarted',
  'storageFilled',
  'storageWasted',
  'recruitmentStarted',
  'constructionStarted',
]);

/**
 * A maior espera, em minutos reais, entre dois acontecimentos, das que começam na primeira hora. A que
 * passa da hora conta inteira, até `untilMinutes`, onde a partida medida acaba.
 */
export function longestFirstHourWait(
  events: readonly Pick<GameEvent, 'atMs' | 'type'>[],
  timeScale: number,
  untilMinutes: number,
): number {
  let last = 0;
  let longest = 0;
  const happenings = events
    .filter(({ type }) => !NOT_A_HAPPENING.has(type))
    .map(({ atMs }) => atMs / 60_000 / timeScale);
  for (const minute of [...happenings, untilMinutes]) {
    if (last < 60) longest = Math.max(longest, minute - last);
    last = minute;
  }
  return longest;
}
