import {
  type GameEvent,
  ReturnReportSchema,
  type ViewState,
  ViewStateSchema,
} from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import {
  coldView,
  councilView,
  goldenView,
  impoverishedView,
  initialView,
  mealCard,
  palisadeRaisedView,
  proudView,
  raidAftermathView,
  shareCard,
  threatIncomingView,
  threatWatchedView,
  unlockedView,
  withCards,
  withPlanned,
  withResource,
  withUpgrade,
} from '../test-helpers';
import {
  denClearedView,
  expeditionCrossroadsView,
  heroCapturedView,
  guildArrearsView,
  heroInjuredView,
  marketDayView,
} from '../test-helpers';
import { cardDecisions, crossroadsDecisions } from '../ui/format';
import { beforeLeaving, leavingItems } from './beforeLeaving';
import {
  buildReturnReport,
  costAction,
  coveredTopics,
  currentBlocks,
  pendingItems,
  POSTURE_MARK,
  splitGates,
  topEvent,
} from './returnReport';

// Roadmap da v0.2, V2D-T4: o Relatório de Retorno em três blocos. Os eventos são sintéticos: a
// frase de cada um é a que o servidor mandaria, e o que se confere é em que bloco ele cai, em
// que ordem e com que ação. Nenhuma regra de jogo: só agrupamento.

const HOUR = 3_600_000;

let seq = 0;
const event = (type: GameEvent['type'], text: string, data: GameEvent['data'] = {}): GameEvent => ({
  seq: (seq += 1),
  type,
  at: '2026-10-01T12:00:00.000Z',
  atMs: seq * 1000,
  text,
  data,
});

const texts = (items: Array<{ text: string }>) => items.map((item) => item.text);
const blocksOf = (before: ViewState | null, after: ViewState, events: GameEvent[]) => {
  const report = buildReturnReport(before, after, events, 6 * HOUR);
  if (report.blocks === undefined) {
    throw new Error('O relatório saiu sem os blocos.');
  }
  // O que sai daqui é o que o protocolo descreve.
  expect(ReturnReportSchema.safeParse(report).error).toBeUndefined();
  return report.blocks;
};

/** Um feudo tranquilo: ninguém livre, uma obra que começa sozinha, nada a preparar. */
const calm = withPlanned(unlockedView, [
  {
    building: 'farm',
    autoStart: true,
    waiting: { reason: 'resources', text: 'espera 59 de madeira', etaSeconds: 7200 },
  },
]);

describe('os três blocos: cada tipo de evento no bloco certo', () => {
  it('o feudo tranquilo, sem eventos: três blocos vazios', () => {
    expect(leavingItems(calm)).toEqual([]);
    expect(blocksOf(calm, calm, [])).toEqual({ prospered: [], cost: [], pending: [] });
  });

  it('"O feudo prosperou": obras, planejadas que começaram sozinhas, ofícios, objetivos e alívios', () => {
    const events = [
      event('dayStarted', 'Amanhece.'),
      event('constructionFinished', 'Os pedreiros ergueram as Habitações ao 2º nível.'),
      event('constructionAutoStarted', 'Os pedreiros começaram sozinhos a erguer a Fazenda.', {
        building: 'farm',
        spent_wood: 80,
      }),
      event('buildingFounded', 'Ergueu-se o Celeiro em Pedra Alta.'),
      event('craftMastered', 'Os lavradores dominaram o ofício.'),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Recrute 3 aldeões.'),
      event('famineEnded', 'Voltou a haver pão. A fome acabou.'),
      event('coldEnded', 'As lareiras voltaram a arder. O frio passou.'),
      event('moraleBandChanged', 'O povo anda de cabeça erguida.', {
        morale: 78,
        previousMorale: 60,
        band: 'proud',
        previousBand: 'content',
      }),
      event('cardEffectApplied', 'A ponte refeita trouxe um mercador.', { gained_gold: 20 }),
    ];
    const blocks = blocksOf(calm, calm, events);
    // Na ordem em que aconteceram, com a frase da Crônica de cada um; nenhum pede ação.
    expect(texts(blocks.prospered)).toEqual(events.slice(1).map((entry) => entry.text));
    expect(blocks.prospered.every((item) => item.action === undefined)).toBe(true);
    expect(blocks.prospered.map((item) => item.topic)).toEqual([
      'construction',
      'constructionStarted',
      'construction',
      'craft',
      'objective',
      'food',
      'firewood',
      'morale',
      'council',
    ]);
    expect(blocks.cost).toEqual([]);
  });

  it('"O que exigiu um preço": fome, frio, moral que desce, cartas expiradas e efeitos que cobram', () => {
    const events = [
      event('famineStarted', 'As despensas ficaram vazias. A fome começou.'),
      event('coldStarted', 'Queimou-se a última acha. O frio entrou nas casas.'),
      event('moraleBandChanged', 'Há resmungos junto ao poço.', {
        morale: 38,
        previousMorale: 60,
        band: 'restless',
        previousBand: 'content',
      }),
      event('cardExpired', 'O conselho esperou em vão e mandou guardar cada saco.', {
        cardId: 'commonGranaryShare',
        optionId: 'reserve',
      }),
      event('cardEffectApplied', 'O atalho pela mata custou caro.', { spent_wood: 30 }),
      event('cardEffectApplied', 'A promessa não cumprida azedou o povo.', {
        morale: -5,
        moraleDays: 2,
      }),
    ];
    const blocks = blocksOf(calm, calm, events);
    expect(texts(blocks.cost)).toEqual(events.map((entry) => entry.text));
    expect(blocks.cost.map((item) => item.topic)).toEqual([
      'food',
      'firewood',
      'morale',
      'council',
      'council',
      'council',
    ]);
    // Toda perda aponta uma ação possível (V2D-T4.2), e nunca é dita só pela cor.
    for (const item of blocks.cost) {
      expect(item.action, item.text).toBeDefined();
      expect(item.severity).toBe('warning');
    }
    expect(blocks.prospered).toEqual([]);
  });

  it('a recompensa que o depósito cortou: a boa notícia em "prosperou", e o corte na linha do depósito', () => {
    // A frase de "Sementes para o próximo campo", como o conteúdo a escreve: ela conta a colheita
    // e não fala de perda. Com a Despensa no limite (o estado comum do feudo), uma unidade fica
    // de fora, e quem diz isso é a linha do depósito, com o botão dela.
    const harvest =
      'No 9º dia da Primavera, o campo novo de Pedra Alta deu a primeira colheita. O grão cedido voltou dobrado.';
    const blocks = blocksOf(calm, calm, [
      event('cardEffectApplied', harvest, { gained_food: 79, lost_food: 1 }),
      event('constructionFinished', 'Os pedreiros ergueram a Serraria ao 2º nível.'),
      event('cardExpired', 'O conselho decidiu sozinho.'),
    ]);
    expect(blocks.prospered.map((item) => [item.text, item.topic])).toEqual([
      [harvest, 'council'],
      ['Os pedreiros ergueram a Serraria ao 2º nível.', 'construction'],
    ]);
    expect(blocks.prospered[0]?.severity).toBeUndefined();
    expect(blocks.cost.map((item) => [item.text, item.topic])).toEqual([
      // O corte de uma recompensa é perda como a da produção: entra na linha do depósito, que
      // fica onde a perda aconteceu.
      ['Despensa sem espaço: 1 de comida foi ao chão.', 'storage:granary'],
      ['O conselho decidiu sozinho.', 'council'],
    ]);
  });

  it('o efeito escondido que tirou do estoque ou da moral é preço, mesmo com um ganho junto', () => {
    const blocks = blocksOf(calm, calm, [
      event('cardEffectApplied', 'O poço de Pedra Alta desabou de vez.', { spent_stone: 15 }),
      event('cardEffectApplied', 'Os viajantes seguiram viagem resmungando.', {
        gained_wood: 20,
        morale: -5,
        moraleDays: 2,
      }),
    ]);
    expect(blocks.cost.map((item) => item.text)).toEqual([
      'O poço de Pedra Alta desabou de vez.',
      'Os viajantes seguiram viagem resmungando.',
    ]);
    expect(blocks.prospered).toEqual([]);
  });

  it('conta quem veio de graça com as famílias, sem dizer que o Salão mandou chamar', () => {
    const relative = () => event('familyArrived', 'Veio mais um com a família.');
    expect(texts(blocksOf(calm, calm, [relative()]).prospered)).toEqual([
      'Com as famílias, veio mais 1 aldeão de graça.',
    ]);
    expect(
      texts(
        blocksOf(calm, calm, [
          event('recruitmentFinished', 'Um novo aldeão se juntou ao feudo. Agora são 6.'),
          relative(),
          relative(),
        ]).prospered,
      ),
    ).toEqual([
      'Chegou 1 recruta que o Salão mandou chamar.',
      'Com as famílias, vieram mais 2 aldeões de graça.',
    ]);
  });

  it('a gente entra somada: uma linha por motivo, e não uma por aldeão', () => {
    const events = [
      event('recruitmentFinished', 'Um novo aldeão se juntou ao feudo. Agora são 6.'),
      event('villagerArrived', 'Um colono bateu ao portão. Agora são 7.'),
      event('recruitmentFinished', 'Um novo aldeão se juntou ao feudo. Agora são 8.'),
      event('villagerDeserted', 'Um lavrador fugiu da fome. Restam 7.'),
      event('villagerLeft', 'Um lenhador juntou a trouxa. Restam 6.'),
      event('villagerDeserted', 'Um canteiro fugiu da fome. Restam 5.'),
    ];
    const blocks = blocksOf(calm, calm, events);
    expect(texts(blocks.prospered)).toEqual([
      'Chegaram 2 recrutas que o Salão mandou chamar.',
      'Chegou 1 colono sem ninguém chamar: a moral alta atrai gente.',
    ]);
    // A soma fica onde aconteceu o primeiro: as deserções antes da partida.
    expect(blocks.cost).toEqual([
      {
        text: 'Desertaram 2 aldeões: a fome durou demais.',
        topic: 'food',
        severity: 'warning',
        action: { command: 'lords.allocateWorkers', arg: 'farm', label: 'Alocar na Fazenda' },
      },
      {
        text: 'Partiu 1 aldeão: a moral estava baixa.',
        topic: 'morale',
        severity: 'warning',
        action: { command: 'lords.openPanel', arg: 'fief', label: 'Ver a moral' },
      },
    ]);
  });

  it('o que não é desfecho fica fora dos blocos, e continua na Crônica da ausência', () => {
    const events = [
      event('dayStarted', 'Amanhece.'),
      event('seasonChanged', 'Chega o Verão a Pedra Alta.'),
      event('yearStarted', 'Começa o ano 2.'),
      // Ordens dadas em outro navegador durante a ausência deste.
      event('constructionStarted', 'Os pedreiros começaram a erguer a Serraria.', {
        spent_wood: 100,
      }),
      event('constructionCancelled', 'Os pedreiros largaram as ferramentas.'),
      event('recruitmentStarted', 'O Salão mandou chamar novos aldeões: 2.'),
      event('cardAnswered', 'O senhor mandou abrir os sacos.', { spent_food: 30 }),
      event('settlementRenamed', 'O feudo passou a se chamar Vila Nova.'),
      // A carta que chegou e ainda espera aparece em "Você ainda pode decidir", pela visão.
      event('cardDrawn', 'O conselho pediu audiência: A vez de repartir.'),
      // Os Ecos, o rival e a promessa feita são registro da Crônica, não desfecho do feudo.
      event('storyArrived', 'Uma lembrança bateu à porta.'),
      event('storyAnswered', 'O feudo decidiu.'),
      event('warlordSpoke', 'Um mensageiro da Horda trouxe palavras.'),
      event('warlordRose', 'Um novo rival tomou o estandarte.'),
      event('promiseMade', 'O feudo fez a Promessa do Ano.'),
    ];
    const report = buildReturnReport(calm, calm, events, 6 * HOUR);
    expect(report.blocks).toEqual({ prospered: [], cost: [], pending: [] });
    expect(report.highlights).toEqual(events.slice(1).map((entry) => entry.text));
  });

  it('a Promessa cumprida é um ganho da ausência', () => {
    const report = buildReturnReport(
      calm,
      calm,
      [event('promiseKept', 'O feudo cumpriu a Promessa do Ano.')],
      6 * HOUR,
    );
    expect(report.blocks?.prospered).toMatchObject([
      { text: 'O feudo cumpriu a Promessa do Ano.' },
    ]);
  });

  it('vários objetivos cumpridos na ausência: uma linha só, com a recompensa de cada um, onde o primeiro aconteceu', () => {
    // O feudo que já tinha a Torre, o depósito e a Paliçada recebe os objetivos deles e os
    // cumpre de uma vez: são cinco eventos, e o bloco diz tudo em uma linha.
    const events = [
      event('constructionFinished', 'Os pedreiros ergueram a Fazenda ao 2º nível.'),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Construa a Torre de Vigia.', {
        objective: 'buildWatchtower',
        gained_stone: 40,
      }),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Responda à primeira carta.', {
        objective: 'answerFirstCard',
        morale: 10,
        moraleDays: 1,
      }),
      event('craftMastered', 'Os lavradores dominaram o ofício.'),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Construa o Celeiro ou o Armazém.', {
        objective: 'buildGranaryOrWarehouse',
        gained_wood: 60,
      }),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Construa a Paliçada.', {
        objective: 'buildPalisade',
        gained_wood: 100,
      }),
      event('objectiveCompleted', 'Cumpriu-se um objetivo: Atravesse o inverno sem passar frio.', {
        objective: 'surviveWinterWithoutCold',
        morale: 15,
        moraleDays: 1,
      }),
    ];
    // A visão de agora traz os dez cumpridos, com a recompensa de cada um como a tela a diz.
    const after = palisadeRaisedView;
    const report = buildReturnReport(after, after, events, 6 * HOUR);
    expect(texts(report.blocks?.prospered ?? [])).toEqual([
      'Os pedreiros ergueram a Fazenda ao 2º nível.',
      '5 objetivos cumpridos. Construa a Torre de Vigia: +40 pedra. ' +
        'Responda à primeira carta do Conselho: +10 de moral por 1 dia de jogo (40 min). ' +
        'Construa o Celeiro ou o Armazém: +60 madeira. Construa a Paliçada: +100 madeira. ' +
        'Atravesse o inverno sem passar frio: +15 de moral por 1 dia de jogo (40 min).',
      'Os lavradores dominaram o ofício.',
    ]);
    const line = report.blocks?.prospered[1];
    // Boa notícia não pede ação, e o assunto continua sendo o dos objetivos.
    expect(line?.topic).toBe('objective');
    expect(line?.action).toBeUndefined();
    // A contagem, a conta dos estoques e a Crônica da ausência continuam com cada um.
    expect(report.counts.objectivesCompleted).toBe(5);
    expect(report.resources.find((row) => row.id === 'wood')?.received).toBe(160);
    expect(report.resources.find((row) => row.id === 'stone')?.received).toBe(40);
    expect(report.highlights).toEqual(events.map((entry) => entry.text));
  });

  it('um objetivo só fica com a frase da Crônica, que já diz a recompensa', () => {
    const text =
      'No 9º dia da Primavera, cumpriu-se um objetivo: Responda à primeira carta do Conselho. Recompensa: +10 de moral por 1 dia de jogo.';
    const events = [
      event('objectiveCompleted', text, {
        objective: 'answerFirstCard',
        morale: 10,
        moraleDays: 1,
      }),
    ];
    expect(texts(blocksOf(calm, calm, events).prospered)).toEqual([text]);
  });

  it('a ordem de cada bloco é a dos acontecimentos, mesmo com os tipos misturados', () => {
    const events = [
      event('cardExpired', 'O conselho decidiu sozinho: repartir o pão.'),
      event('constructionFinished', 'Os pedreiros ergueram a Fazenda ao 2º nível.'),
      event('famineStarted', 'A fome começou.'),
      event('objectiveCompleted', 'Cumpriu-se um objetivo.'),
      event('villagerDeserted', 'Um lavrador fugiu da fome.'),
      event('famineEnded', 'A fome acabou.'),
      event('constructionFinished', 'Os pedreiros ergueram a Serraria ao 2º nível.'),
    ];
    const blocks = blocksOf(calm, calm, events);
    expect(texts(blocks.prospered)).toEqual([
      'Os pedreiros ergueram a Fazenda ao 2º nível.',
      'Cumpriu-se um objetivo.',
      'A fome acabou.',
      'Os pedreiros ergueram a Serraria ao 2º nível.',
    ]);
    expect(texts(blocks.cost)).toEqual([
      'O conselho decidiu sozinho: repartir o pão.',
      'A fome começou.',
      'Desertou 1 aldeão: a fome durou demais.',
    ]);
  });
});

describe('o que foi ao chão: uma linha por depósito, com a soma e a obra que resolve', () => {
  const filled = (resource: string, building: string, text: string) =>
    event('storageFilled', text, { resource, building, level: 0, cap: 500 });
  const wasted = (data: GameEvent['data']) => event('storageWasted', 'Foi ao chão.', data);

  it('soma os fechos diários e diz o lugar com o nome que ele tem hoje', () => {
    const after = withResource(unlockedView, 'food', { stock: 500, wastedToday: 12 });
    const events = [
      event('constructionFinished', 'Os pedreiros ergueram as Habitações.'),
      filled('food', 'granary', 'A despensa de Pedra Alta encheu.'),
      wasted({ wasted_food: 60 }),
      event('cardExpired', 'O conselho decidiu sozinho.'),
      wasted({ wasted_food: 48 }),
    ];
    const blocks = blocksOf(unlockedView, after, events);
    // 60 + 48 dos fechos e os 12 que o dia de hoje ainda não fechou. A frase de "encheu" não se
    // repete: a linha do depósito diz mais. Ela fica onde o depósito encheu, antes da carta.
    expect(blocks.cost).toEqual([
      {
        text: 'Despensa sem espaço: 120 de comida foram ao chão.',
        topic: 'storage:granary',
        severity: 'warning',
        // O Celeiro pode ser erguido (Salão Nv2), mas faltam recursos: o botão leva ao feudo.
        action: { command: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' },
      },
      expect.objectContaining({ text: 'O conselho decidiu sozinho.' }),
    ]);
    // O fecho diário nunca vira linha.
    expect(texts([...blocks.cost, ...blocks.prospered])).not.toContain('Foi ao chão.');
  });

  it('com a obra do depósito ao alcance, o botão é ela ("Celeiro cheio → Construir Celeiro")', () => {
    const affordable = withUpgrade(
      withResource(unlockedView, 'food', { stock: 500, wastedToday: 0 }),
      'granary',
      { blockedReason: null },
    );
    const [item] = blocksOf(unlockedView, affordable, [wasted({ wasted_food: 120 })]).cost;
    expect(item?.action).toEqual({
      command: 'lords.build',
      arg: 'granary',
      label: 'Construir Celeiro',
    });
  });

  it('a madeira e a pedra dividem o Pátio: uma linha, um botão', () => {
    const events = [wasted({ wasted_wood: 76, wasted_stone: 20 }), wasted({ wasted_wood: 4 })];
    const blocks = blocksOf(unlockedView, unlockedView, events);
    expect(texts(blocks.cost)).toEqual([
      'Pátio sem espaço: 80 de madeira e 20 de pedra foram ao chão.',
    ]);
    expect(blocks.cost[0]?.topic).toBe('storage:warehouse');
  });

  it('uma unidade só: "foi ao chão"', () => {
    const blocks = blocksOf(unlockedView, unlockedView, [wasted({ wasted_food: 1 })]);
    expect(texts(blocks.cost)).toEqual(['Despensa sem espaço: 1 de comida foi ao chão.']);
  });

  it('o depósito que encheu sem nada ir ao chão: a frase da Crônica, com o mesmo botão', () => {
    const blocks = blocksOf(unlockedView, unlockedView, [
      filled('wood', 'warehouse', 'O Pátio de Pedra Alta encheu: não cabe mais madeira.'),
    ]);
    expect(blocks.cost).toEqual([
      {
        text: 'O Pátio de Pedra Alta encheu: não cabe mais madeira.',
        topic: 'storage:warehouse',
        severity: 'warning',
        action: { command: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' },
      },
    ]);
  });

  it('sem a visão da última visita, vale a soma dos fechos diários', () => {
    // O contador de hoje pode ser de antes da saída: sem a visão de antes, não entra.
    const after = withResource(unlockedView, 'food', { wastedToday: 30 });
    const blocks = blocksOf(null, after, [wasted({ wasted_food: 60 })]);
    expect(texts(blocks.cost)).toEqual(['Despensa sem espaço: 60 de comida foram ao chão.']);
  });
});

describe('a próxima ação de cada perda (V2D-T4.2): a de "Antes de partir", com a visão de agora', () => {
  it('a fome que não parou: uma linha sem número, com o botão do item da comida', () => {
    const food = beforeLeaving(impoverishedView).find((item) => item.id === 'food');
    // A fome começou antes da saída e nenhum evento da ausência a conta: é o primeiro item, e
    // sem ele o bloco diria que nada se perdeu.
    const blocks = blocksOf(impoverishedView, impoverishedView, [
      event('villagerDeserted', 'Um lavrador fugiu da fome.'),
    ]);
    expect(blocks.cost[0]).toEqual({
      text: 'A fome continuou durante toda a sua ausência.',
      topic: 'food',
      severity: 'warning',
      action: { command: food?.command.id, arg: food?.command.arg, label: food?.command.label },
    });
    expect(food?.command.label).toBe('Alocar na Fazenda');
    // Quem desertou na fome aponta a mesma saída.
    const deserted = blocks.cost.find((item) => item.text.startsWith('Desertou 1 aldeão'));
    expect(deserted?.action).toEqual(blocks.cost[0]?.action);
    // Com a fome começando na ausência, quem conta é o evento: a linha não se repete.
    const started = blocksOf(initialView, impoverishedView, [
      event('famineStarted', 'As despensas ficaram vazias. A fome começou.'),
    ]);
    expect(texts(started.cost).filter((text) => text.includes('fome'))).toEqual([
      'As despensas ficaram vazias. A fome começou.',
    ]);
  });

  it('o frio que não parou: uma linha sem número, com o botão da Serraria', () => {
    expect(blocksOf(coldView, coldView, []).cost).toEqual([
      {
        text: 'O frio continuou durante toda a sua ausência.',
        topic: 'firewood',
        severity: 'warning',
        action: {
          command: 'lords.allocateWorkers',
          arg: 'lumberMill',
          label: 'Alocar na Serraria',
        },
      },
    ]);
    // O frio que começou na ausência é contado pelo evento.
    const started = blocksOf(calm, coldView, [event('coldStarted', 'O frio entrou nas casas.')]);
    expect(texts(started.cost)).toEqual(['O frio entrou nas casas.']);
  });

  it('a fome que já acabou ainda aponta a Fazenda: é o que evita a próxima', () => {
    expect(leavingItems(calm).find((item) => item.id === 'food')).toBeUndefined();
    expect(costAction(calm, 'food')).toEqual({
      command: 'lords.allocateWorkers',
      arg: 'farm',
      label: 'Alocar na Fazenda',
    });
    expect(costAction(calm, 'firewood')).toEqual({
      command: 'lords.allocateWorkers',
      arg: 'lumberMill',
      label: 'Alocar na Serraria',
    });
  });

  it('a carta que expirou leva ao Conselho; com outra à espera, o botão diz isso', () => {
    const council = { command: 'lords.openPanel', arg: 'council' };
    expect(costAction(calm, 'council')).toEqual({ ...council, label: 'Ver o Conselho' });
    expect(costAction(withCards(calm, [mealCard]), 'council')).toEqual({
      ...council,
      label: 'Decidir a carta à espera',
    });
    expect(costAction(councilView, 'council')).toEqual({
      ...council,
      label: 'Decidir as cartas à espera',
    });
  });

  it('a moral leva ao painel dela; um depósito que a visão não conhece, aos depósitos', () => {
    expect(costAction(calm, 'morale')).toEqual({
      command: 'lords.openPanel',
      arg: 'fief',
      label: 'Ver a moral',
    });
    expect(costAction(calm, 'storage:cellar')).toEqual({
      command: 'lords.openPanel',
      arg: 'fief',
      label: 'Ver os depósitos',
    });
  });
});

describe('a incursão no relatório (GDD §8.2, §12.3 e critério 4 da §16.2)', () => {
  const HOWL =
    'No 10º dia da Primavera, ouviram-se uivos na mata ao redor de Pedra Alta. Sem quem vigie, ninguém sabe quantos são.';
  const SUFFERED =
    'No 16º dia da Primavera, os lobos chegaram a Pedra Alta sem que ninguém os visse vir. Nada os deteve: o ataque custou 30 de comida, 12,5 de madeira e um aldeão ferido. Uma paliçada os teria detido.';
  const REPELLED =
    'No 16º dia da Primavera, os lobos chegaram a Pedra Alta sem que ninguém os visse vir. Recuaram diante da paliçada: nada se perdeu e ninguém se feriu.';
  const HURT = 'No 16º dia da Primavera, um lenhador de Pedra Alta saiu ferido do ataque.';
  const HEALED = 'No 17º dia da Primavera, um lenhador de Pedra Alta sarou das feridas.';
  const RAID = { raidId: 'wolvesYear1', enemy: 'wolves', size: 'light', warning: 'unwarned' };

  const suffered = () =>
    event('raidSuffered', SUFFERED, {
      ...RAID,
      palisadeLevel: 0,
      injured: 1,
      raided_food: 30,
      raided_wood: 12.5,
      palisadeLevelNeeded: 1,
    });
  const repelled = () => event('raidRepelled', REPELLED, { ...RAID, palisadeLevel: 1 });
  const hurt = () =>
    event('villagerInjured', HURT, { raidId: 'wolvesYear1', injured: 1, building: 'lumberMill' });
  const healed = () => event('villagerRecovered', HEALED, { injured: 0, building: 'lumberMill' });

  it('a incursão sofrida entra em "custou": a frase com as perdas, os feridos e o que a teria detido, e a próxima ação', () => {
    const blocks = blocksOf(calm, calm, [event('wolvesHowl', HOWL), suffered(), hurt()]);
    expect(blocks.cost).toEqual([
      {
        text: SUFFERED,
        topic: 'raid',
        severity: 'warning',
        // A ação é a da defesa, pela visão de agora: os casos estão logo abaixo.
        action: costAction(calm, 'raid'),
      },
    ]);
    // Os uivos e o ferido não são desfechos: a frase do ataque já conta quem se feriu.
    expect(blocks.prospered).toEqual([]);
  });

  it('a incursão que a paliçada deteve entra em "prosperou", sem botão: o feudo se defendeu sozinho', () => {
    const blocks = blocksOf(calm, calm, [repelled()]);
    expect(blocks.prospered).toEqual([{ text: REPELLED, topic: 'raid' }]);
    expect(blocks.cost).toEqual([]);
  });

  it('os feridos que sararam entram somados em "prosperou", onde o primeiro sarou', () => {
    const blocks = blocksOf(calm, calm, [
      suffered(),
      hurt(),
      hurt(),
      event('constructionFinished', 'A Serraria ficou pronta.'),
      healed(),
      healed(),
    ]);
    expect(texts(blocks.prospered)).toEqual([
      'A Serraria ficou pronta.',
      '2 aldeões sararam das feridas: quem tinha ofício voltou a ele.',
    ]);
    expect(texts(blocksOf(calm, calm, [healed()]).prospered)).toEqual([
      '1 aldeão sarou das feridas: se tinha ofício, voltou a ele.',
    ]);
    // Quem se feriu não ganha linha própria: está na frase de cada ataque.
    expect(texts(blocks.cost)).toEqual([SUFFERED]);
  });

  describe('a próxima ação é a defesa, pela visão de agora', () => {
    it('com a obra da Paliçada liberada, o botão é ela', () => {
      expect(costAction(palisadeRaisedView, 'raid')).toEqual({
        command: 'lords.build',
        arg: 'palisade',
        label: 'Melhorar Paliçada',
      });
    });

    it('com a Paliçada travada, o painel da Ameaça, mesmo com a Torre ao alcance (ADR 0016, item 9)', () => {
      // Depois do ataque do golden a Torre pode subir de nível agora, e a Paliçada espera o
      // Salão: o botão não manda gastar na Torre a madeira que a Paliçada vai pedir.
      const tower = raidAftermathView.constructions.available.find(
        (upgrade) => upgrade.building === 'watchtower',
      );
      expect(tower?.blockedReason).toBeNull();
      expect(costAction(raidAftermathView, 'raid')).toEqual({
        command: 'lords.openPanel',
        arg: 'threat',
        label: 'Ver a defesa',
      });
    });

    it('sem nenhuma das duas ao alcance, o caminho para o painel da Ameaça, que diz o motivo', () => {
      expect(costAction(initialView, 'raid')).toEqual({
        command: 'lords.openPanel',
        arg: 'threat',
        label: 'Ver a defesa',
      });
      expect(costAction(threatIncomingView, 'raid')).toEqual({
        command: 'lords.openPanel',
        arg: 'threat',
        label: 'Ver a defesa',
      });
    });

    it('na tela, o botão acompanha o feudo: a obra que ficou ao alcance toma o lugar do caminho', () => {
      const report = buildReturnReport(initialView, initialView, [suffered()], 6 * HOUR);
      expect(currentBlocks(report, initialView).cost[0]?.action?.label).toBe('Ver a defesa');
      // O Salão subiu e os recursos chegaram: a mesma perda aponta agora a obra.
      const [cost] = currentBlocks(report, palisadeRaisedView).cost;
      expect(cost).toMatchObject({ text: SUFFERED, action: { label: 'Melhorar Paliçada' } });
    });
  });

  // Revisão da Fase C (A-D1): a contratação e o festival dizem nos eventos o que gastaram
  // (`spent_<recurso>`), e a conta os põe em "Gasto". Antes, os 130 de ouro e os 100 de comida
  // apareciam como produção negativa. A dispensa não cobra nada.
  it('a conta dos estoques: a contratação e o festival são gasto, não produção', () => {
    const before = withResource(withResource(calm, 'gold', { stock: 500 }), 'food', { stock: 500 });
    const after = withResource(withResource(calm, 'gold', { stock: 370 }), 'food', { stock: 400 });
    const events = [
      event('heroHired', 'Edda fechou trato na Taverna.', {
        price: 90,
        fullPrice: 90,
        spent_gold: 90,
      }),
      event('festivalHeld', 'A Taverna abriu os barris.', { spent_food: 100, spent_gold: 40 }),
      event('heroDismissed', 'O senhor dispensou Rolf.', { heroes: 1 }),
    ];
    const report = buildReturnReport(before, after, events, 6 * HOUR);
    const row = (id: string) => report.resources.find((entry) => entry.id === id);
    expect(row('gold')).toMatchObject({ delta: -130, spent: 130, produced: 0 });
    expect(row('food')).toMatchObject({ delta: -100, spent: 100, produced: 0 });
    expect(ReturnReportSchema.safeParse(report).error).toBeUndefined();
  });

  it('a conta dos estoques: o que os lobos levaram tem a sua parcela, e a produção não o paga', () => {
    const before = withResource(withResource(calm, 'food', { stock: 300 }), 'wood', { stock: 125 });
    // 60 de comida e 20 de madeira produzidas; os lobos levaram 30 e 12,5.
    const after = withResource(withResource(calm, 'food', { stock: 330 }), 'wood', {
      stock: 132.5,
    });
    const report = buildReturnReport(before, after, [suffered(), hurt()], 6 * HOUR);
    const row = (id: string) => report.resources.find((entry) => entry.id === id);
    expect(row('food')).toMatchObject({ delta: 30, raided: 30, produced: 60, spent: 0, wasted: 0 });
    expect(row('wood')).toMatchObject({ delta: 7.5, raided: 12.5, produced: 20 });
    // A pedra e o ouro ficaram.
    expect(row('stone')).toMatchObject({ raided: 0 });
    expect(row('gold')).toMatchObject({ raided: 0 });
    expect(ReturnReportSchema.safeParse(report).error).toBeUndefined();
  });

  describe('uma ausência longa soma o que se repete (V7E)', () => {
    const battle = (id: string, playerLost: number) =>
      event('battleFought', `Batalha ${id}: derrota.`, { battleId: id, playerLost });
    const raid = (id: string) => ({
      ...suffered(),
      data: { ...suffered().data, battleId: id },
    });

    it('três ataques viram uma linha com o total, e as batalhas deles não se repetem', () => {
      const events = ['b1', 'b2', 'b3'].flatMap((id) => [
        battle(id, id === 'b3' ? 2 : 0),
        raid(id),
      ]);
      const report = buildReturnReport(calm, calm, events, 72 * HOUR);
      expect(texts(report.blocks!.cost)).toEqual([
        '3 ataques passaram pela defesa e custaram 90 de comida, 37,5 de madeira, 3 aldeões feridos e 2 soldados.',
      ]);
      expect(report.blocks!.cost[0]).toMatchObject({
        topic: 'raid',
        severity: 'warning',
        action: costAction(calm, 'raid'),
      });
      // Cada ataque continua contado, com a data, na Crônica da ausência.
      expect(report.highlights).toHaveLength(6);
    });

    it('dois ataques continuam com a frase de cada um; a batalha sem soldado nenhum sai', () => {
      const blocks = blocksOf(calm, calm, [
        battle('b1', 0),
        raid('b1'),
        battle('b2', 3),
        raid('b2'),
      ]);
      expect(texts(blocks.cost)).toEqual([SUFFERED, 'Batalha b2: derrota.', SUFFERED]);
    });

    it('cartas vencidas, ofícios, ataques contidos e faixas da moral também se somam', () => {
      const three = (make: () => GameEvent) => [make(), make(), make()];
      const crafts = calm.workers.slice(0, 3);
      const blocks = blocksOf(calm, calm, [
        ...three(repelled),
        ...crafts.map(({ building }) => event('craftMastered', 'Dominaram.', { building })),
        ...three(() => event('cardExpired', 'O conselho decidiu.')),
        ...three(() => event('moraleBandChanged', 'Caiu.', { morale: 40, previousMorale: 60 })),
        ...three(() => event('moraleBandChanged', 'Subiu.', { morale: 60, previousMorale: 40 })),
        ...three(() => event('wallDamaged', 'A muralha cedeu.')),
      ]);
      expect(texts(blocks.prospered)).toEqual([
        '3 ataques foram contidos: nada saiu do estoque.',
        `3 ofícios dominados: ${crafts[0]!.label}, ${crafts[1]!.label} e ${crafts[2]!.label}.`,
        'A moral subiu de faixa 3 vezes.',
      ]);
      expect(texts(blocks.cost)).toEqual([
        'Sem a sua resposta no prazo, o conselho decidiu 3 cartas sozinho.',
        'A moral caiu de faixa 3 vezes.',
        'A muralha foi atingida 3 vezes.',
      ]);
    });

    it('a Queda vem antes de tudo o que custou', () => {
      const blocks = blocksOf(calm, calm, [
        suffered(),
        event('siegeFell', 'O Cerco trouxe a Queda.'),
      ]);
      expect(texts(blocks.cost)).toEqual(['O Cerco trouxe a Queda.', SUFFERED]);
    });
  });

  it('as contagens vêm dos eventos: sofridas, repelidas, feridos e quem já sarou', () => {
    const report = buildReturnReport(
      calm,
      calm,
      [suffered(), hurt(), healed(), repelled(), suffered(), hurt(), hurt()],
      30 * HOUR,
    );
    expect(report.counts).toMatchObject({
      raidsSuffered: 2,
      raidsRepelled: 1,
      villagersInjured: 3,
      villagersRecovered: 1,
    });
    // Tudo continua na Crônica da ausência, linha a linha.
    expect(report.highlights).toHaveLength(7);
  });

  it('com a Torre, o alarme dos vigias não é desfecho: fica na Crônica da ausência', () => {
    const alarm = event(
      'raidAnnounced',
      'No 15º dia da Primavera, os vigias de Pedra Alta deram o alarme: lobos a caminho.',
      { raidId: 'wolvesYear1', enemy: 'wolves', warning: 'warned' },
    );
    const report = buildReturnReport(
      threatWatchedView,
      raidAftermathView,
      [alarm, suffered()],
      HOUR,
    );
    expect(texts(report.blocks?.cost ?? []).filter((text) => text === SUFFERED)).toHaveLength(1);
    expect(texts(report.blocks?.cost ?? [])).not.toContain(alarm.text);
    expect(texts(report.blocks?.prospered ?? [])).not.toContain(alarm.text);
    expect(report.highlights).toContain(alarm.text);
  });
});

describe('"Você ainda pode decidir": só a visão de agora', () => {
  it('as cartas, da que vence primeiro à última, com o prazo e a escolha que voltou', () => {
    const items = pendingItems(councilView);
    expect(items.slice(0, 2)).toEqual([
      {
        // A continuação lembra a escolha que a trouxe, na frase do servidor.
        text: `Conselho: “A vez de repartir” · expira em 22 h. ${shareCard.followsFrom?.text}`,
        topic: `card:${shareCard.instanceId}`,
        action: { command: 'lords.openPanel', arg: 'council', label: 'Decidir' },
      },
      {
        text: 'Conselho: “A refeição dos pedreiros” · expira em 23 h.',
        topic: `card:${mealCard.instanceId}`,
        action: { command: 'lords.openPanel', arg: 'council', label: 'Decidir' },
      },
    ]);
    expect(shareCard.followsFrom?.text).toContain('A história continua');
    // Com o prazo folgado não há urgência a dizer: o item não leva grau nenhum.
    expect(items[0]).not.toHaveProperty('severity');
  });

  it('o prazo desce com o relógio da página, e perto do fim ganha o sinal de aviso', () => {
    const [share] = pendingItems(councilView, 16 * 3600);
    expect(share?.text).toContain('expira em 6 h');
    expect(share?.severity).toBe('warning');
  });

  it('depois das cartas, as obras que não começam sozinhas e os aldeões livres', () => {
    const view = withCards(initialView, [mealCard]);
    const leaving = leavingItems(view);
    expect(leaving.map((item) => item.id)).toEqual(['queue', 'idle']);
    expect(pendingItems(view).map((item) => [item.topic, item.text, item.action?.label])).toEqual([
      [
        `card:${mealCard.instanceId}`,
        'Conselho: “A refeição dos pedreiros” · expira em 23 h.',
        'Decidir',
      ],
      ['queue', 'Os pedreiros estão livres e nenhuma obra começa sozinha.', 'Planejar obras'],
      ['idle', '5 aldeões livres, sem ofício.', 'Alocar trabalhadores'],
    ]);
    // O que é previsão (a comida que acaba, o depósito que enche) fica em "Antes de partir".
    expect(pendingItems(proudView).map((item) => item.topic)).not.toContain('storage:granary');
  });

  it('a encruzilhada de uma expedição vem no topo, antes das cartas, com o prazo, o que a Postura fará e "Escolher caminho" (V3D-T4)', () => {
    // A visão do motor com uma equipe parada na Floresta Antiga: a decisão vem em
    // `pendingDecisions` com `kind: 'crossroads'`, e o app antigo a recusaria.
    const [crossroads] = expeditionCrossroadsView.pendingDecisions;
    expect(crossroads).toMatchObject({ kind: 'crossroads', id: 'expedition-2' });
    expect(ViewStateSchema.safeParse(expeditionCrossroadsView).success).toBe(true);
    const items = pendingItems(expeditionCrossroadsView);
    expect(items[0]).toEqual({
      // A frase do que a Postura fará é a do servidor.
      text: 'Guilda: “Floresta Antiga: A trilha se divide” · expira em 11 h. Sem resposta, a Postura Equilibrada escolhe: Seguir o riacho.',
      topic: 'crossroads:expedition-2',
      // Onze horas: mais do que uma ausência comum, e por isso sem o sinal de aviso.
      action: {
        command: 'lords.chooseExpeditionPath',
        arg: 'expedition-2',
        label: 'Escolher caminho',
      },
    });
    // Dez horas depois da leitura faltam menos de duas: aí a linha ganha o sinal de aviso.
    expect(pendingItems(expeditionCrossroadsView, 10 * 3600)[0]).toMatchObject({
      topic: 'crossroads:expedition-2',
      severity: 'warning',
    });
    // Com uma carta na mesa, a encruzilhada continua no topo; ela não vira carta.
    const both: ViewState = {
      ...withCards(expeditionCrossroadsView, [mealCard]),
      pendingDecisions: [
        ...withCards(expeditionCrossroadsView, [mealCard]).pendingDecisions,
        ...expeditionCrossroadsView.pendingDecisions,
      ],
    };
    expect(
      pendingItems(both)
        .map((item) => item.topic)
        .slice(0, 2),
    ).toEqual(['crossroads:expedition-2', `card:${mealCard.instanceId}`]);
    expect(cardDecisions(both).map((decision) => decision.kind)).toEqual(['card']);
    expect(crossroadsDecisions(both).map((decision) => decision.id)).toEqual(['expedition-2']);
    // O que fala de carta só conta carta: a aba Conselho não anuncia a encruzilhada.
    expect(cardDecisions(expeditionCrossroadsView)).toEqual([]);
  });

  it('o relatório guarda o bloco do instante em que foi montado', () => {
    const view = withCards(initialView, [mealCard]);
    expect(blocksOf(initialView, view, []).pending).toEqual(pendingItems(view));
  });
});

describe('os blocos na tela: o que é da ausência fica, o que é de agora acompanha o feudo', () => {
  const absence = [
    event('constructionFinished', 'Os pedreiros ergueram as Habitações.'),
    event('storageWasted', 'Foi ao chão.', { wasted_food: 120 }),
    event('cardExpired', 'O conselho decidiu sozinho.'),
  ];
  const full = withUpgrade(withResource(unlockedView, 'food', { stock: 500 }), 'granary', {
    blockedReason: null,
  });
  const returned = withCards(full, [mealCard]);
  const report = buildReturnReport(unlockedView, returned, absence, 6 * HOUR);

  it('com a visão de quando voltou, são os blocos do relatório', () => {
    expect(currentBlocks(report, returned)).toEqual(report.blocks);
    expect(report.blocks?.cost.map((item) => item.action?.label)).toEqual([
      'Construir Celeiro',
      'Decidir a carta à espera',
    ]);
  });

  it('a carta respondida sai de "Você ainda pode decidir", e as ações acompanham', () => {
    // O jogador respondeu a carta e mandou erguer o Celeiro: a obra já não é oferecida.
    const acted = withUpgrade(withCards(returned, []), 'granary', {
      blockedReason: 'Os pedreiros estão ocupados.',
    });
    const blocks = currentBlocks(report, acted);
    expect(blocks.prospered).toEqual(report.blocks?.prospered);
    expect(texts(blocks.cost)).toEqual(texts(report.blocks?.cost ?? []));
    expect(blocks.cost.map((item) => item.action?.label)).toEqual([
      'Ver os depósitos',
      'Ver o Conselho',
    ]);
    expect(blocks.pending.map((item) => item.topic)).not.toContain(`card:${mealCard.instanceId}`);
  });

  it('um relatório sem blocos (de quem não os preenche) fica só com o que a visão diz', () => {
    const bare = { ...report };
    delete bare.blocks;
    expect(currentBlocks(bare, returned)).toEqual({
      prospered: [],
      cost: [],
      pending: pendingItems(returned),
    });
  });

  it('"Antes de partir" não repete o que "Você ainda pode decidir" já traz, com a mesma frase', () => {
    const view = withCards(withResource(initialView, 'food', { stock: 500 }), [mealCard]);
    const built = buildReturnReport(initialView, view, absence, 6 * HOUR);
    const covered = coveredTopics(currentBlocks(built, view));
    expect(covered).toEqual([`card:${mealCard.instanceId}`, 'queue', 'idle']);
    expect(leavingItems(view).map((item) => item.id)).toEqual(['queue', 'idle']);
    expect(beforeLeaving(view, covered)).toEqual([]);
    // O que custou não tira nada de lá: o relatório conta a perda da ausência, e "Antes de
    // partir", o que está acontecendo agora (o depósito que segue cheio).
    const wasting = withResource(view, 'food', { full: true, wastingPerHour: 55, perHour: 0 });
    const still = coveredTopics(currentBlocks(built, wasting));
    expect(still).not.toContain('storage:granary');
    expect(beforeLeaving(wasting, still).map((item) => item.id)).toEqual(['storage:granary']);
  });

  it('nada do golden do feudo comum quebra a montagem', () => {
    for (const view of [
      goldenView,
      initialView,
      coldView,
      impoverishedView,
      proudView,
      councilView,
      threatIncomingView,
      raidAftermathView,
      palisadeRaisedView,
    ]) {
      const built = buildReturnReport(view, view, absence, HOUR);
      expect(ReturnReportSchema.safeParse(built).error).toBeUndefined();
    }
  });
});

describe('as expedições no Relatório de Retorno (roadmap da v0.3, V3D-T4): não duplica e não mente', () => {
  const id = { expeditionId: 'expedition-1', modelId: 'oldForest' };

  it('o saque de uma expedição é "recebido", nunca produção: a conta do estoque fecha com os totais do evento', () => {
    const before = withResource(withResource(heroInjuredView, 'gold', { stock: 100 }), 'wood', {
      stock: 50,
    });
    const after = withResource(withResource(heroInjuredView, 'gold', { stock: 112 }), 'wood', {
      stock: 50,
    });
    const report = buildReturnReport(
      before,
      after,
      [
        event('expeditionReturned', 'A expedição voltou com 47 de madeira e 12 de ouro.', {
          ...id,
          // O que entrou no estoque e o que não coube no depósito, como o motor os manda.
          gained_gold: 12,
          gained_wood: 0,
          lost_wood: 47,
          loot_gold: 12,
          loot_wood: 47,
        }),
      ],
      6 * HOUR,
    );
    const gold = report.resources.find((row) => row.id === 'gold');
    const wood = report.resources.find((row) => row.id === 'wood');
    // O ouro subiu 12, e os 12 vieram da expedição: a produção da ausência foi zero.
    expect(gold).toMatchObject({ delta: 12, received: 12, produced: 0 });
    // A madeira que não coube foi cortada do ganho, e não aparece como produção perdida.
    expect(wood).toMatchObject({ delta: 0, received: 0, cut: 47, produced: 0 });
  });

  it('o item vendido por falta de lugar vai para "prosperou" com a frase dele, e o ouro entra como recebido (revisão, A6)', () => {
    const found = event('itemFound', 'A expedição pôs na bagagem um achado: a lança.', id);
    const sold = event('itemSold', 'O arsenal não tinha onde guardar: a lança foi a um mascate.', {
      itemId: 'item-9',
      gained_gold: 15,
    });
    const blocks = blocksOf(heroInjuredView, heroInjuredView, [found, sold]);
    // O achado e a venda: quem lê sabe que o item virou ouro, e não que está no arsenal.
    expect(texts(blocks.prospered)).toEqual([found.text, sold.text]);
    expect(texts(blocks.cost)).toEqual([]);
    const before = withResource(heroInjuredView, 'gold', { stock: 10 });
    const after = withResource(heroInjuredView, 'gold', { stock: 25 });
    const report = buildReturnReport(before, after, [found, sold], 6 * HOUR);
    expect(report.resources.find((row) => row.id === 'gold')).toMatchObject({
      delta: 15,
      received: 15,
      produced: 0,
    });
  });

  it('o lugar que voltou a ser ocupado na virada do ano vai para "custou", com a defesa como próxima ação (revisão, A6)', () => {
    const restored = event(
      'threatTileRestored',
      'Com o ano novo, o Covil está ocupado outra vez.',
      {
        tileId: 'wolfDen',
      },
    );
    const blocks = blocksOf(heroInjuredView, heroInjuredView, [restored]);
    expect(texts(blocks.prospered)).toEqual([]);
    expect(blocks.cost).toEqual([
      {
        text: restored.text,
        topic: 'threat',
        severity: 'warning',
        action: costAction(heroInjuredView, 'threat'),
      },
    ]);
    // A ação é a da Ameaça: a defesa do feudo (a obra da Paliçada, ou o painel dela).
    expect(costAction(heroInjuredView, 'threat').command).toMatch(/^lords\.(build|openPanel)$/);
    expect(costAction(heroInjuredView, 'threat')).toEqual(costAction(heroInjuredView, 'raid'));
  });

  it('a volta e o que ela trouxe vão para "prosperou"; quem se feriu, foi capturado ou morreu, para "custou", com a próxima ação', () => {
    const blocks = blocksOf(heroCapturedView, heroCapturedView, [
      event('expeditionSent', 'Edda e Rolf partiram.', id),
      event('expeditionAtCrossroads', 'A equipe chegou a uma encruzilhada.', id),
      event('expeditionPostureDecided', 'A Postura decidiu.', id),
      event('expeditionNodeFailed', 'O javali fez Edda recuar.', id),
      event('heroInjured', 'Rolf voltou com ferimentos.', { ...id, heroId: 'hero-2' }),
      event('heroCaptured', 'Edda caiu em cativeiro.', { ...id, heroId: 'hero-1' }),
      event('itemFound', 'A expedição achou um item: Lança de caça.', id),
      event('heroLeveledUp', 'Rolf chegou ao nível 2.', { heroId: 'hero-2', level: 2 }),
      event('expeditionReturned', 'A expedição voltou com 22 de ouro.', { ...id, gained_gold: 22 }),
    ]);
    // Uma expedição, um item: o item achado e a volta são uma linha, com quem decidiu o caminho.
    expect(texts(blocks.prospered)).toEqual([
      'A expedição achou um item: Lança de caça. A expedição voltou com 22 de ouro. Decidido pela Postura.',
      'Rolf chegou ao nível 2.',
    ]);
    // A partida, a encruzilhada, quem decidiu e o nó que deu errado ficam na Crônica e no
    // relatório da expedição: aqui seriam a mesma história duas vezes. (O feudo deste retrato
    // está com o soldo em atraso desde antes: essa linha é de outro assunto.)
    const cost = blocks.cost.filter((item) => item.topic !== 'wage');
    expect(cost.map((item) => [item.text, item.action?.label])).toEqual([
      ['Rolf voltou com ferimentos.', 'Ver a Guilda'],
      // Há alguém em cativeiro e a Guilda oferece o Resgate: é o botão.
      ['Edda caiu em cativeiro.', 'Enviar o Resgate de Edda'],
    ]);
    expect(cost[1]?.action).toEqual({
      command: 'lords.sendExpedition',
      arg: 'rescue',
      label: 'Enviar o Resgate de Edda',
    });
    // Cada frase aparece uma vez só nos blocos.
    const all = [...texts(blocks.prospered), ...texts(cost)];
    expect(new Set(all).size).toBe(all.length);
  });

  it('sem Resgate à vista, a captura leva à Guilda; a morte, à Taverna; a equipe perdida, à Guilda', () => {
    expect(costAction(heroInjuredView, 'hero:captured')).toEqual({
      command: 'lords.openPanel',
      arg: 'guild',
      label: 'Ver a Guilda',
    });
    expect(costAction(heroInjuredView, 'hero:died')).toEqual({
      command: 'lords.openPanel',
      arg: 'tavern',
      label: 'Ver a Taverna',
    });
    const blocks = blocksOf(heroInjuredView, heroInjuredView, [
      event('heroDied', 'Edda não voltou das Ruínas.', { ...id, heroId: 'hero-1' }),
      event('expeditionLost', 'Ninguém voltou das Ruínas.', id),
    ]);
    expect(blocks.cost.map((item) => [item.text, item.action?.label])).toEqual([
      ['Edda não voltou das Ruínas.', 'Ver a Taverna'],
      ['Ninguém voltou das Ruínas.', 'Ver a Guilda'],
    ]);
    expect(blocks.prospered).toEqual([]);
  });

  it('o que a expedição deixou de bom: o resgatado, o que sarou, o destino novo e o Covil limpo', () => {
    const blocks = blocksOf(denClearedView, denClearedView, [
      event('heroRescued', 'Edda foi resgatada.', id),
      event('heroRecovered', 'Rolf está recuperado.', { heroId: 'hero-2' }),
      event('destinationRevealed', 'A patrulha achou o caminho das Ruínas.', id),
      event('threatTileCleared', 'O Covil de Lobos foi limpo.', id),
    ]);
    expect(texts(blocks.prospered)).toEqual([
      'Edda foi resgatada. A patrulha achou o caminho das Ruínas. O Covil de Lobos foi limpo.',
      'Rolf está recuperado.',
    ]);
    expect(blocks.cost).toEqual([]);
  });

  it('"Você ainda pode decidir" traz o herói sem jornada, com o botão do envio, e "Antes de partir" não o repete', () => {
    const blocks = blocksOf(heroInjuredView, heroInjuredView, []);
    expect(blocks.pending.map((item) => [item.topic, item.action?.command])).toContainEqual([
      'expedition',
      'lords.sendExpedition',
    ]);
    expect(coveredTopics(blocks)).toContain('expedition');
    expect(
      beforeLeaving(heroInjuredView, coveredTopics(blocks)).map((item) => item.id),
    ).not.toContain('expedition');
    // E a encruzilhada, que o relatório já trouxe no topo, também não se repete.
    const waiting = blocksOf(expeditionCrossroadsView, expeditionCrossroadsView, []);
    expect(waiting.pending[0]?.topic).toBe('crossroads:expedition-2');
    expect(
      beforeLeaving(expeditionCrossroadsView, coveredTopics(waiting)).map((item) => item.id),
    ).not.toContain('crossroads');
  });
});

describe('o Relatório de Retorno com a Guilda e o Mercado (roadmap da v0.3, V3F-T3.2 e T3.3)', () => {
  const trip = (n: number) => ({ expeditionId: `expedition-${n}`, modelId: 'oldForest' });
  const guildView = heroInjuredView;

  describe('uma expedição, um item', () => {
    it('a volta, o item achado e o destino revelado da mesma equipe são uma linha só; outra equipe é outra linha', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('expeditionReturned', 'A equipe voltou com 22 de ouro.', trip(1)),
        event('itemFound', 'A equipe achou uma lança.', trip(1)),
        event('destinationRevealed', 'O caminho das Ruínas apareceu.', trip(1)),
        event('expeditionReturned', 'A segunda equipe voltou.', trip(2)),
      ]);
      expect(texts(blocks.prospered)).toEqual([
        'A equipe voltou com 22 de ouro. A equipe achou uma lança. O caminho das Ruínas apareceu.',
        'A segunda equipe voltou.',
      ]);
      expect(blocks.cost.filter((item) => item.topic === 'expedition')).toEqual([]);
    });

    it('os eventos sem expedição (herói que subiu de nível) continuam como itens deles', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('heroLeveledUp', 'Rolf chegou ao nível 2.', { heroId: 'hero-2', level: 2 }),
        event('expeditionReturned', 'A equipe voltou.', trip(1)),
      ]);
      expect(texts(blocks.prospered)).toEqual(['Rolf chegou ao nível 2.', 'A equipe voltou.']);
    });
  });

  describe('decidido pela Postura', () => {
    it('a marca vai no bloco do desfecho: "prosperou" se voltou, "custou" se não voltou', () => {
      const back = blocksOf(guildView, guildView, [
        event('expeditionPostureDecided', 'A Postura escolheu.', trip(1)),
        event('expeditionReturned', 'A equipe voltou.', trip(1)),
      ]);
      expect(texts(back.prospered)).toEqual([`A equipe voltou. ${POSTURE_MARK}`]);
      const lost = blocksOf(guildView, guildView, [
        event('expeditionPostureDecided', 'A Postura escolheu.', trip(1)),
        event('expeditionLost', 'Ninguém voltou.', trip(1)),
      ]);
      expect(lost.prospered).toEqual([]);
      expect(lost.cost.map((item) => item.text)).toEqual([`Ninguém voltou. ${POSTURE_MARK}`]);
    });

    it('estado de risco: a equipe que achou um item e depois não voltou não conta o item como ganho, e a marca sai uma vez', () => {
      // O saque, itens inclusive, se perde com a equipe (`endLost`, no motor): o item achado no
      // primeiro nó nunca chegou ao arsenal. O destino revelado fica.
      const blocks = blocksOf(guildView, guildView, [
        event('expeditionPostureDecided', 'A Postura escolheu.', trip(1)),
        event('itemFound', 'A equipe achou um item (Lança de caça).', trip(1)),
        event('destinationRevealed', 'O caminho das Ruínas apareceu.', trip(1)),
        event('expeditionLost', 'Ninguém voltou.', trip(1)),
      ]);
      expect(texts(blocks.prospered)).toEqual(['O caminho das Ruínas apareceu.']);
      expect(blocks.cost.map((item) => item.text)).toEqual([`Ninguém voltou. ${POSTURE_MARK}`]);
      const onlyItem = blocksOf(guildView, guildView, [
        event('itemFound', 'A equipe achou um item (Lança de caça).', trip(1)),
        event('expeditionLost', 'Ninguém voltou.', trip(1)),
      ]);
      expect(onlyItem.prospered).toEqual([]);
    });

    it('estado de risco: o caminho escolhido pelo jogador, ou pela Postura em outra equipe, não leva a marca', () => {
      const chosen = blocksOf(guildView, guildView, [
        event('expeditionPathChosen', 'Você escolheu.', { ...trip(1), decidedBy: 'player' }),
        event('expeditionReturned', 'A equipe voltou.', trip(1)),
      ]);
      expect(texts(chosen.prospered)).toEqual(['A equipe voltou.']);
      const other = blocksOf(guildView, guildView, [
        event('expeditionPostureDecided', 'A Postura escolheu.', trip(2)),
        event('expeditionReturned', 'A equipe voltou.', trip(1)),
        event('expeditionLost', 'A outra não voltou.', trip(3)),
      ]);
      expect(texts(other.prospered)).toEqual(['A equipe voltou.']);
      expect(other.cost.map((item) => item.text)).toEqual(['A outra não voltou.']);
    });

    it('a equipe decidida pela Postura que ainda não terminou não gera item: a Crônica a conta', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('expeditionPostureDecided', 'A Postura escolheu.', trip(1)),
      ]);
      expect(blocks.prospered).toEqual([]);
      expect(blocks.cost.filter((item) => item.topic === 'expedition')).toEqual([]);
    });
  });

  describe('venda feita no Mercado', () => {
    const sale = (gold: number, direction = 'sell') =>
      event('marketTraded', 'Negociou.', { direction, resource: 'wood', gained_gold: gold });

    it('as vendas são somadas em uma linha, com o ouro que renderam', () => {
      const blocks = blocksOf(guildView, guildView, [sale(100), sale(40.5)]);
      expect(texts(blocks.prospered)).toEqual([
        'Vendas no Mercado: 2 ordens, 140,5 de ouro recebidos.',
      ]);
      expect(texts(blocksOf(guildView, guildView, [sale(7)]).prospered)).toEqual([
        'Vendas no Mercado: 1 ordem, 7 de ouro recebidos.',
      ]);
    });

    it('estado de risco: compra não é venda, e sem ordem não há linha', () => {
      expect(blocksOf(guildView, guildView, [sale(100, 'buy')]).prospered).toEqual([]);
      expect(blocksOf(guildView, guildView, []).prospered).toEqual([]);
    });
  });

  describe('chegada da caravana, Mestre e nível novo', () => {
    it('a caravana que chegou, o Mestre que chegou e a obra que subiu de nível vão para "prosperou"; a emboscada, para "custou"', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('caravanArrived', 'A caravana chegou.', {}),
        event('masterArrived', 'Mestre Odo chegou.', {}),
        event('constructionFinished', 'O Celeiro subiu ao nível 2.', {
          building: 'granary',
          level: 2,
        }),
        event('caravanAmbushed', 'A caravana foi emboscada.', { ambushed_wood: 100 }),
      ]);
      expect(texts(blocks.prospered)).toEqual([
        'A caravana chegou.',
        'Mestre Odo chegou.',
        'O Celeiro subiu ao nível 2.',
      ]);
      expect(blocks.cost.map((item) => [item.text, item.action?.label])).toEqual([
        ['A caravana foi emboscada.', 'Ver as caravanas'],
      ]);
    });
  });

  describe('cada item de "custou" tem a próxima ação', () => {
    it('todo desfecho ruim da Guilda e da estrada sai com texto, topic e ação', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('heroInjured', 'Rolf se feriu.', trip(1)),
        event('heroCaptured', 'Edda foi capturada.', trip(1)),
        event('heroDied', 'Odo morreu.', trip(1)),
        event('heroLeft', 'Mira partiu.', {}),
        event('wageArrearsStarted', 'O soldo atrasou.', {}),
        event('expeditionLost', 'Ninguém voltou.', trip(2)),
        event('caravanAmbushed', 'A carga se foi.', { ambushed_wood: 10 }),
      ]);
      expect(blocks.cost).toHaveLength(7);
      for (const item of blocks.cost) {
        expect(item.topic).toBeDefined();
        expect(item.action?.command).toMatch(/^lords\./);
        expect(item.action?.label).not.toBe('');
      }
    });

    it('o soldo em atraso com excedente no Mercado: "Vender excedente"; sem Mercado, a Mina', () => {
      const arrears = guildArrearsView;
      const withSale = { ...arrears, market: marketDayView.market };
      expect(costAction(withSale, 'wage')).toEqual({
        command: 'lords.openPanel',
        arg: 'market',
        label: 'Vender excedente',
      });
      expect(costAction(arrears, 'wage').command).toBe('lords.allocateWorkers');
    });

    it('a captura sem Resgate possível leva à Guilda, e não a um botão que será recusado', () => {
      expect(costAction(guildView, 'hero:captured').label).toBe('Ver a Guilda');
    });
  });

  describe('o que ainda pode decidir', () => {
    const filling = (view: ViewState, seconds: number): ViewState => ({
      ...withResource(view, 'wood', { fullInSeconds: seconds, full: false, wastingPerHour: 0 }),
      market: marketDayView.market,
    });
    const sellRow = (blocks: ReturnType<typeof blocksOf>) =>
      blocks.pending.find((item) => item.topic?.startsWith('storage:'));

    it('o volume de hoje sem uso com o depósito perto do limite aparece, com o botão de vender, e "Antes de partir" não o repete', () => {
      const view = filling(calm, 3 * 3600);
      const blocks = blocksOf(view, view, []);
      const item = sellRow(blocks);
      expect(item?.action?.label).toMatch(/^Vender: cabem \d/);
      expect(item?.text).toContain('No Mercado cabem hoje');
      expect(beforeLeaving(view, coveredTopics(blocks)).map((entry) => entry.id)).not.toContain(
        item?.topic,
      );
    });

    it('estado de risco: sem Mercado, sem volume do dia ou com o depósito folgado, não há item de venda', () => {
      const noMarket = withResource(calm, 'wood', { fullInSeconds: 3 * 3600, full: false });
      expect(sellRow(blocksOf(noMarket, noMarket, []))).toBeUndefined();
      const spent: ViewState = {
        ...filling(calm, 3 * 3600),
        market: {
          ...marketDayView.market,
          prices: marketDayView.market.prices.map((row) => ({ ...row, surplusSellable: 0 })),
        },
      };
      expect(sellRow(blocksOf(spent, spent, []))).toBeUndefined();
      const roomy = filling(calm, 20 * 3600);
      expect(sellRow(blocksOf(roomy, roomy, []))).toBeUndefined();
    });

    it('a encruzilhada pendente continua no topo, e o herói livre traz o destino', () => {
      const waiting = blocksOf(expeditionCrossroadsView, expeditionCrossroadsView, []);
      expect(waiting.pending[0]?.topic).toBe('crossroads:expedition-2');
      const idle = blocksOf(guildView, guildView, []).pending.find(
        (item) => item.topic === 'expedition',
      );
      expect(idle?.action).toMatchObject({ command: 'lords.sendExpedition', arg: 'patrol' });
    });
  });

  describe('a batalha (V4D-T4)', () => {
    it('battleFought entra em "O que exigiu um preço", com a ação de ajustar a formação', () => {
      const text = 'O exército travou batalha: derrota. Pesou mais a Frente que cedeu.';
      const blocks = blocksOf(guildView, guildView, [event('battleFought', text)]);
      expect(texts(blocks.cost)).toEqual([text]);
      expect(blocks.prospered).toEqual([]);
      expect(blocks.cost[0]?.action).toMatchObject({
        command: 'lords.openPanel',
        arg: 'army',
        label: 'Ajustar formação',
      });
    });
  });

  describe('sabotagem e campanha (V4F-T3, revisão 4)', () => {
    it('o enfraquecimento das ondas é ganho e o alerta da Horda é preço, com ações para a Guilda', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('hordeSabotaged', 'A segunda onda foi enfraquecida.', {
          expeditionId: 'expedition-1',
        }),
        event('hordeAlerted', 'A primeira onda virá reforçada.', { expeditionId: 'expedition-1' }),
      ]);
      expect(blocks.prospered).toEqual([
        expect.objectContaining({
          text: 'A segunda onda foi enfraquecida.',
          action: { command: 'lords.openPanel', arg: 'guild', label: 'Ver a Guilda' },
        }),
      ]);
      expect(blocks.cost).toEqual([
        expect.objectContaining({
          text: 'A primeira onda virá reforçada.',
          action: { command: 'lords.openPanel', arg: 'guild', label: 'Ver a Guilda' },
        }),
      ]);
    });

    it('o ataque aparece uma vez por batalha e o retorno posterior tem linha própria e ação para o Exército', () => {
      const events = [
        event('battleFought', 'A batalha terminou com baixas.', { battleId: 'battle-1' }),
        event('campAssaulted', 'O exército enfrentou a paliçada.', { battleId: 'battle-1' }),
        event('armyReturned', 'Os estandartes voltaram ao feudo.', {
          battleId: 'battle-1',
          lost: 2,
        }),
      ];
      const blocks = blocksOf(guildView, guildView, events);
      expect(texts(blocks.cost)).toEqual(['A batalha terminou com baixas.']);
      expect(blocks.prospered).toEqual([
        expect.objectContaining({
          text: 'Os estandartes voltaram ao feudo.',
          action: { command: 'lords.openPanel', arg: 'army', label: 'Ver o Exército' },
        }),
      ]);
    });

    it('sem battleFought no lote, campAssaulted ainda conta o ataque; outra batalha não o apaga', () => {
      const earlier = event('battleFought', 'Outra batalha.', { battleId: 'battle-1' });
      const assault = event('campAssaulted', 'O exército enfrentou a paliçada.', {
        battleId: 'battle-2',
      });
      expect(texts(blocksOf(guildView, guildView, [assault]).cost)).toEqual([assault.text]);
      const blocks = blocksOf(guildView, guildView, [earlier, assault]);
      expect(texts(blocks.cost)).toEqual(['Outra batalha.', assault.text]);
      expect(blocks.cost[1]?.action).toMatchObject({ command: 'lords.openPanel', arg: 'army' });
    });
  });

  describe('a muralha e os presságios (V4E-T4)', () => {
    it('wallDamaged é preço, com o botão do reparo quando há vida a refazer', () => {
      const text = 'A batalha deixou marcas na muralha: a ala esquerda (0 de 60).';
      // A visão de depois tem a muralha por refazer (o custo do reparo é não nulo).
      const blocks = blocksOf(palisadeRaisedView, palisadeRaisedView, [event('wallDamaged', text)]);
      expect(texts(blocks.cost)).toEqual([text]);
      expect(blocks.cost[0]?.action).toMatchObject({
        command: 'lords.repairWall',
        label: 'Reparar…',
      });
    });

    it('wallDamaged sem nada a refazer na visão leva ao painel da muralha', () => {
      const blocks = blocksOf(guildView, guildView, [event('wallDamaged', 'Marcas na muralha.')]);
      expect(blocks.cost[0]?.action).toMatchObject({
        command: 'lords.openPanel',
        arg: 'threat',
        label: 'Ver a muralha',
      });
    });

    it('wallRepaired é o feudo se recompondo', () => {
      const blocks = blocksOf(guildView, guildView, [event('wallRepaired', 'Muralha inteira.')]);
      expect(texts(blocks.prospered)).toEqual(['Muralha inteira.']);
      expect(blocks.cost).toEqual([]);
    });

    it('omenSeen entra em "O que exigiu um preço", com o caminho para o Exército', () => {
      const text = 'Os vigias leram um presságio: a terra treme ao anoitecer.';
      const blocks = blocksOf(guildView, guildView, [event('omenSeen', text, { wave: 2 })]);
      expect(texts(blocks.cost)).toEqual([text]);
      expect(blocks.cost[0]?.action).toMatchObject({
        command: 'lords.openPanel',
        arg: 'army',
        label: 'Ver os presságios',
      });
    });

    it('commanderInjured, commanderDied, campAppeared e fortressAppeared entram em "O que exigiu um preço"', () => {
      const blocks = blocksOf(guildView, guildView, [
        event('commanderInjured', 'Rolf se feriu na ala esquerda.', { heroId: 'hero-2' }),
        event('commanderDied', 'Edda caiu na ala direita.', { heroId: 'hero-1' }),
        event('campAppeared', 'Os vigias avistaram o Acampamento Batedor.'),
        event('fortressAppeared', 'Os vigias avistaram a Fortaleza de Ferro.'),
      ]);
      expect(blocks.cost.map((item) => [item.text, item.topic, item.action?.label])).toEqual([
        ['Rolf se feriu na ala esquerda.', 'hero:injured', 'Ver a Guilda'],
        ['Edda caiu na ala direita.', 'hero:died', 'Ver a Taverna'],
        [
          'Os vigias avistaram o Acampamento Batedor.',
          'threat',
          costAction(guildView, 'threat').label,
        ],
        [
          'Os vigias avistaram a Fortaleza de Ferro.',
          'threat',
          costAction(guildView, 'threat').label,
        ],
      ]);
      expect(blocks.prospered).toEqual([]);
    });
  });

  describe('os postos avançados no Relatório de Retorno (V5F-T3)', () => {
    const outpostEvent = (
      type: 'outpostClaimed' | 'outpostDamaged' | 'outpostRepaired',
      text: string,
      data: GameEvent['data'] = {},
    ) => event(type, text, data);

    const viewWithDamagedOutpost: ViewState = {
      ...guildView,
      map: {
        radius: guildView.map.radius,
        hexes: guildView.map.hexes.map((hex) =>
          hex.q === -3 && hex.r === 0
            ? {
                q: -3,
                r: 0,
                fog: 'claimed' as const,
                terrain: 'ironVein' as const,
                terrainLabel: 'Veio de Ferro',
                site: 'abandonedMine' as const,
                label: 'Mina Abandonada',
                detail: 'Veios de ferro afloram na rocha.',
                outpost: { id: 'outpost-1', status: 'damaged' as const, readyInSeconds: null },
                actions: [{ type: 'repairOutpost' as const, outpostId: 'outpost-1' }],
              }
            : hex,
        ),
      },
    };

    it('outpostClaimed e outpostRepaired entram em "O feudo prosperou"; outpostDamaged entra em "O que exigiu um preço"', () => {
      const claimed = outpostEvent(
        'outpostClaimed',
        'Ergueu-se o posto avançado na Mina Abandonada: +3 de ferro/h.',
        { outpostId: 'outpost-1', hex: '-3,0' },
      );
      const damaged = outpostEvent(
        'outpostDamaged',
        'A incursão danificou o posto avançado na Mina Abandonada.',
        { outpostId: 'outpost-1', hex: '-3,0' },
      );
      const repaired = outpostEvent(
        'outpostRepaired',
        'Os carpinteiros repararam o posto avançado na Mina Abandonada.',
        { outpostId: 'outpost-1', hex: '-3,0' },
      );

      const blocks = blocksOf(guildView, viewWithDamagedOutpost, [claimed, damaged, repaired]);
      expect(blocks.prospered).toEqual([
        { text: claimed.text, topic: 'outpost' },
        { text: repaired.text, topic: 'outpost' },
      ]);
      expect(blocks.cost).toEqual([
        {
          text: damaged.text,
          topic: 'outpost',
          severity: 'warning',
          action: {
            command: 'lords.repairOutpost',
            arg: 'outpost-1',
            label: 'Reparar posto',
          },
        },
      ]);

      // Quando não há reparo liberado na visão, a ação leva à aba Mapa.
      expect(costAction(guildView, 'outpost')).toEqual({
        command: 'lords.openPanel',
        arg: 'map',
        label: 'Ver o mapa',
      });
    });
  });
});

describe('os portões fechados (V8B-T8)', () => {
  const gates = (report: string[]): NonNullable<ViewState['gates']> => ({
    closed: true,
    closedSince: null,
    turnedAway: 2,
    text: 'Fecharam.',
    returnText: 'Estão fechados.',
    explanation: 'No Ano 1.',
    siegeWarning: null,
    noSiegeText: null,
    report,
  });
  const shut = event('gatesClosed', 'O vigia passou a tranca.');
  const turned = event('raidTurnedAway', 'Os lobos deram meia-volta.', { raidId: 'r1' });
  const events = [shut, turned];

  it('a conta da visão ganha bloco próprio, sem repetir os eventos nem virar preço', () => {
    const lines = ['Os portões se fecharam.', 'Deram meia-volta: 2 ataques.'];
    const blocks = blocksOf(calm, { ...calm, gates: gates(lines) }, events);
    expect(splitGates(blocks).gates).toEqual(lines);
    expect(splitGates(blocks).blocks).toEqual({ prospered: [], cost: [], pending: [] });
  });

  it('a ordem que abriu os portões não apaga o relatório: valem as frases dos eventos', () => {
    expect(splitGates(blocksOf(calm, calm, events)).gates).toEqual(texts(events));
  });

  it('o alarme do ataque que deu meia-volta é notícia velha', () => {
    const alarm = event('raidAnnounced', 'Lobos à vista.', { raidId: 'r1' });
    expect(topEvent([alarm, { ...turned, seq: alarm.seq + 1 }])?.text).toBe(turned.text);
  });
});
