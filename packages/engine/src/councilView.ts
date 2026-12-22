import { blessedWage } from './offerings';
import { crownGoldFactor } from './relics';
import { relics } from '@lotg/content';
import { healingDurationMs } from './chapel';
import {
  balance,
  storyTexts,
  councilCardThemes,
  councilEffectTexts as texts,
  items,
  omenTexts,
  type ArtThemeId,
  type CouncilOption,
  type CouncilEffect,
  expeditionModels,
  expeditionTexts,
  RESOURCE_IDS,
} from '@lotg/content';

import { markOf, type Memory, MEMORY } from './choiceMarks';
import { councilHeroWords } from './councilHeroes';
import { inventoryHasRoom } from './equipment';
import { ofBuilding } from './construction';
import { readyMilitiaCount } from './siegeOrders';
import { councilOptionCost } from './councilWar';
import { DAY_MS, isYearBoundary } from './clock';
import { costView } from './costView';
import {
  cardOf,
  cardReading,
  CATALOG,
  type Catalog,
  defaultOption,
  DRAW_INTERVAL_MS,
  eligibleCards,
  lowerFirst,
  optionLock,
  optionVisible,
  optionOf,
  scriptedCard,
  seatedCard,
  seatedCards,
} from './council';
import { decimal, durationText, fillText, plural, sentenceCase, thousands } from './format';
import { troopText } from './army';
import { nextHiddenDestination } from './outcomes';
import { masterLabel } from './masters';
import { masterCanArrive } from './masterTurn';
import { classLabel, namedHeroOf, traitLabel, wagePerHourAt } from './heroes';
import { storable, storagePlace } from './storage';
import type {
  CouncilCardView,
  CouncilOptionView,
  CouncilView,
  CouncilHero,
  GameState,
  PendingCard,
  PendingDecisionView,
  ResourceId,
} from './types';
import { MILLI, positiveEntries, realSecondsCeil, SECOND_MS } from './units';
import { ownYearCard, yearCardScene, yearCardTheme, yearOptionSeal } from './years';

/**
 * O Conselho na visão (GDD §7): as cartas à espera, com o custo e a consequência **conhecida**
 * de cada opção lado a lado, o que o conselho faz se o prazo acabar e quando vem a próxima
 * audiência. Tudo em tempo real e em frases prontas.
 *
 * O que não sai daqui, nunca: as flags, o efeito escondido de uma opção (só a pista), as
 * continuações agendadas, os efeitos à espera e o estado do gerador (roadmap da v0.2, §0.7,
 * "Visão e privacidade narrativa"). Este módulo não sorteia nada.
 */

const { council: rules } = balance;

/** O tema da cena, quando o conteúdo tem um: sem ele a chave nem aparece na visão. */
const themeOf = (theme: ArtThemeId | undefined) => (theme === undefined ? {} : { theme });

const resourceName = (resource: ResourceId) => balance.resources[resource].label.toLowerCase();
const signed = (amount: number) =>
  amount > 0 ? `+${thousands(amount)}` : `−${thousands(-amount)}`;

/**
 * "+40 comida", e o aviso quando o depósito não guarda tudo: o ganho de uma carta é cortado no
 * limite, e o jogador vê isso antes de escolher (GDD §5.5).
 */
function gainText(state: GameState, resource: ResourceId, amount: number): string {
  const text = `+${thousands(amount)} ${resourceName(resource)}`;
  const fits = Math.floor(storable(state, resource, amount * MILLI) / MILLI);
  const place = storagePlace(state, resource);
  if (fits >= amount || place === null) {
    return text;
  }
  return fits === 0
    ? `${text} (não cabe: ${place.article} ${place.label} está cheio, e tudo se perde)`
    : `${text} (só ${fits === 1 ? 'cabe' : 'cabem'} ${thousands(fits)} n${place.article} ${place.label}: o resto se perde)`;
}

/**
 * "Edda, Guerreira (Leal), entra para o feudo agora, com soldo de 6 ouro/h": quem a opção traz,
 * quando (em dias de jogo e no tempo real do ritmo) e o que ele passa a custar, por hora real.
 * A promessa de um herói não é segredo, e o soldo é o preço que a opção sem custo tem.
 */
function heroText(
  state: GameState,
  namedHeroId: string,
  afterDays: number | undefined,
  timeScale: number,
): string {
  const named = namedHeroOf(namedHeroId);
  if (named === null) {
    return '';
  }
  const traits = named.traits.map((trait) => traitLabel(trait, named.gender));
  const who = `${named.name}, ${classLabel(named)}${traits.length === 0 ? '' : ` (${traits.join(', ')})`}`;
  const when =
    afterDays === undefined
      ? 'entra para o feudo agora'
      : `chega em ${plural(afterDays, 'dia', 'dias')} de jogo (${durationText(
          realSecondsCeil(afterDays * DAY_MS, timeScale),
        )})`;
  const wage = `${decimal(
    (blessedWage(
      state,
      wagePerHourAt(named.level) * 1000,
      state.lastProcessedAt + (afterDays ?? 0) * DAY_MS,
    ) *
      timeScale) /
      1000,
  )} ${resourceName('gold')}/h`;
  return `${who}, ${when}, com soldo de ${wage}`;
}

const ratioPercent = ({ num, den }: { num: number; den: number }) => decimal((num * 100) / den);

/**
 * O custo e a consequência conhecida de uma opção, em uma frase: "−40 madeira; +5 de moral por
 * 2 dias de jogo (1 h 20 min)". A duração de um efeito de moral conta dias de jogo, e o tempo
 * real entre parênteses é o do ritmo da partida. Flags e continuações não aparecem.
 */
function effectsText(
  state: GameState,
  option: CouncilOption,
  timeScale: number,
  heroes: readonly CouncilHero[] = [],
  cardId?: string,
): string {
  const parts = positiveEntries(councilOptionCost(state, option)).map(
    ([resource, amount]) => `−${thousands(amount)} ${resourceName(resource)}`,
  );
  if (option.weaponsCost) {
    parts.push(fillText(texts.weaponsCost, { armas: plural(option.weaponsCost, 'arma', 'armas') }));
  }
  for (const effect of option.effects) {
    if (effect.type === 'smithySpeed' || effect.type === 'smithyBatch') {
      const duration = {
        dias: plural(effect.durationDays, 'dia', 'dias'),
        prazo: durationText(realSecondsCeil(effect.durationDays * DAY_MS, timeScale)),
      };
      if (effect.type === 'smithySpeed') {
        const { num, den } = effect.factor;
        parts.push(
          fillText(texts.smithySpeed, { ...duration, pct: decimal(((num - den) * 100) / den) }),
        );
      } else {
        parts.push(
          fillText(texts.smithyBatch, {
            ...duration,
            armas: plural(effect.extra, 'arma', 'armas'),
          }),
        );
      }
    } else if (effect.type === 'addItem') {
      const item = items[effect.itemId];
      parts.push(
        fillText(inventoryHasRoom(state) ? texts.addItem : texts.fullInventory, {
          quantidade: 1,
          item: item.label,
          ouro: thousands(item.value),
        }),
      );
    } else if (effect.type === 'trainBoost') {
      const { num, den } = effect.factor;
      parts.push(
        num * 2 === den
          ? texts.trainHalf
          : fillText(texts.trainBoost, { pct: decimal(((den - num) * 100) / den) }),
      );
    } else if (effect.type === 'startBuilding') {
      parts.push(
        fillText(texts.startBuilding, {
          edificio: ofBuilding(effect.building),
          nivel: effect.level,
          pct: ratioPercent(effect.discount),
        }),
      );
    } else if (effect.type === 'omen') {
      parts.push(fillText(texts.omen[effect.clarity], { onda: omenTexts.waves[effect.wave ?? 1] }));
    } else if (effect.type === 'threat') {
      parts.push(fillText(texts.threat, { delta: signed(effect.delta) }));
    } else if (effect.type === 'scheduleRaid') {
      parts.push(texts.scheduleRaid);
    } else if (effect.type === 'repairWall') {
      parts.push(fillText(texts.repairWall, { pct: ratioPercent(effect.discount) }));
    } else if (effect.type === 'healWall') {
      parts.push(fillText(texts.healWall, { pct: ratioPercent(effect.fraction) }));
    } else if (effect.type === 'revealRaid') {
      parts.push(texts.revealRaid);
    } else if (effect.type === 'repairDiscount') {
      const { num, den } = balance.siege.aftermathRepairFactor;
      parts.push(
        fillText(texts.repairDiscount, {
          pct: decimal(Math.min(100, ((den - num) * 100) / den + effect.points)),
        }),
      );
    } else if (effect.type === 'militiaReady') {
      const n = readyMilitiaCount(state);
      parts.push(
        n === 0
          ? texts.militiaReadyNone
          : fillText(n === 1 ? texts.militiaReadyOne : texts.militiaReady, { n }),
      );
    } else if (effect.type === 'tavernExtraOffer') {
      parts.push(
        'um candidato a mais na próxima rotação da Taverna; o limite de contratação não muda',
      );
    } else if (effect.type === 'injureHero') {
      parts.push(
        `um dos participantes sofre ferimento leve (${durationText(realSecondsCeil(healingDurationMs(state, balance.injuries.durationMs.light), timeScale))}) se ainda estiver livre no feudo`,
      );
    } else if (effect.type === 'healHero') {
      parts.push(
        effect.mode === 'full'
          ? `encerra agora o ferimento de ${heroes[0]?.name ?? 'quem está ferido'}`
          : `reduz à metade o tempo restante do ferimento de ${heroes[0]?.name ?? 'quem está ferido'}`,
      );
    } else if (effect.type === 'resourcesPercent') {
      const factor =
        effect.resource === 'gold' && effect.ratio.num < 0 ? crownGoldFactor(state, cardId) : null;
      const percent =
        ((Math.abs(effect.ratio.num) * 100) / effect.ratio.den) *
        (factor === null ? 1 : factor.num / factor.den);
      const term =
        factor === null
          ? ''
          : ` (${relics.ancientKingsSeal.label}: × ${decimal(factor.num / factor.den)})`;
      parts.push(
        `${effect.ratio.num < 0 ? '−' : '+'}${decimal(percent)}% do estoque de ${resourceName(effect.resource)} na resolução${term}`,
      );
    } else if (effect.type === 'marketPrice') {
      const change = ((effect.factor.num - effect.factor.den) * 100) / effect.factor.den;
      parts.push(
        `${signed(change)}% no preço de compra e venda de ${effect.resources.map(resourceName).join(', ')} a partir da próxima virada do dia, por ${plural(effect.durationDays, 'dia', 'dias')} de jogo (${durationText(realSecondsCeil(effect.durationDays * DAY_MS, timeScale))})`,
      );
    } else if (effect.type === 'rollEffect') {
      const relief = effect.withHeroClass;
      const chance =
        relief !== undefined &&
        state.guild.heroes.some(
          (hero) => hero.classId === relief.heroClass && hero.status !== 'captured',
        )
          ? relief.chance
          : effect.chance;
      const describe = (effects: readonly CouncilEffect[]) =>
        effects.length === 0
          ? 'nenhum efeito'
          : effectsText(state, { ...option, cost: {}, weaponsCost: 0, effects }, timeScale, heroes);
      parts.push(
        `Na próxima virada de dia: ${chance.num} em ${chance.den} de ${describe(effect.onHit.effects)}; caso contrário, ${describe(effect.onMiss.effects)}`,
      );
    } else if (effect.type === 'resources') {
      for (const resource of RESOURCE_IDS) {
        const amount = effect.amounts[resource] ?? 0;
        if (amount > 0) {
          parts.push(gainText(state, resource, amount));
        } else if (amount < 0) {
          parts.push(`${signed(amount)} ${resourceName(resource)}`);
        }
      }
    } else if (effect.type === 'morale') {
      const real = durationText(realSecondsCeil(effect.durationDays * DAY_MS, timeScale));
      parts.push(
        `${signed(effect.amount)} de moral por ${plural(effect.durationDays, 'dia', 'dias')} de jogo (${real})`,
      );
    } else if (effect.type === 'unlockExpedition') {
      const label =
        expeditionModels.find((model) => model.id === effect.modelId)?.label ?? effect.modelId;
      parts.push(
        fillText(expeditionTexts.unlockFor, {
          destino: label,
          dias: plural(effect.forDays, 'dia', 'dias'),
          prazo: durationText(realSecondsCeil(effect.forDays * DAY_MS, timeScale)),
        }),
      );
    } else if (effect.type === 'revealDestination') {
      const target = effect.modelId ?? nextHiddenDestination(state);
      if (target !== null && !state.map.discovered.includes(target)) {
        const label = expeditionModels.find((model) => model.id === target)?.label;
        parts.push(
          effect.modelId === undefined
            ? 'revela à Guilda um destino de expedição novo'
            : `revela à Guilda ${label ?? target}`,
        );
      }
    } else if (effect.type === 'addWeapons') {
      parts.push(`+${plural(effect.amount, 'arma', 'armas')}`);
    } else if (effect.type === 'addSoldiers') {
      parts.push(
        fillText(effect.amount === 1 ? texts.addSoldiers : texts.addSoldiersPlural, {
          tropa: troopText(effect.unit, effect.amount),
        }),
      );
    } else if (effect.type === 'addMaster') {
      const flags = state.council.flags;
      if (
        (effect.ifFlags ?? []).every((name) => flags[name] === true) &&
        masterCanArrive(state, effect.masterId)
      ) {
        parts.push(
          `${masterLabel(effect.masterId)} entra para o feudo (se houver vaga nas casas; senão, espera à porta)`,
        );
      }
    } else if (effect.type === 'addHero') {
      const text = heroText(state, effect.heroId, effect.afterDays, timeScale);
      if (text !== '') {
        parts.push(text);
      }
    }
  }
  return parts.length === 0 ? 'Sem custo e sem efeito imediato.' : parts.join('; ');
}

export function optionView(
  state: GameState,
  option: CouncilOption,
  timeScale: number,
  heroes?: readonly CouncilHero[],
  cardId?: string,
  memory: Memory = MEMORY,
): CouncilOptionView {
  const mark = cardId === undefined ? null : markOf(cardId, option.id, memory);
  const cost = costView(state, councilOptionCost(state, option));
  const lock = optionLock(state, option);
  return {
    id: option.id,
    label: option.label,
    cost,
    affordable: cost.every((entry) => entry.missing === 0),
    locked: lock !== null,
    lockedReason: lock === null ? null : `${sentenceCase(lock)}.`,
    effectsText: effectsText(state, option, timeScale, heroes, cardId),
    hint: option.hint,
    // Só o conteúdo decide o aviso: se ele sumisse depois da primeira vez, diria o que está marcado.
    ...(mark === null ? {} : { remembered: storyTexts.remembered }),
  };
}

/**
 * A próxima audiência pode trazer carta: há uma roteirizada com o dia chegado ou ao menos uma
 * elegível, com o feudo como ele está agora e a estação que estará valendo. É uma previsão, não
 * o sorteio: não gasta o gerador nem diz qual carta.
 */
function mayBringCard(state: GameState, atMs: number, catalog: Catalog): boolean {
  // Uma audiência em cima da virada do ano encontra a lista das cartas vistas já zerada.
  const turns = isYearBoundary(atMs);
  const seen = turns ? [] : state.council.seenThisYear;
  const rested = turns ? state.council.seenThisYear : state.council.seenLastYear;
  const own = ownYearCard(state, atMs, seen);
  return (
    scriptedCard(state, atMs, catalog) !== null ||
    (own !== null && cardOf(catalog, own.id) !== null) ||
    eligibleCards(state, atMs, catalog, seen, rested).length > 0
  );
}

/**
 * De onde vem uma continuação: a carta anterior e a opção aplicada nela, em uma frase. A opção
 * pode ter sido escolhida pelo senhor ou aplicada pelo conselho, sem resposta: a frase vale para
 * os dois. `null` na carta do sorteio, e quando o catálogo já não tem a carta ou a opção.
 */
function followsFrom(pending: PendingCard, catalog: Catalog): CouncilCardView['followsFrom'] {
  const previous = pending.origin === null ? null : cardOf(catalog, pending.origin.cardId);
  const option = previous === null ? null : optionOf(previous, pending.origin?.optionId);
  if (previous === null || option === null) {
    return null;
  }
  return {
    title: previous.title,
    optionLabel: option.label,
    text: `A história continua: em "${previous.title}", a decisão foi ${lowerFirst(option.label)}.`,
  };
}

export function councilView(
  state: GameState,
  timeScale: number,
  catalog: Catalog = CATALOG,
): { council: CouncilView; pendingDecisions: PendingDecisionView[] } {
  const now = state.lastProcessedAt;
  const { council } = state;
  const until = (gameMs: number) => realSecondsCeil(gameMs - now, timeScale);

  const pending: CouncilCardView[] = [];
  for (const entry of council.pending) {
    const card = seatedCard(catalog, entry);
    const fallback = card === null ? null : defaultOption(state, card);
    // Uma carta que o catálogo já não tem não aparece nem ocupa lugar (`seatedCards`): ela sai
    // da mesa sozinha quando expira.
    if (card === null || fallback === null) {
      continue;
    }
    const scene = yearCardScene(card.id);
    pending.push({
      instanceId: entry.instanceId,
      title: card.title,
      text: cardReading(state, card).text.replace(
        /\{(heroi|heroi2)\}/g,
        (marker, key: 'heroi' | 'heroi2') => councilHeroWords(entry.heroes)[key] ?? marker,
      ),
      expiresInSeconds: until(entry.expiresAtMs),
      defaultOptionId: fallback.id,
      defaultOptionLabel: fallback.label,
      ...themeOf(councilCardThemes[card.id] ?? yearCardTheme(card.id)),
      ...(scene === undefined ? {} : { scene }),
      expiryNote: `Sem resposta até o fim do prazo, o conselho decide sozinho: ${lowerFirst(fallback.label)}.`,
      followsFrom: followsFrom(entry, catalog),
      options: card.options
        .filter((option) => optionVisible(state, option))
        .map((option) => {
          const seal = yearOptionSeal(card.id, option, entry.year);
          return {
            ...optionView(state, option, timeScale, entry.heroes, card.id),
            ...(seal === null ? {} : { year: seal }),
          };
        }),
    });
  }

  const nextDraw = council.nextDrawAtMs;
  // As pendentes que ainda vão estar na mesa na próxima audiência: a que expira no mesmo
  // instante ainda conta, porque o sorteio vem antes da expiração.
  const seated = seatedCards(state, catalog).filter(
    (entry) => entry.expiresAtMs >= nextDraw,
  ).length;
  const blockedByPending = seated >= rules.maxPending;
  const brings = !blockedByPending && mayBringCard(state, nextDraw, catalog);
  const cards = plural(rules.maxPending, 'carta', 'cartas');

  return {
    council: {
      pending,
      nextCardInSeconds: brings ? until(nextDraw) : null,
      blockedByPending,
      nextAudienceInSeconds: until(nextDraw),
      note: blockedByPending
        ? `Com ${cards} à espera, o conselho não traz outra: responda uma antes da próxima audiência para ela trazer novidade.`
        : brings
          ? null
          : 'O conselho não tem assunto novo para o feudo como ele está: a próxima audiência não traz carta.',
      rulesText: `O conselho pede audiência a cada ${durationText(
        realSecondsCeil(DRAW_INTERVAL_MS, timeScale),
      )} e traz no máximo ${cards} por vez. Cada carta espera ${durationText(
        rules.expiryRealMs / SECOND_MS,
      )} pela resposta; depois, o conselho decide sozinho.`,
    },
    pendingDecisions: pending
      .map((card) => ({
        kind: 'card' as const,
        id: card.instanceId,
        title: card.title,
        expiresInSeconds: card.expiresInSeconds,
        ...(card.theme === undefined ? {} : { theme: card.theme }),
      }))
      .sort((a, b) => a.expiresInSeconds - b.expiresInSeconds),
  };
}
