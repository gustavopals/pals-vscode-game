import {
  balance,
  offerings,
  artThemes,
  councilCardThemes,
  expeditionModelThemes,
  heroLookParts,
  postNames,
  vows,
  mapRules,
  mapScenarios,
  mapTexts,
  sanctuaryConsolationTemplate,
  sanctuaryReward,
  terrains,
  fixedHexes,
  vowRules,
  vowTexts,
  expeditionMapTemplate,
  expeditionModels,
  expeditionTexts,
  relics,
  relicTexts,
  featRules,
  feats,
  yearChronicleTexts,
  siegeTexts,
  buildings,
  firstNight,
  firstNightRules,
  firstNightTexts,
  gateRules,
  gateTexts,
  chronicleTemplates,
  coldReliefs,
  councilCards,
  councilEffectTexts,
  craftGuilds,
  DIFFICULTY_IDS,
  enemies,
  foundingTemplates,
  heroAttributes,
  heroClasses,
  heroNames,
  heroStatuses,
  heroTraits,
  hordeTiles,
  hordeWaves,
  hordeUnits,
  omenTexts,
  prowlingTileOrder,
  idleVillager,
  injuredLoss,
  injuryTemplates,
  MARKET_RESOURCE_IDS,
  marketTemplates,
  caravanTemplates,
  masters,
  masterTemplates,
  crestFields,
  crestFigures,
  choiceMarks,
  stories,
  storyRules,
  storyTexts,
  promises,
  promiseRules,
  promiseTexts,
  warlords,
  bellDecision,
  bellEndings,
  bellLastScene,
  bellMistakes,
  bellOpinions,
  bellRules,
  bellSheets,
  bellTexts,
  namedYears,
  yearRules,
  yearTexts,
  houseRules,
  houses,
  houseTexts,
  meetings,
  academyRules,
  academyTexts,
  eveningTales,
  lessons,
  longFeatTexts,
  bondMoments,
  bondRules,
  bondTexts,
  crestMetals,
  crestPartitions,
  moraleBandTemplates,
  namedHeroes,
  objectives,
  raidSizes,
  raidTemplates,
  startingTiles,
  tavernCandidates,
  threatMarkTemplates,
  tileTypes,
  wageArrearsReliefs,
  warRaids,
  vigilRules,
  vigilTexts,
  ITEM_SLOT_IDS,
} from '@lotg/content';
import type {
  Command as EngineCommand,
  GameEvent as EngineEvent,
  RejectionCode as EngineRejectionCode,
  ViewState as EngineViewState,
} from '@lotg/engine';
import { advanceTo, applyCommand, createInitialState, deriveViewState } from '@lotg/engine';
import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  API_ERROR_CODES,
  API_ERROR_STATUS,
  ApiErrorSchema,
  canonicalJson,
  CatalogResponseSchema,
  CHRONICLE_HIDDEN_EVENT_TYPES,
  chronicleLinkSuffix,
  ChronicleMarkdownQuerySchema,
  contentHash,
  type Command,
  CommandAcceptedSchema,
  CommandSchema,
  CreateGameRequestSchema,
  CurrentSeasonResponseSchema,
  DeleteMeResponseSchema,
  EventsQuerySchema,
  GameSummarySchema,
  GithubDevicePollRequestSchema,
  GithubDevicePollResponseSchema,
  GithubDeviceStartResponseSchema,
  JoinSeasonRequestSchema,
  JoinSeasonResponseSchema,
  LeaderboardResponseSchema,
  ReturnReportSchema,
  SeasonSummarySchema,
  type GameEvent,
  GameEventSchema,
  GameRuleErrorSchema,
  GithubAuthResponseSchema,
  isExpeditionId,
  PROTOCOL_VERSION,
  type RejectionCode,
  splitChronicleLink,
  StateVersionSchema,
  type ViewState,
  ViewResponseSchema,
  ViewStateSchema,
} from './index';

const uuid = '0b2f7d0e-6f0a-4c35-9f43-6f5a0c1d2e3f';

describe('equivalência de tipos com o motor', () => {
  // Estes testes falham na checagem de tipos (`pnpm typecheck`) se um contrato divergir.
  it('Command é idêntico ao do motor', () => {
    expectTypeOf<Command>().toEqualTypeOf<EngineCommand>();
  });

  it('ViewState é idêntico ao do motor', () => {
    expectTypeOf<ViewState>().toEqualTypeOf<EngineViewState>();
  });

  it('os códigos de recusa são os do motor', () => {
    expectTypeOf<RejectionCode>().toEqualTypeOf<EngineRejectionCode>();
  });

  it('o evento da API é o do motor mais a sequência e o instante real', () => {
    expectTypeOf<Omit<GameEvent, 'seq' | 'at'>>().toEqualTypeOf<EngineEvent>();
  });
});

describe('CommandSchema', () => {
  const valid: Command[] = [
    { commandId: uuid, type: 'claimOutpost', payload: { hex: '-3,0' } },
    { commandId: uuid, type: 'nameOutpost', payload: { outpostId: 'outpost-1', name: null } },
    { commandId: uuid, type: 'makeOffering', payload: { year: 1, blessingId: 'seed' } },
    { commandId: uuid, type: 'repairOutpost', payload: { outpostId: 'outpost-1' } },
    { commandId: uuid, type: 'setWorkers', payload: { building: 'farm', count: 2 } },
    { commandId: uuid, type: 'startConstruction', payload: { building: 'townHall' } },
    { commandId: uuid, type: 'cancelConstruction', payload: { building: 'housing' } },
    { commandId: uuid, type: 'planConstruction', payload: { building: 'quarry' } },
    { commandId: uuid, type: 'planConstruction', payload: { building: 'quarry', autoStart: true } },
    {
      commandId: uuid,
      type: 'planConstruction',
      payload: { building: 'quarry', autoStart: true, targetLevel: 2 },
    },
    { commandId: uuid, type: 'unplanConstruction', payload: { building: 'quarry' } },
    { commandId: uuid, type: 'setAutoStart', payload: { building: 'quarry', autoStart: false } },
    {
      commandId: uuid,
      type: 'setAutoStart',
      payload: { building: 'quarry', autoStart: true, targetLevel: 3 },
    },
    { commandId: uuid, type: 'recruitVillagers', payload: { quantity: 3 } },
    { commandId: uuid, type: 'renameSettlement', payload: { name: 'Vau Alto' } },
    {
      commandId: uuid,
      type: 'answerCard',
      payload: { instanceId: 'collapsedWell-3', optionId: 'repair' },
    },
    { commandId: uuid, type: 'dismissHero', payload: { heroId: 'hero-2' } },
    { commandId: uuid, type: 'hireHero', payload: { offerId: 'offer-7' } },
    { commandId: uuid, type: 'holdFestival', payload: {} },
    {
      commandId: uuid,
      type: 'sendExpedition',
      payload: { modelId: 'patrol', heroIds: ['hero-1'], posture: 'balanced' },
    },
    {
      commandId: uuid,
      type: 'chooseExpeditionPath',
      payload: { expeditionId: 'expedition-3', optionId: 'stream' },
    },
    { commandId: uuid, type: 'equipItem', payload: { heroId: 'hero-1', itemId: 'item-4' } },
    { commandId: uuid, type: 'unequipItem', payload: { heroId: 'hero-1', slot: 'armor' } },
    {
      commandId: uuid,
      type: 'trade',
      payload: { resource: 'wood', direction: 'sell', amount: 140, quoteDay: 37 },
    },
    {
      commandId: uuid,
      type: 'sendCaravan',
      payload: { resource: 'stone', amount: 300, escortHeroId: 'hero-2', quoteDay: 3 },
    },
    {
      commandId: uuid,
      type: 'sendCaravan',
      payload: { resource: 'food', amount: 40, escortHeroId: null, quoteDay: 3 },
    },
    {
      commandId: uuid,
      type: 'assignMaster',
      payload: { masterId: 'master-1', building: 'quarry' },
    },
    { commandId: uuid, type: 'assignMaster', payload: { masterId: 'master-2', building: null } },
  ];

  it.each(valid)('aceita $type', (command) => {
    expect(CommandSchema.parse(command)).toEqual(command);
  });

  it('deixa as faixas de regra para o motor', () => {
    // 9 aldeões é forma válida; quem recusa, com frase em português, é o motor.
    const order = { commandId: uuid, type: 'recruitVillagers', payload: { quantity: 9 } };
    expect(CommandSchema.safeParse(order).success).toBe(true);
  });

  it.each([
    [
      'commandId que não é UUID',
      { commandId: 'abc', type: 'recruitVillagers', payload: { quantity: 1 } },
    ],
    [
      'coordenada fora da forma',
      { commandId: uuid, type: 'claimOutpost', payload: { hex: 'leste' } },
    ],
    [
      'posto vazio no reparo',
      { commandId: uuid, type: 'repairOutpost', payload: { outpostId: '' } },
    ],
    ['tipo desconhecido', { commandId: uuid, type: 'declareWar', payload: {} }],
    [
      'edifício inexistente',
      { commandId: uuid, type: 'startConstruction', payload: { building: 'keep' } },
    ],
    [
      'trabalhadores em edifício não produtivo',
      { commandId: uuid, type: 'setWorkers', payload: { building: 'housing', count: 1 } },
    ],
    [
      'quantidade fracionária',
      { commandId: uuid, type: 'recruitVillagers', payload: { quantity: 1.5 } },
    ],
    [
      'campo a mais no payload',
      { commandId: uuid, type: 'recruitVillagers', payload: { quantity: 1, free: true } },
    ],
    [
      'campo a mais no comando',
      { commandId: uuid, type: 'recruitVillagers', payload: { quantity: 1 }, at: 5 },
    ],
    ['sem payload', { commandId: uuid, type: 'recruitVillagers' }],
    [
      'marca de automática que não é booleana',
      { commandId: uuid, type: 'planConstruction', payload: { building: 'farm', autoStart: 1 } },
    ],
    [
      'nível-alvo que não é inteiro',
      {
        commandId: uuid,
        type: 'planConstruction',
        payload: { building: 'farm', targetLevel: 2.5 },
      },
    ],
    [
      'nível-alvo zero',
      {
        commandId: uuid,
        type: 'setAutoStart',
        payload: { building: 'farm', autoStart: true, targetLevel: 0 },
      },
    ],
    [
      'nível-alvo em uma ordem que não o conhece',
      { commandId: uuid, type: 'startConstruction', payload: { building: 'farm', targetLevel: 2 } },
    ],
    [
      'setAutoStart sem dizer se marca ou desmarca',
      { commandId: uuid, type: 'setAutoStart', payload: { building: 'farm' } },
    ],
    [
      'setAutoStart de um edifício inexistente',
      { commandId: uuid, type: 'setAutoStart', payload: { building: 'keep', autoStart: true } },
    ],
    [
      'resposta a uma carta sem dizer a opção',
      { commandId: uuid, type: 'answerCard', payload: { instanceId: 'collapsedWell-3' } },
    ],
    [
      'resposta a uma carta sem dizer qual',
      { commandId: uuid, type: 'answerCard', payload: { instanceId: '', optionId: 'repair' } },
    ],
    [
      'resposta com a carta que não é texto',
      { commandId: uuid, type: 'answerCard', payload: { instanceId: 3, optionId: 'repair' } },
    ],
    [
      'resposta com uma opção grande demais',
      {
        commandId: uuid,
        type: 'answerCard',
        payload: { instanceId: 'collapsedWell-3', optionId: 'x'.repeat(61) },
      },
    ],
    [
      'resposta com caractere de controle',
      {
        commandId: uuid,
        type: 'answerCard',
        payload: { instanceId: 'collapsedWell-3\u0000', optionId: 'repair' },
      },
    ],
    [
      'resposta com um campo a mais',
      {
        commandId: uuid,
        type: 'answerCard',
        payload: { instanceId: 'collapsedWell-3', optionId: 'repair', gold: 100 },
      },
    ],
    ['dispensa sem dizer de quem', { commandId: uuid, type: 'dismissHero', payload: {} }],
    [
      'dispensa de um herói sem identificador',
      { commandId: uuid, type: 'dismissHero', payload: { heroId: '' } },
    ],
    [
      'dispensa com o herói que não é texto',
      { commandId: uuid, type: 'dismissHero', payload: { heroId: 2 } },
    ],
    [
      'dispensa com um identificador grande demais',
      { commandId: uuid, type: 'dismissHero', payload: { heroId: 'x'.repeat(61) } },
    ],
    [
      'dispensa com caractere de controle',
      { commandId: uuid, type: 'dismissHero', payload: { heroId: 'hero-1\u0000' } },
    ],
    [
      'dispensa com devolução pedida',
      { commandId: uuid, type: 'dismissHero', payload: { heroId: 'hero-1', refund: true } },
    ],
    ['contratação sem dizer de quem', { commandId: uuid, type: 'hireHero', payload: {} }],
    [
      'contratação de uma oferta sem identificador',
      { commandId: uuid, type: 'hireHero', payload: { offerId: '' } },
    ],
    [
      'contratação com a oferta que não é texto',
      { commandId: uuid, type: 'hireHero', payload: { offerId: 7 } },
    ],
    [
      'contratação com um identificador grande demais',
      { commandId: uuid, type: 'hireHero', payload: { offerId: 'x'.repeat(61) } },
    ],
    [
      'contratação com caractere de controle',
      { commandId: uuid, type: 'hireHero', payload: { offerId: 'offer-1\u0000' } },
    ],
    [
      'contratação com o preço escolhido pelo cliente',
      { commandId: uuid, type: 'hireHero', payload: { offerId: 'offer-1', price: 1 } },
    ],
    [
      'contratação com o herói escolhido pelo cliente',
      { commandId: uuid, type: 'hireHero', payload: { offerId: 'offer-1', classId: 'mage' } },
    ],
    ['festival sem payload', { commandId: uuid, type: 'holdFestival' }],
    [
      'negociação sem o dia da cotação',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'wood', direction: 'sell', amount: 10 },
      },
    ],
    [
      'negociação de ouro por ouro',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'gold', direction: 'sell', amount: 10, quoteDay: 3 },
      },
    ],
    [
      'negociação de armas, que são de outra tarefa (o ferro entrou na V4B-T1)',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'weapons', direction: 'buy', amount: 10, quoteDay: 3 },
      },
    ],
    [
      'negociação que não é compra nem venda',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'wood', direction: 'barter', amount: 10, quoteDay: 3 },
      },
    ],
    [
      'negociação de meia unidade',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'wood', direction: 'sell', amount: 1.5, quoteDay: 3 },
      },
    ],
    [
      'negociação com o preço escolhido pelo cliente',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'wood', direction: 'sell', amount: 10, quoteDay: 3, unitPrice: 9000 },
      },
    ],
    [
      'negociação com a cotação em texto',
      {
        commandId: uuid,
        type: 'trade',
        payload: { resource: 'wood', direction: 'sell', amount: 10, quoteDay: '3' },
      },
    ],
    [
      'caravana sem dizer se vai com escolta',
      { commandId: uuid, type: 'sendCaravan', payload: { resource: 'wood', amount: 10 } },
    ],
    [
      'caravana sem o dia da cotação',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 10, escortHeroId: null },
      },
    ],
    [
      'caravana de ouro',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'gold', amount: 10, escortHeroId: null, quoteDay: 3 },
      },
    ],
    [
      'caravana de meia unidade',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 1.5, escortHeroId: null, quoteDay: 3 },
      },
    ],
    [
      'caravana com o preço escolhido pelo cliente',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 10, escortHeroId: null, unitPrice: 9000, quoteDay: 3 },
      },
    ],
    [
      'caravana com o desfecho escolhido pelo cliente',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 10, escortHeroId: null, ambushed: false, quoteDay: 3 },
      },
    ],
    [
      'caravana com a chegada escolhida pelo cliente',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 10, escortHeroId: null, arrivesAtMs: 1, quoteDay: 3 },
      },
    ],
    [
      'caravana com duas escoltas',
      {
        commandId: uuid,
        type: 'sendCaravan',
        payload: { resource: 'wood', amount: 10, escortHeroId: ['hero-1', 'hero-2'], quoteDay: 3 },
      },
    ],
    [
      'Mestre sem dizer para onde vai',
      { commandId: uuid, type: 'assignMaster', payload: { masterId: 'master-1' } },
    ],
    [
      'Mestre em edifício que não produz',
      {
        commandId: uuid,
        type: 'assignMaster',
        payload: { masterId: 'master-1', building: 'tavern' },
      },
    ],
    [
      'Mestre com a adaptação escolhida pelo cliente',
      {
        commandId: uuid,
        type: 'assignMaster',
        payload: { masterId: 'master-1', building: 'farm', adaptingUntilMs: 0 },
      },
    ],
    [
      'Mestre com o bônus escolhido pelo cliente',
      {
        commandId: uuid,
        type: 'assignMaster',
        payload: { masterId: 'master-1', building: 'farm', bonus: { num: 1, den: 1 } },
      },
    ],
    [
      'dois Mestres em uma ordem',
      {
        commandId: uuid,
        type: 'assignMaster',
        payload: { masterId: ['master-1', 'master-2'], building: 'farm' },
      },
    ],
    [
      'festival com a duração escolhida pelo cliente',
      { commandId: uuid, type: 'holdFestival', payload: { days: 30 } },
    ],
    [
      'expedição sem Postura',
      {
        commandId: uuid,
        type: 'sendExpedition',
        payload: { modelId: 'patrol', heroIds: ['hero-1'] },
      },
    ],
    [
      'expedição com Postura desconhecida',
      {
        commandId: uuid,
        type: 'sendExpedition',
        payload: { modelId: 'patrol', heroIds: ['hero-1'], posture: 'reckless' },
      },
    ],
    [
      'expedição com a equipe que não é lista',
      {
        commandId: uuid,
        type: 'sendExpedition',
        payload: { modelId: 'patrol', heroIds: 'hero-1', posture: 'bold' },
      },
    ],
    [
      'expedição com a variante escolhida pelo cliente',
      {
        commandId: uuid,
        type: 'sendExpedition',
        payload: { modelId: 'patrol', heroIds: ['hero-1'], posture: 'bold', variant: 2 },
      },
    ],
    [
      'expedição com uma equipe sem fim',
      {
        commandId: uuid,
        type: 'sendExpedition',
        payload: {
          modelId: 'patrol',
          heroIds: Array.from({ length: 13 }, (_, index) => `hero-${index + 1}`),
          posture: 'bold',
        },
      },
    ],
    [
      'escolha de caminho sem dizer qual',
      { commandId: uuid, type: 'chooseExpeditionPath', payload: { expeditionId: 'expedition-1' } },
    ],
    [
      'escolha de caminho com o nó de destino escolhido pelo cliente',
      {
        commandId: uuid,
        type: 'chooseExpeditionPath',
        payload: { expeditionId: 'expedition-1', optionId: 'stream', next: 'glade' },
      },
    ],
    [
      'escolha de caminho com texto que o banco não guarda',
      {
        commandId: uuid,
        type: 'chooseExpeditionPath',
        payload: { expeditionId: 'expedition-1', optionId: 'stream\u0000' },
      },
    ],
    [
      'equipar sem dizer o item',
      { commandId: uuid, type: 'equipItem', payload: { heroId: 'hero-1' } },
    ],
    [
      'equipar escolhendo o espaço pelo cliente',
      {
        commandId: uuid,
        type: 'equipItem',
        payload: { heroId: 'hero-1', itemId: 'item-1', slot: 'weapon' },
      },
    ],
    [
      'equipar com texto que o banco não guarda',
      { commandId: uuid, type: 'equipItem', payload: { heroId: 'hero-1', itemId: 'item\u0000' } },
    ],
    [
      'desequipar um espaço que não existe',
      { commandId: uuid, type: 'unequipItem', payload: { heroId: 'hero-1', slot: 'ring' } },
    ],
    [
      'desequipar dizendo o item',
      {
        commandId: uuid,
        type: 'unequipItem',
        payload: { heroId: 'hero-1', slot: 'weapon', itemId: 'item-1' },
      },
    ],
  ])('recusa %s', (_, command) => {
    expect(CommandSchema.safeParse(command).success).toBe(false);
  });
});

describe('ViewStateSchema', () => {
  it('aceita o destino Exército dos objetivos de guerra sem expor regras no cliente (V4H-T3)', () => {
    const state = createInitialState('objetivos-v04', {
      settlementName: 'Pedra Alta',
      timezone: 'America/Sao_Paulo',
      vigilHourLocal: 20,
      difficulty: 'lord',
      timeScale: 1,
    });
    const view = deriveViewState(state, 0);
    view.objectives[0]!.target = { kind: 'army' };
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
  });
  const settings = {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    difficulty: 'lord' as const,
    timeScale: 1,
  };

  it('aceita o que o motor produz, do estado inicial a uma semana de jogo', () => {
    let state = createInitialState('pedra-alta', settings);
    expect(ViewStateSchema.safeParse(deriveViewState(state, 0)).error).toBeUndefined();
    const started = applyCommand(
      state,
      { commandId: uuid, type: 'startConstruction', payload: { building: 'farm' } },
      0,
    );
    if (started.ok) {
      state = started.state;
    }
    for (const hour of [1, 40, 168]) {
      state = advanceTo(state, hour * 3_600_000).state;
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    }
  });

  it('aceita as quatro estações, a conta da lenha e o frio, em mais de um ritmo', () => {
    // Todos na Fazenda e a madeira inteira em uma obra: o inverno chega sem lenha nenhuma.
    let state = createInitialState('pedra-alta', settings);
    for (const [type, payload] of [
      ['setWorkers', { building: 'farm', count: 5 }],
      ['startConstruction', { building: 'quarry' }],
    ] as const) {
      const result = applyCommand(state, { commandId: uuid, type, payload } as Command, 0);
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
    }
    const seen = new Set<string>();
    const events: EngineEvent[] = [];
    // Primavera, verão, outono (com a previsão da lenha), inverno (com frio) e a primavera
    // seguinte, em horas de jogo.
    for (const hour of [10, 60, 140, 150, 170]) {
      const advanced = advanceTo(state, hour * 3_600_000);
      state = advanced.state;
      events.push(...advanced.events);
      for (const timeScale of [1, 3, 0.5]) {
        const view = deriveViewState(state, state.lastProcessedAt, { timeScale });
        expect(
          ViewStateSchema.safeParse(view).error,
          `${hour} h, ritmo ${timeScale}`,
        ).toBeUndefined();
        seen.add(view.calendar.season);
        if (hour === 140) {
          expect(view.calendar.nextSeason.firewood).not.toBeNull();
        }
        if (hour === 150) {
          expect(view.winter?.cold).not.toBeNull();
        }
      }
    }
    expect([...seen].sort()).toEqual(['autumn', 'spring', 'summer', 'winter']);

    // Os eventos do frio passam pelo contrato de evento da API como os outros.
    const cold = events.filter((event) => event.type.startsWith('cold'));
    expect(cold.map((event) => event.type)).toEqual(['coldStarted', 'coldEnded']);
    for (const [index, event] of cold.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
    }
  });

  it('aceita o Conselho: cartas na mesa, a resposta, a expiração e os eventos delas', () => {
    // Uma partida nova no ritmo Rápido: a primeira carta chega com 8 h de jogo, a segunda com
    // 16 h, e a mesa fica cheia. Sem resposta, expiram 72 h de jogo depois de chegar.
    let state = createInitialState('pedra-alta', { ...settings, timeScale: 3 });
    const events: EngineEvent[] = [];
    const advance = (hour: number) => {
      const advanced = advanceTo(state, hour * 3_600_000);
      state = advanced.state;
      events.push(...advanced.events);
      return deriveViewState(state, state.lastProcessedAt);
    };
    expect(advance(1)).toMatchObject({ council: { pending: [] }, pendingDecisions: [] });

    const full = advance(17);
    expect(ViewStateSchema.safeParse(full).error).toBeUndefined();
    expect(full.council.pending).toHaveLength(2);
    expect(full.council).toMatchObject({ blockedByPending: true, nextCardInSeconds: null });
    expect(full.pendingDecisions.map((entry) => entry.kind)).toEqual(['card', 'card']);
    const [first] = full.council.pending;
    expect(first?.options.length).toBeGreaterThanOrEqual(2);

    // A resposta é uma ordem como as outras, com a ocorrência e a opção que a visão mostrou.
    const order = {
      commandId: uuid,
      type: 'answerCard',
      payload: { instanceId: first?.instanceId ?? '', optionId: first?.defaultOptionId ?? '' },
    } as const;
    expect(CommandSchema.safeParse(order).error).toBeUndefined();
    const answered = applyCommand(state, order, state.lastProcessedAt);
    if (!answered.ok) {
      throw new Error(answered.message);
    }
    state = answered.state;
    events.push(...answered.events);
    // A outra fica sem resposta e expira.
    expect(ViewStateSchema.safeParse(advance(100)).error).toBeUndefined();

    const cards = events.filter((event) => event.type.startsWith('card'));
    expect(new Set(cards.map((event) => event.type))).toEqual(
      new Set(['cardDrawn', 'cardAnswered', 'cardExpired']),
    );
    for (const [index, event] of cards.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
    }
  });

  it('recusa um campo a mais no Conselho e uma decisão pendente de um tipo que não existe', () => {
    const state = advanceTo(createInitialState('pedra-alta', settings), 9 * 3_600_000).state;
    const view = deriveViewState(state, state.lastProcessedAt);
    const [card] = view.council.pending;
    if (card === undefined) {
      throw new Error('O teste esperava uma carta na mesa.');
    }
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    const parses = (changed: object) => ViewStateSchema.safeParse({ ...view, ...changed }).success;
    // O que o servidor nunca manda: flags, o efeito escondido de uma opção, o gerador.
    expect(parses({ council: { ...view.council, flags: {} } })).toBe(false);
    const leaking = { ...card, options: card.options.map((option) => ({ ...option, hidden: {} })) };
    expect(parses({ council: { ...view.council, pending: [leaking] } })).toBe(false);
    expect(parses({ council: { ...view.council, pending: [{ ...card, cardId: 'x' }] } })).toBe(
      false,
    );
    expect(parses({ council: { ...view.council, nextAudienceInSeconds: null } })).toBe(false);
    // De onde a carta vem é um objeto fechado ou nada: nunca o id de uma flag.
    const from = { title: 'x', optionLabel: 'y', text: 'z' };
    const following = (followsFrom: unknown) =>
      parses({ council: { ...view.council, pending: [{ ...card, followsFrom }] } });
    expect(following(from)).toBe(true);
    expect(following({ ...from, flag: 'commonGranary.open' })).toBe(false);
    // A lista de decisões é fechada por tipo: a carta e, desde o protocolo 3, a encruzilhada.
    // Um terceiro tipo, ou um campo a mais, é recusado.
    const decision = { id: 'x', title: 'y', expiresInSeconds: 1 };
    expect(parses({ pendingDecisions: [{ kind: 'crossroads', ...decision }] })).toBe(true);
    expect(parses({ pendingDecisions: [{ kind: 'card', ...decision }] })).toBe(true);
    expect(parses({ pendingDecisions: [{ kind: 'caravan', ...decision }] })).toBe(false);
    expect(
      parses({ pendingDecisions: [{ kind: 'crossroads', ...decision, nodeId: 'fork' }] }),
    ).toBe(false);
    expect(parses({ pendingDecisions: [{ ...decision }] })).toBe(false);
    expect(parses({ pendingDecisions: [] })).toBe(true);
    const without: Partial<typeof view> = { ...view };
    delete without.council;
    expect(ViewStateSchema.safeParse(without).success).toBe(false);
  });

  it('a Ameaça sem a Torre de Vigia: a forma fechada recusa qualquer coisa que a névoa esconde', () => {
    // 30 h de jogo: a Ameaça chegou a 30 na virada, e os lobos do roteiro a derrubaram a zero.
    const state = advanceTo(createInitialState('pedra-alta', settings), 30 * 3_600_000).state;
    expect(state.map.threat).toBe(0);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    expect(view.threat).toEqual({
      known: false,
      text: 'Sem uma Torre de Vigia, ninguém sabe o que ronda o feudo.',
      incoming: null,
      clearedText: null,
      watchtower: view.threat.watchtower,
      defense: {
        building: 'palisade',
        palisadeLevel: 0,
        text: 'Sem Paliçada, nada segura um ataque.',
        next: 'Paliçada Nv1: segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago.',
        wall: view.threat.defense.wall,
        tower: { damageText: null, revealsComposition: 'none' },
      },
    });
    const parses = (threat: object) => ViewStateSchema.safeParse({ ...view, threat }).success;
    expect(parses(view.threat)).toBe(true);
    // Um servidor que mandasse o número, a tendência, as origens, os tiles ou uma incursão a
    // quem não tem Torre é recusado pelo próprio contrato.
    expect(parses({ ...view.threat, level: 75 })).toBe(false);
    expect(parses({ ...view.threat, trend: 'Sobe 5 a cada dia de jogo.' })).toBe(false);
    expect(parses({ ...view.threat, sources: [] })).toBe(false);
    expect(parses({ ...view.threat, tiles: [] })).toBe(false);
    expect(parses({ ...view.threat, nextLevel: 80 })).toBe(false);
    // Nem a chance de uma incursão, nem a regra, nem o que ela custa.
    expect(parses({ ...view.threat, raidChancePercent: 25 })).toBe(false);
    expect(parses({ ...view.threat, raidRisk: 'x' })).toBe(false);
    expect(parses({ ...view.threat, raidCosts: [] })).toBe(false);
    const incoming = {
      enemy: 'wolves',
      size: null,
      enemyLabel: 'Lobos',
      inSeconds: 60,
      sizeText: null,
      text: 'x',
      costText: 'x',
      defenseText: 'Sem Paliçada, nada segura este ataque.',
    };
    expect(parses({ ...view.threat, incoming })).toBe(false);
    // Nem o estado do mapa, nem as incursões marcadas, em forma nenhuma.
    expect(parses({ ...view.threat, map: state.map })).toBe(false);
    expect(parses({ ...view.threat, scheduledRaids: [] })).toBe(false);
    const without: Partial<typeof view> = { ...view };
    delete without.threat;
    expect(ViewStateSchema.safeParse(without).success).toBe(false);
    // Os eventos também não contam: nenhum fala da Ameaça a quem não tem vigias. Os uivos e a
    // incursão sofrida chegam, sem o número e sem aviso.
    const { events } = advanceTo(createInitialState('pedra-alta', settings), 30 * 3_600_000);
    expect(events.filter((event) => event.type === 'threatRose')).toEqual([]);
    expect(events.filter((event) => event.type === 'raidAnnounced')).toEqual([]);
    const wolves = events.filter((event) => /^(wolvesHowl|raid|villagerInjured)/.test(event.type));
    expect(wolves.map((event) => event.type)).toEqual([
      'wolvesHowl',
      'raidSuffered',
      'villagerInjured',
    ]);
    for (const [index, event] of wolves.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-02T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
      expect(Object.keys(event.data).filter((key) => /threat/i.test(key))).toEqual([]);
    }
    // O ferido aparece na visão de quem não tem Torre: é gente do feudo, não é a Ameaça.
    expect(view.population).toMatchObject({ injured: 1, secondsToNextRecovery: 7200 });
    expect(view.population.injuredNote).toContain('1 aldeão ferido na incursão');
  });

  it('a Ameaça com a Torre de Vigia: o número, a tendência, as origens, os tiles e a incursão à vista', () => {
    // A Torre e a Ameaça postas à mão em um feudo novo (a Ameaça em 42): a virada das 28 h cruza
    // os 70, e é também o instante em que os vigias do nível 2 avistam os lobos do roteiro, que
    // chegam às 30 h.
    const start = createInitialState('pedra-alta', settings);
    start.settlement.buildings.townHall = 2;
    start.settlement.buildings.watchtower = 2;
    start.map.threat = 42;
    const { state, events } = advanceTo(start, 28 * 3_600_000);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    expect(view.threat).toMatchObject({
      known: true,
      text: 'Ameaça 70 de 100.',
      level: 70,
      max: 100,
      risePerDay: 2,
      // A virada das 30 h sobe 2 e traz os lobos à vista, que a derrubam em 35.
      nextLevel: 37,
      nextRiseInSeconds: 7200,
      trend:
        'Sobe 2 a cada dia de jogo (2 h), e a incursão à vista a faz cair 35: na próxima virada, vai de 70 para 37.',
      sources: ['+2/dia: Covil de Lobos'],
      tiles: [{ id: 'wolfDen', label: 'Covil de Lobos', active: true }],
      raidChancePercent: 0,
      raidRisk:
        'Há uma incursão a caminho, e só há uma por vez: nenhuma outra é marcada até ela chegar. Toda incursão, repelida ou sofrida, baixa a Ameaça em 35.',
      raidCosts: [
        'Ataques leves: levam 10% do estoque de comida e madeira e ferem 1 aldeão.',
        'Ataques médios: levam 15% do estoque de comida e madeira e ferem 2 aldeões.',
        'Quem se fere fica 2 h sem trabalhar e volta ao ofício sozinho. Um ataque com perdas tira 10 da moral por 2 dias de jogo (4 h).',
      ],
      incoming: {
        enemy: 'wolves',
        enemyLabel: 'Lobos',
        inSeconds: 7200,
        sizeText: 'uma matilha pequena',
        text: 'Lobos a caminho. Os vigias contam uma matilha pequena.',
        defenseText: 'Sem Paliçada, nada segura este ataque.',
      },
    });
    const announced = events.filter((event) => event.type === 'raidAnnounced');
    expect(announced.map((event) => event.data)).toEqual([
      { raidId: 'wolvesYear1', enemy: 'wolves', warning: 'sized', size: 'light' },
    ]);
    expect(
      GameEventSchema.safeParse({ ...announced[0], seq: 9, at: '2026-10-01T12:00:00.000Z' }).error,
    ).toBeUndefined();
    const rose = events.filter((event) => event.type === 'threatRose');
    expect(rose.map((event) => event.data)).toEqual([{ threat: 70, previousThreat: 68, mark: 70 }]);
    for (const [index, event] of rose.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
    }

    const parses = (threat: object) => ViewStateSchema.safeParse({ ...view, threat }).success;
    const incoming = {
      enemy: 'wolves',
      size: 'light',
      enemyLabel: 'Lobos',
      inSeconds: 1200,
      sizeText: 'uma matilha pequena',
      text: 'Lobos a caminho. Os vigias contam uma matilha pequena.',
      costText:
        'Sem defesa, uma matilha pequena leva 10% do estoque de comida e madeira (hoje, 18 de comida e 12 de madeira) e fere 1 aldeão, que fica 40 min sem trabalhar.',
      defenseText: 'Sem Paliçada, nada segura este ataque.',
      compositionText: null,
    };
    expect(parses({ ...view.threat, incoming })).toBe(true);
    expect(parses({ ...view.threat, incoming: null })).toBe(true);
    // O que a Paliçada faz à incursão e o que ela custa vêm sempre: sem uma das frases, a forma
    // é recusada.
    expect(parses({ ...view.threat, incoming: { ...incoming, defenseText: undefined } })).toBe(
      false,
    );
    expect(parses({ ...view.threat, incoming: { ...incoming, costText: undefined } })).toBe(false);
    // A regra das incursões também: a chance, a frase e o custo de cada tamanho.
    for (const field of ['raidChancePercent', 'raidRisk', 'raidCosts']) {
      const missing: Record<string, unknown> = { ...view.threat };
      delete missing[field];
      expect(parses(missing), field).toBe(false);
    }
    expect(parses({ ...view.threat, incoming: { ...incoming, sizeText: null } })).toBe(true);
    // O tamanho tem chave pública desde a V4E-T3; ids desconhecidos continuam recusados.
    expect(parses({ ...view.threat, incoming: { ...incoming, size: 'huge' } })).toBe(false);
    expect(parses({ ...view.threat, incoming: { ...incoming, enemy: 'dragons' } })).toBe(false);
    expect(parses({ ...view.threat, incoming: { ...incoming, atMs: 1 } })).toBe(false);
    // Com a Torre, a forma é a completa: faltar o número é erro.
    const noLevel: Record<string, unknown> = { ...view.threat };
    delete noLevel.level;
    expect(parses(noLevel)).toBe(false);
    expect(parses({ ...view.threat, known: false })).toBe(false);
    expect(
      parses({ ...view.threat, watchtower: { building: 'watchtower', level: 2, text: 'x' } }),
    ).toBe(false);
    expect(
      parses({ ...view.threat, watchtower: { ...view.threat.watchtower, building: 'tower' } }),
    ).toBe(false);
    expect(parses({ ...view.threat, defense: { palisadeLevel: 0 } })).toBe(false);
    // A defesa diz qual é o edifício e o que a próxima obra muda (`null` no teto), e mais nada:
    // a Paliçada não tem vida, dano nem reparo nesta versão.
    const { defense } = view.threat;
    expect(parses({ ...view.threat, defense: { ...defense, next: null } })).toBe(true);
    expect(parses({ ...view.threat, defense: { ...defense, building: 'stoneWall' } })).toBe(false);
    expect(parses({ ...view.threat, defense: { ...defense, next: undefined } })).toBe(false);
    expect(parses({ ...view.threat, defense: { ...defense, hp: 600 } })).toBe(false);
    expect(parses({ ...view.threat, raidChance: 30 })).toBe(false);

    // Duas horas depois os lobos chegam. Com a Paliçada, recuam; sem ela, levam uma parte do
    // estoque e ferem um aldeão, que sara um dia de jogo depois. Tudo passa pelo contrato.
    const walled = createInitialState('pedra-alta', settings);
    walled.settlement.buildings = {
      ...walled.settlement.buildings,
      townHall: 3,
      watchtower: 2,
      palisade: 1,
    };
    const stories = [advanceTo(walled, 32 * 3_600_000), advanceTo(state, 32 * 3_600_000)];
    const told = stories.flatMap((story) =>
      story.events.filter((event) => /^(raid|villager(Injured|Recovered))/.test(event.type)),
    );
    expect(told.map((event) => event.type)).toEqual([
      'raidAnnounced',
      'raidRepelled',
      'raidSuffered',
      'villagerInjured',
      'villagerRecovered',
    ]);
    for (const [index, event] of told.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-02T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    // Quem tem vigias lê nos eventos a Ameaça antes e depois da incursão.
    expect(told[1]?.data).toMatchObject({ warning: 'sized', previousThreat: 30, threat: 0 });
    expect(told[2]?.data).toMatchObject({ injured: 1, palisadeLevelNeeded: 1 });
    for (const story of stories) {
      const after = deriveViewState(story.state, story.state.lastProcessedAt);
      expect(ViewStateSchema.safeParse(after).error).toBeUndefined();
    }
    // Com um ferido de cama, a visão diz quantos são, quando sara e de que edifício saiu.
    const hurt = deriveViewState(state, 30 * 3_600_000 + 600_000);
    expect(ViewStateSchema.safeParse(hurt).error).toBeUndefined();
    expect(hurt.population).toMatchObject({ injured: 1, secondsToNextRecovery: 6600 });
    const people = (population: object) =>
      ViewStateSchema.safeParse({ ...hurt, population }).success;
    expect(people({ ...hurt.population, injuredNote: null })).toBe(true);
    expect(people({ ...hurt.population, injured: undefined })).toBe(false);
    expect(people({ ...hurt.population, injuredUntilMs: 1 })).toBe(false);
    const workers = hurt.workers.map((row) => ({ ...row, injured: undefined }));
    expect(ViewStateSchema.safeParse({ ...hurt, workers }).success).toBe(false);
  });

  it('a Paliçada é um edifício como os outros nas ordens, e a visão dela passa pelo contrato em todo nível', () => {
    for (const type of ['startConstruction', 'planConstruction', 'cancelConstruction'] as const) {
      const command = { commandId: uuid, type, payload: { building: 'palisade' } };
      expect(CommandSchema.safeParse(command).success, type).toBe(true);
    }
    const fresh = deriveViewState(createInitialState('pedra-alta', settings), 0);
    expect(
      fresh.constructions.available.find((entry) => entry.building === 'palisade'),
    ).toMatchObject({
      blockedCode: 'GATE_LOCKED',
      effect:
        'Segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago.',
    });
    for (const palisade of [0, 1, 2, 3, 6]) {
      for (const watchtower of [0, 1, 2, 3, 5]) {
        const state = createInitialState('pedra-alta', settings);
        state.settlement.buildings.townHall = 3;
        state.settlement.buildings.palisade = palisade;
        state.settlement.buildings.watchtower = watchtower;
        state.horde.scheduledRaids = [
          {
            id: 'threat-1',
            atMs: 30 * 60_000,
            kind: 'threat',
            enemy: 'wolves',
            size: 'medium',
            announcedAtMs: null,
            composition: null,
          },
        ];
        const view = deriveViewState(state, 0);
        expect(ViewStateSchema.safeParse(view).error, `${palisade}/${watchtower}`).toBeUndefined();
        expect(view.threat.defense.palisadeLevel).toBe(palisade);
        expect(view.threat.defense.next === null).toBe(palisade === 6);
        // A frase sobre a incursão só existe com vigias; a da defesa, sempre.
        expect(view.threat.incoming === null).toBe(watchtower === 0);
        if (view.threat.incoming !== null) {
          expect(view.threat.incoming.defenseText).toMatch(/Paliçada/);
        }
      }
    }
  });

  it('a recusa do teto da Paliçada chega pelo motor, sem promessa de versão futura', () => {
    const state = createInitialState('pedra-alta', settings);
    state.settlement.buildings.townHall = 8;
    state.settlement.buildings.palisade = 6;
    const refused = applyCommand(
      state,
      { commandId: uuid, type: 'startConstruction', payload: { building: 'palisade' } },
      0,
    );
    expect(refused).toMatchObject({
      ok: false,
      code: 'MAX_LEVEL',
      message: 'A Paliçada já está no nível máximo.',
    });
  });

  it('a Torre de Vigia é um edifício como os outros nas ordens e na lista de obras', () => {
    for (const type of ['startConstruction', 'planConstruction', 'cancelConstruction'] as const) {
      const command = { commandId: uuid, type, payload: { building: 'watchtower' } };
      expect(CommandSchema.safeParse(command).success, type).toBe(true);
    }
    const view = deriveViewState(createInitialState('pedra-alta', settings), 0);
    const tower = view.constructions.available.find((entry) => entry.building === 'watchtower');
    expect(tower?.effect).toBe(
      'Mostra a Ameaça com a explicação e avisa de uma incursão com 1 h de antecedência.',
    );
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
  });

  it('recusa um campo a mais na conta da lenha e no frio', () => {
    let state = createInitialState('pedra-alta', settings);
    state = advanceTo(state, 145 * 3_600_000).state;
    const view = deriveViewState(state, state.lastProcessedAt);
    if (view.winter === null) {
      throw new Error('O teste esperava o inverno.');
    }
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    const extra = {
      ...view,
      winter: { ...view.winter, firewood: { ...view.winter.firewood, hint: 'x' } },
    };
    expect(ViewStateSchema.safeParse(extra).success).toBe(false);
    const noText = { ...view, winter: { ...view.winter, cold: { secondsElapsed: 1 } } };
    expect(ViewStateSchema.safeParse(noText).success).toBe(false);
  });

  it('aceita o armazenamento: limite, "cheio em", desperdício, obra do depósito e devolução cortada', () => {
    // Dois lenhadores e dois fazendeiros: a madeira enche o Pátio no segundo dia real.
    let state = createInitialState('pedra-alta', { ...settings, difficulty: 'ironKing' });
    const order = (type: Command['type'], payload: unknown) => {
      const result = applyCommand(
        state,
        { commandId: uuid, type, payload } as Command,
        state.lastProcessedAt,
      );
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      return result.events;
    };
    order('setWorkers', { building: 'farm', count: 2 });
    order('setWorkers', { building: 'lumberMill', count: 2 });
    order('setWorkers', { building: 'quarry', count: 1 });
    const rising = deriveViewState(state, 0, { timeScale: 3 });
    expect(ViewStateSchema.safeParse(rising).error).toBeUndefined();
    const wood = rising.resources.find((row) => row.id === 'wood');
    // Rei de Ferro: 400. Faltam 280: os dois lenhadores, recém-chegados, rendem 8 por hora de
    // jogo no primeiro dia e 16 depois, com a experiência que sobe a cada virada e a moral que
    // a primeira virada leva a 60. A previsão conta tudo isso: 61.024.810 ms de jogo, vistos
    // no ritmo 3.
    expect(wood).toMatchObject({
      cap: 400,
      capBreakdown: '500 iniciais × 0,8 (Rei de Ferro) = 400',
      storageBuilding: 'warehouse',
      storageLabel: 'Pátio',
      full: false,
      fullInSeconds: 20_342,
      fullNote: null,
      wastingPerHour: 0,
      wastedToday: 0,
    });

    const events: EngineEvent[] = [];
    const advanced = advanceTo(state, 28 * 3_600_000);
    state = advanced.state;
    events.push(...advanced.events);
    const full = deriveViewState(state, state.lastProcessedAt, { timeScale: 3 });
    expect(ViewStateSchema.safeParse(full).error).toBeUndefined();
    // 28 horas de jogo são 14 viradas de dia (duas horas antes de os lobos do roteiro levarem
    // parte da madeira): a Serraria tem 56 de experiência (× 1,168), a moral está em 60
    // (× 1,05), e os dois lenhadores perdem 16 × 1,168 × 1,05 por hora de jogo, 58,9 por hora
    // real.
    expect(full.resources.find((row) => row.id === 'wood')).toMatchObject({
      full: true,
      fullInSeconds: null,
      wastingPerHour: 58.9,
    });
    expect(full.resources.find((row) => row.id === 'gold')).toMatchObject({
      cap: null,
      storageBuilding: null,
      full: false,
    });

    // O Salão no nível 2 e o Armazém em obra: a devolução do cancelamento sai com o corte.
    events.push(...order('startConstruction', { building: 'townHall' }));
    const hall = advanceTo(state, 31 * 3_600_000);
    state = hall.state;
    events.push(...hall.events, ...order('startConstruction', { building: 'warehouse' }));
    const building = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(building).error).toBeUndefined();
    expect(building.constructions.active?.refund).toEqual([
      { resource: 'wood', label: 'Madeira', amount: 128, lost: 0 },
      { resource: 'stone', label: 'Pedra', amount: 64, lost: 0 },
    ]);
    // A devolução sem o campo do que se perde não é do contrato.
    const withoutLost = { resource: 'wood', label: 'Madeira', amount: 128 };
    expect(
      ViewStateSchema.safeParse({
        ...building,
        constructions: {
          ...building.constructions,
          active: { ...building.constructions.active, refund: [withoutLost] },
        },
      }).success,
    ).toBe(false);
    const done = advanceTo(state, 40 * 3_600_000);
    events.push(...done.events);

    // Os eventos novos passam pelo contrato de evento da API, com os totais em `data`.
    const seen = new Set(events.map((event) => event.type));
    for (const type of ['storageFilled', 'storageWasted', 'buildingFounded'] as const) {
      expect(seen, type).toContain(type);
    }
    for (const [index, event] of events.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
    }
    const wasted = events.find((event) => event.type === 'storageWasted');
    expect(Object.keys(wasted?.data ?? {}).every((key) => key.startsWith('wasted_'))).toBe(true);
    const started = events.find(
      (event) => event.type === 'constructionStarted' && event.data.building === 'warehouse',
    );
    expect(started?.data).toEqual({
      building: 'warehouse',
      level: 1,
      spent_wood: 160,
      spent_stone: 80,
    });
  });

  it('aceita as filas de obras e as planejadas: a fila fechada, a espera de cada uma e o início sozinho', () => {
    let state = createInitialState('pedra-alta', { ...settings, timeScale: 3 });
    const events: EngineEvent[] = [];
    const order = (type: Command['type'], payload: unknown) => {
      const result = applyCommand(
        state,
        { commandId: uuid, type, payload } as Command,
        state.lastProcessedAt,
      );
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      events.push(...result.events);
    };
    order('setWorkers', { building: 'lumberMill', count: 3 });
    order('setWorkers', { building: 'farm', count: 2 });
    order('startConstruction', { building: 'housing' });
    order('planConstruction', { building: 'quarry', autoStart: true });
    order('planConstruction', { building: 'farm' });
    const waiting = deriveViewState(state, 0);
    expect(ViewStateSchema.safeParse(waiting).error).toBeUndefined();
    expect(waiting.constructions).toMatchObject({
      queuesUnlocked: 1,
      queuesNote: 'A segunda fila abre com o Salão do Senhor Nv4.',
      queues: [{ building: 'housing' }],
    });
    expect(waiting.constructions.active).toEqual(waiting.constructions.queues[0]);
    expect(
      waiting.constructions.planned.map((entry) => [
        entry.building,
        entry.autoStart,
        entry.waiting,
      ]),
    ).toEqual([
      // 50 de madeira: os três lenhadores, recém-chegados, rendem 12 por hora de jogo no
      // primeiro dia (24 de madeira) e 25,502 depois (com 4 de experiência e a moral em 60).
      // São 10.870.301 ms de jogo, vistos no ritmo 3: 3.624 segundos reais.
      ['quarry', true, { reason: 'resources', text: 'espera 50 de madeira', etaSeconds: 3624 }],
      // A Fazenda é manual e também espera madeira: 10 a 12 por hora de jogo, 1.000 segundos reais.
      ['farm', false, { reason: 'resources', text: 'espera 10 de madeira', etaSeconds: 1000 }],
    ]);

    // A espera sem a frase, com um motivo desconhecido ou com um campo a mais não é do contrato.
    const [quarry] = waiting.constructions.planned;
    const withWaiting = (changed: unknown) => ({
      ...waiting,
      constructions: {
        ...waiting.constructions,
        planned: [{ ...quarry, waiting: changed }],
      },
    });
    expect(ViewStateSchema.safeParse(withWaiting(null)).success).toBe(true);
    for (const bad of [
      { reason: 'resources', etaSeconds: 1 },
      { reason: 'weather', text: 'espera o sol', etaSeconds: null },
      { reason: 'queue', text: 'espera', etaSeconds: null, since: 0 },
    ]) {
      expect(ViewStateSchema.safeParse(withWaiting(bad)).success).toBe(false);
    }
    const withoutMark = Object.fromEntries(
      Object.entries(quarry ?? {}).filter(([key]) => key !== 'autoStart'),
    );
    expect(
      ViewStateSchema.safeParse({
        ...waiting,
        constructions: { ...waiting.constructions, planned: [withoutMark] },
      }).success,
    ).toBe(false);

    // A obra começa sozinha, e o evento passa pelo contrato de evento da API.
    const advanced = advanceTo(state, 6 * 3_600_000);
    state = advanced.state;
    events.push(...advanced.events);
    const started = events.find((event) => event.type === 'constructionAutoStarted');
    // No instante que a visão anunciou.
    expect(started).toMatchObject({
      atMs: 10_870_301,
      data: { building: 'quarry', level: 2, spent_wood: 120, spent_gold: 30 },
    });
    for (const [index, event] of events.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
    }
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain('constructionAutoStarted');
    const after = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(after).error).toBeUndefined();
    expect(after.constructions.queues).toEqual([null]);
  });

  it('aceita os ofícios: as regras, a adaptação, a experiência e o ofício dominado', () => {
    let state = createInitialState('pedra-alta', { ...settings, timeScale: 3 });
    const order = (building: 'farm' | 'lumberMill' | 'quarry', count: number) => {
      const result = applyCommand(
        state,
        { commandId: uuid, type: 'setWorkers', payload: { building, count } },
        state.lastProcessedAt,
      );
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
    };
    order('farm', 2);
    order('lumberMill', 2);
    const view = deriveViewState(state, 0);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    // As regras chegam prontas, no ritmo da partida: o app não escreve número nenhum.
    expect(view.workersRules).toMatchObject({
      adaptationSeconds: 2400,
      adaptationText: 'Quem troca de ofício produz metade por 40 min.',
      experienceMax: 100,
      masteryMaxBonusPercent: 30,
    });
    expect(view.workers[1]).toMatchObject({
      building: 'lumberMill',
      assigned: 2,
      adapting: 2,
      adaptationEndsInSeconds: 2400,
      adaptingCohorts: [{ count: 2, endsInSeconds: 2400 }],
      // Por hora real, no ritmo 3: 24 de um lenhador adaptado, 12 de quem chega agora.
      perWorkerPerHour: 24,
      perNewWorkerPerHour: 12,
      grossPerHour: 24,
      experience: 0,
      masteryBonusPercent: 0,
      occupiedFrom: 1,
      experienceTrend: 'rising',
    });

    // Sem as regras, com uma tendência desconhecida ou com uma leva sem prazo, não é do contrato.
    const withoutRules = Object.fromEntries(
      Object.entries(view).filter(([key]) => key !== 'workersRules'),
    );
    expect(ViewStateSchema.safeParse(withoutRules).success).toBe(false);
    const withRow = (changed: object) => ({
      ...view,
      workers: [{ ...view.workers[0], ...changed }, ...view.workers.slice(1)],
    });
    expect(ViewStateSchema.safeParse(withRow({})).success).toBe(true);
    expect(ViewStateSchema.safeParse(withRow({ experienceTrend: 'booming' })).success).toBe(false);
    expect(ViewStateSchema.safeParse(withRow({ adaptingCohorts: [{ count: 1 }] })).success).toBe(
      false,
    );
    expect(ViewStateSchema.safeParse(withRow({ adaptationEndsInSeconds: null })).success).toBe(
      true,
    );
    expect(ViewStateSchema.safeParse(withRow({ posts: 4 })).success).toBe(false);

    // 25 dias de jogo depois, os dois ofícios ocupados chegam ao máximo: o evento passa pelo
    // contrato da API e é linha da Crônica.
    const advanced = advanceTo(state, 25 * 2 * 3_600_000);
    const mastered = advanced.events.filter((event) => event.type === 'craftMastered');
    expect(mastered.map((event) => event.data)).toEqual([
      { building: 'farm', experience: 100 },
      { building: 'lumberMill', experience: 100 },
    ]);
    for (const [index, event] of mastered.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-01T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
    }
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain('craftMastered');
    const after = deriveViewState(advanced.state, advanced.state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(after).error).toBeUndefined();
    expect(after.workers[1]).toMatchObject({
      experience: 100,
      masteryBonusPercent: 30,
      adapting: 0,
      adaptationEndsInSeconds: null,
      experienceTrend: 'steady',
    });
  });

  it('aceita a moral: a conta termo a termo, a próxima virada, a dica e quem chega e parte', () => {
    const start = createInitialState('pedra-alta', { ...settings, timeScale: 3 });
    const view = deriveViewState(start, 0);
    expect(ViewStateSchema.safeParse(view).error).toBeUndefined();
    // No ritmo 3 a virada do dia é em 40 min reais e a reserva de 24 h de jogo são 8 h.
    expect(view.morale).toMatchObject({
      value: 50,
      band: 'content',
      bandLabel: 'Contente',
      multiplierPercent: 100,
      nextUpdateInSeconds: 2400,
      terms: [
        { id: 'base', label: 'Base', amount: 50 },
        { id: 'foodReserve', label: 'Comida guardada para 8 h', amount: 10 },
      ],
      next: { value: 60, band: 'content', bandLabel: 'Contente', multiplierPercent: 105 },
      advice: null,
      notes: [],
      effects: [],
    });
    // O que recrutar custa à moral vem ao lado do custo em recursos, pronto.
    expect(view.recruitment.moraleNote).toBe(
      'Chamar aldeões agora gasta a comida guardada, que vale 10 de moral. Com as casas cheias a moral perde 10: para evitar, chame até 4.',
    );
    const withRecruitment = (changed: object) => ({
      ...view,
      recruitment: { ...view.recruitment, ...changed },
    });
    expect(ViewStateSchema.safeParse(withRecruitment({ moraleNote: null })).success).toBe(true);
    expect(ViewStateSchema.safeParse(withRecruitment({ moraleNote: 10 })).success).toBe(false);

    // Sem a moral, com uma faixa ou um termo desconhecido, ou com um campo a mais: fora do
    // contrato. A dica pode faltar (`null`); o resto, não.
    const withoutMorale = Object.fromEntries(
      Object.entries(view).filter(([key]) => key !== 'morale'),
    );
    expect(ViewStateSchema.safeParse(withoutMorale).success).toBe(false);
    const withMorale = (changed: object) => ({ ...view, morale: { ...view.morale, ...changed } });
    expect(ViewStateSchema.safeParse(withMorale({})).success).toBe(true);
    expect(
      ViewStateSchema.safeParse(withMorale({ advice: 'Ponha gente na Fazenda.' })).success,
    ).toBe(true);
    expect(ViewStateSchema.safeParse(withMorale({ band: 'furious' })).success).toBe(false);
    expect(
      ViewStateSchema.safeParse(
        withMorale({ terms: [{ id: 'market', label: 'Mercado', amount: 5 }] }),
      ).success,
    ).toBe(false);
    // Os termos da Taverna e do herói Devoto (V3C-T2) são do contrato.
    expect(
      ViewStateSchema.safeParse(
        withMorale({
          terms: [
            { id: 'tavern', label: 'Taverna Nv1', amount: 5 },
            { id: 'devout', label: 'Fé de Elvira', amount: 5 },
          ],
        }),
      ).success,
    ).toBe(true);
    expect(
      ViewStateSchema.safeParse(withMorale({ next: { ...view.morale.next, band: undefined } }))
        .success,
    ).toBe(false);
    expect(
      ViewStateSchema.safeParse(
        withMorale({ effects: [{ label: 'festa', amount: 5, endsInSeconds: 600, id: 'x' }] }),
      ).success,
    ).toBe(false);
    // O estado do gerador nunca faz parte da visão.
    expect(ViewStateSchema.safeParse(withMorale({ rng: [1, 2, 3, 4] })).success).toBe(false);

    // O feudo abandonado: a fome, a moral que despenca e quem vai embora. Tudo o que o motor
    // emite passa pelo contrato do evento, e a visão de cada momento, pelo da visão.
    // Com mais gente do que o feudo recém-fundado: no ritmo Rápido a fome só faz desertar com
    // 12 h reais (36 h de jogo), e até lá a moral baixa já teria levado um feudo de 5 ao piso.
    const crowded = {
      ...start,
      settlement: { ...start.settlement, population: { villagers: 14 } },
    };
    const abandoned = advanceTo(crowded, 40 * 2 * 3_600_000);
    const moraleTypes = ['moraleBandChanged', 'villagerLeft', 'villagerDeserted'];
    const emitted = abandoned.events.filter((event) => moraleTypes.includes(event.type));
    expect(new Set(emitted.map((event) => event.type))).toEqual(new Set(moraleTypes));
    for (const [index, event] of emitted.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-02T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
      // São notícia: linhas da Crônica.
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    expect(
      GameEventSchema.safeParse({
        seq: 1,
        type: 'villagerArrived',
        at: '2026-10-02T12:00:00.000Z',
        atMs: 7_200_000,
        text: 'No 2º dia da Primavera, um colono bateu ao portão, atraído pela fama de Pedra Alta. Agora são 6.',
        data: { villagers: 6, morale: 80 },
      }).error,
    ).toBeUndefined();
    const after = deriveViewState(abandoned.state, abandoned.state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(after).error).toBeUndefined();
    expect(after.morale).toMatchObject({ value: 0, band: 'desperate', multiplierPercent: 75 });
    // A base, a fome e os dias dela; e, quando os lobos acabaram de passar, o termo da incursão.
    expect(after.morale.terms.map((term) => term.id).slice(0, 3)).toEqual([
      'base',
      'famine',
      'famineDays',
    ]);
    expect(after.morale.advice).toContain('Fazenda');
    expect(after.population.villagers).toBe(3);
    // Os lobos passaram várias vezes pelo feudo abandonado: tudo o que eles deixaram nos
    // eventos passa pelo contrato, e nenhum desses eventos fica fora da Crônica.
    const raidTypes = ['wolvesHowl', 'raidSuffered', 'villagerInjured', 'villagerRecovered'];
    const raided = abandoned.events.filter((event) => raidTypes.includes(event.type));
    expect(new Set(raided.map((event) => event.type))).toEqual(new Set(raidTypes));
    for (const [index, event] of raided.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-02T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
  });

  it('aceita a guilda: os heróis, o soldo, o atraso com os prazos, a dispensa e os eventos deles', () => {
    // Nenhuma ordem dá um herói ainda (V3C-T3 e V3C-T2): o teste os põe na fundação, como o
    // motor os grava, com o contador de identidades em dia.
    const HOUR = 3_600_000;
    const order = (type: Command['type'], payload: unknown) =>
      ({ commandId: uuid, type, payload }) as Command;
    const start = createInitialState('guilda', settings);
    start.settlement.resources.gold = 6_000;
    start.guild.heroes = [
      {
        id: 'hero-1',
        name: 'Edda',
        gender: 'f',
        classId: 'warrior',
        level: 1,
        xp: 0,
        traits: ['loyal'],
        status: 'idle',
        injury: null,
        captivity: null,
        equipment: { weapon: null, armor: null, accessory: null },
        joinedAtMs: 0,
        freedAtMs: null,
        discontent: false,
      },
      {
        id: 'hero-2',
        name: 'Rolf',
        gender: 'm',
        classId: 'archer',
        level: 2,
        xp: 40,
        traits: ['prudent', 'tracker'],
        status: 'idle',
        injury: null,
        captivity: null,
        equipment: { weapon: null, armor: null, accessory: null },
        joinedAtMs: 0,
        freedAtMs: null,
        discontent: false,
      },
      {
        id: 'hero-3',
        name: 'Isolda',
        gender: 'f',
        classId: 'mage',
        level: 10,
        xp: 0,
        traits: [],
        status: 'idle',
        injury: null,
        captivity: null,
        equipment: { weapon: null, armor: null, accessory: null },
        joinedAtMs: 0,
        freedAtMs: null,
        discontent: false,
      },
    ];
    start.ids.hero = 3;
    const fed = applyCommand(start, order('setWorkers', { building: 'farm', count: 3 }), 0);
    if (!fed.ok) {
      throw new Error(fed.message);
    }

    const paid = deriveViewState(fed.state, 0);
    expect(ViewStateSchema.safeParse(paid).error).toBeUndefined();
    expect(paid.guild.heroes.map((hero) => [hero.name, hero.classLabel, hero.level])).toEqual([
      ['Edda', 'Guerreira', 1],
      ['Rolf', 'Arqueiro', 2],
      ['Isolda', 'Maga', 10],
    ]);
    expect(paid.guild.heroes[2]?.xpToNext).toBeNull();
    // O soldo cresce com o nível (resposta do autor de 2026-10-07): 2 + 3 + 20.
    expect(paid.guild.wage).toMatchObject({ perHour: 25, arrears: null });
    expect(typeof paid.guild.wage.coveredForSeconds).toBe('number');

    // Em toda hora de jogo de dois dias reais a visão passa pelo contrato: o soldo em dia, o
    // atraso aberto, os Descontentes, os que partem e a Leal que fica.
    const told: Array<{ type: string }> = [];
    let state = fed.state;
    let sawArrears = false;
    let sawDiscontent = false;
    for (let hour = 1; hour <= 48; hour += 1) {
      const step = advanceTo(state, hour * HOUR);
      state = step.state;
      told.push(...step.events);
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(ViewStateSchema.safeParse(view).error, `hora ${hour}`).toBeUndefined();
      sawArrears ||= view.guild.wage.arrears?.nextDepartureInSeconds !== undefined;
      sawDiscontent ||= view.guild.heroes.some((hero) => hero.discontent);
    }
    expect(sawArrears && sawDiscontent).toBe(true);
    expect(deriveViewState(state, state.lastProcessedAt).guild.heroes.map((h) => h.name)).toEqual([
      'Edda',
    ]);
    const dismissed = applyCommand(
      state,
      order('dismissHero', { heroId: 'hero-1' }),
      state.lastProcessedAt,
    );
    if (!dismissed.ok) {
      throw new Error(dismissed.message);
    }
    told.push(...dismissed.events);
    expect(
      ViewStateSchema.safeParse(deriveViewState(dismissed.state, state.lastProcessedAt)).error,
    ).toBeUndefined();
    const guildTypes = [
      'wageArrearsStarted',
      'heroDiscontent',
      'heroLeft',
      'heroDismissed',
      'wageArrearsEnded',
    ];
    const guildEvents = told.filter((event) => guildTypes.includes(event.type));
    expect(new Set(guildEvents.map((event) => event.type))).toEqual(new Set(guildTypes));
    for (const [index, event] of guildEvents.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-05T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    // A recusa do motor passa pelo contrato com o código novo.
    const refused = applyCommand(
      dismissed.state,
      order('dismissHero', { heroId: 'hero-1' }),
      state.lastProcessedAt,
    );
    expect(refused).toMatchObject({ ok: false, code: 'HERO_NOT_FOUND' });
  });

  it('aceita a Taverna: sem ela, com candidatos, a contratação, o festival e os eventos deles', () => {
    const HOUR = 3_600_000;
    const order = (type: Command['type'], payload: unknown) =>
      ({ commandId: uuid, type, payload }) as Command;
    const start = createInitialState('taverna', settings);
    const none = deriveViewState(start, 0);
    expect(ViewStateSchema.safeParse(none).error).toBeUndefined();
    expect(none.tavern).toMatchObject({ level: 0, offers: [], nextRotationInSeconds: null });
    expect(none.tavern.festival.available).toBe(false);

    start.settlement.buildings.townHall = 3;
    Object.assign(start.settlement.resources, {
      food: 400_000,
      wood: 400_000,
      stone: 400_000,
      gold: 900_000,
    });
    let state = start;
    const told: Array<{ type: string }> = [];
    const run = (command: Command) => {
      const result = applyCommand(state, command, state.lastProcessedAt);
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      told.push(...result.events);
    };
    const pass = (toMs: number) => {
      const step = advanceTo(state, toMs);
      state = step.state;
      told.push(...step.events);
      const view = deriveViewState(state, toMs);
      expect(ViewStateSchema.safeParse(view).error, `instante ${toMs}`).toBeUndefined();
      return view;
    };
    run(order('setWorkers', { building: 'farm', count: 3 }));
    run(order('startConstruction', { building: 'tavern' }));
    const open = pass(HOUR);
    expect(open.tavern.level).toBe(1);
    expect(open.tavern.offers).toHaveLength(2);
    expect(open.guild.heroLimit).toBe(2);
    expect(open.morale.terms.map((term) => term.id)).toContain('tavern');
    const [offer] = open.tavern.offers;
    run(order('hireHero', { offerId: offer?.offerId }));
    run(order('holdFestival', {}));
    const after = pass(HOUR);
    expect(after.guild.heroes.map((hero) => hero.name)).toEqual([offer?.name]);
    expect(after.tavern.offers).toHaveLength(1);
    expect(after.tavern.festival).toMatchObject({ available: false });
    expect(typeof after.tavern.festival.activeForSeconds).toBe('number');
    // Hora a hora por quinze dias de jogo: a rotação e o fim do festival passam pelo contrato.
    for (let hour = 2; hour <= 30; hour += 1) {
      pass(hour * HOUR);
    }
    const tavernTypes = ['heroHired', 'festivalHeld', 'festivalEnded'];
    const tavernEvents = told.filter((event) => tavernTypes.includes(event.type));
    expect(tavernEvents.map((event) => event.type)).toEqual(tavernTypes);
    for (const [index, event] of tavernEvents.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-05T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    // As recusas do motor passam pelo contrato com os códigos novos.
    const refuse = (command: Command) => applyCommand(state, command, state.lastProcessedAt);
    expect(refuse(order('hireHero', { offerId: offer?.offerId }))).toMatchObject({
      ok: false,
      code: 'OFFER_GONE',
    });
    expect(refuse(order('holdFestival', {}))).toMatchObject({
      ok: false,
      code: 'FESTIVAL_ALREADY_HELD',
    });
    expect(applyCommand(start, order('hireHero', { offerId: 'offer-1' }), 0)).toMatchObject({
      ok: false,
      code: 'TAVERN_REQUIRED',
    });
  });

  it('recusa na Taverna o que não é para o jogador ver: o modelo, o gerador e a próxima rotação', () => {
    const view = deriveViewState(createInitialState('s', settings), 0);
    const offer = {
      offerId: 'offer-1',
      name: 'Aldara',
      classLabel: 'Guerreira',
      level: 1,
      traits: [{ label: 'Corajosa', text: 'Rende mais.' }],
      price: 110,
      priceText: '110 de ouro',
      wagePerHour: 2,
      affordable: true,
      blockedReason: null,
    };
    const parse = (tavern: unknown) => ViewStateSchema.safeParse({ ...view, tavern }).success;
    expect(parse({ ...view.tavern, level: 1, offers: [offer] })).toBe(true);
    expect(parse({ ...view.tavern, offers: [{ ...offer, templateId: 'braveWarrior' }] })).toBe(
      false,
    );
    expect(parse({ ...view.tavern, offers: [{ ...offer, weight: 5 }] })).toBe(false);
    expect(parse({ ...view.tavern, offers: [{ ...offer, gender: 'f' }] })).toBe(false);
    expect(parse({ ...view.tavern, nextOffers: [offer] })).toBe(false);
    expect(parse({ ...view.tavern, nextRotationAtMs: 86_400_000 })).toBe(false);
    expect(parse({ ...view.tavern, rng: [1, 2, 3, 4] })).toBe(false);
    expect(parse({ ...view.tavern, festival: { ...view.tavern.festival, untilMs: 1 } })).toBe(
      false,
    );
    const withoutTavern = Object.fromEntries(
      Object.entries(view).filter(([key]) => key !== 'tavern'),
    );
    expect(ViewStateSchema.safeParse(withoutTavern).success).toBe(false);
  });

  it('aceita o Mercado: sem ele, no dia em que abre, depois do primeiro passeio do preço, e os eventos dele', () => {
    const HOUR = 3_600_000;
    const order = (type: Command['type'], payload: unknown) =>
      ({ commandId: uuid, type, payload }) as Command;
    const start = createInitialState('mercado', settings);
    const none = deriveViewState(start, 0);
    expect(ViewStateSchema.safeParse(none).error).toBeUndefined();
    expect(none.market).toMatchObject({ level: 0, prices: [], nextChangeInSeconds: null });

    start.settlement.buildings.townHall = 3;
    Object.assign(start.settlement.resources, {
      food: 400_000,
      wood: 400_000,
      stone: 400_000,
      gold: 900_000,
    });
    let state = start;
    const told: Array<{ type: string; data: Record<string, string | number> }> = [];
    const run = (command: Command) => {
      const result = applyCommand(state, command, state.lastProcessedAt);
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      told.push(...result.events);
    };
    const pass = (toMs: number) => {
      const step = advanceTo(state, toMs);
      state = step.state;
      told.push(...step.events);
      const view = deriveViewState(state, toMs);
      expect(ViewStateSchema.safeParse(view).error, `instante ${toMs}`).toBeUndefined();
      return view;
    };
    run(order('setWorkers', { building: 'farm', count: 3 }));
    run(order('startConstruction', { building: 'market' }));
    const open = pass(HOUR);
    expect(open.market.level).toBe(1);
    expect(open.market.prices.map((row) => row.resource)).toEqual([...MARKET_RESOURCE_IDS]);
    expect(open.market.quoteDay).toBe(0);
    run(order('trade', { resource: 'wood', direction: 'sell', amount: 100, quoteDay: 0 }));
    run(order('trade', { resource: 'stone', direction: 'buy', amount: 20, quoteDay: 0 }));
    // Hora a hora por quinze dias de jogo: o passeio do preço passa pelo contrato.
    for (let hour = 2; hour <= 30; hour += 1) {
      const view = pass(hour * HOUR);
      expect(view.market.quoteDay).toBe(Math.floor(hour / 2) + 1);
    }
    const traded = told.filter((event) => event.type === 'marketTraded');
    expect(traded.map((event) => event.data.direction)).toEqual(['sell', 'buy']);
    for (const [index, event] of traded.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-06T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    expect(
      GameEventSchema.safeParse({
        seq: 3,
        at: '2026-10-06T12:00:00.000Z',
        type: 'marketPriceSwing',
        atMs: 0,
        text: 'x',
        data: { resource: 'wood', mark: 'high', price: 1510 },
      }).error,
    ).toBeUndefined();
    // As recusas do motor passam pelo contrato com os códigos novos.
    const refuse = (command: Command) => applyCommand(state, command, state.lastProcessedAt);
    expect(
      refuse(order('trade', { resource: 'wood', direction: 'sell', amount: 1, quoteDay: 0 })),
    ).toMatchObject({ ok: false, code: 'PRICE_CHANGED' });
    const today = state.market.quoteDay;
    expect(
      refuse(order('trade', { resource: 'wood', direction: 'sell', amount: 201, quoteDay: today })),
    ).toMatchObject({ ok: false, code: 'DAILY_VOLUME_EXCEEDED' });
    expect(
      refuse(order('trade', { resource: 'wood', direction: 'sell', amount: 0, quoteDay: today })),
    ).toMatchObject({ ok: false, code: 'INVALID_AMOUNT' });
    expect(
      applyCommand(
        createInitialState('mercado', settings),
        order('trade', { resource: 'wood', direction: 'sell', amount: 1, quoteDay: 0 }),
        0,
      ),
    ).toMatchObject({ ok: false, code: 'MARKET_REQUIRED' });
  });

  it('aceita a visão e os eventos de uma partida com caravanas: o envio, a estrada e a chegada', () => {
    const HOUR = 3_600_000;
    const order = (type: Command['type'], payload: unknown) =>
      ({ commandId: uuid, type, payload }) as Command;
    let state = createInitialState('caravanas', settings);
    Object.assign(state.settlement.buildings, { townHall: 3, market: 4, watchtower: 1 });
    Object.assign(state.settlement.resources, {
      food: 400_000,
      wood: 400_000,
      stone: 400_000,
      gold: 300_000,
    });
    const told: Array<{ type: string; atMs: number; text: string; data: unknown }> = [];
    const run = (command: Command) => {
      const result = applyCommand(state, command, state.lastProcessedAt);
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      told.push(...result.events);
    };
    // Sem herói e sem Mercado no nível, a oferta já passa pelo contrato.
    expect(
      ViewStateSchema.safeParse(deriveViewState(createInitialState('s', settings), 0)).error,
    ).toBeUndefined();
    run(
      order('sendCaravan', {
        resource: 'wood',
        amount: 300,
        escortHeroId: null,
        quoteDay: state.market.quoteDay,
      }),
    );
    run(
      order('sendCaravan', {
        resource: 'stone',
        amount: 45,
        escortHeroId: null,
        quoteDay: state.market.quoteDay,
      }),
    );
    const onTheRoad = deriveViewState(state, state.lastProcessedAt);
    expect(ViewStateSchema.safeParse(onTheRoad).error).toBeUndefined();
    expect(onTheRoad.market.caravans).toHaveLength(2);
    expect(onTheRoad.market.caravanOffer).toMatchObject({ available: false, slotsInUse: 2 });
    expect(
      applyCommand(
        state,
        order('sendCaravan', {
          resource: 'food',
          amount: 5,
          escortHeroId: null,
          quoteDay: state.market.quoteDay,
        }),
        0,
      ),
    ).toMatchObject({ ok: false, code: 'CARAVAN_LIMIT' });
    expect(
      applyCommand(
        createInitialState('s', settings),
        order('sendCaravan', {
          resource: 'food',
          amount: 5,
          escortHeroId: null,
          quoteDay: state.market.quoteDay,
        }),
        0,
      ),
    ).toMatchObject({ ok: false, code: 'MARKET_LEVEL_REQUIRED' });
    const step = advanceTo(state, 4 * HOUR);
    state = step.state;
    told.push(...step.events);
    const arrived = deriveViewState(state, 4 * HOUR);
    expect(ViewStateSchema.safeParse(arrived).error).toBeUndefined();
    expect(arrived.market.caravans).toEqual([]);
    const caravanEvents = told.filter((event) => event.type.startsWith('caravan'));
    expect(caravanEvents.map((event) => event.type).slice(0, 2)).toEqual([
      'caravanSent',
      'caravanSent',
    ]);
    expect(caravanEvents).toHaveLength(4);
    for (const [index, event] of caravanEvents.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-06T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
      expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain(event.type);
    }
    expect(
      GameEventSchema.safeParse({
        seq: 9,
        at: '2026-10-06T12:00:00.000Z',
        type: 'caravanAmbushed',
        atMs: 0,
        text: 'x',
        data: { caravanId: 'caravan-1', resource: 'wood', amount: 300, lost: 150, sold: 150 },
      }).error,
    ).toBeUndefined();
  });

  it('recusa no Mercado o que não é para o jogador ver: o preço de amanhã, o de ontem e o gerador', () => {
    const view = deriveViewState(createInitialState('s', settings), 0);
    const row = {
      resource: 'wood',
      label: 'Madeira',
      buy: 1260,
      sell: 1071,
      buyText: '1,26',
      sellText: '1,071',
      baseText: '1,20',
      trend: 'up',
      breakdown: '1,26 (cotação de hoje; a base é 1,20). A venda paga 85%: 1,071.',
      tradedToday: 0,
      remainingToday: 200,
      maxBuyable: 0,
      maxSellable: 200,
      surplusSellable: 200,
      reserve: 0,
      surplusText: 'O feudo não guarda madeira agora.',
      buyBlockedReason: 'A compra não cabe.',
      sellBlockedReason: null,
    };
    const parse = (market: unknown) => ViewStateSchema.safeParse({ ...view, market }).success;
    expect(parse({ ...view.market, level: 1, prices: [row] })).toBe(true);
    expect(parse({ ...view.market, prices: [{ ...row, trend: 'sideways' }] })).toBe(false);
    expect(parse({ ...view.market, prices: [{ ...row, resource: 'gold' }] })).toBe(false);
    expect(parse({ ...view.market, prices: [{ ...row, tomorrow: 1300 }] })).toBe(false);
    expect(parse({ ...view.market, prices: [{ ...row, previousPrice: 1230 }] })).toBe(false);
    expect(parse({ ...view.market, prices: [{ ...row, basePrice: 1200 }] })).toBe(false);
    expect(parse({ ...view.market, previousPrices: { wood: 1230 } })).toBe(false);
    expect(parse({ ...view.market, nextPrices: { wood: 1300 } })).toBe(false);
    expect(parse({ ...view.market, rng: [1, 2, 3, 4] })).toBe(false);
    // O que é de outra tarefa não entra antes dela: os efeitos de carta (V3F-T1).
    expect(parse({ ...view.market, effects: [] })).toBe(false);
    // As caravanas (V3E-T2): a lista e a oferta existem sempre, e o desfecho não cabe em uma
    // caravana na estrada, nem o instante da chegada em tempo de jogo, nem o gerador.
    const caravan = {
      id: 'caravan-1',
      resource: 'wood',
      amount: 300,
      cargoText: '300 de madeira',
      unitPrice: 1428,
      unitPriceText: '1,428',
      goldText: '428,4',
      destination: 'Porto do Rio',
      arrivesInSeconds: 3600,
      escortName: null,
      text: 'A caminho de Porto do Rio.',
    };
    expect(parse({ ...view.market, caravans: [caravan] })).toBe(true);
    expect(parse({ ...view.market, caravans: [{ ...caravan, escortName: 'Edda' }] })).toBe(true);
    for (const leak of [
      { ambushed: true },
      { outcome: 'ambushed' },
      { lost: 150 },
      { arrivesAtMs: 14_400_000 },
      { roll: 3 },
      { escortHeroId: 'hero-1' },
    ]) {
      expect(parse({ ...view.market, caravans: [{ ...caravan, ...leak }] })).toBe(false);
    }
    expect(parse({ ...view.market, caravans: [{ ...caravan, resource: 'gold' }] })).toBe(false);
    const without = (key: string) =>
      Object.fromEntries(Object.entries(view.market).filter(([name]) => name !== key));
    expect(parse(without('caravans'))).toBe(false);
    expect(parse(without('caravanOffer'))).toBe(false);
    const offer = view.market.caravanOffer;
    expect(
      parse({ ...view.market, caravanOffer: { ...offer, priceRatio: { num: 7, den: 5 } } }),
    ).toBe(false);
    expect(parse({ ...view.market, caravanOffer: { ...offer, ambush: { basePercent: 10 } } })).toBe(
      false,
    );
    const withoutMarket = Object.fromEntries(
      Object.entries(view).filter(([key]) => key !== 'market'),
    );
    expect(ViewStateSchema.safeParse(withoutMarket).success).toBe(false);
  });

  it('aceita a visão e os eventos de uma partida com Mestres: a alocação, a adaptação, quem espera à porta e as recusas', () => {
    const DAY = 7_200_000;
    const order = (type: Command['type'], payload: unknown) =>
      ({ commandId: uuid, type, payload }) as Command;
    let state = createInitialState('mestres', settings);
    // Dois Mestres no feudo e um à porta, postos à mão: no jogo chegam por expedição.
    state.settlement.population.villagers = 8;
    Object.assign(state.settlement.workers, { farm: 3, quarry: 2 });
    state.settlement.masters = [
      { id: 'master-1', masterId: 'odo', building: null, adaptingUntilMs: null, worked: true },
      { id: 'master-2', masterId: 'berta', building: null, adaptingUntilMs: null, worked: true },
    ];
    state.settlement.mastersWaiting = [{ id: 'master-3', masterId: 'gil' }];
    state.ids.master = 3;
    const told: Array<{ type: string; atMs: number; text: string; data: unknown }> = [];
    const run = (command: Command) => {
      const result = applyCommand(state, command, state.lastProcessedAt);
      if (!result.ok) {
        throw new Error(result.message);
      }
      state = result.state;
      told.push(...result.events);
    };
    const before = deriveViewState(state, 0);
    expect(ViewStateSchema.safeParse(before).error).toBeUndefined();
    expect(before.masters.map((entry) => entry.buildingLabel)).toEqual([
      'Sem edifício',
      'Sem edifício',
    ]);
    expect(before.mastersWaiting).toMatchObject({ count: 1, names: ['Mestre Gil'] });
    expect(before.population).toMatchObject({ villagers: 8, masters: 2, vacancies: 0 });
    run(order('assignMaster', { masterId: 'master-1', building: 'quarry' }));
    const adapting = deriveViewState(state, 0);
    expect(ViewStateSchema.safeParse(adapting).error).toBeUndefined();
    expect(adapting.masters[0]).toMatchObject({
      bonusActive: false,
      adaptationEndsInSeconds: 7200,
    });
    expect(adapting.workers.find((row) => row.building === 'quarry')?.master).toMatchObject({
      name: 'Mestre Odo',
      adapting: true,
    });
    // As recusas do motor passam pelo contrato com os códigos novos.
    const refuse = (command: Command) => applyCommand(state, command, state.lastProcessedAt);
    expect(
      refuse(order('assignMaster', { masterId: 'master-2', building: 'quarry' })),
    ).toMatchObject({ ok: false, code: 'BUILDING_HAS_MASTER' });
    expect(refuse(order('assignMaster', { masterId: 'master-3', building: 'farm' }))).toMatchObject(
      {
        ok: false,
        code: 'MASTER_WAITING',
      },
    );
    expect(refuse(order('assignMaster', { masterId: 'master-9', building: 'farm' }))).toMatchObject(
      {
        ok: false,
        code: 'MASTER_NOT_FOUND',
      },
    );
    expect(
      refuse(order('assignMaster', { masterId: 'master-2', building: 'tavern' })),
    ).toMatchObject({ ok: false, code: 'NOT_A_PRODUCTION_BUILDING' });
    const step = advanceTo(state, DAY);
    state = step.state;
    told.push(...step.events);
    const settled = deriveViewState(state, DAY);
    expect(ViewStateSchema.safeParse(settled).error).toBeUndefined();
    expect(settled.masters[0]).toMatchObject({ bonusActive: true, adaptationEndsInSeconds: null });
    expect(settled.workers.find((row) => row.building === 'quarry')?.breakdown).toContain(
      '× 1,15 (Mestre Odo)',
    );
    expect(told.map((event) => event.type)).toContain('masterAssigned');
    for (const [index, event] of told.entries()) {
      const sent = { ...event, seq: index + 1, at: '2026-10-07T12:00:00.000Z' };
      expect(GameEventSchema.safeParse(sent).error, event.type).toBeUndefined();
    }
  });

  it('recusa nos Mestres o que não é para o jogador ver e o que o cliente não decide', () => {
    const state = createInitialState('mestres', settings);
    state.settlement.masters = [
      { id: 'master-1', masterId: 'odo', building: 'quarry', adaptingUntilMs: null, worked: true },
    ];
    state.ids.master = 1;
    const view = deriveViewState(state, 0);
    const parse = (change: object) => ViewStateSchema.safeParse({ ...view, ...change }).success;
    expect(parse({})).toBe(true);
    const [master] = view.masters;
    for (const leak of [
      { masterId: 'odo' },
      { adaptingUntilMs: 7_200_000 },
      { bonus: { num: 3, den: 20 } },
      { origin: 'quarry' },
    ]) {
      expect(parse({ masters: [{ ...master, ...leak }] })).toBe(false);
    }
    expect(parse({ masters: [{ ...master, building: 'tavern' }] })).toBe(false);
    expect(parse({ mastersWaiting: 1 })).toBe(false);
    expect(
      parse({ mastersWaiting: { count: 1, names: ['Mestre Gil'], note: null, ids: [] } }),
    ).toBe(false);
    const without = (key: string) =>
      ViewStateSchema.safeParse(
        Object.fromEntries(Object.entries(view).filter(([name]) => name !== key)),
      ).success;
    expect(without('masters')).toBe(false);
    expect(without('mastersWaiting')).toBe(false);
    const [row] = view.workers;
    expect(
      parse({ workers: [{ ...row, master: { name: 'Mestre Odo' } }, ...view.workers.slice(1)] }),
    ).toBe(false);
  });

  it('recusa na guilda o que é de outra fase ou não é para o jogador ver', () => {
    const view = deriveViewState(createInitialState('s', settings), 0);
    const hero = {
      id: 'hero-1',
      name: 'Edda',
      classLabel: 'Guerreiro',
      level: 1,
      xp: 0,
      xpToNext: 100,
      traits: [{ label: 'Leal', text: 'Nunca parte.' }],
      statusText: 'No feudo',
      atHome: true,
      canDepart: true,
      injury: null,
      captive: false,
      nextRescued: false,
      commanding: null,
      canDismiss: true,
      dismissText: 'Dispensar não devolve nada.',
      equipment: [
        { slot: 'weapon', slotLabel: 'Arma', item: null },
        { slot: 'armor', slotLabel: 'Armadura', item: null },
        { slot: 'accessory', slotLabel: 'Acessório', item: null },
      ],
      power: 42,
      powerBreakdown: '42',
      wagePerHour: 2,
      wageNextLevelPerHour: 3,
      wageNextLevelText: 'O soldo de Edda sobe para 3/h no próximo nível.',
      commanderText: 'Como comandante, dá +15% de defesa aos soldados da ala.',
      discontent: false,
    };
    const item = {
      id: 'item-1',
      label: 'Arco de freixo',
      text: 'Atira longe.',
      slot: 'weapon',
      slotLabel: 'Arma',
      rarityLabel: 'Incomum',
      bonusText: '+8% de poder',
      bonusPercent: 8,
      condition: 10,
      durability: 10,
      worn: false,
      conditionText: 'Em perfeito estado.',
    };
    const parse = (guild: unknown) => ViewStateSchema.safeParse({ ...view, guild }).success;
    expect(parse({ ...view.guild, heroes: [hero] })).toBe(true);
    // A Guilda dos Aventureiros, as expedições (V3D-T1) e os desfechos (V3D-T2: o arsenal, o
    // ferimento, o cativeiro) já são da visão; o que é de outra fase (a caravana) e
    // o que a névoa esconde (a variante, a chave de nó, a chave do item no conteúdo, o prazo em
    // tempo de jogo, a sorte) continuam recusados.
    expect(parse({ ...view.guild, built: true, level: 1, slots: 2, expeditions: [] })).toBe(true);
    expect(parse({ ...view.guild, inventory: [item] })).toBe(true);
    expect(parse({ ...view.guild, inventory: [{ ...item, defId: 'ashBow' }] })).toBe(false);
    expect(parse({ ...view.guild, inventory: [{ ...item, wearPerUse: 9 }] })).toBe(false);
    expect(parse({ ...view.guild, inventory: [{ ...item, slot: 'ring' }] })).toBe(false);
    expect(parse({ ...view.guild, caravans: [] })).toBe(false);
    expect(
      parse({
        ...view.guild,
        heroes: [{ ...hero, injury: { severityLabel: 'Ferimento leve', recoversInSeconds: 60 } }],
      }),
    ).toBe(true);
    expect(
      parse({
        ...view.guild,
        heroes: [{ ...hero, injury: { severity: 'light', untilMs: 7_200_000 } }],
      }),
    ).toBe(false);
    expect(
      parse({ ...view.guild, heroes: [{ ...hero, captivity: { sinceMs: 0, modelId: 'ruins' } }] }),
    ).toBe(false);
    const expedition = {
      id: 'expedition-1',
      label: 'Floresta Antiga',
      postureLabel: 'Equilibrada',
      teamNames: ['Edda'],
      statusText: 'Parada na encruzilhada, à espera da sua palavra.',
      nodeTitle: 'A trilha se divide',
      nodeEndsInSeconds: null,
      log: [
        {
          title: 'A trilha',
          text: 'Passou.',
          outcome: 'passed',
          outcomeLabel: 'Sem incidentes',
          notes: [],
          standoutName: null,
          lessonText: null,
        },
      ],
      crossroads: {
        title: 'A trilha se divide',
        text: 'A trilha se parte em duas.',
        decidesInSeconds: 21_600,
        postureLabel: 'Equilibrada',
        postureOptionId: 'stream',
        postureOptionLabel: 'Seguir o riacho',
        postureText: 'Sem resposta, a Postura Equilibrada escolhe: Seguir o riacho.',
        options: [
          {
            id: 'stream',
            label: 'Seguir o riacho',
            hint: 'Lenha.',
            locked: false,
            lockedReason: null,
          },
        ],
      },
    };
    const withExpedition = (entry: unknown) => parse({ ...view.guild, expeditions: [entry] });
    expect(withExpedition(expedition)).toBe(true);
    for (const leak of [
      { variant: 0 },
      { nodeId: 'fork' },
      { modelId: 'oldForest' },
      { nodeEndsAtMs: 0 },
      { luck: 100 },
      { loot: { resources: {} } },
      { heroIds: ['hero-1'] },
    ]) {
      expect(withExpedition({ ...expedition, ...leak }), Object.keys(leak)[0]).toBe(false);
    }
    const [option] = expedition.crossroads.options;
    for (const leak of [
      { next: 'glade' },
      { difficulty: 36 },
      { requires: { heroClass: 'warrior' } },
    ]) {
      expect(
        withExpedition({
          ...expedition,
          crossroads: { ...expedition.crossroads, options: [{ ...option, ...leak }] },
        }),
        Object.keys(leak)[0],
      ).toBe(false);
    }
    expect(
      withExpedition({
        ...expedition,
        crossroads: { ...expedition.crossroads, decidesAtMs: 1 },
      }),
    ).toBe(false);
    // Do registro cru do percurso, a chave do nó e a sorte não saem. O desfecho sai, em palavra
    // (`outcomeLabel`) e em chave (`outcome`, para o ícone da tela): os dois dizem o mesmo.
    for (const raw of [{ nodeId: 'fork' }, { luck: 12 }, { optionId: 'stream' }]) {
      expect(
        withExpedition({ ...expedition, log: [{ ...expedition.log[0], ...raw }] }),
        Object.keys(raw)[0],
      ).toBe(false);
    }
    expect(
      withExpedition({ ...expedition, log: [{ ...expedition.log[0], outcome: 'full' }] }),
    ).toBe(true);
    expect(withExpedition({ ...expedition, log: [{ ...expedition.log[0], outcome: 'won' }] })).toBe(
      false,
    );
    const offer = {
      modelId: 'patrol',
      label: 'Patrulha dos Arredores',
      riskText: 'Baixo',
      durationSeconds: 900,
      durationNote: '',
      requirementsText: 'Equipe: 1 herói.',
      teamMin: 1,
      teamMax: 1,
      teamMinLevel: 1,
      firstStretchDifficulty: 30,
      fit: { comfortPower: 36, riskPower: 25, text: 'Com 36 de poder a equipe passa com folga.' },
      heroFit: [{ heroId: 'hero-1', power: 42 }],
      locked: false,
      lockedReason: null,
      eligibleHeroIds: ['hero-1'],
      canSend: true,
      suggestedTeam: ['hero-1'],
      sendBlockedReason: null,
      firstStretchText: 'A ronda (dificuldade 30). Depois, o caminho de volta.',
      rescue: false,
      sabotage: null,
    };
    expect(parse({ ...view.guild, available: [offer] })).toBe(true);
    expect(parse({ ...view.guild, available: [{ ...offer, expiresInSeconds: 30 }] })).toBe(true);
    for (const expiresInSeconds of [-1, 0.5, Infinity]) {
      expect(parse({ ...view.guild, available: [{ ...offer, expiresInSeconds }] })).toBe(false);
    }
    // Sem prova no primeiro trecho não há régua; a sorte e os pesos do nó nunca saem.
    expect(parse({ ...view.guild, available: [{ ...offer, fit: null, heroFit: [] }] })).toBe(true);
    expect(
      parse({ ...view.guild, available: [{ ...offer, fit: { ...offer.fit, luckMin: 85 } }] }),
    ).toBe(false);
    expect(
      parse({ ...view.guild, available: [{ ...offer, weights: { skill: { num: 1, den: 1 } } }] }),
    ).toBe(false);
    expect(parse({ ...view.guild, available: [{ ...offer, variant: 1 }] })).toBe(false);
    expect(parse({ ...view.guild, available: [{ ...offer, nodes: {} }] })).toBe(false);
    expect(parse({ ...view.guild, heroes: [{ ...hero, equipment: {} }] })).toBe(false);
    expect(parse({ ...view.guild, available: [{ ...offer, access: { kind: 'open' } }] })).toBe(
      false,
    );
    expect(parse({ ...view.guild, heroes: [{ ...hero, joinedAtMs: 0 }] })).toBe(false);
    expect(parse({ ...view.guild, heroes: [{ ...hero, gender: 'f' }] })).toBe(false);
    expect(parse({ ...view.guild, wage: { ...view.guild.wage, debt: 12 } })).toBe(false);
    const withoutGuild = Object.fromEntries(
      Object.entries(view).filter(([key]) => key !== 'guild'),
    );
    expect(ViewStateSchema.safeParse(withoutGuild).success).toBe(false);
  });

  it('os eventos que ficam fora da Crônica são a virada de dia, o fecho do desperdício e o nó de expedição que deu certo', () => {
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).toEqual([
      'seasonPortrait',
      'dayStarted',
      'storageWasted',
      'expeditionNodeResolved',
      'battleSimulated',
    ]);
    // O nó que terminou em Revés ou Desastre é linha da Crônica (pendência D-12 da v0.3).
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain('expeditionNodeFailed');
    // O estoque que encheu é notícia: continua na Crônica.
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).not.toContain('storageFilled');
  });

  it('recusa campos a mais: o cliente nunca recebe o que não está no contrato', () => {
    const view = deriveViewState(createInitialState('s', settings), 0);
    expect(ViewStateSchema.safeParse({ ...view, enemyComposition: [] }).success).toBe(false);
  });
});

describe('contratos da API', () => {
  const view = deriveViewState(
    createInitialState('s', {
      settlementName: 'Pedra Alta',
      timezone: 'UTC',
      vigilHourLocal: 20,
      difficulty: 'lord',
      timeScale: 1,
    }),
    0,
  );
  const event = {
    seq: 1,
    type: 'dayStarted',
    at: '2026-10-01T12:00:00.000Z',
    atMs: 7_200_000,
    text: 'Amanhece o 2º dia da Primavera em Pedra Alta.',
    data: { dayOfYear: 2 },
  };

  it('stateVersion é uma string decimal positiva', () => {
    expect(StateVersionSchema.safeParse('1').success).toBe(true);
    expect(StateVersionSchema.safeParse('9007199254740993').success).toBe(true);
    for (const bad of ['0', '01', '-1', '1.5', '', 1]) {
      expect(StateVersionSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('/view responde { view, stateVersion }', () => {
    expect(ViewResponseSchema.safeParse({ view, stateVersion: '3' }).success).toBe(true);
    expect(ViewResponseSchema.safeParse({ view, stateVersion: 3 }).success).toBe(false);
  });

  it('comando aceito responde { view, events, stateVersion, staleView }', () => {
    const body = { view, events: [event], stateVersion: '2', staleView: false };
    expect(CommandAcceptedSchema.safeParse(body).error).toBeUndefined();
  });

  it('recusa do motor é GAME_RULE com o estado avançado nos detalhes', () => {
    const body = {
      code: 'GAME_RULE',
      message: 'Faltam 30 madeira e 35 pedra.',
      details: {
        code: 'INSUFFICIENT_RESOURCES',
        message: 'Faltam 30 madeira e 35 pedra.',
        view,
        events: [event],
        stateVersion: '2',
        staleView: true,
      },
    };
    expect(GameRuleErrorSchema.safeParse(body).error).toBeUndefined();
    expect(ApiErrorSchema.safeParse(body).success).toBe(true);
  });

  it('exclusão responde deletedAt e purgeAfter em UTC ISO 8601', () => {
    const ok = { deletedAt: '2026-10-01T12:00:00.000Z', purgeAfter: '2026-10-08T12:00:00.000Z' };
    expect(DeleteMeResponseSchema.safeParse(ok).success).toBe(true);
    const local = { ...ok, deletedAt: '2026-10-01T09:00:00-03:00' };
    expect(DeleteMeResponseSchema.safeParse(local).success).toBe(false);
  });

  it('criação de partida valida nome, fuso e Hora da Vigília', () => {
    const body = {
      settlementName: 'Pedra Alta',
      timezone: 'America/Sao_Paulo',
      vigilHourLocal: 20,
    };
    expect(CreateGameRequestSchema.safeParse(body).success).toBe(true);
    expect(CreateGameRequestSchema.safeParse({ ...body, timezone: 'Marte/Olimpo' }).success).toBe(
      false,
    );
    expect(CreateGameRequestSchema.safeParse({ ...body, vigilHourLocal: 24 }).success).toBe(false);
    expect(CreateGameRequestSchema.safeParse({ ...body, settlementName: 'A' }).success).toBe(false);
  });

  it('criação de partida: a dificuldade é uma das três do conteúdo, ou nenhuma', () => {
    const body = { settlementName: 'Pedra Alta', timezone: 'UTC', vigilHourLocal: 20 };
    for (const difficulty of DIFFICULTY_IDS) {
      expect(CreateGameRequestSchema.safeParse({ ...body, difficulty }).data?.difficulty).toBe(
        difficulty,
      );
    }
    expect(CreateGameRequestSchema.safeParse(body).data).not.toHaveProperty('difficulty');
    for (const difficulty of ['normal', 'Lord', 'LORD', '', null, 1, ['lord']]) {
      expect(CreateGameRequestSchema.safeParse({ ...body, difficulty }).success).toBe(false);
    }
  });

  it('criação de partida: o ritmo é um número positivo, ou nenhum', () => {
    const body = { settlementName: 'Pedra Alta', timezone: 'UTC', vigilHourLocal: 20 };
    for (const { timeScale } of balance.paces) {
      expect(CreateGameRequestSchema.safeParse({ ...body, timeScale }).data?.timeScale).toBe(
        timeScale,
      );
    }
    expect(CreateGameRequestSchema.safeParse(body).data).not.toHaveProperty('timeScale');
    for (const timeScale of [0, -1, '3', null, Number.NaN, Number.POSITIVE_INFINITY, [3]]) {
      expect(CreateGameRequestSchema.safeParse({ ...body, timeScale }).success).toBe(false);
    }
    // Quais ritmos o jogo oferece é conteúdo, e quem confere é o servidor: este pacote vai para
    // o navegador junto com o app e não pode levar `balance` com ele.
    expect(CreateGameRequestSchema.safeParse({ ...body, timeScale: 2 }).success).toBe(true);
  });

  it('criação de partida: a semente é opcional, aparada e limitada a texto armazenável', () => {
    const body = { settlementName: 'Pedra Alta', timezone: 'UTC', vigilHourLocal: 20 };
    expect(CreateGameRequestSchema.safeParse(body).data).not.toHaveProperty('seed');
    expect(
      CreateGameRequestSchema.safeParse({ ...body, seed: '  pedra-alta-42  ' }).data?.seed,
    ).toBe('pedra-alta-42');
    expect(CreateGameRequestSchema.safeParse({ ...body, seed: 'a'.repeat(64) }).success).toBe(true);
    for (const seed of ['', '   ', 'a'.repeat(65), 'ok\u0000no', 'linha\nquebra', null, 42]) {
      expect(CreateGameRequestSchema.safeParse({ ...body, seed }).success).toBe(false);
    }
  });

  it('criação de partida: cenário é opcional e aceita apenas os ids publicados (V5E-T4)', () => {
    const body = { settlementName: 'Pedra Alta', timezone: 'UTC', vigilHourLocal: 20 };
    expect(CreateGameRequestSchema.safeParse(body).data).not.toHaveProperty('scenario');
    for (const scenario of ['standard', 'ironRidge'] as const) {
      expect(CreateGameRequestSchema.safeParse({ ...body, scenario }).data?.scenario).toBe(
        scenario,
      );
    }
    for (const scenario of ['mistValley', 'IRONRIDGE', '', null, 1]) {
      expect(CreateGameRequestSchema.safeParse({ ...body, scenario }).success).toBe(false);
    }
  });

  it('aceita o cache anterior ao mapa e exige só coordenadas para um hexágono desconhecido', () => {
    const state = createInitialState('névoa', {
      settlementName: 'Pedra Alta',
      timezone: 'UTC',
      vigilHourLocal: 20,
      difficulty: 'lord',
      timeScale: 1,
    });
    const { map, ...oldView } = deriveViewState(state, 0);
    expect(ViewStateSchema.parse(oldView).map).toEqual({ radius: 0, hexes: [] });
    expect(ViewStateSchema.parse({ ...oldView, map }).map).toEqual(map);
    const schema = ViewStateSchema.shape.map;
    const coordinate = { q: 2, r: -5 };
    for (const extra of [
      { site: 'ruins' },
      { terrain: 'ruins' },
      { actions: [] },
      { fog: 'sighted', terrain: 'ruins', terrainLabel: 'Ruínas', site: 'ruins' },
    ])
      expect(schema.safeParse({ radius: 5, hexes: [{ ...coordinate, ...extra }] }).success).toBe(
        false,
      );
  });

  it('ViewStateSchema aceita seed ausente (cache antigo) ou preenchida, e recusa vazia', () => {
    const state = createInitialState('pedra-alta', {
      settlementName: 'Pedra Alta',
      timezone: 'UTC',
      vigilHourLocal: 20,
      difficulty: 'lord',
      timeScale: 1,
    });
    const view = deriveViewState(state, 0);
    expect(view.seed).toBe('pedra-alta');
    expect(ViewStateSchema.safeParse(view).success).toBe(true);
    const { seed: _seed, ...withoutSeed } = view;
    void _seed;
    expect(ViewStateSchema.safeParse(withoutSeed).success).toBe(true);
    expect(ViewStateSchema.safeParse({ ...view, seed: '' }).success).toBe(false);
    expect(ViewStateSchema.safeParse({ ...view, seed: 123 }).success).toBe(false);
  });

  it('nenhum módulo do protocolo que o app carrega lê números do conteúdo', () => {
    // `contentHash.ts` lê o conteúdo inteiro de propósito e só é chamado pelo servidor e pelo
    // simulador; o build do app o descarta (packages/web/src/bundle.test.ts confere o pacote).
    const files = import.meta.glob<string>('./*.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const sources = Object.entries(files).filter(
      ([file]) => !file.endsWith('.test.ts') && file !== './contentHash.ts',
    );
    expect(sources.map(([file]) => file)).toEqual(
      expect.arrayContaining(['./api.ts', './commands.ts', './view.ts']),
    );
    for (const [file, source] of sources) {
      const imported = [...source.matchAll(/import\s+\{([^}]*)\}\s+from\s+'@lotg\/content'/g)]
        .flatMap((match) => (match[1] ?? '').split(','))
        .map((name) => name.trim())
        .filter((name) => name !== '' && !name.startsWith('type '));
      expect(
        imported.filter(
          (name) =>
            !/^[A-Z_]+_IDS$/.test(name) &&
            !['EVENT_TYPES', 'BOND_KINDS', 'BELL_TRUTHS'].includes(name),
        ),
        file,
      ).toEqual([]);
      expect(source, file).not.toMatch(/import\s+\*\s+as\s+\w+\s+from\s+'@lotg\/content'/);
    }
  });

  it('/catalog responde as opções de nova partida, com os padrões entre elas', () => {
    const catalog = {
      contentHash: '0123456789abcdef',
      newGame: {
        difficulties: DIFFICULTY_IDS.map((id) => ({
          id,
          label: balance.difficulties[id].label,
          description: balance.difficulties[id].description,
          recommended: balance.difficulties[id].recommended,
        })),
        paces: balance.paces.map(({ timeScale, label, description, hint, recommended }) => ({
          timeScale,
          label,
          description,
          hint,
          recommended,
        })),
        defaults: { difficulty: 'lord', timeScale: 3 },
      },
    };
    expect(CatalogResponseSchema.safeParse(catalog).error).toBeUndefined();

    const { newGame } = catalog;
    const withNewGame = (change: object) => ({ ...catalog, newGame: { ...newGame, ...change } });
    // Um padrão que não está entre as opções deixaria as boas-vindas sem nada marcado.
    for (const defaults of [
      { difficulty: 'lord', timeScale: 2 },
      { difficulty: 'normal', timeScale: 3 },
      { difficulty: 'lord' },
    ]) {
      expect(CatalogResponseSchema.safeParse(withNewGame({ defaults })).success).toBe(false);
    }
    expect(CatalogResponseSchema.safeParse(withNewGame({ paces: [] })).success).toBe(false);
    expect(CatalogResponseSchema.safeParse(withNewGame({ difficulties: [] })).success).toBe(false);
    // Nenhum fator de regra sai no catálogo: só o que as boas-vindas mostram.
    const leaking = newGame.difficulties.map((entry) => ({ ...entry, storageCapacity: 1 }));
    expect(CatalogResponseSchema.safeParse(withNewGame({ difficulties: leaking })).success).toBe(
      false,
    );

    // Com cenários (V5E-T4): `defaults.scenario` acompanha `scenarios`, e pesos não vazam.
    const scenarios = [
      {
        id: 'standard',
        label: 'Terras do Feudo',
        description: 'Equilíbrio.',
        legacyCost: 0,
        costLabel: null,
        lockedReason: null,
        recommended: true,
      },
      {
        id: 'ironRidge',
        label: 'Serra do Ferro',
        description: 'Mais ferro.',
        legacyCost: 200,
        costLabel: '200 de Legado',
        lockedReason: 'Requer 200 pontos de Legado na conta.',
        recommended: false,
      },
    ];
    expect(
      CatalogResponseSchema.safeParse(
        withNewGame({ scenarios, defaults: { ...newGame.defaults, scenario: 'standard' } }),
      ).error,
    ).toBeUndefined();
    expect(CatalogResponseSchema.safeParse(withNewGame({ scenarios })).success).toBe(false);
    expect(
      CatalogResponseSchema.safeParse(
        withNewGame({ defaults: { ...newGame.defaults, scenario: 'standard' } }),
      ).success,
    ).toBe(false);
    expect(
      CatalogResponseSchema.safeParse(
        withNewGame({
          scenarios: scenarios.map((entry) => ({ ...entry, terrainWeights: { hills: 40 } })),
          defaults: { ...newGame.defaults, scenario: 'standard' },
        }),
      ).success,
    ).toBe(false);
  });

  it('a resposta do GitHub traz os tokens só quando nasce uma sessão', () => {
    const account = {
      id: uuid,
      displayName: 'Gustavo',
      linked: { github: true },
      hasRecoveryCode: false,
      loginName: null,
      createdAt: '2026-10-01T12:00:00.000Z',
    };
    expect(GithubAuthResponseSchema.safeParse({ account }).success).toBe(true);
    const tokens = { accessToken: 'a', refreshToken: 'r', expiresIn: 900 };
    expect(GithubAuthResponseSchema.safeParse({ account, ...tokens }).success).toBe(true);
  });

  it('a consulta de eventos tem padrões e converte texto em número', () => {
    expect(EventsQuerySchema.parse({})).toEqual({ after: 0, limit: 100 });
    expect(EventsQuerySchema.parse({ after: '12', limit: '5' })).toEqual({ after: 12, limit: 5 });
    expect(EventsQuerySchema.safeParse({ after: '-1' }).success).toBe(false);
  });

  it('todo código de erro tem status HTTP', () => {
    expect(Object.keys(API_ERROR_STATUS).sort()).toEqual([...API_ERROR_CODES].sort());
    expect(API_ERROR_STATUS.GAME_RULE).toBe(422);
    expect(API_ERROR_STATUS.COMMAND_ID_CONFLICT).toBe(409);
    expect(API_ERROR_STATUS.SESSION_REVOKED).toBe(401);
    expect(API_ERROR_STATUS.UPGRADE_REQUIRED).toBe(426);
    // 4 desde o Cerco: `siegeWave` entrou em `pendingDecisions` (V4G-T2.7).
    expect(PROTOCOL_VERSION).toBe(4);
  });
});

describe('Relatório de Retorno e device flow', () => {
  it('o relatório tem estoques, contagens, fome e destaques', () => {
    const report = {
      awaySeconds: 18_000,
      resources: [{ id: 'food', label: 'Comida', before: 180, after: 240, delta: 60 }],
      counts: {
        daysPassed: 2,
        constructionsFinished: 1,
        villagersArrived: 3,
        objectivesCompleted: 1,
      },
      famine: 'none',
      highlights: ['No 1º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível.'],
    };
    expect(ReturnReportSchema.safeParse(report).error).toBeUndefined();
    // A variação de estoque pode vir separada em gasto, recebido, perdido e produzido.
    const split = {
      ...report,
      resources: [
        {
          id: 'wood',
          label: 'Madeira',
          before: 120,
          after: 500,
          delta: 380,
          spent: 160,
          received: 30,
          wasted: 96,
          produced: 510,
        },
      ],
    };
    expect(ReturnReportSchema.safeParse(split).error).toBeUndefined();
    expect(
      ReturnReportSchema.safeParse({
        ...report,
        resources: [{ ...split.resources[0], wasted: 'muito' }],
      }).success,
    ).toBe(false);
    expect(ReturnReportSchema.safeParse({ ...report, famine: 'talvez' }).success).toBe(false);
    expect(ReturnReportSchema.safeParse({ ...report, extra: 1 }).success).toBe(false);
    // As incursões são opcionais, como a moral: o que os lobos levaram de cada recurso (dos
    // eventos `raidSuffered`) e quantas houve, repelidas e sofridas, com os feridos.
    const raided = {
      ...split,
      resources: [{ ...split.resources[0], raided: 45.5, produced: 555.5 }],
      counts: {
        ...report.counts,
        raidsSuffered: 2,
        raidsRepelled: 1,
        villagersInjured: 3,
        villagersRecovered: 2,
      },
    };
    expect(ReturnReportSchema.safeParse(raided).error).toBeUndefined();
    expect(
      ReturnReportSchema.safeParse({
        ...raided,
        counts: { ...raided.counts, raidsSuffered: 1.5 },
      }).success,
    ).toBe(false);
    expect(
      ReturnReportSchema.safeParse({
        ...raided,
        resources: [{ ...raided.resources[0], raided: 'muito' }],
      }).success,
    ).toBe(false);
    // A moral e quem ela moveu são opcionais: o relatório de antes continua valendo, e o novo
    // diz a faixa de agora, a de antes e quantos chegaram, partiram e desertaram.
    const withMorale = {
      ...report,
      counts: { ...report.counts, settlersArrived: 1, villagersLeft: 2, villagersDeserted: 3 },
      morale: {
        value: 24,
        band: 'desperate',
        bandLabel: 'Desesperado',
        before: { value: 60, band: 'content', bandLabel: 'Contente' },
      },
    };
    expect(ReturnReportSchema.safeParse(withMorale).error).toBeUndefined();
    expect(
      ReturnReportSchema.safeParse({
        ...report,
        morale: { value: 60, band: 'content', bandLabel: 'Contente' },
      }).error,
    ).toBeUndefined();
    expect(
      ReturnReportSchema.safeParse({ ...withMorale, morale: { ...withMorale.morale, band: 'x' } })
        .success,
    ).toBe(false);
    expect(
      ReturnReportSchema.safeParse({
        ...withMorale,
        counts: { ...withMorale.counts, villagersLeft: -1 },
      }).success,
    ).toBe(false);
    // Os três blocos (V2D-T4) também são opcionais. Um item é uma frase; a ação, o assunto e a
    // urgência só vêm quando há o que fazer.
    const blocks = {
      prospered: [{ text: 'No 1º dia da Primavera, os pedreiros ergueram as Habitações.' }],
      cost: [
        {
          text: 'Despensa sem espaço: 120 de comida foram ao chão.',
          topic: 'storage:granary',
          severity: 'warning',
          action: { command: 'lords.build', arg: 'granary', label: 'Construir Celeiro' },
        },
      ],
      pending: [
        {
          text: 'Conselho: “A vez de repartir” · expira em 22 h.',
          topic: 'card:commonGranaryShare-3',
          severity: 'info',
          action: { command: 'lords.openPanel', arg: 'council', label: 'Decidir' },
        },
        { text: '2 aldeões livres, sem ofício.', action: { command: 'x', label: 'Alocar' } },
      ],
    };
    expect(ReturnReportSchema.safeParse({ ...report, blocks }).error).toBeUndefined();
    expect(ReturnReportSchema.safeParse({ ...report, blocks: { prospered: [] } }).success).toBe(
      false,
    );
    for (const item of [
      { topic: 'food' },
      { text: 'x', severity: 'grave' },
      { text: 'x', action: { command: 'lords.build' } },
      { text: 'x', extra: 1 },
    ]) {
      expect(
        ReturnReportSchema.safeParse({ ...report, blocks: { ...blocks, cost: [item] } }).success,
      ).toBe(false);
    }
  });

  it('a consulta do device flow tem cinco desfechos e nada além deles', () => {
    const accepted = [
      { status: 'authorized', githubAccessToken: 'gho_x' },
      { status: 'pending' },
      { status: 'slowDown', intervalSeconds: 10 },
      { status: 'expired' },
      { status: 'denied' },
    ];
    for (const body of accepted) {
      expect(GithubDevicePollResponseSchema.safeParse(body).error).toBeUndefined();
    }
    for (const body of [
      { status: 'authorized' },
      { status: 'pending', githubAccessToken: 'gho_x' },
      { status: 'slowDown' },
      { status: 'error' },
    ]) {
      expect(GithubDevicePollResponseSchema.safeParse(body).success).toBe(false);
    }
    expect(
      GithubDeviceStartResponseSchema.safeParse({
        deviceCode: 'd',
        userCode: 'WDJB-MJHT',
        verificationUri: 'https://github.com/login/device',
        expiresInSeconds: 900,
        intervalSeconds: 5,
      }).error,
    ).toBeUndefined();
    expect(GithubDevicePollRequestSchema.safeParse({ deviceCode: '' }).success).toBe(false);
  });
});

describe('canonicalJson', () => {
  it('ordena as chaves recursivamente e preserva a ordem dos arrays', () => {
    const a = {
      type: 'setWorkers',
      payload: { count: 2, building: 'farm' },
      list: [3, 1, { b: 1, a: 2 }],
    };
    const b = {
      list: [3, 1, { a: 2, b: 1 }],
      payload: { building: 'farm', count: 2 },
      type: 'setWorkers',
    };
    expect(canonicalJson(a)).toBe(canonicalJson(b));
    expect(canonicalJson(a)).toBe(
      '{"list":[3,1,{"a":2,"b":1}],"payload":{"building":"farm","count":2},"type":"setWorkers"}',
    );
    expect(canonicalJson({ list: [1, 3] })).not.toBe(canonicalJson({ list: [3, 1] }));
    expect(canonicalJson(null)).toBe('null');
  });
});

describe('contentHash', () => {
  it('entrega ao SHA-256 o JSON canônico do conteúdo inteiro e fica com 16 caracteres', () => {
    const hashed: string[] = [];
    const hash = contentHash((text) => {
      hashed.push(text);
      return '0123456789abcdef'.repeat(4);
    });
    expect(hash).toBe('0123456789abcdef');
    expect(hashed).toEqual([
      canonicalJson({
        offerings,
        artThemes,
        councilCardThemes,
        expeditionModelThemes,
        heroLookParts,
        postNames,
        balance,
        vows,
        mapRules,
        mapScenarios,
        mapTexts,
        sanctuaryConsolationTemplate,
        sanctuaryReward,
        terrains,
        fixedHexes,
        vowRules,
        vowTexts,
        expeditionModels,
        expeditionTexts,
        relics,
        relicTexts,
        featRules,
        feats,
        yearChronicleTexts,
        siegeTexts,
        buildings,
        objectives,
        chronicleTemplates,
        expeditionMapTemplate,
        foundingTemplates,
        coldReliefs,
        craftGuilds,
        moraleBandTemplates,
        idleVillager,
        councilCards,
        councilEffectTexts,
        tileTypes,
        prowlingTileOrder,
        startingTiles,
        enemies,
        raidSizes,
        warRaids,
        vigilRules,
        vigilTexts,
        hordeTiles,
        hordeWaves,
        hordeUnits,
        omenTexts,
        threatMarkTemplates,
        raidTemplates,
        injuryTemplates,
        injuredLoss,
        heroClasses,
        heroAttributes,
        heroTraits,
        heroStatuses,
        namedHeroes,
        tavernCandidates,
        heroNames,
        wageArrearsReliefs,
        marketTemplates,
        caravanTemplates,
        masters,
        masterTemplates,
        crestFields,
        crestMetals,
        crestPartitions,
        crestFigures,
        choiceMarks,
        stories,
        storyRules,
        storyTexts,
        promises,
        promiseRules,
        promiseTexts,
        warlords,
        bellDecision,
        bellEndings,
        bellLastScene,
        bellMistakes,
        bellOpinions,
        bellRules,
        bellSheets,
        bellTexts,
        namedYears,
        yearRules,
        yearTexts,
        houseRules,
        houses,
        houseTexts,
        meetings,
        academyRules,
        academyTexts,
        eveningTales,
        lessons,
        longFeatTexts,
        bondMoments,
        bondRules,
        bondTexts,
        firstNight,
        firstNightRules,
        firstNightTexts,
        gateRules,
        gateTexts,
      }),
    ]);
  });

  it('o que é resumido traz os números e os textos do conteúdo', () => {
    let hashed = '';
    contentHash((text) => {
      hashed = text;
      return '';
    });
    const parsed = JSON.parse(hashed) as Record<string, unknown>;
    expect(Object.keys(parsed)).toEqual([
      'academyRules',
      'academyTexts',
      'artThemes',
      'balance',
      'bellDecision',
      'bellEndings',
      'bellLastScene',
      'bellMistakes',
      'bellOpinions',
      'bellRules',
      'bellSheets',
      'bellTexts',
      'bondMoments',
      'bondRules',
      'bondTexts',
      'buildings',
      'caravanTemplates',
      'choiceMarks',
      'chronicleTemplates',
      'coldReliefs',
      'councilCardThemes',
      'councilCards',
      'councilEffectTexts',
      'craftGuilds',
      'crestFields',
      'crestFigures',
      'crestMetals',
      'crestPartitions',
      'enemies',
      'eveningTales',
      'expeditionMapTemplate',
      'expeditionModelThemes',
      'expeditionModels',
      'expeditionTexts',
      'featRules',
      'feats',
      'firstNight',
      'firstNightRules',
      'firstNightTexts',
      'fixedHexes',
      'foundingTemplates',
      'gateRules',
      'gateTexts',
      'heroAttributes',
      'heroClasses',
      'heroLookParts',
      'heroNames',
      'heroStatuses',
      'heroTraits',
      'hordeTiles',
      'hordeUnits',
      'hordeWaves',
      'houseRules',
      'houseTexts',
      'houses',
      'idleVillager',
      'injuredLoss',
      'injuryTemplates',
      'lessons',
      'longFeatTexts',
      'mapRules',
      'mapScenarios',
      'mapTexts',
      'marketTemplates',
      'masterTemplates',
      'masters',
      'meetings',
      'moraleBandTemplates',
      'namedHeroes',
      'namedYears',
      'objectives',
      'offerings',
      'omenTexts',
      'postNames',
      'promiseRules',
      'promiseTexts',
      'promises',
      'prowlingTileOrder',
      'raidSizes',
      'raidTemplates',
      'relicTexts',
      'relics',
      'sanctuaryConsolationTemplate',
      'sanctuaryReward',
      'siegeTexts',
      'startingTiles',
      'stories',
      'storyRules',
      'storyTexts',
      'tavernCandidates',
      'terrains',
      'threatMarkTemplates',
      'tileTypes',
      'vigilRules',
      'vigilTexts',
      'vowRules',
      'vowTexts',
      'vows',
      'wageArrearsReliefs',
      'warRaids',
      'warlords',
      'yearChronicleTexts',
      'yearRules',
      'yearTexts',
    ]);
    // V5B-T3: mudar o prêmio fixo ou um modelo lendário também muda o hash.
    expect(parsed.expeditionModels).toEqual(expeditionModels);
    expect(parsed.expeditionTexts).toEqual(expeditionTexts);
    // As frases que entram dentro de outras também são conteúdo: o ofício e o alívio do frio.
    expect(hashed).toContain(craftGuilds.lumberMill.feat);
    expect(hashed).toContain(coldReliefs.thaw);
    expect(hashed).toContain(`"adaptationMs":${balance.craft.adaptationMs}`);
    // A moral também: os números dela, a frase de cada faixa e quem parte sem ofício.
    expect(hashed).toContain(`"populationFloor":${balance.morale.populationFloor}`);
    expect(hashed).toContain(moraleBandTemplates.restless.fell ?? '');
    expect(hashed).toContain(idleVillager);
    // O armazenamento é conteúdo: mexer em um limite muda o hash.
    expect(hashed).toContain(`"baseCapacity":${balance.storage.baseCapacity}`);
    expect(hashed).toContain(balance.difficulties.lord.description);
    expect(hashed).toContain(`"dayMs":${balance.calendar.dayMs}`);
    // As cartas do Conselho também: o texto, a pista de uma opção e a cadência.
    expect(hashed).toContain(councilCards[0]?.text ?? 'falta a carta');
    expect(hashed).toContain(councilCards[0]?.options[0]?.hint ?? 'falta a opção');
    expect(hashed).toContain(`"drawIntervalDays":${balance.council.drawIntervalDays}`);
    // E a Ameaça: os números, o tile, o inimigo e a frase de cada marca.
    expect(hashed).toContain(`"perActiveTilePerDay":${balance.threat.perActiveTilePerDay}`);
    expect(hashed).toContain(tileTypes.wolfDen.label);
    expect(hashed).toContain(enemies.wolves.sizes.medium);
    expect(hashed).toContain(threatMarkTemplates[70]?.first ?? 'falta a frase');
    expect(hashed).toContain(threatMarkTemplates[70]?.again ?? 'falta a frase da volta');
    expect(hashed).toContain('"composition":"archetypes"');
    // E a Paliçada: o que cada nível segura, o que passa, os nomes dos tamanhos e a frase do
    // teto. As três cartas da promessa entram com o resto do catálogo.
    expect(hashed).toContain(`"palisadeBreach":${canonicalJson(balance.threat.palisadeBreach)}`);
    expect(hashed).toContain('"palisadeLevels":[{"absorbs":"light"},{"absorbs":"medium"},');
    expect(hashed).toContain('"hpByLevel":[60,100,200,320,500,800]');
    expect(hashed).toContain(`"plural":"${raidSizes.medium.plural}"`);
    expect(hashed).toContain('"label":"Muralha de Pedra"');
    expect(hashed).toContain('"autoResolveIfUnlocked":"show"');
    // E as incursões: o roteiro, o estrago, o ferimento, e as frases do aviso, do desfecho, do
    // conselho e de quem se fere.
    expect(hashed).toContain(`"scripted":${canonicalJson(balance.raids.scripted)}`);
    expect(hashed).toContain(`"injuryMs":${balance.raids.injuryMs}`);
    expect(hashed).toContain(`"moraleLabel":"${balance.raids.moraleLabel}"`);
    expect(hashed).toContain(raidTemplates.wolves.advice.build);
    expect(hashed).toContain(raidTemplates.wolves.howl.unwatched);
    expect(hashed).toContain(injuryTemplates.villagerRecovered.worker);
    expect(hashed).toContain(injuredLoss.one);
    // E o Mercado: os preços-base, a margem, o volume, o passeio e as frases da negociação.
    expect(hashed).toContain(`"basePrice":${canonicalJson(balance.market.basePrice)}`);
    expect(hashed).toContain(`"sellRatio":${canonicalJson(balance.market.sellRatio)}`);
    expect(hashed).toContain(`"dailyVolumePerLevel":${balance.market.dailyVolumePerLevel}`);
    expect(hashed).toContain(marketTemplates.sell);
    expect(hashed).toContain(marketTemplates.high);
  });
});

describe('os espaços de equipamento do protocolo são os do conteúdo', () => {
  it.each([...ITEM_SLOT_IDS])('desequipar aceita o espaço %s', (slot) => {
    const order = { commandId: uuid, type: 'unequipItem', payload: { heroId: 'hero-1', slot } };
    expect(CommandSchema.safeParse(order).success).toBe(true);
  });
});

describe('a marca que liga a Crônica ao relatório de uma expedição', () => {
  it('vai e volta: a frase fica inteira, e só um identificador de expedição vira marca', () => {
    const text =
      'No 3º dia da Primavera, a expedição "Patrulha dos Arredores" voltou a Pedra Alta.';
    const line = `${text}${chronicleLinkSuffix('expedition-12')}`;
    expect(line.endsWith(' <!-- expedition-12 -->')).toBe(true);
    expect(splitChronicleLink(line)).toEqual({ text, expeditionId: 'expedition-12' });
    expect(splitChronicleLink(text)).toEqual({ text, expeditionId: null });
    // Só no fim da linha, e só na forma do identificador.
    expect(splitChronicleLink(`${text} <!-- expedition-0 -->`).expeditionId).toBeNull();
    expect(splitChronicleLink(`<!-- expedition-1 --> ${text}`).expeditionId).toBeNull();
    expect(isExpeditionId('expedition-7')).toBe(true);
    for (const bad of ['expedition-07', 'expedition-', 'hero-1', 'expedition-1 -->', 7, null]) {
      expect(isExpeditionId(bad)).toBe(false);
    }
  });

  it('a consulta do Markdown só aceita links=0 ou links=1', () => {
    expect(ChronicleMarkdownQuerySchema.safeParse({}).success).toBe(true);
    expect(ChronicleMarkdownQuerySchema.safeParse({ links: '1' }).success).toBe(true);
    expect(ChronicleMarkdownQuerySchema.safeParse({ links: 'sim' }).success).toBe(false);
    expect(ChronicleMarkdownQuerySchema.safeParse({ link: '1' }).success).toBe(false);
  });
});

describe('as ordens das formações salvas (V4C-T2)', () => {
  const posts = {
    left: { front: null, back: null },
    center: { front: { unit: 'spearman', count: 5 }, back: { unit: 'archer', count: 3 } },
    right: { front: null, back: null },
  };
  const commanders = { left: null, center: 'hero-1', right: null };
  const save = (payload: unknown) => ({ commandId: uuid, type: 'saveFormation', payload });

  it('aceita salvar uma formação nova, editar uma salva, apagar e marcar a ativa', () => {
    for (const order of [
      save({ id: null, name: 'Portão', posts, commanders }),
      save({ id: 'formation-2', name: 'Portão', posts, commanders }),
      { commandId: uuid, type: 'deleteFormation', payload: { id: 'formation-2' } },
      { commandId: uuid, type: 'setActiveFormation', payload: { id: 'formation-2' } },
      { commandId: uuid, type: 'setActiveFormation', payload: { id: null } },
    ]) {
      expect(CommandSchema.safeParse(order).success).toBe(true);
    }
  });

  it('aceita simular uma formação ou onda do Cerco (V4D-T2 / V4G-T2.10) e recusa a forma errada', () => {
    const simulate = (payload: unknown) => ({ commandId: uuid, type: 'simulateBattle', payload });
    expect(CommandSchema.safeParse(simulate({ formationId: 'formation-1' })).success).toBe(true);
    for (const siegeWave of [1, 2, 3] as const) {
      expect(
        CommandSchema.safeParse(simulate({ formationId: 'formation-1', siegeWave })).success,
      ).toBe(true);
    }
    for (const bad of [
      {},
      { formationId: '' },
      { formationId: 3 },
      { id: 'formation-1' },
      { formationId: 'formation-1', siegeWave: 0 },
      { formationId: 'formation-1', siegeWave: 4 },
      { formationId: 'formation-1', siegeWave: '3' },
      { formationId: 'formation-1', siegeWave: null },
    ]) {
      expect(CommandSchema.safeParse(simulate(bad)).success).toBe(false);
    }
    expect(CHRONICLE_HIDDEN_EVENT_TYPES).toContain('battleSimulated');
  });

  it('valida siege.militiaOffer na visão do Cerco e recusa chaves ou tipos inválidos', () => {
    // Ritmo 3, o da produção: no ritmo 16 as três ondas não cabem no inverno e o motor não
    // marca o Cerco (G-25), e a visão não teria `siege` para validar.
    const state = createInitialState('pedra-alta', {
      settlementName: 'Pedra Alta',
      timezone: 'America/Sao_Paulo',
      vigilHourLocal: 21,
      difficulty: 'lord',
      timeScale: 3,
    });
    const winterStart = 3 * 90 * 24 * 3600_000;
    const atSiege = advanceTo(state, winterStart + 6 * 24 * 3600_000).state;
    const view = deriveViewState(atSiege, atSiege.lastProcessedAt);
    expect(view.siege).not.toBeNull();
    expect(ViewStateSchema.safeParse(view).success).toBe(true);
    expect(
      ViewStateSchema.safeParse({
        ...view,
        siege: {
          ...view.siege!,
          militiaOffer: { ...view.siege!.militiaOffer, extra: true },
        },
      }).success,
    ).toBe(false);
    expect(
      ViewStateSchema.safeParse({
        ...view,
        siege: {
          ...view.siege!,
          militiaOffer: { ...view.siege!.militiaOffer, canCall: 'yes' },
        },
      }).success,
    ).toBe(false);
  });

  it('recusa a forma errada: ala que falta, chave a mais, unidade fora do Quartel', () => {
    const twoWings = { left: posts.left, center: posts.center };
    const base = { id: null, name: 'Portão', posts, commanders };
    for (const bad of [
      { ...base, posts: twoWings },
      { ...base, posts: { ...posts, right: { front: null } } },
      { ...base, posts: { ...posts, extra: posts.left } },
      { ...base, posts: { ...posts, left: { front: { unit: 'dragon', count: 2 }, back: null } } },
      { ...base, commanders: { left: null, center: 'hero-1' } },
      { name: 'Portão', posts, commanders },
    ]) {
      expect(CommandSchema.safeParse(save(bad)).success).toBe(false);
    }
  });
});

describe('contratos da Temporada (V5G-T1, protocolo 4 por adição)', () => {
  const seasonId = '22222222-2222-4222-8222-222222222222';
  const baseGame = {
    id: uuid,
    status: 'active' as const,
    settlementName: 'Pedra Alta',
    difficulty: 'lord',
    timeScale: 3,
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    stateVersion: '1',
    createdAt: '2026-11-23T12:00:00.000Z',
  };
  const openSeason = {
    id: seasonId,
    code: '2026-W48',
    status: 'open' as const,
    timezone: 'America/Sao_Paulo' as const,
    difficulty: 'lord' as const,
    timeScale: 3,
    startsAt: '2026-11-23T03:00:00.000Z',
    joinEndsAt: '2026-11-25T03:00:00.000Z',
    endsAt: '2026-11-30T02:59:00.000Z',
    rankingPublishedAt: null,
    joinOpen: true,
    seed: null,
  };

  it('GameSummarySchema aceita seasonId ausente, null (pessoal) ou UUID (Temporada)', () => {
    expect(GameSummarySchema.safeParse(baseGame).success).toBe(true);
    expect(GameSummarySchema.safeParse({ ...baseGame, seasonId: null }).success).toBe(true);
    expect(GameSummarySchema.safeParse({ ...baseGame, seasonId }).success).toBe(true);
    expect(GameSummarySchema.safeParse({ ...baseGame, seasonId: 'nao-uuid' }).success).toBe(false);
  });

  it('SeasonSummarySchema, CurrentSeasonResponseSchema e JoinSeasonResponseSchema validam forma estrita', () => {
    expect(SeasonSummarySchema.safeParse(openSeason).error).toBeUndefined();
    expect(
      SeasonSummarySchema.safeParse({
        ...openSeason,
        status: 'closed',
        rankingPublishedAt: '2026-11-30T02:59:00.000Z',
        joinOpen: false,
        seed: 'semente-revelada',
      }).error,
    ).toBeUndefined();
    expect(
      CurrentSeasonResponseSchema.safeParse({
        season: openSeason,
        joined: false,
        game: null,
      }).error,
    ).toBeUndefined();
    expect(
      CurrentSeasonResponseSchema.safeParse({
        season: openSeason,
        joined: true,
        game: { ...baseGame, seasonId },
      }).error,
    ).toBeUndefined();
    expect(
      JoinSeasonResponseSchema.safeParse({
        season: openSeason,
        game: { ...baseGame, seasonId },
      }).error,
    ).toBeUndefined();

    for (const bad of [
      { ...openSeason, timezone: 'UTC' },
      { ...openSeason, code: '2026-48' },
      { ...openSeason, seed: '' },
      { ...openSeason, extra: true },
    ]) {
      expect(SeasonSummarySchema.safeParse(bad).success).toBe(false);
    }
  });

  it('LeaderboardResponseSchema: `me.yearResult` é adição opcional, privada e estrita (V6A-T2)', () => {
    const board = {
      season: openSeason,
      published: true,
      entries: [],
      me: { position: 2, listed: false },
    };
    // Resposta anterior à adição, sem o bloco: continua valendo.
    expect(LeaderboardResponseSchema.safeParse(board).error).toBeUndefined();
    const yearResult = {
      year: 1,
      settlementName: 'Vigia do Norte',
      score: 120,
      siegeOutcome: 'victory',
      siegeOutcomeText: 'Vitória',
      feats: ['Resgate'],
      vows: [],
      scenario: 'standard',
    };
    expect(
      LeaderboardResponseSchema.safeParse({ ...board, me: { ...board.me, yearResult } }).error,
    ).toBeUndefined();
    for (const bad of [
      { ...yearResult, scenario: 'lua' },
      { ...yearResult, year: 0 },
      { ...yearResult, accountId: 'x' },
      { ...yearResult, feats: 'Resgate' },
    ]) {
      expect(
        LeaderboardResponseSchema.safeParse({ ...board, me: { ...board.me, yearResult: bad } })
          .success,
      ).toBe(false);
    }
  });

  it('JoinSeasonRequestSchema aceita só nome, fuso e Vigília, recusando seed/ritmo/dificuldade/cenário', () => {
    const valid = {
      settlementName: 'Vigia do Sul',
      timezone: 'America/Sao_Paulo',
      vigilHourLocal: 20,
    };
    expect(JoinSeasonRequestSchema.safeParse(valid).error).toBeUndefined();
    for (const bad of [
      { ...valid, seed: 'tentativa' },
      { ...valid, difficulty: 'peasant' },
      { ...valid, timeScale: 1 },
      { ...valid, scenario: 'ironRidge' },
      { ...valid, replaceActive: true },
      { ...valid, timezone: 'Marte/Olimpo' },
      { ...valid, vigilHourLocal: 24 },
      { ...valid, settlementName: 'A' },
    ]) {
      expect(JoinSeasonRequestSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe('V6A-T4/T5: nameOutpost, makeOffering e retrocompatibilidade do protocolo 4', () => {
  it('valida nameOutpost e makeOffering e recusa formas inválidas', () => {
    expect(
      CommandSchema.safeParse({
        commandId: uuid,
        type: 'nameOutpost',
        payload: { outpostId: 'outpost-1', name: "São D'Oeste-2" },
      }).error,
    ).toBeUndefined();
    expect(
      CommandSchema.safeParse({
        commandId: uuid,
        type: 'nameOutpost',
        payload: { outpostId: 'outpost-1', name: null },
      }).error,
    ).toBeUndefined();
    expect(
      CommandSchema.safeParse({
        commandId: uuid,
        type: 'makeOffering',
        payload: { year: 2, blessingId: 'vigil' },
      }).error,
    ).toBeUndefined();

    for (const bad of [
      { commandId: uuid, type: 'nameOutpost', payload: { outpostId: '', name: 'Vigia' } },
      {
        commandId: uuid,
        type: 'nameOutpost',
        payload: { outpostId: 'outpost-1', name: 'a'.repeat(201) },
      },
      {
        commandId: uuid,
        type: 'nameOutpost',
        payload: { outpostId: 'outpost-1', name: 'Vigia\u0000' },
      },
      { commandId: uuid, type: 'makeOffering', payload: { year: 1.5, blessingId: 'seed' } },
      { commandId: uuid, type: 'makeOffering', payload: { year: 1, blessingId: 'other' } },
      { commandId: uuid, type: 'makeOffering', payload: { year: 1, blessingId: 'seed', extra: 1 } },
    ]) {
      expect(CommandSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('ViewStateSchema aceita recibo antigo sem os campos da arte (V6B-T1) e valida os novos', () => {
    const state = createInitialState('recibo-arte', {
      settlementName: 'Pedra Alta',
      timezone: 'America/Sao_Paulo',
      vigilHourLocal: 20,
      difficulty: 'lord',
      timeScale: 1,
    });
    state.guild.heroes.push({
      id: 'hero-1',
      name: 'Edda',
      gender: 'f',
      classId: 'archer',
      level: 1,
      xp: 0,
      traits: ['brave'],
      status: 'idle',
      injury: null,
      captivity: null,
      equipment: { weapon: null, armor: null, accessory: null },
      joinedAtMs: 0,
      freedAtMs: null,
      discontent: false,
    });
    state.council.pending.push({
      instanceId: 'tavernBard-1',
      cardId: 'tavernBard',
      drawnAtMs: 0,
      expiresAtMs: 10_000_000,
      origin: null,
    });
    const view = deriveViewState(state, 0);
    type Loose = {
      constructions: { buildings?: unknown[] };
      guild: {
        heroes: Array<{ look?: { hash: string; gender?: string }; [key: string]: unknown }>;
      };
      council: { pending: Array<{ theme?: string }> };
      pendingDecisions: Array<{ theme?: string }>;
    };
    const copy = () => JSON.parse(JSON.stringify(view)) as Loose;
    const current = copy();
    expect(current.constructions.buildings).toHaveLength(16);
    expect(current.guild.heroes[0]!.look!.hash).toMatch(/^[0-9a-f]{8}$/);
    expect(current.council.pending[0]!.theme).toBe('hearth');
    expect(current.pendingDecisions[0]).toMatchObject({ kind: 'card', theme: 'hearth' });
    expect(ViewStateSchema.safeParse(current).error).toBeUndefined();

    // O recibo gravado antes da fase não tem nenhum deles, e continua válido.
    const old = copy();
    delete old.constructions.buildings;
    for (const hero of old.guild.heroes) {
      delete hero.look;
      delete hero.classId;
      delete hero.traitIds;
    }
    for (const card of old.council.pending) delete card.theme;
    for (const decision of old.pendingDecisions) delete decision.theme;
    expect(ViewStateSchema.safeParse(old).error).toBeUndefined();

    // Valor fora da lista e chave desconhecida continuam recusados.
    const badTheme = copy();
    badTheme.council.pending[0]!.theme = 'inventado';
    expect(ViewStateSchema.safeParse(badTheme).success).toBe(false);
    const extra = copy();
    extra.guild.heroes[0]!.look!.gender = 'f';
    expect(ViewStateSchema.safeParse(extra).success).toBe(false);
  });

  it('ViewStateSchema aceita recibo antigo sem offering nem campos de nome de posto', () => {
    const base = deriveViewState(
      createInitialState('recibo-v46', {
        settlementName: 'Pedra Alta',
        timezone: 'America/Sao_Paulo',
        vigilHourLocal: 20,
        difficulty: 'lord',
        timeScale: 1,
      }),
      0,
    );
    const oldReceipt = JSON.parse(JSON.stringify(base)) as Record<string, unknown>;
    delete oldReceipt.offering;
    const hexes = (oldReceipt.map as { hexes: Record<string, unknown>[] }).hexes;
    const explored = hexes.find((h) => h.fog === 'explored');
    if (explored) {
      explored.outpost = { id: 'outpost-1', status: 'active', readyInSeconds: null };
    }
    expect(ViewStateSchema.safeParse(oldReceipt).error).toBeUndefined();
  });
});
