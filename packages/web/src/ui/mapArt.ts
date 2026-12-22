import type { ViewState } from '@lotg/protocol';

import type {
  ArtLake,
  ArtOrder,
  ArtPlace,
  Journey,
  MapArtProps,
  MapTile,
  PaintedTile,
} from '../art/map/types';
import { type ExploredMapHex, isHomeHex, type MapHex } from './hexmap';

/**
 * Da visão do servidor para a carta ilustrada (V6B-T3), sem regra nenhuma. O hexágono desconhecido
 * sai daqui só com a posição, venha o que vier no objeto; o avistado, só com o terreno.
 */

/** Os lugares com desenho próprio. Os outros ganham a placa do caminho. */
const PLACES: Readonly<Record<string, ArtPlace>> = {
  raiderCamp: 'camp',
  wolfDen: 'den',
  hordeFortress: 'fortress',
};

const ORDERS: Readonly<Record<ExploredMapHex['actions'][number]['type'], ArtOrder>> = {
  repairOutpost: 'repair',
  attackCamp: 'attack',
  sendExpedition: 'explore',
  claimOutpost: 'claim',
};
const FIRST: readonly ArtOrder[] = ['repair', 'attack', 'explore', 'claim'];

function artPlace(hex: ExploredMapHex): ArtPlace | null {
  if (isHomeHex(hex)) {
    return 'home';
  }
  return hex.site === null ? null : (PLACES[hex.site] ?? 'landmark');
}

/** O sinal do lago na sede: um livro, igual para todos, até o final trocar o livro pelo que ficou. */
export function homeLake({ bell }: ViewState): ArtLake | undefined {
  if (bell === undefined) {
    return undefined;
  }
  return bell.ending === undefined
    ? 'notebook'
    : LAKES.find((mark) => bell.ending?.marks.includes(mark) === true);
}
const LAKES: readonly ArtLake[] = ['gate', 'belfry', 'raft'];

export function mapTile(
  hex: MapHex,
  activeThreats: ReadonlySet<string>,
  lake?: ArtLake | undefined,
): MapTile {
  const { q, r } = hex;
  if (!('fog' in hex)) {
    return { q, r, fog: 'unknown' };
  }
  if (hex.fog === 'sighted') {
    return { q, r, fog: 'sighted', terrain: hex.terrain };
  }
  const orders = hex.actions.map((action) => ORDERS[action.type]);
  return {
    q,
    r,
    fog: 'painted',
    terrain: hex.terrain,
    place: artPlace(hex),
    active: hex.site !== null && activeThreats.has(hex.site),
    post: hex.outpost?.status ?? null,
    order: FIRST.find((order) => orders.includes(order)) ?? null,
    ...(lake !== undefined && isHomeHex(hex) ? { lake } : {}),
  };
}

export type JourneyLine = Journey & { readonly label: string };

/**
 * Quem está na estrada para um lugar já explorado. A visão dá o destino da campanha; o de uma
 * expedição, só pelo nome. O que não casa com um hexágono à vista fica de fora.
 */
export function mapJourneys(view: ViewState): JourneyLine[] {
  const known = view.map.hexes.filter(
    (hex): hex is ExploredMapHex => 'site' in hex && !isHomeHex(hex),
  );
  const { campaign } = view.army;
  const lines: JourneyLine[] = [];
  const add = (hex: ExploredMapHex | undefined, line: Omit<JourneyLine, 'q' | 'r'>) => {
    if (hex !== undefined) {
      lines.push({ q: hex.q, r: hex.r, ...line });
    }
  };
  if (campaign !== null) {
    add(
      known.find((hex) => hex.site === campaign.tile),
      { kind: 'army', back: campaign.phase === 'returning', label: campaign.destination },
    );
  }
  for (const { label, returning } of view.guild.expeditions) {
    const model = view.guild.available.find((offer) => offer.label === label)?.modelId;
    add(
      known.find((hex) => hex.site !== null && (hex.site === model || hex.label === label)),
      { kind: 'heroes', back: returning === true, label },
    );
  }
  return lines;
}

export function mapArtProps(view: ViewState, activeThreats: ReadonlySet<string>): MapArtProps {
  return {
    tiles: view.map.hexes.map((hex) => mapTile(hex, activeThreats, homeLake(view))),
    journeys: mapJourneys(view).map(({ q, r, kind, back }) => ({ q, r, kind, back })),
    hall: view.settlement.townHallLevel,
    banner: mapBanner(view),
  };
}

export const mapBanner = (view: ViewState): MapArtProps['banner'] => ({
  field: view.settlement.crest?.colors.field ?? '',
  metal: view.settlement.crest?.colors.figure ?? '',
});

/** Um terreno de amostra para a legenda, como ele aparece depois de explorado. */
export const sampleTile = (terrain: PaintedTile['terrain']): PaintedTile => ({
  q: 0,
  r: 0,
  fog: 'painted',
  terrain,
  place: null,
  active: false,
  post: null,
  order: null,
});
