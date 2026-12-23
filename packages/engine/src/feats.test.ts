import { longFeats, scoringFeats } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import v46 from './__fixtures__/state-v46-fresh.json';
import { advanceTo } from './advance';
import { emit } from './chronicle';
import { DAY_MS, YEAR_MS } from './clock';
import { applyCommand } from './commands';
import { recordMoraleDay } from './feats';
import { revealExpedition } from './mapTurn';
import { migrateState } from './migrations';
import { readySiege } from './siege.test-helpers';
import { cloneState } from './state';
import { accept, command, gameAt, newGame, quietCouncil, quietHorde } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { endYear } from './yearEnd';

const view = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const earnedFeatIds = (events: readonly GameEvent[]) =>
  events.filter((event) => event.type === 'featEarned').map((event) => event.data.id);

describe('Feitos à vista (V6A-T3)', () => {
  it('Cartógrafo conta centro e postos, ignora avistados e anéis externos e sai uma vez no avanço migrado', () => {
    const state = migrateState(v46, { timeScale: 1 });
    for (const hex of Object.values(state.map.hexes)) hex.fog = 'explored';
    state.map.hexes['3,0']!.fog = 'sighted';
    state.map.hexes['-3,0']!.fog = 'claimed';
    state.map.hexes['0,4']!.fog = 'unknown';

    expect(view(state).feats!.catalog.find((feat) => feat.id === 'cartographer')?.progress).toEqual(
      { current: 36, total: 37 },
    );
    expect(earnedFeatIds(advanceTo(state, 1).events)).toEqual([]);

    // Posto reivindicado (inclusive danificado) fecha o 37º hexágono e concede na próxima fronteira.
    state.map.hexes['3,0']!.fog = 'claimed';
    const first = advanceTo(state, 1);
    expect(earnedFeatIds(first.events)).toEqual(['cartographer']);
    expect(first.events.find((event) => event.type === 'featEarned')).toMatchObject({
      atMs: 0,
      data: { year: 1, id: 'cartographer', label: 'Cartógrafo' },
    });

    // Divisão exata de intervalo e unicidade da casa (inclusive após virada de ano).
    const second = advanceTo(first.state, 100);
    expect(advanceTo(state, 100)).toEqual({
      state: second.state,
      events: [...first.events, ...second.events],
    });
    expect(earnedFeatIds(second.events)).toEqual([]);

    endYear(second.state, YEAR_MS, []);
    const afterYear = advanceTo(second.state, YEAR_MS + 10);
    expect(earnedFeatIds(afterYear.events)).toEqual([]);
  });

  it('Cartógrafo sai na hora quando a expedição explora o 37º hexágono do raio 3 e nunca repete', () => {
    const state = newGame('cartografo-expedicao');
    for (const [key, hex] of Object.entries(state.map.hexes)) {
      hex.fog = key === '3,0' ? 'sighted' : 'explored';
    }
    const events: GameEvent[] = [];
    revealExpedition(
      state,
      10,
      events,
      { id: 'expedition-1', modelId: 'patrol' },
      'Patrulha dos Arredores',
      false,
    );
    expect(earnedFeatIds(events)).toEqual(['cartographer']);
    expect(state.stats['house:cartographer']).toBe(1);
    expect(view(state).feats!.catalog.find((feat) => feat.id === 'cartographer')).toMatchObject({
      earned: true,
      scope: 'house',
      progress: { current: 37, total: 37 },
    });
  });

  it('Celeiro Cheio fecha sem escassez, descarta ano parcial migrado e não entra no CSV nem na pontuação', () => {
    const state = newGame();
    const events: GameEvent[] = [];
    endYear(state, YEAR_MS, events);
    expect(earnedFeatIds(events)).toEqual(['fullGranary']);
    expect(events.find((event) => event.type === 'yearEnded')?.data).toMatchObject({
      feats: '',
      score: 5,
    });

    for (const type of ['coldStarted', 'famineStarted'] as const) {
      emit(events, state, YEAR_MS + 1, type);
      endYear(state, 2 * YEAR_MS, events);
    }
    endYear(migrateState(v46, { timeScale: 1 }), YEAR_MS, events);
    expect(earnedFeatIds(events)).toEqual(['fullGranary']);
  });

  it('ano que abre com fome da virada não dá Celeiro Cheio; frio do inverno que degela na primavera não impede', () => {
    // 1. Ano 1 termina com fome e a primavera encerra a fome na própria virada (atMs === YEAR_MS).
    const famineClearedAtTurn = gameAt(YEAR_MS - 1_000, (draft) => {
      quietCouncil(draft);
      quietHorde(draft);
      draft.settlement.resources.food = 0;
      draft.settlement.resources.wood = 200_000;
      draft.settlement.buildings.housing = 2;
      draft.settlement.population.villagers = 6;
      draft.settlement.workers.farm = 1;
      draft.settlement.famine = { sinceMs: YEAR_MS - DAY_MS, carriedMs: 0, deserted: 0 };
    });
    const turned = advanceTo(famineClearedAtTurn, YEAR_MS);
    expect(
      turned.events.some((event) => event.type === 'famineEnded' && event.atMs === YEAR_MS),
    ).toBe(true);
    expect(turned.state.settlement.famine).toBeNull();
    expect(turned.state.stats['chronicle:scarcity']).toBe(1);
    const year2End: GameEvent[] = [];
    endYear(cloneState(turned.state), 2 * YEAR_MS, year2End);
    expect(earnedFeatIds(year2End)).toEqual([]);

    // 2. Ano 1 termina com fome que segue aberta na virada e é encerrada por ordem em YEAR_MS.
    const famineStaysOpen = gameAt(YEAR_MS - DAY_MS, (draft) => {
      quietCouncil(draft);
      quietHorde(draft);
      draft.settlement.resources.food = 0;
      draft.settlement.resources.wood = 200_000;
      draft.settlement.workers.farm = 0;
      draft.settlement.famine = { sinceMs: YEAR_MS - 2 * DAY_MS, carriedMs: 0, deserted: 0 };
    });
    const openAtTurn = advanceTo(famineStaysOpen, YEAR_MS);
    expect(openAtTurn.state.settlement.famine).not.toBeNull();
    const fed = applyCommand(
      openAtTurn.state,
      command('setWorkers', { building: 'farm', count: 5 }),
      YEAR_MS,
    );
    expect(fed.ok).toBe(true);
    if (!fed.ok) throw new Error(fed.message);
    expect(fed.state.settlement.famine).toBeNull();
    expect(fed.state.stats['chronicle:scarcity']).toBe(1);
    const year2AfterCommand: GameEvent[] = [];
    endYear(cloneState(fed.state), 2 * YEAR_MS, year2AfterCommand);
    expect(earnedFeatIds(year2AfterCommand)).toEqual([]);

    // 3. Ano 1 termina com frio (sem fome); na primavera o frio degela em YEAR_MS, sem manchar o Ano 2.
    const winterCold = gameAt(YEAR_MS - 1_000, (draft) => {
      quietCouncil(draft);
      quietHorde(draft);
      draft.settlement.resources.food = 200_000;
      draft.settlement.resources.wood = 0;
      draft.settlement.workers.farm = 3;
      draft.settlement.cold = { sinceMs: YEAR_MS - DAY_MS };
    });
    const thawed = advanceTo(winterCold, YEAR_MS);
    expect(
      thawed.events.some((event) => event.type === 'coldEnded' && event.data.reason === 'thaw'),
    ).toBe(true);
    expect(earnedFeatIds(thawed.events)).toEqual([]);
    expect(thawed.state.stats['chronicle:scarcity']).toBeUndefined();
    const cleanYear2: GameEvent[] = [];
    endYear(cloneState(thawed.state), 2 * YEAR_MS, cleanYear2);
    expect(earnedFeatIds(cleanYear2)).toEqual(['fullGranary']);
  });

  it('Senhor Amado exige 12 amanheceres seguidos >= 80, atravessa a virada e sai uma única vez', () => {
    const state = newGame();
    const events: GameEvent[] = [];
    const day = (morale: number) => {
      state.settlement.morale = morale;
      recordMoraleDay(state, state.lastProcessedAt, events);
    };
    day(80);
    day(79);
    for (let i = 0; i < 11; i++) day(80);
    expect(earnedFeatIds(events)).toEqual([]);
    expect(view(state).feats!.highlights[0]).toBe('belovedLord');
    expect(view(state).yearProgress?.nextFeat).toContain('Senhor Amado');

    endYear(state, YEAR_MS, events);
    day(80);
    day(80);
    expect(earnedFeatIds(events)).toEqual(['fullGranary', 'belovedLord']);

    // Queda posterior e nova sequência de 12 dias em outro ano não repetem o Feito da casa.
    day(40);
    for (let i = 0; i < 12; i++) day(90);
    expect(earnedFeatIds(events)).toEqual(['fullGranary', 'belovedLord']);
    expect(view(state).feats!.catalog.find((feat) => feat.id === 'belovedLord')).toMatchObject({
      earned: true,
      progress: { current: 12, total: 12 },
    });
  });

  it.each([
    ['cardAnswered', 'cardExpired', 'wordGiven'],
    ['raidRepelled', 'raidSuffered', 'noStepBack'],
  ] as const)(
    'conta %s na resolução, preserva a sequência na virada e concede %s uma única vez',
    (ok, fail, id) => {
      const state = newGame();
      const events: GameEvent[] = [];
      for (const type of [ok, ok, fail, ok, ok]) emit(events, state, 1, type);
      expect(earnedFeatIds(events)).toEqual([]);
      endYear(state, YEAR_MS, events);
      for (let i = 0; i < 4; i++) emit(events, state, YEAR_MS + 1, ok);
      emit(events, state, YEAR_MS + 2, fail);
      for (let i = 0; i < 3; i++) emit(events, state, YEAR_MS + 3, ok);
      expect(earnedFeatIds(events)).toEqual(['fullGranary', id]);
    },
  );

  it('Nenhum Passo Atrás conta incursões leves seguradas pela Paliçada (R1) como repelidas', () => {
    const state = newGame('palicada-tres-incursoes');
    quietCouncil(state);
    state.settlement.buildings.townHall = 3;
    state.settlement.buildings.palisade = 1;
    state.horde.scheduledRaids = [1, 2, 3].map((index) => ({
      id: `r1-${index}`,
      atMs: index * DAY_MS,
      kind: 'threat',
      enemy: 'wolves',
      size: 'light',
      announcedAtMs: null,
      composition: null,
    }));
    const advanced = advanceTo(state, 3 * DAY_MS);
    const repelled = advanced.events.filter((event) => event.type === 'raidRepelled');
    expect(repelled).toHaveLength(3);
    expect(repelled.every((event) => event.data.battleId === undefined)).toBe(true);
    expect(earnedFeatIds(advanced.events)).toEqual(['noStepBack']);
  });

  it('rumores nunca aparecem antes da condição (nem em catálogo, destaque ou progresso) e premiam na vitória', () => {
    const initial = newGame();
    const initialView = view(initial);
    expect(initialView.feats!.catalog).toHaveLength(12);
    expect(initialView.feats!.catalog.some((feat) => feat.id === 'byAThread')).toBe(false);
    expect(initialView.feats!.catalog.some((feat) => feat.id === 'fromTheAshes')).toBe(false);
    expect(initialView.feats!.highlights).not.toContain('byAThread');
    expect(initialView.feats!.highlights).not.toContain('fromTheAshes');
    expect(initialView.yearProgress?.nextFeat).not.toContain('Por Um Fio');
    expect(initialView.yearProgress?.nextFeat).not.toContain('Das Cinzas');

    // No rescaldo de uma Queda no Ano 1, Das Cinzas ainda não aparece (só no ano seguinte).
    const fallenYear1 = gameAt(YEAR_MS - 1_000);
    fallenYear1.stats['siegeResult:1'] = 0;
    expect(view(fallenYear1).feats!.catalog.some((feat) => feat.id === 'fromTheAshes')).toBe(false);

    // No Ano 2 após Queda no Ano 1 e após perder uma ala, os dois rumores entram na visão.
    const year2 = gameAt(YEAR_MS + 1);
    year2.settings.difficulty = 'ironKing';
    year2.stats['siegeResult:1'] = 0;
    year2.stats['chronicle:wingLost'] = 1;
    const year2View = view(year2);
    // Os Feitos longos entram na coleção no Ano 2 (ADR 0029): estão em `longFeats.test.ts`.
    const long = new Set<string>(longFeats.map((feat) => feat.id));
    expect(year2View.feats!.catalog.filter((feat) => !long.has(feat.id))).toHaveLength(14);
    expect(
      year2View.feats!.catalog.find((feat) => feat.id === 'byAThread')?.progress,
    ).toBeUndefined();
    expect(
      year2View.feats!.catalog.find((feat) => feat.id === 'fromTheAshes')?.progress,
    ).toBeUndefined();
    expect(year2View.feats!.highlights.length).toBeLessThanOrEqual(3);

    const events: GameEvent[] = [];
    emit(events, year2, YEAR_MS + 1, 'siegeWon', { year: 2 });
    expect(earnedFeatIds(events)).toEqual(['ironKing', 'byAThread', 'fromTheAshes']);

    // Nenhum dos novos entra na pontuação, nos Feitos que pontuam ou no CSV de yearEnded.
    const closeEvents: GameEvent[] = [];
    endYear(cloneState(year2), 2 * YEAR_MS, closeEvents);
    const ended = closeEvents.find((event) => event.type === 'yearEnded')!;
    const csvIds = String(ended.data.feats).split(',').filter(Boolean);
    expect(csvIds.every((id) => scoringFeats.some((feat) => feat.id === id))).toBe(true);
    expect(csvIds).not.toContain('ironKing');
    expect(csvIds).not.toContain('byAThread');
    expect(csvIds).not.toContain('fromTheAshes');

    // No Ano 3 (dois anos após a Queda do Ano 1), Das Cinzas não aparece nem dispara.
    const year3 = gameAt(2 * YEAR_MS + 1);
    year3.stats['siegeResult:1'] = 0;
    expect(view(year3).feats!.catalog.some((feat) => feat.id === 'fromTheAshes')).toBe(false);
    const year3Events: GameEvent[] = [];
    emit(year3Events, year3, year3.lastProcessedAt, 'siegeGlorious', { year: 3 });
    expect(earnedFeatIds(year3Events)).toEqual([]);
  });

  it('Rei de Ferro só sai na dificuldade Rei de Ferro e Por Um Fio registra ala caída no Cerco real', () => {
    const lord = readySiege('lord');
    const lordEnd = advanceTo(lord, lord.siege!.atMs + 4 * DAY_MS);
    expect(earnedFeatIds(lordEnd.events)).not.toContain('ironKing');

    const iron = readySiege('ironKing');
    const ironEnd = advanceTo(iron, iron.siege!.atMs + 4 * DAY_MS);
    expect(earnedFeatIds(ironEnd.events)).toContain('ironKing');

    // Cerco em que a ala esquerda cai na onda 1 (muralha 0 e 1 lanceiro) e o feudo ainda vence.
    const thread = readySiege('lord');
    thread.settlement.wall.hp.left = 0;
    thread.army.units.spearman = 1;
    thread.army.formations[0] = {
      ...thread.army.formations[0]!,
      posts: {
        ...thread.army.formations[0]!.posts,
        left: { front: { unit: 'spearman', count: 1 }, back: null },
      },
    };
    const afterWave1 = advanceTo(thread, thread.siege!.nextWaveAtMs!);
    expect(afterWave1.state.stats['chronicle:wingLost']).toBe(1);
    expect(view(afterWave1.state).feats!.catalog.some((feat) => feat.id === 'byAThread')).toBe(
      true,
    );
    const threadEnd = advanceTo(afterWave1.state, thread.siege!.atMs + 3 * 3_600_000);
    expect(threadEnd.state.siege?.result).toBe('victory');
    expect(earnedFeatIds(threadEnd.events)).toEqual(['byAThread']);

    // Em toda vitória sem ala caída, Por Um Fio não sai.
    const clean = accept(newGame(), command('setWorkers', { building: 'farm', count: 2 })).state;
    const cleanEvents: GameEvent[] = [];
    emit(cleanEvents, clean, 1, 'siegeGlorious', { year: 1 });
    expect(earnedFeatIds(cleanEvents)).toEqual([]);
  });
});
