import { buildings, councilCards } from '@lotg/content';
import { expect, it } from 'vitest';

import { shortfallText } from './formations';
import { objectivesView } from './objectivesView';
import { reject } from './rejections';
import { callMilitia } from './siegeOrders';
import { readySiege } from './siege.test-helpers';
import { formationYard, giveItem, HOUR, newGame, smithyStall } from './test-helpers';
import type { GameEvent } from './types';
import { deriveViewState } from './view';

it('concorda com a única vaga da Taverna', () => {
  expect(reject('HERO_LIMIT', { count: 1 }).message).toBe(
    'A Taverna abriga 1 herói, e o feudo já o tem.',
  );
});

it('concorda com o único soldado', () => {
  expect(reject('NOT_ENOUGH_SOLDIERS', { count: 1 }).message).toBe(
    'Só há 1 soldado dessa unidade.',
  );
});

it('concorda com a última vaga na fila', () => {
  expect(reject('RECRUIT_QUEUE_FULL', { count: 1 }).message).toBe(
    'Só cabe mais 1 na fila de recrutamento.',
  );
});

it('a Crônica registra a convocação de um aldeão', () => {
  const state = readySiege();
  state.army.formations[0]!.posts.center.front = null;
  const events: GameEvent[] = [];
  expect(callMilitia(state, 1, state.lastProcessedAt, events, true)).toBeNull();
  expect(events.find((event) => event.type === 'militiaCalled')?.text).toContain(
    'convocou um aldeão para a milícia.',
  );
});

it('falta uma unidade de ferro para o reparo', () => {
  const state = smithyStall(0, (draft) => {
    giveItem(draft, 'ashBow').condition = 9;
    draft.settlement.resources.iron = 0;
  });
  const view = deriveViewState(state, state.lastProcessedAt, { timeScale: 1 });
  expect(view.smithy.repairOffer.items[0]?.blockedReason).toBe(
    'Falta 1 de ferro para o reparo de Arco de freixo.',
  );
});

it('a concordância da formação considera o total de soldados em falta', () => {
  const state = formationYard();
  Object.assign(state.army.units, { spearman: 4, swordsman: 4, archer: 3 });
  const read = () => shortfallText(state, state.army.formations[0]!);
  expect(read()).toBe('Falta 1 lanceiro para preencher todos os postos.');
  state.army.units.archer--;
  expect(read()).toMatch(/^Faltam /);
});

it('acolhe Edda sem presumir o gênero', () => {
  const state = newGame();
  state.objectives.active = ['welcomeFirstHero'];
  state.guild.arriving.push({ namedHeroId: 'edda', atMs: HOUR });
  expect(objectivesView(state, 1)[0]?.missing).toBe('Quem o feudo acolheu já está a caminho.');
});

it('a dica dos saqueadores atribui a experiência a quem comanda', () => {
  expect(
    councilCards
      .find((card) => card.id === 'raidersAskPassage')
      ?.options.find((entry) => entry.id === 'risk')?.hint,
  ).toBe('Mais uma briga pequena, e quem comanda aprende com ela.');
});

it('a Crônica dos corvos não presume a composição da onda', () => {
  expect(
    councilCards
      .find((card) => card.id === 'northernCrows')
      ?.options.find((entry) => entry.id === 'ask')?.chronicle,
  ).toContain('Ele olhou o céu um bom tempo e disse que corvo não pousa à toa.');
});

it('distingue a carta da prévia e o Quartel do pátio', () => {
  expect(councilCards.find((card) => card.id === 'warCouncil')?.title).toBe(
    'A mesa dos comandantes',
  );
  expect(reject('TRAINING_BUSY').message).toMatch(/^O Quartel já tem um lote em treino/);
  expect(reject('TRAINING_CHANGED').message).toMatch(/^O lote em treino mudou/);
});

it('concorda com as Habitações no teto de uma obra planejada', () => {
  const state = newGame();
  const level = buildings.housing.maxLevel;
  state.settlement.buildings.housing = level;
  state.settlement.planned.push({ building: 'housing', targetLevel: level + 1, autoStart: false });
  expect(
    deriveViewState(state, state.lastProcessedAt, { timeScale: 1 }).constructions.planned[0]
      ?.waiting?.text,
  ).toBe('as Habitações já estão no nível máximo');
});
