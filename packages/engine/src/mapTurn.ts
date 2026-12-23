import { isCartographerLand, settleCartographer } from './feats';
import {
  expeditionMapTemplate,
  mapRules,
  relics,
  sanctuaryConsolationTemplate,
  sanctuaryReward,
} from '@lotg/content';

import { emit } from './chronicle';
import { hexDistance, hexNeighbors, mapCoordinates, siteDestination, type Axial } from './hexmap';
import { grantRelic } from './relics';
import { storeResource } from './storage';
import type { Expedition, GameEvent, GameState } from './types';
import { MILLI } from './units';

type Hex = GameState['map']['hexes'][`${number},${number}`];
type Grid = GameState['map']['hexes'];

function isExplored(hex: Hex | undefined): boolean {
  return hex?.fog === 'explored' || hex?.fog === 'claimed';
}

function advanceFog(hex: Hex, next: 'sighted' | 'explored'): number {
  if (isExplored(hex) || hex.fog === next) return 0;
  hex.fog = next;
  return 1;
}

/** Desempata pela ordem da grade, independente das chaves do JSONB. */
function nearestFrontier(
  hexes: Grid,
  origin: Axial,
  taken: readonly Axial[] = [],
): Axial | undefined {
  // Quem já foi escolhido nesta mesma volta conta como explorado.
  const known = ({ q, r }: Axial) =>
    isExplored(hexes[`${q},${r}`]) || taken.some((one) => one.q === q && one.r === r);
  let nearest: Axial | undefined;
  let bestDistance = Infinity;
  for (const candidate of mapCoordinates) {
    const { q, r } = candidate;
    const distance = hexDistance(q - origin.q, r - origin.r);
    if (distance >= bestDistance || known(candidate)) continue;
    if (hexNeighbors(candidate).some(known)) {
      nearest = candidate;
      bestDistance = distance;
    }
  }
  return nearest;
}

export function revealWatchtower(draft: GameState, atMs: number, events: GameEvent[]): void {
  const level = draft.settlement.buildings.watchtower;
  const { radius, hexes } = draft.map;
  const sight = Math.min(radius, mapRules.sightedRadius + level * mapRules.watchtowerRingsPerLevel);
  let count = 0;
  for (const { q, r } of mapCoordinates) {
    if (hexDistance(q, r) > sight) break;
    count += advanceFog(hexes[`${q},${r}`]!, 'sighted');
  }
  if (count > 0) emit(events, draft, atMs, 'mapRevealed', { source: 'watchtower', level, count });
}

/**
 * O Santuário entrega uma relíquia uma única vez por partida quando explorado (GDD §8.1; D-6).
 * Sem sorteio: percorre `sanctuaryReward.from` e concede a primeira que o feudo ainda não possui
 * via `grantRelic`. Com todas as oito já no feudo, credita `consolationGold` em ouro.
 */
function claimSanctuary(draft: GameState, key: string, atMs: number, events: GameEvent[]): void {
  if ((draft.stats.sanctuaryClaimed ?? 0) > 0) return;
  draft.stats.sanctuaryClaimed = 1;
  const next = sanctuaryReward.from.find(
    (id) => !draft.settlement.relics.some((entry) => entry.defId === id),
  );
  if (next !== undefined) {
    emit(
      events,
      draft,
      atMs,
      'sanctuaryExplored',
      { hex: key, relicId: next },
      { reliquia: relics[next].label },
    );
    grantRelic(draft, next, atMs, events);
    return;
  }
  storeResource(draft, 'gold', sanctuaryReward.consolationGold * MILLI);
  emit(
    events,
    draft,
    atMs,
    'sanctuaryExplored',
    { hex: key, gained_gold: sanctuaryReward.consolationGold },
    { quantidade: sanctuaryReward.consolationGold },
    sanctuaryConsolationTemplate,
  );
}

const home: Axial = { q: 0, r: 0 };

/** Não há mais hexágono por explorar. */
export const mapDone = (state: GameState): boolean =>
  nearestFrontier(state.map.hexes, home) === undefined;

/**
 * Os hexágonos que uma expedição concluída explora: o destino, um a mais com o Rastreador e, dos
 * Batedores, mais um no verão. A expedição sem lugar no mapa só desenha com eles, perto de casa.
 * `drawn` diz se os Batedores acharam o que desenhar. Não sorteia.
 */
export function expeditionHexes(
  state: GameState,
  modelId: string,
  tracker: boolean,
  scouts: boolean,
): { found: Axial[]; drawn: boolean } {
  const { hexes } = state.map;
  const patrol = modelId === 'patrol';
  const target = patrol
    ? nearestFrontier(hexes, home)
    : mapCoordinates.find(({ q, r }) => {
        const site = hexes[`${q},${r}`]!.site;
        return site !== undefined && siteDestination(site) === modelId;
      });
  const found: Axial[] = target === undefined ? [] : [target];
  const origin = patrol || target === undefined ? home : target;
  const more = () => {
    const extra = nearestFrontier(hexes, origin, found);
    if (extra !== undefined) found.push(extra);
    return extra !== undefined;
  };
  if (tracker && target !== undefined) more();
  return { found, drawn: scouts && more() };
}

export function revealExpedition(
  draft: GameState,
  atMs: number,
  events: GameEvent[],
  { id, modelId }: Pick<Expedition, 'id' | 'modelId'>,
  label: string,
  tracker: boolean,
  scouts = false,
): void {
  const { hexes } = draft.map;
  const { found } = expeditionHexes(draft, modelId, tracker, scouts);
  const newlyExplored: `${number},${number}`[] = [];
  for (const { q, r } of found) {
    const key = `${q},${r}` as const;
    if (advanceFog(hexes[key]!, 'explored') > 0) newlyExplored.push(key);
  }
  const count = newlyExplored.length;
  if (count > 0) {
    emit(
      events,
      draft,
      atMs,
      'mapRevealed',
      { source: 'expedition', expeditionId: id, modelId, count },
      { expedicao: label },
      expeditionMapTemplate,
    );
    if (newlyExplored.some(isCartographerLand)) {
      settleCartographer(draft, atMs, events);
    }
    for (const key of newlyExplored) {
      if (hexes[key]!.terrain === 'sanctuary') {
        claimSanctuary(draft, key, atMs, events);
      }
    }
  }
}
