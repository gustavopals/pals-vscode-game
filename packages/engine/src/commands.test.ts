import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { balance } from '@lotg/content';

import { applyCommand } from './commands';
import { describeAmounts, reject } from './rejections';
import { readySiege } from './siege.test-helpers';
import { createInitialState } from './state';
import {
  addHero,
  campaignYard,
  accept,
  apply,
  AUTUMN,
  WINTER,
  YEAR,
  command,
  dealt,
  gameAt,
  gameWith,
  giveItem,
  HOUR,
  newGame,
  outpostYard,
  settings,
  SUMMER,
  DAY,
  play,
  refuse,
  starve,
  guildHall,
  marketStall,
  caravanOrder,
  caravanPost,
  masterOrder,
  mastersScenario,
  smithyStall,
  barracksYard,
  formationYard,
  masterWaitingScenario,
  saveFormationOrder,
  send,
  tavernScenario,
  tradeOrder,
  wear,
  wallSite,
} from './test-helpers';
import { type Command, REJECTION_CODES } from './types';

describe('applyCommand', () => {
  it('exige o estado avançado até o instante do comando', () => {
    const state = newGame();
    const order = command('setWorkers', { building: 'farm', count: 1 });
    expect(() => applyCommand(state, order, HOUR)).toThrow(/exige o estado avançado/);
    const advanced = advanceTo(state, HOUR).state;
    expect(applyCommand(advanced, order, HOUR).ok).toBe(true);
  });

  it('não muta o estado de entrada, aceite ou recuse', () => {
    const state = newGame();
    const before = JSON.stringify(state);
    accept(state, command('startConstruction', { building: 'farm' }));
    refuse(state, command('startConstruction', { building: 'townHall' }));
    expect(JSON.stringify(state)).toBe(before);
  });

  it('uma recusa devolve código e mensagem, sem estado nem eventos', () => {
    const result = apply(newGame(), command('recruitVillagers', { quantity: 9 }));
    expect(result).toEqual({
      ok: false,
      code: 'INVALID_QUANTITY',
      message: 'Recrute de 1 a 5 aldeões por ordem.',
    });
  });

  it('recusa um comando desconhecido', () => {
    const bogus = { commandId: 'x', type: 'declareWar', payload: {} } as unknown as Command;
    expect(refuse(newGame(), bogus)).toEqual({
      code: 'UNKNOWN_COMMAND',
      message: 'O feudo não conhece essa ordem.',
    });
  });

  it('recusa um comando sem payload em vez de lançar exceção', () => {
    const bare = { commandId: 'x', type: 'startConstruction' } as unknown as Command;
    expect(refuse(newGame(), bare).code).toBe('INVALID_BUILDING');
  });

  it('um comando aceito devolve os eventos que causou', () => {
    const { events } = accept(newGame(), command('setWorkers', { building: 'farm', count: 2 }));
    expect(events.map((event) => event.type)).toEqual(['objectiveCompleted']);
  });
});

describe('renameSettlement', () => {
  it('troca o nome, aparando espaços, e registra na Crônica', () => {
    const { state, events } = accept(
      newGame(),
      command('renameSettlement', { name: '  Vau Alto ' }),
    );
    expect(state.settlement.name).toBe('Vau Alto');
    expect(events).toMatchObject([{ type: 'settlementRenamed', data: { name: 'Vau Alto' } }]);
    expect(events[0]?.text).toBe('No 1º dia da Primavera, o feudo passou a se chamar Vau Alto.');
  });

  it('aceita de 2 a 24 caracteres', () => {
    expect(apply(newGame(), command('renameSettlement', { name: 'Ab' })).ok).toBe(true);
    expect(apply(newGame(), command('renameSettlement', { name: 'x'.repeat(24) })).ok).toBe(true);
  });

  it.each([['A'], ['x'.repeat(25)], ['   '], [42 as unknown as string]])('recusa %j', (name) => {
    expect(refuse(newGame(), command('renameSettlement', { name }))).toEqual({
      code: 'INVALID_NAME',
      message: 'O nome do feudo deve ter de 2 a 24 caracteres.',
    });
  });
});

describe('catálogo de recusas', () => {
  // Um cenário por código: nenhuma recusa fica sem teste.
  const rich = gameWith((draft) => {
    draft.settlement.resources = { food: 9e6, wood: 9e6, stone: 9e6, gold: 9e6, iron: 0 };
  });
  const building = accept(rich, command('startConstruction', { building: 'farm' })).state;
  // Com o Salão no nível 4 as duas filas estão abertas, e as duas têm obra.
  const bothBusy = play(
    gameWith((draft) => {
      Object.assign(draft.settlement, rich.settlement);
      draft.settlement.buildings = { ...draft.settlement.buildings, townHall: 4 };
    }),
    [
      command('startConstruction', { building: 'farm' }),
      command('startConstruction', { building: 'quarry' }),
    ],
  ).state;
  const planned = accept(rich, command('planConstruction', { building: 'farm' })).state;
  const starving = gameWith((draft) => {
    draft.settlement.resources.food = 0;
    starve(draft, 0);
  });
  const queued = accept(
    gameWith((draft) => {
      Object.assign(draft.settlement, rich.settlement);
      draft.settlement.buildings = { ...draft.settlement.buildings, housing: 5 };
    }),
    command('recruitVillagers', { quantity: 5 }),
  ).state;
  const maxed = gameWith((draft) => {
    draft.settlement.buildings.townHall = 8;
  });
  const gated = gameWith((draft) => {
    Object.assign(draft.settlement, rich.settlement);
    draft.settlement.buildings = { ...draft.settlement.buildings, quarry: 2 };
  });
  // O Salão no nível 4 pede 875 de madeira, e sem Armazém só cabem 500.
  const hoarder = gameWith((draft) => {
    draft.settlement.buildings.townHall = 4;
  });
  const crowded = gameWith((draft) => {
    Object.assign(draft.settlement, rich.settlement);
    draft.settlement.population = { villagers: 10 };
  });
  // O Conselho: uma carta na mesa, uma que expirou e uma opção que o feudo ainda não alcança
  // (a refeição dos pedreiros pede folga na despensa).
  const well = dealt(rich, 'collapsedWell');
  const lapsed = gameWith((draft) => {
    draft.council.expired = ['collapsedWell-1'];
  });
  const hungry = dealt(
    gameWith((draft) => {
      draft.settlement.resources.food = 60_000;
    }),
    'masonsMeal',
  );
  const broke = dealt(
    gameWith((draft) => {
      draft.settlement.resources.stone = 0;
    }),
    'collapsedWell',
  );
  const staffed = gameWith((draft) => void addHero(draft));
  // O arsenal no teto, e Edda com uma lança: não há onde pôr o que ela devolvesse.
  const crammed = gameWith((draft) => {
    const edda = addHero(draft);
    wear(draft, edda, 'huntingSpear');
    for (let count = 0; count < balance.equipment.inventoryCap; count += 1) {
      giveItem(draft, 'luckyCharm');
    }
  });
  // A Taverna Nv1 aberta agora, com dois candidatos (`offer-1` e `offer-2`) e ouro de sobra; a
  // mesma já com os dois heróis que ela abriga; e a mesma depois de um festival.
  const tavern = tavernScenario().state;
  const [firstOffer] = tavern.guild.tavernOffers;
  const lodged = tavernScenario(0, (draft) => {
    addHero(draft);
    addHero(draft);
  }).state;
  const feasted = accept(tavern, command('holdFestival', {})).state;
  // A Guilda dos Aventureiros Nv1 com Edda e Rolf no feudo; a mesma com Edda na Patrulha (o
  // único lugar ocupado); e a Nv2 com Edda na Floresta, antes e depois de escolher o caminho.
  // O Mercado Nv1 no dia em que fica pronto: os preços na base, o Armazém cheio de madeira.
  const stall = marketStall();
  const onTheRoad = accept(caravanPost(), caravanOrder('wood', 10)).state;
  const hall = guildHall(0, (draft) => {
    addHero(draft);
    addHero(draft, { classId: 'archer' });
  });
  const patrolling = send(hall, 'patrol', ['hero-1']).state;
  const roomy2 = guildHall(
    0,
    (draft) => {
      addHero(draft);
      addHero(draft, { classId: 'archer' });
    },
    { level: 2 },
  );
  const inForest = send(roomy2, 'oldForest', ['hero-1'], 'balanced', 0);
  const atFork = advanceTo(inForest.state, inForest.expedition.nodeEndsAtMs ?? 0).state;
  const pastFork = accept(
    atFork,
    command('chooseExpeditionPath', { expeditionId: inForest.expedition.id, optionId: 'stream' }),
  ).state;
  const autumnFortress = guildHall(
    AUTUMN,
    (draft) => {
      addHero(draft);
      addHero(draft, { classId: 'archer' });
      addHero(draft, { classId: 'mage' });
      draft.map.tiles.hordeFortress = { type: 'hordeFortress', threatActive: true };
    },
    { level: 3 },
  );
  const maxedSabotages = guildHall(
    AUTUMN,
    (draft) => {
      addHero(draft);
      addHero(draft, { classId: 'archer' });
      addHero(draft, { classId: 'mage' });
      draft.map.tiles.hordeFortress = { type: 'hordeFortress', threatActive: true };
      draft.horde.sabotages.attempts = 3;
    },
    { level: 3 },
  );
  const smithy = smithyStall(0);
  const intact = smithyStall(0, (draft) => {
    giveItem(draft, 'ashBow');
  });
  const forging = accept(smithy, command('forgeWeapons', { amount: 2 })).state;
  const yard = barracksYard(0);
  const training = accept(yard, command('trainSoldiers', { unit: 'spearman', amount: 2 })).state;
  const full = barracksYard(0, (draft) => {
    draft.army.units.spearman = 10;
  });
  const crafted = mastersScenario();
  const atDoor = masterWaitingScenario();
  const unknown = { commandId: 'x', type: 'siege', payload: {} } as unknown as Command;
  const bogus = { building: 'keep' } as unknown as { building: 'farm' };
  const marching = accept(
    campaignYard(),
    command('attackCamp', { formationId: 'formation-1' }),
  ).state;
  const inactiveMarching = accept(marching, command('setActiveFormation', { id: null })).state;
  const siege = readySiege();
  const siegeStarted = advanceTo(siege, siege.siege!.atMs).state;
  const militiaActive = readySiege();
  militiaActive.settlement.militia = { count: 1, untilMs: militiaActive.siege!.atMs };

  const altar = gameWith((s) => {
    s.map.hexes['0,4']!.fog = 'sighted';
    s.settlement.resources.food = 100_000;
    s.settlement.resources.gold = 100_000;
  });
  const gift = command('makeOffering', { year: 1, blessingId: 'seed' });
  const promise = command('makePromise', { year: 1, promiseId: 'warmHearths' });
  const bought = accept(altar, gift).state;
  const late = advanceTo(altar, YEAR - DAY).state;
  const ended = readySiege();
  ended.map.hexes['0,4']!.fog = 'explored';
  ended.siege!.result = 'fall';
  const taught = gameAt(YEAR, (state) => {
    state.settlement.buildings.academy = 1;
    state.settlement.buildings.townHall = 5;
    state.settlement.buildings.warehouse = 8;
    state.settlement.buildings.granary = 8;
    Object.assign(state.settlement.resources, {
      gold: 9_000_000,
      food: 9_000_000,
      wood: 9_000_000,
    });
    state.academy.learned = [{ id: 'commonPot', year: 2, sinceMs: YEAR, untilMs: null }];
  });
  const withCompany = (atMs: number) =>
    gameAt(atMs, (state) => {
      state.settlement.buildings.academy = 1;
      Object.assign(state.settlement.resources, {
        gold: 9_000_000,
        food: 450_000,
        wood: 9_000_000,
      });
      state.academy.learned = [{ id: 'company', year: 2, sinceMs: YEAR, untilMs: null }];
    });
  const night = createInitialState('primeira-noite', { ...settings, firstNight: true });
  const learning = accept(taught, command('startLesson', { lessonId: 'cellars' })).state;
  const scenarios: Record<(typeof REJECTION_CODES)[number], [typeof rich, Command]> = {
    INVALID_OUTPOST_NAME: [
      accept(outpostYard(), command('claimOutpost', { hex: '1,0' })).state,
      command('nameOutpost', { outpostId: 'outpost-1', name: '*' }),
    ],
    OUTPOST_MISSING: [altar, command('nameOutpost', { outpostId: 'outpost-1', name: null })],
    SANCTUARY_HIDDEN: [newGame(), gift],
    ALTAR_CLOSED: [
      {
        ...altar,
        rules: {
          renown: 2,
          memory: 1,
          bonds: 1,
          bell: 1,
          siege: 1,
          years: 1,
          neighbors: 1,
          academy: 2,
        },
      },
      gift,
    ],
    OFFERING_YEAR: [late, command('makeOffering', { year: 2, blessingId: 'seed' })],
    ALREADY_OFFERED: [bought, gift],
    OFFERING_LATE: [late, gift],
    BLESSING_REPEATED: [
      advanceTo(bought, YEAR).state,
      command('makeOffering', { year: 2, blessingId: 'seed' }),
    ],
    VIGIL_ENDED: [ended, command('makeOffering', { year: 1, blessingId: 'vigil' })],
    INVALID_BLESSING: [altar, command('makeOffering', { year: 1, blessingId: 'bad' as 'seed' })],
    STORY_NOT_OPEN: [
      newGame(),
      command('answerStory', { instanceId: 'story-1', optionId: 'give' }),
    ],
    FIRST_NIGHT_NOT_OPEN: [
      newGame(),
      command('answerFirstNight', { scene: 'stake', optionId: 'well' }),
    ],
    FIRST_NIGHT_ANSWERED: [
      accept(night, command('answerFirstNight', { scene: 'stake', optionId: 'well' })).state,
      command('answerFirstNight', { scene: 'stake', optionId: 'road' }),
    ],
    PROMISE_YEAR: [newGame(), command('makePromise', { year: 2, promiseId: 'warmHearths' })],
    PROMISE_CLOSED: [late, promise],
    ALREADY_PROMISED: [accept(newGame(), promise).state, promise],
    BOND_NOT_OPEN: [
      newGame(),
      command('answerBond', { bondId: 'hero-1+hero-2', optionId: 'toast' }),
    ],
    BELL_NOT_OPEN: [newGame(), command('noteBellSheet', { sheet: 1, noteId: 'a' })],
    BELL_NOT_READY: [newGame(), command('orderBell', { choice: 'works' })],
    ACADEMY_YEAR: [newGame(), command('startLesson', { lessonId: 'cellars' })],
    ACADEMY_REQUIRED: [
      { ...taught, settlement: newGame().settlement },
      command('startLesson', { lessonId: 'cellars' }),
    ],
    INVALID_LESSON: [taught, command('startLesson', { lessonId: 'nada' })],
    LESSON_UNDERWAY: [learning, command('startLesson', { lessonId: 'commonPot' })],
    LESSON_NOT_UNDERWAY: [learning, command('cancelLesson', { lessonId: 'commonPot' })],
    LESSONS_SPENT: [
      { ...taught, settings: { ...taught.settings, timeScale: 3 } },
      command('startLesson', { lessonId: 'evenings' }),
    ],
    LESSON_IN_USE: [taught, command('startLesson', { lessonId: 'commonPot' })],
    LESSON_VOW: [
      { ...taught, vows: { ...taught.vows, taken: ['cunningHorde'] } },
      command('startLesson', { lessonId: 'decoyFires' }),
    ],
    WINTER_POT: [
      advanceTo(taught, YEAR + WINTER).state,
      command('recruitVillagers', { quantity: 1 }),
    ],
    COMPANY_CUSTOM: [taught, command('hireCompany', {})],
    COMPANY_SEASON: [withCompany(YEAR), command('hireCompany', {})],
    COMPANY_SIEGE: [withCompany(YEAR + WINTER), command('hireCompany', {})],
    COMPANY_HIRED: [
      accept(withCompany(YEAR + SUMMER), command('hireCompany', {})).state,
      command('hireCompany', {}),
    ],
    INVALID_PROMISE: [newGame(), command('makePromise', { year: 1, promiseId: 'nada' })],
    HEX_NOT_EXPLORED: [newGame(), command('claimOutpost', { hex: '0,1' })],
    NOT_CLAIMABLE: [outpostYard(), command('claimOutpost', { hex: '3,-2' })],
    OUTPOST_LIMIT: [
      ['1,0', '-2,1', '-3,0'].reduce(
        (state, hex) => accept(state, command('claimOutpost', { hex })).state,
        outpostYard(),
      ),
      command('claimOutpost', { hex: '2,1' }),
    ],
    OUTPOST_NOT_DAMAGED: [outpostYard(), command('repairOutpost', { outpostId: 'outpost-1' })],
    VOWS_CLOSED: [
      gameWith((state) => {
        state.vows.closesAtMs = 0;
      }),
      command('takeVows', { vows: [] }),
    ],
    VOW_UNAVAILABLE: [newGame(), command('takeVows', { vows: ['missing'] })],
    CHAPEL_REQUIRED: [newGame(), command('placeRelic', { relicId: 'oakHeart' })],
    RELIC_NOT_FOUND: [
      gameWith((state) => {
        state.settlement.buildings.chapel = 1;
      }),
      command('placeRelic', { relicId: 'oakHeart' }),
    ],
    NO_RELIC_SLOT: [
      gameWith((state) => {
        state.settlement.buildings.chapel = 1;
        state.settlement.relics = [
          { defId: 'oakHeart', placed: true, effectiveFromMs: DAY },
          { defId: 'saltStone', placed: false, effectiveFromMs: null },
        ];
      }),
      command('placeRelic', { relicId: 'saltStone' }),
    ],
    RELIC_ALREADY_PLACED: [
      gameWith((state) => {
        state.settlement.buildings.chapel = 1;
        state.settlement.relics = [{ defId: 'oakHeart', placed: true, effectiveFromMs: DAY }];
      }),
      command('placeRelic', { relicId: 'oakHeart' }),
    ],
    RELIC_NOT_PLACED: [
      gameWith((state) => {
        state.settlement.relics = [{ defId: 'oakHeart', placed: false, effectiveFromMs: null }];
      }),
      command('removeRelic', { relicId: 'oakHeart' }),
    ],

    SIEGE_NOT_SCHEDULED: [rich, command('setBattlePlan', { wave: 1, formationId: null })],
    SIEGE_STARTED: [siegeStarted, command('setBattlePlan', { wave: 1, formationId: null })],
    INVALID_WAVE: [siege, command('setBattlePlan', { wave: 0 as 1, formationId: null })],
    NO_WAVE_DECISION: [rich, command('swapWaveFormation', { wave: 2, formationId: null })],
    MILITIA_NOT_ALLOWED: [rich, command('callMilitia', { count: 1 })],
    MILITIA_ACTIVE: [militiaActive, command('callMilitia', { count: 1 })],
    INVALID_MILITIA_AMOUNT: [siege, command('callMilitia', { count: 0 })],
    NO_MILITIA_SLOT: [siege, command('callMilitia', { count: 1 })],
    ARMY_AWAY: [marching, command('attackCamp', { formationId: 'formation-1' })],
    CAMP_NOT_FOUND: [rich, command('attackCamp', { formationId: 'formation-1' })],
    NO_SOLDIERS: [
      (() => {
        const state = campaignYard();
        state.army.units.swordsman = 0;
        state.army.units.archer = 0;
        return state;
      })(),
      command('attackCamp', { formationId: 'formation-1' }),
    ],
    INVALID_VIGIL: [rich, command('setVigilHour', { hourLocal: 24, timezone: 'UTC' })],
    UNKNOWN_COMMAND: [rich, unknown],
    INVALID_BUILDING: [rich, command('startConstruction', bogus)],
    INVALID_WORKERS: [rich, command('setWorkers', { building: 'farm', count: -2 })],
    NOT_ENOUGH_VILLAGERS: [rich, command('setWorkers', { building: 'farm', count: 6 })],
    ALREADY_UPGRADING: [building, command('startConstruction', { building: 'farm' })],
    QUEUE_BUSY: [bothBusy, command('startConstruction', { building: 'housing' })],
    QUEUE_LOCKED: [building, command('startConstruction', { building: 'housing' })],
    MAX_LEVEL: [maxed, command('startConstruction', { building: 'townHall' })],
    GATE_LOCKED: [gated, command('startConstruction', { building: 'quarry' })],
    EXCEEDS_STORAGE: [hoarder, command('startConstruction', { building: 'townHall' })],
    INSUFFICIENT_RESOURCES: [newGame(), command('startConstruction', { building: 'townHall' })],
    NOT_IN_CONSTRUCTION: [rich, command('cancelConstruction', { building: 'farm' })],
    ALREADY_PLANNED: [planned, command('planConstruction', { building: 'farm' })],
    NOT_PLANNED: [rich, command('unplanConstruction', { building: 'farm' })],
    // A ordem dizia o nível 5, e a próxima obra da Fazenda é a do nível 2.
    STALE_LEVEL: [rich, command('planConstruction', { building: 'farm', targetLevel: 5 })],
    INVALID_QUANTITY: [rich, command('recruitVillagers', { quantity: 0 })],
    FAMINE: [starving, command('recruitVillagers', { quantity: 1 })],
    RECRUIT_QUEUE_FULL: [queued, command('recruitVillagers', { quantity: 1 })],
    HOUSING_FULL: [crowded, command('recruitVillagers', { quantity: 1 })],
    INVALID_NAME: [rich, command('renameSettlement', { name: '' })],
    CARD_NOT_PENDING: [
      rich,
      command('answerCard', { instanceId: 'collapsedWell-1', optionId: 'dig' }),
    ],
    CARD_EXPIRED: [
      lapsed,
      command('answerCard', { instanceId: 'collapsedWell-1', optionId: 'dig' }),
    ],
    INVALID_OPTION: [
      well.state,
      command('answerCard', { instanceId: well.instanceId, optionId: 'flee' }),
    ],
    OPTION_LOCKED: [
      hungry.state,
      command('answerCard', { instanceId: hungry.instanceId, optionId: 'feast' }),
    ],
    // O feudo tem a Edda (`hero-1`); a ordem fala de um herói que já partiu.
    HERO_NOT_FOUND: [staffed, command('dismissHero', { heroId: 'hero-2' })],
    TAVERN_REQUIRED: [rich, command('hireHero', { offerId: 'offer-1' })],
    // A lista só tem as ofertas 1 e 2.
    OFFER_GONE: [tavern, command('hireHero', { offerId: 'offer-9' })],
    HERO_LIMIT: [lodged, command('hireHero', { offerId: firstOffer?.offerId ?? '' })],
    FESTIVAL_ALREADY_HELD: [feasted, command('holdFestival', {})],
    // Edda está na Patrulha.
    HERO_BUSY: [patrolling, command('dismissHero', { heroId: 'hero-1' })],
    GUILD_REQUIRED: [
      staffed,
      command('sendExpedition', { modelId: 'patrol', heroIds: ['hero-1'], posture: 'balanced' }),
    ],
    // A Guilda Nv1 sustenta uma expedição, e Edda já está em uma.
    EXPEDITION_LIMIT: [
      patrolling,
      command('sendExpedition', { modelId: 'patrol', heroIds: ['hero-2'], posture: 'balanced' }),
    ],
    EXPEDITION_LOCKED: [
      hall,
      command('sendExpedition', { modelId: 'dragonHunt', heroIds: ['hero-1'], posture: 'bold' }),
    ],
    HERO_UNAVAILABLE: [
      atFork,
      command('sendExpedition', { modelId: 'patrol', heroIds: ['hero-1'], posture: 'balanced' }),
    ],
    // A Patrulha é de um herói só.
    TEAM_INVALID: [
      hall,
      command('sendExpedition', {
        modelId: 'patrol',
        heroIds: ['hero-1', 'hero-2'],
        posture: 'balanced',
      }),
    ],
    // A Patrulha não tem encruzilhada: a equipe está a caminho.
    EXPEDITION_NOT_WAITING: [
      patrolling,
      command('chooseExpeditionPath', { expeditionId: 'expedition-1', optionId: 'stream' }),
    ],
    CROSSROADS_DECIDED: [
      pastFork,
      command('chooseExpeditionPath', { expeditionId: 'expedition-1', optionId: 'thicket' }),
    ],
    // O arsenal está vazio.
    ITEM_NOT_FOUND: [staffed, command('equipItem', { heroId: 'hero-1', itemId: 'item-1' })],
    // Edda não leva arma nenhuma.
    WRONG_SLOT: [staffed, command('unequipItem', { heroId: 'hero-1', slot: 'weapon' })],
    INVENTORY_FULL: [crammed, command('unequipItem', { heroId: 'hero-1', slot: 'weapon' })],
    MARKET_REQUIRED: [rich, tradeOrder(rich, 'wood', 'sell', 10)],
    INVALID_AMOUNT: [stall, tradeOrder(stall, 'wood', 'sell', 0)],
    // A tela era a de ontem: o dia da cotação é outro.
    PRICE_CHANGED: [
      stall,
      command('trade', { resource: 'wood', direction: 'sell', amount: 10, quoteDay: 7 }),
    ],
    // O Mercado Nv1 negocia 200 de cada recurso por dia.
    DAILY_VOLUME_EXCEEDED: [stall, tradeOrder(stall, 'wood', 'sell', 201)],
    // O Armazém Nv4 guarda 2.800 de madeira, e o canteiro já os tem.
    STORAGE_FULL: [stall, tradeOrder(stall, 'wood', 'buy', 10)],
    // As caravanas pedem o Mercado no nível 2, e o do canteiro está no 1.
    MARKET_LEVEL_REQUIRED: [stall, caravanOrder('wood', 10)],
    // O Mercado Nv2 mantém uma caravana na estrada, e ela já partiu.
    CARAVAN_LIMIT: [onTheRoad, caravanOrder('stone', 10)],
    // O feudo dos Mestres: Odo na Pedreira, Berta na Fazenda, e ninguém com esse identificador.
    MASTER_NOT_FOUND: [crafted, masterOrder('master-9', 'farm')],
    // Gil chegou com as casas cheias e ainda espera à porta.
    MASTER_WAITING: [atDoor, masterOrder('master-2', 'farm')],
    BUILDING_HAS_MASTER: [crafted, masterOrder('master-2', 'quarry')],
    NOT_A_PRODUCTION_BUILDING: [
      crafted,
      command('assignMaster', { masterId: 'master-1', building: 'tavern' as 'farm' }),
    ],
    SMITHY_REQUIRED: [rich, command('forgeWeapons', { amount: 1 })],
    FORGE_BUSY: [forging, command('forgeWeapons', { amount: 1 })],
    NOT_FORGING: [smithy, command('cancelForge', {})],
    BARRACKS_REQUIRED: [rich, command('trainSoldiers', { unit: 'spearman', amount: 1 })],
    TRAINING_BUSY: [training, command('trainSoldiers', { unit: 'spearman', amount: 1 })],
    ARMY_LIMIT: [full, command('trainSoldiers', { unit: 'spearman', amount: 1 })],
    NOT_ENOUGH_WEAPONS: [
      barracksYard(0, (draft) => {
        draft.settlement.weapons = 0;
      }),
      command('trainSoldiers', { unit: 'swordsman', amount: 1 }),
    ],
    NOT_TRAINING: [yard, command('cancelTraining', { lotKey: 'x' })],
    TRAINING_CHANGED: [training, command('cancelTraining', { lotKey: 'outro' })],
    INVALID_UNIT: [yard, command('trainSoldiers', { unit: 'dragon' as 'spearman', amount: 1 })],
    NOT_ENOUGH_SOLDIERS: [yard, command('disbandSoldiers', { unit: 'spearman', amount: 1 })],
    ITEM_INTACT: [intact, command('repairItem', { itemId: 'item-1' })],
    FORMATION_NOT_FOUND: [yard, command('deleteFormation', { id: 'formation-9' })],
    FORMATIONS_CAP: [formationYard(balance.army.formationsCap), saveFormationOrder('Mais uma')],
    INVALID_FORMATION: [yard, saveFormationOrder('   ')],
    FORMATION_ACTIVE: [formationYard(1, 0), command('deleteFormation', { id: 'formation-1' })],
    FORMATION_IN_CAMPAIGN: [inactiveMarching, command('deleteFormation', { id: 'formation-1' })],
    WALL_REQUIRED: [rich, command('repairWall', {})],
    WALL_INTACT: [wallSite(2), command('repairWall', {})],
    WALL_REPAIRING: [
      accept(wallSite(2, { left: 10 }), command('repairWall', {})).state,
      command('repairWall', {}),
    ],
    SABOTAGE_SEASON: [
      roomy2,
      command('sendExpedition', {
        modelId: 'sabotage',
        heroIds: ['hero-1', 'hero-2', 'hero-3'],
        posture: 'balanced',
      }),
    ],
    SABOTAGE_LIMIT: [
      maxedSabotages,
      command('sendExpedition', {
        modelId: 'sabotage',
        heroIds: ['hero-1', 'hero-2', 'hero-3'],
        posture: 'balanced',
      }),
    ],
    TEAM_SIZE: [
      autumnFortress,
      command('sendExpedition', {
        modelId: 'sabotage',
        heroIds: ['hero-1'],
        posture: 'balanced',
      }),
    ],
  };

  it('uma opção que o estoque não paga é recusada com o que falta', () => {
    expect(
      refuse(
        broke.state,
        command('answerCard', { instanceId: broke.instanceId, optionId: 'repair' }),
      ),
    ).toEqual({ code: 'INSUFFICIENT_RESOURCES', message: 'Faltam 20 pedra.' });
  });

  it.each(REJECTION_CODES)('%s', (code) => {
    const [state, order] = scenarios[code];
    const before = JSON.stringify(state);
    const refusal = refuse(state, order);
    expect(refusal.code).toBe(code);
    expect(refusal.message).toMatch(/\S.*\.$/);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('toda mensagem funciona mesmo sem parâmetros', () => {
    for (const code of REJECTION_CODES) {
      expect(reject(code).message).not.toBe('');
    }
  });

  it('descreve quantidades em português', () => {
    expect(describeAmounts({ wood: 40, stone: 10 })).toBe('40 madeira e 10 pedra');
    expect(describeAmounts({ gold: 5, food: 1, wood: 2 })).toBe('1 comida, 2 madeira e 5 ouro');
    expect(describeAmounts({ gold: 7 })).toBe('7 ouro');
    expect(describeAmounts({})).toBe('');
  });
});
