import { type Lesson, offerings } from '@lotg/content';
import { blessed } from './offerings';
import { customAt, lessonOf } from './customs';
import { firesNotice } from './vows';
import { relicIsActive } from './relics';
import { relics } from '@lotg/content';
import {
  balance,
  buildings,
  campaignTexts,
  tileTypes,
  UNIT_IDS,
  units,
  armyHungerText,
  warCouncilTexts,
} from '@lotg/content';

import {
  armyCap,
  barracksLevel,
  soldierCount,
  soldierFoodRate,
  trainingBatchMax,
  trainingDurationMs,
  trainingLotKey,
  trainingRefund,
  troopText,
} from './army';
import { attackCampBlock, trainingBlock } from './armyOrders';
import { decimal, fillText, plural } from './format';
import { formationEditorView, formationViews } from './formationsView';
import { armyReportsView } from './battleReportView';
import { armyPreviewView } from './warCouncilView';
import { consumptionRate, netRates } from './economy';
import { freeVillagers } from './population';
import { seasonAt } from './clock';
import type { ArmyView, BuildingId, GameState, UnitId } from './types';
import { MILLI, paceScaled, realSecondsCeil } from './units';

/**
 * O Quartel e o exército na visão (GDD §6.1 e §10.2; ADR 0019, decisão 7). Só lê o estado: não
 * sorteia, não dá identificador e não anda o tempo. Os prazos saem em tempo real, no ritmo
 * `timeScale`; os atributos e as frases vêm do conteúdo, prontos.
 */

const { army: rules } = balance;
const food = balance.resources.food.label.toLowerCase();

/** "Vence o Cavaleiro." ou a frase do Escudeiro. */
function countersText(unit: keyof typeof units): string {
  const beaten = units[unit].counters;
  return beaten === null
    ? 'Sem vantagem nem fraqueza; protege a retaguarda.'
    : fillText('Vence {unidade}.', {
        unidade: `${buildings.barracks.article === 'o' ? 'o ' : ''}${units[beaten].label}`,
      });
}

/** Percentual do tempo do nível 1 que o treino leva no nível dado. */
function trainingPercent(level: number): number {
  const { num, den } = rules.trainingSpeedPerLevel;
  return Math.round((100 * den) / (den + Math.max(0, level - 1) * num));
}

/**
 * O que a obra do Quartel muda, para ficar ao lado do custo. No nível 1: o que ele passa a
 * fazer; nos seguintes: o limite e quanto do tempo de treino sobra. `null` para os outros.
 */
export function armyEffect(
  building: BuildingId,
  targetLevel: number,
  timeScale: number,
): string | null {
  if (building !== 'barracks') {
    return null;
  }
  const cap = paceScaled(rules.capPerLevel, timeScale) * targetLevel;
  if (targetLevel <= 1) {
    return `Treina soldados, um lote de até ${paceScaled(rules.batchMax, timeScale)} por vez: até ${cap} soldados, que comem ${decimal(rules.foodPerSoldierPerHour.num / rules.foodPerSoldierPerHour.den)} de ${food} por hora.`;
  }
  return `Cabem ${cap} soldados; cada um leva ${trainingPercent(targetLevel)}% do tempo do nível 1 para treinar.`;
}

/**
 * A tropa que come mais do que o campo dá, com a comida caindo e nenhum braço livre para a Fazenda:
 * a saída é dispensar soldados, que voltam a ser aldeões. No inverno e no Cerco não se sugere
 * baixar as armas. Na fome, compara-se com o que o campo daria sem ela.
 */
function hungerText(state: GameState, timeScale: number): string | undefined {
  const net = netRates(state).food;
  const besieged = state.siege !== null && state.siege.result === null;
  if (
    net >= 0 ||
    besieged ||
    freeVillagers(state) > 0 ||
    seasonAt(state.lastProcessedAt).id === 'winter'
  ) {
    return undefined;
  }
  const { num, den } =
    state.settlement.famine === null ? { num: 1, den: 1 } : balance.famine.productionMultiplier;
  const field = Math.floor(((net + consumptionRate(state)) * den) / num);
  const troops = soldierFoodRate(state);
  if (troops <= field) {
    return undefined;
  }
  const perHour = (milli: number) => decimal(Math.round((milli * timeScale) / MILLI));
  return fillText(armyHungerText, { tropa: perHour(troops), campo: perHour(field) });
}

function armyText(state: GameState): string {
  const level = barracksLevel(state);
  const { label, requires } = buildings.barracks;
  if (level > 0) {
    return `${label} Nv${level}: até ${armyCap(state)} soldados; cada um leva ${trainingPercent(level)}% do tempo do nível 1 para treinar.`;
  }
  const townHall = requires.townHall;
  return townHall !== undefined && state.settlement.buildings.townHall < townHall
    ? `O Quartel abre com o Salão Nv${townHall}: treina soldados, que saem da população.`
    : 'Erga o Quartel: treina soldados, que saem da população.';
}

/** "O custo: 30 de comida, 10 de ouro e 5 de madeira" sem o prefixo, e as armas ao fim. */
function costText(unit: keyof typeof units, amount = 1): string {
  const def = units[unit];
  const parts = Object.entries(def.cost).map(
    ([resource, each]) =>
      `${each * amount} de ${balance.resources[resource as 'food'].label.toLowerCase()}`,
  );
  if (def.weapons > 0) {
    parts.push(plural(def.weapons * amount, 'arma', 'armas'));
  }
  return parts.join(', ');
}

/** O maior lote que `trainingBlock` aceita agora, de 0 a `batchMax`. */
function maxAmount(state: GameState, unit: keyof typeof units): number {
  let best = 0;
  const batchMax = trainingBatchMax(state);
  for (let amount = 1; amount <= batchMax; amount += 1) {
    if (trainingBlock(state, unit, amount) !== null) {
      break;
    }
    best = amount;
  }
  return best;
}

/** O costume do outono é o da guerra: os três que cabem ali falam do Cerco. */
function warCustom(state: GameState): string[] {
  const custom = customAt(state, 'autumn')?.lesson;
  const said = ({ label, effect, price }: Lesson) => `${label}: ${effect} ${price}`;
  // As fogueiras já trocadas ainda valem para o plano que a Horda fez sob elas.
  const fires = state.horde.wavePlan?.decoy === true ? [said(lessonOf('decoyFires')!)] : [];
  if (custom?.id !== 'decoyFires')
    return [...(custom === undefined ? [] : [said(custom)]), ...fires];
  const notice = firesNotice(state);
  return fires.length > 0 || notice === null ? [said(custom)] : [`${custom.label}: ${notice}`];
}

export function armyView(state: GameState, timeScale: number): ArmyView {
  const level = barracksLevel(state);
  const { training } = state.army;
  const total = soldierCount(state);
  const perSoldier = rules.foodPerSoldierPerHour;
  const campaign = state.army.campaign;
  const assaultFormations = state.army.formations.map((formation) => {
    const blocked = attackCampBlock(state, formation.id);
    return {
      formationId: formation.id,
      canAttack: blocked === null,
      blockedReason: blocked?.message ?? null,
    };
  });
  const noFormationBlock =
    assaultFormations.length === 0 ? attackCampBlock(state, undefined) : null;
  const hungry = hungerText(state, timeScale);
  return {
    ...(hungry === undefined ? {} : { hungerText: hungry }),
    warCouncilTitle: warCouncilTexts.title,
    campaign:
      campaign === null
        ? null
        : {
            formationId: campaign.formationId,
            formationName: campaign.formation.name,
            tile: campaign.tile,
            destination: tileTypes.raiderCamp.label,
            phase: campaign.report === null ? 'marching' : 'returning',
            text: campaign.report === null ? campaignTexts.marching : campaignTexts.returning,
            battleInSeconds: realSecondsCeil(
              Math.max(0, campaign.battleAtMs - state.lastProcessedAt),
              timeScale,
            ),
            returnsInSeconds: realSecondsCeil(
              Math.max(0, campaign.returnsAtMs - state.lastProcessedAt),
              timeScale,
            ),
            reportId: campaign.report?.id ?? null,
          },
    campAssault: {
      text: campaignTexts.ready,
      travelSeconds: realSecondsCeil(rules.campaign.travelMs, timeScale),
      totalSeconds: realSecondsCeil(rules.campaign.travelMs * 2, timeScale),
      blockedReason: assaultFormations.some((formation) => formation.canAttack)
        ? null
        : (assaultFormations[0]?.blockedReason ??
          (noFormationBlock?.code === 'FORMATION_NOT_FOUND'
            ? campaignTexts.formationRequired
            : (noFormationBlock?.message ?? null))),
      formations: assaultFormations,
    },
    building: 'barracks',
    // O presságio vago não diz de qual onda fala (névoa: revisão da V4E-T3).
    omens: state.horde.omens.map(({ text, wave, clarity }) => ({
      text,
      wave: clarity === 'vague' ? null : wave,
    })),
    built: level > 0,
    level,
    text: [
      armyText(state),
      ...(['ancestralHorn', 'wolfBone', 'watchersEye'] as const)
        .filter((id) => relicIsActive(state, id))
        .map((id) => `${relics[id].label}: ${relics[id].effectText}`),
      ...(blessed(state, 'vigil') &&
      !(state.siege?.year === state.clock.year && state.siege.result !== null)
        ? [`${offerings.vigil.label}: ${offerings.vigil.effect}`]
        : []),
      ...warCustom(state),
    ].join(' '),
    total,
    cap: armyCap(state),
    foodText: `${decimal((soldierFoodRate(state) * timeScale) / MILLI)}/h (${plural(total, 'soldado', 'soldados')})`,
    units: UNIT_IDS.map((id) => {
      const def = units[id];
      return {
        id,
        label: def.label,
        count: state.army.units[id],
        line: def.line,
        attack: def.attack,
        defense: def.defense,
        health: def.health,
        initiative: def.initiative,
        counters: countersText(id),
        costText: costText(id),
        secondsEach: level > 0 ? realSecondsCeil(trainingDurationMs(level, id, 1), timeScale) : 0,
        foodPerHour: `${decimal((perSoldier.num / perSoldier.den) * timeScale)}/h`,
      };
    }),
    training:
      training === null
        ? null
        : {
            unit: training.unit,
            unitLabel: units[training.unit].label,
            amount: training.amount,
            label: troopText(training.unit, training.amount),
            endsInSeconds: realSecondsCeil(training.endsAtMs - state.lastProcessedAt, timeScale),
            totalSeconds: realSecondsCeil(training.endsAtMs - training.startedAtMs, timeScale),
            cancelRefundText: refundText(training.unit, training.amount),
            lotKey: trainingLotKey(training),
          },
    offer: UNIT_IDS.map((id) => offerOf(state, id, level, timeScale)),
    formations: formationViews(state),
    editor: formationEditorView(state),
    preview: armyPreviewView(state),
    reports: armyReportsView(state),
  };
}

/** "Cancelar devolve 80% dos recursos e as armas inteiras que couberem: 1 arma.". */
function refundText(unit: keyof typeof units, amount: number): string {
  const { cancelRefund } = balance.construction;
  const percent = Math.round((100 * cancelRefund.num) / cancelRefund.den);
  const back = trainingRefund(unit, amount);
  return back.weapons > 0
    ? `Cancelar devolve ${percent}% dos recursos e ${plural(back.weapons, 'arma', 'armas')}.`
    : `Cancelar devolve ${percent}% dos recursos.`;
}

/**
 * O que uma ordem de treino da unidade pode pedir agora. As opções são só os lotes que a ordem
 * aceitaria (de 1 até `maxAmount`), como o Ferreiro faz com cada lote: o app mostra o total na
 * conferência sem somar nada, e a visão não cresce com lotes que nenhuma ordem aceitaria.
 */
function offerOf(state: GameState, id: UnitId, level: number, timeScale: number) {
  const max = maxAmount(state, id);
  return {
    unit: id,
    maxAmount: max,
    batchMax: trainingBatchMax(state),
    blockedReason: trainingBlock(state, id, 1)?.message ?? null,
    options: Array.from({ length: max }, (_, index) => {
      const amount = index + 1;
      return {
        amount,
        label: troopText(id, amount),
        costText: costText(id, amount),
        seconds: realSecondsCeil(trainingDurationMs(level, id, amount), timeScale),
      };
    }),
  };
}
