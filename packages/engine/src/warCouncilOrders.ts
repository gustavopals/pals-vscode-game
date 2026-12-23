import { heroCaptureRule } from './vows';
import { battleRelicModifiers } from './relics';
import {
  balance,
  hordeBaseMix,
  hordeUnits,
  hordeWaves,
  hordeWaveMix,
  HORDE_UNIT_IDS,
  LINE_IDS,
  siegeTexts,
  WING_IDS,
  warRaids,
  type HordeUnitId,
  type LineId,
  type UnitId,
  type WingId,
} from '@lotg/content';

import { availableUnits } from './campaign';
import { barracksLevel, barracksRequiresText } from './army';
import type { BattleCommanderInput, BattlePosts } from './battle';
import { emit } from './chronicle';
import { companyInput } from './company';
import { ditchesAt } from './customs';
import { placeCompany } from './raidArmy';
import { seasonAt } from './clock';
import { findFormation, nominationReason, postEntries } from './formations';
import { hashText } from './hash';
import { siegeRulesApply } from './hordePlan';
import { reject } from './rejections';
import { raidSizeAt, sightedRaid, watchtowerLevel, watchtowerPerks } from './threat';
import { baseRaidComposition } from './raidArmy';
import { wallForBattle } from './wallRepair';
import type { Formation, GameEvent, GameState, Rejection, SiegeWaveNumber } from './types';
import { previewBattle, type EnemyGuessPosts, type PreviewInput } from './warCouncil';

/**
 * A ordem do Conselho de Guerra (GDD §10.5; ADR 0019, decisão 10; V4D-T2.2 e V4G-T2.10) e as
 * contas de estado que a alimentam. A prévia em si (`warCouncil.ts`) não recebe o estado: este
 * arquivo monta a entrada dela a partir do estado, e é só ele que grava `army.preview`.
 */

/** Presságios públicos da versão atual sobre uma onda do Cerco; exclui os vagos. */
export function wavePublicOmens(state: GameState, wave: SiegeWaveNumber) {
  if (state.horde.wavePlan === null) {
    return [];
  }
  return state.horde.omens.filter(
    (omen) =>
      omen.clarity !== 'vague' &&
      omen.wave === wave &&
      omen.revision === state.horde.wavePlan?.revision,
  );
}

/** O que o jogador pode saber de uma onda do Cerco: só os presságios não vagos da revisão atual. */
function publicWaveKnowledge(state: GameState, wave: SiegeWaveNumber): EnemyGuessPosts {
  const enemy: EnemyGuessPosts = {
    left: { front: null, back: null },
    center: { front: null, back: null },
    right: { front: null, back: null },
  };
  const omens = wavePublicOmens(state, wave);
  if (omens.length === 0) {
    return enemy;
  }
  const exact = [...omens].reverse().find((omen) => omen.clarity === 'exact');
  if (exact !== undefined) {
    for (const post of exact.reveals) {
      enemy[post.wing][post.line] = { kind: 'known', unit: post.unit, count: post.count };
    }
    return enemy;
  }
  for (const omen of omens) {
    for (const post of omen.reveals) {
      enemy[post.wing][post.line] = {
        kind: 'approximate',
        unit: post.unit,
        count: post.count,
      };
    }
  }
  return enemy;
}

/**
 * A impressão digital de uma prévia (V4D-T5): o conteúdo da formação (postos e comandantes, sem o
 * nome), os soldados que o feudo tem em cada unidade que ela usa e o nível da Torre de Vigia.
 * É o que a prévia guarda para a visão saber que ela envelheceu (`previewStale`): renomear não
 * envelhece, mas dispensar ou treinar soldados, mudar a formação ou erguer a Torre, sim.
 */
export function formationSignature(
  state: GameState,
  formation: Formation,
  siegeWave?: SiegeWaveNumber,
): number {
  const used = [
    ...new Set(postEntries(formation).flatMap(({ post }) => (post === null ? [] : [post.unit]))),
  ].sort();
  return hashText(
    JSON.stringify([
      WING_IDS.map((wing) =>
        LINE_IDS.map((line) => {
          const post = formation.posts[wing][line];
          return post === null ? null : [post.unit, post.count];
        }),
      ),
      WING_IDS.map((wing) => formation.commanders[wing]),
      used.map((unit) => [unit, availableUnits(state)[unit]]),
      ...(Object.keys(battleRelicModifiers(state, siegeWave !== undefined)).length === 0
        ? []
        : [battleRelicModifiers(state, siegeWave !== undefined)]),
      ...(ditchesAt(state, siegeWave) ? ['valas'] : []),
      ...(siegeWave === undefined || companyInput(state) === null
        ? []
        : [['companhia', companyInput(state)]]),
      watchtowerLevel(state),
      WING_IDS.map((wing) => state.settlement.wall.hp[wing]),
      siegeWave === undefined
        ? publicEnemyKnowledge(state)
        : [siegeWave, publicWaveKnowledge(state, siegeWave)],
      ...(state.army.campaign === null
        ? []
        : [Object.values(state.army.campaign.formation.commanders)]),
    ]),
  );
}

/**
 * Os postos que o feudo preenche hoje: a formação é um plano, e a prévia (como a batalha) lança
 * os soldados que há, posto a posto, na ordem fixa dos postos; o posto sem ninguém fica vazio.
 */
function filledPosts(
  state: GameState,
  formation: Formation,
  siegeWave?: SiegeWaveNumber,
): BattlePosts<UnitId> {
  const left = availableUnits(state);
  const posts = {} as BattlePosts<UnitId>;
  for (const wing of WING_IDS) {
    posts[wing] = { front: null, back: null };
  }
  for (const { wing, line, post } of postEntries(formation)) {
    if (post === null) {
      continue;
    }
    const count = Math.min(post.count, left[post.unit]);
    if (count > 0) {
      left[post.unit] -= count;
      posts[wing][line] = { unit: post.unit, count };
    }
  }
  const company = siegeWave === undefined ? null : companyInput(state);
  if (company !== null) placeCompany(posts, company);
  return posts;
}

/**
 * O inimigo que a prévia supõe (V4D-T2.1; pendência D-6): nada da Horda é conhecido ainda (a
 * Horda é da Fase E), então todo posto é desconhecido, com a quantidade tirada do total da
 * incursão que a Ameaça marca (`previewEnemy.units`) e da parte de cada posto.
 */
function estimatedEnemy(state: GameState): EnemyGuessPosts {
  const { units: totals, shares } = balance.battle.previewEnemy;
  // Sem Torre de Vigia o jogador não vê a Ameaça: a prévia não a lê e supõe a incursão leve.
  const total = totals[watchtowerLevel(state) > 0 ? raidSizeAt(state.map.threat) : 'light'];
  const guess = (wing: WingId, line: LineId) => {
    const share = shares[wing][line];
    return share === 0
      ? null
      : { kind: 'unknown' as const, count: Math.max(1, Math.floor((total * share) / 100)) };
  };
  return {
    left: { front: guess('left', 'front'), back: guess('left', 'back') },
    center: { front: guess('center', 'front'), back: guess('center', 'back') },
    right: { front: guess('right', 'front'), back: guess('right', 'back') },
  };
}

/** Informação pública para a prévia; não lê a memória nem a preparação escondida da Horda. */
function publicEnemyKnowledge(state: GameState): {
  enemy: EnemyGuessPosts;
  mix?: Partial<Record<HordeUnitId, number>>;
} {
  const enemy = estimatedEnemy(state);
  const perks = watchtowerPerks(watchtowerLevel(state));
  const now = state.lastProcessedAt;
  const sighted = sightedRaid(state);
  // A carta torna a composição pública também para a prévia, como no aviso da incursão.
  const clarity =
    sighted !== null && state.council.bonuses.revealedRaidId === sighted.id
      ? 'exact'
      : (perks?.composition ?? 'none');
  if (sighted !== null && clarity !== 'none') {
    const posts =
      sighted.composition ?? baseRaidComposition(sighted.size, seasonAt(sighted.atMs).id);
    if (clarity === 'exact') {
      for (const wing of WING_IDS) for (const line of LINE_IDS) enemy[wing][line] = null;
      for (const post of posts)
        enemy[post.wing][post.line] = { kind: 'known', unit: post.unit, count: post.count };
      return { enemy };
    }
    // No Nv3 os tipos são públicos, mas o posto e a contagem de cada tipo continuam escondidos.
    const mix = Object.fromEntries(
      HORDE_UNIT_IDS.filter((unit) => posts.some((post) => post.unit === unit)).map((unit) => [
        unit,
        hordeBaseMix[seasonAt(now).id][unit] ?? 1,
      ]),
    );
    if (!Object.keys(mix).some((unit) => hordeUnits[unit as HordeUnitId].line === 'back')) {
      for (const wing of WING_IDS) {
        const count = (enemy[wing].front?.count ?? 0) + (enemy[wing].back?.count ?? 0);
        enemy[wing].front = count > 0 ? { kind: 'unknown', count } : null;
        enemy[wing].back = null;
      }
    }
    if (clarity === 'approximate') {
      for (const wing of WING_IDS) {
        const total = posts
          .filter((post) => post.wing === wing)
          .reduce((sum, post) => sum + post.count, 0);
        const rounded =
          total === 0
            ? 0
            : Math.max(
                balance.omens.roundTo,
                Math.round(total / balance.omens.roundTo) * balance.omens.roundTo,
              );
        const shares = warRaids.postShares[wing];
        const hasBack = Object.keys(mix).some(
          (unit) => hordeUnits[unit as HordeUnitId].line === 'back',
        );
        const back = hasBack
          ? Math.floor((rounded * shares.back) / (shares.front + shares.back))
          : 0;
        enemy[wing].front = rounded - back > 0 ? { kind: 'unknown', count: rounded - back } : null;
        enemy[wing].back = back > 0 ? { kind: 'unknown', count: back } : null;
      }
    }
    return { enemy, mix };
  }
  // Os presságios falam das ondas do Cerco, não da próxima incursão comum: a prévia de uma
  // incursão não os usa (revisão da V4E-T3, pendência D-45b). Eles valerão para a prévia de uma
  // onda, na Fase G.
  // O relatório é história conhecida, não uma promessa de que a próxima tropa será igual.
  const report = state.army.reports[state.army.reports.length - 1];
  const mix: Partial<Record<HordeUnitId, number>> = {};
  for (const post of report?.casualties ?? []) {
    if (post.owner === 'horde') {
      const unit = post.unit as HordeUnitId;
      mix[unit] = (mix[unit] ?? 0) + post.start;
    }
  }
  return Object.keys(mix).length > 0 ? { enemy, mix } : { enemy };
}

/** O que `previewBattle` recebe para uma formação do feudo, no estado de agora. */
export function previewInputFor(
  state: GameState,
  formation: Formation,
  siegeWave?: SiegeWaveNumber,
): PreviewInput {
  const commanders = {} as Record<WingId, BattleCommanderInput | null>;
  for (const wing of WING_IDS) {
    const hero = state.guild.heroes.find((entry) => entry.id === formation.commanders[wing]);
    commanders[wing] =
      hero === undefined || nominationReason(hero) !== null
        ? null
        : { heroId: hero.id, heroClass: hero.classId };
  }
  return {
    ...battleRelicModifiers(state, siegeWave !== undefined),
    ...(ditchesAt(state, siegeWave) ? { ditches: true as const } : {}),
    seed: state.seed,
    formationId: formation.id,
    season: seasonAt(state.lastProcessedAt).id,
    mode: 'defense',
    player: { posts: filledPosts(state, formation, siegeWave), commanders },
    ...(siegeWave === undefined
      ? publicEnemyKnowledge(state)
      : { enemy: publicWaveKnowledge(state, siegeWave) }),
    ...(siegeWave !== undefined && state.clock.year >= 2
      ? {
          mix: hordeWaveMix(
            hordeWaves.find((wave) => wave.number === siegeWave)!,
            state.clock.year,
          ),
          ...(siegeRulesApply(state, state.clock.year) ? { wavePlaces: true as const } : {}),
        }
      : {}),
    // A muralha como está agora, ala por ala (V4E-T1): a ala derrubada entra sem muralha.
    wall: wallForBattle(state),
    watchtowerLevel: watchtowerLevel(state),
    heroCapture: heroCaptureRule(state),
  };
}

/**
 * A ordem de simular (`simulateBattle { formationId, siegeWave? }`): roda as 200 batalhas da prévia
 * com o gerador próprio dela (`previewBattle`, que nunca toca `state.rng`), grava `army.preview`
 * no lugar da anterior e conta em `stats.battlesSimulated`. Não sorteia no fluxo do estado e não
 * cria entidade. As recusas, nesta ordem: a formação que não existe, o Quartel que falta e a onda
 * fora de `1..3`.
 */
export function simulateBattle(
  draft: GameState,
  formationId: unknown,
  nowMs: number,
  events: GameEvent[],
  siegeWave?: unknown,
): Rejection | null {
  const formation = findFormation(draft, formationId);
  if (formation === undefined) {
    return reject('FORMATION_NOT_FOUND');
  }
  if (barracksLevel(draft) === 0) {
    return reject('BARRACKS_REQUIRED', { note: barracksRequiresText(draft) });
  }
  if (siegeWave !== undefined && ![1, 2, 3].includes(siegeWave as number)) {
    return { code: 'INVALID_WAVE', message: siegeTexts.invalidWave };
  }
  const wave = siegeWave as SiegeWaveNumber | undefined;
  const result = previewBattle(previewInputFor(draft, formation, wave));
  draft.army.preview = {
    formationId: formation.id,
    ...(wave === undefined ? {} : { siegeWave: wave }),
    atMs: nowMs,
    signature: formationSignature(draft, formation, wave),
    runs: result.runs,
    wins: result.wins,
    glorious: result.glorious,
    losses: result.losses,
    risk:
      result.risk === null
        ? null
        : { factor: result.risk.factor, wing: result.risk.wing, amount: result.risk.amount },
    expectedLosses: result.expectedLosses.map((post) => ({ ...post })),
    enemy: result.enemy.map((post) => ({ ...post })),
  };
  draft.stats.battlesSimulated = (draft.stats.battlesSimulated ?? 0) + 1;
  emit(
    events,
    draft,
    nowMs,
    'battleSimulated',
    {
      formationId: formation.id,
      ...(wave === undefined ? {} : { siegeWave: wave }),
      wins: result.wins,
      glorious: result.glorious,
      losses: result.losses,
    },
    { formacao: formation.name },
  );
  return null;
}
