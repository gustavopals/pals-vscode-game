import type { ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import { armyCampaignView, expeditionTravelingView, goldenView } from '../test-helpers';
import type { ExploredMapHex, MapHex } from './hexmap';
import { mapArtProps, mapJourneys, mapTile } from './mapArt';

const explored = (change: Partial<ExploredMapHex>): ExploredMapHex => ({
  q: 1,
  r: 0,
  fog: 'explored',
  terrain: 'fields',
  terrainLabel: 'Campos',
  site: null,
  label: 'Campos',
  detail: '',
  actions: [],
  ...change,
});
const withHexes = (view: ViewState, ...hexes: MapHex[]): ViewState => ({
  ...view,
  map: { ...view.map, hexes: [explored({ q: 0 }), ...hexes] },
});

describe('da visão para a carta', () => {
  it('traduz lugar, ameaça, posto e a ordem que mais importa', () => {
    const none = new Set<string>();
    expect(mapTile(explored({ q: 0 }), none)).toMatchObject({ place: 'home' });
    expect(mapTile(explored({ site: 'raiderCamp' }), new Set(['raiderCamp']))).toMatchObject({
      place: 'camp',
      active: true,
    });
    expect(mapTile(explored({ site: 'hordeFortress' }), none)).toMatchObject({
      place: 'fortress',
      active: false,
    });
    expect(mapTile(explored({ site: 'patrol' }), none)).toMatchObject({ place: 'landmark' });
    expect(
      mapTile(
        explored({
          outpost: { id: 'outpost-1', status: 'damaged', readyInSeconds: null },
          actions: [
            { type: 'sendExpedition', modelId: 'patrol' },
            { type: 'repairOutpost', outpostId: 'outpost-1' },
          ],
        }),
        none,
      ),
    ).toMatchObject({ post: 'damaged', order: 'repair' });
  });

  it('põe na estrada só quem vai a um lugar à vista', () => {
    const patrol = explored({ site: 'patrol', label: 'Patrulha dos Arredores' });
    expect(mapJourneys(withHexes(expeditionTravelingView, patrol))).toEqual([
      { q: 1, r: 0, kind: 'heroes', back: false, label: 'Patrulha dos Arredores' },
    ]);
    // Na volta, a seta aponta para casa.
    const [team] = expeditionTravelingView.guild.expeditions;
    const guild = {
      ...expeditionTravelingView.guild,
      expeditions: [{ ...team!, returning: true as const }],
    };
    expect(mapJourneys(withHexes({ ...expeditionTravelingView, guild }, patrol))).toMatchObject([
      { kind: 'heroes', back: true },
    ]);
    // Batizado, o hexágono perde o nome do destino; o lugar continua a dizer qual é.
    const named = { ...patrol, label: 'Posto do Vento' };
    expect(mapJourneys(withHexes(expeditionTravelingView, named))).toHaveLength(1);
    // Sem o lugar na visão (névoa, sem Torre), a carta não insinua para que lado a equipe foi.
    expect(mapJourneys(withHexes(expeditionTravelingView, { q: 1, r: 0 }))).toEqual([]);
    expect(mapJourneys(withHexes(armyCampaignView, { q: 3, r: -4 }))).toEqual([]);

    const camp = explored({ q: 3, r: -4, site: 'raiderCamp' });
    const marching = withHexes(armyCampaignView, camp);
    expect(mapJourneys(marching)).toMatchObject([{ q: 3, r: -4, kind: 'army', back: false }]);
    const campaign = { ...marching.army.campaign!, phase: 'returning' as const };
    expect(mapJourneys({ ...marching, army: { ...marching.army, campaign } })).toMatchObject([
      { back: true },
    ]);
  });

  it('nada do relógio entra na carta: a visão com prazos menores dá a mesma cena', () => {
    const post = (readyInSeconds: number) =>
      explored({ outpost: { id: 'outpost-1', status: 'building', readyInSeconds } });
    expect(mapArtProps(withHexes(goldenView, post(900)), new Set())).toEqual(
      mapArtProps(withHexes(goldenView, post(30)), new Set()),
    );
  });
});
