import { blessed } from './offerings';
import { offerings } from '@lotg/content';
import { vowIsActive } from './vows';
import { vows } from '@lotg/content';
import { customProduction, firewoodFactor } from './customs';
import { relicIsActive } from './relics';
import { relics } from '@lotg/content';
import {
  balance,
  buildings,
  mapTexts,
  masterTexts,
  PRODUCTION_BUILDING_IDS,
  type Ratio,
  RESOURCE_IDS,
  type SeasonDef,
} from '@lotg/content';

import { activeOutpostsFor } from './outposts';
import { seasonAt } from './clock';
import { type Hands, handsOf, masteryRatio } from './craft';
import { wageRate } from './heroes';
import { soldierCount, soldierFoodRate } from './army';
import { inhabitants, masterArmAt, masterLabel, masterOf, masterRatio } from './masters';
import { storeResource } from './storage';
import type { GameState, ProductionBuildingId, ResourceId } from './types';
import { HOUR_MS, MILLI } from './units';

/** O recurso que um edifício produtivo entrega. */
export function producedBy(building: ProductionBuildingId): ResourceId {
  const resource = buildings[building].produces;
  if (resource === null) {
    throw new Error(`O edifício ${building} não produz nada.`);
  }
  return resource;
}

/** O edifício que entrega um recurso, ou `null` para o que nenhum ofício produz (o ferro). */
export function producerOrNull(resource: ResourceId): ProductionBuildingId | null {
  return PRODUCTION_BUILDING_IDS.find((id) => buildings[id].produces === resource) ?? null;
}

/** O edifício que entrega um recurso. */
export function producerOf(resource: ResourceId): ProductionBuildingId {
  const producer = producerOrNull(resource);
  if (producer === null) {
    throw new Error(`Nenhum edifício produz ${resource}.`);
  }
  return producer;
}

/**
 * Um fator da produção de um edifício: a fração que entra na conta e o nome com que ele aparece
 * na explicação do número ("× 1,3 (outono)").
 */
export type ProductionFactor = {
  id:
    | 'level'
    | 'mastery'
    | 'master'
    | 'season'
    | 'morale'
    | 'famine'
    | 'cold'
    | 'relic'
    | 'vow'
    | 'blessing'
    | 'custom'
    | 'outpost';
  ratio: Ratio;
  label: string;
};

/**
 * O fator da moral na produção, em fração exata (GDD §5.3): `base + perPoint × moral`. Com 3/4
 * e 1/200, é `(150 + moral) / 200`: × 0,75 com a moral em zero, × 1 em 50 e × 1,25 em 100.
 */
export function moraleRatio(morale: number): Ratio {
  const { base, perPoint } = balance.morale.multiplier;
  return {
    num: base.num * perPoint.den + perPoint.num * morale * base.den,
    den: base.den * perPoint.den,
  };
}

/**
 * Os fatores que multiplicam a produção de um edifício agora, na ordem em que a explicação os
 * mostra: nível, mestria, Mestre, estação, moral, fome e frio (GDD §5.3 e §5.4). É **a** lista:
 * `productionRate` multiplica todos e a visão escreve um termo para cada um.
 *
 * `season` permite perguntar "e se fosse a outra estação?": é como a visão faz a conta da lenha
 * do inverno que ainda não chegou. `master` diz se o bônus do Mestre entra: por padrão, entra se
 * o edifício tem um Mestre já adaptado agora; quem pergunta por outro instante, ou por um
 * Mestre que ainda não está lá, diz.
 */
export function productionFactors(
  state: GameState,
  building: ProductionBuildingId,
  season: SeasonDef = seasonAt(state.lastProcessedAt),
  master: boolean = masterArmAt(state, building, state.lastProcessedAt) === 'adapted',
): ProductionFactor[] {
  const { levelBonus } = balance.production;
  const { buildings: levels, famine, cold, craftExperience, morale } = state.settlement;
  const level = levels[building];
  const experience = craftExperience[building];
  const factors: ProductionFactor[] = [
    {
      id: 'level',
      ratio: { num: levelBonus.den + levelBonus.num * (level - 1), den: levelBonus.den },
      label: `Nv${level}`,
    },
    { id: 'mastery', ratio: masteryRatio(experience), label: `mestria ${experience}` },
  ];
  if (master) {
    const holder = masterOf(state, building);
    factors.push({
      id: 'master',
      ratio: masterRatio(),
      label: holder === null ? masterTexts.titleMasculine : masterLabel(holder.masterId),
    });
  }
  factors.push(
    {
      id: 'season',
      ratio: season.effects.production[producedBy(building)],
      label: season.label.toLowerCase(),
    },
    { id: 'morale', ratio: moraleRatio(morale), label: `moral ${morale}` },
  );
  if (building === 'farm' && vowIsActive(state, 'scarceFood'))
    factors.push({
      id: 'vow',
      ratio: vows.scarceFood.productionMultiplier,
      label: vows.scarceFood.label,
    });
  if (building === 'farm' && blessed(state, 'seed')) {
    factors.push({
      id: 'blessing',
      ratio: offerings.seed.production,
      label: offerings.seed.label,
    });
  }
  const custom = customProduction(state, building, season);
  if (custom !== null) {
    factors.push({ id: 'custom', ratio: custom.ratio, label: custom.lesson.label });
  }
  if (famine) {
    factors.push({ id: 'famine', ratio: balance.famine.productionMultiplier, label: 'fome' });
  }
  if (cold) {
    factors.push({ id: 'cold', ratio: balance.winter.cold.productionMultiplier, label: 'frio' });
  }
  if (building === 'lumberMill' && relicIsActive(state, 'oakHeart')) {
    factors.push({ id: 'relic', ratio: relics.oakHeart.production, label: relics.oakHeart.label });
  }
  if (state.map.outposts.length > 0) {
    for (const post of activeOutpostsFor(state, producedBy(building))) {
      factors.push({
        id: 'outpost',
        ratio: balance.outposts.productionFactor,
        label: mapTexts.outpostFactor.replace('{hex}', post.hex),
      });
    }
  }
  return factors;
}

function gcd(a: number, b: number): number {
  let [x, y] = [a, b];
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

/**
 * Quantos trabalhadores adaptados valem os braços de um edifício, em fração: quem está em
 * adaptação entra com `adaptationMultiplier` (GDD §5.4). Dois adaptados e dois em adaptação,
 * com 1/2, valem 6/2 = 3.
 */
export function effectiveWorkers(hands: Hands): Ratio {
  const { num, den } = balance.craft.adaptationMultiplier;
  return { num: hands.adapted * den + hands.adapting * num, den };
}

/**
 * Produção bruta de um edifício, em milésimos por hora de jogo. É uma conta só, em frações, com
 * **um** arredondamento para baixo no fim (ADR 0013, decisão 13a):
 * trabalhadores (os em adaptação valem a fração; o Mestre do edifício é um deles) × taxa base ×
 * 1000 × nível × mestria × Mestre × estação × moral × fome × frio. A ordem dos fatores não muda o resultado. A fração é simplificada a cada
 * fator, só para os números da conta ficarem pequenos: o quociente é o mesmo.
 *
 * `hands` permite perguntar "e com outros braços?": um trabalhador adaptado, um recém-chegado.
 */
export function productionRate(
  state: GameState,
  building: ProductionBuildingId,
  hands: Hands = handsOf(state, building),
  season: SeasonDef = seasonAt(state.lastProcessedAt),
): number {
  const workers = effectiveWorkers(hands);
  let num = workers.num * balance.production.perWorkerPerHour[building] * MILLI;
  let den = workers.den;
  const factors = productionFactors(state, building, season, hands.master);
  if (
    state.map.outposts.length > 0 ||
    blessed(state, 'seed') ||
    factors.some(({ id }) => id === 'custom')
  ) {
    // Três Florestas, Coração de Carvalho, Mestre e verão podem levar o numerador
    // além do inteiro seguro mesmo depois de simplificar as frações.
    let numerator = BigInt(num);
    let denominator = BigInt(den);
    for (const { ratio } of factors) {
      numerator *= BigInt(ratio.num);
      denominator *= BigInt(ratio.den);
    }
    return Number(numerator / denominator);
  }
  for (const factor of factors) {
    num *= factor.ratio.num;
    den *= factor.ratio.den;
    const common = gcd(num, den);
    num /= common;
    den /= common;
  }
  return Math.floor(num / den);
}

/**
 * Comida consumida pelos habitantes, em milésimos por hora: os aldeões e os Mestres comem
 * `foodPerVillagerPerHour`, e os soldados, `foodPerSoldierPerHour` (GDD §5.2; ADR 0019, decisão 7).
 */
export function consumptionRate(state: GameState): number {
  const { foodPerVillagerPerHour } = balance.consumption;
  return (
    (inhabitants(state) - soldierCount(state)) * foodPerVillagerPerHour * MILLI +
    soldierFoodRate(state)
  );
}

/**
 * Lenha: madeira queimada pelos habitantes, em milésimos por hora de jogo. Zero nas estações
 * que não queimam lenha (GDD §4.1).
 */
export function firewoodRate(
  state: GameState,
  season: SeasonDef = seasonAt(state.lastProcessedAt),
): number {
  const { num, den } = season.effects.firewoodPerVillagerPerHour;
  const factor = firewoodFactor(state, relicIsActive(state, 'wintersCloak'));
  return Math.floor((inhabitants(state) * MILLI * num * factor.num) / (den * factor.den));
}

/** Saldo líquido de cada recurso, em milésimos por hora. */
export function netRates(state: GameState): Record<ResourceId, number> {
  const rates: Record<ResourceId, number> = { food: 0, wood: 0, stone: 0, gold: 0, iron: 0 };
  const season = seasonAt(state.lastProcessedAt);
  for (const building of PRODUCTION_BUILDING_IDS) {
    rates[producedBy(building)] += productionRate(state, building, undefined, season);
  }
  if (state.map.outposts.length > 0)
    rates.iron = activeOutpostsFor(state, 'iron').length * balance.outposts.ironPerHour * MILLI;
  rates.food -= consumptionRate(state);
  rates.wood -= firewoodRate(state, season);
  // O soldo dos heróis sai do ouro como o consumo sai da comida (GDD §9.1).
  rates.gold -= wageRate(state);
  return rates;
}

/**
 * A taxa com que o estoque de um recurso anda de fato em um trecho, em milésimos por hora: o
 * saldo líquido, ou zero quando a escassez o segura. Na fome a comida fica em zero, porque só se
 * consome o que existe (GDD §5.6); no frio, a madeira (GDD §4.1); com o soldo em atraso, o ouro:
 * só se paga o que existe, e o que a Mina entrega vai inteiro para o soldo, sem dívida (GDD
 * §9.1). É a taxa de `applyContinuous` e a de toda previsão que precisa bater com ele no
 * milissegundo.
 */
export function flowRate(
  state: GameState,
  resource: ResourceId,
  rates: Record<ResourceId, number>,
): number {
  const { famine, cold } = state.settlement;
  if (resource === 'food' && famine && rates.food <= 0) {
    return 0;
  }
  if (resource === 'wood' && cold && rates.wood <= 0) {
    return 0;
  }
  if (resource === 'gold' && state.guild.wageArrears && rates.gold <= 0) {
    return 0;
  }
  return rates[resource];
}

/**
 * Aplica um trecho de produção e consumo contínuos, com taxas constantes.
 *
 * Cada recurso acumula `taxa × duração` (milésimos × ms) e só a parte inteira de
 * `acumulador / 3.600.000` vai para o estoque; o resto fica guardado. Como nada é arredondado
 * e descartado, o par (estoque, acumulador) depois de avançar `a + b` é idêntico ao de avançar
 * `a` e depois `b`: dentro de um trecho a taxa tem um sinal só, então truncar em direção a zero
 * dá o mesmo quociente e o mesmo resto nos dois caminhos. Vale também quando o resto guardado
 * tem o sinal contrário ao da taxa (a madeira, que sobe no outono e desce no inverno): o resto
 * é sempre menor que um milésimo, então o primeiro quociente depois da troca de sinal é zero.
 *
 * O que sobe passa pelo armazenamento (`storeResource`): entra o que cabe até o limite e o
 * resto é desperdício contado. A conta do resto é a mesma com ou sem limite, e cortar no limite
 * é associativo, então a divisão de intervalo continua exata no estoque e no desperdício. O que
 * desce, desce direto: um estoque acima do limite pode ser consumido.
 */
export function applyContinuous(draft: GameState, durationMs: number): void {
  if (durationMs <= 0) {
    return;
  }
  const { resources, accumulators } = draft.settlement;
  const rates = netRates(draft);
  for (const id of RESOURCE_IDS) {
    const rate = flowRate(draft, id, rates);
    if (rate === 0) {
      continue;
    }
    const total = accumulators[id] + rate * durationMs;
    const delta = Math.trunc(total / HOUR_MS);
    accumulators[id] = total - delta * HOUR_MS;
    if (delta > 0) {
      storeResource(draft, id, delta);
    } else {
      resources[id] += delta;
    }
  }
}

/** Estoque de um recurso na mesma escala do acumulador (milésimos × ms por hora). */
export function stockBalance(state: GameState, resource: ResourceId): number {
  const { resources, accumulators } = state.settlement;
  return resources[resource] * HOUR_MS + accumulators[resource];
}

/** O maior intervalo, em ms, em que o estoque ainda cobre uma taxa negativa. */
function coversFor(state: GameState, resource: ResourceId, rate: number): number {
  return Math.max(0, Math.floor(stockBalance(state, resource) / -rate));
}

/**
 * Milissegundos até a comida acabar: o maior intervalo em que o saldo ainda é não negativo.
 * `null` quando a comida não está caindo ou a fome já começou.
 */
export function foodRunsOutIn(state: GameState, rates = netRates(state)): number | null {
  if (state.settlement.famine || rates.food >= 0) {
    return null;
  }
  return coversFor(state, 'food', rates.food);
}

/**
 * Há comida para os habitantes: o saldo é positivo, ou o estoque é positivo e cobre ao menos um
 * instante de consumo. É a condição que encerra a fome; como é o contrário exato da que a abre
 * (`foodRunsOutIn(...) === 0`), a fome nunca termina e recomeça no mesmo instante. O saldo é o
 * de agora, já com a penalidade da fome na produção: sem a penalidade ele só melhora.
 */
export function foodCoversConsumption(state: GameState, rates = netRates(state)): boolean {
  if (rates.food > 0) {
    return true;
  }
  if (state.settlement.resources.food <= 0) {
    return false;
  }
  return rates.food === 0 || coversFor(state, 'food', rates.food) >= 1;
}

/**
 * Milissegundos até a madeira acabar na lareira. `null` quando a madeira não está caindo (fora
 * do inverno ela nunca cai sozinha) ou o frio já começou.
 */
export function woodRunsOutIn(state: GameState, rates = netRates(state)): number | null {
  if (state.settlement.cold || rates.wood >= 0) {
    return null;
  }
  return coversFor(state, 'wood', rates.wood);
}

/**
 * Há madeira para a lareira: o saldo é positivo, ou o estoque é positivo e cobre ao menos um
 * instante de lenha. É a condição que encerra o frio; como é o contrário exato da que o abre
 * (`woodRunsOutIn(...) === 0`), o frio nunca termina e recomeça no mesmo instante.
 */
export function woodCoversFirewood(state: GameState, rates = netRates(state)): boolean {
  if (rates.wood > 0) {
    return true;
  }
  if (state.settlement.resources.wood <= 0) {
    return false;
  }
  return rates.wood === 0 || coversFor(state, 'wood', rates.wood) >= 1;
}

/**
 * Milissegundos até o ouro acabar com soldo a pagar: o maior intervalo em que o saldo ainda é
 * não negativo. `null` quando o ouro não está caindo (sem herói ele nunca cai sozinho) ou o
 * atraso já abriu.
 */
export function goldRunsOutIn(state: GameState, rates = netRates(state)): number | null {
  if (state.guild.wageArrears || rates.gold >= 0) {
    return null;
  }
  return coversFor(state, 'gold', rates.gold);
}

/**
 * Há ouro para o soldo: o saldo **não é negativo** (a Mina paga a equipe inteira), ou o estoque
 * é positivo e cobre ao menos um instante de soldo. É a condição que fecha o atraso, e é o
 * contrário exato da que o abre (`goldRunsOutIn(...) === 0`, que pede saldo negativo): o atraso
 * nunca fecha e reabre no mesmo instante.
 *
 * **O saldo exatamente em zero fecha** (revisão da Fase C, M-R6), ao contrário da fome e do
 * frio, que pedem saldo positivo: com um mineiro para cada dois heróis a Mina entrega o soldo
 * inteiro, ninguém deixa de receber, e manter o atraso aberto faria partir heróis pagos. A fome
 * e o frio cortam a produção enquanto duram, e o saldo deles muda ao fechar; o atraso não mexe
 * em taxa nenhuma, então o saldo que o fecha é o mesmo que o mantém fechado.
 */
export function goldCoversWages(state: GameState, rates = netRates(state)): boolean {
  if (rates.gold >= 0) {
    return true;
  }
  return state.settlement.resources.gold > 0 && coversFor(state, 'gold', rates.gold) >= 1;
}
