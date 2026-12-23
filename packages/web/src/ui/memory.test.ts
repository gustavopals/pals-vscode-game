import type { GameEvent, ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import { nextAhead, topEvent } from '../game/returnReport';
import { goldenView, siegeWaveView } from '../test-helpers';
import { bondStoryOf, isFirstDay, storyLine, todayRequests } from './memory';
import { buildTree } from './treeModel';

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

const withBond = (view: ViewState): ViewState => ({
  ...view,
  guild: {
    ...view.guild,
    bondMoment: {
      bondId: 'hero-1+hero-2',
      heroIds: ['hero-1', 'hero-2'],
      title: 'De quem foi a culpa',
      theme: 'road',
      text: 'Não se falam.',
      note: 'Um laço por herói.',
      options: [
        {
          id: 'reconcile',
          label: 'Reconciliar',
          cost: [{ resource: 'food', label: 'Comida', amount: 60, missing: 0 }],
          affordable: true,
          locked: false,
          lockedReason: null,
          effectsText: 'Companheiros',
          hint: '',
        },
      ],
    },
  },
});

describe('a história entre dois heróis', () => {
  it('diz o preço na opção e, sem a ficha dos dois, não inventa nome', () => {
    const story = bondStoryOf(withBond(goldenView))!;
    expect(story.options[0]!.effectsText).toBe('−60 comida. Companheiros');
    expect(story.origin).toBe('Uma história entre dois heróis');
    expect(story.heroes).toEqual([]);
  });

  it('é uma linha discreta na árvore e não uma decisão pendente', () => {
    const tree = (view: ViewState) =>
      JSON.stringify(
        buildTree({
          view,
          account: { kind: 'anonymous' } as never,
          connection: { kind: 'online' } as never,
          chronicle: [],
          unseen: 0,
          elapsedSeconds: 0,
        }),
      );
    expect(tree(withBond(goldenView))).toContain('bond:hero-1+hero-2');
    expect(tree(goldenView)).not.toContain('bond:');
    expect(tree(withBond(goldenView))).not.toMatch(/decis(ão|ões)/);
  });
});

describe('os pedidos da aba Hoje', () => {
  it('são no máximo dois: o que expira, a história e só depois o resto', () => {
    const none = {
      story: false,
      bond: false,
      promise: false,
      offering: false,
      bell: false,
      academy: false,
    };
    expect(todayRequests(asking(0), 0)).toEqual({ ...none, story: true, promise: true });
    // A promessa fecha com a primavera: com um lugar só, ela vem antes da história sem prazo.
    expect(todayRequests(asking(1), 0)).toEqual({ ...none, promise: true });
    expect(todayRequests(asking(2), 0)).toEqual(none);
    expect(todayRequests(asking(0, 0), 0)).toEqual({ ...none, promise: true, offering: true });
    expect(todayRequests(withBond(asking(0)), 0)).toEqual({ ...none, story: true, promise: true });
    expect(todayRequests(withBond(asking(0, 0)), 0)).toEqual({
      ...none,
      promise: true,
      bond: true,
    });
    expect(todayRequests(withBond(asking(1, 0)), 0)).toEqual({ ...none, promise: true });
  });

  it('uma visão sem os campos novos não pede nada', () => {
    expect(Object.values(todayRequests(goldenView, 0))).not.toContain(true);
    expect(bondStoryOf(goldenView)).toBeNull();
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

  it('o alarme de uma incursão que já chegou cede ao desfecho dela', () => {
    const raid = (seq: number, type: GameEvent['type'], raidId: string) => ({
      ...event(seq, type),
      data: { raidId },
    });
    const alarm = raid(1, 'raidAnnounced', 'raid-1');
    expect(topEvent([alarm, raid(2, 'raidRepelled', 'raid-1')])?.seq).toBe(2);
    expect(topEvent([alarm, raid(2, 'raidRepelled', 'raid-2')])?.seq).toBe(1);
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
