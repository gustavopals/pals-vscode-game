import { showCustom } from './customNews';
import { fakeFires, hordeCunning } from './vows';
import { relicIsActive } from './relics';
import { academyRules, relics } from '@lotg/content';
import {
  balance,
  hordeTiles,
  hordeUnits,
  hordeWaves,
  hordeWaveMix,
  HORDE_UNIT_IDS,
  LINE_IDS,
  omenTexts,
  siegeWaveYearFactor,
  siegeWaveGrowthFactor,
  waveUnitCount,
  UNIT_IDS,
  WING_IDS,
  warRaids,
  type HordeUnitId,
  type HordeWaveDef,
} from '@lotg/content';

import { emit } from './chronicle';
import { dayIndex, seasonAt, yearOf } from './clock';
import {
  compositionWeights,
  omenChancePercent,
  omenClarity,
  omenText,
  summarizeFormation,
  type SeenPost,
} from './hordeMind';
import { chance, nextInt } from './random';
import { syncSiegeWaves } from './siege';
import { watchtowerLevel } from './threat';
import type { GameEvent, GameState, ScheduledRaid } from './types';

type Post = NonNullable<ScheduledRaid['composition']>[number];
type Wave = NonNullable<GameState['horde']['wavePlan']>['waves'][number];

/** O ano de regra da guerra (ADR 0026): o Ano 1 nunca muda, e quem migrou espera a virada. */
export const siegeRulesApply = (state: GameState, year: number) =>
  year >= Math.max(2, state.rules.siege);

/** Passos de +10%: os anos anteriores ou, onde a dificuldade diz, os Cercos vencidos neles. */
function growthSteps(state: GameState, year: number): number {
  const { siegeGrowth } = balance.difficulties[state.settings.difficulty];
  if (siegeGrowth === 'years' || !siegeRulesApply(state, year)) return year - 1;
  // Ano a ano, e não `siegesWon`: o Cerco vencido neste inverno só conta no próximo.
  return Array.from(
    { length: year - 1 },
    (_, index) => state.stats[`siegeResult:${index + 1}`],
  ).filter((result) => (result ?? 0) > 0).length;
}

const planYearOf = (draft: GameState, year?: number) =>
  year ?? draft.horde.wavePlan?.year ?? draft.siege?.year ?? yearOf(draft.lastProcessedAt);

/** Lugares de base por posto, sem sorteio; compartilhados pela geração e pela sabotagem. */
function baseWaveLayout(draft: GameState, def: HordeWaveDef, year?: number) {
  const { num, den } = balance.difficulties[draft.settings.difficulty].siegeFactor;
  const planYear = planYearOf(draft, year);
  const yearFactor = siegeWaveYearFactor(planYear);
  const baseCount = Math.floor((def.baseCount * yearFactor.num) / yearFactor.den);
  const growth = siegeWaveGrowthFactor(growthSteps(draft, planYear));
  const grown = Math.floor((baseCount * growth.num) / growth.den);
  const count = Math.floor((grown * num) / den);
  const remaining = count - def.fixed.filter((p) => !p.extra).reduce((sum, p) => sum + p.count, 0);
  const hasBack = HORDE_UNIT_IDS.some(
    (unit) => hordeUnits[unit].line === 'back' && (def.mix[unit] ?? 0) > 0,
  );
  const slots = WING_IDS.flatMap((wing) =>
    LINE_IDS.flatMap((line) => {
      const fixed = def.fixed.some((p) => p.wing === wing && p.line === line);
      const share =
        line === 'back' && !hasBack
          ? 0
          : warRaids.postShares[wing][line] +
            (line === 'front' && !hasBack ? warRaids.postShares[wing].back : 0);
      return !fixed && share > 0 ? [{ wing, line, share }] : [];
    }),
  );
  const totalShare = slots.reduce((sum, p) => sum + p.share, 0);
  const amounts = slots.map((slot) => Math.floor((remaining * slot.share) / totalShare));
  let rest = remaining - amounts.reduce((sum, amount) => sum + amount, 0);
  const remainderOrder = slots
    .map((slot, index) => ({ index, remainder: (remaining * slot.share) % totalShare }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of remainderOrder) {
    if (rest-- <= 0) break;
    amounts[index] = (amounts[index] ?? 0) + 1;
  }
  return { slots, amounts };
}

/** Quantos soldados daquele tipo ocupam os lugares do posto, no ano da onda. */
const unitsIn = (draft: GameState, unit: HordeUnitId, places: number, year?: number) =>
  siegeRulesApply(draft, planYearOf(draft, year)) ? waveUnitCount(unit, places) : places;

/** Um sorteio por posto, em ordem fixa; os lugares são repartidos sem perder resto. */
function generateWave(draft: GameState, def: HordeWaveDef, year?: number): Wave {
  const weights = compositionWeights(
    'autumn',
    draft.settings.difficulty,
    draft.horde.lastFormationSeen,
    hordeWaveMix(def, year ?? yearOf(draft.lastProcessedAt)),
    draft.horde.wavePlan === null ? draft.horde.previousYearFormation : null,
    hordeCunning(draft),
  ).weights;
  const { slots, amounts } = baseWaveLayout(draft, def, year);
  const posts: Post[] = def.fixed.map(({ wing, line, unit, count: fixedCount }) => ({
    wing,
    line,
    unit,
    count: fixedCount,
  }));
  for (const [index, slot] of slots.entries()) {
    const amount = amounts[index] ?? 0;
    if (amount <= 0) continue;
    const candidates = HORDE_UNIT_IDS.filter(
      (unit) => hordeUnits[unit].line === slot.line && (weights[unit] ?? 0) > 0,
    );
    const sum = candidates.reduce((total, unit) => total + (weights[unit] ?? 0), 0);
    let roll = nextInt(draft, 'horde', sum);
    let unit = candidates[candidates.length - 1]!;
    for (const candidate of candidates) {
      if (roll < (weights[candidate] ?? 0)) {
        unit = candidate;
        break;
      }
      roll -= weights[candidate] ?? 0;
    }
    posts.push({
      wing: slot.wing,
      line: slot.line,
      unit,
      count: unitsIn(draft, unit, amount, year),
    });
  }
  posts.sort(
    (a, b) =>
      WING_IDS.indexOf(a.wing) - WING_IDS.indexOf(b.wing) ||
      LINE_IDS.indexOf(a.line) - LINE_IDS.indexOf(b.line),
  );
  return { number: def.number, composition: posts };
}

/** Reparte o total reduzido sobre a base, com os restos na ordem fixa dos postos. */
function reduceWave(draft: GameState, wave: Wave, year?: number): void {
  const def = hordeWaves.find((entry) => entry.number === wave.number)!;
  const { slots, amounts } = baseWaveLayout(draft, def, year);
  const base = wave.composition.map((post) => {
    const fixed = def.fixed.find((entry) => entry.wing === post.wing && entry.line === post.line);
    const index = slots.findIndex((entry) => entry.wing === post.wing && entry.line === post.line);
    // Um posto nunca some com a redução: as ondas menores dos primeiros anos (resposta do
    // autor de 2026-11-04) deixariam postos sem ninguém, e a forma exige ao menos um.
    return {
      count: fixed?.count ?? unitsIn(draft, post.unit, amounts[index] ?? 0, year),
      minimum: fixed?.count ?? 1,
      fixed: fixed !== undefined,
    };
  });
  distributeWave(wave, base, 100 - (wave.reductionPercent ?? 0), 100);
}

/** Calcula o total uma vez, preserva os postos fixos e reparte o resto sem sorteio. */
function distributeWave(
  wave: Wave,
  base: readonly { count: number; minimum: number; fixed: boolean }[],
  num: number,
  den: number,
): void {
  const target = Math.floor((base.reduce((sum, post) => sum + post.count, 0) * num) / den);
  const counts = base.map((post) => Math.max(post.minimum, Math.floor((post.count * num) / den)));
  let rest = target - counts.reduce((sum, count) => sum + count, 0);
  // Os postos fixos (Xamã e Senhor da Guerra) conservam o efetivo exigido pelo conteúdo.
  for (const [index, post] of base.entries()) {
    if (rest <= 0) break;
    if (post.fixed) continue;
    counts[index] = (counts[index] ?? 0) + 1;
    rest -= 1;
  }
  for (const [index, post] of wave.composition.entries()) post.count = counts[index]!;
}

/** O alerta soma 10% sobre o total atual, também na regeneração. */
function increaseAlertedWave(wave: Wave): void {
  const def = hordeWaves.find((entry) => entry.number === wave.number)!;
  const base = wave.composition.map((post) => {
    const fixed = def.fixed.find((entry) => entry.wing === post.wing && entry.line === post.line);
    return { count: post.count, minimum: fixed?.count ?? 0, fixed: fixed !== undefined };
  });
  const { num, den } = balance.horde.sabotage.alertIncrease;
  distributeWave(wave, base, den + num, den);
}

/** Só é chamada na linha do tempo: as ondas reais, ainda sem agendar o Cerco. */
function prepareWaves(draft: GameState, atMs: number): void {
  const previousWaves = draft.horde.wavePlan?.waves;
  const revision = (draft.horde.wavePlan?.revision ?? 0) + 1;
  const year = yearOf(atMs);
  const decoy = fakeFires(draft, atMs);
  const waves = hordeWaves.map((def) => generateWave(draft, def, year));

  // Preserva reduções de sabotagens anteriores ao regerar as ondas
  if (previousWaves !== undefined) {
    for (const wave of waves) {
      const prev = previousWaves.find((w) => w.number === wave.number);
      if (prev?.reductionPercent !== undefined && prev.reductionPercent > 0) {
        wave.reductionPercent = prev.reductionPercent;
        reduceWave(draft, wave, year);
      }
    }
  }

  // Aplica alerta se a Horda já foi alertada por sabotagem desastrada
  if (draft.horde.sabotages?.alerted) {
    const wave1 = waves.find((w) => w.number === 1);
    if (wave1 !== undefined) {
      increaseAlertedWave(wave1);
    }
  }

  draft.horde.wavePlan = {
    year,
    revision,
    generatedAtMs: atMs,
    waves,
    ...(decoy ? { decoy: true as const } : {}),
  };
  syncSiegeWaves(draft);
  // Um presságio antigo é um fato da Crônica. No painel só fica a informação da versão atual.
  draft.horde.omens = [];
}

/** Observa os efetivos que entraram na batalha, antes de baixas, sem nomes ou comandantes. */
export function observeFormation(draft: GameState, posts: readonly SeenPost[], atMs: number): void {
  const seen = summarizeFormation(posts);
  // Nada visto (sem Defesa ativa, só a milícia sem posto): a Horda não aprende nem esquece, e as
  // ondas ficam como estavam (revisão da V4E-T3, pendência D-45c).
  if (seen === null) return;
  const before = draft.horde.lastFormationSeen;
  const changed = UNIT_IDS.some((unit) => (seen.byUnit[unit] ?? 0) !== (before?.byUnit[unit] ?? 0));
  draft.horde.lastFormationSeen = seen;
  if (changed && draft.horde.wavePlan !== null && seasonAt(atMs).id === hordeTiles.fortressSeason)
    prepareWaves(draft, atMs);
}

/** Reinício anual da memória, antes de observar qualquer batalha do ano que começa. */
export function resetHordeYear(draft: GameState): void {
  draft.horde.previousYearFormation = draft.horde.lastFormationSeen;
  draft.horde.lastFormationSeen = null;
  draft.horde.wavePlan = null;
  draft.horde.omens = [];
  draft.horde.sabotages = { attempts: 0, successes: 0, alerted: false };
}

/** Alerta a Fortaleza da Horda após um Desastre com alarme: +10% na primeira onda. */
export function alertHordeFortress(
  draft: GameState,
  atMs: number,
  events: GameEvent[],
  expeditionId: string,
): void {
  if (draft.horde.sabotages.alerted) return;
  draft.horde.sabotages.alerted = true;
  if (draft.horde.wavePlan !== null) {
    const wave1 = draft.horde.wavePlan.waves.find((w) => w.number === 1);
    if (wave1 !== undefined) {
      increaseAlertedWave(wave1);
    }
  }
  syncSiegeWaves(draft);
  // A informação da visão acompanha a composição; a frase já emitida continua histórica.
  draft.horde.omens = draft.horde.omens.filter((omen) => omen.wave !== 1);
  emit(events, draft, atMs, 'hordeAlerted', { expeditionId, modelId: 'sabotage' });
}

const WAVE_CHRONICLE_LABELS: Record<number, string> = {
  1: 'a primeira onda',
  2: 'a segunda onda',
  3: 'a terceira onda',
};

/** Aplica a redução da sabotagem à onda correspondente (-15%). */
export function applyWaveSabotage(
  draft: GameState,
  waveNumber: 1 | 2 | 3,
  atMs: number,
  events: GameEvent[],
  expeditionId: string,
): void {
  draft.horde.sabotages.successes += 1;
  if (draft.horde.wavePlan !== null) {
    const wave = draft.horde.wavePlan.waves.find((w) => w.number === waveNumber);
    if (wave !== undefined) {
      const { num, den } = balance.horde.sabotage.waveReduction;
      const percent = Math.round((num * 100) / den);
      wave.reductionPercent = Math.min(
        balance.horde.sabotage.maxPerYear * percent,
        (wave.reductionPercent ?? 0) + percent,
      );
      reduceWave(draft, wave);
      if (waveNumber === 1 && draft.horde.sabotages.alerted) {
        increaseAlertedWave(wave);
      }
    }
  }
  syncSiegeWaves(draft);
  draft.horde.omens = draft.horde.omens.filter((omen) => omen.wave !== waveNumber);
  emit(
    events,
    draft,
    atMs,
    'hordeSabotaged',
    { expeditionId, wave: waveNumber },
    { onda: WAVE_CHRONICLE_LABELS[waveNumber] ?? `${waveNumber}ª onda` },
  );
}

/** Revela a composição exata da terceira onda após derrotar o Xamã. */
export function revealWaveThree(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (draft.horde.wavePlan === null) return;
  const wave3 = draft.horde.wavePlan.waves.find((w) => w.number === 3);
  if (wave3 === undefined) return;
  const parts = wave3.composition.map((post) =>
    omenTexts.post
      .replace('{contagem}', String(post.count))
      .replace(
        '{inimigo}',
        post.count === 1
          ? hordeUnits[post.unit].label.toLowerCase()
          : hordeUnits[post.unit].pluralLabel,
      )
      .replace('{linha}', omenTexts.lines[post.line])
      .replace('{ala}', omenTexts.wings[post.wing]),
  );
  const text = omenTexts.exact
    .replace('{onda}', omenTexts.waves[3])
    .replace('{composicao}', parts.join('; '));

  draft.horde.omens.push({
    atMs,
    revision: draft.horde.wavePlan.revision,
    clarity: 'exact',
    wave: 3,
    text,
    reveals: wave3.composition.map((post) => ({ ...post })),
  });
  draft.horde.omens = draft.horde.omens.slice(-balance.omens.kept);
  draft.stats.omens = (draft.stats.omens ?? 0) + 1;
  emit(events, draft, atMs, 'omenSeen', { wave: 3, clarity: 'exact' }, { pressagio: text });
}

/** Datas conferidas só nas viradas, também para quem acabou de migrar depois delas. */
export function settleHordeTiles(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (dayIndex(atMs) + 1 >= hordeTiles.campAtGameDay && draft.map.tiles.raiderCamp === undefined) {
    draft.map.tiles.raiderCamp = { type: 'raiderCamp', threatActive: true };
    if (watchtowerLevel(draft) > 0) emit(events, draft, atMs, 'campAppeared');
    draft.stats.campAppearedAtDay = dayIndex(atMs) + 1;
  }
  const season = seasonAt(atMs).id;
  // Diante dos portões fechados a Horda desistiu deste ano, e a Fortaleza não volta.
  const preparing = (season === 'autumn' || season === 'winter') && draft.gates?.noSiege !== true;
  if (preparing && draft.horde.wavePlan === null) {
    draft.map.tiles.hordeFortress = { type: 'hordeFortress', threatActive: true };
    prepareWaves(draft, atMs);
    if (watchtowerLevel(draft) > 0) emit(events, draft, atMs, 'fortressAppeared');
    draft.stats.fortressAppearedAtDay = dayIndex(atMs) + 1;
  }
}

/**
 * Um presságio lê a preparação atual. Sem Torre ou fora da preparação, não sorteia. O que os vigias
 * já contaram, ou o que contariam com o Cerco do ano encerrado, não vira notícia; os dois sorteios
 * acontecem do mesmo jeito, para o fluxo `horde` ser o de sempre (ADR 0029).
 */
export function turnOmens(draft: GameState, atMs: number, events: GameEvent[]): void {
  const plan = draft.horde.wavePlan;
  const tower = watchtowerLevel(draft);
  const season = seasonAt(atMs).id;
  if (tower === 0 || plan === null || (season !== 'autumn' && season !== 'winter')) return;
  if (!chance(draft, 'horde', { num: omenChancePercent(tower), den: 100 })) return;
  const wave = plan.waves[nextInt(draft, 'horde', plan.waves.length)]!;
  if (draft.siege?.year === yearOf(atMs) && draft.siege.result !== null) return;
  const { text } = describeOmen(draft, wave, atMs);
  const told = draft.horde.omens.some(
    (omen) => omen.revision === plan.revision && omen.wave === wave.number && omen.text === text,
  );
  if (!told) revealOmen(draft, wave, atMs, events);
}

/** O que se veria de uma onda agora, com a clareza de agora. Não sorteia nem grava. */
function describeOmen(draft: GameState, wave: Wave, atMs: number) {
  const clarity = omenClarity(
    Math.max(
      1,
      Math.max(
        watchtowerLevel(draft),
        relicIsActive(draft, 'watchersEye', atMs) ? relics.watchersEye.clarityLevel : 0,
      ) - (fakeFires(draft, atMs) ? academyRules.decoyFires.clarityLevels : 0),
    ),
  );
  const composition: Partial<Record<HordeUnitId, number>> = {};
  for (const post of wave.composition)
    composition[post.unit] = (composition[post.unit] ?? 0) + post.count;
  const main = wave.composition.reduce((best, post) => (post.count > best.count ? post : best));
  // O parcial conta o posto que identifica, e não a soma da unidade espalhada por outras alas.
  const described = clarity === 'partial' ? { [main.unit]: main.count } : composition;
  let text = omenText(
    { number: wave.number, mainWing: main.wing, composition: described },
    clarity,
  )!;
  if (clarity === 'exact') {
    const parts = wave.composition.map((post) =>
      omenTexts.post
        .replace('{contagem}', String(post.count))
        .replace(
          '{inimigo}',
          post.count === 1
            ? hordeUnits[post.unit].label.toLowerCase()
            : hordeUnits[post.unit].pluralLabel,
        )
        .replace('{linha}', omenTexts.lines[post.line])
        .replace('{ala}', omenTexts.wings[post.wing]),
    );
    text = omenTexts.exact
      .replace('{onda}', omenTexts.waves[wave.number])
      .replace('{composicao}', parts.join('; '));
  }
  return { clarity, main, text };
}

/** Revela uma onda real sem sortear: também serve ao presságio gratuito do objetivo 19. */
export function revealOmen(draft: GameState, wave: Wave, atMs: number, events: GameEvent[]): void {
  const plan = draft.horde.wavePlan;
  if (plan === null) return;
  const { clarity, main, text } = describeOmen(draft, wave, atMs);
  draft.horde.omens.push({
    atMs,
    revision: plan.revision,
    clarity,
    wave: wave.number,
    text,
    reveals:
      clarity === 'exact'
        ? wave.composition.map((post) => ({ ...post }))
        : clarity === 'partial'
          ? [
              {
                ...main,
                count: Math.max(
                  balance.omens.roundTo,
                  Math.round(main.count / balance.omens.roundTo) * balance.omens.roundTo,
                ),
              },
            ]
          : [],
  });
  draft.horde.omens = draft.horde.omens.slice(-balance.omens.kept);
  draft.stats.omens = (draft.stats.omens ?? 0) + 1;
  // O evento sai em `GET /events`: o vago não diz a onda, como na visão (os dados de evento não
  // levam `null`; a chave fica de fora).
  emit(
    events,
    draft,
    atMs,
    'omenSeen',
    clarity === 'vague' ? { clarity } : { wave: wave.number, clarity },
    { pressagio: text },
  );
  if (fakeFires(draft, atMs)) showCustom(draft, 'decoyFires', atMs, events);
}
