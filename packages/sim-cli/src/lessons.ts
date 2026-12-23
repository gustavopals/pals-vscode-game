import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  type DifficultyId,
  DIFFICULTY_IDS,
  LESSON_IDS,
  type LessonId,
  lessons,
} from '@lotg/content';
import {
  advanceTo,
  createInitialState,
  deriveViewState,
  type EngineViewState as ViewState,
  type GameEvent,
  type GameState,
} from '@lotg/engine';

import { botFor, type StrategyName } from './bots';
import type { Act, Bot } from './bots/types';
import { applySimCommand, type SimCommand as Command } from './engine';

/**
 * O ensaio das lições da Academia (v0.7, V7D-T1): cada partida corre uma vez até a virada do Ano 2 e
 * dali se abre em uma cópia por lição, mais a cópia sem lição nenhuma. O bot é o mesmo nas cópias; a
 * única diferença é que ele ergue a Academia e pede aquela lição. Compara-se do Ano 2 em diante.
 *
 *   pnpm lessons                                 40 sementes, todas as lições
 *   pnpm lessons --lessons ditches,cellars       só essas
 *
 * O laço só deriva a visão nas visitas (o de `simulate` a deriva a cada hora). Não tem faixa e não
 * reprova nada: a tabela vai para `docs/balance-v0.7.md`.
 */
type Variant = LessonId | 'none';
const HOUR_MS = 3_600_000;
const YEAR_MS = 84 * 2 * HOUR_MS;
const WINTER_MS = 72 * 2 * HOUR_MS;

type Tally = {
  years: number;
  wins: number;
  glorious: number;
  points: number;
  coldHours: number;
  famineHours: number;
  /** Médias ao fim de cada ano. */
  villagers: number;
  levels: number;
  xp: number;
  wood: number;
  works: number;
  /** Obras começadas no inverno e as horas de jogo que levaram. */
  winterWorks: number;
  winterHours: number;
  learnedAt: number | null;
};
type Run = { strategy: StrategyName; seed: string; variant: Variant; tally: Tally };

/** O bot de sempre e, antes dele, quem quer uma lição só. */
function withLesson(bot: Bot, lesson: Variant): Bot {
  if (lesson === 'none') return bot;
  return async (view, act) => {
    let current: ViewState = view;
    const { academy } = current;
    if (academy !== undefined && !academy.built) {
      const work = current.constructions.available.find((entry) => entry.building === 'academy');
      if (work?.blockedCode === null) {
        current = await act('startConstruction', { building: 'academy' });
      }
    }
    if (academy?.options.find((option) => option.id === lesson)?.blockedCode === null) {
      current = await act('startLesson', { lessonId: lesson });
    }
    await bot(current, act);
  };
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

async function play(
  from: GameState,
  bot: Bot,
  visitMs: number,
  untilMs: number,
  seen: (events: readonly GameEvent[], state: GameState) => void,
): Promise<GameState> {
  let state = from;
  let orders = 0;
  const view = () => deriveViewState(state, state.lastProcessedAt);
  const act: Act = async (type, payload) => {
    orders += 1;
    const command = { commandId: `${state.lastProcessedAt}-${orders}`, type, payload } as Command;
    const result = applySimCommand(state, command, state.lastProcessedAt);
    if (result.ok) {
      state = result.state;
      seen(result.events, state);
    }
    return view();
  };
  for (let at = state.lastProcessedAt; at < untilMs; at += visitMs) {
    // A virada do ano é parada à parte, para o retrato do fim de cada ano.
    for (const stop of [Math.floor(at / YEAR_MS) * YEAR_MS, at]) {
      if (stop < state.lastProcessedAt) continue;
      const advanced = advanceTo(state, stop);
      state = advanced.state;
      seen(advanced.events, state);
    }
    await bot(view(), act);
  }
  const last = advanceTo(state, untilMs);
  seen(last.events, last.state);
  return last.state;
}

async function measure(
  strategy: StrategyName,
  seed: string,
  variants: readonly Variant[],
  options: { years: number; timeScale: number; difficulty: DifficultyId },
): Promise<Run[]> {
  const { years, timeScale, difficulty } = options;
  const visits = strategy === 'preguicoso' ? 1 : 3;
  const visitMs = Math.round((24 / visits) * HOUR_MS * timeScale);
  const bot = botFor(strategy, visits);
  const start = createInitialState(seed, {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: 20,
    difficulty,
    timeScale,
  });
  // A primeira visita do Ano 2 é a mesma em todas as cópias.
  const fork = Math.ceil(YEAR_MS / visitMs) * visitMs;
  const second = await play(start, bot, visitMs, fork, () => {});
  const runs: Run[] = [];
  for (const variant of variants) {
    const tally: Tally = {
      years: 0,
      wins: 0,
      glorious: 0,
      points: 0,
      coldHours: 0,
      famineHours: 0,
      villagers: 0,
      levels: 0,
      xp: 0,
      wood: 0,
      works: 0,
      winterWorks: 0,
      winterHours: 0,
      learnedAt: null,
    };
    const open: { cold: number | null; famine: number | null } = { cold: null, famine: null };
    const begun = new Map<string, number>();
    const close = (key: 'cold' | 'famine', atMs: number) => {
      const since = open[key];
      if (since !== null) tally[`${key}Hours`] += (atMs - since) / HOUR_MS;
      open[key] = null;
    };
    const end = await play(
      second,
      withLesson(bot, variant),
      visitMs,
      years * YEAR_MS,
      (events, state) => {
        for (const { type, atMs, data } of events) {
          if (type === 'coldStarted') open.cold = atMs;
          if (type === 'famineStarted') open.famine = atMs;
          if (type === 'coldEnded') close('cold', atMs);
          if (type === 'famineEnded') close('famine', atMs);
          if (type === 'constructionFinished' || type === 'buildingFounded') tally.works += 1;
          const building = String(data.building);
          if (type === 'constructionStarted' || type === 'constructionAutoStarted') {
            if (atMs % YEAR_MS >= WINTER_MS) begun.set(building, atMs);
          }
          const since = begun.get(building);
          if (type === 'constructionCancelled') begun.delete(building);
          if (type === 'constructionFinished' && since !== undefined) {
            begun.delete(building);
            tally.winterWorks += 1;
            tally.winterHours += (atMs - since) / HOUR_MS;
          }
          if (type === 'lessonLearned') tally.learnedAt ??= atMs / YEAR_MS + 1;
          if (type === 'yearEnded') {
            tally.years += 1;
            tally.wins += data.siegeResult === 'victory' || data.siegeResult === 'glorious' ? 1 : 0;
            tally.glorious += data.siegeResult === 'glorious' ? 1 : 0;
            tally.points += Number(data.score);
            tally.villagers += state.settlement.population.villagers;
            tally.levels += sum(Object.values({ ...state.settlement.buildings, academy: 0 }));
            tally.xp += sum(state.guild.heroes.map((hero) => hero.level * 1_000 + hero.xp));
            tally.wood += state.settlement.resources.wood / 1_000;
          }
        }
      },
    );
    close('cold', end.lastProcessedAt);
    close('famine', end.lastProcessedAt);
    runs.push({ strategy, seed, variant, tally });
  }
  return runs;
}

const { values } = parseArgs({
  args: process.argv.slice(2).filter((arg) => arg !== '--'),
  options: {
    lessons: { type: 'string', default: LESSON_IDS.join(',') },
    strategies: { type: 'string', default: 'economico,explorador,preguicoso' },
    seeds: { type: 'string', default: '40' },
    // Sementes a pular: as próximas 40 conferem um resultado sem escolhê-lo.
    skip: { type: 'string', default: '0' },
    years: { type: 'string', default: '5' },
    pace: { type: 'string', default: '3' },
    difficulty: { type: 'string', default: 'lord' },
    jobs: { type: 'string', default: '4' },
    part: { type: 'string' },
  },
});
const jobs = Math.max(1, Math.min(4, Number(values.jobs)));
const variants: Variant[] = [
  'none',
  ...LESSON_IDS.filter((id) => values.lessons.split(',').includes(id)),
];
const strategyNames = values.strategies.split(',') as StrategyName[];
const difficulty = DIFFICULTY_IDS.find((id) => id === values.difficulty) ?? 'lord';
const seeds = Array.from(
  { length: Number(values.seeds) },
  (_, index) => `pedra-alta-${String(index + 1 + Number(values.skip)).padStart(3, '0')}`,
);
const work = seeds.flatMap((seed) => strategyNames.map((strategy) => ({ seed, strategy })));

if (values.part !== undefined) {
  const runs: Run[] = [];
  for (const { seed, strategy } of work.filter(
    (_, index) => index % jobs === Number(values.part),
  )) {
    runs.push(
      ...(await measure(strategy, seed, variants, {
        years: Number(values.years),
        timeScale: Number(values.pace),
        difficulty,
      })),
    );
  }
  process.stdout.write(JSON.stringify(runs));
} else {
  const parts = await Promise.all(
    Array.from({ length: jobs }, async (_, part) => {
      const child = spawn(
        process.execPath,
        [
          '--import',
          'tsx',
          fileURLToPath(import.meta.url),
          ...process.argv.slice(2),
          '--part',
          String(part),
        ],
        { stdio: ['ignore', 'pipe', 'inherit'] },
      );
      let out = '';
      child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
        out += chunk;
      });
      const [code] = await once(child, 'close');
      if (code !== 0) throw new Error(`O ensaio parou na parte ${part}.`);
      return JSON.parse(out) as Run[];
    }),
  );
  process.stdout.write(report(parts.flat()));
}

/** Uma tabela por perfil; a diferença de Vitória traz o erro-padrão, semente a semente. */
function report(runs: readonly Run[]): string {
  const number = (value: number, digits = 0) => value.toFixed(digits).replace('.', ',');
  const lines = [
    `${seeds.length} sementes, Anos 2 a ${values.years}, ritmo ${values.pace}, ${difficulty}`,
  ];
  for (const strategy of strategyNames) {
    lines.push(
      '',
      strategy,
      '| Lição | Vitórias | Diferença (erro) | Gloriosas | Pontos/ano | Frio (h/ano) | Fome (h/ano) | Aldeões | Níveis | Obras/ano | Obras no inverno | Horas de cada | Madeira | Experiência/ano | Aprendida em |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    );
    const of = (variant: Variant) =>
      runs.filter((run) => run.strategy === strategy && run.variant === variant);
    const plain = new Map(of('none').map((run) => [run.seed, run.tally]));
    for (const variant of variants) {
      const tallies = of(variant);
      const years = sum(tallies.map((run) => run.tally.years));
      const per = (key: Exclude<keyof Tally, 'learnedAt'>, digits = 0, factor = 1) =>
        number((factor * sum(tallies.map((run) => run.tally[key]))) / years, digits);
      const gaps = tallies.map(
        ({ seed, tally }) =>
          (100 * tally.wins) / tally.years - (100 * plain.get(seed)!.wins) / plain.get(seed)!.years,
      );
      const gap = sum(gaps) / gaps.length;
      const error = Math.sqrt(
        sum(gaps.map((value) => (value - gap) ** 2)) / (gaps.length - 1) / gaps.length,
      );
      const learned = tallies.flatMap((run) => run.tally.learnedAt ?? []);
      lines.push(
        `| ${[
          lessons.find((lesson) => lesson.id === variant)?.label ?? 'Nenhuma',
          `${per('wins', 1, 100)}%`,
          variant === 'none' ? '' : `${gap > 0 ? '+' : ''}${number(gap, 1)} (${number(error, 1)})`,
          `${per('glorious', 1, 100)}%`,
          per('points'),
          per('coldHours', 1),
          per('famineHours', 1),
          per('villagers', 1),
          per('levels', 1),
          per('works', 1),
          per('winterWorks', 1),
          number(
            sum(tallies.map((run) => run.tally.winterHours)) /
              sum(tallies.map((run) => run.tally.winterWorks)),
            1,
          ),
          per('wood'),
          per('xp'),
          learned.length === 0
            ? ''
            : `Ano ${number(sum(learned) / learned.length, 1)}, ${learned.length} de ${tallies.length}`,
        ].join(' | ')} |`,
      );
    }
  }
  return `${lines.join('\n')}\n`;
}
