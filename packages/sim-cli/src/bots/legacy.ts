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

// O econômico só arrisca a produção quando já tem o Celeiro cheio e saldo de comida.
export const votosEconomicos = vowsPolicy((view) =>
  view.resources.some((row) => row.id === 'food' && row.full && row.perHour >= 0)
    ? ['scarceFood']
    : [],
);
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

function keepsRepairFirewood(
  view: ViewState,
  cost: ReadonlyArray<{ resource: string; amount: number }>,
): boolean {
  const reserve = firewoodReserve(view);
  if (reserve === 0) return true;
  const stock = view.resources.find((row) => row.id === 'wood')?.stock ?? 0;
  return cost.every((entry) => entry.resource !== 'wood' || entry.amount <= stock - reserve);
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
          if (keepsRepairFirewood(current, hex.outpost?.repairCost ?? [])) {
            current = await act('repairOutpost', { outpostId: action.outpostId });
          }
        } else if (action?.type === 'claimOutpost' && firewoodReserve(current) === 0) {
          current = await act('claimOutpost', { hex: action.hex });
        }
      }
    }
    return current;
  },
};
