import { bellSheets, LESSON_IDS } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import {
  type Arrival,
  arrivalsOf,
  countArrivals,
  emptyPeriod,
  fullPeriods,
  longestFirstHourWait,
  noveltyOf,
  secondGame,
} from './arrivals';
import { botFor } from './bots';
import { curioso } from './bots/curioso';
import { simulate } from './simulate';

const DAY = 86_400_000;
const MINUTE = 60_000;
type Event = Parameters<typeof arrivalsOf>[0][number];
const event = (atMs: number, type: Event['type'], data: Event['data'] = {}): Event => ({
  atMs,
  type,
  data,
});
const card = (day: number, cardId: string, yearId?: string) =>
  event(day * DAY, 'cardDrawn', { cardId, ...(yearId === undefined ? {} : { yearId }) });

describe('o que conta como novidade', () => {
  it('a opção do ano é nova uma vez, e só na carta que já não era', () => {
    const arrivals = arrivalsOf(
      [
        card(0, 'poco'),
        card(1, 'poco', 'wolf'),
        card(2, 'poco', 'wolf'),
        card(3, 'poco', 'fair'),
        // Inédita e já com a opção: uma novidade, não duas, e a opção fica vista.
        card(4, 'bardo', 'fair'),
        card(5, 'bardo', 'fair'),
      ],
      1,
      10,
    );
    expect(arrivals.map(({ novel, novelOption }) => [novel, novelOption])).toEqual([
      [true, false],
      [false, true],
      [false, false],
      [false, true],
      [true, false],
      [false, false],
    ]);
    expect(fullPeriods(arrivals, 10)).toEqual([
      { arrivals: 6, novel: 4, options: 2, sheets: 0, lessons: 0, emptyOld: 8, empty: 6 },
    ]);
  });

  it('a folha do Sino e a lição contam; a lição reaprendida chega, mas não é nova', () => {
    const arrivals = arrivalsOf(
      [
        event(0, 'bellSheetArrived', { sheet: 1 }),
        event(DAY, 'bellSheetArrived', { sheet: 2 }),
        event(2 * DAY, 'lessonStarted', { lessonId: 'cellars' }),
        event(3 * DAY, 'lessonLearned', { lessonId: 'cellars' }),
        event(4 * DAY, 'lessonLearned', { lessonId: 'cellars' }),
      ],
      1,
      10,
    );
    expect(fullPeriods(arrivals, 10)).toEqual([
      { arrivals: 4, novel: 3, options: 0, sheets: 2, lessons: 1, emptyOld: 10, empty: 7 },
    ]);
  });

  it('separa as faixas pelo dia real, no ritmo da partida, e fecha a última com o instante final', () => {
    const at = (day: number, id: string) => event(day * 3 * DAY, 'cardDrawn', { cardId: id });
    const arrivals = arrivalsOf([at(9.99, 'a'), at(10, 'b'), at(12, 'c')], 3, 12);
    expect(arrivals.map(({ day }) => day)).toEqual([9, 10, 11]);
    const [first, second] = fullPeriods(arrivals, 12);
    expect(first).toMatchObject({ novel: 1, empty: 9 });
    // A segunda faixa só tem dois dias.
    expect(second).toMatchObject({ novel: 2, empty: 0 });
  });

  it('sem opções, folhas nem lições, dá a mesma conta antiga', () => {
    const events = [
      card(0, 'poco'),
      card(1, 'poco'),
      event(2 * DAY, 'storyArrived', { storyId: 'eco' }),
      event(3 * DAY, 'storyArrived', { storyId: 'eco' }),
      event(4 * DAY, 'bondStirred', { mood: 'sour' }),
    ];
    const old = [emptyPeriod()];
    countArrivals(events, 1, 10, old);
    const [full] = fullPeriods(arrivalsOf(events, 1, 10), 10);
    expect(noveltyOf(old[0]!)).toEqual({ novel: 4, all: 5 });
    expect(full).toMatchObject({ novel: 4, arrivals: 5 });
  });
});

describe('a segunda partida', () => {
  const first = arrivalsOf([card(0, 'a'), card(1, 'b', 'wolf'), card(4, 'c')], 1, 10);
  const second = arrivalsOf(
    [
      card(0, 'a'),
      card(1, 'b', 'wolf'),
      card(2, 'b', 'fair'),
      card(3, 'c'),
      card(4, 'c'),
      event(5 * DAY, 'bellSheetArrived', { sheet: 1 }),
      card(9, 'd'),
    ],
    1,
    10,
  );
  const played = (days: number, window = 10, before: readonly Arrival[] = first) =>
    secondGame(before, days, second, window);

  it('desconta só o que a pessoa viu nos dias que jogou', () => {
    expect(played(0)).toEqual({ cards: 6, cardsNovel: 4, all: 7, novel: 6 });
    expect(played(3)).toEqual({ cards: 6, cardsNovel: 2, all: 7, novel: 4 });
    expect(played(5)).toEqual({ cards: 6, cardsNovel: 1, all: 7, novel: 3 });
  });

  it('olha só os primeiros dias da segunda', () => {
    expect(played(5, 3)).toEqual({ cards: 3, cardsNovel: 0, all: 3, novel: 1 });
  });
});

describe('a primeira hora', () => {
  const at = (minute: number, type: Event['type']) => event(minute * MINUTE * 3, type);

  it('ignora a virada do dia e as ordens do jogador, e conta inteira a espera que passa da hora', () => {
    const events = [
      at(10, 'recruitmentFinished'),
      at(30, 'constructionFinished'),
      at(40, 'dayStarted'),
      at(50, 'recruitmentStarted'),
      at(65, 'recruitmentFinished'),
      at(170, 'cardDrawn'),
    ];
    expect(longestFirstHourWait(events, 3, 180)).toBe(35);
  });

  it('sem acontecimento nenhum, a espera vai até o fim da medida', () => {
    expect(longestFirstHourWait([at(40, 'dayStarted')], 3, 180)).toBe(180);
  });
});

describe('a partida da medida', () => {
  const options = {
    seed: 'nov-a',
    days: 3,
    timeScale: 3,
    sessionsPerDay: 4,
    strategy: 'explorador',
  } as const;

  it('só com os eventos, é a mesma partida', async () => {
    const whole = await simulate(options);
    const light = await simulate({ ...options, eventsOnly: true });
    expect(light.rows).toEqual([]);
    expect(light.events).toEqual(whole.events);
    expect(light.finalState).toEqual(whole.finalState);
    expect(light.commands).toEqual(whole.commands);
  });

  it('não aceita a visita da encruzilhada, que olha a visão a cada hora', async () => {
    await expect(simulate({ ...options, eventsOnly: true, crossroadsVisit: true })).rejects.toThrow(
      'eventsOnly',
    );
  });

  it('o curioso recebe as folhas do Sino em ordem e aprende sem repetir lição', async () => {
    const { events, commands } = await simulate({
      ...options,
      days: 10,
      eventsOnly: true,
      bellEnvelope: '0'.repeat(48),
      bot: curioso(botFor('explorador', 4)),
    });
    const sheets = events.filter(({ type }) => type === 'bellSheetArrived');
    // Duas folhas por ano no ritmo Rápido, do Ano 2 em diante, e dez dias passam do quarto fecho.
    expect(sheets.length).toBeGreaterThanOrEqual(6);
    expect(sheets.map(({ data }) => data.sheet)).toEqual(
      bellSheets.slice(0, sheets.length).map(({ number }) => number),
    );
    const learned = events
      .filter(({ type }) => type === 'lessonLearned')
      .map(({ data }) => String(data.lessonId));
    expect(learned.length).toBeGreaterThanOrEqual(2);
    expect(new Set(learned).size).toBe(learned.length);
    expect(LESSON_IDS).toEqual(expect.arrayContaining(learned));
    expect(commands.refused).toEqual({});
  });

  it('sem envelope, o Sino não abre', async () => {
    const { events } = await simulate({ ...options, eventsOnly: true });
    expect(events.some(({ type }) => type === 'bellSheetArrived')).toBe(false);
  });
});
