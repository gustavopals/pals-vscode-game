import { heroCaptureRule } from './vows';
import { balance, siegeTexts, vigilRules, type UnitId, WING_IDS, type WingId } from '@lotg/content';

import { availableUnits } from './campaign';
import { applyBattleOutcome } from './battleOutcome';
import { type BattleReport, buildBattleReport } from './battleReport';
import { fightBattle } from './battleTurn';
import { emit } from './chronicle';
import { companyInput } from './company';
import { showCustom } from './customNews';
import { ditchesAt } from './customs';
import { warlordSpeaks } from './warlord';
import { seasonAt, yearOf, YEAR_MS } from './clock';
import { nominationReason } from './formations';
import { gatesClosed, turnSiegeAway } from './gates';
import { observeFormation } from './hordePlan';
import { damageFarthestOutpost } from './outposts';
import { releaseExcessWorkers } from './population';
import { buildDefender, toHordePosts } from './raidArmy';
import { finishSiege } from './siegeOutcome';
import { preparedSiegeWaves, winterStartsAt } from './siege';
import { callMilitia, readyMilitiaCount } from './siegeOrders';
import { watchtowerLevel, watchtowerPerks, watchtowerWarningMs } from './threat';
import { realToGameMs } from './units';
import { vigilAt } from './vigil';
import { applyWallDamage, wallForBattle } from './wallRepair';
import type { GameEvent, GameState, SiegeWaveNumber } from './types';
import { recordYearFeint } from './yearStats';

/** A primeira virada após a migração marca, sem cobrar uma Vigília já passada. */
export function scheduleSiege(draft: GameState, atMs: number, events: GameEvent[]): void {
  const year = yearOf(atMs);
  const season = seasonAt(atMs).id;
  if (
    (season !== 'autumn' && season !== 'winter') ||
    draft.horde.wavePlan?.year !== year ||
    draft.siege?.year === year ||
    draft.gates?.noSiege === true
  )
    return;
  const winterStart = winterStartsAt(year);
  const interval = realToGameMs(balance.siege.waveIntervalRealMs, draft.settings.timeScale);
  const duration = interval * (draft.horde.wavePlan.waves.length - 1);
  const vigil = vigilAt(draft.settings, winterStart);
  // A Crônica fecha antes das batalhas do mesmo instante: a última onda precisa
  // terminar antes do ano novo. Sem espaço, usa a alternativa já prevista da Vigília.
  const intended =
    vigil + duration < year * YEAR_MS ? vigil : winterStart + vigilRules.fallbackDelayMs;
  const perks = watchtowerPerks(watchtowerLevel(draft));
  const lead = perks === null ? vigilRules.minimumDelayMs : watchtowerWarningMs(draft, perks);
  const scheduled = intended > atMs ? intended : atMs + lead;
  if (scheduled + duration >= year * YEAR_MS) return;
  draft.siege = {
    year,
    atMs: scheduled,
    waves: preparedSiegeWaves(draft),
    current: 0,
    nextWaveAtMs: scheduled,
    plan: { 1: null, 2: null, 3: null },
    result: null,
    breached: false,
    deaths: 0,
    endedAtMs: null,
    aftermathUntilMs: null,
  };
  emit(
    events,
    draft,
    atMs,
    'siegeScheduled',
    { year, atMs: scheduled },
    {},
    watchtowerLevel(draft) === 0 ? siegeTexts.scheduledWithoutTower : undefined,
  );
  warlordSpeaks(draft, year, atMs, events);
}

/** O relatório com a parte da Companhia, e as baixas dela já fora do contrato. */
function withCompany(
  draft: GameState,
  report: BattleReport,
  placed: Record<WingId, number>,
): BattleReport {
  const { company } = draft.academy;
  const fielded = WING_IDS.reduce((sum, wing) => sum + placed[wing], 0);
  if (company === null || fielded === 0) return report;
  const lost = report.casualties
    .filter(({ owner, line }) => owner === 'player' && line === 'front')
    .reduce((sum, entry) => sum + Math.min(placed[entry.wing], entry.lost), 0);
  company.left -= lost;
  return { ...report, company: { fielded, lost } };
}

/** Uma onda por instante; o intervalo real nasce no fim da anterior. */
export function settleSiege(draft: GameState, atMs: number, events: GameEvent[]): void {
  const siege = draft.siege;
  if (
    siege === null ||
    siege.result !== null ||
    siege.nextWaveAtMs === null ||
    siege.nextWaveAtMs > atMs
  )
    return;
  const number = (siege.current + 1) as SiegeWaveNumber;
  if (number === 1 && gatesClosed(draft)) {
    turnSiegeAway(draft, atMs, events);
    return;
  }
  if (number === 1) {
    const prepared =
      draft.stats.militiaReadyYear === siege.year ? (draft.stats.militiaReady ?? 0) : 0;
    delete draft.stats.militiaReady;
    delete draft.stats.militiaReadyYear;
    const amount = Math.min(prepared, readyMilitiaCount(draft));
    // Reconfere aptidão, limite e posto no instante da batalha; não duplica milícia já convocada.
    if (amount > 0) callMilitia(draft, amount, atMs, events, true);
  }
  const wave = siege.waves.find((w) => w.number === number)!;
  const formationId = siege.plan[number] ?? draft.army.activeFormationId;
  const formation = draft.army.formations.find((f) => f.id === formationId) ?? null;
  const classOf = (heroId: string) => {
    const hero = draft.guild.heroes.find((h) => h.id === heroId);
    return hero === undefined || nominationReason(hero) !== null ? null : hero.classId;
  };
  const units = availableUnits(draft);
  const militia = draft.settlement.militia?.count ?? 0;
  const defender = buildDefender(formation, units, classOf, militia, companyInput(draft));
  // A finta é da tropa da casa: soldado de contrato não muda a formação que a Horda ensaiou.
  if (number === 1) {
    recordYearFeint(draft, buildDefender(formation, units, classOf, militia).posts);
  }
  const { id, resolution } = fightBattle(
    draft,
    {
      mode: 'defense',
      player: defender,
      horde: { posts: toHordePosts(wave.composition) },
      wall: wallForBattle(draft),
      watchtowerLevel: watchtowerLevel(draft),
      heroCapture: heroCaptureRule(draft),
      ...(ditchesAt(draft, number) ? { ditches: true as const } : {}),
    },
    true,
  );
  const report = withCompany(
    draft,
    buildBattleReport(id, atMs, resolution, formation?.id ?? null),
    defender.company,
  );
  applyWallDamage(draft, report, atMs, events);
  for (const casualty of report.casualties) {
    if (casualty.owner !== 'player') continue;
    if (casualty.unit === 'militia') {
      const lost = Math.min(
        casualty.lost,
        Math.max(0, draft.settlement.population.villagers - balance.morale.populationFloor),
      );
      draft.settlement.population.villagers -= lost;
      releaseExcessWorkers(draft);
      siege.deaths += lost;
      continue;
    }
    const unit = casualty.unit as keyof typeof draft.army.units;
    // No posto dividido cai primeiro quem é pago para estar na frente.
    const hired =
      casualty.line === 'front' ? Math.min(defender.company[casualty.wing], casualty.lost) : 0;
    const own = casualty.lost - hired;
    draft.army.units[unit] = Math.max(0, draft.army.units[unit] - own);
    siege.deaths += own;
  }
  siege.deaths += report.commanders.filter((c) => c.fate === 'died').length;
  const wingFellInBattle = resolution.rounds.some((r) =>
    r.actions.some(
      (a) =>
        a.kind === 'attack' &&
        a.notes.some((n) => n.kind === 'wingFell' && n.side === resolution.playerSide),
    ),
  );
  const frontMissing = WING_IDS.some((wing) => defender.posts[wing].front === null);
  const frontBreached = report.casualties.some(
    (c) => c.owner === 'player' && c.line === 'front' && c.lost >= c.start,
  );
  if (wingFellInBattle) draft.stats['chronicle:wingLost'] = 1;
  siege.breached ||= frontMissing || frontBreached || wingFellInBattle;
  applyBattleOutcome(draft, report, atMs, events);
  draft.army.reports = [...draft.army.reports, report].slice(-balance.army.reportsKept);
  observeFormation(
    draft,
    Object.values(defender.posts).flatMap((lines) =>
      Object.values(lines).filter(
        (p): p is { unit: UnitId; count: number } => p !== null && p.unit !== 'militia',
      ),
    ),
    atMs,
  );
  if (draft.settlement.militia !== null) {
    draft.settlement.militia = null;
    releaseExcessWorkers(draft);
    emit(events, draft, atMs, 'militiaDisbanded');
  }
  if (number === 3 && report.ending === 'chiefFell') {
    draft.stats.warlordsSlain = (draft.stats.warlordsSlain ?? 0) + 1;
    emit(events, draft, atMs, 'warlordSlain', {
      year: siege.year,
      battleId: report.id,
      wave: number,
    });
  }
  siege.current = number;
  draft.stats.siegeWavesFought = (draft.stats.siegeWavesFought ?? 0) + 1;
  emit(
    events,
    draft,
    atMs,
    'siegeWaveFought',
    {
      year: siege.year,
      wave: number,
      battleId: id,
      outcome: report.outcome,
      formationId: formation?.id ?? '',
    },
    {
      onda: siegeTexts.waves[number],
      desfecho: report.outcome === 'defeat' ? siegeTexts.result.fall : siegeTexts.result.victory,
    },
  );
  if (report.company !== undefined) showCustom(draft, 'company', atMs, events);
  if (report.ditches === true) showCustom(draft, 'ditches', atMs, events);
  if (report.outcome !== 'defeat') draft.stats.siegeWavesWon = (draft.stats.siegeWavesWon ?? 0) + 1;
  if (report.outcome === 'defeat' || number === 3) {
    siege.result = report.outcome === 'defeat' ? 'fall' : siege.breached ? 'victory' : 'glorious';
    siege.nextWaveAtMs = null;
    siege.endedAtMs = atMs;
    siege.aftermathUntilMs = siege.year * YEAR_MS;
    finishSiege(draft, atMs, events);
    if (report.outcome === 'defeat') {
      damageFarthestOutpost(draft, atMs, events, report.id);
    }
  } else
    siege.nextWaveAtMs =
      atMs + realToGameMs(balance.siege.waveIntervalRealMs, draft.settings.timeScale);
}
