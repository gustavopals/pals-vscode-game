import type { EngineViewState as ViewState } from '@lotg/engine';

import { firewoodReserve } from './policies';
import type { Policy } from './types';

type VowId = ViewState['vows']['offer'][number]['id'];
type RelicId = ViewState['relics']['items'][number]['relicId'];

function vowsPolicy(preferences: (view: ViewState) => readonly VowId[]): Policy {
  return {
    name: 'escolher os Votos',
    run: async (view, act) => {
      if (view.vows.offer.length === 0) return view;
      const wanted = preferences(view);
      const vows = view.vows.offer.map((offer) => offer.id).filter((id) => wanted.includes(id));
      return act('takeVows', { vows });
    },
  };
}

// Regras públicas do calendário e do Voto (GDD §4.1 e §11.5): bots só leem a visão
// (guarda "bot honesto" em bots.test.ts); legacy.test.ts trava a paridade com balance e vows.
export const SEASONAL_FOOD = { spring: 1.2, summer: 1, autumn: 1.3, winter: 0.4 } as const;
export const SCARCE_FOOD_FACTOR = 0.8;
export const WINTER_DAYS = 12;

export const votosEconomicos = vowsPolicy((view) => {
  const food = view.resources.find((row) => row.id === 'food');
  const farm = view.workers.find((row) => row.resource === 'food');
  if (!food?.full || food.perHour < 0 || farm === undefined) return [];

  const eatenPerHour = farm.grossPerHour - food.perHour;
  const winterProduction =
    (farm.grossPerHour / SEASONAL_FOOD[view.calendar.season]) *
    SEASONAL_FOOD.winter *
    SCARCE_FOOD_FACTOR;
  // A adaptação dura um dia de jogo e a visão informa esse prazo no ritmo da partida.
  // Separe ainda um dia de consumo para oscilações de produção e gastos.
  const dayHours = view.workersRules.adaptationSeconds / 3600;
  const winterDeficit = Math.max(0, eatenPerHour - winterProduction) * WINTER_DAYS * dayHours;
  return food.stock > winterDeficit + eatenPerHour * dayHours ? ['scarceFood'] : [];
});
export const votosPrudentes = vowsPolicy(() => []);
export const votosOusados = vowsPolicy(() => ['mortalHeroes', 'cunningHorde']);
export const votosMilitares = vowsPolicy(() => ['cunningHorde']);

function relicPolicy(preferred: readonly RelicId[]): Policy {
  return {
    name: 'colocar as relíquias',
    run: async (view, act) => {
      const { items, slots } = view.relics;
      if (slots === 0 || items.length === 0) return view;
      // Em empate, preserve uma relíquia já colocada: recolocá-la adiaria seu efeito.
      const rank = (id: RelicId) => {
        const index = preferred.indexOf(id);
        return index < 0 ? preferred.length : index;
      };
      const wanted = [...items]
        .sort((a, b) => rank(a.relicId) - rank(b.relicId) || Number(b.placed) - Number(a.placed))
        .slice(0, slots);
      const wantedIds = new Set(wanted.map((item) => item.relicId));
      let current = view;
      for (const item of items) {
        if (item.canRemove && !wantedIds.has(item.relicId)) {
          current = await act('removeRelic', { relicId: item.relicId });
        }
      }
      for (const { relicId } of wanted) {
        if (current.relics.items.some((item) => item.relicId === relicId && item.canPlace)) {
          current = await act('placeRelic', { relicId });
        }
      }
      return current;
    },
  };
}

export const reliquiasDoFeudo = relicPolicy(['wintersCloak', 'oakHeart', 'saltStone']);
export const reliquiasDaGuilda = relicPolicy(['hermitsLamp', 'wintersCloak', 'oakHeart']);
export const reliquiasDeGuerra = relicPolicy(['ancestralHorn', 'watchersEye', 'wolfBone']);

// O mapa oferece a ordem sem mostrar seu preço. O custo fixo está no GDD §8.1 e a paridade
// com balance.outposts.cost.wood é conferida em legacy.test.ts.
export const OUTPOST_CLAIM_WOOD = 250;

function keepsOutpostFirewood(view: ViewState, woodCost: number): boolean {
  const stock = view.resources.find((row) => row.id === 'wood')?.stock ?? 0;
  return stock - woodCost >= firewoodReserve(view);
}

export const cuidarDosPostos: Policy = {
  name: 'reparar e reivindicar postos',
  run: async (view, act) => {
    let current = view;
    // Cada terreno recebe no máximo uma ordem por visita. Releia as ofertas após cada gasto
    // e preserve a madeira reservada à lareira do inverno.
    for (const type of ['repairOutpost', 'claimOutpost'] as const) {
      const offered = current.map.hexes.filter(
        (hex) => 'actions' in hex && hex.actions.some((action) => action.type === type),
      );
      for (const { q, r } of offered) {
        const hex = current.map.hexes.find((entry) => entry.q === q && entry.r === r);
        if (!hex || !('actions' in hex)) continue;
        const action = hex.actions.find((entry) => entry.type === type);
        if (action?.type === 'repairOutpost') {
          const woodCost = hex.outpost?.repairCost?.find((entry) => entry.resource === 'wood');
          if (keepsOutpostFirewood(current, woodCost?.amount ?? 0)) {
            current = await act('repairOutpost', { outpostId: action.outpostId });
          }
        } else if (
          action?.type === 'claimOutpost' &&
          keepsOutpostFirewood(current, OUTPOST_CLAIM_WOOD)
        ) {
          current = await act('claimOutpost', { hex: action.hex });
        }
      }
    }
    return current;
  },
};
