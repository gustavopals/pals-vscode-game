import { offerings } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { fightBattle } from './battleTurn';
import { productionFactors, productionRate } from './economy';
import { wageRate } from './heroes';
import { currentShape, migrateState } from './migrations';
import { blessed } from './offerings';
import { readySiege } from './siege.test-helpers';
import { cloneState } from './state';
import {
  accept,
  addHero,
  apply,
  AUTUMN,
  command,
  DAY,
  gameAt,
  HOUR,
  outpostYard,
  quietSiege,
  WINTER,
  YEAR,
} from './test-helpers';
import type { BlessingId, GameState } from './types';
import { deriveViewState } from './view';
import { previewRun } from './warCouncil';
import { formationSignature, previewInputFor } from './warCouncilOrders';

function yard(setup?: (state: GameState) => void): GameState {
  const s = outpostYard();
  s.map.hexes['0,4']!.fog = 'sighted';
  s.settlement.resources.food = 500_000;
  s.settlement.resources.gold = 500_000;
  setup?.(s);
  return s;
}

const offer = (blessingId: BlessingId, year = 1) => command('makeOffering', { year, blessingId });

const reduced = (wage: number) =>
  Math.floor((wage * offerings.road.wage.num) / offerings.road.wage.den);

describe('Oferenda no Santuário (V6A-T5)', () => {
  it('abre ao avistar ou explorar, respeita rules.renown, escala custo pelo Salão e ativa no amanhecer', () => {
    const s = yard();
    s.map.hexes['0,4']!.fog = 'unknown';
    expect(deriveViewState(s, 0).offering).toBeUndefined();
    expect(apply(s, offer('seed'))).toMatchObject({ code: 'SANCTUARY_HIDDEN' });

    // Avistado com ano < rules.renown (partida migrada no meio do ano): fechado até o próximo ano.
    s.map.hexes['0,4']!.fog = 'sighted';
    s.rules.renown = 2;
    const closedView = deriveViewState(s, 0);
    expect(closedView.offering?.text).toContain('aceitará oferendas no próximo ano');
    expect(closedView.offering?.options).toEqual([]);
    expect(closedView.offering?.reminder).toBeNull();
    expect(apply(s, offer('seed'))).toMatchObject({ code: 'ALTAR_CLOSED' });

    // No Ano 2 (>= rules.renown), abre normalmente.
    const y2 = advanceTo(s, YEAR).state;
    expect(deriveViewState(y2, YEAR).offering?.options).toHaveLength(3);

    // No Ano 1 com rules.renown = 1: custo por nível do Salão (Nv5).
    s.rules.renown = 1;
    const openView = deriveViewState(s, 0);
    expect(openView.offering).toMatchObject({
      hex: '0,4',
      year: 1,
      cost: [
        { resource: 'food', amount: 5 * offerings.costPerLevel.food },
        { resource: 'gold', amount: 5 * offerings.costPerLevel.gold },
      ],
    });
    // Janela de Votos ainda aberta no instante 0: lembrete em Hoje fica suprimido.
    expect(openView.vows.closesInSeconds).toBeGreaterThan(0);
    expect(openView.offering?.reminder).toBeNull();
    // Depois que a janela de Votos fecha, o lembrete aparece.
    const afterVows = accept(s, command('takeVows', { vows: [] })).state;
    expect(deriveViewState(afterVows, 0).offering?.reminder).toContain('oferenda');

    const bought = accept(s, offer('seed'));
    expect(bought.state.rng).toEqual(s.rng);
    expect(bought.state.ids).toEqual(s.ids);
    expect(bought.state.settlement.resources).toMatchObject({ food: 375_000, gold: 450_000 });
    expect(bought.events[0]).toMatchObject({
      type: 'offeringMade',
      data: {
        year: 1,
        blessingId: 'seed',
        activeFromMs: DAY,
        spent_food: 125,
        spent_gold: 50,
      },
    });
    expect(currentShape(bought.state, '')).toBeNull();

    // Duas abas: uma segunda ordem no mesmo ano (com outro commandId) é recusada sem cobrar nada.
    const secondTab = apply(bought.state, offer('road'));
    expect(secondTab).toMatchObject({ ok: false, code: 'ALREADY_OFFERED' });
    expect(bought.state.settlement.resources).toMatchObject({ food: 375_000, gold: 450_000 });

    // Antes do amanhecer: pendente, ainda sem efeito; no amanhecer: ativo com termo na explicação.
    expect(deriveViewState(bought.state, 0).offering?.text).toContain('próximo amanhecer');
    expect(productionFactors(bought.state, 'farm').map((f) => f.id)).not.toContain('blessing');
    const dawn = advanceTo(bought.state, DAY).state;
    expect(deriveViewState(dawn, DAY).offering?.text).toContain('está em vigor');
    expect(productionFactors(dawn, 'farm')).toContainEqual(
      expect.objectContaining({ id: 'blessing', ratio: offerings.seed.production }),
    );
    expect(deriveViewState(dawn, DAY).resources.find((r) => r.id === 'food')?.breakdown).toContain(
      'Bênção da Semente',
    );
  });

  it('recusa compra no último dia (0 dias úteis), aceita no penúltimo (1 dia útil) e recusa ano velho', () => {
    const s = yard((draft) => {
      draft.settlement.buildings.townHall = 1;
      draft.settlement.workers.farm = 4;
      draft.settlement.resources.food = 400_000;
      draft.settlement.resources.gold = 200_000;
    });
    // Penúltimo dia (YEAR - 2*DAY): activeFromMs = YEAR - DAY → exatamente 1 dia útil.
    const penultimate = advanceTo(s, YEAR - 2 * DAY + 1_000).state;
    const accepted = accept(penultimate, offer('seed', 1));
    expect(accepted.state.offering).toMatchObject({
      year: 1,
      blessingId: 'seed',
      activeFromMs: YEAR - DAY,
    });
    expect(blessed(advanceTo(accepted.state, YEAR - DAY).state, 'seed')).toBe(true);

    // Último dia (YEAR - DAY): nextDayBoundary = YEAR → nenhum dia útil → OFFERING_LATE.
    const lastDay = advanceTo(s, YEAR - DAY).state;
    expect(apply(lastDay, offer('seed', 1))).toMatchObject({ code: 'OFFERING_LATE' });
    expect(deriveViewState(lastDay, YEAR - DAY).offering?.options).toEqual([]);

    // Ordem preparada no ano velho (year: 1) chegando no Ano 2 → OFFERING_YEAR.
    const year2 = advanceTo(s, YEAR).state;
    expect(apply(year2, offer('seed', 1))).toMatchObject({ code: 'OFFERING_YEAR' });

    // Sem repetição no ano seguinte; liberada de novo no Ano 3 se o Ano 2 passar sem ela.
    const y2AfterSeed = advanceTo(accepted.state, YEAR).state;
    expect(apply(y2AfterSeed, offer('seed', 2))).toMatchObject({ code: 'BLESSING_REPEATED' });
    expect(
      deriveViewState(y2AfterSeed, YEAR).offering?.options.find((o) => o.id === 'seed')
        ?.blockedReason,
    ).toContain('ano passado');
    const y3AfterNone = advanceTo(y2AfterSeed, 2 * YEAR).state;
    expect(y3AfterNone.offering).toBeNull();
    expect(accept(y3AfterNone, offer('seed', 3)).state.offering?.blessingId).toBe('seed');
  });

  it('divide exatamente com relíquia, posto avançado, Voto e Bênção da Semente juntos até a virada do ano', () => {
    const s = yard((draft) => {
      draft.settlement.workers.farm = 3;
      draft.settlement.workers.lumberMill = 2;
      draft.vows.taken = ['scarceFood'];
      draft.settlement.buildings.chapel = 1;
      draft.settlement.relics.push({ defId: 'oakHeart', placed: true, effectiveFromMs: DAY });
    });
    // Reivindica posto de Campos (1,0) + Floresta (-2,1) junto com relíquia, Voto e Semente.
    let start = accept(s, command('claimOutpost', { hex: '1,0' })).state;
    start = accept(start, command('claimOutpost', { hex: '-2,1' })).state;
    start = accept(start, offer('seed', 1)).state;

    const whole = advanceTo(start, YEAR + DAY);
    let state = start;
    const events = [];
    for (const t of [
      DAY - 1,
      DAY,
      DAY + 1,
      DAY + 45 * 60_000,
      AUTUMN,
      WINTER,
      YEAR - DAY,
      YEAR - 1,
      YEAR,
      YEAR + 1,
      YEAR + DAY,
    ]) {
      const step = advanceTo(state, t);
      events.push(...step.events);
      state = step.state;
    }
    expect(state).toStrictEqual(whole.state);
    expect(events).toStrictEqual(whole.events);

    // Semente + Comida escassa (×4/5) + posto de Campos (×23/20) entram todos como frações antes do piso.
    const active = advanceTo(start, DAY + 45 * 60_000).state;
    const farmFactors = productionFactors(active, 'farm');
    expect(farmFactors.map((f) => f.id)).toEqual(
      expect.arrayContaining(['vow', 'blessing', 'outpost']),
    );
    expect(productionRate(active, 'farm')).toBeGreaterThan(0);

    const kinds = events.map((e) => e.type);
    expect(kinds.indexOf('blessingEnded')).toBeGreaterThan(-1);
    expect(kinds.indexOf('blessingEnded')).toBeLessThan(kinds.indexOf('yearEnded'));
    expect(kinds.indexOf('yearEnded')).toBeLessThan(kinds.indexOf('yearStarted'));
  });

  it('Bênção da Estrada reduz o soldo pela fração do conteúdo, aparece nas taxas, divide exatamente e paga o ano velho na virada', () => {
    const s = yard((draft) => {
      draft.settlement.buildings.townHall = 1;
      draft.settlement.buildings.goldMine = 1;
      draft.settlement.workers.goldMine = 0;
      draft.settlement.workers.farm = 4;
      draft.settlement.resources.food = 300_000;
      draft.settlement.resources.gold = 1_000_000;
      addHero(draft);
      addHero(draft);
    });
    const baseWage = wageRate(s);
    const bought = accept(s, offer('road', 1)).state;
    expect(wageRate(bought)).toBe(baseWage);

    const active = advanceTo(bought, DAY).state;
    expect(wageRate(active)).toBe(reduced(baseWage));
    const viewActive = deriveViewState(active, DAY);
    expect(viewActive.resources.find((r) => r.id === 'gold')?.breakdown).toContain(
      'Bênção da Estrada',
    );
    expect(viewActive.guild.wage.perHour).toBeCloseTo(reduced(baseWage) / 1000);

    // Divisão exata atravessando ativação no amanhecer e expiração na virada do ano.
    const whole = advanceTo(bought, YEAR + HOUR);
    let stepState = bought;
    const stepEvents = [];
    for (const t of [DAY - 1, DAY, DAY + 1, YEAR - HOUR, YEAR - 1, YEAR, YEAR + 1, YEAR + HOUR]) {
      const step = advanceTo(stepState, t);
      stepEvents.push(...step.events);
      stepState = step.state;
    }
    expect(stepState).toStrictEqual(whole.state);
    expect(stepEvents).toStrictEqual(whole.events);

    // No último trecho antes da virada (YEAR - HOUR → YEAR), o ano velho ainda paga o soldo reduzido.
    const beforeEnd = advanceTo(bought, YEAR - HOUR).state;
    const atEnd = advanceTo(beforeEnd, YEAR).state;
    const afterEnd = advanceTo(atEnd, YEAR + HOUR).state;
    expect(beforeEnd.settlement.resources.gold - atEnd.settlement.resources.gold).toBe(
      reduced(baseWage),
    );
    // Na primeira hora do ano novo, o soldo volta à taxa cheia.
    expect(atEnd.settlement.resources.gold - afterEnd.settlement.resources.gold).toBe(baseWage);
  });

  it('Bênção da Vigília fortalece o ataque só no Cerco, convive com o Chifre, bate com a prévia, vale na onda da virada e some após o Cerco', () => {
    const siege = readySiege();
    siege.map.hexes['0,4']!.fog = 'sighted';
    siege.settlement.buildings.townHall = 2;
    siege.settlement.resources.food = 300_000;
    siege.settlement.resources.gold = 300_000;
    const formation = siege.army.formations[0]!;

    // Sem bênção: prévia da incursão e da onda do Cerco servem de base.
    const baseRaidPreview = previewRun(previewInputFor(siege, formation), 0).resolution;
    const baseSiegePreview = previewRun(previewInputFor(siege, formation, 1), 0).resolution;
    const baseSiegeSig = formationSignature(siege, formation, 1);

    // Compra Vigília e ativa no amanhecer seguinte (antes da 1ª onda).
    const bought = accept(siege, offer('vigil', 1)).state;
    const active = advanceTo(bought, bought.offering!.activeFromMs).state;
    expect(blessed(active, 'vigil')).toBe(true);

    // Em batalha comum, a Vigília não muda nada: nem a prévia, nem a luta.
    expect(previewInputFor(active, formation).armyAttackFactor).toBeUndefined();
    expect(previewRun(previewInputFor(active, formation), 0).resolution.startMorale).toEqual(
      baseRaidPreview.startMorale,
    );
    const battleInput = {
      mode: 'defense' as const,
      player: previewInputFor(active, formation).player,
      horde: {
        posts: {
          left: { front: { unit: 'raider' as const, count: 6 }, back: null },
          center: { front: { unit: 'raider' as const, count: 6 }, back: null },
          right: { front: null, back: null },
        },
      },
      wall: {},
      watchtowerLevel: 0,
      heroCapture: 'capture' as const,
    };
    const factor = offerings.vigil.siegeAttack;
    const raidBattle = fightBattle(cloneState(active), battleInput, false).resolution;
    const siegeBattle = fightBattle(cloneState(active), battleInput, true).resolution;
    expect(siegeBattle).not.toEqual(raidBattle);
    // No Cerco, é a mesma luta com o ataque da tropa multiplicado, e a prévia usa a mesma conta.
    expect(
      fightBattle(cloneState(active), { ...battleInput, armyAttackFactor: factor }, false)
        .resolution,
    ).toEqual(siegeBattle);
    expect(previewInputFor(active, formation, 1).armyAttackFactor).toEqual(factor);
    expect(previewRun(previewInputFor(active, formation, 1), 0).resolution).not.toEqual(
      baseSiegePreview,
    );
    expect(formationSignature(active, formation, 1)).not.toBe(baseSiegeSig);
    expect(deriveViewState(active, active.lastProcessedAt).army.text).toContain(
      'Bênção da Vigília',
    );

    // O Chifre dos Ancestrais dá moral e a Vigília dá ataque: valem juntos no Cerco.
    const withHorn = cloneState(active);
    withHorn.settlement.buildings.chapel = 1;
    withHorn.settlement.relics.push({
      defId: 'ancestralHorn',
      placed: true,
      effectiveFromMs: active.lastProcessedAt,
    });
    const hornSiege = previewRun(previewInputFor(withHorn, formation, 1), 0).resolution;
    expect(hornSiege.startMorale.D).toBe(baseSiegePreview.startMorale.D + 10);
    expect(previewInputFor(withHorn, formation, 1).armyAttackFactor).toEqual(factor);

    // Onda na fronteira exata do ano luta com a bênção do ano velho ANTES de blessingEnded e yearEnded.
    const onBoundary = cloneState(active);
    onBoundary.siege!.nextWaveAtMs = YEAR;
    onBoundary.siege!.atMs = YEAR;
    onBoundary.siege!.current = 2; // 3ª onda na fronteira
    const atTurn = advanceTo(onBoundary, YEAR);
    const types = atTurn.events.map((e) => e.type);
    expect(types.indexOf('siegeWaveFought')).toBeGreaterThan(-1);
    expect(types.indexOf('siegeWaveFought')).toBeLessThan(types.indexOf('blessingEnded'));
    expect(types.indexOf('blessingEnded')).toBeLessThan(types.indexOf('yearEnded'));

    // Depois do Cerco encerrado no mesmo ano, Vigília some das opções e é recusada com VIGIL_ENDED.
    const afterSiege = cloneState(siege);
    afterSiege.siege!.result = 'victory';
    afterSiege.siege!.endedAtMs = afterSiege.lastProcessedAt;
    const afterView = deriveViewState(afterSiege, afterSiege.lastProcessedAt);
    expect(afterView.offering?.options.map((o) => o.id)).toEqual(['seed', 'road']);
    expect(apply(afterSiege, offer('vigil', 1))).toMatchObject({ code: 'VIGIL_ENDED' });
  });

  it('previsões de estoque e soldo em craftProjection/view batem com advanceTo ao iniciar e terminar a bênção', () => {
    // 1. Bênção da Estrada pendente e depois terminando na virada: prazo do ouro bate com o atraso real.
    const preEnd = gameAt(YEAR - 2 * DAY, (draft) => {
      draft.map.hexes['0,4']!.fog = 'sighted';
      draft.settlement.buildings.townHall = 1;
      draft.settlement.workers.goldMine = 0;
      draft.settlement.workers.farm = 4;
      draft.settlement.resources.food = 400_000;
      draft.settlement.resources.wood = 400_000;
      draft.settlement.resources.gold = 32_000; // após 25 de custo, sobram 7.000 milésimos (7 ouro)
      addHero(draft); // 2 ouro/h → 1,6 ouro/h com Estrada
    });
    // Dia 83 (2 h de jogo, 2/h = 4 ouro → sobram 3 ouro); Dia 84 (2 h de jogo, 1,6/h = 3,2 ouro → acaba no meio do Dia 84!).
    const roadPending = accept(preEnd, offer('road', 1)).state;
    const pendingView = deriveViewState(roadPending, roadPending.lastProcessedAt);
    const predictedPendingSec = pendingView.guild.wage.coveredForSeconds!;
    expect(predictedPendingSec).toBeGreaterThan(0);
    const beforeArrears = advanceTo(
      roadPending,
      roadPending.lastProcessedAt + predictedPendingSec * 1_000 - 1,
    ).state;
    const atArrears = advanceTo(
      roadPending,
      roadPending.lastProcessedAt + (predictedPendingSec + 1) * 1_000,
    ).state;
    expect(beforeArrears.guild.wageArrears).toBeNull();
    expect(atArrears.guild.wageArrears).not.toBeNull();
    expect(atArrears.guild.wageArrears!.sinceMs).toBe(
      roadPending.lastProcessedAt + predictedPendingSec * 1_000,
    );

    // 2. Bênção da Estrada ativa perto da virada: o ouro só acaba no Ano 2 depois que a Estrada termina.
    const preEnd2 = cloneState(preEnd);
    preEnd2.settlement.resources.gold = 36_000; // após 25, sobram 11 ouro: 4 no Dia 83, 3,2 no Dia 84 (sobram 3,8), e 2/h no Ano 2 → 1,9h no Ano 2!
    const roadCrossYear = accept(preEnd2, offer('road', 1)).state;
    const crossView = deriveViewState(roadCrossYear, roadCrossYear.lastProcessedAt);
    const crossSec = crossView.guild.wage.coveredForSeconds!;
    expect(crossSec).toBeGreaterThan(2 * (DAY / 1_000));
    const beforeCross = advanceTo(
      roadCrossYear,
      roadCrossYear.lastProcessedAt + crossSec * 1_000 - 1,
    ).state;
    const atCross = advanceTo(
      roadCrossYear,
      roadCrossYear.lastProcessedAt + (crossSec + 1) * 1_000,
    ).state;
    expect(beforeCross.guild.wageArrears).toBeNull();
    expect(atCross.guild.wageArrears).not.toBeNull();
    expect(atCross.guild.wageArrears!.sinceMs).toBe(
      roadCrossYear.lastProcessedAt + crossSec * 1_000,
    );

    // 3. Bênção da Semente pendente: previsão de esgotamento de comida considera o aumento no amanhecer.
    const foodBase = gameAt(AUTUMN, (draft) => {
      draft.map.hexes['0,4']!.fog = 'sighted';
      draft.settlement.buildings.townHall = 1;
      draft.settlement.buildings.housing = 4;
      draft.settlement.buildings.farm = 1;
      draft.settlement.population.villagers = 20;
      draft.settlement.workers.farm = 1;
      draft.settlement.resources.food = 80_000;
      draft.settlement.resources.gold = 200_000;
      draft.settlement.morale = 50;
      draft.settlement.craftExperience.farm = 100;
    });
    const noSeed = cloneState(foodBase);
    noSeed.settlement.resources.food -= 50_000; // mesmo estoque pós-compra, sem Semente
    const foodPending = accept(foodBase, offer('seed', 1)).state;
    const noSeedPredSec = deriveViewState(noSeed, noSeed.lastProcessedAt).resources.find(
      (r) => r.id === 'food',
    )!.depletesInSeconds!;
    const foodPredSec = deriveViewState(foodPending, foodPending.lastProcessedAt).resources.find(
      (r) => r.id === 'food',
    )!.depletesInSeconds!;
    expect(foodPredSec).toBeGreaterThan(noSeedPredSec);
    // Avança sem virada de moral (só o trecho do dia atual + dia seguinte): comida acaba no instante previsto.
    const atFamine = advanceTo(
      foodPending,
      foodPending.lastProcessedAt + (foodPredSec + 1) * 1_000,
    ).state;
    const beforeFamine = advanceTo(
      foodPending,
      foodPending.lastProcessedAt + foodPredSec * 1_000 - 1,
    ).state;
    expect(beforeFamine.settlement.famine).toBeNull();
    expect(atFamine.settlement.famine).not.toBeNull();

    // 4. Bênção da Semente ativa no inverno: previsão da comida na Primavera do Ano 2 não carrega a Semente vencida.
    const winterState = gameAt(WINTER, (draft) => {
      quietSiege(draft);
      draft.map.hexes['0,4']!.fog = 'sighted';
      draft.settlement.buildings.townHall = 1;
      draft.settlement.workers.farm = 3;
      draft.settlement.craftExperience.farm = 100;
      draft.settlement.resources.food = 200_000;
      draft.settlement.resources.wood = 200_000;
      draft.settlement.resources.gold = 200_000;
    });
    const seedWinter = accept(winterState, offer('seed', 1)).state;
    const seedActiveWinter = advanceTo(seedWinter, WINTER + DAY).state;
    const winterView = deriveViewState(seedActiveWinter, WINTER + DAY);
    const actualSpring = advanceTo(seedActiveWinter, YEAR).state;
    const springFoodRate = deriveViewState(actualSpring, YEAR).resources.find(
      (r) => r.id === 'food',
    )!.perHour;
    expect(winterView.calendar.nextSeason.food?.perHour).toBeCloseTo(springFoodRate, 1);
  });

  it('replay determinístico, névoa intacta e migração v46 → v47 abre o altar só no ano seguinte', () => {
    const a = yard();
    const b = cloneState(a);
    b.map.hexes['0,5']!.terrain = b.map.hexes['0,5']!.terrain === 'lake' ? 'hills' : 'lake';
    const cmd = offer('seed', 1);
    const rA = accept(a, cmd);
    const rB = accept(b, cmd);
    expect(rA.events).toEqual(rB.events);
    expect(deriveViewState(rA.state, 0)).toEqual(deriveViewState(rB.state, 0));

    // Simula migração v46 → v47 com Santuário já avistado no Ano 1.
    const v46 = JSON.parse(JSON.stringify(a)) as Record<string, unknown>;
    v46.schemaVersion = 46;
    delete v46.rules;
    delete v46.offering;
    delete v46.promise;
    delete (v46.council as Record<string, unknown>).marks;
    delete (v46.council as Record<string, unknown>).stories;
    delete (v46.horde as Record<string, unknown>).warlord;
    delete (v46 as Record<string, unknown>).bell;
    delete v46.years;
    delete v46.neighbors;
    delete v46.academy;
    delete v46.firstNight;
    delete v46.gates;
    delete (v46.settlement as { buildings: Record<string, unknown> }).buildings.academy;
    delete (v46.council as Record<string, unknown>).seenLastYear;
    delete (v46.guild as Record<string, unknown>).bonds;
    const migrated = migrateState(v46, { timeScale: 1 });
    expect(migrated.rules.renown).toBe(2);
    expect(migrated.offering).toBeNull();
    expect(deriveViewState(migrated, 0).offering?.text).toContain('próximo ano');
    expect(apply(migrated, offer('seed', 1))).toMatchObject({ code: 'ALTAR_CLOSED' });
  });
});
