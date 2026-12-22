import { createHash } from 'node:crypto';

import { type Baseline, bandOf, cellKey, type CellKey } from './bands';
import {
  formatMatrix,
  matrixFromRuns,
  type MatrixResult,
  type MatrixRun,
  type CellMeasure,
  YEAR_GAME_HOURS,
  MATRIX_SEEDS,
  PROFILES,
  violationsOf,
} from './matrix';
import { IDENTITY } from './identity';

/** A identidade diz de que jogo saíram as medidas; mudar um texto do conteúdo não as invalida. */
export const inputs = { identity: IDENTITY, profiles: PROFILES, seeds: MATRIX_SEEDS };

/**
 * Selo das faixas de 50 sementes. Os testes só rejogam as 50 de Senhor; sem ele, um número de
 * Camponês ou de Rei de Ferro trocado à mão no JSON passaria. Só `--apply` o recalcula.
 */
export function sealOf(bands: Record<string, Baseline>): string {
  const lines = Object.entries(bands).map(([key, { villagers, surplus, ...rest }]) =>
    [
      key,
      villagers.min,
      villagers.max,
      rest.townHall,
      rest.famineHours,
      rest.coldHours,
      surplus.wood,
      surplus.stone,
      surplus.gold,
      rest.wasteStreak,
    ].join(' '),
  );
  return createHash('sha256').update(lines.sort().join('\n')).digest('hex');
}

export function baseline(m: CellMeasure): Baseline {
  return {
    villagers: m.villagers,
    townHall: m.townHall.min,
    famineHours: m.famineHours.max,
    coldHours: m.coldHours.max,
    surplus: { wood: m.surplus.wood.max, stone: m.surplus.stone.max, gold: m.surplus.gold.max },
    wasteStreak: m.wasteStreakWorst.max,
  };
}

export function keyOf(run: MatrixRun) {
  return cellKey(run.window, run.timeScale, run.profile.id);
}

export function sampleOf(matrix: MatrixResult) {
  const seeds = matrix.seeds.slice(0, 3);
  return matrixFromRuns(
    matrix.difficulty,
    seeds,
    matrix.runs.filter((run) => seeds.includes(run.seed)),
  );
}

// Universo explícito, independente das chaves presentes no arquivo aprovado.
export function exact(matrix: MatrixResult) {
  const lord = matrix.difficulty === 'lord';
  const cells = Object.fromEntries(
    matrix.cells.map(({ key, measure: m, profile, window, timeScale }) => {
      const week = window === 'week';
      const fast = timeScale === 3;
      const regular = profile.id === 'regular';
      const lazy = profile.id === 'preguicoso';
      const explorer = profile.id === 'explorador';
      const runs = matrix.runs.filter((r) => keyOf(r) === key);
      const losses = Object.fromEntries(
        runs.flatMap(({ seed, summary: s }) => {
          const lost = s.villagersLeft + s.villagersDeserted;
          return lost ? [[seed, lost]] : [];
        }),
      );
      const missed = (id: 'townHall4' | 'warehouse') =>
        runs.filter((r) => r.summary.milestones[id] === null).map((r) => r.seed);
      return [
        key,
        {
          famineHours: m.famineHours,
          coldHours: m.coldHours,
          villagersLost: m.villagersLost,
          losses,
          ...(explorer && {
            explorerArrears: Object.fromEntries(
              runs
                .filter((r) => r.summary.guild.arrearsHours > 0)
                .map((r) => [r.seed, r.summary.guild.arrearsHours]),
            ),
          }),
          ...(regular &&
            !week && { missedHall: missed('townHall4'), missedWarehouse: missed('warehouse') }),
          ...(regular && !week && fast && lord && { townHall4: m.milestones.townHall4 }),
          ...(regular &&
            fast &&
            (lord || (!week && matrix.difficulty === 'peasant')) && {
              warehouse: m.milestones.warehouse,
            }),
          ...(explorer && !week && timeScale === 0.5 && { objectivesMax: m.objectivesDone.max }),
          ...(lord && {
            arrearsHours: m.guild.arrearsHours,
            ...(week &&
              (!explorer || timeScale === 0.5) && { firstHeroAtHour: m.guild.firstHeroAtHour }),
            ...(explorer && { heroes: m.guild.heroes }),
            ...(((week && (regular || (explorer && fast))) || (!week && fast && lazy)) && {
              tavernAtHour: m.guild.tavernAtHour,
            }),
            ...(lazy && (!week || fast) && { objectivesDone: m.objectivesDone }),
            ...(regular && !week && timeScale === 0.5 && { objectivesMin: m.objectivesDone.min }),
            ...(((regular && (!week || fast)) || (lazy && week)) && {
              watchtower: m.milestones.watchtower,
            }),
            ...(regular && !week && { palisade: m.milestones.palisade }),
            ...(key === 'year/1/regular' && {
              suffered: m.raids.suffered,
              repelled: m.raids.repelled,
              threatFinal: m.raids.threatFinal,
            }),
          }),
        },
      ];
    }),
  );
  const finals = matrix.runs
    .filter((r) => r.realHours * r.timeScale >= YEAR_GAME_HOURS)
    .map((r) => r.summary.threat.final);
  return {
    cells,
    ...(lord && { threatMax: Math.max(...finals), threat80: finals.filter((n) => n >= 80).length }),
  };
}

// Para gerar o relatório candidato, a faixa também deve vir das 50 sementes novas.
export function withBands(sample: MatrixResult, bands: Record<string, Baseline>): MatrixResult {
  return {
    ...sample,
    cells: sample.cells.map((cell) => {
      const measured = bands[cell.key];
      if (!measured) throw new Error('Falta ' + cell.key);
      const band = bandOf(measured);
      const summaries = sample.runs
        .filter((run) => keyOf(run) === cell.key)
        .map((run) => run.summary);
      return { ...cell, band, violations: violationsOf(cell.key, band, summaries, sample.seeds) };
    }),
  };
}

export function reportSample(matrix: MatrixResult) {
  const text = formatMatrix(matrix);
  function row(section: string, key: CellKey) {
    const cell = matrix.cells.find((c) => c.key === key);
    const line = text
      .split(section)[1]
      ?.split('\n\n')[1]
      ?.split('\n')
      .find((l) => l.startsWith('| ' + cell?.paceLabel + ' | ' + cell?.profile.label + ' |'));
    if (!line) throw new Error('Linha ausente ' + section + ' ' + key);
    return line;
  }
  const week = 'week/3/regular';
  const lazy = 'year/3/preguicoso';
  const measure = (key: CellKey) => matrix.cells.find((c) => c.key === key)?.measure;
  const first = (key: CellKey) => matrix.runs.find((r) => keyOf(r) === key)?.summary;
  return {
    band: row('Faixas cobradas:', week),
    goal: text
      .split('## Meta de desperdício')[1]
      ?.split('## Linha de base')[0]
      ?.split('\n')
      .filter((l) => l.includes('| Regular |')),
    baseline: text.split('\n').filter((l) => l.includes('measured('))[1],
    progress: {
      [week]: row('### Progresso: 7 dias reais', week),
      'year/3/regular': row('### Progresso: um ano de jogo', 'year/3/regular'),
      [lazy]: row('### Progresso: um ano de jogo', lazy),
    },
    raids: row('### Lobos: 7 dias reais', week),
    waste: Object.fromEntries(
      (['week/3/preguicoso', week, 'week/0.5/regular'] as const).map((key) => [
        key,
        row('### Desperdício por recurso: 7 dias reais', key),
      ]),
    ),
    cells: { [week]: measure(week), [lazy]: measure(lazy) },
    firstObjectives: {
      [lazy]: first(lazy)?.objectives.done,
      'week/0.5/regular': first('week/0.5/regular')?.objectives.done,
    },
  };
}
