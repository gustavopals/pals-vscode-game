import { DIFFICULTY_IDS } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { type Band, bandFor, cellKey, checkBand, SLACK } from './bands';
import type { Summary } from './report';
import { noSieges } from './simulate';

const band: Band = {
  villagers: { min: 23, max: 29 },
  townHallMin: 3,
  famineHoursMax: 0,
  coldHoursMax: 0,
  surplusMax: { wood: 10_518, stone: 4_400, gold: 1_719 },
  wasteStreakMax: 10,
};

/** Uma partida dentro da faixa, com o que cada teste trocar. */
function summary(overrides: Partial<Summary> = {}): Summary {
  return {
    chapel: 0,
    relicsPlaced: 0,
    relicsRemoved: 0,
    vowDecisions: 0,
    challengedYears: 0,
    outpostsClaimed: 0,
    outpostsRepaired: 0,
    ancestralVaultSent: 0,
    hermitsRefugeSent: 0,
    firstFormationHour: null,
    siege: noSieges(),
    hours: 168,
    villagers: 26,
    villagersMin: 5,
    capacity: 35,
    townHall: 3,
    famineHours: 0,
    firstFamineHour: null,
    coldHours: 0,
    firstColdHour: null,
    morale: 60,
    moraleMin: 50,
    lowMoraleHours: 0,
    settlersArrived: 0,
    villagersLeft: 0,
    villagersDeserted: 0,
    commandsAccepted: 55,
    commandsRefused: 0,
    refusedByCode: {},
    queueIdleHours: 168,
    plannedIdleHours: 0,
    freeVillagerHours: 252,
    freePerHour: 1.5,
    surplus: { wood: 10_017, stone: 4_190, gold: 1_637 },
    wasted: { food: 0, wood: 0, stone: 0 },
    wasteHours: 0,
    wasteStreakGameHours: { food: 0, wood: 0, stone: 0 },
    wastedPercent: { food: 0, wood: 0, stone: 0 },
    milestones: {
      townHall2: 20,
      townHall3: 60,
      townHall4: null,
      granary: null,
      warehouse: null,
      watchtower: null,
      palisade: null,
    },
    exhaustedAtHour: null,
    autoStarted: 0,
    cards: { drawn: 2, continuations: 0, answered: 2, expired: 0, hidden: 0 },
    threat: { final: 100, max: 100, watchtower: 0 },
    omens: 0,
    fortressDay: null,
    raids: {
      suffered: 3,
      repelled: 0,
      announced: 0,
      injured: 5,
      lost: { food: 120, wood: 90, stone: 0, gold: 0, iron: 0 },
      losses: 210,
      palisade: 0,
    },
    objectives: { done: 4, total: 10, allDoneAtHour: null },
    guild: {
      heroes: 1,
      firstHeroAtHour: 36,
      arrearsHours: 0,
      departed: 0,
      dismissed: 0,
      hired: 0,
      festivals: 0,
      tavernLevel: 0,
      tavernAtHour: null,
    },
    expeditions: {
      sent: 0,
      outcomes: { full: 0, success: 0, setback: 0, disaster: 0 },
      byModel: {},
      crossroadsByPlayer: 0,
      crossroadsByPosture: 0,
      extraVisits: 0,
      heroIdleHours: 0,
      fates: {
        injured: 0,
        captured: 0,
        died: 0,
        rescued: 0,
        levelUps: 0,
        itemsFound: 0,
        tilesCleared: 0,
        lost: 0,
      },
      guildLevel: 0,
      lootGold: 0,
    },
    market: {
      sold: { food: 0, wood: 0, stone: 0, iron: 0 },
      bought: { food: 0, wood: 0, stone: 0, iron: 0 },
      goldEarned: 0,
      goldSpent: 0,
      offered: 0,
      caravansSent: 0,
      caravansEscorted: 0,
      caravansArrived: 0,
      caravansAmbushed: 0,
      caravanGold: 0,
      caravanLost: 0,
      goldIn: { counter: 0, caravans: 0, loot: 0, other: 0 },
      goldOut: { wages: 0, tavern: 0, works: 0, recruits: 0, purchases: 0, army: 0, other: 0 },
      boughtGold: { food: 0, wood: 0, stone: 0, iron: 0 },
      caravanGoldBy: { food: 0, wood: 0, stone: 0, iron: 0 },
      caravanUnits: { food: 0, wood: 0, stone: 0, iron: 0 },
      mineGold: 0,
      level: 0,
      atHour: null,
      volumeUsedPercent: null,
    },
    masters: { count: 0, waiting: 0, at: [], active: 0, atHour: null, idleHours: 0 },
    stock: { food: 162, wood: 10_017, stone: 4_190, gold: 1_637, iron: 0 },
    ...overrides,
  };
}

describe('conferência de uma partida contra a faixa', () => {
  it('dentro da faixa, nenhum problema; os limites são inclusivos', () => {
    expect(checkBand(band, summary())).toEqual([]);
    expect(checkBand(band, summary({ villagers: 23 }))).toEqual([]);
    expect(checkBand(band, summary({ villagers: 29 }))).toEqual([]);
    expect(
      checkBand(band, summary({ surplus: { wood: 10_518, stone: 4_400, gold: 1_719 } })),
    ).toEqual([]);
  });

  it('falha quando o excedente parado passa do limite, dizendo o material e os dois números', () => {
    expect(
      checkBand(band, summary({ surplus: { wood: 10_519, stone: 4_190, gold: 1_637 } })),
    ).toEqual(['excedente parado de madeira: 10519, acima do limite de 10518']);
    expect(
      checkBand(band, summary({ surplus: { wood: 10_017, stone: 9_000, gold: 2_000 } })),
    ).toEqual([
      'excedente parado de pedra: 9000, acima do limite de 4400',
      'excedente parado de ouro: 2000, acima do limite de 1719',
    ]);
  });

  it('excedente menor do que o medido nunca é problema: a faixa só tem teto', () => {
    expect(checkBand(band, summary({ surplus: { wood: 0, stone: 0, gold: 0 } }))).toEqual([]);
  });

  it('falha com população fora da faixa, para menos e para mais', () => {
    expect(checkBand(band, summary({ villagers: 22 }))).toEqual([
      'população 22, fora da faixa de 23 a 29',
    ]);
    expect(checkBand(band, summary({ villagers: 30 }))).toEqual([
      'população 30, fora da faixa de 23 a 29',
    ]);
  });

  it('falha com o Salão abaixo do nível medido e com mais fome do que a medida', () => {
    expect(checkBand(band, summary({ townHall: 2 }))).toEqual([
      'Salão no nível 2, abaixo do nível 3',
    ]);
    expect(checkBand(band, summary({ townHall: 6 }))).toEqual([]);
    expect(checkBand(band, summary({ famineHours: 4, firstFamineHour: 30 }))).toEqual([
      '4 h de fome, acima do limite de 0 h',
    ]);
  });

  it('falha com mais horas de frio do que as medidas', () => {
    expect(checkBand(band, summary({ coldHours: 3, firstColdHour: 150 }))).toEqual([
      '3 h de frio, acima do limite de 0 h',
    ]);
    expect(
      checkBand({ ...band, coldHoursMax: 3 }, summary({ coldHours: 3, firstColdHour: 150 })),
    ).toEqual([]);
  });

  it('falha com uma sequência desperdiçando maior do que a medida, dizendo o recurso e as horas', () => {
    const streak = (food: number, wood: number, stone: number) =>
      summary({ wasteStreakGameHours: { food, wood, stone } });
    expect(checkBand(band, streak(10, 3, 0))).toEqual([]);
    expect(checkBand(band, streak(0, 12, 0))).toEqual([
      '12 h de jogo seguidas desperdiçando madeira, acima do limite de 10 h',
    ]);
    // Só o pior recurso entra na frase; no ritmo 0,5 as horas saem com vírgula.
    expect(checkBand(band, streak(11, 3, 16.5))).toEqual([
      '16,5 h de jogo seguidas desperdiçando pedra, acima do limite de 10 h',
    ]);
  });

  it('falha com qualquer ordem recusada, dizendo os códigos', () => {
    expect(
      checkBand(band, summary({ commandsRefused: 3, refusedByCode: { QUEUE_BUSY: 2, FAMINE: 1 } })),
    ).toEqual(['3 ordens recusadas pelo motor (FAMINE:1;QUEUE_BUSY:2)']);
  });
});

describe('faixas a partir da linha de base medida', () => {
  it('a folga é pequena e explícita: 10% na população, 5% nos tetos', () => {
    expect(SLACK).toEqual({ villagersPercent: 10, ceilingPercent: 5 });
    // Regular, 7 dias reais, ritmo 3, em Senhor, com a política mínima de guerra (V4C-T1.8): de 66 a 76 (antes dela, de 75 a 85
    // aldeões conforme a semente, Salão Nv8 em toda semente, até 5.200 de madeira e 5.138 de
    // pedra no Armazém, até 200.203 de ouro parado (com as obras esgotadas o bot manda todo
    // mundo para a Mina, e desde o Mercado, V3E-T1, vende o que iria ao chão) e até 30 h de jogo
    // seguidas com um recurso indo ao chão.
    // Remedida de propósito (V4E-T1, docs/balance-v0.4.md, seção 8): a Muralha, a Torre acima do
    // nível 2 e as oito cartas do lote 2 mudam o sorteio e a fila de obras; o Salão fecha a
    // semana no 7 e o ouro parado cai de 200 mil para 114 mil.
    // Remedida de novo com as incursões-batalha (V4E-T2, seção 9): com a Defesa ativa o Regular
    // perde menos gente e fecha a semana com 72 a 84 aldeões; o ouro parado sobe para 132 mil.
    // E com a resposta do autor à D-39 (seção 10: as do roteiro dos dias 25 e 37 leves e sem
    // ferido): de 70 a 84 aldeões, e o ouro parado cai para 111 mil.
    // Com a Fortaleza sem Ameaça até o Cerco (resposta do autor à D-43, seção 13): de 70 a 84
    // aldeões, o ouro parado cai para 107.745, a pedra para 5.097, e a maior sequência
    // desperdiçando sobe de 30 para 33 h de jogo.
    // Junção: 72–84 aldeões e até 5.069 de pedra; aplique a mesma folga de 10%/5%
    // (docs/balance-v0.4.md, seção 16). O ouro máximo e a sequência continuam iguais.
    // Segunda junção (docs/balance-v0.4.md, seção 19): 71–84 aldeões (faixa de 63 a 93),
    // até 5.439 de pedra e 110.380 de ouro parado com as treze cartas e a sabotagem.
    // Terceira junção (docs/balance-v0.4.md, seção 22): 19–45 aldeões (faixa de 17 a 50),
    // Salão Nv3, até 3 h de fome e 1 h de frio, e sequência de até 81 h após três cercos e o preparo militar.
    // R1–R3 (§23): mais tropas preservadas e vagas no Rápido, com menos braços civis;
    // a escassez aumenta e a fila militar muda os estoques. A folga continua a mesma.
    // Fase C (docs/balance-v0.5.md): a semana do Rápido inclui os Cercos dos Anos 2 e 3.
    // V5H-T1 (2026-11-30, docs/balance-v0.5.md): bots com Capela e Voto `scarceFood`; frio sobe
    // para 15 h e desperdício de comida para 69 h (classe b, registrados apenas como medição),
    // com a mesma folga de 10%/5%.
    // v0.6 (2026-12-22, docs/balance-v0.6.md): com histórias, Promessa e laços o frio cai para 7 h e o
    // desperdício para 33 h; a fome de 25 h é de uma semente só.
    expect(bandFor(cellKey('week', 3, 'regular'))).toEqual({
      villagers: { min: 7, max: 44 },
      townHallMin: 4,
      famineHoursMax: 27,
      coldHoursMax: 8,
      surplusMax: { wood: 3_435, stone: 4_200, gold: 27_228 },
      wasteStreakMax: 35,
    });
  });

  it('há faixa nas três dificuldades, cada uma com a sua medida, e só nos ritmos medidos', () => {
    const cell = cellKey('week', 3, 'regular');
    expect(bandFor(cell, 'lord')).toEqual(bandFor(cell));
    // V5H-T1 (2026-11-30, docs/balance-v0.5.md): 50 sementes nas três dificuldades com os bots
    // da v0.5; em Camponês o Salão mínimo cai de 5 para 4 (classe b, apenas medição).
    expect(bandFor(cell, 'peasant')?.townHallMin).toBe(4);
    expect(bandFor(cell, 'ironKing')?.townHallMin).toBe(4);
    expect(bandFor(cell, 'peasant')?.surplusMax.stone).toBe(5_250);
    expect(bandFor(cell, 'ironKing')?.surplusMax.stone).toBe(3_519);
    for (const difficulty of DIFFICULTY_IDS) {
      expect(bandFor(cell, difficulty), difficulty).not.toBeNull();
      expect(bandFor(cellKey('week', 2, 'regular'), difficulty), difficulty).toBeNull();
    }
  });
});
