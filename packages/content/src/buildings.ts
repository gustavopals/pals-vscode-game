import type { BuildingId, ResourceAmounts, ResourceId } from './ids';

export type BuildingDef = {
  readonly label: string;
  /** Artigo para montar "a Serraria" nas frases da Crônica. */
  readonly article: 'o' | 'a' | 'os' | 'as';
  /**
   * Custo da primeira obra do edifício: do nível 1 para o 2 em quem já nasce erguido, a
   * construção (0 → 1) em quem nasce no nível 0. As seguintes crescem pelo fator de custo.
   */
  readonly baseCost: ResourceAmounts;
  readonly baseDurationMs: number;
  /** Nível com que o edifício nasce em uma partida nova; 0 é "ainda não construído". */
  readonly initialLevel: number;
  readonly maxLevel: number;
  readonly produces: ResourceId | null;
  /**
   * Pré-requisito do GDD §6.1 ("Salão 2"): o nível mínimo de outros edifícios para a obra poder
   * começar. Vale além da regra geral de nunca passar do nível do Salão mais um.
   */
  readonly requires: Partial<Record<BuildingId, number>>;
  /**
   * O que a recusa diz, além de "já está no nível máximo", de um edifício cujo teto é o desta
   * versão do jogo e não o do GDD: uma frase inteira, sem prometer data.
   */
  readonly maxLevelNote?: string;
  /**
   * As obras que **não** seguem a regra geral (custo × 1,6 e tempo × 1,5 por nível): o nível que
   * cada uma alcança, o nome do edifício nesse nível, o custo e a duração de tabela (o fator da
   * estação e o teto de 8 h valem como em toda obra). Só a Paliçada tem: a Muralha de Pedra e o
   * Baluarte (V4E-T1; ADR 0020, "Números da Fase E"). Do primeiro nível da tabela em diante, o
   * nome vale até o nível seguinte da tabela.
   */
  readonly levelTable?: readonly BuildingLevelDef[];
};

/** Uma obra de tabela (ver `BuildingDef.levelTable`). */
export type BuildingLevelDef = {
  /** O nível que a obra alcança. */
  readonly level: number;
  readonly label: string;
  readonly cost: ResourceAmounts;
  readonly durationMs: number;
};

const MINUTE_MS = 60_000;

// GDD §6.1 e §6.2: os seis edifícios da v0.1 e, da v0.2, o Celeiro e o Armazém (§5.5), a Torre
// de Vigia e a Paliçada (§8.2) e, da v0.3, a Taverna (§9.1), a Guilda dos Aventureiros (§9.2) e o Mercado (§5.9). O que cada nível da Torre dá está em
// `balance.threat.watchtowerLevels`; o que cada nível da Paliçada segura, em
// `balance.threat.palisadeLevels`.
export const buildings: Record<BuildingId, BuildingDef> = {
  townHall: {
    label: 'Salão do Senhor',
    article: 'o',
    baseCost: { wood: 150, stone: 100, gold: 100 },
    baseDurationMs: 10 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 8,
    produces: null,
    requires: {},
  },
  farm: {
    label: 'Fazenda',
    article: 'a',
    baseCost: { wood: 80, gold: 40 },
    baseDurationMs: 5 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 10,
    produces: 'food',
    requires: {},
  },
  lumberMill: {
    label: 'Serraria',
    article: 'a',
    baseCost: { wood: 100, stone: 50 },
    baseDurationMs: 5 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 10,
    produces: 'wood',
    requires: {},
  },
  quarry: {
    label: 'Pedreira',
    article: 'a',
    baseCost: { wood: 120, gold: 30 },
    baseDurationMs: 6 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 10,
    produces: 'stone',
    requires: {},
  },
  goldMine: {
    label: 'Mina de Ouro',
    article: 'a',
    baseCost: { wood: 120, stone: 80 },
    baseDurationMs: 8 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 10,
    produces: 'gold',
    requires: {},
  },
  housing: {
    label: 'Habitações',
    article: 'as',
    baseCost: { wood: 80, stone: 20 },
    baseDurationMs: 4 * MINUTE_MS,
    initialLevel: 1,
    maxLevel: 10,
    produces: null,
    requires: {},
  },
  granary: {
    label: 'Celeiro',
    article: 'o',
    baseCost: { wood: 160, stone: 80 },
    baseDurationMs: 10 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 8,
    produces: null,
    requires: { townHall: 2 },
  },
  warehouse: {
    label: 'Armazém',
    article: 'o',
    baseCost: { wood: 160, stone: 80 },
    baseDurationMs: 10 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 8,
    produces: null,
    requires: { townHall: 2 },
  },
  // Até o nível 5 (GDD §6.1; ADR 0020, decisão 16, e "Números aprovados … D-7"): os níveis 3 a 5
  // seguem a regra geral a partir do Nv2 (307, 492 e 786 de madeira e de pedra; 128, 205 e 328
  // de ouro; 27, 40,5 e 60,75 min) e, do Nv3 em diante, as torres atiram na batalha.
  watchtower: {
    label: 'Torre de Vigia',
    article: 'a',
    baseCost: { wood: 120, stone: 120, gold: 50 },
    baseDurationMs: 12 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 5,
    produces: null,
    requires: { townHall: 2 },
  },
  // Até o nível 6 (GDD §6.1 e §6.2; ADR 0020): Paliçada nos níveis 1 e 2, Muralha de Pedra nos
  // 3 e 4, Baluarte nos 5 e 6. A vida de cada ala por nível está em `balance.wall`.
  palisade: {
    label: 'Paliçada',
    article: 'a',
    baseCost: { wood: 200, stone: 50 },
    baseDurationMs: 20 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 6,
    produces: null,
    requires: { townHall: 3 },
    // Nv3 a Nv6 (GDD §6.1 e §6.2; ADR 0020, "Números da Fase E"): madeira e pedra pela regra do
    // GDD (Nv3 com 300 e 450, × 1,6 por nível), ouro × 3 por nível (2.000, 6.000, 18.000 e
    // 54.000), tempo de 1 h no Nv3 e × 1,5 por nível. Nv3-4 Muralha de Pedra, Nv5-6 Baluarte.
    levelTable: [
      {
        level: 3,
        label: 'Muralha de Pedra',
        cost: { wood: 300, stone: 450, gold: 2_000 },
        durationMs: 60 * MINUTE_MS,
      },
      {
        level: 4,
        label: 'Muralha de Pedra',
        cost: { wood: 480, stone: 720, gold: 6_000 },
        durationMs: 90 * MINUTE_MS,
      },
      {
        level: 5,
        label: 'Baluarte',
        cost: { wood: 768, stone: 1_152, gold: 18_000 },
        durationMs: 135 * MINUTE_MS,
      },
      {
        level: 6,
        label: 'Baluarte',
        cost: { wood: 1_229, stone: 1_843, gold: 54_000 },
        durationMs: 202.5 * MINUTE_MS,
      },
    ],
  },
  // A Taverna (GDD §6.1 e §9.1; ADR 0017, decisões 4, 5 e 10): candidatos a herói, um lugar a
  // mais na equipe por nível, moral e o festival. Os números estão em `balance.tavern`.
  tavern: {
    label: 'Taverna',
    article: 'a',
    baseCost: { wood: 180, stone: 60, gold: 120 },
    baseDurationMs: 15 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 5,
    produces: null,
    requires: { townHall: 3 },
  },
  // A Guilda dos Aventureiros (GDD §6.1 e §9.2; ADR 0018, decisão 12): abre as expedições, e
  // cada nível diz quantas saem ao mesmo tempo (`balance.expeditions.slotsByGuildLevel`). Vai
  // até o nível 4 nesta versão: o 5 do GDD não mudaria nada que o jogador vê.
  guild: {
    label: 'Guilda dos Aventureiros',
    article: 'a',
    baseCost: { wood: 300, stone: 100, gold: 200 },
    baseDurationMs: 20 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 4,
    produces: null,
    requires: { townHall: 3 },
    maxLevelNote: 'O nível seguinte chega em uma versão futura do jogo.',
  },
  // O Mercado (GDD §5.9 e §6.1; ADR 0018, decisão 16): compra e venda de comida, madeira e
  // pedra por ouro, com um volume diário por recurso que cresce com o nível. Os números estão
  // em `balance.market`.
  market: {
    label: 'Mercado',
    article: 'o',
    baseCost: { wood: 150, stone: 100, gold: 150 },
    baseDurationMs: 15 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 5,
    produces: null,
    requires: { townHall: 3 },
  },
  // O Ferreiro (GDD §6.1 e §5.1; ADR 0019, decisão 4): forja armas com ferro e madeira, um lote
  // por vez, e cada nível encurta o tempo de cada arma. Nasce no nível 0, como a Taverna. Os
  // números da forja estão em `balance.smithy`.
  smithy: {
    label: 'Ferreiro',
    article: 'o',
    baseCost: { wood: 200, stone: 200, gold: 150 },
    baseDurationMs: 20 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 6,
    produces: null,
    requires: { townHall: 4 },
  },
  // O Quartel (GDD §6.1 e §10.2; ADR 0019, decisão 7): treina soldados, um lote por vez, até
  // `10 × nível`. Nasce no nível 0. Os números do exército estão em `balance.army`.
  barracks: {
    label: 'Quartel',
    article: 'o',
    baseCost: { wood: 150, stone: 150, gold: 100 },
    baseDurationMs: 20 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 8,
    produces: null,
    requires: { townHall: 4 },
  },
  chapel: {
    label: 'Capela',
    article: 'a',
    baseCost: { wood: 200, stone: 300, gold: 200 },
    baseDurationMs: 30 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 3,
    produces: null,
    requires: { townHall: 5 },
  },
  // A Academia (v0.7, Fase D): um nível só, e só a partir de `rules.academy` (`academy.ts`).
  academy: {
    label: 'Academia',
    article: 'a',
    baseCost: { wood: 120, stone: 80, gold: 60 },
    baseDurationMs: 15 * MINUTE_MS,
    initialLevel: 0,
    maxLevel: 1,
    produces: null,
    requires: { townHall: 3 },
  },
};
