import {
  ART_THEME_IDS,
  BUILDING_IDS,
  buildings,
  councilCardThemes,
  expeditionModelThemes,
  heroLookParts,
} from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { heroLookView } from './heroLook';
import { cloneState } from './state';
import {
  addHero,
  dealt,
  expeditionCrossroadsScenario,
  gameWith,
  newGame,
  quietCouncil,
  tavernOpenScenario,
} from './test-helpers';
import type { GameState, ViewState } from './types';
import { deriveViewState } from './view';

const view = (state: GameState): ViewState => deriveViewState(state, state.lastProcessedAt);

/** A visão sem a semente, que o servidor tira na Temporada: o resto tem de ficar igual. */
const withoutSeed = (shown: ViewState) => {
  const copy: Partial<ViewState> = { ...shown };
  delete copy.seed;
  return copy;
};

describe('contrato da arte: edifícios', () => {
  it('lista o nível de todo edifício, também o no teto e o em obra, que saem de `available`', () => {
    const state = gameWith((draft) => {
      draft.settlement.buildings.farm = buildings.farm.maxLevel;
      draft.settlement.buildings.quarry = 1;
      draft.settlement.constructionQueues[0] = {
        building: 'quarry',
        targetLevel: 2,
        startedAtMs: 0,
        finishesAtMs: 1_000,
      };
    });
    const { constructions } = view(state);
    // A Academia só aparece no ano em que abre (ADR 0029).
    expect(constructions.buildings?.map((entry) => entry.id)).toEqual(
      BUILDING_IDS.filter((id) => id !== 'academy'),
    );
    const byId = Object.fromEntries(
      (constructions.buildings ?? []).map((entry) => [entry.id, entry]),
    );
    expect(byId.farm).toMatchObject({ level: buildings.farm.maxLevel, underConstruction: false });
    expect(byId.quarry).toMatchObject({ level: 1, underConstruction: true, targetLevel: 2 });
    expect(byId.chapel).toMatchObject({ level: 0, underConstruction: false, targetLevel: null });
    // O que some de `available` continua na lista nova.
    const available = constructions.available.map((entry) => entry.building);
    expect(available).not.toContain('farm');
    expect(available).not.toContain('quarry');
  });
});

describe('contrato da arte: heróis', () => {
  it('classe e traços saem por id, na mesma ordem dos textos', () => {
    const state = gameWith((draft) => {
      addHero(draft, { classId: 'archer', traits: ['brave', 'tracker'] });
    });
    const [hero] = view(state).guild.heroes;
    expect(hero?.classId).toBe('archer');
    expect(hero?.traitIds).toEqual(['brave', 'tracker']);
    expect(hero?.traits).toHaveLength(2);
    for (const offer of view(tavernOpenScenario()).tavern.offers) {
      expect(offer.classId).toBeDefined();
      expect(offer.traitIds).toHaveLength(offer.traits.length);
    }
  });

  it('a aparência é fixa por feudo e id, e não depende da semente, do nome nem do gênero', () => {
    const a = gameWith((draft) => {
      addHero(draft, { name: 'Edda', gender: 'f' });
    }, 'semente-um');
    const b = gameWith((draft) => {
      addHero(draft, { name: 'Edvaldo', gender: 'm', classId: 'mage', traits: ['greedy'] });
    }, 'semente-dois');
    const lookA = view(a).guild.heroes[0]!.look;
    const lookB = view(b).guild.heroes[0]!.look;
    expect(lookA).toBeDefined();
    expect(lookA).toEqual(lookB);
    expect(view(a).guild.heroes[0]!.look).toEqual(lookA);
    expect(lookA?.hash).toMatch(/^[0-9a-f]{8}$/);
    for (const part of Object.keys(heroLookParts) as Array<keyof typeof heroLookParts>) {
      expect(Object.keys(heroLookParts[part])).toContain(lookA?.[part]);
    }
    expect(lookA?.description).not.toMatch(/[{}]/);
  });

  it('muda com o feudo e com o herói, e usa todas as peças', () => {
    const state = newGame();
    const seen = new Map<string, Set<string>>();
    const hashes = new Set<string>();
    for (let index = 1; index <= 400; index += 1) {
      const look = heroLookView(state, `hero-${index}`);
      hashes.add(look.hash);
      for (const part of Object.keys(heroLookParts)) {
        const set = seen.get(part) ?? new Set<string>();
        set.add(look[part as keyof typeof look]);
        seen.set(part, set);
      }
    }
    for (const [part, options] of Object.entries(heroLookParts)) {
      expect(seen.get(part)?.size, part).toBe(Object.keys(options).length);
    }
    expect(hashes.size).toBeGreaterThan(300);
    const other = cloneState(state);
    other.settings.realOriginMs += 1;
    expect(heroLookView(other, 'hero-1')).not.toEqual(heroLookView(state, 'hero-1'));
  });

  it('o rosto não carrega a semente: o texto da aparência e o hash vêm só das peças', () => {
    const state = newGame('uma-semente-bem-longa-e-secreta');
    const text = JSON.stringify(heroLookView(state, 'hero-1'));
    expect(text).not.toContain('semente');
    expect(heroLookView(newGame('outra'), 'hero-1')).toEqual(heroLookView(state, 'hero-1'));
  });

  it('não mexe no estado nem sorteia', () => {
    const state = gameWith((draft) => {
      addHero(draft);
    });
    const before = JSON.stringify(state);
    view(state);
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe('contrato da arte: tema da carta e da encruzilhada', () => {
  it('a carta à mesa e a decisão pendente trazem o tema do conteúdo', () => {
    const base = gameWith(quietCouncil);
    for (const cardId of ['commonGranaryPlanks', 'kingsTax', 'whitePaws']) {
      const { state, instanceId } = dealt(base, cardId);
      const shown = view(state);
      const card = shown.council.pending.find((entry) => entry.instanceId === instanceId);
      expect(card?.theme).toBe(councilCardThemes[cardId]);
      expect(ART_THEME_IDS).toContain(card?.theme);
      expect(shown.pendingDecisions.find((entry) => entry.id === instanceId)).toMatchObject({
        kind: 'card',
        theme: councilCardThemes[cardId],
      });
    }
  });

  it('a encruzilhada traz o tema do destino, também na decisão pendente', () => {
    const shown = view(expeditionCrossroadsScenario());
    const expedition = shown.guild.expeditions.find((entry) => entry.crossroads !== null)!;
    expect(expedition.crossroads?.theme).toBe(expeditionModelThemes.oldForest);
    expect(shown.pendingDecisions.find((entry) => entry.kind === 'crossroads')).toMatchObject({
      theme: expeditionModelThemes.oldForest,
    });
  });
});

describe('contrato da arte: névoa', () => {
  const hiddenEdits: Array<[string, (draft: GameState) => void]> = [
    ['o gerador', (draft) => (draft.rng = { ...draft.rng, council: [1, 2, 3, 4] })],
    ['a Ameaça sem Torre', (draft) => (draft.map.threat = draft.map.threat === 77 ? 12 : 77)],
    ['as marcas do Conselho', (draft) => (draft.council.flags = { 'zz.oculta': true })],
  ];

  it.each(hiddenEdits)('mudar só %s não muda a visão', (_name, edit) => {
    const { state } = dealt(
      gameWith((draft) => {
        quietCouncil(draft);
        addHero(draft, { name: 'Edda', gender: 'f' });
      }),
      'tavernBard',
    );
    const changed = cloneState(state);
    edit(changed);
    expect(JSON.stringify(changed)).not.toBe(JSON.stringify(state));
    expect(withoutSeed(view(changed))).toEqual(withoutSeed(view(state)));
  });

  it('a semente muda o mapa, mas não os campos da arte (rosto, edifícios, tema)', () => {
    const make = (seed: string) =>
      dealt(
        gameWith((draft) => {
          quietCouncil(draft);
          addHero(draft);
        }, seed),
        'tavernBard',
      ).state;
    const art = (state: GameState) => {
      const shown = view(state);
      return {
        looks: shown.guild.heroes.map((hero) => hero.look),
        buildings: shown.constructions.buildings,
        themes: shown.council.pending.map((card) => card.theme),
      };
    };
    expect(art(make('semente-a'))).toEqual(art(make('semente-b')));
  });
});
