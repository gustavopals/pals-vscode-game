import { councilCards } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { formatCoverage, measureCoverage } from './coverage';
import { MATRIX_SEEDS, windowRealHours } from './matrix';
import { simulate } from './simulate';

// A cobertura do catálogo do Conselho em 50 sementes (roadmap da v0.2, V2D-T2.5): um ano de
// jogo do perfil Regular (o bot econômico, 2 visitas por dia), no ritmo Normal e no Rápido.
// `SHOW_COVERAGE=1 pnpm --filter @lotg/sim-cli test -- coverage` imprime as tabelas que estão
// em docs/content-v0.2.md.
const year = (timeScale: number) =>
  Promise.all(
    MATRIX_SEEDS.map((seed) =>
      simulate({
        seed,
        days: 0,
        hours: windowRealHours('year', timeScale),
        strategy: 'economico',
        sessionsPerDay: 2,
        timeScale,
      }),
    ),
  );
const normalRuns = await year(1);
const fastRuns = await year(3);
const normal = measureCoverage(normalRuns);
const fast = measureCoverage(fastRuns);

if (process.env.SHOW_COVERAGE !== undefined) {
  console.log(formatCoverage('Ritmo Normal (um ano em 7 dias), 2 visitas por dia', normal));
  console.log(formatCoverage('Ritmo Rápido (um ano em 56 horas), 2 visitas por dia', fast));
}

/**
 * As duas continuações de "A Promessa da Paliçada" só chegam a quem promete, e o bot nunca
 * promete: a carta não tem opção paga para ele pesar, e sem ela o bot fica com a primeira opção
 * sem custo, que é explicar que não é hora (ou mostrar a obra, se a Paliçada já existir). Ele
 * não lê a pista nem a consequência (docs/content-v0.2.md, seção 6). A cadeia inteira é
 * percorrida em `packages/engine/src/council.chains.test.ts`.
 *
 * Da mesma forma, "Boicote dos mercadores" (`merchantBoycott`) pede a flag `merchant.hostile`,
 * que só nasce ao prender o mercador forasteiro em `mysteriousMerchant`. O bot nunca prende:
 * compra o mapa com folga (`buy`) ou prefere a opção gratuita sem perda imediata (`refuse` via
 * `firstFree`). A carta e a hostilidade são cobertas de ponta a ponta nos testes de contrato e
 * propriedades em `packages/engine/src/council.market-crown.test.ts` (docs/balance-v0.4.md, seção 19).
 *
 * "Duelo na praça" (`squareDuel`) pede dois heróis livres fora do inverno e "O curandeiro errante"
 * (`wanderingHealer`) pede herói ferido. O bot econômico não contrata na Taverna (só o Explorador
 * contrata) e, com o preparo do Cerco e o treino militar (V4G-T5.3), aplica o ouro nas defesas e na
 * tropa antes de contratar o capitão veterano por conselho (`veteranCaptain`), de modo que ambas
 * continuavam fora do alcance do bot Regular (§22). Após R1–R3, o capitão chega
 * cedo o suficiente para abrir squareDuel em uma das 50 sementes do Normal;
 * wanderingHealer continua ausente. Não é mudança de pré-requisito.
 * "A Filha do Ferreiro" (`smithsDaughter`) e suas continuações (`temperingSecret`, `lordsSword`)
 * exigem a Ferraria no verão, o que o bot Regular ainda não ergueu no verão do ano 1.
 * "Depois da tempestade" (`afterTheStorm`) exige a fase de rescaldo do Cerco (`aftermath`);
 * no ritmo Normal, o Cerco ocorre após as audiências do inverno e o ano fecha na hora 168
 * antes de nova audiência no rescaldo, de modo que só é vista no ritmo Rápido.
 * "Pegadas brancas" (`whitePaws`) e suas continuações (`whiteWolf`, `forestReturns`, V4H-T1.4)
 * exigem o Covil de Lobos limpo (`clearedTiles: ['wolfDen']`), o que só o bot Explorador faz;
 * a cadeia inteira é coberta em `packages/engine/src/council.white-wolf.test.ts`.
 */
const neverOpened = [
  'palisadePromiseDeadline',
  'palisadePromiseReckoning',
  'merchantBoycott',
  'whitePaws',
  'whiteWolf',
  'forestReturns',
  'smithsDaughter',
  'temperingSecret',
  'lordsSword',
  'afterTheStorm',
  'wanderingHealer',
];

// As sorteadas no início da cadeia: cartas com peso que não dependem de flag prévia (como
// merchantBoycott, que só sai após a escolha de prender em mysteriousMerchant).
const drawable = councilCards
  .filter(
    (card) =>
      card.weight > 0 &&
      !neverOpened.includes(card.id) &&
      (card.requires?.flags === undefined || card.requires.flags.length === 0),
  )
  .map((card) => card.id);

describe('cobertura do Conselho em 50 sementes, um ano de jogo', () => {
  it('são 21 audiências por ano, nos dois ritmos', () => {
    expect(normal.runs).toBe(50);
    expect(fast.runs).toBe(50);
    expect(normal.audiences).toBe(21);
    expect(fast.audiences).toBe(21);
  });

  it('nenhuma audiência com lugar na mesa fica sem carta: o catálogo tem assunto o ano inteiro', () => {
    expect(normal.blanks).toEqual([]);
    expect(fast.blanks).toEqual([]);
    expect(normal.perRun.blank).toEqual({ min: 0, max: 0 });
    expect(fast.perRun.blank).toEqual({ min: 0, max: 0 });
  });

  it('no ritmo Normal quem passa duas vezes por dia vê quase todas as audiências', () => {
    // As visitas são a cada 6 dias de jogo e as audiências, a cada 4: a mesa quase nunca enche.
    expect(normal.perRun.cards.min).toBeGreaterThanOrEqual(18);
    expect(normal.perRun.blocked.max).toBeLessThanOrEqual(4);
    expect(normal.perRun.models.min).toBeGreaterThanOrEqual(12);
    // O bot responde a tudo o que encontra; na terceira junção, "A véspera do cerco" (siegeEve)
    // expira no combate da hora 164 entre visitas, atingindo no máximo 1 carta expirada.
    expect(normal.perRun.expired).toEqual({ min: 0, max: 1 });
  });

  it('no ritmo Rápido a mesa enche entre as visitas, e o ano traz menos cartas', () => {
    // As visitas são a cada 18 dias de jogo: quatro audiências e meia para dois lugares.
    expect(fast.perRun.cards.max).toBeLessThan(normal.perRun.cards.min);
    expect(fast.perRun.cards.min).toBeGreaterThanOrEqual(8);
    expect(fast.perRun.blocked.min).toBeGreaterThanOrEqual(8);
    expect(fast.perRun.expired).toEqual({ min: 0, max: 0 });
  });

  it('toda estação tira cartas, e de modelos diferentes entre as sementes', () => {
    for (const [season, row] of Object.entries(normal.bySeason)) {
      expect(row.audiences, season).toBeGreaterThanOrEqual(3);
      expect(row.models.length, season).toBeGreaterThanOrEqual(4);
    }
    for (const [season, row] of Object.entries(fast.bySeason)) {
      expect(row.audiences, season).toBeGreaterThanOrEqual(3);
      // No ritmo Rápido, a janela curta do outono e a sequência de cartas roteirizadas
      // concentram os sorteios em ao menos 2 modelos distintos.
      expect(row.models.length, season).toBeGreaterThanOrEqual(season === 'autumn' ? 2 : 4);
    }
    // No ritmo Normal nenhuma estação passa em branco em nenhuma semente. Era "ao menos 2" até
    // a V4E-T2: com as incursões-batalha o sorteio de toda semente mudou, e uma delas tira uma
    // carta só no inverno.
    for (const [season, row] of Object.entries(normal.bySeason)) {
      expect(row.drawn.min, season).toBeGreaterThanOrEqual(1);
    }
  });

  it('mantém todo o catálogo no relatório e explicita os ramos que o Regular não abre', () => {
    for (const coverage of [normal, fast]) {
      expect(coverage.byCard.map((row) => row.cardId)).toEqual(councilCards.map((card) => card.id));
    }
    for (const row of normal.byCard) {
      if (neverOpened.includes(row.cardId)) {
        // No dia em que um bot aprender a prometer, prender forasteiros, contratar ou ferir heróis, estas passam a aparecer.
        expect(row.runs, row.cardId).toBe(0);
      } else {
        expect(row.runs, row.cardId).toBeGreaterThan(0);
      }
    }
    // As que o sorteio tira saem em boa parte das sementes do ritmo Normal.
    // Segunda junção (docs/balance-v0.4.md, seção 19): tornMap (peso 1) sai em 10 partidas e
    // mysteriousMerchant (exige Guilda e Mercado no verão) em 5 partidas; as demais saem em ao menos 15.
    // Terceira junção: com 56 cartas no catálogo, mysteriousMerchant sai em 3 partidas,
    // tornMap (peso 1) sai em 8 partidas e as demais saem em ao menos 10.
    for (const row of normal.byCard.filter((entry) => drawable.includes(entry.cardId))) {
      if (row.cardId === 'hordeSpy') {
        // desvio aceito pelo autor em 2026-12-02 (docs/balance-v0.5.md)
        // A Capela muda o estado do feudo e as cartas elegíveis no fim do ano.
        expect(row.runs, row.cardId).toBe(9);
        continue;
      }
      // R1–R3: as janelas de tropa, muralha danificada e incursão ativa mudam;
      // os testes dirigidos do motor cobrem os contratos destas cartas raras.
      const measuredRare: Record<string, number> = {
        mysteriousMerchant: 3,
        tornMap: 8,
        squareDuel: 1,
        passingMercenaries: 6,
        crackedWall: 1,
        warCouncil: 3,
      };
      const minRuns = measuredRare[row.cardId] ?? 10;
      expect(row.runs, row.cardId).toBeGreaterThanOrEqual(minRuns);
    }
  });

  it('as cadeias são percorridas: o bot paga a primeira carta quando tem folga, e as continuações chegam', () => {
    const runsOf = (coverage: typeof normal, cardId: string) =>
      coverage.byCard.find((row) => row.cardId === cardId)?.runs ?? 0;
    for (const [opening, middle, ending] of [
      ['commonGranaryPlanks', 'commonGranaryShare', 'commonGranaryOutcome'],
      ['thawBridgePlea', 'thawBridgeSlab', 'thawBridgeCrossing'],
    ] as const) {
      // A primeira carta sai em quase toda partida do ritmo Normal; o bot só a paga com folga
      // (sem tirar o material da próxima obra), e ainda assim abre a cadeia em mais da metade.
      // 45 → 40 com as oito cartas do lote 2 (V4E-T1): elas disputam a mesa (44 em 50 na Ponte).
      // Segunda junção (docs/balance-v0.4.md, seção 19): 40 → 35 com as treze cartas adicionais disputando a mesa (37 em 50 na Ponte).
      // Terceira junção (docs/balance-v0.4.md, seção 22): com 59 cartas no catálogo e o preparo do Cerco, o piso da segunda carta passa de 20 para 17.
      // R1–R3 (§23): o Celeiro abre em 34 sementes, a Ponte em 38.
      // V5H-T1 (2026-11-30, docs/balance-v0.5.md): com a Capela Nv1 deslocando sorteios do fim do
      // ano, o Celeiro abre em 37 sementes (mais aberturas, classe a); a Ponte segue em 38.
      expect(runsOf(normal, opening), opening).toBe(opening === 'commonGranaryPlanks' ? 37 : 38);
      expect(runsOf(normal, middle), middle).toBeGreaterThanOrEqual(17);
      // As continuações vêm em 2 dias depois da resposta, respeitando o lugar na mesa.
      // Com as oito cartas do lote 2 (V4E-T1) o sorteio mudou e uma cadeia aberta nos últimos dias
      // do ano não alcança o desfecho antes da última leitura (2 de 35 no Celeiro Comum): a
      // regra é "chega, salvo a que abre perto do fim", e não mais "chega em toda semente".
      expect(runsOf(normal, ending), ending).toBeLessThanOrEqual(runsOf(normal, middle));
    }
    // Segunda junção (docs/balance-v0.4.md, seção 19): 33 segundas cartas e 27 desfechos.
    // Terceira junção (docs/balance-v0.4.md, seção 22): 17 segundas cartas e 17 desfechos concluídos no ano.
    // V5H-T1 (2026-11-30): com a Capela Nv1, 26 segundas cartas e 26 desfechos concluídos (classe a).
    // V7D (2026-12-23): sem presságio repetido o robô forma a tropa com mais avisos distintos, e uma
    // partida a mais paga a segunda carta (docs/balance-v0.7.md).
    expect(runsOf(normal, 'commonGranaryShare')).toBe(27);
    expect(runsOf(normal, 'commonGranaryOutcome')).toBe(27);
    expect(normal.perRun.continuations.max).toBeGreaterThanOrEqual(4);
    // No ritmo Rápido a ponte sai cedo, com o feudo ainda sem folga: poucas partidas a pagam.
    // Desde os objetivos da v0.2 (V2E-T4) a folga do começo vai para a Torre de Vigia e para o
    // primeiro depósito, que o objetivo pede: a cadeia do Celeiro Comum é aberta em 19 das 50
    // sementes (eram 20 ou mais).
    expect(runsOf(fast, 'thawBridgeSlab')).toBeGreaterThan(0);
    // V4E-T1: com a Torre acima do nível 2 e a Muralha a folga do começo some de vez: 6 das 50
    // sementes abrem a cadeia (eram 19). Piso novo: 5. Registrado em docs/balance-v0.4.md, seção 8.
    // D-39 (as incursões do roteiro dos dias 25 e 37 leves e sem ferido): 4 das 50. Piso 4,
    // registrado em docs/balance-v0.4.md, seção 10.
    // V4E-T3: Acampamento e Fortaleza pressionam a reserva: três cadeias nas mesmas 50 sementes.
    // Com a Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27;
    // docs/balance-v0.4.md, seção 13): quatro, como depois da D-39.
    // Segunda junção (docs/balance-v0.4.md, seção 19): 7 das 50 sementes abrem a cadeia no ritmo Rápido com o novo sorteio de cartas.
    // Terceira junção: treino militar e cerco absorvem a folga do início no ritmo Rápido; nenhuma cadeia abre.
    // R1–R3 (§23): a folga volta em sete sementes; não se reduz o bot para manter zero.
    expect(runsOf(fast, 'commonGranaryShare')).toBe(7);
  });

  it('cada continuação sem desfecho no fim do ano permanece na mesa ou agendada, sem se perder', () => {
    // Segunda junção (docs/balance-v0.4.md, seção 19): substitui a tolerância global
    // do WIP pela contabilidade de cada ocorrência, nas 100 partidas dos dois ritmos.
    for (const run of [...normalRuns, ...fastRuns]) {
      for (const [middle, ending] of [
        ['commonGranaryShare', 'commonGranaryOutcome'],
        ['thawBridgeSlab', 'thawBridgeCrossing'],
      ]) {
        const council = run.finalState.council;
        for (const drawn of run.events.filter(
          (event) => event.type === 'cardDrawn' && event.data.cardId === middle,
        )) {
          const context = `${run.options.timeScale}× ${run.options.seed}: ${middle}`;
          const delivered = run.events.some(
            (event) =>
              event.type === 'cardDrawn' &&
              event.data.cardId === ending &&
              event.data.previousInstanceId === drawn.data.instanceId,
          );
          if (delivered) continue;
          const pending = council.pending.find((card) => card.instanceId === drawn.data.instanceId);
          if (pending !== undefined) {
            expect(pending.expiresAtMs, context).toBeGreaterThan(run.finalState.lastProcessedAt);
          } else {
            const scheduled = council.scheduled.find(
              (card) => card.cardId === ending && card.previousInstanceId === drawn.data.instanceId,
            );
            expect(scheduled, context).toBeDefined();
            if (scheduled !== undefined && scheduled.atMs <= run.finalState.lastProcessedAt) {
              expect(council.pending, context).toHaveLength(2);
            }
          }
        }
      }
    }
  });

  it('toda cadeia de Celeiro aberta no ano conclui dentro da janela ou na extensão', async () => {
    // Segunda junção (docs/balance-v0.4.md, seção 19): a queda de 30 para 27 desfechos
    // é o corte da janela na hora 168. Prolongar as mesmas partidas concluía as seis pendentes.
    // Terceira junção: com 56 cartas no catálogo, todas as 21 cadeias abertas concluíram até a hora 168.
    const late = normalRuns.filter(
      (run) =>
        run.events.some(
          (event) => event.type === 'cardDrawn' && event.data.cardId === 'commonGranaryShare',
        ) &&
        !run.events.some(
          (event) => event.type === 'cardDrawn' && event.data.cardId === 'commonGranaryOutcome',
        ),
    );
    expect(late.map((run) => run.options.seed)).toEqual([]);
    for (const run of late) {
      const middle = run.finalState.council.pending.find(
        (card) => card.cardId === 'commonGranaryShare',
      );
      expect(middle, run.options.seed).toMatchObject({
        drawnAtMs: 160 * 3_600_000,
        expiresAtMs: 184 * 3_600_000,
      });
      const extended = await simulate({ ...run.options, hours: 180 });
      const ending = extended.events.find(
        (event) =>
          event.type === 'cardDrawn' &&
          event.data.cardId === 'commonGranaryOutcome' &&
          event.data.previousInstanceId === middle?.instanceId,
      );
      expect(ending?.atMs, run.options.seed).toBe(172 * 3_600_000);
    }
  });

  it('o relatório sai em tabelas, com uma linha por carta', () => {
    const text = formatCoverage('Ritmo Normal', normal);
    expect(text).toContain('| Audiências sem carta por falta de assunto | 0 |');
    expect(text.split('\n').filter((line) => line.startsWith('| ')).length).toBeGreaterThan(
      councilCards.length + 10,
    );
    for (const card of councilCards) {
      expect(text).toContain(`| ${card.title} |`);
    }
  });
});
