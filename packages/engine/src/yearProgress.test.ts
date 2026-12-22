import { it, expect } from 'vitest';
import { advanceTo } from './advance';
import { emit } from './chronicle';
import { DAY_MS, YEAR_MS } from './clock';
import { cloneState } from './state';
import v46 from './__fixtures__/state-v46-fresh.json';
import { migrateState } from './migrations';
import { finishRecruitments } from './population';
import { gameAt, newGame } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { endYear } from './yearEnd';

const view = (s: GameState) => deriveViewState(s, s.lastProcessedAt);
it.each([11, 12, 13])('conta %i envios nas duas regras e preserva o total da Crônica', (count) => {
  for (const renown of [1, 2]) {
    const s = gameAt(YEAR_MS - 1);
    s.rules.renown = renown;
    const base = view(s).yearProgress!.score;
    for (let i = 0; i < count; i++) emit([], s, i, 'expeditionSent', { modelId: 'patrol' });
    const score = base + 5 * (renown === 1 && count === 13 ? 12 : count);
    expect(view(s).yearProgress!.score).toBe(score);
    const events: GameEvent[] = [];
    endYear(s, YEAR_MS, events);
    expect(events.find((event) => event.type === 'yearEnded')?.data).toMatchObject({
      score,
      expeditions: count,
    });
    expect(s.stats.renownRecord).toBe(score);
    endYear(s, 2 * YEAR_MS, events);
    expect(s.stats.renownRecord).toBe(score);
  }
});

it('omite segredos até a resolução e só sugere Sabotador a partir do outono', () => {
  const s = newGame();
  const before = view(s);
  Object.assign(s.stats, {
    'chronicle:feint': 1,
    'chronicle:warlordsSlain': 1,
    'chronicle:sabotages': 3,
  });
  expect(view(s)).toEqual(before);
  expect(before.yearProgress).toMatchObject({ previousScore: null, record: null });
  const autumn = gameAt(48 * DAY_MS);
  autumn.map.tiles.hordeFortress = { type: 'hordeFortress', threatActive: true };
  // Sem Torre, a Fortaleza no mapa é segredo: o progresso do Sabotador não a denuncia.
  const hidden = view(autumn).feats;
  autumn.map.tiles.hordeFortress.threatActive = false;
  expect(view(autumn).feats).toEqual(hidden);
  autumn.map.tiles.hordeFortress.threatActive = true;
  autumn.settlement.buildings.watchtower = 1;
  autumn.stats['chronicle:sabotages'] = 2;
  const known = view(autumn);
  expect(known.yearProgress?.nextFeat).toContain('Sabotador');
  autumn.stats['chronicle:feint'] = 1;
  autumn.stats['chronicle:warlordsSlain'] = 1;
  expect(view(autumn)).toEqual(known);
});

it('não escreve e coincide com o fecho no estado após a chegada do recruta', () => {
  const s = gameAt(YEAR_MS - 1);
  s.settlement.recruitmentQueue.push({ finishesAtMs: YEAR_MS });
  s.stats['siegeResult:1'] = 2;
  s.stats['chronicle:feint'] = 1;
  const actual = advanceTo(s, YEAR_MS);
  const initial = view(s).yearProgress!;
  finishRecruitments(s, YEAR_MS, []);
  const snapshot = cloneState(s);
  const live = view(s).yearProgress!;
  expect(s).toEqual(snapshot);
  expect(live.score).toBe(initial.score + 1);
  expect(live.breakdown.reduce((n, row) => n + row.points, 0)).toBe(live.score);
  expect(actual.events.find((e) => e.type === 'yearEnded')?.data.score).toBe(live.score);
  expect(view(actual.state).yearProgress).toMatchObject({
    year: 2,
    previousScore: live.score,
    record: live.score,
  });
});

it('a partida atrasada conserva os 65 pontos do Ano 1 já fechado na regra antiga e limita o Ano 2', () => {
  const s = migrateState({ ...v46, stats: { 'chronicle:expeditions': 13 } }, { timeScale: 1 });
  const events: GameEvent[] = [];
  expect(view(s).yearProgress?.score).toBe(70);
  endYear(s, YEAR_MS, events);
  s.stats['chronicle:expeditions'] = 13;
  endYear(s, 2 * YEAR_MS, events);
  expect(
    events.filter((event) => event.type === 'yearEnded').map((event) => event.data.score),
  ).toEqual([70, 65]);
  expect(s.stats.renownRecord).toBe(70);
});

it('usa os habitantes atuais mesmo sem registro e preserva o máximo quando a população cai', () => {
  const s = gameAt(YEAR_MS - 1);
  s.settlement.population.villagers = 9;
  s.stats['chronicle:populationMax'] = 6;
  expect(view(s).yearProgress?.score).toBe(9);
  s.settlement.population.villagers = 4;
  expect(view(s).yearProgress?.score).toBe(6);
  endYear(s, YEAR_MS, []);
  expect(s.stats.yearScore).toBe(6);
});
