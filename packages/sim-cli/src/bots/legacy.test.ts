import { balance, vows } from '@lotg/content';
import { deriveViewState, type GameState } from '@lotg/engine';
import { describe, expect, it } from 'vitest';

import {
  accept,
  command,
  gameAt,
  outpostYard,
  WINTER,
  YEAR,
} from '../../../engine/src/test-helpers';
import {
  cuidarDosPostos,
  OUTPOST_CLAIM_WOOD,
  reliquiasDaGuilda,
  reliquiasDeGuerra,
  reliquiasDoFeudo,
  SCARCE_FOOD_FACTOR,
  SEASONAL_FOOD,
  votosEconomicos,
  votosMilitares,
  votosOusados,
  votosPrudentes,
  WINTER_DAYS,
} from './legacy';
import { firewoodReserve, obraMaisBarata, planejarAutomaticas } from './policies';
import type { Act, Policy } from './types';

async function visit(state: GameState, policy: Policy) {
  const orders: Array<{ type: string; payload: unknown }> = [];
  const act: Act = async (type, payload) => {
    state = accept(state, command<Parameters<Act>[0]>(type, payload)).state;
    orders.push({ type, payload });
    return deriveViewState(state, state.lastProcessedAt);
  };
  await policy.run(deriveViewState(state, state.lastProcessedAt), act);
  return { state, orders };
}

describe('Votos anuais', () => {
  it.each([
    [votosPrudentes, []],
    [votosEconomicos, []],
    [votosOusados, ['cunningHorde', 'mortalHeroes']],
    [votosMilitares, ['cunningHorde']],
  ] as const)('confirma uma vez a escolha do perfil na janela do Ano 2', async (policy, vows) => {
    const { state, orders } = await visit(gameAt(YEAR), policy);
    expect(orders).toEqual([{ type: 'takeVows', payload: { vows } }]);
    expect(state.vows.taken).toEqual(vows);
    expect((await visit(state, policy)).orders).toEqual([]);
  });

  it('o Ousado só assume desafios oferecidos em Rei de Ferro', async () => {
    const state = gameAt(0, (draft) => {
      draft.settings.difficulty = 'ironKing';
    });
    expect((await visit(state, votosOusados)).orders).toEqual([
      { type: 'takeVows', payload: { vows: [] } },
    ]);
  });

  it.each([0.5, 1, 3])('o econômico exige folga para o inverno no ritmo %s', async (timeScale) => {
    for (const [farmers, vows] of [
      [8, ['scarceFood']],
      [4, []],
    ] as const) {
      const state = gameAt(0, (draft) => {
        draft.settings.timeScale = timeScale;
        draft.settlement.buildings.housing = 6;
        draft.settlement.population.villagers = 35;
        draft.settlement.resources.food = 500_000;
        draft.settlement.workers.farm = farmers;
      });
      const view = deriveViewState(state, 0);
      const food = view.resources.find(({ id }) => id === 'food');
      expect(food?.full).toBe(true);
      expect(food?.perHour).toBeGreaterThan(0);
      expect((await visit(state, votosEconomicos)).state.vows.taken).toEqual(vows);
    }
  });
});

describe('Capela, relíquias e postos', () => {
  it('não planeja a Capela quando a fila ocupada encobre o requisito do Salão', async () => {
    const state = accept(gameAt(0), command('startConstruction', { building: 'housing' })).state;
    const offer = deriveViewState(state, 0).constructions.available.find(
      (entry) => entry.building === 'chapel',
    );
    expect(offer?.blockedCode).toBe('QUEUE_LOCKED');
    const { state: after } = await visit(state, planejarAutomaticas);
    expect(after.settlement.planned.some((plan) => plan.building === 'chapel')).toBe(false);
  });

  it('inclui a Capela entre as obras e só amplia quando há outra relíquia para colocar', async () => {
    const state = outpostYard();
    const view = deriveViewState(state, 0);
    const chapel = view.constructions.available.filter((offer) => offer.building === 'chapel');
    expect(chapel).toMatchObject([{ blockedCode: null }]);
    view.constructions.available = chapel;
    const buildings: string[] = [];
    const act: Act = async (type) => {
      buildings.push(type);
      return view;
    };
    await obraMaisBarata.run(view, act);
    view.relics.slots = 1;
    await obraMaisBarata.run(view, act);
    expect(buildings).toEqual(['startConstruction']);
    state.settlement.buildings.chapel = 1;
    state.settlement.relics = (['oakHeart', 'saltStone'] as const).map((defId) => ({
      defId,
      placed: false,
      effectiveFromMs: null,
    }));
    view.relics = deriveViewState(state, 0).relics;
    await obraMaisBarata.run(view, act);
    expect(buildings).toEqual(['startConstruction', 'startConstruction']);
  });

  it.each([
    [reliquiasDaGuilda, 'hermitsLamp'],
    [reliquiasDeGuerra, 'ancestralHorn'],
    [reliquiasDoFeudo, 'wintersCloak'],
  ] as const)(
    'guarda a relíquia substituída e preserva a preferida na visita seguinte',
    async (policy, target) => {
      const state = gameAt(0, (draft) => {
        draft.settlement.buildings.chapel = 1;
        for (const defId of ['oakHeart', 'hermitsLamp', 'ancestralHorn', 'wintersCloak'] as const) {
          const placed = defId === 'oakHeart';
          draft.settlement.relics.push({ defId, placed, effectiveFromMs: placed ? 0 : null });
        }
      });
      const result = await visit(state, policy);
      expect(result.orders).toEqual([
        { type: 'removeRelic', payload: { relicId: 'oakHeart' } },
        { type: 'placeRelic', payload: { relicId: target } },
      ]);
      expect((await visit(result.state, policy)).orders).toEqual([]);
    },
  );

  it('só reivindica o terreno explorado, mesmo com vagas e recursos para outros postos', async () => {
    const state = outpostYard();
    for (const hex of Object.values(state.map.hexes)) {
      if (hex) hex.fog = 'sighted';
    }
    state.map.hexes['0,0']!.fog = 'claimed';
    state.map.hexes['-3,0']!.fog = 'unknown';
    state.map.hexes['1,0']!.fog = 'explored';
    expect((await visit(state, cuidarDosPostos)).orders).toEqual([
      { type: 'claimOutpost', payload: { hex: '1,0' } },
    ]);
  });

  it('repara antes de reivindicar e relê as ofertas depois de pagar a obra', async () => {
    const state = outpostYard();
    state.settlement.buildings.townHall = 4;
    expect((await visit(state, cuidarDosPostos)).orders).toEqual([]);
    state.settlement.buildings.townHall = 5;
    const post = accept(state, command('claimOutpost', { hex: '-3,0' })).state;
    post.map.hexes['-3,0']!.fog = 'claimed';
    Object.assign(post.map.outposts[0]!, { status: 'damaged', readyAtMs: null });
    post.settlement.resources.wood = 375_000;
    const result = await visit(post, cuidarDosPostos);
    expect(result.orders.map((order) => order.type)).toEqual(['repairOutpost', 'claimOutpost']);
    expect(result.state.map.outposts[0]?.status).toBe('active');
    expect((await visit(result.state, cuidarDosPostos)).orders).toEqual([]);
  });

  it('não gasta a madeira reservada à lareira para reivindicar ou reparar postos', async () => {
    const state = outpostYard();
    const WINTER_START = 72 * 2 * 3_600_000;
    state.lastProcessedAt = WINTER_START;
    state.clock.gameTimeMs = WINTER_START;
    state.settlement.population.villagers = 40;
    state.settlement.workers.lumberMill = 0;
    // Madeira suficiente para reivindicar/reparar, mas insuficiente para cobrir a lenha do inverno.
    state.settlement.resources.wood = 300_000;
    expect((await visit(state, cuidarDosPostos)).orders).toEqual([]);

    const damaged = outpostYard();
    damaged.settlement.resources.wood = 600_000;
    const claimed = accept(damaged, command('claimOutpost', { hex: '-3,0' })).state;
    claimed.map.hexes['-3,0']!.fog = 'claimed';
    Object.assign(claimed.map.outposts[0]!, { status: 'damaged', readyAtMs: null });
    claimed.lastProcessedAt = WINTER_START;
    claimed.clock.gameTimeMs = WINTER_START;
    claimed.settlement.population.villagers = 40;
    claimed.settlement.workers.lumberMill = 0;
    claimed.settlement.resources.wood = 200_000;
    expect((await visit(claimed, cuidarDosPostos)).orders).toEqual([]);
  });

  it('reivindica um só posto quando o segundo gastaria a reserva de lenha', async () => {
    const state = outpostYard();
    state.lastProcessedAt = WINTER;
    state.clock.gameTimeMs = WINTER;
    state.settlement.population.villagers = 40;
    state.settlement.workers.lumberMill = 0;
    // A lareira ainda precisa de 480. É possível pagar dois postos, mas só sobra lenha após um.
    state.settlement.resources.wood = 730_000;
    const result = await visit(state, cuidarDosPostos);
    expect(result.orders.map((order) => order.type)).toEqual(['claimOutpost']);
    expect(result.state.settlement.resources.wood).toBe(480_000);
    const view = deriveViewState(result.state, WINTER);
    expect(
      view.map.hexes.some(
        (hex) => 'actions' in hex && hex.actions.some((action) => action.type === 'claimOutpost'),
      ),
    ).toBe(true);
  });

  it('mantém paridade das regras públicas com balance e vows de @lotg/content', async () => {
    const seasonalFoodFromContent = Object.fromEntries(
      balance.calendar.seasons.map((season) => [
        season.id,
        season.effects.production.food.num / season.effects.production.food.den,
      ]),
    );
    const winterFromContent = balance.calendar.seasons.find((season) => season.id === 'winter');
    const scarceFactorFromContent =
      vows.scarceFood.productionMultiplier.num / vows.scarceFood.productionMultiplier.den;
    const claimWoodFromContent = balance.outposts.cost.wood ?? 0;

    expect(SEASONAL_FOOD).toEqual(seasonalFoodFromContent);
    expect(SCARCE_FOOD_FACTOR).toBe(scarceFactorFromContent);
    expect(WINTER_DAYS).toBe(winterFromContent?.days);
    expect(OUTPOST_CLAIM_WOOD).toBe(claimWoodFromContent);

    // Fronteira de reivindicação acompanhando exatamente balance.outposts.cost.wood.
    const state = outpostYard();
    state.lastProcessedAt = WINTER;
    state.clock.gameTimeMs = WINTER;
    state.settlement.population.villagers = 40;
    state.settlement.workers.lumberMill = 0;
    const reserve = firewoodReserve(deriveViewState(state, WINTER));
    expect(reserve).toBeGreaterThan(0);

    state.settlement.resources.wood = (reserve + claimWoodFromContent - 1) * 1000;
    expect((await visit(state, cuidarDosPostos)).orders).toEqual([]);

    state.settlement.resources.wood = (reserve + claimWoodFromContent) * 1000;
    expect((await visit(state, cuidarDosPostos)).orders.map((order) => order.type)).toEqual([
      'claimOutpost',
    ]);

    // Fronteira de Comida escassa acompanhando os fatores de estação, inverno e Voto do conteúdo.
    const winterFood =
      (winterFromContent!.effects.production.food.num /
        winterFromContent!.effects.production.food.den) *
      scarceFactorFromContent;
    const springFood = seasonalFoodFromContent.spring!;
    for (const [farmers, expected] of [
      [8, true],
      [4, false],
    ] as const) {
      const vowState = gameAt(0, (draft) => {
        draft.settlement.buildings.housing = 6;
        draft.settlement.population.villagers = 35;
        draft.settlement.resources.food = 500_000;
        draft.settlement.workers.farm = farmers;
      });
      const view = deriveViewState(vowState, 0);
      const food = view.resources.find(({ id }) => id === 'food')!;
      const farm = view.workers.find(({ resource }) => resource === 'food')!;
      const eaten = farm.grossPerHour - food.perHour;
      const dayHours = view.workersRules.adaptationSeconds / 3600;
      const needed =
        Math.max(0, eaten - (farm.grossPerHour / springFood) * winterFood) *
          winterFromContent!.days *
          dayHours +
        eaten * dayHours;
      expect(food.stock > needed).toBe(expected);
      expect((await visit(vowState, votosEconomicos)).state.vows.taken).toEqual(
        expected ? ['scarceFood'] : [],
      );
    }
  });
});
