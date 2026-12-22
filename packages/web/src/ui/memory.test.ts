import type { GameEvent, ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import { nextAhead, topEvent } from '../game/returnReport';
import { goldenView, siegeWaveView } from '../test-helpers';
import { isFirstDay, storyLine, todayRequests } from './memory';

const story = (title: string) => ({
  instanceId: title,
  title,
  theme: 'road' as const,
  origin: 'Uma lembrança do Ano 1.',
  text: 'Voltou.',
  options: [],
});

/** Com as três coisas a pedir, a janela dos Votos fechada e `decisions` decisões à espera. */
const asking = (decisions: number, stories = 1): ViewState => ({
  ...goldenView,
  vows: { offer: [], taken: [], closesInSeconds: 0 },
  council: { ...goldenView.council, stories: Array.from({ length: stories }, () => story('A')) },
  promise: { year: 1, text: '', options: [], made: null, reminder: 'O povo espera.' },
  offering: { reminder: 'O altar espera.' } as ViewState['offering'],
  pendingDecisions: Array.from({ length: decisions }, () => siegeWaveView.pendingDecisions[0]!),
});

describe('os pedidos da aba Hoje', () => {
  it('são no máximo dois: o que expira, a história e só depois o resto', () => {
    expect(todayRequests(asking(0), 0)).toEqual({ story: true, promise: true, offering: false });
    expect(todayRequests(asking(1), 0)).toEqual({ story: true, promise: false, offering: false });
    expect(todayRequests(asking(2), 0)).toEqual({ story: false, promise: false, offering: false });
    expect(todayRequests(asking(0, 0), 0)).toEqual({ story: false, promise: true, offering: true });
  });

  it('uma visão sem os campos novos não pede nada', () => {
    expect(todayRequests(goldenView, 0)).toEqual({ story: false, promise: false, offering: false });
  });

  it('as histórias cabem em uma linha', () => {
    expect(storyLine([story('A')])).toBe('Uma lembrança do Ano 1. “A”.');
    expect(storyLine([story('A'), story('B')])).toBe('Uma lembrança do Ano 1. “A”, e mais 1.');
  });

  it('só o primeiro dia do Ano 1 é de fundação', () => {
    const { calendar } = goldenView;
    expect(isFirstDay(goldenView)).toBe(true);
    expect(isFirstDay({ ...goldenView, calendar: { ...calendar, dayOfYear: 2 } })).toBe(false);
    expect(isFirstDay({ ...goldenView, calendar: { ...calendar, year: 2 } })).toBe(false);
  });
});

describe('a volta curta', () => {
  const event = (seq: number, type: GameEvent['type']) =>
    ({ seq, type, atGameMs: seq, day: 1, text: type, data: {} }) as unknown as GameEvent;

  it('conta o alarme antes do desfecho, e o desfecho antes do resto; no empate, o mais novo', () => {
    const calm = [event(1, 'constructionStarted'), event(2, 'cardDrawn')];
    expect(topEvent(calm)?.seq).toBe(2);
    const works = [event(3, 'constructionFinished'), event(4, 'buildingFounded')];
    expect(topEvent([...works, ...calm])?.seq).toBe(4);
    expect(topEvent([event(0, 'famineStarted'), ...works, ...calm])?.seq).toBe(0);
  });

  it('o que não é linha da Crônica não é notícia', () => {
    expect(topEvent([event(1, 'dayStarted'), event(2, 'storageWasted')])).toBeNull();
    expect(topEvent([])).toBeNull();
  });

  it('o que vem é o prazo mais próximo da visão, com o relógio descontado', () => {
    const view = { ...goldenView, council: { ...goldenView.council, nextCardInSeconds: 28_800 } };
    expect(nextAhead(view, 0)).toBe('A seguir: o conselho volta a se reunir em 8 h.');
    expect(nextAhead(view, 3 * 3600)).toBe('A seguir: o conselho volta a se reunir em 5 h.');
    const population = { ...view.population, secondsToNextRecruit: 600 };
    expect(nextAhead({ ...view, population }, 0)).toBe(
      'A seguir: chega o próximo aldeão em 10 min.',
    );
    expect(nextAhead({ ...view, population }, 900)).toContain('o conselho');
  });

  it('a estação só entra na véspera; longe de tudo, vale o próximo dia', () => {
    const { calendar } = goldenView;
    const turning = (secondsUntil: number): ViewState => ({
      ...goldenView,
      council: { ...goldenView.council, nextCardInSeconds: null },
      calendar: { ...calendar, nextSeason: { ...calendar.nextSeason, secondsUntil } },
    });
    expect(nextAhead(turning(172_800), 0)).toBe('A seguir: começa outro dia de jogo em 2 h.');
    expect(nextAhead(turning(7_200), 0)).toBe('A seguir: chega o Verão em 2 h.');
  });
});
