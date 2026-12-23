import { academyRules, academyTexts, balance, type LessonId, LESSON_IDS } from '@lotg/content';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { DAY_MS, seasonAt } from './clock';
import { upgradeCost, upgradeQuote } from './construction';
import { productionFactors, productionRate } from './economy';
import { buildDefender } from './raidArmy';
import { recruitmentDurationMs } from './population';
import { currentShape } from './migrations';
import { readySiege } from './siege.test-helpers';
import { postMax } from './formations';
import { cloneState } from './state';
import { storageCapacity } from './storage';
import {
  accept,
  addHero,
  AUTUMN,
  command,
  gameAt,
  guildHall,
  HOUR,
  quietCouncil,
  quietHorde,
  quietSiege,
  refuse,
  roomy,
  send,
  SUMMER,
  WINTER,
  YEAR,
} from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { turnVowsYear } from './vows';
import { formationSignature, previewInputFor } from './warCouncilOrders';

const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const typed = (events: readonly GameEvent[], ...types: string[]) =>
  events.filter((event) => types.includes(event.type));
const season = (id: string) => balance.calendar.seasons.find((one) => one.id === id)!;
const rate = (state: GameState) => productionRate(state, 'farm');

function school(atMs = YEAR, edit: (state: GameState) => void = () => {}): GameState {
  return gameAt(atMs, (state) => {
    roomy(state);
    Object.assign(state.settlement.buildings, { academy: 1, townHall: 6, farm: 5, housing: 6 });
    Object.assign(state.settlement.resources, {
      gold: 50_000_000,
      wood: 4_000_000,
      stone: 4_000_000,
      food: 4_000_000,
    });
    state.vows.closesAtMs = Math.min(state.vows.closesAtMs, atMs);
    edit(state);
  });
}

function held(state: GameState, id: LessonId, sinceMs = state.lastProcessedAt): GameState {
  const copy = cloneState(state);
  copy.settlement.buildings.academy = 1;
  copy.academy.learned.push({ id, year: copy.clock.year, sinceMs, untilMs: null });
  return copy;
}

/** Avançar de uma vez é igual a avançar aos pedaços, no estado e na Crônica. */
function sameInPieces(start: GameState, end: number, numRuns = 20): GameEvent[] {
  const direct = advanceTo(start, end);
  expect(currentShape(direct.state, '')).toBeNull();
  const from = start.lastProcessedAt;
  fc.assert(
    fc.property(
      fc.uniqueArray(fc.integer({ min: 1, max: end - from - 1 }), { maxLength: 6 }),
      (cuts) => {
        let state = start;
        const events: GameEvent[] = [];
        for (const cut of [...cuts.sort((a, b) => a - b), end - from]) {
          const step = advanceTo(state, from + cut);
          state = step.state;
          events.push(...step.events);
        }
        expect(state).toStrictEqual(direct.state);
        expect(events).toStrictEqual(direct.events);
      },
    ),
    { numRuns },
  );
  return direct.events;
}

describe('Centeio de inverno', () => {
  const farm = (atMs: number) =>
    school(atMs, (state) => {
      state.settlement.workers.farm = 6;
      state.settlement.workers.lumberMill = 6;
    });

  it('o inverno rende o que o verão rende, e a primavera paga um quarto', () => {
    const summer = rate(farm(YEAR + SUMMER));
    expect(rate(held(farm(YEAR + WINTER), 'winterRye', YEAR))).toBe(summer);
    expect(rate(farm(YEAR + WINTER))).toBeLessThan(summer / 2);
    const [plain, rye] = [farm(YEAR), held(farm(YEAR), 'winterRye', YEAR)];
    expect(rate(rye)).toBe(Math.floor((rate(plain) * 3) / 4));
    for (const at of [SUMMER, AUTUMN]) {
      expect(rate(held(farm(YEAR + at), 'winterRye', YEAR))).toBe(rate(farm(YEAR + at)));
    }
    // A conta escrita na tela traz o nome do costume.
    expect(JSON.stringify(see(rye))).toMatch(
      /0,75 \(Centeio de inverno\)|Centeio de inverno[^"]*0,75/i,
    );
  });

  it('aprendido no meio do ano, só vale do ano seguinte em diante, para os dois lados', () => {
    const late = held(farm(YEAR + WINTER), 'winterRye', YEAR + SUMMER);
    expect(rate(late)).toBe(rate(farm(YEAR + WINTER)));
    const window = see(late).academy!.windows.find((one) => one.season === 'spring')!;
    expect(window.custom!.notice).toBe(academyTexts.nextSpring);
    const next = advanceTo(late, 2 * YEAR).state;
    expect(productionFactors(next, 'farm').some(({ id }) => id === 'custom')).toBe(true);
    expect(
      see(next).academy!.windows.find((one) => one.season === 'spring')!.custom!.notice,
    ).toBeNull();
  });

  it('é exata em pedaços e conta a primeira ceifa uma vez', () => {
    const start = held(farm(2 * YEAR - 14 * DAY_MS), 'winterRye', YEAR);
    quietCouncil(start);
    quietHorde(start);
    quietSiege(start);
    const events = sameInPieces(start, 2 * YEAR + 3 * DAY_MS);
    expect(typed(events, 'customShown').map(({ data }) => data.lessonId)).toEqual(['winterRye']);
  });
});

describe('Famílias inteiras', () => {
  const yard = (atMs = YEAR) => held(school(atMs), 'families', YEAR);
  const call = (state: GameState, quantity: number) =>
    accept(state, command('recruitVillagers', { quantity })).state;

  it('a cada quatro que chegam na primavera vem mais um, e só a primeira linha é a história', () => {
    const start = yard();
    const before = start.settlement.population.villagers;
    let state = start;
    const events: GameEvent[] = [];
    for (let round = 0; round < 2; round += 1) {
      const step = advanceTo(call(state, 4), state.lastProcessedAt + DAY_MS);
      state = step.state;
      events.push(...step.events);
    }
    expect(state.settlement.population.villagers).toBe(before + 10);
    expect(state.stats.villagersRecruited).toBe(8);
    expect(typed(events, 'customShown', 'familyArrived').map(({ type }) => type)).toEqual([
      'customShown',
      'familyArrived',
    ]);
    expect(state.academy.families).toBe(0);
  });

  it('sem casa a conta fica cheia e espera a chegada seguinte; trocar o costume a apaga', () => {
    const packed = yard();
    const room = see(packed).population.capacity - packed.settlement.population.villagers;
    packed.settlement.population.villagers += room - 4;
    const full = advanceTo(call(packed, 4), YEAR + DAY_MS).state;
    expect(full.academy.families).toBe(4);
    expect(full.settlement.population.villagers).toBe(packed.settlement.population.villagers + 4);
    full.settlement.buildings.housing += 1;
    const next = advanceTo(call(full, 1), YEAR + 2 * DAY_MS).state;
    expect(next.settlement.population.villagers).toBe(full.settlement.population.villagers + 2);
    expect(next.academy.families).toBe(0);
    const swapped = accept(full, command('startLesson', { lessonId: 'rammedEarth' })).state;
    expect(advanceTo(swapped, YEAR + 14 * DAY_MS).state.academy.families).toBe(0);
  });

  it('fora da primavera o recruta demora metade a mais, e ninguém vem de graça', () => {
    const plain = school(YEAR + SUMMER);
    const slow = yard(YEAR + SUMMER);
    const at = seasonAt(slow.lastProcessedAt);
    expect(recruitmentDurationMs(slow, at)).toBe((recruitmentDurationMs(plain, at) * 3) / 2);
    expect(see(slow).recruitment.durationNote).toContain('Famílias inteiras');
    const done = advanceTo(call(slow, 4), slow.lastProcessedAt + 4 * HOUR).state;
    expect(done.settlement.population.villagers).toBe(slow.settlement.population.villagers + 4);
    expect(done.academy.families).toBe(0);
    expect(recruitmentDurationMs(yard(), season('spring'))).toBe(
      recruitmentDurationMs(school(), season('spring')),
    );
  });

  it('é exata em pedaços', () => {
    sameInPieces(call(yard(), 4), YEAR + 2 * DAY_MS);
  });
});

describe('Taipa', () => {
  const quote = (state: GameState) => upgradeQuote(state, 'farm');

  it('na primavera a obra custa menos madeira e pedra e demora um quarto a mais', () => {
    const plain = quote(school());
    const rammed = quote(held(school(), 'rammedEarth', YEAR));
    expect(rammed.cost.wood).toBe(Math.floor((plain.cost.wood! * 4) / 5));
    expect(rammed.cost.gold).toBe(plain.cost.gold);
    expect(rammed.durationMs).toBe(Math.floor((plain.durationMs * 5) / 4));
    expect(quote(held(school(YEAR + SUMMER), 'rammedEarth', YEAR))).toEqual(
      quote(school(YEAR + SUMMER)),
    );
    const view = see(held(school(), 'rammedEarth', YEAR));
    const work = view.constructions.available.find((one) => one.building === 'farm')!;
    expect(work.durationNote).toBe('Taipa: o prazo de uma obra iniciada agora é × 1,25.');
  });

  it('a obra que já está no teto do prazo também paga a demora', () => {
    const tall = school(YEAR, (state) => {
      state.settlement.buildings.farm = 19;
    });
    const { maxDurationMs } = balance.construction;
    expect(quote(tall).durationMs).toBe(maxDurationMs);
    expect(quote(held(tall, 'rammedEarth', YEAR)).durationMs).toBe((maxDurationMs * 5) / 4);
  });

  it('não soma com a Reconstrução, nem desconta nem atrasa nela', () => {
    const ruined = school(YEAR, (state) => {
      state.settlement.reconstructionUntilMs = YEAR + 10 * DAY_MS;
    });
    const both = held(ruined, 'rammedEarth', YEAR);
    expect(quote(both)).toEqual(quote(ruined));
    expect(see(both).academy!.windows[0]!.custom!.notice).toBe(academyTexts.reconstruction);
  });

  it('a planejada automática começa com o preço da taipa, no mesmo instante em pedaços', () => {
    const start = held(
      school(YEAR, (state) => {
        const cost = upgradeCost('farm', 5);
        Object.assign(state.settlement.resources, {
          wood: Math.floor(cost.wood! * 0.8) * 1_000 - 5_000,
          stone: 4_000_000,
        });
        state.settlement.workers.lumberMill = 3;
        state.settlement.planned = [{ building: 'farm', targetLevel: 6, autoStart: true }];
      }),
      'rammedEarth',
      YEAR,
    );
    const events = sameInPieces(start, YEAR + 3 * DAY_MS);
    const [begun] = typed(events, 'constructionAutoStarted');
    expect(begun!.data.spent_wood).toBe(Math.floor((upgradeCost('farm', 5).wood! * 4) / 5));
    expect(typed(events, 'customShown')).toMatchObject([{ data: { lessonId: 'rammedEarth' } }]);
  });
});

describe('Batedores', () => {
  const trip = (atMs: number, custom: boolean, edit: (state: GameState) => void = () => {}) => {
    const hall = guildHall(atMs, (draft) => {
      addHero(draft, { name: 'Edda', level: 5 });
      turnVowsYear(draft, atMs);
      quietSiege(draft);
      edit(draft);
    });
    const start = custom ? held(hall, 'scouts', YEAR) : hall;
    const { state, expedition } = send(start, 'patrol', ['hero-1']);
    return { start: state, back: advanceTo(state, atMs + 2 * DAY_MS), id: expedition.id };
  };
  const explored = (state: GameState) =>
    Object.values(state.map.hexes).filter(({ fog }) => fog === 'explored').length;
  const loot = (state: GameState) => state.guild.reports.at(-1)!.loot.resources;

  it('no verão a volta explora mais um hexágono e traz um quarto a menos', () => {
    const [plain, scouted] = [trip(YEAR + SUMMER, false), trip(YEAR + SUMMER, true)];
    expect(plain.back.state.guild.expeditions).toEqual([]);
    expect(explored(scouted.back.state)).toBe(explored(plain.back.state) + 1);
    const [a, b] = [loot(plain.back.state), loot(scouted.back.state)];
    expect(Object.values(a).some((amount) => amount > 0)).toBe(true);
    for (const [resource, amount] of Object.entries(a)) {
      expect(b[resource as keyof typeof b]).toBe(Math.floor((amount * 3) / 4));
    }
    // Nenhum sorteio a mais, e a Crônica só diz quantos: o que há neles fica por ver no mapa.
    expect(scouted.back.state.rng).toEqual(plain.back.state.rng);
    const [revealed] = typed(scouted.back.events, 'mapRevealed');
    expect(Object.keys(revealed!.data).sort()).toEqual([
      'count',
      'expeditionId',
      'modelId',
      'source',
    ]);
    expect(typed(scouted.back.events, 'customShown')).toHaveLength(1);
  });

  it('fora do verão, ou com o mapa todo explorado, a volta é a de sempre', () => {
    const autumn = YEAR + AUTUMN;
    expect(loot(trip(autumn, true).back.state)).toEqual(loot(trip(autumn, false).back.state));
    const done = (state: GameState) => {
      for (const hex of Object.values(state.map.hexes)) hex.fog = 'explored';
      state.stats.sanctuaryClaimed = 1;
    };
    const [plain, scouted] = [trip(YEAR + SUMMER, false, done), trip(YEAR + SUMMER, true, done)];
    expect(loot(scouted.back.state)).toEqual(loot(plain.back.state));
    expect(see(scouted.back.state).academy!.windows[1]!.custom!.notice).toBe(academyTexts.mapDone);
  });

  it('a visão não muda com o que está oculto no mapa', () => {
    const { start } = trip(YEAR + SUMMER, true);
    const other = cloneState(start);
    const hidden = Object.values(other.map.hexes).filter(({ fog }) => fog === 'unknown');
    expect(hidden.length).toBeGreaterThan(1);
    const terrains = hidden.map(({ terrain }) => terrain).reverse();
    hidden.forEach((hex, index) => (hex.terrain = terrains[index]!));
    expect(see(other)).toEqual(see(start));
  });

  it('é exata em pedaços', () => {
    const { start } = trip(YEAR + SUMMER, true);
    sameInPieces(start, start.lastProcessedAt + 2 * DAY_MS, 12);
  });
});

describe('Companhia de passagem', () => {
  const { soldiers, cost } = academyRules.company;
  const hire = command('hireCompany', {});
  const camp = (timeScale = 1) => held(readySiege('lord', timeScale, 2), 'company', YEAR);
  const hired = (edit: (state: GameState) => void = () => {}) => {
    const state = camp();
    state.academy.company = { hired: soldiers, left: soldiers };
    edit(state);
    return state;
  };
  const report = (state: GameState) => state.army.reports.at(-1)!;
  const fight = (state: GameState) => advanceTo(state, state.siege!.atMs);

  it('cobra adiantado, uma vez por ano, e não mexe em tropa, comida, soldo, casa nem Renome', () => {
    const yard = held(school(YEAR + SUMMER), 'company', YEAR);
    const { state, events } = accept(yard, hire);
    const spent = (id: 'gold' | 'food') =>
      yard.settlement.resources[id] - state.settlement.resources[id];
    expect([spent('gold'), spent('food')]).toEqual([cost.gold * 1_000, cost.food * 1_000]);
    expect(typed(events, 'companyHired')[0]!.data).toMatchObject({
      soldiers,
      spent_gold: cost.gold,
      spent_food: cost.food,
    });
    expect(state.army).toEqual(yard.army);
    expect(state.settlement.population).toEqual(yard.settlement.population);
    const [a, b] = [see(yard), see(state)];
    expect(b.resources.map(({ perHour }) => perHour)).toEqual(
      a.resources.map(({ perHour }) => perHour),
    );
    expect(refuse(state, hire).code).toBe('COMPANY_HIRED');
    expect(b.academy!.company).toMatchObject({
      hired: true,
      soldiers,
      blockedCode: 'COMPANY_HIRED',
    });
  });

  it('a recusa diz por quê, na ordem e na visão, e não muda nada', () => {
    const cases: Array<[GameState, string]> = [
      [school(YEAR + SUMMER), 'COMPANY_CUSTOM'],
      [held(school(YEAR), 'company', YEAR), 'COMPANY_SEASON'],
      [fight(hired((state) => (state.academy.company = null))).state, 'COMPANY_SIEGE'],
      [
        held(
          school(YEAR + SUMMER, (state) => (state.settlement.resources.gold = 2_999_999)),
          'company',
          YEAR,
        ),
        'INSUFFICIENT_RESOURCES',
      ],
    ];
    for (const [state, code] of cases) {
      const refusal = refuse(state, hire);
      expect(refusal.code).toBe(code);
      const shown = see(state).academy!.company;
      if (code === 'COMPANY_CUSTOM') expect(shown).toBeUndefined();
      else expect(shown).toMatchObject({ blockedCode: code, blockedReason: refusal.message });
    }
  });

  it('só completa os Espadachins até o limite do posto, e o posto vazio fica para a milícia', () => {
    const state = hired();
    const formation = state.army.formations[0]!;
    formation.posts.center.front = { unit: 'swordsman', count: 14 };
    formation.posts.left.front = null;
    const army = { ...state.army.units, swordsman: 14 };
    const defender = (count: number, militia = 0) =>
      buildDefender(formation, army, () => null, militia, { count, postMax: 20 });
    expect(defender(30).posts.center.front).toEqual({ unit: 'swordsman', count: 20 });
    expect(defender(30).company).toEqual({ left: 0, center: 6, right: 0 });
    expect(defender(30).posts.left.front).toBeNull();
    expect(defender(30, 9).posts.left.front).toEqual({ unit: 'militia', count: 9 });
    expect(defender(30, 9).posts.right.front).toEqual({ unit: 'shieldbearer', count: 20 });
    // Sem um Espadachim seu de pé, o posto está vazio e ninguém entra.
    const none = buildDefender(formation, { ...army, swordsman: 0 }, () => null, 0, {
      count: 30,
      postMax: 20,
    });
    expect(none.posts.center.front).toBeNull();
    expect(none.company).toEqual({ left: 0, center: 0, right: 0 });
  });

  it('as baixas saem do contrato e não do exército', () => {
    const alone = hired((state) => {
      state.army.units = { spearman: 0, swordsman: 1, knight: 0, shieldbearer: 0, archer: 0 };
      state.army.formations[0]!.posts.center.front = { unit: 'swordsman', count: 1 };
      Object.assign(state.settlement.buildings, { palisade: 0, watchtower: 0 });
      state.settlement.wall.hp = { left: 0, center: 0, right: 0 };
    });
    const room = postMax(alone) - 1;
    const { state, events } = fight(alone);
    const { company } = report(state);
    expect(company!.fielded).toBe(Math.min(soldiers, room));
    expect(company!.lost).toBeGreaterThan(0);
    expect(state.academy.company).toEqual({ hired: soldiers, left: soldiers - company!.lost });
    expect(state.siege!.deaths).toBe(1 - state.army.units.swordsman);
    expect(typed(events, 'customShown')).toMatchObject([{ data: { lessonId: 'company' } }]);
    expect(see(state).army.reports!.at(-1)!.companyText).toBe(
      `A Companhia de passagem lutou com ${company!.fielded} Espadachins e perdeu ${company!.lost}.`,
    );
    expect(currentShape(state, '')).toBeNull();
  });

  it('no posto dividido, cai primeiro quem foi contratado', () => {
    const shared = hired((state) => {
      state.army.units.swordsman = 10;
      state.army.formations[0]!.posts.center.front = { unit: 'swordsman', count: 10 };
      state.academy.company!.left = 4;
    });
    const { state } = fight(shared);
    const post = report(state).casualties.find(
      (one) => one.owner === 'player' && one.wing === 'center' && one.line === 'front',
    )!;
    expect(post.start).toBe(14);
    const paid = Math.min(4, post.lost);
    expect(report(state).company).toEqual({ fielded: 4, lost: paid });
    expect(state.army.units.swordsman).toBe(10 - (post.lost - paid));
  });

  it('sem lugar na formação, avisa antes de cobrar e fica olhando', () => {
    const full = hired();
    expect(see(full).academy!.company!.notice).toBe(academyTexts.company.noRoom);
    const { state } = fight(full);
    expect(report(state).company).toBeUndefined();
    expect(state.academy.company!.left).toBe(soldiers);
  });

  it('o aviso de lugar não olha o Cerco do ano passado, para mais nem para menos', () => {
    // A Queda na primeira onda deixa o Cerco velho em `siege`, com o plano da segunda.
    const nextYear = (planned: 'open' | 'full') => {
      const state = held(school(2 * YEAR + SUMMER), 'company', YEAR);
      const ready = readySiege('lord', 1, 2);
      state.army = cloneState(ready).army;
      const [open] = state.army.formations;
      state.army.units.archer -= 5;
      state.army.units.swordsman += 5;
      const full = cloneState(state).army.formations[0]!;
      open!.posts.center.front = { unit: 'swordsman', count: 5 };
      full.id = 'formation-full';
      state.army.formations.push(full);
      state.army.activeFormationId = planned === 'open' ? full.id : open!.id;
      state.siege = {
        ...ready.siege!,
        current: 1,
        nextWaveAtMs: null,
        plan: { ...ready.siege!.plan, 2: planned === 'open' ? open!.id : full.id },
        result: { outcome: 'fall' } as unknown as NonNullable<GameState['siege']>['result'],
      };
      return see(state).academy!.company!.notice;
    };
    // O plano velho tem 15 lugares, e a Defesa ativa, nenhum; depois, o contrário.
    expect(nextYear('open')).toBe(academyTexts.company.noRoom);
    expect(nextYear('full')).toBe(
      'Com a formação de agora, só cabem 15 de 20 na Frente. Os outros ficam olhando.',
    );
  });

  it('a prévia do Cerco conta com ela, a de incursão não, e a antiga envelhece', () => {
    const state = hired((draft) => {
      draft.army.units.swordsman = 5;
      draft.army.formations[0]!.posts.center.front = { unit: 'swordsman', count: 5 };
    });
    const formation = state.army.formations[0]!;
    const fronts = (wave?: 1) => previewInputFor(state, formation, wave).player.posts.center.front;
    expect(fronts(1)).toEqual({
      unit: 'swordsman',
      count: Math.min(postMax(state), 5 + soldiers),
    });
    expect(fronts()).toEqual({ unit: 'swordsman', count: 5 });
    const without = cloneState(state);
    without.academy.company = null;
    expect(formationSignature(state, formation, 1)).not.toBe(
      formationSignature(without, formation, 1),
    );
    expect(formationSignature(state, formation)).toBe(formationSignature(without, formation));
  });

  it('parte na virada do ano, antes do fecho, mesmo com o costume já trocado', () => {
    const start = hired((state) => {
      state.army.formations[0]!.posts.left.front = null;
      state.academy.learned[0]!.untilMs = YEAR + 1;
    });
    expect(see(start).academy!.company).toMatchObject({ hired: true });
    const { state, events } = advanceTo(start, 2 * YEAR);
    expect(typed(events, 'companyLeft', 'yearEnded').map(({ type }) => type)).toEqual([
      'companyLeft',
      'yearEnded',
    ]);
    expect(state.academy.company).toBeNull();
    expect(state.army.units.swordsman).toBe(0);
    expect(see(state).academy!.company).toBeUndefined();
  });

  it('é exata em pedaços, com o Cerco e a virada no caminho', () => {
    const start = hired((state) => {
      state.army.formations[0]!.posts.left.front = null;
    });
    sameInPieces(start, 2 * YEAR + DAY_MS, 8);
  });
});

describe('Salga', () => {
  const shed = (atMs: number) =>
    school(atMs, (state) => {
      state.settlement.workers.goldMine = 4;
      state.settlement.buildings.goldMine = 4;
    });

  it('guarda metade a mais de comida o ano inteiro, e só de comida', () => {
    const [plain, salted] = [shed(YEAR), held(shed(YEAR), 'salting')];
    expect(storageCapacity(salted, 'food')).toBe((storageCapacity(plain, 'food')! * 3) / 2);
    expect(storageCapacity(salted, 'wood')).toBe(storageCapacity(plain, 'wood'));
  });

  it('não soma com a Pedra de Sal, e avisa', () => {
    const stone = shed(YEAR);
    stone.settlement.buildings.chapel = 1;
    stone.settlement.relics = [{ defId: 'saltStone', placed: true, effectiveFromMs: 0 }];
    const both = held(stone, 'salting');
    expect(storageCapacity(stone, 'food')).toBe((storageCapacity(shed(YEAR), 'food')! * 6) / 5);
    expect(storageCapacity(both, 'food')).toBe((storageCapacity(shed(YEAR), 'food')! * 3) / 2);
    expect(see(both).resources[0]!.capBreakdown).toContain('× 1,5 (Salga)');
    // As duas juntas nunca guardam menos do que a relíquia sozinha.
    expect(storageCapacity(both, 'food')!).toBeGreaterThan(storageCapacity(stone, 'food')!);
    expect(see(both).academy!.windows[1]!.custom!.notice).toBe(academyTexts.saltStone);
  });

  it('no verão a Mina de Ouro rende três quartos, e a história sai uma vez', () => {
    const gold = (state: GameState) => productionRate(state, 'goldMine');
    const summer = shed(YEAR + SUMMER);
    expect(gold(held(summer, 'salting'))).toBe(Math.floor((gold(summer) * 3) / 4));
    expect(gold(held(shed(YEAR), 'salting'))).toBe(gold(shed(YEAR)));
    const start = held(shed(YEAR + SUMMER - DAY_MS), 'salting');
    const events = sameInPieces(start, YEAR + SUMMER + 3 * DAY_MS);
    expect(typed(events, 'customShown').map(({ data }) => data.lessonId)).toEqual(['salting']);
  });
});

describe('as quatro janelas juntas', () => {
  const four: LessonId[] = ['winterRye', 'company', 'ditches', 'commonPot'];

  it('quatro costumes valem ao mesmo tempo, com Voto, Bênção e Queda, e a conta segue exata', () => {
    let start = readySiege('ironKing', 3, 2);
    for (const [index, id] of four.entries()) start = held(start, id, YEAR + index);
    start.academy.company = { hired: 20, left: 20 };
    start.army.units = { spearman: 0, swordsman: 0, knight: 0, shieldbearer: 5, archer: 0 };
    Object.assign(start.settlement.buildings, { palisade: 0, watchtower: 0 });
    start.settlement.wall.hp = { left: 0, center: 0, right: 0 };
    start.settlement.workers.farm = 8;
    start.offering = { year: 2, blessingId: 'seed', previousId: null, activeFromMs: YEAR };
    start.vows.taken = ['scarceFood'];
    start.vows.year = 2;
    const events = sameInPieces(start, 2 * YEAR + 2 * DAY_MS, 6);
    expect(typed(events, 'siegeFell')).toHaveLength(1);
    expect(typed(events, 'companyLeft')).toHaveLength(1);
    expect(typed(events, 'reconstructionStarted')).toHaveLength(1);
  });

  it('As Quatro Janelas aparece na lista de Feitos, e sai com um ano inteiro dos quatro', () => {
    let state = school(YEAR);
    for (const [index, id] of four.entries()) state = held(state, id, YEAR - 4 + index);
    state.rules.academy = 1;
    const feat = (one: GameState) => see(one).feats!.catalog.find(({ id }) => id === 'fourWindows');
    expect(feat(state)).toMatchObject({ earned: false });
    const start = cloneState(state);
    quietSiege(start);
    const { state: after } = advanceTo(start, 2 * YEAR);
    expect(feat(after)).toMatchObject({ earned: true });
  });

  it('toda lição do conteúdo pode ser pedida, e no Ano 1 nenhuma existe', () => {
    for (const lessonId of LESSON_IDS) {
      const order = command('startLesson', { lessonId });
      expect(accept(school(), order).state.academy.active!.id).toBe(lessonId);
      expect(refuse(gameAt(SUMMER), order).code).toBe('ACADEMY_YEAR');
    }
    expect(refuse(gameAt(SUMMER), command('hireCompany', {})).code).toBe('COMPANY_CUSTOM');
  });
});

describe('a lição em curso nas previsões', () => {
  /** Uma lição que termina daqui a uma hora, sem dever nada ao calendário. */
  const learning = (state: GameState, id: LessonId, inHours = 1) => {
    const copy = cloneState(state);
    const { lastProcessedAt: now } = copy;
    copy.academy.active = {
      id,
      year: copy.clock.year,
      startedAtMs: now + inHours * HOUR - 12 * DAY_MS,
      endsAtMs: now + inHours * HOUR,
      paid: 500,
    };
    return copy;
  };
  const crowd = (atMs: number, food: number) =>
    school(atMs, (state) => {
      Object.assign(state.settlement.buildings, { housing: 20, farm: 10 });
      state.settlement.population.villagers = 170;
      state.settlement.workers.farm = 12;
      state.settlement.resources.food = food;
      state.settlement.resources.wood = 40_000_000;
    });
  /** O que a tela promete e o que o motor cumpre: a fome abre no mesmo segundo, ou não abre. */
  const agrees = (state: GameState, horizonMs: number) => {
    const before = JSON.stringify(state);
    const { depletesInSeconds } = see(state).resources.find(({ id }) => id === 'food')!;
    expect(JSON.stringify(state)).toBe(before);
    const famine = typed(
      advanceTo(state, state.lastProcessedAt + horizonMs).events,
      'famineStarted',
    )[0];
    const real = famine === undefined ? null : (famine.atMs - state.lastProcessedAt) / 1_000;
    if (real === null) expect(depletesInSeconds).toBeNull();
    else expect(Math.abs((depletesInSeconds ?? Infinity) - real)).toBeLessThanOrEqual(1);
    return real;
  };

  it('sair do Centeio no inverno: a fome que vem está na tela', () => {
    const rye = held(crowd(YEAR + WINTER + HOUR, 100_000), 'winterRye', YEAR);
    expect(agrees(rye, 5 * HOUR)).toBeNull();
    expect(agrees(learning(rye, 'families'), 12 * HOUR)).toBeGreaterThan(3_600);
  });

  it('a Salga que termina abre espaço, e a que sai o fecha', () => {
    const full = (state: GameState) => {
      const row = see(state).resources.find(({ id }) => id === 'food')!;
      return row.fullInSeconds;
    };
    const plain = school(YEAR + SUMMER, (state) => {
      state.settlement.workers.farm = 20;
      state.settlement.resources.food = storageCapacity(state, 'food')! - 100_000;
    });
    const soon = full(plain)!;
    // Sem a lição o depósito enche antes de uma hora ou depois; com ela a caminho, demora mais.
    const later = learning(plain, 'salting', soon / 3_600 / 2);
    expect(full(later) ?? Infinity).toBeGreaterThan(soon);
    const salted = held(plain, 'salting', YEAR);
    const leaving = learning(salted, 'scouts', 0.01);
    expect(full(leaving)!).toBeLessThan(full(salted)!);
  });

  it('a previsão da próxima estação conta com a lição que termina antes ou depois da virada', () => {
    const autumn = crowd(YEAR + WINTER - 2 * HOUR, 4_000_000);
    const rye = held(autumn, 'winterRye', YEAR);
    const ahead = (state: GameState) => see(state).calendar.nextSeason.food!;
    expect(ahead(learning(rye, 'families')).perHour).toBe(ahead(autumn).perHour);
    expect(ahead(rye).perHour).toBeGreaterThan(ahead(autumn).perHour);
    // Depois da virada, o saldo do primeiro instante ainda é o do Centeio, e a comida acaba antes.
    const after = ahead(learning(rye, 'families', 4));
    expect(after.perHour).toBe(ahead(rye).perHour);
    // Entrar no Centeio na virada do ano já vale para a primavera que começa.
    const winter = crowd(2 * YEAR - HOUR, 4_000_000);
    expect(ahead(learning(winter, 'winterRye')).perHour).toBeLessThan(ahead(winter).perHour);
  });
});

describe('o que a virada da estação muda, com os costumes', () => {
  const turn = (atMs: number, id?: LessonId) =>
    see(id === undefined ? school(atMs) : held(school(atMs), id, YEAR)).calendar.nextSeason.changes;

  it('Famílias: no verão o recruta demora mais, e a tela não diz que volta ao normal', () => {
    const at = YEAR + SUMMER - DAY_MS;
    expect(turn(at)).toContain('O recrutamento volta ao prazo de sempre.');
    expect(turn(at, 'families')).toContain('O prazo de um recrutamento ordenado no Verão é × 1,5.');
    expect(turn(at, 'families')).not.toContain('O recrutamento volta ao prazo de sempre.');
  });

  it('Centeio, Salga e Taipa: o fator é o que a Fazenda, a Mina e a obra vão ter', () => {
    const food = (lines: string[]) => lines.find((line) => /produção de comida/.test(line));
    const winter = YEAR + WINTER - DAY_MS;
    expect(food(turn(winter))).toMatch(/para × 0,4\./);
    expect(food(turn(winter, 'winterRye'))).toMatch(/para × 1\./);
    const summer = turn(YEAR + SUMMER - DAY_MS, 'salting').join(' ');
    expect(summer).toMatch(/ouro.*para × 0,75\./);
    expect(turn(2 * YEAR - DAY_MS, 'rammedEarth')).toContain(
      'O prazo de uma obra iniciada na Primavera é × 1,25.',
    );
  });
});

describe('quem ensina, dito com artigo', () => {
  it('o Capitão chega, volta, interrompe e vai embora sempre com o artigo', () => {
    const start = command('startLesson', { lessonId: 'company' });
    const begun = accept(school(), start).state;
    expect(see(begun).academy!.text).toBe(
      'O Capitão Ildefonso está ensinando: Companhia de passagem.',
    );
    const cancelled = accept(begun, command('cancelLesson', { lessonId: 'company' }));
    expect(cancelled.events.at(-1)!.text).toContain('a lição. O Capitão Ildefonso devolveu');
    const kept = held(school(), 'company', YEAR);
    const scouts = see(kept).academy!.options.find(({ id }) => id === 'scouts')!;
    expect(scouts.replaces).toContain('e o Capitão Ildefonso vai embora');
    kept.academy.learned.at(-1)!.untilMs = YEAR;
    const back = accept(kept, start);
    expect(back.events.at(-1)!.text).toContain(', o Capitão Ildefonso voltou a');
    // O artigo é só da frase: a ficha da lição continua com o nome puro.
    expect(see(begun).academy!.windows.length).toBe(4);
    expect(JSON.stringify(see(begun))).not.toContain('"called"');
  });
});
