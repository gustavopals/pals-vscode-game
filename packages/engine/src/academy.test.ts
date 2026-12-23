import {
  academyRules,
  academyTexts,
  balance,
  eveningTales,
  type LessonId,
  lessons,
  relics,
  vows,
} from '@lotg/content';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { showCustom } from './customNews';
import { firewoodFactor } from './customs';
import { finishLesson, yearsHeld } from './academy';
import { advanceTo } from './advance';
import { DAY_MS } from './clock';
import { applyCommand } from './commands';
import { firewoodRate } from './economy';
import { observeFormation, revealOmen } from './hordePlan';
import { currentShape } from './migrations';
import { cloneState } from './state';
import { readySiege, wingHp } from './siege.test-helpers';
import {
  accept,
  addHero,
  AUTUMN,
  command,
  gameAt,
  HOUR,
  newGame,
  quietCouncil,
  quietHorde,
  quietSiege,
  refuse,
  roomy,
  SUMMER,
  WINTER,
  YEAR,
} from './test-helpers';
import { hordeCunning } from './vows';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { previewBattle } from './warCouncil';
import { previewInputFor } from './warCouncilOrders';

const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const typed = (events: readonly GameEvent[], ...types: string[]) =>
  events.filter((event) => types.includes(event.type));
const learn = (lessonId: LessonId) => command('startLesson', { lessonId });
const LESSON = academyRules.lessonDays * DAY_MS;

/** Um feudo com a Academia de pé, cofre cheio e calma lá fora. */
function school(atMs = YEAR, edit: (state: GameState) => void = () => {}): GameState {
  return gameAt(atMs, (state) => {
    roomy(state);
    Object.assign(state.settlement.buildings, { academy: 1, townHall: 6 });
    state.settlement.resources.gold = 50_000_000;
    state.settlement.resources.wood = 4_000_000;
    state.settlement.resources.food = 4_000_000;
    state.vows.closesAtMs = Math.min(state.vows.closesAtMs, atMs);
    edit(state);
  });
}

/** O costume já em vigor, sem passar pela lição. */
function held(state: GameState, id: LessonId, sinceMs = state.lastProcessedAt): GameState {
  const copy = cloneState(state);
  copy.settlement.buildings.academy = 1;
  copy.academy.learned.push({ id, year: copy.clock.year, sinceMs, untilMs: null });
  return copy;
}

describe('a lição: pedir, esperar, cancelar e trocar', () => {
  it('cobra, dura doze dias, vira costume no instante marcado e conta a história', () => {
    const start = school();
    const asked = accept(start, learn('cellars'));
    expect(asked.state.settlement.resources.gold).toBe(50_000_000 - 500_000);
    const [arrival] = typed(asked.events, 'lessonStarted');
    expect(arrival!.text).toContain('Custódia');
    expect(arrival!.data).toEqual({ lessonId: 'cellars', spent_gold: 500 });
    const almost = advanceTo(asked.state, YEAR + LESSON - 1);
    expect(typed(almost.events, 'lessonLearned')).toEqual([]);
    expect(see(almost.state).academy!.active).toMatchObject({ id: 'cellars', refundGold: 400 });
    const done = advanceTo(almost.state, YEAR + LESSON);
    expect(typed(done.events, 'lessonLearned')).toMatchObject([{ atMs: YEAR + LESSON }]);
    expect(done.state.academy).toEqual({
      active: null,
      learned: [{ id: 'cellars', year: 2, sinceMs: YEAR + LESSON, untilMs: null }],
      evenings: null,
      families: 0,
      company: null,
    });
    expect(currentShape(done.state, '')).toBeNull();
  });

  it('a ordem repetida é recusada sem cobrar outra vez', () => {
    const { state } = accept(school(), learn('cellars'));
    expect(refuse(state, learn('cellars'))).toMatchObject({ code: 'LESSON_UNDERWAY' });
  });

  it('cancelar devolve quatro quintos do ouro e a vez do ano', () => {
    const start = school(YEAR, (state) => {
      state.settings.timeScale = 3;
    });
    const asked = accept(start, learn('ditches')).state;
    expect(see(asked).academy!.lessonsLeft).toBe(0);
    const stopped = accept(asked, command('cancelLesson', { lessonId: 'ditches' }));
    expect(stopped.state.settlement.resources.gold).toBe(50_000_000 - 100_000);
    expect(stopped.state.academy).toEqual(start.academy);
    expect(see(stopped.state).academy!.lessonsLeft).toBe(1);
    expect(typed(stopped.events, 'lessonCancelled')[0]!.data).toMatchObject({ gained_gold: 400 });
  });

  it('uma por ano no Rápido e duas nos outros, contadas pelo ano do pedido', () => {
    for (const [timeScale, perYear] of [
      [3, 1],
      [1, 2],
      [0.5, 2],
    ] as const) {
      let state = school(YEAR, (draft) => {
        draft.settings.timeScale = timeScale;
      });
      const order: LessonId[] = ['ditches', 'evenings', 'cellars'];
      for (const [index, id] of order.entries()) {
        if (index === perYear) {
          expect(refuse(state, learn(id))).toMatchObject({ code: 'LESSONS_SPENT' });
          break;
        }
        state = accept(state, learn(id)).state;
        state = advanceTo(state, state.lastProcessedAt + LESSON).state;
      }
      // Pedida no fim do ano, termina no outro e não gasta a vez dele.
      const late = accept(school(2 * YEAR - DAY_MS), learn('commonPot')).state;
      const next = advanceTo(late, 2 * YEAR + LESSON).state;
      expect(see(next).academy!.lessonsLeft).toBe(2);
    }
  });

  it('cada lição da partida custa mais, até o teto; reaprender custa metade', () => {
    let state = school(YEAR);
    const paid: number[] = [];
    for (let year = 2; year <= 8; year += 1) {
      const id = (['ditches', 'decoyFires', 'cellars'] as const)[year % 3]!;
      state = cloneState(state);
      quietHorde(state);
      quietCouncil(state);
      state.settlement.resources.gold = 50_000_000;
      const asked = accept(state, learn(id));
      paid.push(Number(typed(asked.events, 'lessonStarted')[0]!.data.spent_gold));
      state = advanceTo(asked.state, year * YEAR).state;
    }
    expect(paid).toEqual([500, 1_000, 1_500, 1_000, 1_250, 1_250, 1_250]);
  });

  it('trocar despede quem ensinou, deixa a marca e abre a galeria', () => {
    const first = held(school(YEAR + 40 * DAY_MS), 'ditches', YEAR);
    const { state, events } = advanceTo(
      accept(first, learn('cellars')).state,
      YEAR + 40 * DAY_MS + LESSON,
    );
    const both = typed(events, 'lessonLearned', 'teacherLeft');
    expect(both.map((event) => event.type)).toEqual(['lessonLearned', 'teacherLeft']);
    expect(both[1]!.text).toContain('Leocádia');
    expect(state.council.marks.filter((mark) => mark.id === 'ditchesLeft')).toHaveLength(1);
    const view = see(state).academy!;
    const autumn = view.windows.find((window) => window.season === 'autumn')!;
    expect(autumn.custom).toMatchObject({ id: 'cellars', sinceYear: 2, tradition: false });
    expect(view.gallery).toEqual([
      {
        id: 'ditches',
        season: 'autumn',
        label: 'Valas e estrepes',
        teacher: 'Leocádia',
        fromYear: 2,
        toYear: 2,
      },
    ]);
  });

  it('o Eco da despedida vem no ano seguinte, e não com a pessoa de volta', () => {
    const left = held(school(YEAR + 40 * DAY_MS), 'ditches', YEAR);
    left.rules.neighbors = 99;
    const swapped = advanceTo(
      accept(left, learn('cellars')).state,
      YEAR + 40 * DAY_MS + LESSON,
    ).state;
    const told = (state: GameState) => {
      state.council.marks = state.council.marks.filter((mark) => mark.id === 'ditchesLeft');
      const run = advanceTo(state, 2 * YEAR + 30 * DAY_MS);
      return typed(run.events, 'storyArrived').map((event) => event.data.storyId);
    };
    expect(told(cloneState(swapped))).toEqual(['spadeAtTheGate']);
    const back = cloneState(swapped);
    back.academy.learned[1]!.untilMs = back.lastProcessedAt + 1;
    back.lastProcessedAt += 2;
    back.clock.gameTimeMs = back.lastProcessedAt;
    back.academy.learned.push({
      id: 'ditches',
      year: 2,
      sinceMs: back.lastProcessedAt - 1,
      untilMs: null,
    });
    expect(told(back)).toEqual([]);
  });
});

describe('Ano 1 e Temporada', () => {
  it('a mesma partida, com e sem a regra, é idêntica até a virada do Ano 2', () => {
    for (const timeScale of [1, 3]) {
      const start = newGame(`academia-${timeScale}`);
      start.settings.timeScale = timeScale;
      const without = cloneState(start);
      without.rules.academy = 99;
      const [a, b] = [advanceTo(start, YEAR - 1), advanceTo(without, YEAR - 1)];
      expect(a.events).toEqual(b.events);
      expect({ ...a.state, rules: null }).toEqual({ ...b.state, rules: null });
      expect(see(a.state)).toEqual(see(b.state));
      const [endA, endB] = [advanceTo(a.state, YEAR), advanceTo(b.state, YEAR)];
      expect(typed(endA.events, 'yearEnded')).toEqual(typed(endB.events, 'yearEnded'));
      expect(endA.state.rng).toEqual(endB.state.rng);
    }
  });

  it('no Ano 1 a Academia não aparece, não se constrói e não se planeja', () => {
    const state = gameAt(SUMMER, (draft) => {
      roomy(draft);
      draft.settlement.buildings.townHall = 5;
    });
    const view = see(state);
    expect(view.academy).toBeUndefined();
    expect(JSON.stringify(view)).not.toMatch(/Academia/);
    for (const type of ['startConstruction', 'planConstruction'] as const) {
      const refused = refuse(state, command(type, { building: 'academy' }));
      expect(refused).toMatchObject({ code: 'ACADEMY_YEAR' });
      expect(refused.message).toBe('A Academia só abre no Ano 2.');
    }
    const next = gameAt(YEAR, (draft) => {
      roomy(draft);
      draft.settlement.buildings.townHall = 5;
      draft.settlement.resources.stone = 100_000;
    });
    const work = accept(next, command('startConstruction', { building: 'academy' }));
    const built = advanceTo(work.state, YEAR + 2 * HOUR).state;
    expect(built.settlement.buildings.academy).toBe(1);
    expect(see(built).academy!.options).toHaveLength(11);
    expect(refuse(built, command('startConstruction', { building: 'academy' }))).toMatchObject({
      code: 'MAX_LEVEL',
    });
  });
});

describe('avançar em pedaços', () => {
  it('é igual a avançar de uma vez, com lição, troca, costumes e virada de ano no caminho', () => {
    const base = held(
      held(
        school(YEAR + 60 * DAY_MS, (state) => {
          for (let i = 0; i < 3; i += 1) addHero(state, {});
        }),
        'evenings',
        YEAR,
      ),
      'decoyFires',
      YEAR + 1,
    );
    // As duas foram pedidas no Ano 1 desta conta: a vez deste ano está livre.
    for (const one of base.academy.learned) one.year = 1;
    const start = accept(base, learn('commonPot')).state;
    const end = 2 * YEAR + 20 * DAY_MS;
    const direct = advanceTo(start, end);
    expect(typed(direct.events, 'teacherLeft', 'customShown').length).toBeGreaterThan(1);
    expect(currentShape(direct.state, '')).toBeNull();
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.integer({ min: 1, max: end - start.lastProcessedAt - 1 }), {
          maxLength: 6,
        }),
        (cuts) => {
          let state = start;
          const events: GameEvent[] = [];
          for (const cut of [...cuts.sort((a, b) => a - b), end - start.lastProcessedAt]) {
            const step = advanceTo(state, start.lastProcessedAt + cut);
            state = step.state;
            events.push(...step.events);
          }
          expect(state).toStrictEqual(direct.state);
          expect(events).toStrictEqual(direct.events);
        },
      ),
      { numRuns: 25 },
    );
    // Repouso: olhar outra vez o mesmo instante não muda nada.
    expect(advanceTo(direct.state, end)).toEqual({ state: direct.state, events: [] });
  });

  it('na virada do ano, o ano que acabou fecha com o costume antigo', () => {
    const base = held(
      school(2 * YEAR - LESSON - 12 * DAY_MS, (state) => {
        for (let i = 0; i < 2; i += 1) addHero(state, {});
      }),
      'evenings',
      YEAR,
    );
    const winter = advanceTo(base, 2 * YEAR - LESSON).state;
    const { events } = advanceTo(accept(winter, learn('commonPot')).state, 2 * YEAR);
    const order = typed(events, 'eveningTale', 'yearEnded', 'yearStarted', 'lessonLearned');
    expect(order.map((event) => event.type)).toEqual([
      'eveningTale',
      'yearEnded',
      'yearStarted',
      'lessonLearned',
    ]);
  });
});

describe('Valas e estrepes', () => {
  const siege = () => {
    const state = readySiege('lord', 1, 2);
    state.army.units.knight = 10;
    state.army.units.shieldbearer = 40;
    state.army.formations[0]!.posts.left.front = { unit: 'knight', count: 10 };
    return state;
  };

  it('só a Frente inimiga do Centro e os nossos Cavaleiros param, e só na primeira rodada', () => {
    const plain = siege();
    const dug = held(siege(), 'ditches', YEAR);
    const fight = (state: GameState) => advanceTo(state, state.siege!.atMs);
    const [open, closed] = [fight(plain), fight(dug)];
    const report = (state: GameState) => state.army.reports.at(-1)!;
    const [a, b] = [report(open.state), report(closed.state)];
    const first = (one: typeof a) => one.log[0]!.attacks;
    const stopped = (attack: (typeof a)['log'][number]['attacks'][number]) =>
      attack.actor.owner === 'horde'
        ? attack.actor.line === 'front' && attack.actor.wing === 'center'
        : attack.unit === 'knight';
    expect(first(a).some(stopped)).toBe(true);
    expect(first(b).filter(stopped)).toEqual([]);
    expect(first(b).length).toBeGreaterThan(0);
    // A sorte de quem parou é gasta: a primeira rodada dos outros é a mesma, golpe a golpe.
    const others = first(a).filter((attack) => !stopped(attack));
    expect(first(b).map((attack) => attack.actor)).toEqual(
      expect.arrayContaining(others.slice(0, 1).map((attack) => attack.actor)),
    );
    expect(b.ditches).toBe(true);
    expect(a.ditches).toBeUndefined();
    expect(b.log.slice(1).some((round) => round.attacks.some(stopped))).toBe(true);
    expect(typed(closed.events, 'customShown')).toMatchObject([{ data: { lessonId: 'ditches' } }]);
    const view = see(closed.state).army.reports!.find((one) => one.id === b.id)!;
    expect(view.rounds[0]!.attacks[0]).toBe(academyTexts.ditchesReport);
    expect(currentShape(closed.state, '')).toBeNull();
  });

  it('nas ondas seguintes as valas estão cheias', () => {
    const dug = held(siege(), 'ditches', YEAR);
    const { state } = advanceTo(dug, dug.siege!.atMs + 30 * DAY_MS);
    const waves = state.army.reports.filter((one) => one.foughtAtMs >= dug.siege!.atMs);
    expect(waves.length).toBeGreaterThan(1);
    expect(waves.map((report) => report.ditches)).toEqual(
      waves.map((_, index) => (index === 0 ? true : undefined)),
    );
  });

  it('a prévia do Conselho de Guerra conta com elas', () => {
    const preview = (state: GameState) => {
      state.settlement.wall.hp = { left: 0, center: 0, right: 0 };
      Object.assign(state.army.units, { shieldbearer: 12, archer: 0, knight: 0 });
      state.army.formations[0]!.posts.left.front = { unit: 'shieldbearer', count: 4 };
      state.army.formations[0]!.posts.center.front = { unit: 'shieldbearer', count: 4 };
      state.army.formations[0]!.posts.right.front = { unit: 'shieldbearer', count: 4 };
      revealOmen(state, state.horde.wavePlan!.waves[0]!, state.lastProcessedAt, []);
      return previewBattle(previewInputFor(state, state.army.formations[0]!, 1));
    };
    expect(preview(held(siege(), 'ditches', YEAR))).not.toEqual(preview(siege()));
  });
});

describe('Fogueiras falsas', () => {
  const fires = () => held(school(YEAR + SUMMER), 'decoyFires', YEAR);
  const autumnWindow = (state: GameState) =>
    see(state).academy!.windows.find(({ season }) => season === 'autumn')!.custom!;
  const offer = (state: GameState) =>
    see(state).academy!.options.find(({ id }) => id === 'decoyFires')!;
  /** A clareza da primeira onda contada agora, com a Torre no nível `tower`. */
  const clarity = (state: GameState, tower: number) => {
    const copy = cloneState(state);
    copy.settlement.buildings.watchtower = tower;
    copy.horde.omens = [];
    revealOmen(copy, copy.horde.wavePlan!.waves[0]!, copy.lastProcessedAt, []);
    return copy.horde.omens[0]!.clarity;
  };

  it('a Horda quase não estuda a formação no outono e no inverno, e o Voto a suspende', () => {
    expect(hordeCunning(fires())).toEqual(balance.difficulties.lord.cunning);
    for (const season of [AUTUMN, WINTER]) {
      const { state } = advanceTo(fires(), YEAR + season);
      expect(state.horde.wavePlan!.decoy).toBe(true);
      expect(hordeCunning(state)).toEqual(academyRules.decoyFires.cunning);
      expect(currentShape(state, '')).toBeNull();
    }
    const sworn = fires();
    sworn.vows.taken = ['cunningHorde'];
    const { state } = advanceTo(sworn, YEAR + AUTUMN);
    expect(state.horde.wavePlan!.decoy).toBeUndefined();
    expect(hordeCunning(state)).toEqual(vows.cunningHorde.cunning);
    expect(autumnWindow(state).notice).toBe(academyTexts.suspended);
  });

  it('os presságios ficam dois níveis mais vagos, sem passar do vago e sem nomear a onda', () => {
    const plain = advanceTo(school(YEAR + SUMMER), YEAR + AUTUMN).state;
    const lit = advanceTo(fires(), YEAR + AUTUMN).state;
    for (const tower of [3, 4, 5]) expect(clarity(lit, tower)).toBe(clarity(plain, tower - 2));
    expect(clarity(lit, 1)).toBe('vague');
  });

  it('trocada no outono, deixa ao plano da Horda o ganho e o preço até a virada', () => {
    const start = held(school(YEAR + AUTUMN - 10 * DAY_MS), 'decoyFires', YEAR);
    const { state } = advanceTo(accept(start, learn('ditches')).state, YEAR + AUTUMN + 3 * DAY_MS);
    expect(state.academy.learned.at(-1)).toMatchObject({ id: 'ditches', untilMs: null });
    expect(hordeCunning(state)).toEqual(academyRules.decoyFires.cunning);
    expect(clarity(state, 5)).toBe('partial');
    // O plano refeito no mesmo outono continua sendo o do ano das fogueiras.
    observeFormation(state, [{ unit: 'archer', count: 7 }], state.lastProcessedAt);
    expect(state.horde.wavePlan).toMatchObject({ revision: 2, decoy: true });
    const next = advanceTo(state, 2 * YEAR + AUTUMN).state;
    expect(next.horde.wavePlan!.decoy).toBeUndefined();
  });

  it('aprendida com a Horda já preparada, não dá nem cobra nada até o próximo outono', () => {
    const start = school(YEAR + AUTUMN - 5 * DAY_MS);
    expect(offer(start)).toMatchObject({ notice: academyTexts.nextAutumn, blockedCode: null });
    // A que termina na virada para o outono ainda pega o plano deste ano.
    expect(offer(school(YEAR + AUTUMN - LESSON)).notice).toBeNull();
    const { state } = advanceTo(
      accept(start, learn('decoyFires')).state,
      YEAR + AUTUMN + 8 * DAY_MS,
    );
    expect(hordeCunning(state)).toEqual(balance.difficulties.lord.cunning);
    expect(clarity(state, 5)).toBe('exact');
    expect(autumnWindow(state).notice).toBe(academyTexts.nextAutumn);
    const next = advanceTo(state, 2 * YEAR + AUTUMN).state;
    expect(next.horde.wavePlan!.decoy).toBe(true);
    expect(autumnWindow(next).notice).toBeNull();
  });

  it('o Voto já escolhido para o ano em que a lição termina também a barra e avisa', () => {
    const winter = school(2 * YEAR - 5 * DAY_MS);
    winter.vows.nextTaken = ['cunningHorde'];
    expect(refuse(winter, learn('decoyFires')).code).toBe('LESSON_VOW');
    expect(offer(winter)).toMatchObject({
      blockedCode: 'LESSON_VOW',
      notice: academyTexts.suspendedNext,
    });
    expect(autumnWindow(held(winter, 'decoyFires', YEAR)).notice).toBe(academyTexts.suspendedNext);
    // O contrário: o Voto deste ano não alcança a lição que só termina no próximo.
    const free = school(2 * YEAR - 5 * DAY_MS);
    free.vows.taken = ['cunningHorde'];
    free.vows.nextTaken = [];
    expect(offer(free)).toMatchObject({ blockedCode: null, notice: null });
  });
});

describe('Porões e passagens', () => {
  const fallen = (cellar: boolean) => {
    const base = readySiege('ironKing', 1, 3);
    base.army.units = { spearman: 0, swordsman: 0, knight: 0, shieldbearer: 0, archer: 0 };
    base.settlement.wall.hp = { left: 0, center: 0, right: 0 };
    base.settlement.buildings.academy = 1;
    const start = cellar ? held(base, 'cellars', 2 * YEAR) : base;
    const run = advanceTo(start, start.siege!.atMs + 1);
    return { ...run, before: start };
  };

  it('na Queda, ninguém se perde, um nível só cai e dez por cento dos estoques vão', () => {
    const [open, safe] = [fallen(false), fallen(true)];
    const data = (run: typeof open) => typed(run.events, 'siegeFell')[0]!.data;
    expect(data(safe).villagersLost).toBe(0);
    expect(Number(data(open).villagersLost)).toBeGreaterThan(0);
    expect(data(safe).levelsLost1).toBe(1);
    expect(data(open).levelsLost1).toBe(2);
    expect(Number(data(safe).lost_gold)).toBeCloseTo(Number(data(open).lost_gold) / 3, 0);
    expect(typed(safe.events, 'customShown')).toHaveLength(1);
    // Não ajuda a vencer: a batalha é a mesma.
    expect(wingHp(safe.state)).toEqual(wingHp(open.state));
  });

  it('a milícia leva um quarto do povo, e a recusa diz por quê', () => {
    const base = readySiege();
    base.army.units.shieldbearer = 0;
    base.army.units.archer = 0;
    base.settlement.population.villagers = 40;
    for (const wing of ['left', 'center', 'right'] as const) {
      base.army.formations[0]!.posts[wing] = { front: null, back: null } as never;
    }
    const limit = (state: GameState) => see(state).siege!.militiaOffer.maxCount;
    expect(limit(base)).toBe(20);
    const guarded = held(base, 'cellars', 0);
    expect(limit(guarded)).toBe(10);
    expect(refuse(guarded, command('callMilitia', { count: 11 })).message).toBe(
      academyTexts.militia,
    );
  });
});

describe('Panela comum', () => {
  const cold = (id?: LessonId, edit?: (state: GameState) => void) => {
    const base = school(YEAR + WINTER, edit);
    return id === undefined ? base : held(base, id, YEAR);
  };

  it('a lareira queima dois quintos a menos, e o Manto não soma com a Panela', () => {
    const plain = firewoodRate(cold());
    expect(plain).toBeGreaterThan(0);
    expect(firewoodRate(cold('commonPot'))).toBeCloseTo((plain * 3) / 5, -1);
    const { num, den } = firewoodFactor(cold('commonPot'), true);
    const cloak = relics.wintersCloak.firewood.num / relics.wintersCloak.firewood.den;
    expect(num / den).toBe(Math.min(cloak, 3 / 5));
  });

  it('a conta da lenha para o inverno já sabe da lição que termina no meio dele', () => {
    const start = school(YEAR + WINTER - 6 * DAY_MS, (state) => {
      quietSiege(state);
      state.settlement.population.villagers = 0;
    });
    const asked = accept(start, learn('commonPot')).state;
    const wood = (state: GameState) => state.settlement.resources.wood;
    const need = see(asked).calendar.nextSeason.firewood!.winterTotal;
    const gone = advanceTo(asked, 2 * YEAR - 1).state;
    expect(Math.abs((wood(asked) - wood(gone)) / 1_000 - need)).toBeLessThan(2);
  });

  it('com a Panela, no inverno não se recruta, e quem já vinha chega', () => {
    const base = cold('commonPot');
    base.settlement.buildings.housing = 6;
    expect(refuse(base, command('recruitVillagers', { quantity: 1 }))).toMatchObject({
      code: 'WINTER_POT',
      message: academyTexts.errors.WINTER_POT,
    });
    const autumn = cloneState(base);
    const summer = held(school(YEAR + WINTER - 60_000), 'commonPot', YEAR);
    summer.settlement.buildings.housing = 8;
    const waiting = accept(summer, command('recruitVillagers', { quantity: 1 })).state;
    const { events } = advanceTo(waiting, YEAR + WINTER + 2 * DAY_MS);
    expect(typed(events, 'recruitmentFinished')).toHaveLength(1);
    expect(autumn.academy.learned).toHaveLength(1);
  });
});

describe('Serões', () => {
  it('quem passa o inverno em casa aprende, uma dupla convive e a Crônica guarda a história', () => {
    const start = held(
      school(YEAR + WINTER - 1, (state) => {
        for (let i = 0; i < 4; i += 1) addHero(state, {});
      }),
      'evenings',
      YEAR,
    );
    const winter = advanceTo(start, YEAR + WINTER);
    expect(typed(winter.events, 'customShown')).toHaveLength(1);
    const ids = winter.state.guild.heroes.map((hero) => hero.id);
    expect(winter.state.academy.evenings).toEqual(ids);
    // Um deles sai em campanha por um dia e volta: já não conta.
    const away = cloneState(winter.state);
    away.academy.evenings = away.academy.evenings!.slice(1);
    const { state, events } = advanceTo(away, 2 * YEAR);
    const tale = typed(events, 'eveningTale');
    expect(tale).toMatchObject([{ data: { year: 2, heroes: 3 } }]);
    expect(eveningTales[1]).toContain(tale[0]!.text.slice(40, 80));
    const gained = state.guild.heroes.map(
      (hero, index) => hero.xp - away.guild.heroes[index]!.xp + (hero.level - 1) * 1_000,
    );
    expect(gained[0]).toBeLessThan(gained[1]!);
    expect(state.guild.bonds).toHaveLength(1);
    expect(state.guild.bonds[0]!.heroIds).toEqual([ids[1], ids[2]]);
    expect(state.academy.evenings).toBeNull();
  });

  it('quem já tem par não gasta o serão: a dupla é de dois heróis livres', () => {
    const start = held(
      school(YEAR + WINTER, (state) => {
        for (let i = 0; i < 4; i += 1) addHero(state, {});
        const [a, b, c] = state.guild.heroes.map((hero) => hero.id);
        const bond = { mood: 'warm' as const, names: null };
        state.guild.bonds = [
          { ...bond, heroIds: [a!, b!], journeys: 3, status: 'companions', names: ['A', 'B'] },
          { ...bond, heroIds: [a!, c!], journeys: 2, status: 'new' },
        ];
      }),
      'evenings',
      YEAR,
    );
    const ids = start.guild.heroes.map((hero) => hero.id);
    start.academy.evenings = ids;
    const { bonds } = advanceTo(start, 2 * YEAR).state.guild;
    expect(bonds.map(({ heroIds, journeys }) => [heroIds, journeys])).toEqual([
      [[ids[0], ids[1]], 3],
      [[ids[0], ids[2]], 2],
      [[ids[2], ids[3]], 1],
    ]);
  });

  it('a lição que termina com o inverno já começado espera o seguinte', () => {
    const start = school(YEAR + WINTER - DAY_MS, (state) => void addHero(state, {}));
    const { state, events } = advanceTo(accept(start, learn('evenings')).state, 2 * YEAR);
    expect(typed(events, 'eveningTale')).toEqual([]);
    expect(state.academy.evenings).toBeNull();
    expect(see(school(YEAR)).academy!.options.find(({ id }) => id === 'evenings')).toBeDefined();
  });
});

describe('a visão', () => {
  it('Hoje lembra da Academia só no meio do ano, e a Oferenda espera a vez', () => {
    const reminder = (day: number, edit?: (state: GameState) => void) =>
      see(school(YEAR + (day - 1) * DAY_MS, edit)).academy!.reminder;
    expect(reminder(24)).toBeNull();
    expect(reminder(25)).toBe(academyTexts.reminder);
    expect(reminder(38)).toBe(academyTexts.reminder);
    expect(reminder(39)).toBeNull();
    expect(reminder(30, (state) => (state.vows.closesAtMs = 3 * YEAR))).toBeNull();
    expect(reminder(30, (state) => (state.settlement.resources.gold = 0))).toBeNull();
    const unbuilt = (state: GameState) => (state.settlement.buildings.academy = 0);
    expect(reminder(30, unbuilt)).toBe(academyTexts.reminderUnbuilt);
    const altar = (state: GameState) => {
      state.map.hexes['0,4']!.fog = 'explored';
    };
    const offering = (day: number) =>
      see(school(YEAR + (day - 1) * DAY_MS, altar)).offering!.reminder;
    expect(offering(30)).toBeNull();
    expect(offering(40)).not.toBeNull();
  });

  it('mostra o que sai antes de escolher, e a tradição na quarta virada', () => {
    const state = held(school(5 * YEAR), 'ditches', YEAR);
    expect(yearsHeld(YEAR, 5 * YEAR)).toBe(4);
    const view = see(state).academy!;
    const autumn = view.windows.find(({ season }) => season === 'autumn')!;
    expect(autumn.text).toBe('Tradição desde o Ano 2. Ninguém lembra quem ensinou.');
    expect(view.options.map(({ id }) => id)).not.toContain('ditches');
    const swap = view.options.find(({ id }) => id === 'cellars')!;
    expect(swap.replaces).toBe(
      'Entra no lugar de Valas e estrepes, e Leocádia vai embora quando a lição terminar. Aqui Valas e estrepes já é tradição. Trocar acaba com ela.',
    );
    expect(view.windows.find(({ season }) => season === 'spring')!.text).toBe(academyTexts.empty);
  });

  it('não conta quem ficou nos serões, e olhar não muda o estado', () => {
    const base = held(
      school(YEAR + WINTER, (state) => {
        for (let i = 0; i < 2; i += 1) addHero(state, {});
      }),
      'evenings',
      YEAR,
    );
    const ids = base.guild.heroes.map((hero) => hero.id);
    const [all, one] = [cloneState(base), cloneState(base)];
    all.academy.evenings = ids;
    one.academy.evenings = ids.slice(1);
    const snapshot = JSON.stringify(all);
    expect(see(all)).toEqual(see(one));
    expect(JSON.stringify(all)).toBe(snapshot);
  });

  it('a primeira vez de cada costume sai uma vez só por partida', () => {
    for (const { id, first } of lessons) {
      const state = school();
      const events: GameEvent[] = [];
      showCustom(state, id, YEAR, events);
      showCustom(state, id, YEAR + 1, events);
      expect(events).toHaveLength(1);
      expect(events[0]!.text).not.toMatch(/[{}]/);
      expect(first).toContain('{feudo}');
    }
  });

  it('uma lição que o conteúdo deixou de ter não derruba a partida', () => {
    const state = school();
    state.academy.active = {
      id: 'antiga',
      year: 2,
      startedAtMs: YEAR,
      endsAtMs: YEAR + 1,
      paid: 500,
    };
    state.academy.learned = [{ id: 'maisAntiga', year: 2, sinceMs: YEAR, untilMs: null }];
    expect(see(state).academy!.active).toBeNull();
    finishLesson(state, YEAR + 1, []);
    expect(state.academy.active).toBeNull();
  });

  it('a recusa não muda nada', () => {
    const state = school();
    const snapshot = JSON.stringify(state);
    expect(applyCommand(state, command('startLesson', { lessonId: 'nada' }), YEAR).ok).toBe(false);
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});
