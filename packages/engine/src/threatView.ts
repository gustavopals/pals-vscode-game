import { vowIsActive } from './vows';
import { vowTexts, vows } from '@lotg/content';
import {
  expeditionTexts,
  balance,
  buildings,
  enemies,
  mapTexts,
  RAID_SIZE_IDS,
  type RaidSizeId,
  raidSizes,
  tileTypes,
  type WatchtowerLevelDef,
  WING_IDS,
  wingLabels,
  type WingId,
  hordeUnits,
  lineLabels,
  wingPhrases,
} from '@lotg/content';

import { DAY_MS, nextDayBoundary, seasonAt } from './clock';
import { buildingLabelAt, constructionOf, missingResources } from './construction';
import { reject } from './rejections';
import { currentRepairQuote, wallMissingHp, wallRepairBlocked } from './wallRepair';
import {
  decimal,
  durationText,
  fillText,
  joinList,
  plural,
  sentenceCase,
  shareText,
} from './format';
import { clearedTiles, tileWithArticle } from './outcomes';
import { farthestActiveOutpost, privateOutpostPlace } from './outposts';
import { baseRaidComposition } from './raidArmy';
import { bandText, legacySize, raidInjures } from './raids';
import {
  sightedRaid,
  isThreatWatched,
  palisadeAgainst,
  palisadeLevel,
  type PalisadeOutcome,
  prowlingEnemy,
  raidingEnemy,
  raidChancePercent,
  raidSizeAt,
  threatSources,
  watchtowerLevel,
  watchtowerPerks,
} from './threat';
import type {
  BuildingId,
  EnemyId,
  GameState,
  ScheduledRaid,
  ThreatDefenseView,
  ThreatTowerView,
  ThreatWallView,
  ThreatIncomingView,
  ThreatView,
  ThreatWatchtowerView,
} from './types';
import { MILLI, realSecondsCeil, SECOND_MS } from './units';
import { wallHpPerWing } from './wall';

/**
 * A Ameaça na visão (GDD §8.2): o que os vigias da Torre veem, em frases prontas e em tempo
 * real. **Sem a Torre de Vigia nada da Ameaça sai daqui**: nem o número, nem a tendência, nem
 * de onde ela vem, nem a incursão marcada. Sai só o que o jogador já sabe: que não tem Torre, o
 * que ela daria e o que protege o feudo (roadmap da v0.2, §0.7, "Visão e privacidade
 * narrativa"). Este módulo não sorteia nada.
 *
 * A Paliçada é do feudo, e o jogador a conhece: o que ela segura sai com ou sem Torre. Só a
 * frase sobre a incursão que vem (`incoming.defenseText`) depende dos vigias.
 */

const { threat: rules, raids } = balance;
const tower = buildings.watchtower;
const fence = buildings.palisade;

const real = (gameMs: number, timeScale: number) =>
  durationText(realSecondsCeil(gameMs, timeScale));

/**
 * "1 h": a antecedência do aviso de um nível da Torre. É tempo real (ADR 0016, item 4) e sai
 * como o conteúdo a dá, igual em todo ritmo.
 */
const warningText = (perks: WatchtowerLevelDef) => durationText(perks.warningRealMs / SECOND_MS);

/**
 * O que a Torre faz em um nível, para o meio de uma frase: "mostra a Ameaça com a explicação e
 * avisa de uma incursão com 1 h de antecedência".
 */
function perksText(level: number): string {
  const perks = watchtowerPerks(level);
  if (perks === null) {
    return 'mostra a Ameaça com a explicação';
  }
  const warning = `avisa de uma incursão com ${warningText(perks)} de antecedência`;
  const extras = [compositionText(perks), towerDamageText(perks)].filter(
    (text): text is string => text !== null,
  );
  if (extras.length > 0) {
    return `mostra a Ameaça com a explicação, ${warning}, ${joinList(extras)}`;
  }
  return perks.revealsRaidSize
    ? `mostra a Ameaça com a explicação, ${warning} e diz o tamanho dela`
    : `mostra a Ameaça com a explicação e ${warning}`;
}

/** O que os vigias dizem da composição de uma incursão, para o meio de uma frase; `null` se nada. */
function compositionText(perks: WatchtowerLevelDef): string | null {
  switch (perks.composition) {
    case 'none':
      return null;
    case 'archetypes':
      return 'diz o tamanho dela e os tipos de inimigo';
    case 'approximate':
      return 'diz o tamanho dela e quantos inimigos vêm em cada ala';
    case 'exact':
      return 'diz a composição exata dela';
  }
}

/** O que os vigias passam a dizer em um nível, para depois de "passa a dizer". */
function compositionGainText(perks: WatchtowerLevelDef): string | null {
  switch (perks.composition) {
    case 'none':
      return null;
    case 'archetypes':
      return 'os tipos de inimigo';
    case 'approximate':
      return 'quantos inimigos vêm em cada ala';
    case 'exact':
      return 'a composição exata da incursão';
  }
}

/** "as torres atiram 12 de dano em cada ala a cada rodada de batalha"; `null` sem torres. */
function towerDamageText(perks: WatchtowerLevelDef): string | null {
  return perks.towerDamage > 0
    ? `as torres atiram ${String(perks.towerDamage)} de dano em cada ala a cada rodada de batalha`
    : null;
}

/**
 * O que o nível `level` da Torre acrescenta ao anterior em composição e em dano, como frases
 * inteiras: "Os vigias passam a dizer os tipos de inimigo. As torres atiram 12 de dano…".
 */
function towerGainSentences(level: number): string[] {
  const perks = watchtowerPerks(level);
  const before = watchtowerPerks(level - 1);
  if (perks === null) {
    return [];
  }
  const sentences: string[] = [];
  if (perks.composition !== (before?.composition ?? 'none')) {
    sentences.push(
      perks.composition === 'archetypes'
        ? 'Os vigias passam a dizer os tipos de inimigo.'
        : perks.composition === 'approximate'
          ? 'Os vigias passam a dizer quantos inimigos vêm em cada ala.'
          : 'Os vigias passam a dizer a composição exata da incursão.',
    );
  }
  if (perks.towerDamage !== (before?.towerDamage ?? 0)) {
    sentences.push(
      `As torres atiram ${String(perks.towerDamage)} de dano em cada ala a cada rodada de batalha${
        (before?.towerDamage ?? 0) > 0 ? ` (em vez de ${String(before?.towerDamage ?? 0)})` : ''
      }.`,
    );
  }
  return sentences;
}

/**
 * O que a obra da Torre muda, para ficar ao lado do custo. A construção: "Mostra a Ameaça com a
 * explicação e avisa de uma incursão com 1 h de antecedência." Uma melhoria só diz o que muda:
 * "Aviso de incursão: de 1 h para 2 h de antecedência. Os vigias passam a dizer o tamanho
 * dela." `null` para os outros edifícios e para um nível que o conteúdo não descreve.
 */
export function watchtowerEffect(building: BuildingId, targetLevel: number): string | null {
  const perks = building === 'watchtower' ? watchtowerPerks(targetLevel) : null;
  if (perks === null) {
    return null;
  }
  const before = watchtowerPerks(targetLevel - 1);
  if (before === null) {
    return `${sentenceCase(perksText(targetLevel))}.`;
  }
  const warning = `Aviso de incursão: de ${warningText(before)} para ${warningText(
    perks,
  )} de antecedência.`;
  const gains = towerGainSentences(targetLevel);
  if (gains.length > 0) {
    return [warning, ...gains].join(' ');
  }
  return perks.revealsRaidSize && !before.revealsRaidSize
    ? `${warning} Os vigias passam a dizer o tamanho dela.`
    : warning;
}

function watchtowerView(state: GameState): ThreatWatchtowerView {
  const level = watchtowerLevel(state);
  const atCeiling = level >= tower.maxLevel;
  const built = `${tower.label} Nv${level}: ${perksText(level)}.`;
  return {
    building: 'watchtower',
    level,
    text:
      level === 0
        ? `Sem ${tower.label}, ninguém vê a Ameaça crescer nem avisa de um ataque.`
        : built,
    next: atCeiling ? null : `${tower.label} Nv${level + 1}: ${gainText(level + 1)}.`,
  };
}

/**
 * O que o nível `level` da Torre acrescenta ao anterior, para o meio de uma frase: "avisa com
 * 2 h de antecedência (em vez de 1 h) e passa a dizer o tamanho da incursão". No primeiro nível
 * é tudo o que a Torre faz.
 */
function gainText(level: number): string {
  const perks = watchtowerPerks(level);
  const before = watchtowerPerks(level - 1);
  if (perks === null || before === null) {
    return perksText(level);
  }
  const warning = `avisa com ${warningText(perks)} de antecedência (em vez de ${warningText(
    before,
  )})`;
  const extras: string[] = [];
  const said = perks.composition !== before.composition ? compositionGainText(perks) : null;
  if (said !== null) {
    extras.push(`passa a dizer ${said}`);
  }
  if (perks.towerDamage !== before.towerDamage) {
    extras.push(
      before.towerDamage === 0
        ? `as torres passam a atirar ${String(perks.towerDamage)} de dano em cada ala a cada rodada de batalha`
        : `as torres atiram ${String(perks.towerDamage)} de dano em cada ala (em vez de ${String(before.towerDamage)})`,
    );
  }
  if (extras.length > 0) {
    return `${warning}, ${joinList(extras)}`;
  }
  return perks.revealsRaidSize && !before.revealsRaidSize
    ? `${warning} e passa a dizer o tamanho da incursão`
    : warning;
}

/** Os tamanhos de incursão que a Paliçada do nível `level` trata do jeito `kind`, do menor ao maior. */
function sizesBy(
  level: number,
  kind: PalisadeOutcome['kind'],
  among: readonly RaidSizeId[] = RAID_SIZE_IDS,
): RaidSizeId[] {
  return among.filter((size) => palisadeAgainst(level, size).kind === kind);
}

/** "leves", "leves e médios". */
const sizeNames = (sizes: readonly RaidSizeId[]) =>
  joinList(sizes.map((size) => raidSizes[size].plural));

/** "mas com metade do estrago": o que sobra de um ataque maior do que a Paliçada segura. */
const breachText = () => `mas com ${shareText(rules.palisadeBreach)} do estrago`;

/**
 * O que a Paliçada faz em um nível, para o meio de uma frase: "segura ataques leves, sem perda
 * nem ferido; os médios passam, mas com metade do estrago". No último nível não sobra tamanho
 * que passe, e a frase acaba em "ferido".
 */
function holdsText(level: number): string {
  const holds = `segura ataques ${sizeNames(sizesBy(level, 'held'))}, sem perda nem ferido`;
  const breached = sizesBy(level, 'breached');
  return breached.length === 0
    ? holds
    : `${holds}; os ${sizeNames(breached)} passam, ${breachText()}`;
}

/**
 * O que o nível `level` da Paliçada acrescenta ao anterior, para o meio de uma frase: "passa a
 * segurar também os ataques médios, sem perda nem ferido". No primeiro nível é tudo o que a
 * Paliçada faz. `null` em um nível que o conteúdo não descreve.
 */
function palisadeGainText(level: number): string | null {
  if (rules.palisadeLevels[level - 1] === undefined) {
    return null;
  }
  const hp = wallHpPerWing(level);
  const hpBefore = wallHpPerWing(level - 1);
  if (level >= 3) {
    // Da Muralha de Pedra em diante o que muda é a vida de cada ala.
    return `cada ala da muralha passa a ter ${String(hp)} de vida (em vez de ${String(hpBefore)})`;
  }
  const before = new Set(sizesBy(level - 1, 'held'));
  const gained = sizesBy(level, 'held').filter((size) => !before.has(size));
  return before.size === 0 || gained.length === 0
    ? holdsText(level)
    : `passa a segurar também os ataques ${sizeNames(gained)}, sem perda nem ferido`;
}

/**
 * O que a obra da Paliçada muda, para ficar ao lado do custo. A construção: "Segura ataques
 * leves, sem perda nem ferido; os médios passam, mas com metade do estrago." A melhoria só diz
 * o que muda: "Passa a segurar também os ataques médios, sem perda nem ferido." `null` para os
 * outros edifícios e para um nível que o conteúdo não descreve.
 */
export function palisadeEffect(building: BuildingId, targetLevel: number): string | null {
  const gain = building === 'palisade' ? palisadeGainText(targetLevel) : null;
  return gain === null ? null : `${sentenceCase(gain)}.`;
}

/**
 * O que protege o feudo de um ataque hoje, e o que a próxima obra da Paliçada mudaria. Não
 * depende da Torre nem da Ameaça: só do nível da Paliçada. A frase fala de ataques pelo
 * tamanho, sem dizer de quem, e não promete o que esta versão não tem: nada danifica a
 * Paliçada, e o nível que segura hoje segura sempre.
 */
function wallView(state: GameState, timeScale: number): ThreatWallView {
  const noWalls = vowIsActive(state, 'noWalls');
  const level = palisadeLevel(state);
  const full = wallHpPerWing(level);
  const hpText = {} as Record<WingId, string>;
  for (const wing of WING_IDS) {
    hpText[wing] =
      level === 0
        ? `${wingLabels[wing]}: sem muralha.`
        : `${wingLabels[wing]}: ${String(state.settlement.wall.hp[wing])} de ${String(full)} de vida.`;
  }
  const quote = currentRepairQuote(state);
  const blocked = wallRepairBlocked(state);
  const missing =
    blocked === null ? missingResources(state, { stone: quote.stone, gold: quote.gold }) : null;
  const repair = state.settlement.wallRepair;
  const repairingInSeconds =
    repair === null ? null : realSecondsCeil(repair.untilMs - state.lastProcessedAt, timeScale);
  const seconds = realSecondsCeil(quote.durationMs, timeScale);
  const text =
    level === 0
      ? `Sem ${fence.label}, não há muralha para reparar.`
      : repairingInSeconds !== null
        ? `Os pedreiros estão na muralha: o reparo termina em ${durationText(repairingInSeconds)}, e as obras esperam por ele.`
        : quote.stone === 0 && quote.gold === 0 && wallMissingHp(state) === 0
          ? 'A muralha está inteira.'
          : `Reparar tudo custa ${String(quote.stone)} de pedra e ${String(quote.gold)} de ouro e leva ${durationText(seconds)}; as obras em curso esperam o reparo.`;
  return {
    levelLabel: noWalls
      ? vows.noWalls.label
      : level === 0
        ? `Sem ${fence.label}`
        : `${buildingLabelAt('palisade', level)} Nv${level}`,
    hpText,
    ...(level === 0
      ? {}
      : {
          wings: WING_IDS.map((wing) => ({
            wing,
            hp: state.settlement.wall.hp[wing],
            maxHp: full,
          })),
        }),
    repairOffer: {
      canRepair: blocked === null && missing === null,
      stone: quote.stone,
      gold: quote.gold,
      seconds,
      text,
      blockedText:
        blocked !== null
          ? blocked.message
          : missing !== null
            ? reject('INSUFFICIENT_RESOURCES', { missing }).message
            : null,
      repairingInSeconds,
    },
  };
}

function towerView(state: GameState): ThreatTowerView {
  const perks = watchtowerPerks(watchtowerLevel(state));
  const damage = perks === null ? null : towerDamageText(perks);
  return {
    damageText: damage === null ? null : `${sentenceCase(damage)}.`,
    revealsComposition: perks?.composition ?? 'none',
  };
}

function defenseView(state: GameState, timeScale: number): ThreatDefenseView {
  const level = palisadeLevel(state);
  const noWalls = vowIsActive(state, 'noWalls');
  const atCeiling = state.settlement.buildings.palisade >= fence.maxLevel;
  const built = () => `${buildingLabelAt('palisade', level)} Nv${level}: ${holdsText(level)}.`;
  const gain = noWalls || atCeiling ? null : palisadeGainText(level + 1);
  return {
    building: 'palisade',
    palisadeLevel: level,
    text: noWalls
      ? vowTexts.noWallsDefense
      : level === 0
        ? `Sem ${fence.label}, nada segura um ataque.`
        : built(),
    next:
      gain === null ? null : `${buildingLabelAt('palisade', level + 1)} Nv${level + 1}: ${gain}.`,
    wall: wallView(state, timeScale),
    tower: towerView(state),
  };
}

/**
 * A Paliçada que a incursão vai encontrar: o nível de hoje ou, com uma obra dela em curso que
 * termina até o instante do ataque, o nível dessa obra (as obras concluídas vêm antes da
 * incursão no mesmo instante). `work` diz se há obra e se ela chega a tempo.
 */
function palisadeAtRaid(
  state: GameState,
  raidAtMs: number,
): { level: number; work: 'none' | 'inTime' | 'late'; vowBlocked?: boolean } {
  if (vowIsActive(state, 'noWalls', raidAtMs)) return { level: 0, work: 'none', vowBlocked: true };
  const underway = constructionOf(state, 'palisade');
  if (underway === null) {
    return { level: state.settlement.buildings.palisade, work: 'none' };
  }
  return underway.finishesAtMs <= raidAtMs
    ? { level: underway.targetLevel, work: 'inTime' }
    : { level: state.settlement.buildings.palisade, work: 'late' };
}

/**
 * O que a Paliçada faz à incursão que vem, entre os tamanhos que ela pode ter: o único que os
 * vigias contaram, ou todos, enquanto a Torre não distingue. Com todos, a frase só depende do
 * nível da Paliçada, e por isso não conta o tamanho a quem não o vê.
 *
 * Quem recebe o aviso e manda erguer a Paliçada precisa saber se dá tempo: com a obra em
 * curso, a frase conta o nível com que o ataque vai encontrá-la ("que fica pronta a tempo") ou
 * diz que a obra só termina depois dele.
 */
function incomingDefenseText(
  { level, work, vowBlocked }: ReturnType<typeof palisadeAtRaid>,
  sizes: readonly RaidSizeId[],
): string {
  if (vowBlocked) return vowTexts.noWallsDefense;
  const late = work === 'late' ? ' A obra em curso só termina depois dele.' : '';
  if (level === 0) {
    return `Sem ${fence.label}, nada segura este ataque.${late}`;
  }
  const built = `${sentenceCase(fence.article)} ${fence.label} Nv${level}`;
  const name = work === 'inTime' ? `${built}, que fica pronta a tempo,` : built;
  const held = sizesBy(level, 'held', sizes);
  const breached = sizes.filter((size) => !held.includes(size));
  if (breached.length === 0) {
    return `${name} segura este ataque: sem perda nem ferido.${late}`;
  }
  if (held.length === 0) {
    return `${name} não segura um ataque deste tamanho: ele passa, ${breachText()}.${late}`;
  }
  return `${name} segura este ataque se ele for dos ${sizeNames(held)}; se for dos ${sizeNames(
    breached,
  )}, ele passa, ${breachText()}.${late}`;
}

/** "comida e madeira": os recursos que um ataque leva, para o meio da frase. */
const lootNames = (enemy: EnemyId, size: RaidSizeId) =>
  joinList(
    raids.damage[enemy][size].resources.map((resource) =>
      balance.resources[resource].label.toLowerCase(),
    ),
  );

/** "10%": a parte do estoque que um ataque leva. */
const lossPercent = (enemy: EnemyId, size: RaidSizeId) => {
  const { num, den } = raids.damage[enemy][size].lossRatio;
  return `${decimal((num * 100) / den)}%`;
};

const injuredOf = (enemy: EnemyId, size: RaidSizeId) =>
  plural(raids.damage[enemy][size].injuries, 'aldeão', 'aldeões');

/**
 * O que a incursão que vem custa a um feudo sem defesa, para ficar ao lado do que a Paliçada
 * faz a ela. Com o tamanho à vista, a conta sai com o estoque de agora: "Sem defesa, uma
 * matilha grande leva 15% do estoque de comida e madeira (hoje, 48 de comida e 45 de madeira)
 * e fere 2 aldeões, que ficam 40 min sem trabalhar." Sem o tamanho, diz o que cada um custa, e
 * não o revela.
 */
function incomingCostText(
  state: GameState,
  enemy: EnemyId,
  sizes: readonly RaidSizeId[],
  timeScale: number,
  injures: boolean,
): string {
  const rest = real(raids.injuryMs, timeScale);
  const [only] = sizes;
  if (!injures) {
    // As do roteiro da guerra que não ferem (D-39): só o estoque.
    if (sizes.length === 1 && only !== undefined) {
      return (
        `Sem defesa, ${enemies[enemy].sizes[only]} leva ${lossPercent(enemy, only)} do estoque de ` +
        `${lootNames(enemy, only)} e não fere ninguém.`
      );
    }
    const each = sizes.map(
      (size) =>
        `um ataque dos ${raidSizes[size].plural} leva ${lossPercent(enemy, size)} do estoque de ` +
        `${lootNames(enemy, size)}`,
    );
    return `Sem defesa, ${each.join('; ')}. Esta incursão não fere ninguém.`;
  }
  if (sizes.length === 1 && only !== undefined) {
    const damage = raids.damage[enemy][only];
    const { num, den } = damage.lossRatio;
    const today = joinList(
      damage.resources.map((resource) => {
        const taken = Math.floor((state.settlement.resources[resource] * num) / den);
        return `${decimal(taken / MILLI, 1)} de ${balance.resources[resource].label.toLowerCase()}`;
      }),
    );
    const idle = damage.injuries === 1 ? 'que fica' : 'que ficam';
    return (
      `Sem defesa, ${enemies[enemy].sizes[only]} leva ${lossPercent(enemy, only)} do estoque de ` +
      `${lootNames(enemy, only)} (hoje, ${today}) e fere ${injuredOf(enemy, only)}, ${idle} ${rest} sem trabalhar.`
    );
  }
  const each = sizes.map(
    (size) =>
      `um ataque dos ${raidSizes[size].plural} leva ${lossPercent(enemy, size)} do estoque de ` +
      `${lootNames(enemy, size)} e fere ${injuredOf(enemy, size)}`,
  );
  return `Sem defesa, ${each.join('; ')}. Quem se fere fica ${rest} sem trabalhar.`;
}

/**
 * O que cada tamanho de incursão custa a um feudo sem defesa, um por linha, e o que fica depois:
 * "Ataques leves: levam 10% do estoque de comida e madeira e ferem 1 aldeão." A última linha
 * diz quanto dura o ferimento e o que a moral perde. Vazio sem quem ataque.
 */
function raidCostsView(state: GameState, timeScale: number): string[] {
  // Com o Covil limpo ainda há o que dizer do ataque: os lobos descem a serra no outono.
  const enemy = prowlingEnemy(state) ?? Object.values(rules.seasonEnemy)[0] ?? null;
  if (enemy === null) {
    return [];
  }
  const days = plural(raids.moraleLossDays, 'dia de jogo', 'dias de jogo');
  return [
    ...RAID_SIZE_IDS.map(
      (size) =>
        `Ataques ${raidSizes[size].plural}: levam ${lossPercent(enemy, size)} do estoque de ` +
        `${lootNames(enemy, size)} e ferem ${injuredOf(enemy, size)}.`,
    ),
    `Quem se fere fica ${real(raids.injuryMs, timeScale)} sem trabalhar e volta ao ofício sozinho. ` +
      `Um ataque com perdas tira ${Math.abs(raids.moraleOnLosses)} da moral por ${days} ` +
      `(${real(raids.moraleLossDays * DAY_MS, timeScale)}).`,
  ];
}

/**
 * A regra das incursões por Ameaça, para quem a vê: a chance de a próxima virada do dia marcar
 * uma (com a Ameaça que essa virada vai dar), o prazo até ela chegar, o tamanho que a Ameaça
 * traz e a queda que toda incursão provoca. Com uma incursão à vista a chance é zero: só há uma
 * a caminho por vez. A frase não conta o que os vigias ainda não viram: a chance é a de "se não
 * houver outra a caminho".
 */
function raidRiskView(
  nextLevel: number,
  incoming: ThreatIncomingView | null,
  timeScale: number,
): { chancePercent: number; text: string } {
  const lead = real(rules.raidLeadMs, timeScale);
  const drop = `Toda incursão, repelida ou sofrida, baixa a Ameaça em ${rules.raidDrop}.`;
  if (incoming !== null) {
    return {
      chancePercent: 0,
      text: `Há uma incursão a caminho, e só há uma por vez: nenhuma outra é marcada até ela chegar. ${drop}`,
    };
  }
  const chancePercent = raidChancePercent(nextLevel);
  const rule = `a chance é o que a Ameaça passa de ${rules.raidChanceAbove}, em %`;
  if (chancePercent === 0) {
    return {
      chancePercent,
      text:
        `Com a Ameaça em ${rules.raidChanceAbove} ou menos, nenhuma incursão é marcada. Acima disso, ` +
        `cada virada do dia pode marcar uma (${rule}), e ela chega ${lead} depois. ${drop}`,
    };
  }
  const size = raidSizes[raidSizeAt(nextLevel)].plural;
  const others = RAID_SIZE_IDS.filter((id) => id !== raidSizeAt(nextLevel))
    .map((id) => raidSizes[id].plural)
    .join(', ');
  const sizes =
    nextLevel >= rules.mediumRaidAbove
      ? `Com a Ameaça em ${rules.mediumRaidAbove} ou mais, o ataque é dos ${size}; abaixo disso, dos ${others}.`
      : `Com a Ameaça abaixo de ${rules.mediumRaidAbove}, o ataque é dos ${size}; a partir daí, dos ${others}.`;
  return {
    chancePercent,
    text:
      `Se não houver outra a caminho, a próxima virada do dia tem ${chancePercent}% de chance de marcar uma incursão ` +
      `(${rule}); ela chega ${lead} depois. ${sizes} ${drop}`,
  };
}

/**
 * A incursão marcada que os vigias já avistaram: a primeira a chegar, se o prazo dela já está
 * dentro da antecedência que o nível da Torre dá, em tempo real, no ritmo da partida, ou se o
 * alarme dela já soou (`announcedAtMs`). Em repouso as duas coisas coincidem; a segunda existe
 * para a partida que foi anunciada com a antecedência de antes da mudança (ADR 0016, item 4):
 * uma incursão anunciada continua à vista. `null` sem Torre e sem incursão à vista.
 */

/**
 * A incursão que os vigias já avistaram (`sightedRaid`), em frases. O tamanho só sai com a Torre
 * que o distingue.
 */
function incomingView(state: GameState, timeScale: number): ThreatIncomingView | null {
  const perks = watchtowerPerks(watchtowerLevel(state));
  const raid = sightedRaid(state);
  if (perks === null || raid === null) {
    return null;
  }
  const now = state.lastProcessedAt;
  const enemy = enemies[raid.enemy];
  const enemyLabel = sentenceCase(enemy.label);
  const sizeText = perks.revealsRaidSize ? bandText(raid.enemy, raid.size) : null;
  // Os tamanhos que a incursão pode ter, para quem olha da Torre: o que os vigias contaram, ou
  // todos, enquanto ela não distingue.
  const sizes: readonly RaidSizeId[] = perks.revealsRaidSize
    ? [legacySize(raid.size)]
    : RAID_SIZE_IDS;
  const exposedOutpost = farthestActiveOutpost(state);
  return {
    enemy: raid.enemy,
    size: perks.revealsRaidSize ? raid.size : null,
    enemyLabel,
    inSeconds: realSecondsCeil(raid.atMs - now, timeScale),
    sizeText,
    text:
      sizeText === null
        ? `${enemyLabel} a caminho. Daqui os vigias ainda não distinguem quantos são.`
        : `${enemyLabel} a caminho. Os vigias contam ${sizeText}.`,
    costText: incomingCostText(state, raid.enemy, sizes, timeScale, raidInjures(raid)),
    // Sem o tamanho à vista, a frase cobre todos: o que a Paliçada segura não o denuncia.
    defenseText: incomingDefenseText(palisadeAtRaid(state, raid.atMs), sizes),
    compositionText: incomingCompositionText(
      raid,
      state.council.bonuses.revealedRaidId === raid.id ? { ...perks, composition: 'exact' } : perks,
    ),
    ...(exposedOutpost === null
      ? {}
      : {
          outpostRiskText: fillText(mapTexts.incomingOutpostRisk, {
            lugar: privateOutpostPlace(state, exposedOutpost.hex),
          }),
        }),
  };
}

/**
 * O que os vigias dizem do exército da incursão (V4E-T2.5; GDD §8.2; `watchtowerLevels[]
 * .composition`), e **só isso sai na visão**: nada nos níveis 1 e 2; os tipos de inimigo no 3;
 * quantos vêm por ala, arredondados conforme o conteúdo, no 4; a composição exata, posto a posto,
 * no 5. A composição sai da marcada ou, sem ela, da composição-base da estação: a mesma que vai lutar.
 */
function incomingCompositionText(raid: ScheduledRaid, perks: WatchtowerLevelDef): string | null {
  if (perks.composition === 'none') {
    return null;
  }
  const posts = raid.composition ?? baseRaidComposition(raid.size, seasonAt(raid.atMs).id);
  if (perks.composition === 'archetypes') {
    const kinds: string[] = [];
    for (const post of posts) {
      const label = hordeUnits[post.unit].pluralLabel;
      if (!kinds.includes(label)) {
        kinds.push(label);
      }
    }
    return `Os vigias distinguem ${joinList(kinds)}.`;
  }
  if (perks.composition === 'approximate') {
    const step = balance.threat.approximateRoundTo;
    const parts = WING_IDS.flatMap((wing) => {
      const total = posts
        .filter((post) => post.wing === wing)
        .reduce((sum, post) => sum + post.count, 0);
      if (total === 0) {
        return [];
      }
      const rounded = Math.max(step, Math.round(total / step) * step);
      return [`cerca de ${String(rounded)} contra ${wingPhrases[wing]}`];
    });
    return `Os vigias contam ${joinList(parts)}.`;
  }
  const parts = posts.map(
    (post) =>
      `${String(post.count)} ${post.count === 1 ? hordeUnits[post.unit].label.toLowerCase() : hordeUnits[post.unit].pluralLabel} na ${lineLabels[post.line].toLowerCase()} contra ${wingPhrases[post.wing]}`,
  );
  return `Os vigias contam ${joinList(parts)}.`;
}

/**
 * O que a próxima virada do dia faz à Ameaça, como a visão o promete: a subida e, com uma
 * incursão à vista que chega até lá, a queda dela (achado 2 da revisão das Fases D e E). Toda
 * incursão chega em uma virada de dia e o aviso da Torre é de no máximo um dia de jogo: a que
 * está à vista chega **nessa** virada, que sobe primeiro e cai depois (a virada vem antes da
 * incursão no mesmo instante). Um retrato montado à mão pode pôr a incursão antes da virada:
 * aí ela cai primeiro e a virada sobe depois. A incursão que os vigias ainda não viram não
 * entra: a névoa vale também para a previsão.
 *
 * `before` é a Ameaça que a subida encontra, `risen` a de depois da subida (com o limite) e
 * `nextLevel` a de depois da virada inteira. `dropped` diz se a incursão entrou na conta, e
 * `floored`, se a queda parou no zero.
 */
type TurnForecast = {
  before: number;
  risen: number;
  nextLevel: number;
  dropped: boolean;
  floored: boolean;
};

function nextTurnForecast(state: GameState, turn: number, rise: number): TurnForecast {
  const level = state.map.threat;
  const raid = sightedRaid(state);
  const lands = raid !== null && raid.atMs <= turn;
  const fall = (from: number) => Math.max(0, from - rules.raidDrop);
  const climb = (from: number) => Math.min(rules.max, from + rise);
  if (!lands) {
    const risen = climb(level);
    return { before: level, risen, nextLevel: risen, dropped: false, floored: false };
  }
  if (raid.atMs < turn) {
    const before = fall(level);
    const risen = climb(before);
    return { before, risen, nextLevel: risen, dropped: true, floored: level < rules.raidDrop };
  }
  const risen = climb(level);
  return {
    before: level,
    risen,
    nextLevel: fall(risen),
    dropped: true,
    floored: risen < rules.raidDrop,
  };
}

/**
 * A tendência, em uma frase: "Sobe 5 a cada dia de jogo (40 min): na próxima virada, vai de 45
 * para 50." Com a incursão à vista, a frase conta as duas coisas: "Sobe 5 a cada dia de jogo
 * (40 min), e a incursão à vista a faz cair 35: na próxima virada, vai de 70 para 40."
 */
function trendText(level: number, rise: number, forecast: TurnForecast, day: string): string {
  const { before, risen, nextLevel, dropped, floored } = forecast;
  const capped = risen - before < rise ? ', até o máximo' : '';
  const going = `na próxima virada, vai de ${level} para ${nextLevel}.`;
  if (!dropped) {
    if (level >= rules.max) {
      return 'Está no máximo: não sobe mais.';
    }
    return rise === 0 ? 'Nada a faz subir hoje.' : `Sobe ${rise} ${day}${capped}: ${going}`;
  }
  const fall = `a incursão à vista a faz cair ${floored ? 'até zero' : String(rules.raidDrop)}`;
  if (before >= rules.max) {
    return `Está no máximo, e ${fall}: ${going}`;
  }
  if (rise === 0) {
    return `Nada a faz subir hoje, e ${fall}: ${going}`;
  }
  return `Sobe ${rise} ${day}${capped}, e ${fall}: ${going}`;
}

/**
 * O que o jogador sabe por ter feito (ADR 0018, decisão 14): o tile que uma expedição dele
 * limpou está limpo até a virada do ano. Não diz o número da Ameaça: vale com e sem Torre.
 */
function clearedText(state: GameState): string | null {
  const sentences = clearedTiles(state).flatMap((tileId) => {
    const place = tileWithArticle(state, tileId);
    return place === null
      ? []
      : [sentenceCase(fillText(expeditionTexts.tileCleared, { lugar: place }))];
  });
  return sentences.length === 0 ? null : sentences.join(' ');
}

export function threatView(state: GameState, timeScale: number): ThreatView {
  const watchtower = watchtowerView(state);
  const defense = defenseView(state, timeScale);
  if (!isThreatWatched(state)) {
    return {
      known: false,
      text: `Sem uma ${tower.label}, ninguém sabe o que ronda o feudo.`,
      incoming: null,
      clearedText: clearedText(state),
      watchtower,
      defense,
    };
  }
  const now = state.lastProcessedAt;
  const turn = nextDayBoundary(now);
  const level = state.map.threat;
  const sources = threatSources(state, turn);
  const rise = sources.reduce((sum, source) => sum + source.amount, 0);
  const day = `a cada dia de jogo (${real(DAY_MS, timeScale)})`;
  const { tiles } = state.map;
  const incoming = incomingView(state, timeScale);
  const forecast = nextTurnForecast(state, turn, rise);
  const { nextLevel } = forecast;
  // Sem quem ataque (o Covil limpo, fora do outono), a virada do dia não sorteia incursão.
  const prowled = raidingEnemy(state, turn) !== null;
  const risk =
    prowled || incoming !== null
      ? raidRiskView(forecast.risen, incoming, timeScale)
      : { chancePercent: 0, text: clearedText(state) ?? '' };

  return {
    known: true,
    text: `Ameaça ${level} de ${rules.max}.`,
    level,
    max: rules.max,
    risePerDay: forecast.risen - forecast.before,
    nextLevel,
    nextRiseInSeconds: realSecondsCeil(turn - now, timeScale),
    trend: trendText(level, rise, forecast, day),
    sources: sources.map((source) =>
      source.kind === 'tile'
        ? `+${source.amount}/dia: ${tileTypes[source.type].label}`
        : `+${source.amount}/dia: ${source.season.label.toLowerCase()}`,
    ),
    tiles: Object.keys(tiles)
      .sort()
      .flatMap((id) => {
        const tile = tiles[id];
        return tile === undefined
          ? []
          : [{ id, label: tileTypes[tile.type].label, active: tile.threatActive }];
      }),
    raidChancePercent: risk.chancePercent,
    raidRisk: risk.text,
    raidCosts: raidCostsView(state, timeScale),
    incoming,
    clearedText: clearedText(state),
    watchtower,
    defense,
  };
}
