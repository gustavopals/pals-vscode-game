import { DIFFICULTY_IDS, VOW_IDS } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { readySiege } from './siege.test-helpers';
import { wallFullHp } from './wall';
import { revealOmen, settleHordeTiles } from './hordePlan';
import { advanceTo } from './advance';
import { CURRENT_SCHEMA_VERSION, migrateState } from './migrations';
import { letterOf } from './neighbors';
import { housingCapacity } from './population';
import { createInitialState } from './state';
import { storageCapacity } from './storage';
import {
  outpostYard,
  AUTUMN,
  campaignYard,
  accept,
  addHero,
  roomy,
  quietCouncil,
  quietHorde,
  gameAt,
  caravanEscortScenario,
  caravanOrder,
  caravanScenario,
  mastersScenario,
  masterWaitingScenario,
  command,
  councilScenario,
  heroPromisedScenario,
  craftScenario,
  DAY,
  dealt,
  denClearedScenario,
  expeditionCrossroadsScenario,
  expeditionReturningScenario,
  expeditionTravelingScenario,
  heroCapturedScenario,
  heroInjuredScenario,
  heroesStart,
  smithyStall,
  marketDayScenario,
  marketOpeningScenario,
  HOUR,
  MINUTE,
  SUMMER,
  newGame,
  objectivesScenario,
  play,
  proudScenario,
  runWeekScenario,
  settings,
  tavernBusyScenario,
  tavernOpenScenario,
  wageArrearsPaid,
  wageArrearsScenario,
} from './test-helpers';
import type { GameState } from './types';

const YEAR = 84 * DAY;

// Retratos congelados de versões anteriores, como texto: os cenários `migrated-*` partem deles.
const frozen = import.meta.glob<string>(
  './__fixtures__/state-v{1-week-bot-3x,2-peasant-3x,2-iron-king-half}.json',
  { query: '?raw', import: 'default', eager: true },
);

function frozenState(name: string): unknown {
  const text = frozen[`./__fixtures__/${name}.json`];
  if (text === undefined) {
    throw new Error(`Falta o retrato ${name}.`);
  }
  return JSON.parse(text) as unknown;
}

/**
 * Retratos do estado **na versão atual**, um por cenário, gravados em
 * `__fixtures__/state-v<versão>-<cenário>.json`.
 *
 * Enquanto a versão não sobe, estes arquivos são goldens: uma mudança de regra aparece neles e
 * só é regravada com `UPDATE_GOLDEN=1`. No commit que sobe `schemaVersion`, este teste passa a
 * escrever os arquivos da versão nova e os da versão anterior ficam **congelados** para sempre,
 * como entrada do passo de migração novo (`migrations.test.ts`). Assim toda versão do estado
 * que já existiu tem retratos feitos pelo motor da época, sem ninguém ter de lembrar de gerá-los.
 */
function omensScenario(tower: number): GameState {
  const start = gameAt(
    AUTUMN - 1,
    (state) => {
      state.settlement.buildings.watchtower = tower;
      // Uma formação observada antes de seus soldados morrerem: só o resumo continua guardado.
      state.horde.lastFormationSeen = { total: 20, byUnit: { archer: 20 } };
    },
    `fixture-horde-omens-${tower}`,
  );
  return advanceTo(start, AUTUMN + 8 * DAY).state;
}

const scenarios: Record<string, () => GameState> = {
  // Duas casas que já escreveram: uma respondida, com estima, e outra à espera.
  neighbors: () => {
    const start = gameAt(3 * YEAR + DAY, undefined, 'fixture-neighbors');
    const first = advanceTo(start, 3 * YEAR + 3 * DAY).state;
    const [letter] = first.neighbors.letters;
    const option = letterOf(letter!.id)!.letter.options.find((entry) => entry.cost === undefined)!;
    const answered = accept(
      first,
      command('answerStory', { instanceId: letter!.instanceId, optionId: option.id }),
    ).state;
    return advanceTo(answered, 3 * YEAR + 43 * DAY).state;
  },
  // A Academia no Ano 2: um costume em vigor, um já trocado, outra lição em curso e os serões abertos.
  academy: () => {
    const lesson = (state: GameState, lessonId: string) => {
      const asked = accept(state, command('startLesson', { lessonId })).state;
      return advanceTo(asked, asked.academy.active!.endsAtMs).state;
    };
    const start = gameAt(
      2 * YEAR + 20 * DAY,
      (draft) => {
        roomy(draft);
        draft.settlement.buildings.academy = 1;
        draft.settlement.buildings.townHall = 5;
        draft.settlement.resources.gold = 20_000_000;
        for (let i = 0; i < 2; i += 1) addHero(draft, {});
        draft.academy.learned = [{ id: 'evenings', year: 2, sinceMs: 2 * YEAR, untilMs: null }];
      },
      'fixture-academy',
    );
    const swapped = lesson(lesson(start, 'ditches'), 'cellars');
    const winter = advanceTo(swapped, 2 * YEAR + 80 * DAY).state;
    winter.academy.learned[1]!.year = 2;
    return accept(winter, command('startLesson', { lessonId: 'commonPot' })).state;
  },
  // Primavera e verão no Ano 2: a conta das Famílias aberta e a Companhia no meio do Cerco.
  customs: () => {
    const siege = readySiege('lord', 1, 2);
    siege.settlement.buildings.academy = 1;
    siege.army.units.archer -= 5;
    siege.army.units.swordsman += 5;
    siege.army.formations[0]!.posts.center.front = { unit: 'swordsman', count: 5 };
    siege.academy = {
      active: null,
      learned: [
        { id: 'families', year: 2, sinceMs: YEAR, untilMs: null },
        { id: 'company', year: 2, sinceMs: YEAR + 1, untilMs: null },
      ],
      evenings: null,
      families: 3,
      company: { hired: 20, left: 20 },
    };
    return advanceTo(siege, siege.siege!.atMs + MINUTE).state;
  },
  // A primeira noite no meio: a mula à espera, a luz respondida e Brígida ainda por chegar.
  'first-night': () => {
    const born = createInitialState('fixture-first-night', { ...settings, firstNight: true });
    const say = (state: GameState, scene: string, optionId: string) =>
      accept(state, command('answerFirstNight', { scene, optionId })).state;
    const lit = advanceTo(say(born, 'stake', 'road'), 20 * MINUTE).state;
    return advanceTo(say(lit, 'light', 'send'), HOUR).state;
  },
  // Quem sumiu no Rápido: portões fechados, ataques que deram meia-volta e o inverno sem Cerco.
  gates: () => {
    const born = createInitialState('fixture-gates', { ...settings, timeScale: 3, gates: true });
    return advanceTo(born, 80 * DAY).state;
  },
  outposts: () => {
    const started = accept(outpostYard(), command('claimOutpost', { hex: '-3,0' })).state;
    const producing = advanceTo(started, 45 * MINUTE + 1234).state;
    return accept(producing, command('claimOutpost', { hex: '1,0' })).state;
  },
  'iron-ridge': () =>
    createInitialState('fixture-iron-ridge', { ...settings, scenario: 'ironRidge' }),
  'vows-active': () => {
    const state = gameAt(0);
    state.settlement.buildings.townHall = 8;
    state.settlement.buildings.palisade = 6;
    state.settlement.wall.hp = wallFullHp(6);
    state.settlement.workers.farm = 2;
    state.settlement.workers.lumberMill = 1;
    return accept(state, command('takeVows', { vows: [...VOW_IDS] })).state;
  },
  'vows-next-year': () => {
    const state = readySiege('lord', 3);
    state.vows.taken = ['scarceFood'];
    state.vows.closesAtMs = 0;
    state.settlement.buildings.watchtower = 0;
    state.settlement.wall.hp = { left: 0, center: 0, right: 0 };
    for (const unit of Object.keys(state.army.units) as (keyof typeof state.army.units)[])
      state.army.units[unit] = 0;
    const ended = advanceTo(state, state.siege!.atMs).state;
    return accept(ended, command('takeVows', { vows: ['noWalls', 'mortalHeroes'] })).state;
  },
  trolls: () => {
    const state = gameAt(YEAR + AUTUMN, undefined, 'trolls-1');
    state.settlement.buildings.watchtower = 5;
    settleHordeTiles(state, state.lastProcessedAt, []);
    revealOmen(state, state.horde.wavePlan!.waves[1]!, state.lastProcessedAt, []);
    return state;
  },
  'horde-previous-year': () => {
    const state = gameAt(YEAR + 1);
    state.horde.previousYearFormation = { total: 19, byUnit: { archer: 17, spearman: 2 } };
    return state;
  },
  relics: () => {
    const state = gameAt(SUMMER);
    state.settlement.buildings.townHall = 5;
    state.settlement.buildings.chapel = 3;
    state.settlement.relics = [
      { defId: 'oakHeart', placed: true, effectiveFromMs: SUMMER },
      { defId: 'hermitsLamp', placed: true, effectiveFromMs: SUMMER + DAY },
      { defId: 'saltStone', placed: false, effectiveFromMs: null },
    ];
    return state;
  },
  chapel: () => {
    const state = newGame();
    state.settlement.buildings.townHall = 5;
    state.settlement.buildings.chapel = 1;
    return state;
  },
  // V4H-T1.4: janela da caçada viva, com a continuação já agendada.
  'white-wolf-window': () => {
    const start = gameAt(AUTUMN + 1234);
    quietCouncil(start);
    quietHorde(start);
    start.settlement.buildings.guild = 1;
    addHero(start);
    const seated = dealt(start, 'whiteWolf').state;
    return accept(
      seated,
      command('answerCard', {
        instanceId: seated.council.pending[0]!.instanceId,
        optionId: 'hunt',
      }),
    ).state;
  },
  'siege-ended': () => {
    const state = readySiege();
    return advanceTo(state, state.siege!.atMs + 2 * HOUR).state;
  },
  'siege-scheduled': () => readySiege(),
  'siege-between-waves': () => {
    const state = readySiege();
    return advanceTo(state, state.siege!.atMs).state;
  },
  'campaign-marching': () =>
    accept(campaignYard(), command('attackCamp', { formationId: 'formation-1' })).state,
  'campaign-returning': () => {
    const state = accept(
      campaignYard(),
      command('attackCamp', { formationId: 'formation-1' }),
    ).state;
    return advanceTo(state, state.army.campaign!.battleAtMs).state;
  },
  'campaign-defeated': () => {
    const state = accept(
      campaignYard(0, false),
      command('attackCamp', { formationId: 'formation-1' }),
    ).state;
    return advanceTo(state, state.army.campaign!.battleAtMs).state;
  },
  'market-council-effects': () => {
    const start = dealt(marketDayScenario(), 'royalCaravan').state;
    return play(start, [
      command('answerCard', {
        instanceId: start.council.pending[0]!.instanceId,
        optionId: 'hospitality',
      }),
    ]).state;
  },
  'council-risk': () => {
    const start = dealt(
      gameAt(SUMMER + DAY / 3, (state) => {
        state.settlement.resources.food = 400_000;
        state.settlement.workers.farm = 3;
      }),
      'fieldBlight',
    ).state;
    return play(start, [
      command('answerCard', { instanceId: start.council.pending[0]!.instanceId, optionId: 'pray' }),
    ]).state;
  },
  'council-encounters': () => {
    const start = tavernBusyScenario();
    const recruiter = dealt(start, 'passingRecruiter');
    const paid = play(recruiter.state, [
      command('answerCard', { instanceId: recruiter.instanceId, optionId: 'pay' }),
    ]).state;
    const debt = dealt(paid, 'gamblingDebt');
    const left = play(debt.state, [
      command('answerCard', { instanceId: debt.instanceId, optionId: 'leave' }),
    ]).state;
    return dealt(left, 'squareDuel').state;
  },
  'vigil-fixed-offset': () =>
    createInitialState('fixture-vigil-fixed-offset', {
      ...settings,
      vigilHourLocal: 3,
      realOriginMs: 1_792_100_123_456,
      vigil: { hourLocal: 3, utcOffsetMinutes: -180, timezoneResolved: true },
    }),
  'horde-omens-vague': () => omensScenario(1),
  'horde-omens-partial': () => omensScenario(3),
  'horde-omens-exact': () => omensScenario(5),
  // Feudo recém-criado: ninguém deu ordem nenhuma.
  fresh: () => newGame('fixture-fresh'),

  // Obra em curso, duas planejadas e dois aldeões a caminho, no meio de um trecho de produção.
  construction: () =>
    play(newGame('fixture-construction'), [
      command('setWorkers', { building: 'farm', count: 2 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      command('setWorkers', { building: 'quarry', count: 1 }),
      command('startConstruction', { building: 'housing' }),
      command('planConstruction', { building: 'farm' }),
      command('planConstruction', { building: 'lumberMill' }),
      command('recruitVillagers', { quantity: 2 }),
      { at: 2 * MINUTE + 7_321 },
    ]).state,

  // Fome: ninguém na Fazenda, a última comida gasta em um recruta, a fila congelada.
  famine: () =>
    play(newGame('fixture-famine'), [
      command('setWorkers', { building: 'lumberMill', count: 3 }),
      command('setWorkers', { building: 'quarry', count: 2 }),
      command('startConstruction', { building: 'housing' }),
      { at: 25 * HOUR + 54 * MINUTE },
      command('recruitVillagers', { quantity: 1 }),
      { at: 41 * HOUR + 13 * MINUTE },
    ]).state,

  // Fome longa no ritmo Rápido, em Senhor: um feudo grande sem lavradores, com a despensa vazia
  // desde o primeiro dia, parado no meio de um dia de jogo depois de quase dois dias de jogo de
  // fome. Parte do povo já desertou e ainda há gente acima do piso.
  'famine-3x': () => {
    const start = createInitialState('fixture-famine-3x', { ...settings, timeScale: 3 });
    start.settlement.population.villagers = 40;
    start.settlement.resources.food = 20_000;
    return play(start, [
      command('setWorkers', { building: 'lumberMill', count: 3 }),
      { at: 46 * HOUR + 17 * MINUTE + 3_210 },
    ]).state;
  },

  // Fome no ritmo Tranquilo, em Rei de Ferro: a despensa vazia há mais de quatro dias de jogo,
  // no meio de um dia, com o povo ainda inteiro.
  'famine-half': () => {
    const start = createInitialState('fixture-famine-half', {
      ...settings,
      difficulty: 'ironKing',
      timeScale: 0.5,
    });
    start.settlement.population.villagers = 12;
    start.settlement.resources.food = 20_000;
    return play(start, [
      command('setWorkers', { building: 'lumberMill', count: 3 }),
      { at: 9 * HOUR + 40 * MINUTE + 1_111 },
    ]).state;
  },

  // A fome que reabriu dentro da janela (ADR 0016, item 3): depois de dois desertores, todos
  // vão à Fazenda e voltam, em duas ordens seguidas. A fome continua com o que já tinha durado
  // (`carriedMs`) e com os desertores já cobrados. No meio de um dia de jogo.
  'famine-resumed': () => {
    const start = createInitialState('fixture-famine-resumed', settings);
    start.settlement.population.villagers = 14;
    start.settlement.resources.food = 20_000;
    return play(start, [
      { at: 17 * HOUR + 13 * MINUTE },
      command('setWorkers', { building: 'farm', count: 8 }),
      command('setWorkers', { building: 'farm', count: 0 }),
      { at: 17 * HOUR + 31 * MINUTE + 2_222 },
    ]).state;
  },

  // A fome que acabou há pouco: os lavradores foram postos na Fazenda e ficaram. O registro da
  // última fome (`lastFamine`) está no estado, ainda dentro da janela em que uma fome que
  // reabrisse seria a mesma.
  'famine-ended': () => {
    const start = createInitialState('fixture-famine-ended', settings);
    start.settlement.population.villagers = 14;
    start.settlement.resources.food = 20_000;
    return play(start, [
      { at: 17 * HOUR + 13 * MINUTE },
      command('setWorkers', { building: 'farm', count: 8 }),
      { at: 17 * HOUR + 31 * MINUTE + 2_222 },
    ]).state;
  },

  // Frio: a madeira inteira gasta em uma obra na primavera, ninguém na Serraria, e o inverno
  // chega. O frio abre na virada; um aldeão foi chamado no meio dele.
  cold: () =>
    play(newGame('fixture-cold'), [
      command('setWorkers', { building: 'farm', count: 5 }),
      command('startConstruction', { building: 'quarry' }),
      { at: 72 * DAY + 5 * HOUR + 13 * MINUTE },
      command('recruitVillagers', { quantity: 1 }),
      { at: 72 * DAY + 5 * HOUR + 19 * MINUTE + 4_321 },
    ]).state,

  // Armazenamento: o Celeiro erguido e cheio, o Armazém em obra e desperdício ainda não
  // relatado, no meio de um dia. Em Rei de Ferro, para o fator da dificuldade entrar no limite.
  storage: () =>
    play(createInitialState('fixture-storage', { ...settings, difficulty: 'ironKing' }), [
      command('setWorkers', { building: 'farm', count: 2 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      command('setWorkers', { building: 'quarry', count: 1 }),
      { at: 20 * HOUR },
      command('startConstruction', { building: 'townHall' }),
      { at: 24 * HOUR },
      command('startConstruction', { building: 'granary' }),
      { at: 71 * HOUR },
      command('startConstruction', { building: 'warehouse' }),
      { at: 71 * HOUR + 3 * MINUTE + 1_234 },
    ]).state,

  // Filas e planejadas: o Salão no nível 4 com as duas filas ocupadas, e três planejadas na
  // lista: uma automática que espera a obra anterior do mesmo edifício, uma manual e uma
  // automática que espera recurso. No ritmo Rápido, no meio de um trecho de produção.
  queues: () =>
    play(
      (() => {
        const start = createInitialState('fixture-queues', { ...settings, timeScale: 3 });
        start.settlement.buildings.townHall = 4;
        start.settlement.buildings.warehouse = 2;
        start.settlement.resources = {
          food: 400_000,
          wood: 420_000,
          stone: 300_000,
          gold: 90_000,
          iron: 0,
        };
        return start;
      })(),
      [
        command('setWorkers', { building: 'farm', count: 2 }),
        command('setWorkers', { building: 'lumberMill', count: 2 }),
        command('setWorkers', { building: 'goldMine', count: 1 }),
        command('startConstruction', { building: 'lumberMill' }),
        command('startConstruction', { building: 'goldMine' }),
        command('planConstruction', { building: 'lumberMill', autoStart: true }),
        command('planConstruction', { building: 'housing' }),
        command('planConstruction', { building: 'townHall', autoStart: true }),
        { at: 3 * MINUTE + 4_567 },
      ],
    ).state,

  // Ofícios: um edifício com gente em adaptação e experiência pela metade, outro dominado (com
  // o ano em que foi), outro com gente de menos e uma leva mais nova, e outro vazio, perdendo
  // a experiência. No meio de um dia de jogo e de um trecho de produção.
  crafts: () => {
    const state = craftScenario();
    return advanceTo(state, state.lastProcessedAt + 7 * MINUTE + 2_345).state;
  },

  // Moral: o feudo orgulhoso, com um efeito temporário ainda na lista, a moral longe da base
  // e o fluxo de sorteios `morale` já usado. No meio de um dia de jogo.
  morale: () => proudScenario(),

  // O Conselho no fim de uma cadeia que ninguém acompanhou, no ritmo Rápido: a carta roteirizada
  // da estrangeira na mesa, sem resposta, o desfecho agendado como continuação, uma carta
  // expirada no ano, três flags e o fluxo de sorteios `council` já usado. No meio de um dia de
  // jogo.
  council: () => councilScenario(47 * DAY + 30 * MINUTE + 1_234),

  // O Conselho logo depois de uma escolha que esconde um efeito: a mesa vazia e o efeito à
  // espera da virada de dia dele.
  'council-hidden': () => councilScenario(5 * DAY + 13 * MINUTE + 4_321),

  // A Ameaça: a Torre de Vigia erguida a tempo de os vigias contarem a Ameaça passando dos 40,
  // a obra do nível 2 em curso, o covil ativo e a incursão do roteiro ainda por vir, sem aviso
  // (os uivos já soaram). No meio de um dia de jogo, com cartas do Conselho na mesa.
  threat: () =>
    play(
      (() => {
        const start = createInitialState('fixture-threat', settings);
        start.settlement.buildings.townHall = 2;
        start.settlement.resources = {
          food: 400_000,
          wood: 400_000,
          stone: 400_000,
          gold: 200_000,
          iron: 0,
        };
        return start;
      })(),
      [
        command('setWorkers', { building: 'farm', count: 3 }),
        command('setWorkers', { building: 'quarry', count: 2 }),
        command('startConstruction', { building: 'watchtower' }),
        { at: 9 * DAY + 20 * MINUTE },
        command('startConstruction', { building: 'watchtower' }),
        { at: 9 * DAY + 23 * MINUTE + 2_345 },
      ],
    ).state,

  // A Paliçada: prometida aos aldeões, erguida e mostrada no prazo. A cadeia fechou: ficaram a
  // flag da promessa cumprida e o efeito de moral dela. A obra do nível 2 está em curso, no
  // meio de um dia de jogo.
  palisade: () => {
    const start = createInitialState('fixture-palisade', settings);
    start.settlement.buildings = { ...start.settlement.buildings, townHall: 3, warehouse: 1 };
    start.settlement.resources = {
      food: 400_000,
      wood: 700_000,
      stone: 300_000,
      gold: 200_000,
      iron: 0,
    };
    const plea = dealt(start, 'palisadePromisePlea');
    const promised = play(plea.state, [
      command('setWorkers', { building: 'farm', count: 3 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      command('answerCard', { instanceId: plea.instanceId, optionId: 'promise' }),
      command('startConstruction', { building: 'palisade' }),
      { at: 4 * DAY + 5 * MINUTE },
    ]).state;
    const deadline = promised.council.pending.find(
      (entry) => entry.cardId === 'palisadePromiseDeadline',
    );
    return play(promised, [
      command('answerCard', { instanceId: deadline?.instanceId ?? '', optionId: 'show' }),
      command('startConstruction', { building: 'palisade' }),
      { at: 4 * DAY + 11 * MINUTE + 3_456 },
    ]).state;
  },

  // A incursão sofrida: os lobos do roteiro acabaram de passar por um feudo com Torre e sem
  // Paliçada, com todos no ofício. Um lavrador ferido (com o edifício a que volta), o termo de
  // moral da incursão, a Ameaça já derrubada e a contagem em `stats`. No meio do dia do ataque.
  raid: () => {
    const start = createInitialState('fixture-raid', settings);
    start.settlement.buildings = { ...start.settlement.buildings, townHall: 2, watchtower: 1 };
    return play(start, [
      command('setWorkers', { building: 'farm', count: 3 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      { at: 15 * DAY + 13 * MINUTE + 5_432 },
    ]).state;
  },

  // A incursão à vista: o mesmo feudo, dias depois, com a Paliçada erguida e uma incursão que
  // a Ameaça sorteou já anunciada pelos vigias (`announcedAtMs`). O fluxo `horde` do gerador
  // foi usado. O cenário anda de meia em meia hora de jogo até o alarme soar.
  'raid-announced': () => {
    const start = createInitialState('fixture-raid-announced', settings);
    start.settlement.buildings = {
      ...start.settlement.buildings,
      townHall: 3,
      watchtower: 2,
      palisade: 1,
    };
    let { state } = play(start, [
      command('setWorkers', { building: 'farm', count: 3 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      { at: 15 * DAY + 7 * MINUTE },
    ]);
    const sighted = (current: GameState) =>
      current.horde.scheduledRaids.some(
        (entry) => entry.kind === 'threat' && entry.announcedAtMs !== null,
      );
    while (!sighted(state) && state.lastProcessedAt < YEAR) {
      state = advanceTo(state, state.lastProcessedAt + 30 * MINUTE).state;
    }
    return state;
  },

  // Os quatro primeiros objetivos concluídos.
  objectives: () => objectivesScenario().state,

  // O cenário roteirizado de 7 dias reais: ano 2, feudo renomeado, estoque de uma semana.
  'week-scripted': () => runWeekScenario().state,

  // Uma partida da v0.1 que a migração já alcançou, no ritmo da produção: o feudo do bot (ano 4,
  // estoque alto), migrado e jogado por mais cinco dias de jogo. A fronteira ficou para trás;
  // há obra em curso, uma planejada e um recruta a caminho.
  'migrated-3x': () => {
    const migrated = migrateState(frozenState('state-v1-week-bot-3x'), { timeScale: 3 });
    return play(migrated, [
      // As Habitações estavam cheias e presas ao Salão: primeiro a obra que abre o caminho.
      command('startConstruction', { building: 'townHall' }),
      { at: migrated.lastProcessedAt + 5 * DAY + 4 * MINUTE },
      command('setWorkers', { building: 'lumberMill', count: 9 }),
      command('setWorkers', { building: 'farm', count: 8 }),
      command('recruitVillagers', { quantity: 2 }),
      command('startConstruction', { building: 'housing' }),
      command('planConstruction', { building: 'farm' }),
      { at: migrated.lastProcessedAt + 5 * DAY + 37 * MINUTE },
      command('startConstruction', { building: 'lumberMill' }),
      { at: migrated.lastProcessedAt + 5 * DAY + 37 * MINUTE + 11_003 },
    ]).state;
  },

  // Uma partida em Camponês que a migração alcançou no ano 3, no ritmo Rápido, com a comida e a
  // madeira muito acima do limite que os depósitos trouxeram depois (o estoque herdado fica como
  // está e não recebe produção). Jogada por mais oito dias de jogo: um lenhador vai à Pedreira,
  // o Salão entra em obra e um recruta está a caminho, no meio de um trecho de produção.
  'migrated-peasant-3x': () => {
    const migrated = migrateState(frozenState('state-v2-peasant-3x'), { timeScale: 3 });
    return play(migrated, [
      command('setWorkers', { building: 'lumberMill', count: 1 }),
      command('setWorkers', { building: 'quarry', count: 1 }),
      { at: migrated.lastProcessedAt + 8 * DAY + 9 * MINUTE },
      command('startConstruction', { building: 'townHall' }),
      command('recruitVillagers', { quantity: 1 }),
      { at: migrated.lastProcessedAt + 8 * DAY + 9 * MINUTE + 2_719 },
    ]).state;
  },

  // Uma partida em Rei de Ferro no ritmo Tranquilo que a migração alcançou nos primeiros
  // minutos, com a obra, a planejada e o recruta que trazia, e que seguiu por seis dias de jogo
  // (um lenhador posto na Serraria no fim): a fronteira ficou para trás, e os prazos de tempo
  // real contaram no ritmo que não é inteiro.
  'migrated-iron-king-half': () => {
    const migrated = migrateState(frozenState('state-v2-iron-king-half'), { timeScale: 0.5 });
    return play(migrated, [
      { at: migrated.lastProcessedAt + 6 * DAY + 21 * MINUTE },
      command('setWorkers', { building: 'lumberMill', count: 1 }),
      { at: migrated.lastProcessedAt + 6 * DAY + 21 * MINUTE + 40_507 },
    ]).state;
  },

  // Rei de Ferro no ritmo Tranquilo, o único que não é inteiro: primeiras ordens, no meio de um
  // trecho de produção.
  'iron-king-half': () =>
    play(
      createInitialState('fixture-iron-king-half', {
        ...settings,
        difficulty: 'ironKing',
        timeScale: 0.5,
      }),
      [
        command('setWorkers', { building: 'farm', count: 3 }),
        command('setWorkers', { building: 'quarry', count: 2 }),
        command('startConstruction', { building: 'housing' }),
        command('planConstruction', { building: 'lumberMill' }),
        command('recruitVillagers', { quantity: 1 }),
        { at: MINUTE + 59_003 },
      ],
    ).state,

  // Camponês no ritmo Rápido, nascido nesta versão (sem fronteira) e já no ano 3: é a partida
  // criada entre duas publicações, que a migração seguinte encontra longe do começo.
  'peasant-3x': () =>
    play(
      createInitialState('fixture-peasant-3x', {
        ...settings,
        difficulty: 'peasant',
        timeScale: 3,
      }),
      [
        command('setWorkers', { building: 'farm', count: 3 }),
        command('setWorkers', { building: 'lumberMill', count: 2 }),
        command('startConstruction', { building: 'housing' }),
        { at: 2 * YEAR + 5 * DAY + 13 * MINUTE + 777 },
        command('planConstruction', { building: 'farm' }),
      ],
    ).state,

  // A guilda com o soldo em dia, no ritmo Rápido: três heróis (uma Leal; uma de nível 2, com
  // dois traços), dois mineiros que cobrem o soldo e o resto do ouro no meio de um trecho.
  guild: () =>
    play(heroesStart('fixture-guild', 250_000, { timeScale: 3 }), [
      command('setWorkers', { building: 'farm', count: 3 }),
      command('setWorkers', { building: 'goldMine', count: 2 }),
      { at: 5 * DAY + 7 * MINUTE + 1_234 },
    ]).state,

  // O herói prometido por uma carta, ainda a caminho (`guild.arriving`), em Rei de Ferro.
  'hero-promised': () => heroPromisedScenario(),

  // O soldo em atraso que já cobrou um herói: aberto, com um Descontente, uma Leal que fica e
  // o contador de identidades à frente da lista.
  'wage-arrears': () => wageArrearsScenario(),

  // O atraso que fechou há 18 minutos de jogo, com 3 de ouro que chegaram: o registro do último
  // atraso guarda quando fechou, quanto durou e o herói cobrado, e ninguém está Descontente.
  'wage-arrears-ended': () => wageArrearsPaid(3_000, 18 * MINUTE),

  // O atraso que reabriu dentro da janela: os 3 de ouro pagaram 45 minutos de jogo de dois
  // heróis, e o atraso continua de onde parou, com a duração e o herói cobrado que trazia.
  'wage-arrears-resumed': () => wageArrearsPaid(3_000, 46 * MINUTE),

  // A Taverna aberta há pouco (V3C-T2), no ritmo 3: o edifício no nível 1, os dois primeiros
  // candidatos, a rotação marcada, o fluxo `tavern` e o contador `ids.offer` em uso.
  tavern: () => tavernOpenScenario(),

  // A Taverna cheia e em festa: um herói contratado com o desconto de uma Carismática, o
  // festival em curso (com o efeito de moral e o instante em que foi dado) e a segunda lista de
  // candidatos na mesa.
  'tavern-busy': () => tavernBusyScenario(),

  // As expedições (V3D-T1). Em viagem: a Guilda no nível 1, erguida por uma obra, uma equipe no
  // meio do primeiro nó, no verão, com o fator de duração fixado e sem fluxo de sorteio ainda.
  expedition: () => expeditionTravelingScenario(),

  // Parada na encruzilhada: o prazo da Postura marcado, o fluxo `expedition:<id>` em uso, e o
  // relatório de uma Patrulha que já voltou (com o fluxo dela apagado).
  'expedition-crossroads': () => expeditionCrossroadsScenario(),

  // Duas de uma vez, em Rei de Ferro no ritmo 0,5: uma voltando com o saque, depois de a
  // Postura decidir e de um nó com dificuldade; a outra, no primeiro nó.
  'expedition-returning': () => expeditionReturningScenario(),

  // Os desfechos (versão 18). Uma heroína em recuperação no feudo, com o prazo de sarar
  // marcado, a experiência do Revés, um item equipado em outro herói e um no arsenal.
  'hero-injured': () => heroInjuredScenario(),

  // Um herói em cativeiro, com o item que levava, depois de um Desastre nas Ruínas reveladas.
  'hero-captured': () => heroCapturedScenario(),

  // O Covil de Lobos limpo, com a Torre: o tile inativo e a Ameaça depois da queda.
  'den-cleared': () => denClearedScenario(),

  // O Mercado (versão 21) no dia em que fica pronto: os preços na base, sem dia de cotação e
  // sem o fluxo `market`, uma venda feita e a obra do nível 2 em curso.
  'market-opening': () => marketOpeningScenario(),

  // O Mercado em dia de feira, no outono e no ritmo 3: os preços longe da base, o de ontem
  // guardado, o fluxo `market` em uso e o volume de hoje em parte gasto, na compra e na venda.
  market: () => marketDayScenario(),

  // Uma caravana sem escolta na estrada (versão 22), com o Mercado no nível 2 e a Torre no 1:
  // a carga fora do estoque, o preço fixado, o dia já virado uma vez no caminho, e nenhum fluxo
  // `caravan:<id>` (ele só nasce na chegada).
  caravan: () => caravanScenario(),

  // Duas caravanas na estrada, no ritmo 3, com o Mercado no nível 4: uma com Edda de escolta
  // (o herói em `escort`, com o soldo correndo) e outra sem ninguém.
  'caravan-escort': () => caravanEscortScenario(),

  // Os Mestres (versão 23): Odo na Pedreira, já dando o bônus, e Berta na Fazenda, ainda em
  // adaptação, com o prazo dela na linha do tempo.
  masters: () => mastersScenario(),

  // Um Mestre à porta, no ritmo 3: as casas cheias, Gil à espera de vaga, Odo no feudo sem
  // edifício, e a obra das Habitações que abre a vaga em curso.
  'master-waiting': () => masterWaitingScenario(),

  // A forja em curso (V4B-T2), no ritmo 3: o Ferreiro no nível 2, duas armas já entregues no
  // estoque e um lote de quatro a meio caminho, com o ferro e a madeira dele já cobrados. É o
  // retrato que a migração da forja (V4B-T3: o lote ganha o tipo) precisa encontrar.
  'smithy-forging': () =>
    play(
      smithyStall(0, () => {}, { level: 2, seed: 'fixture-smithy-forging', timeScale: 3 }),
      [
        command('forgeWeapons', { amount: 2 }),
        { at: 20 * MINUTE },
        command('forgeWeapons', { amount: 4 }),
        { at: 31 * MINUTE + 987 },
      ],
    ).state,

  // As casas cheias (V4C-T1.1; os soldados mudam as contas de quem mora e de quem come): o Salão
  // no nível 4, o povo igual à capacidade habitacional, a Fazenda e o Ferreiro de pé e o ferro
  // no estoque, no meio de um trecho de produção. É o feudo que o Quartel vai encontrar.
  'housing-full': () => {
    const start = createInitialState('fixture-housing-full', settings);
    start.settlement.buildings.townHall = 4;
    start.settlement.buildings.smithy = 1;
    start.settlement.buildings.farm = 2;
    start.settlement.resources.iron = 30_000;
    start.settlement.population.villagers = housingCapacity(start);
    return play(start, [
      command('setWorkers', { building: 'farm', count: 6 }),
      command('setWorkers', { building: 'lumberMill', count: 2 }),
      { at: 5 * HOUR + 12 * MINUTE + 777 },
    ]).state;
  },

  // A fome aberta com o Salão no nível 4 e o Ferreiro (V4C-T1.1): o feudo que treinaria soldados
  // sem ter com o que os alimentar. Gente acima do piso, a despensa vazia, as casas cheias.
  'famine-smithy': () => {
    const start = createInitialState('fixture-famine-smithy', { ...settings, timeScale: 3 });
    start.settlement.buildings.townHall = 4;
    start.settlement.buildings.smithy = 1;
    start.settlement.population.villagers = housingCapacity(start);
    start.settlement.resources.food = 15_000;
    return play(start, [
      command('setWorkers', { building: 'lumberMill', count: 3 }),
      { at: 9 * HOUR + 20 * MINUTE + 321 },
    ]).state;
  },

  // O Armazém no limite da madeira e da pedra (V4B-T1.1, antes do ferro dividir o Armazém):
  // erguido no nível 1, com os lenhadores e os canteiros enchendo os dois estoques e o que não
  // cabe já contado como desperdício, no meio de um trecho de produção.
  'warehouse-full': () => {
    const start = createInitialState('fixture-warehouse-full', settings);
    start.settlement.buildings.townHall = 2;
    start.settlement.buildings.warehouse = 1;
    start.settlement.resources.wood = (storageCapacity(start, 'wood') ?? 0) - 4_000;
    start.settlement.resources.stone = (storageCapacity(start, 'stone') ?? 0) - 2_500;
    return play(start, [
      command('setWorkers', { building: 'lumberMill', count: 3 }),
      command('setWorkers', { building: 'quarry', count: 2 }),
      { at: 3 * HOUR + 17 * MINUTE + 4_321 },
    ]).state;
  },

  // Uma partida antiga (o retrato da versão 2 em Rei de Ferro, no ritmo Tranquilo) que a
  // migração alcançou e que, depois, ergueu o Mercado e mandou uma caravana de pedra sem
  // escolta (V4B-T1.1): o Mercado no nível 2, a carga na estrada e o preço fixado.
  'migrated-iron-king-caravan': () => {
    const migrated = migrateState(frozenState('state-v2-iron-king-half'), { timeScale: 0.5 });
    const start = JSON.parse(JSON.stringify(migrated)) as GameState;
    start.settlement.buildings.townHall = 3;
    start.settlement.buildings.market = 2;
    start.settlement.buildings.warehouse = 1;
    start.settlement.resources.stone = 400_000;
    start.settlement.resources.gold = 300_000;
    return play(start, [
      { at: migrated.lastProcessedAt + 2 * DAY + 11 * MINUTE },
      caravanOrder('stone', 150),
      { at: migrated.lastProcessedAt + 2 * DAY + 49 * MINUTE + 3_301 },
    ]).state;
  },
};

describe(`retratos do estado na versão ${CURRENT_SCHEMA_VERSION}`, () => {
  it.each(Object.keys(scenarios))('%s', async (name) => {
    const state = (scenarios[name] as () => GameState)();
    expect(state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    await expect(`${JSON.stringify(state, null, 1)}\n`).toMatchFileSnapshot(
      `./__fixtures__/state-v${CURRENT_SCHEMA_VERSION}-${name}.json`,
    );
  });

  it('os cenários passam pelos estados que uma migração precisa encontrar', () => {
    const built = Object.fromEntries(
      Object.entries(scenarios).map(([name, build]) => [name, build()]),
    ) as Record<keyof typeof scenarios, GameState>;
    const of = (name: string) => built[name] as GameState;
    const all0 = () => Object.values(built);

    expect(of('fresh').lastProcessedAt).toBe(0);
    expect(of('fresh').map.scenario).toBe('standard');
    expect(of('iron-ridge').map.scenario).toBe('ironRidge');
    expect(of('white-wolf-window').map.expeditionUnlocks).toEqual({
      whiteWolfHunt: AUTUMN + 1234 + 6 * DAY,
    });
    expect(of('white-wolf-window').map.discovered).toContain('whiteWolfHunt');
    expect(of('construction').settlement.constructionQueues.some((slot) => slot !== null)).toBe(
      true,
    );
    expect(of('construction').settlement.planned.length).toBeGreaterThanOrEqual(2);
    expect(of('construction').settlement.recruitmentQueue.length).toBeGreaterThan(0);
    expect(
      Object.values(of('construction').settlement.accumulators).some((rest) => rest !== 0),
    ).toBe(true);
    expect(of('famine').settlement.famine).not.toBeNull();
    // V4C-T1.1: as casas cheias e a fome aberta com o Ferreiro de pé.
    expect(of('housing-full').settlement.population.villagers).toBeGreaterThanOrEqual(
      housingCapacity(of('housing-full')) - 1,
    );
    expect(of('housing-full').settlement.buildings.townHall).toBe(4);
    expect(of('famine-smithy').settlement.famine).not.toBeNull();
    expect(of('famine-smithy').settlement.population.villagers).toBeGreaterThan(3);
    expect(of('famine').settlement.recruitmentQueue.length).toBeGreaterThan(0);
    // A fome longa nos outros dois ritmos, com gente acima do piso; a fome retomada, com a
    // duração e os desertores que trazia; e a fome que acabou há pouco, com o registro dela.
    expect(of('famine-3x').settlement.famine).toMatchObject({ carriedMs: 0 });
    expect(of('famine-3x').settlement.population.villagers).toBeGreaterThan(3);
    expect(of('famine-half').settlement.famine?.deserted).toBeGreaterThan(0);
    expect(of('famine-half').settlement.population.villagers).toBeGreaterThan(3);
    const resumed = of('famine-resumed').settlement;
    expect(resumed.famine?.sinceMs).toBe(17 * HOUR + 13 * MINUTE);
    expect(resumed.famine?.carriedMs).toBeGreaterThan(12 * HOUR);
    expect(resumed.famine?.deserted).toBe(2);
    expect(resumed.lastFamine).toBeNull();
    const ended = of('famine-ended').settlement;
    expect(ended.famine).toBeNull();
    expect(ended.lastFamine).toMatchObject({ endedAtMs: 17 * HOUR + 13 * MINUTE, deserted: 2 });
    expect(ended.lastFamine?.lastedMs).toBe(resumed.famine?.carriedMs);
    for (const state of all0()) {
      // Fome aberta e registro de fome acabada nunca andam juntos.
      expect(state.settlement.famine === null || state.settlement.lastFamine === null).toBe(true);
    }
    // O frio aberto no inverno, sem fome, com a madeira em zero e um aldeão a caminho.
    expect(of('cold').settlement.cold).toEqual({ sinceMs: 72 * DAY });
    expect(of('cold').settlement.famine).toBeNull();
    expect(of('cold').settlement.resources.wood).toBe(0);
    expect(of('cold').settlement.recruitmentQueue.length).toBe(1);
    // O armazenamento: um depósito construído, outro em obra, um estoque no limite (800 de
    // comida, em Rei de Ferro) e desperdício no total e no contador que a Crônica ainda não
    // relatou.
    expect(of('storage').settlement.buildings.granary).toBe(1);
    expect(of('storage').settlement.constructionQueues[0]?.building).toBe('warehouse');
    expect(of('storage').settlement.resources.food).toBe(800_000);
    expect(of('storage').stats.wasted_food).toBeGreaterThan(0);
    expect(of('storage').stats.wasted_wood).toBeGreaterThan(0);
    expect(of('storage').settlement.wasted.food).toBeGreaterThan(0);
    expect(of('storage').settlement.wasted.food).toBeLessThan(of('storage').stats.wasted_food ?? 0);
    // As filas e as planejadas: as duas filas com obra, e na lista uma automática de um
    // edifício que está em obras, uma manual e uma automática de outro edifício.
    const queues = of('queues').settlement;
    expect(queues.constructionQueues.map((slot) => slot?.building ?? null)).toEqual([
      'lumberMill',
      'goldMine',
    ]);
    expect(queues.planned).toEqual([
      { building: 'lumberMill', targetLevel: 3, autoStart: true },
      { building: 'housing', targetLevel: 2, autoStart: false },
      { building: 'townHall', targetLevel: 5, autoStart: true },
    ]);
    for (const state of Object.values(built)) {
      expect(state.settlement.constructionQueues).toHaveLength(2);
    }
    // Os ofícios: duas coortes em edifícios diferentes, em ordem de término, experiência em
    // quatro valores diferentes (um deles o máximo, outro com gente de menos) e o ano de uma
    // mestria gravado.
    const crafts = of('crafts').settlement;
    expect(crafts.adaptation.map((cohort) => [cohort.building, cohort.count])).toEqual([
      ['farm', 2],
      ['quarry', 1],
    ]);
    expect(crafts.adaptation.every((cohort) => cohort.untilMs > of('crafts').lastProcessedAt)).toBe(
      true,
    );
    expect(crafts.craftExperience).toEqual({ farm: 40, lumberMill: 100, quarry: 20, goldMine: 16 });
    expect(crafts.craftMasteredYear).toEqual({ farm: 0, lumberMill: 1, quarry: 0, goldMine: 0 });
    expect(crafts.workers.goldMine).toBe(0);
    expect(crafts.workers.quarry).toBeLessThan(crafts.buildings.quarry);
    // E, nos outros cenários, a experiência que os dias de jogo foram deixando.
    expect(of('week-scripted').settlement.craftExperience.farm).toBeGreaterThan(0);
    // A moral: um efeito temporário na lista, a moral acima da base e o fluxo `morale` com os
    // quatro inteiros dele; e, no cenário da fome, a moral no chão e gente a menos.
    const proud = of('morale');
    expect(proud.settlement.moraleEffects).toEqual([
      { id: 'teste:festa', label: 'festa da colheita', amount: 30, untilMs: (24 + 9) * DAY },
    ]);
    expect(proud.settlement.morale).toBe(80);
    expect(proud.rng.morale).toHaveLength(4);
    expect(of('famine').settlement.morale).toBeLessThan(25);
    expect(of('famine').settlement.population.villagers).toBeLessThan(5);
    expect(new Set(all0().map((state) => state.settlement.morale)).size).toBeGreaterThan(2);
    // O Conselho: cada lista do estado dele com alguma coisa dentro, em um cenário ou em outro.
    const council = of('council').council;
    expect(council.pending.map((entry) => entry.cardId)).toEqual(['woundedStranger']);
    expect(of('council').stats['cardsDrawn:woundedStranger']).toBe(1);
    expect(of('council').guild.heroes).toEqual([]);
    expect(council.pending[0]?.expiresAtMs).toBeGreaterThan(of('council').lastProcessedAt);
    expect(council.scheduled).toEqual([
      {
        cardId: 'commonGranaryOutcome',
        atMs: 48 * DAY + 7 * MINUTE,
        previousCardId: 'commonGranaryShare',
        previousOptionId: 'reserve',
        previousInstanceId: 'commonGranaryShare-3',
      },
    ]);
    expect(council.expired).toEqual(['commonGranaryShare-3']);
    expect(Object.keys(council.flags)).toEqual([
      'commonGranary.open',
      'commonGranary.supported',
      'commonGranary.reserved',
    ]);
    expect(council.seenThisYear).toHaveLength(4);
    // Duas audiências gastaram o gerador (o poço e as tábuas); a da estrangeira, não.
    expect(council.nextDrawAtMs).toBe(48 * DAY);
    expect(of('council').rng.council).toHaveLength(4);
    expect(of('council').stats).toMatchObject({ cardsDrawn: 4, cardsAnswered: 2, cardsExpired: 1 });
    const hidden = of('council-hidden').council;
    expect(hidden.pending).toEqual([]);
    expect(hidden.delayed).toEqual([
      { atMs: 6 * DAY, instanceId: 'collapsedWell-1', cardId: 'collapsedWell', optionId: 'wait' },
    ]);
    // A Ameaça: longe do zero, com a Torre erguida e a obra do nível seguinte em curso; e, no
    // cenário de 7 dias, na marca dos 70, com a Torre no teto desta versão.
    const threat = of('threat');
    expect(threat.map).toEqual({
      radius: 5,
      scenario: 'standard',
      hexes: expect.any(Object),
      tiles: { wolfDen: { type: 'wolfDen', threatActive: true } },
      threat: 18,
      discovered: [],
      expeditionUnlocks: {},
      outposts: [],
    });
    expect(threat.settlement.buildings.watchtower).toBe(1);
    expect(threat.settlement.constructionQueues[0]).toMatchObject({
      building: 'watchtower',
      targetLevel: 2,
    });
    // Os lobos do roteiro ainda por vir, sem aviso: a Torre só os vê uma hora antes.
    expect(threat.horde.scheduledRaids).toEqual([
      {
        id: 'wolvesYear1',
        atMs: 15 * DAY,
        kind: 'scripted',
        enemy: 'wolves',
        size: 'light',
        announcedAtMs: null,
        composition: null,
      },
    ]);
    expect(of('fresh').horde).toEqual(threat.horde);
    // 70 até o estado 32: a composição no fluxo `horde` e as incursões-batalha do roteiro
    // (V4E-T2.4) mudaram a semana.
    // V4G-T1: o ensaio na Vigília muda os sorteios depois dele (balance-v0.4.md §13).
    // V4G-T2.4: a Fortaleza some ao fim do cerco no dia 68 (-4 de Ameaça nos dois dias finais).
    // Terceira junção: catálogo completo e Cerco; medição em balance-v0.4.md §20.
    expect(of('week-scripted').map.threat).toBe(50);
    expect(of('week-scripted').settlement.buildings.watchtower).toBe(2);
    expect(new Set(all0().map((state) => state.map.threat)).size).toBeGreaterThan(3);
    // A Paliçada: erguida, com a obra do nível seguinte em curso e a promessa cumprida gravada;
    // e, no cenário de 7 dias, erguida antes de os aldeões perguntarem por ela.
    const palisade = of('palisade');
    expect(palisade.settlement.buildings.palisade).toBe(1);
    expect(palisade.settlement.constructionQueues[0]).toMatchObject({
      building: 'palisade',
      targetLevel: 2,
    });
    expect(palisade.council.flags).toMatchObject({ 'palisadePromise.kept': true });
    expect(palisade.council.flags).not.toHaveProperty(['palisadePromise.open']);
    expect(palisade.settlement.moraleEffects.length).toBeGreaterThan(0);
    expect(of('week-scripted').settlement.buildings.palisade).toBe(2);
    expect(of('week-scripted').council.flags).toMatchObject({ 'thawBridge.piers': true });
    // As incursões: um ferido com o edifício a que volta, o termo de moral, a contagem e o
    // fluxo `horde`; e, no outro cenário, uma incursão sorteada pela Ameaça e já anunciada.
    const raided = of('raid');
    expect(raided.settlement.injured).toEqual([{ untilMs: 16 * DAY, building: 'farm' }]);
    expect(raided.settlement.workers).toEqual({ farm: 2, lumberMill: 2, quarry: 0, goldMine: 0 });
    expect(raided.settlement.moraleEffects).toEqual([
      { id: 'raid', label: 'Incursão sofrida', amount: -10, untilMs: 17 * DAY },
    ]);
    expect(raided.stats.raids_suffered).toBe(1);
    expect(raided.horde.scheduledRaids).toEqual([]);
    // Os lobos do roteiro a encontraram em 30 e a derrubaram a zero.
    expect(raided.map.threat).toBe(0);
    const sighted = of('raid-announced');
    expect(sighted.horde.scheduledRaids).toHaveLength(1);
    const [incoming] = sighted.horde.scheduledRaids;
    // O tamanho mudou com as incursões-batalha do roteiro (V4E-T2.4); o que importa é a sorteada.
    expect(incoming).toMatchObject({ kind: 'threat', enemy: 'wolves' });
    expect(incoming?.id).toMatch(/^threat-\d+$/);
    expect(incoming?.announcedAtMs).not.toBeNull();
    expect(incoming?.announcedAtMs).toBeLessThanOrEqual(sighted.lastProcessedAt);
    expect(incoming?.atMs).toBeGreaterThan(sighted.lastProcessedAt);
    expect(sighted.rng.horde).toHaveLength(4);
    expect(of('week-scripted').stats).toMatchObject({ raids_suffered: 3, raids_repelled: 6 });
    expect(of('week-scripted').rng.horde).toHaveLength(4);
    // Todo cenário tem a lista de feridos, vazia ou não.
    for (const state of all0()) {
      expect(Array.isArray(state.settlement.injured)).toBe(true);
    }
    // E o cenário de 7 dias passou pelo Conselho de ponta a ponta.
    expect(of('week-scripted').stats.cardsDrawn).toBeGreaterThan(2);
    expect(of('objectives').objectives.completed.length).toBeGreaterThanOrEqual(4);
    expect(of('week-scripted').clock.year).toBeGreaterThan(1);

    // A guilda (V3C-T1): heróis de três classes, com e sem traços, em dois níveis; o soldo em
    // dia; o atraso aberto, com um Descontente e um herói já cobrado; o atraso que fechou; e o
    // que reabriu dentro da janela. O contador de identidades só existe nesses cenários.
    const guild = of('guild');
    expect(
      guild.guild.heroes.map((hero) => [hero.id, hero.name, hero.classId, hero.level]),
    ).toEqual([
      ['hero-1', 'Edda', 'warrior', 1],
      ['hero-2', 'Rolf', 'archer', 1],
      ['hero-3', 'Isolda', 'mage', 2],
    ]);
    expect(guild.guild.heroes.map((hero) => hero.traits)).toEqual([
      ['loyal'],
      ['prudent'],
      ['veteran', 'greedy'],
    ]);
    expect(guild.guild).toMatchObject({ wageArrears: null, lastWageArrears: null });
    expect(guild.ids).toEqual({ outpost: 0, hero: 3 });
    expect(guild.settlement.resources.gold).toBeGreaterThan(0);
    expect(guild.settlement.accumulators.gold).not.toBe(0);
    const arrears = of('wage-arrears').guild;
    const openedAt = 7 * HOUR;
    expect(arrears.wageArrears).toEqual({ sinceMs: openedAt, carriedMs: 0, departed: 1 });
    expect(arrears.lastWageArrears).toBeNull();
    expect(arrears.heroes.map((hero) => [hero.name, hero.discontent])).toEqual([
      ['Edda', false],
      ['Rolf', true],
    ]);
    // A incursão dos lobos virou batalha (V4E-T2.3): a batalha conta em `ids`.
    expect(of('wage-arrears').ids).toEqual({ outpost: 0, hero: 3, battle: 1 });
    expect(of('wage-arrears').settlement.resources.gold).toBe(0);
    const paidAt = of('wage-arrears').lastProcessedAt;
    const settled = of('wage-arrears-ended').guild;
    expect(settled.wageArrears).toBeNull();
    expect(settled.lastWageArrears).toEqual({
      endedAtMs: paidAt,
      lastedMs: paidAt - openedAt,
      departed: 1,
    });
    expect(settled.heroes.map((hero) => hero.discontent)).toEqual([false, false]);
    const reopened = of('wage-arrears-resumed').guild;
    expect(reopened.wageArrears).toEqual({
      sinceMs: paidAt + 45 * MINUTE,
      carriedMs: paidAt - openedAt,
      departed: 1,
    });
    expect(reopened.lastWageArrears).toBeNull();
    for (const state of all0()) {
      // Atraso aberto e registro de atraso fechado nunca andam juntos; sem herói, nenhum dos dois.
      expect(state.guild.wageArrears === null || state.guild.lastWageArrears === null).toBe(true);
      if (state.ids.hero === undefined) {
        expect(state.guild).toMatchObject({ heroes: [], wageArrears: null, lastWageArrears: null });
      }
      // Todo herói tem a forma de tratamento, e toda guilda, a lista dos prometidos.
      expect(Array.isArray(state.guild.arriving)).toBe(true);
      for (const hero of state.guild.heroes) {
        expect(['f', 'm']).toContain(hero.gender);
      }
    }
    // A carta da estrangeira (V3C-T3). O herói que chegou por ela e não por um auxiliar de
    // teste: Edda, no cenário de 7 dias. O herói prometido, a caminho: Rolf, com o ouro da
    // estrangeira no cofre e o efeito de moral valendo, em Rei de Ferro.
    expect(
      of('week-scripted').guild.heroes.map((hero) => [hero.id, hero.name, hero.gender]),
    ).toEqual([['hero-1', 'Edda', 'f']]);
    expect(of('week-scripted').stats['cardsDrawn:woundedStranger']).toBe(1);
    const promised = of('hero-promised');
    expect(promised.settings.difficulty).toBe('ironKing');
    expect(promised.guild.heroes).toEqual([]);
    expect(promised.guild.arriving).toEqual([{ namedHeroId: 'rolf', atMs: 13 * DAY + 7 * MINUTE }]);
    expect(promised.guild.arriving[0]?.atMs).toBeGreaterThan(promised.lastProcessedAt);
    expect(promised.ids).toEqual({ outpost: 0 });
    expect(promised.settlement.moraleEffects.map((effect) => effect.id)).toContain(
      'card:woundedStranger-3',
    );
    expect(promised.council.pending).toEqual([]);
    expect(all0().filter((state) => state.guild.arriving.length > 0)).toHaveLength(1);

    // A Taverna (V3C-T2). Aberta há pouco: dois candidatos com os identificadores do contador,
    // a rotação a 12 dias de jogo da inauguração e o fluxo `tavern` já usado. Cheia e em festa:
    // quem foi contratado, a segunda lista, o festival em curso e o efeito de moral dele.
    const open = of('tavern');
    expect(open.settings.timeScale).toBe(3);
    expect(open.settlement.buildings.tavern).toBe(1);
    expect(open.guild.tavernOffers.map((offer) => offer.offerId)).toEqual(['offer-1', 'offer-2']);
    expect(open.ids).toEqual({ outpost: 0, hero: 1, offer: 2 });
    expect(open.rng.tavern).toHaveLength(4);
    expect(open.guild.tavern).toEqual({
      nextRotationAtMs: 13 * DAY + 3 * HOUR + 15 * MINUTE + 12 * DAY,
      festival: null,
      lastFestivalAtMs: null,
      extraOffer: false,
    });
    const busy = of('tavern-busy');
    expect(busy.guild.heroes.map((hero) => hero.id)).toEqual(['hero-1', 'hero-2']);
    expect(busy.guild.tavernOffers.map((offer) => offer.offerId)).toEqual(['offer-3', 'offer-4']);
    expect(busy.ids).toEqual({ outpost: 0, hero: 2, offer: 4 });
    const opened = 30 * DAY + HOUR + 15 * MINUTE;
    expect(busy.guild.tavern).toEqual({
      nextRotationAtMs: opened + 24 * DAY,
      festival: { untilMs: opened + 12 * DAY },
      lastFestivalAtMs: opened,
      extraOffer: false,
    });
    expect(busy.settlement.moraleEffects.map((effect) => effect.id)).toEqual(['festival']);
    const encounters = of('council-encounters');
    expect(encounters.guild.tavern.extraOffer).toBe(true);
    expect(encounters.council.delayed[0]?.heroes).toHaveLength(1);
    expect(encounters.council.pending[0]?.heroes).toHaveLength(2);
    // Nos outros retratos a Taverna não existe: nenhum candidato, nenhuma rotação, nenhum fluxo.
    const withTavern = all0().filter((state) => state.settlement.buildings.tavern > 0);
    expect(withTavern).toHaveLength(3);
    for (const state of all0().filter((entry) => entry.settlement.buildings.tavern === 0)) {
      expect(state.guild.tavernOffers).toEqual([]);
      expect(state.guild.tavern.nextRotationAtMs).toBeNull();
      expect(state.rng.tavern).toBeUndefined();
    }

    // As expedições (V3D-T1). Em viagem: a Guilda erguida por uma obra, Edda fora, o fator do
    // verão fixado, o fim do nó marcado e nenhum fluxo de sorteio ainda.
    const traveling = of('expedition');
    expect(traveling.settings.timeScale).toBe(3);
    expect(traveling.settlement.buildings.guild).toBe(1);
    expect(traveling.guild.heroes.map((hero) => hero.status)).toEqual(['expedition', 'idle']);
    expect(traveling.guild.expeditions).toHaveLength(1);
    expect(traveling.guild.expeditions[0]).toMatchObject({
      id: 'expedition-1',
      modelId: 'patrol',
      posture: 'bold',
      durationFactor: { num: 17, den: 20 },
      status: 'traveling',
      crossroads: null,
      log: [],
    });
    expect(traveling.guild.expeditions[0]?.nodeEndsAtMs).toBeGreaterThan(traveling.lastProcessedAt);
    expect(traveling.ids).toEqual({ outpost: 0, hero: 2, expedition: 1 });
    expect(Object.keys(traveling.rng).filter((key) => key.startsWith('expedition:'))).toEqual([]);
    // Na encruzilhada: o prazo de 12 h reais marcado, o fluxo da expedição em uso, o relatório
    // de uma Patrulha que já voltou e o fluxo dela apagado.
    const waiting = of('expedition-crossroads');
    expect(waiting.settings.timeScale).toBe(1);
    expect(waiting.guild.expeditions).toHaveLength(1);
    const [stopped] = waiting.guild.expeditions;
    expect(stopped).toMatchObject({
      id: 'expedition-2',
      modelId: 'oldForest',
      heroIds: ['hero-1', 'hero-2'],
      posture: 'balanced',
      status: 'atCrossroads',
      nodeEndsAtMs: null,
    });
    expect(stopped?.log).toHaveLength(1);
    expect((stopped?.crossroads?.decidesAtMs ?? 0) - waiting.lastProcessedAt).toBe(
      12 * HOUR - 40 * MINUTE - 2_345,
    );
    expect(Object.keys(waiting.rng).filter((key) => key.includes(':'))).toEqual([
      'expedition:expedition-2',
    ]);
    expect(waiting.guild.reports.map((report) => report.expeditionId)).toEqual(['expedition-1']);
    expect(waiting.guild.reports[0]?.heroNames).toEqual(['Rolf']);
    expect(waiting.ids).toEqual({ outpost: 0, hero: 2, expedition: 2 });
    // Voltando: duas de uma vez em Rei de Ferro no ritmo 0,5, com a Guilda no nível 2. A da
    // Floresta passou pela encruzilhada sem resposta (a Postura decidiu) e por um nó com
    // dificuldade; a Patrulha está no primeiro nó. Os dois fluxos... só o de quem já sorteou.
    const returning = of('expedition-returning');
    expect(returning.settings).toMatchObject({ difficulty: 'ironKing', timeScale: 0.5 });
    expect(returning.settlement.buildings.guild).toBe(2);
    expect(returning.guild.expeditions.map((entry) => [entry.id, entry.status])).toEqual([
      ['expedition-1', 'returning'],
      ['expedition-2', 'traveling'],
    ]);
    expect(returning.guild.expeditions[0]?.log.map((entry) => entry.outcome)).toEqual([
      'passed',
      'chosen',
      expect.stringMatching(/^(full|success|setback|disaster)$/),
    ]);
    expect(returning.guild.expeditions[0]?.log[1]?.decidedBy).toBe('posture');
    expect(returning.guild.heroes.map((hero) => hero.status)).toEqual([
      'expedition',
      'expedition',
      'idle',
    ]);
    expect(Object.keys(returning.rng).filter((key) => key.includes(':'))).toEqual([
      'expedition:expedition-1',
    ]);
    // Além da janela da caçada, a Guilda dos Aventureiros só existe nos seis retratos acima: nenhuma expedição, nenhum
    // relatório, nenhum fluxo de expedição.
    const withGuild = all0().filter((state) => state.settlement.buildings.guild > 0);
    expect(withGuild).toHaveLength(7);

    // Os desfechos (versão 18): o que o próximo passo de migração precisa encontrar.
    const injured = of('hero-injured');
    expect(injured.settings.timeScale).toBe(3);
    expect(injured.guild.heroes[0]).toMatchObject({ name: 'Edda', status: 'injured', level: 2 });
    expect(injured.guild.heroes[0]?.injury?.severity).toBe('light');
    expect(injured.guild.heroes[0]?.injury?.untilMs).toBeGreaterThan(injured.lastProcessedAt);
    expect(injured.guild.heroes[0]?.xp).toBeGreaterThan(0);
    expect(injured.guild.heroes[1]?.equipment.weapon).toEqual({
      id: 'item-1',
      defId: 'ashBow',
      condition: 10,
    });
    expect(injured.guild.inventory).toEqual([{ id: 'item-2', defId: 'luckyCharm', condition: 8 }]);
    expect(injured.guild.reports[0]?.log.at(-1)?.harm).toEqual({ heroName: 'Edda', kind: 'light' });
    expect(injured.ids).toMatchObject({ hero: 2, item: 2, expedition: 1 });

    const captured = of('hero-captured');
    const captive = captured.guild.heroes.find((hero) => hero.status === 'captured');
    expect(captive?.captivity).toMatchObject({ modelId: 'ruins' });
    expect(Object.values(captive?.equipment ?? {}).filter((item) => item !== null)).toHaveLength(1);
    expect(captured.guild.heroes.map((hero) => hero.status).sort()).toEqual([
      'captured',
      'idle',
      'idle',
    ]);
    expect(captured.map.discovered).toEqual(['ruins']);
    expect(captured.guild.wageArrears).not.toBeNull();
    expect(captured.guild.reports[0]?.heroNames).toHaveLength(2);
    expect(captured.guild.reports[0]?.lost).toBe(false);

    const cleared = of('den-cleared');
    expect(cleared.settings.timeScale).toBe(0.5);
    expect(cleared.map.tiles.wolfDen?.threatActive).toBe(false);
    // 46, mais 2 da virada de dia que caiu antes da toca, menos os 30 do Covil limpo.
    expect(cleared.map.threat).toBe(18);
    expect(cleared.settlement.buildings.watchtower).toBe(1);
    expect(cleared.guild.reports[0]?.log.at(-1)?.cleared).toBe('wolfDen');
    expect(cleared.guild.expeditions).toEqual([]);
    // Nos outros retratos nada disso existe: ninguém em cativeiro, nenhum item além da lança
    // que o objetivo 11 dá a quem acolheu o primeiro herói, e o Covil ativo. (As Ruínas já foram
    // reveladas onde uma Patrulha voltou com sucesso.)
    expect(of('expedition-crossroads').map.discovered).toEqual(['ruins']);
    expect(of('fresh').map.discovered).toEqual([]);
    for (const state of all0().filter(
      (entry) => entry !== injured && entry !== captured && entry !== cleared,
    )) {
      expect(state.guild.inventory.filter((item) => item.defId !== 'huntingSpear')).toEqual([]);
      expect(state.ids.item ?? 0).toBeLessThanOrEqual(1);
      expect(state.guild.heroes.every((hero) => hero.captivity === null)).toBe(true);
      expect(state.map.tiles.wolfDen?.threatActive).toBe(true);
    }
    for (const state of all0().filter((entry) => entry.settlement.buildings.guild === 0)) {
      expect(state.guild.expeditions).toEqual([]);
      expect(state.guild.reports).toEqual([]);
      expect(state.ids.expedition).toBeUndefined();
    }

    // O Mercado (versão 21). No dia em que fica pronto: os preços na base, sem dia de cotação
    // nem fluxo, com uma venda feita e a obra do nível 2 em curso.
    const opening = of('market-opening');
    expect(opening.settlement.buildings.market).toBe(1);
    expect(opening.market.quoteDay).toBe(0);
    expect(opening.market.prices).toEqual(of('fresh').market.prices);
    expect(opening.market.tradedToday).toEqual({ food: 0, wood: 120, stone: 0, iron: 0 });
    expect(opening.rng.market).toBeUndefined();
    expect(opening.settlement.constructionQueues[0]).toMatchObject({
      building: 'market',
      targetLevel: 2,
    });
    expect(opening.stats.sold_wood).toBe(120);
    // Em dia de feira: os preços longe da base, o de ontem diferente do de hoje, o fluxo em
    // uso e o volume gasto na compra e na venda.
    const fair = of('market');
    expect(of('market-council-effects').market.effects).toHaveLength(3);
    expect(
      of('market-council-effects').market.effects.every(
        (effect) => effect.untilMs > of('market-council-effects').lastProcessedAt,
      ),
    ).toBe(true);
    expect(of('council-risk').council.delayed).toEqual([
      { atMs: SUMMER + DAY, instanceId: 'fieldBlight-1', cardId: 'fieldBlight', optionId: 'pray' },
    ]);
    expect(fair.settings.timeScale).toBe(3);
    expect(fair.market.quoteDay).toBe(Math.floor(fair.lastProcessedAt / DAY) + 1);
    expect(fair.market.prices).not.toEqual(of('fresh').market.prices);
    expect(fair.market.previousPrices).not.toEqual(fair.market.prices);
    expect(fair.market.tradedToday).toEqual({ food: 150, wood: 0, stone: 35, iron: 0 });
    expect(fair.rng.market).toBeDefined();
    expect(fair.stats).toMatchObject({ sold_food: 150, bought_stone: 35 });
    // As caravanas (versão 22). Uma sem escolta, com o dia já virado no caminho: o preço dela
    // é o do envio, o do Mercado já andou, e o fluxo dela não existe.
    const road = of('caravan');
    expect(road.settlement.buildings).toMatchObject({ market: 2, watchtower: 1 });
    expect(road.market.caravans).toEqual([
      {
        id: 'caravan-1',
        resource: 'wood',
        amount: 300,
        unitPrice: 1173,
        arrivesAtMs: 30 * DAY + 5 * HOUR + 40 * MINUTE,
        escortHeroId: null,
      },
    ]);
    expect(road.market.caravans[0]?.arrivesAtMs).toBeGreaterThan(road.lastProcessedAt);
    expect(road.market.quoteDay).toBeGreaterThan(0);
    expect(road.market.tradedToday).toEqual({ food: 0, wood: 0, stone: 0, iron: 0 });
    expect(road.ids.caravan).toBe(1);
    expect(road.stats.caravansSent).toBe(1);
    // Duas na estrada, uma com escolta: Edda fora do feudo, Rolf nele.
    const escorted = of('caravan-escort');
    expect(escorted.settings.timeScale).toBe(3);
    expect(escorted.settlement.buildings.market).toBe(4);
    expect(escorted.market.caravans.map((entry) => [entry.id, entry.escortHeroId])).toEqual([
      ['caravan-1', 'hero-1'],
      ['caravan-2', null],
    ]);
    expect(escorted.guild.heroes.map((hero) => hero.status)).toEqual(['escort', 'idle']);
    expect(escorted.ids).toMatchObject({ caravan: 2, hero: 2 });
    for (const state of [road, escorted]) {
      expect(Object.keys(state.rng).filter((key) => key.startsWith('caravan:'))).toEqual([]);
    }
    // A partida migrada em Rei de Ferro (V4B-T1.1), com uma caravana de pedra na estrada.
    const migratedRoad = of('migrated-iron-king-caravan');
    expect(migratedRoad.settings).toMatchObject({ difficulty: 'ironKing', timeScale: 0.5 });
    expect(migratedRoad.migratedAtMs).not.toBeNull();
    expect(migratedRoad.market.caravans.map((entry) => [entry.resource, entry.amount])).toEqual([
      ['stone', 150],
    ]);
    // O Armazém no limite da madeira e da pedra, com o desperdício já contado (V4B-T1.1).
    const full = of('warehouse-full');
    for (const resource of ['wood', 'stone'] as const) {
      expect(full.settlement.resources[resource]).toBe(storageCapacity(full, resource));
      expect(full.settlement.wasted[resource]).toBeGreaterThan(0);
    }
    // Nos outros retratos não há caravana na estrada, nem herói em escolta.
    for (const state of all0().filter(
      (entry) => entry !== road && entry !== escorted && entry !== migratedRoad,
    )) {
      expect(state.market.caravans).toEqual([]);
      expect(state.ids.caravan).toBeUndefined();
      expect(state.guild.heroes.some((hero) => hero.status === 'escort')).toBe(false);
    }
    // Os Mestres (versão 23). Um que já dá o bônus e outro em adaptação, fora de `villagers`.
    const crafted = of('masters');
    expect(crafted.settlement.masters).toEqual([
      { id: 'master-1', masterId: 'odo', building: 'quarry', adaptingUntilMs: null, worked: true },
      {
        id: 'master-2',
        masterId: 'berta',
        building: 'farm',
        adaptingUntilMs: SUMMER + 6 * DAY + 30 * MINUTE,
        worked: true,
      },
    ]);
    expect(crafted.settlement.mastersWaiting).toEqual([]);
    expect(crafted.settlement.population.villagers).toBe(10);
    expect(crafted.ids.master).toBe(2);
    // Um à porta, com as casas cheias e a obra que abre a vaga a caminho.
    const atDoor = of('master-waiting');
    expect(atDoor.settings.timeScale).toBe(3);
    expect(atDoor.settlement.masters).toEqual([
      { id: 'master-1', masterId: 'odo', building: null, adaptingUntilMs: null, worked: false },
    ]);
    expect(atDoor.settlement.mastersWaiting).toEqual([{ id: 'master-2', masterId: 'gil' }]);
    expect(atDoor.settlement.constructionQueues[0]?.building).toBe('housing');
    expect(atDoor.ids.master).toBe(2);
    // Nos outros retratos não há Mestre, nem no feudo nem à porta, e Mestre nenhum tem fluxo.
    for (const state of all0().filter((entry) => entry !== crafted && entry !== atDoor)) {
      expect(state.settlement.masters).toEqual([]);
      expect(state.settlement.mastersWaiting).toEqual([]);
      expect(state.ids.master).toBeUndefined();
    }
    for (const state of all0()) {
      expect(Object.keys(state.rng).filter((key) => key.startsWith('master'))).toEqual([]);
    }
    // Nos outros retratos o Mercado não existe, e nada dele andou.
    for (const state of all0().filter(
      (entry) =>
        entry !== opening &&
        entry !== fair &&
        entry !== of('market-council-effects') &&
        entry !== road &&
        entry !== escorted &&
        entry !== migratedRoad,
    )) {
      expect(state.settlement.buildings.market).toBe(0);
      expect(state.market).toEqual(of('fresh').market);
      expect(state.rng.market).toBeUndefined();
    }

    // O que a fundação da v0.2 deixou no estado e que os próximos passos vão ler: a fronteira,
    // o ritmo (que converte prazos de tempo real) e a dificuldade (que tem fatores próprios).
    const all = Object.values(built);
    // Partida migrada há tempos: a fronteira gravada ficou bem atrás de onde a partida está.
    expect(
      all.some(
        (state) => state.migratedAtMs !== null && state.migratedAtMs + DAY < state.lastProcessedAt,
      ),
    ).toBe(true);
    // Partida que nasceu nesta versão e já vai longe: sem fronteira, e no ano 3 ou depois.
    expect(all.some((state) => state.migratedAtMs === null && state.clock.year >= 3)).toBe(true);
    // O ritmo da produção (3) e o único que não é inteiro (0,5), além do 1 dos outros cenários.
    // Partida migrada fora de Senhor: em Camponês, com estoque herdado acima do limite dos
    // depósitos (e uma obra em curso); e em Rei de Ferro, no ritmo que não é inteiro.
    const peasant = of('migrated-peasant-3x');
    expect(peasant.settings).toMatchObject({ difficulty: 'peasant', timeScale: 3 });
    expect(peasant.migratedAtMs).not.toBeNull();
    for (const resource of ['food', 'wood'] as const) {
      expect(peasant.settlement.resources[resource]).toBeGreaterThan(
        storageCapacity(peasant, resource) ?? Infinity,
      );
    }
    expect(peasant.settlement.constructionQueues[0]?.building).toBe('townHall');
    const ironKing = of('migrated-iron-king-half');
    expect(ironKing.settings).toMatchObject({ difficulty: 'ironKing', timeScale: 0.5 });
    expect((ironKing.migratedAtMs ?? Infinity) + DAY).toBeLessThan(ironKing.lastProcessedAt);
    // E o estoque herdado acima do limite também em Senhor, nos três recursos que têm depósito.
    for (const resource of ['food', 'wood', 'stone'] as const) {
      expect(of('migrated-3x').settlement.resources[resource]).toBeGreaterThan(
        storageCapacity(of('migrated-3x'), resource) ?? Infinity,
      );
    }
    expect(new Set(all.map((state) => state.settings.timeScale))).toEqual(new Set([1, 3, 0.5]));
    expect(new Set(all.map((state) => state.settings.difficulty))).toEqual(new Set(DIFFICULTY_IDS));
  });
});
