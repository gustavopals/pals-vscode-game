import { balance, DIFFICULTY_IDS, type DifficultyId } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import approved from './__measured__/baseline.json';
import { bandFor, baselineFor, cellKey } from './bands';
import {
  MATRIX_SEEDS,
  type MatrixRun,
  PROFILES,
  runMatrix,
  wasteGoalCells,
  WINDOWS,
  YEAR_GAME_HOURS,
} from './matrix';
import { exact } from './measurements';
import { MILESTONES, WASTE_STREAK_GOAL } from './report';
import { simulate } from './simulate';

// As medidas aprovadas vêm de `__measured__/baseline.json` (`pnpm balance:measure --apply`); as regras
// de desenho ficam escritas aqui. O histórico de cada número está em docs/balance-historico.md.
//
// A matriz inteira: 2 janelas × 3 ritmos × 4 perfis × 50 sementes, em Senhor: 1.200
// registros e 1.000 partidas distintas (as duas janelas do Normal repetem a mesma partida).
const matrix = await runMatrix();
const paces = balance.paces.map((pace) => pace.timeScale);

// As outras duas dificuldades jogam só as 3 primeiras sementes; as 50 rodam por `pnpm balance:measure`.
const OTHER_SEEDS = MATRIX_SEEDS.slice(0, 3);
const others = {
  peasant: await runMatrix({ difficulty: 'peasant', seeds: OTHER_SEEDS }),
  ironKing: await runMatrix({ difficulty: 'ironKing', seeds: OTHER_SEEDS }),
};
const byDifficulty: Record<DifficultyId, typeof matrix> = { ...others, lord: matrix };

describe('faixas de balanceamento por ritmo (roadmap da v0.2, V2B-T4)', () => {
  it.each(DIFFICULTY_IDS)('medidas exatas por célula e semente em %s', (difficulty) => {
    expect(exact(byDifficulty[difficulty])).toStrictEqual(approved.exact[difficulty]);
  });
  it('há uma faixa para cada janela, cada ritmo que o jogo oferece e cada perfil, em cada dificuldade', () => {
    expect(Object.keys(byDifficulty).sort()).toEqual([...DIFFICULTY_IDS].sort());
    for (const difficulty of DIFFICULTY_IDS) {
      const { cells } = byDifficulty[difficulty];
      expect(cells, difficulty).toHaveLength(WINDOWS.length * paces.length * PROFILES.length);
      for (const window of WINDOWS) {
        for (const timeScale of paces) {
          for (const profile of PROFILES) {
            const key = cellKey(window.id, timeScale, profile.id);
            expect(bandFor(key, difficulty), `${difficulty} ${key}`).not.toBeNull();
          }
        }
      }
      expect(cells.every((cell) => cell.band !== null)).toBe(true);
    }
    expect(matrix.cells.every((cell) => cell.seeds === 50)).toBe(true);
  });

  it('as 50 sementes de cada célula ficam dentro da faixa: população, Salão, fome e excedente parado', () => {
    expect(matrix.seeds).toBe(MATRIX_SEEDS);
    expect(matrix.runs).toHaveLength(matrix.cells.length * MATRIX_SEEDS.length);
    expect(matrix.cells.flatMap((cell) => cell.violations)).toEqual([]);
  });

  it('a linha de base de Senhor confere sem folga (V3B-T2.4, V4-JUNCAO2)', () => {
    // A faixa aceita 5% ou 10% de folga; isto, nenhuma. É o que prova que uma tarefa que não era para
    // mexer na economia não mexeu em nenhum número medido.
    for (const cell of matrix.cells) {
      const expected = baselineFor(cell.key);
      const { villagers, townHall, famineHours, coldHours, surplus, wasteStreakWorst } =
        cell.measure;
      expect(
        {
          villagers,
          townHall: townHall.min,
          famineHours: famineHours.max,
          coldHours: coldHours.max,
          surplus: { wood: surplus.wood.max, stone: surplus.stone.max, gold: surplus.gold.max },
          wasteStreak: wasteStreakWorst.max,
        },
        cell.key,
      ).toEqual(expected);
    }
  });

  it.each(['peasant', 'ironKing'] as const)(
    'em %s as partidas também ficam dentro das faixas da dificuldade',
    (difficulty) => {
      const result = others[difficulty];
      expect(result.difficulty).toBe(difficulty);
      expect(result.runs).toHaveLength(result.cells.length * OTHER_SEEDS.length);
      expect(result.cells.flatMap((cell) => cell.violations)).toEqual([]);
    },
  );

  it('a estrangeira entrega o primeiro herói a todo feudo, em todo perfil, ritmo e dificuldade, e ninguém parte por soldo (roadmap da v0.3, V3C-T3)', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      for (const run of byDifficulty[difficulty].runs) {
        const where = `${difficulty} ${run.window}/${run.timeScale}/${run.profile.id} ${run.seed}`;
        const { guild } = run.summary;
        // Um herói da estrangeira, mais os contratados, mais no máximo o capitão veterano do lote 2.
        // O Rei de Ferro permite morte de comandante; o primeiro herói entregue continua provado por
        // firstHeroAtHour, mesmo quando já morreu no Cerco.
        if (difficulty !== 'ironKing') {
          expect(guild.heroes, where).toBeGreaterThanOrEqual(1 + guild.hired);
        }
        expect(guild.heroes, where).toBeLessThanOrEqual(2 + guild.hired);
        if (run.profile.id !== 'explorador') {
          expect(guild.hired, where).toBe(0);
        }
        expect(guild.departed, where).toBe(0);
        expect(guild.firstHeroAtHour, where).not.toBeNull();
      }
    }
  });

  it('a Taverna: todo perfil a ergue, só o Explorador contrata, e nenhum herói parte por soldo (roadmap da v0.3, V3C-T2)', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      for (const run of byDifficulty[difficulty].runs) {
        const where = `${difficulty} ${run.window}/${run.timeScale}/${run.profile.id} ${run.seed}`;
        const { guild } = run.summary;
        expect(guild.departed, where).toBe(0);
        // A premissa 3 do ADR 0017, medida: ninguém perde herói por soldo. E nenhum bot dispensa.
        expect(guild.dismissed, where).toBe(0);
        // A contratação para em 1 + nível da Taverna, e os dois heróis de carta não passam por ela; o
        // resgatado volta mesmo com a casa cheia (resposta do autor à D-17).
        expect(guild.heroes, where).toBeLessThanOrEqual(
          3 + guild.tavernLevel + run.summary.expeditions.fates.rescued,
        );
        if (run.profile.id === 'explorador') {
          // No Tranquilo de meio ano e no ano do Rápido o cofre pode não pagar um contrato com folga.
          const short = run.window === 'week' && run.timeScale === 0.5;
          const shortYear = run.window === 'year' && run.timeScale === 3;
          if (!short && !shortYear) {
            expect(guild.hired, where).toBeGreaterThan(0);
          }
        } else {
          expect(guild.festivals, where).toBe(0);
        }
      }
    }
    // Com a mesma cadência de visitas, o Explorador tem a Taverna quando o Regular tem.
    const tavernAt = (key: string) =>
      matrix.cells.find((cell) => cell.key === key)?.measure.guild.tavernAtHour;
    expect(tavernAt('week/3/regular')?.max).toBeGreaterThan(0);
    expect(tavernAt('week/3/explorador')).toEqual(tavernAt('week/3/regular'));
  });

  it('registra a escassez e as partidas de aldeões por janela e ritmo', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      for (const cell of byDifficulty[difficulty].cells) {
        const where = `${difficulty}/${cell.key}`;
        expect(cell.measure.villagersMin.min, where).toBeGreaterThanOrEqual(
          balance.morale.populationFloor,
        );
      }
    }
  });

  it('registra os desbloqueios e os atrasos do Salão Nv4 e do Armazém no primeiro ano do Rápido (R1–R3)', () => {
    expect(MILESTONES.map(({ id }) => id)).toEqual([
      'townHall2',
      'townHall3',
      'townHall4',
      'granary',
      'warehouse',
      'watchtower',
      'palisade',
    ]);
    const phaseC = MILESTONES.filter(({ id }) => id !== 'watchtower' && id !== 'palisade');
    for (const difficulty of DIFFICULTY_IDS) {
      const regular = byDifficulty[difficulty].cells.filter(
        (cell) => cell.window === 'year' && cell.profile.id === 'regular',
      );
      expect(regular).toHaveLength(paces.length);
      for (const cell of regular) {
        for (const { id } of phaseC) {
          const hours = cell.measure.milestones[id];
          const where = `${difficulty} ${cell.key} ${id}`;
          if (difficulty === 'lord' && cell.timeScale === 3 && id === 'townHall4') {
            expect(hours, where).toEqual(approved.exact.lord.cells['year/3/regular'].townHall4);
            continue;
          }
          if (difficulty === 'peasant' && cell.timeScale === 3 && id === 'warehouse') {
            expect(hours, where).toEqual(approved.exact.peasant.cells['year/3/regular'].warehouse);
            continue;
          }
          expect(hours?.max, where).not.toBeNull();
          expect(hours?.max ?? Infinity, where).toBeLessThan(cell.realHours);
        }
        expect(cell.measure.commandsRefused, `${difficulty} ${cell.key}`).toEqual({
          min: 0,
          max: 0,
        });
      }
    }
    // Toda partida do Regular tem ao menos um depósito no fim de um ano de jogo.
    for (const run of matrix.runs.filter((entry) => entry.profile.id === 'regular')) {
      const { granary, warehouse } = run.summary.milestones;
      expect(granary ?? warehouse ?? null, `${run.window}/${run.timeScale}/${run.seed}`).not.toBe(
        null,
      );
    }
    expect(
      matrix.runs.filter(
        (run) =>
          run.window === 'year' &&
          run.timeScale === 3 &&
          run.profile.id === 'regular' &&
          run.summary.milestones.warehouse === null,
      ),
    ).toHaveLength(0);
  });

  it('os bots percorrem os objetivos das três versões que a equipe alcança (V2E-T4, V3F-T2, V4H-T3)', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      const year = byDifficulty[difficulty].cells.filter((cell) => cell.window === 'year');
      for (const cell of year.filter((entry) => entry.profile.id !== 'preguicoso')) {
        const where = `${difficulty} ${cell.key}`;
        // No ano do Rápido (56 h reais) o preparo do Cerco disputa a fila de obras.
        const minObjectives = cell.timeScale === 3 ? 11 : 12;
        // Desvio aceito pelo autor em 2026-12-02: 3 h de frio impedem o objetivo do inverno em uma semente.
        if (where === 'lord year/0.5/regular') {
          expect(cell.measure.objectivesDone.min, where).toBe(
            approved.exact.lord.cells['year/0.5/regular'].objectivesMin,
          );
        } else {
          expect(cell.measure.objectivesDone.min, where).toBeGreaterThanOrEqual(minObjectives);
        }
        if (cell.profile.id !== 'explorador') {
          expect(cell.measure.objectivesDone.max, where).toBeLessThanOrEqual(13);
          expect(cell.measure.objectivesAllDoneAtHour, where).toEqual({ min: null, max: null });
        }
      }
    }
    // Na semana do ritmo Tranquilo o inverno ainda não chegou.
    const half = matrix.cells.filter((cell) => cell.window === 'week' && cell.timeScale === 0.5);
    for (const cell of half) {
      expect(cell.measure.objectivesDone.min, cell.key).toBeGreaterThanOrEqual(11);
      expect(cell.measure.objectivesDone.max, cell.key).toBeLessThanOrEqual(
        cell.profile.id === 'explorador' ? 15 : 14,
      );
    }
  });

  it('a Torre de Vigia chega cedo para quem segue os objetivos (V2E-T1, V2E-T4)', () => {
    const gameYears = (run: MatrixRun) => (run.realHours * run.timeScale) / YEAR_GAME_HOURS;
    const fullYears = matrix.runs.filter((run) => gameYears(run) >= 1);
    expect(fullYears.length).toBeGreaterThan(0);
    const finals = fullYears.map((run) => run.summary.threat.final);
    expect(Math.max(...finals)).toBe(approved.exact.lord.threatMax);
    expect(finals.filter((value) => value >= 80).length).toBe(approved.exact.lord.threat80);
    expect(Math.min(...finals)).toBeLessThan(balance.threat.raidChanceAbove);
  });

  it('a Paliçada sai logo depois da Torre: o bot a ergue quando a Ameaça conhecida passa do limiar ou o objetivo a pede (V2E-T3, V2E-T4)', () => {
    for (const cell of matrix.cells.filter((entry) => entry.profile.id !== 'preguicoso')) {
      const tower = cell.measure.milestones.watchtower;
      const wall = cell.measure.milestones.palisade;
      if (tower?.min != null && wall?.min != null) {
        expect(wall.min, cell.key).toBeGreaterThan(tower.min);
      }
    }
    for (const run of matrix.runs) {
      const { raids } = run.summary;
      const where = `${run.window}/${run.timeScale}/${run.profile.id}/${run.seed}`;
      expect(raids.suffered + raids.repelled, where).toBeGreaterThan(0);
      // Quem tem a Paliçada no nível 2 repele; quem não tem, sofre: nunca os dois ao contrário.
      if (raids.palisade === 0) {
        expect(raids.repelled, where).toBe(0);
      }
    }
  });

  it('nenhum bot dá ordens que o motor recusa, em nenhum ritmo e em nenhuma dificuldade', () => {
    for (const run of [...matrix.runs, ...others.peasant.runs, ...others.ironKing.runs]) {
      expect(run.summary.refusedByCode, `${run.window}/${run.timeScale}/${run.profile.id}`).toEqual(
        {},
      );
    }
    expect(matrix.runs.every((run) => run.summary.commandsAccepted > 5)).toBe(true);
  });

  it('a fome do Regular fica no Rápido, com 5% de folga', () => {
    const regular = matrix.cells.filter((cell) => cell.profile.id === 'regular');
    expect(regular).toHaveLength(WINDOWS.length * paces.length);
    for (const cell of regular) {
      const maximum = cell.timeScale === 3 ? (baselineFor(cell.key)?.famineHours ?? NaN) : 0;
      expect(cell.measure.famineHours, cell.key).toEqual({ min: 0, max: maximum });
      expect(cell.band?.famineHoursMax, cell.key).toBe(Math.ceil((maximum * 105) / 100));
    }
  });

  it('a meta de desperdício é cumprida no Normal e no Tranquilo; no Rápido, não (R1–R3)', () => {
    expect(WASTE_STREAK_GOAL).toEqual({ sessionsPerDay: 2, gameHours: 8 });
    const goal = wasteGoalCells(matrix.cells);
    expect(goal).toHaveLength(WINDOWS.length * paces.length);
    expect(goal.every(({ cell }) => cell.profile.id === 'regular')).toBe(true);
    const over = Object.fromEntries(
      goal.filter(({ met }) => !met).map(({ cell, gameHours }) => [cell.key, gameHours]),
    );
    expect(over).toEqual({
      'week/3/regular': approved.bands.lord['week/3/regular'].wasteStreak,
      'year/3/regular': approved.bands.lord['year/3/regular'].wasteStreak,
    });
    expect(goal.filter(({ met }) => met).map(({ cell }) => cell.key)).toEqual([
      'week/1/regular',
      'week/0.5/regular',
      'year/1/regular',
      'year/0.5/regular',
    ]);
    const beyond = matrix.runs.filter(
      (run) =>
        run.window === 'week' &&
        run.timeScale === 1 &&
        run.profile.id === 'regular' &&
        Math.max(...Object.values(run.summary.wasteStreakGameHours)) > WASTE_STREAK_GOAL.gameHours,
    );
    // R1–R3: nenhuma das 50 sementes do Normal ultrapassa a meta.
    expect(beyond.map((run) => run.seed)).toEqual([]);
    const overIn = (difficulty: 'peasant' | 'ironKing') =>
      wasteGoalCells(others[difficulty].cells)
        .filter(({ met }) => !met)
        .map(({ cell }) => cell.key);
    expect(overIn('peasant')).toEqual(['week/3/regular', 'year/3/regular']);
    expect(overIn('ironKing')).toEqual(['week/3/regular', 'year/3/regular']);
  });

  it('o excedente parado de madeira caiu em relação à v0.1, em todo ritmo', () => {
    const before: Record<number, number> = { 3: 40_872, 1: 10_017, 0.5: 1_609 };
    for (const timeScale of paces) {
      const cell = matrix.cells.find(
        (entry) => entry.key === cellKey('week', timeScale, 'regular'),
      );
      const parked = cell?.measure.surplus.wood.max ?? Infinity;
      if (timeScale >= 1) {
        expect(parked, `ritmo ${timeScale}`).toBeLessThan(before[timeScale] ?? 0);
      }
      const unused = matrix.runs
        .filter(
          (run) =>
            run.window === 'week' && run.timeScale === timeScale && run.profile.id === 'regular',
        )
        .map((run) => run.summary.surplus.wood + run.summary.wasted.wood)
        .sort((a, b) => a - b);
      const median = unused[Math.floor(unused.length / 2)] ?? Infinity;
      expect(median, `ritmo ${timeScale}`).toBeLessThan(before[timeScale] ?? 0);
    }
  });

  it('a sequência desperdiçando tem limite em toda célula: o medido com 5% de folga', () => {
    for (const cell of matrix.cells) {
      const limit = cell.band?.wasteStreakMax ?? -1;
      const worst = cell.measure.wasteStreakWorst.max;
      expect(limit, cell.key).toBeGreaterThanOrEqual(worst);
      expect(limit, cell.key).toBeLessThanOrEqual(Math.ceil(worst * 1.05));
    }
  });

  it('todo ritmo tem limite de excedente parado para cada material, e o limite é o medido com 5% de folga', () => {
    for (const cell of matrix.cells) {
      for (const [resource, range] of Object.entries(cell.measure.surplus)) {
        const limit = cell.band?.surplusMax[resource as keyof typeof cell.measure.surplus] ?? 0;
        expect(limit, `${cell.key} ${resource}`).toBeGreaterThanOrEqual(range.max);
        expect(limit, `${cell.key} ${resource}`).toBeLessThanOrEqual(Math.ceil(range.max * 1.05));
      }
    }
  });

  it('com 1 sessão por dia do bot econômico, nenhuma fome nas primeiras 24 h, em nenhum ritmo', async () => {
    for (const timeScale of paces) {
      const lazy = await simulate({
        seed: 'pedra-alta-golden',
        days: 7,
        strategy: 'economico',
        sessionsPerDay: 1,
        timeScale,
      });
      expect(lazy.rows.slice(0, 24).some((row) => row.famine)).toBe(false);
      const firstFamine = lazy.events.find((event) => event.type === 'famineStarted');
      expect(
        firstFamine === undefined || firstFamine.atMs > 24 * 3_600_000 * timeScale,
        `ritmo ${timeScale}`,
      ).toBe(true);
    }
  });
});

describe('as duas janelas da matriz', () => {
  const cell = (window: 'week' | 'year', timeScale: number) => {
    const found = matrix.cells.find((entry) => entry.key === cellKey(window, timeScale, 'regular'));
    if (found === undefined) {
      throw new Error(`Célula ausente: ${window}/${timeScale}/regular.`);
    }
    return found;
  };

  it('não se misturam: no ritmo 1 são a mesma partida, nos outros medem durações diferentes', () => {
    expect(cell('year', 1).measure).toEqual(cell('week', 1).measure);
    expect(cell('week', 3)).toMatchObject({ realHours: 168, gameYears: 3 });
    expect(cell('year', 3)).toMatchObject({ realHours: 56, gameYears: 1 });
    expect(cell('week', 0.5)).toMatchObject({ realHours: 168, gameYears: 0.5 });
    expect(cell('year', 0.5)).toMatchObject({ realHours: 336, gameYears: 1 });
    expect(cell('year', 3).measure).not.toEqual(cell('week', 3).measure);
  });
});
