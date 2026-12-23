import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  type Arrival,
  arrivalsOf,
  countArrivals,
  emptyPeriod,
  fullPeriods,
  type FullPeriod,
  longestFirstHourWait,
  noveltyOf,
  PERIOD_DAYS,
  type Period,
  secondGame,
} from './arrivals';
import { botFor } from './bots';
import { curioso } from './bots/curioso';
import { simulate } from './simulate';

// Os perfis e a cadência da medida do roadmap da v0.6, §7. Quem visita uma ou duas vezes por dia
// recebe menos cartas e as repete menos: misturar cadências muda a porcentagem sem mudar o jogo.
const STRATEGIES = ['economico', 'explorador', 'ousado'] as const;
type Strategy = (typeof STRATEGIES)[number];
// As sementes daquela medida, `nov-a` a `nov-e`, e as letras seguintes para amostras maiores.
const SEEDS = [...'abcdefghijklmnopqrstuvwxyz'].map((letter) => `nov-${letter}`);
/** Envelope de teste, sem relação com partida nenhuma: o de verdade só o servidor sabe calcular. */
const TEST_ENVELOPE = '0'.repeat(48);
/** Depois de quantos dias da primeira partida o jogador funda a segunda. */
const PLAYED_DAYS = [3, 10, 20];
/** A primeira hora é medida à parte: uma visita a cada cinco minutos, por três horas reais. */
const FIRST_HOURS = 3;
const FIRST_VISITS_PER_DAY = 288;

const { values } = parseArgs({
  args: process.argv.slice(2).filter((arg) => arg !== '--'),
  options: {
    days: { type: 'string', default: '20' },
    'time-scale': { type: 'string', default: '3' },
    seeds: { type: 'string', default: '2' },
    sessions: { type: 'string', default: '4' },
    jobs: { type: 'string', default: '2' },
    // Os robôs de referência como são, sem Sino nem Academia: a partida das medidas já escritas.
    reference: { type: 'boolean', default: false },
    part: { type: 'string' },
  },
});
const days = Number(values.days);
const timeScale = Number(values['time-scale']);
const seeds = Number(values.seeds);
const sessionsPerDay = Number(values.sessions);
const jobs = Number(values.jobs);
const within = (value: number, max: number) =>
  Number.isInteger(value) && value >= 1 && value <= max;
if (
  !within(days, 30) ||
  !within(seeds, SEEDS.length) ||
  !within(sessionsPerDay, 24) ||
  !within(jobs, 4) ||
  !Number.isFinite(timeScale) ||
  timeScale <= 0
) {
  throw new Error(
    'Use 1 a 30 dias, 1 a 26 sementes, 1 a 24 sessões por dia, 1 a 4 processos e ritmo positivo.',
  );
}

type Game = { strategy: Strategy; seed: string; old: Period[]; arrivals: Arrival[]; wait: number };

const periods = () => Array.from({ length: Math.ceil(days / PERIOD_DAYS) }, emptyPeriod);

async function play(strategy: Strategy, seed: string): Promise<Game> {
  const run = async (visits: number, length: { days: number; hours?: number }) => {
    const bot = botFor(strategy, visits);
    const { events } = await simulate({
      seed,
      ...length,
      timeScale,
      sessionsPerDay: visits,
      strategy,
      eventsOnly: true,
      ...(values.reference ? { bot } : { bot: curioso(bot), bellEnvelope: TEST_ENVELOPE }),
    });
    return events;
  };
  const events = await run(sessionsPerDay, { days });
  const old = periods();
  countArrivals(events, timeScale, days, old);
  const start = await run(FIRST_VISITS_PER_DAY, { days: 1, hours: FIRST_HOURS });
  return {
    strategy,
    seed,
    old,
    arrivals: arrivalsOf(events, timeScale, days),
    wait: longestFirstHourWait(start, timeScale, FIRST_HOURS * 60),
  };
}

const work = SEEDS.slice(0, seeds).flatMap((seed) =>
  STRATEGIES.map((strategy) => ({ seed, strategy })),
);

if (values.part !== undefined) {
  const games: Game[] = [];
  for (const [index, { strategy, seed }] of work.entries()) {
    if (index % jobs === Number(values.part)) games.push(await play(strategy, seed));
  }
  process.stdout.write(JSON.stringify(games));
} else {
  const parts = await Promise.all(
    Array.from({ length: jobs }, async (_, part) => {
      const child = spawn(
        process.execPath,
        [
          '--import',
          'tsx',
          fileURLToPath(import.meta.url),
          ...process.argv.slice(2).filter((arg) => arg !== '--'),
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
      if (code !== 0) throw new Error(`A medida parou na parte ${part}.`);
      return JSON.parse(out) as Game[];
    }),
  );
  report(parts.flat());
}

function report(games: readonly Game[]): void {
  const number = (value: number) => value.toFixed(1).replace('.', ',');
  const percent = (part: number, all: number) =>
    all === 0 ? '—' : `${Math.round((100 * part) / all)}%`;
  const line = (...cells: (string | number)[]) => console.log(cells.join('\t'));
  const range = (index: number) =>
    `${PERIOD_DAYS * index + 1} a ${Math.min(days, PERIOD_DAYS * (index + 1))}`;
  const groups = [
    ...STRATEGIES.map((strategy) => ({
      label: strategy as string,
      games: games.filter((game) => game.strategy === strategy),
    })),
    { label: 'total', games },
  ];
  const sumOf = <T extends Record<string, number>>(rows: readonly T[], key: keyof T) =>
    rows.reduce((sum, row) => sum + row[key]!, 0);

  console.log(
    `${games.length} partidas: ${seeds} sementes por perfil, ${sessionsPerDay} sessões por dia, ritmo ${timeScale}×.`,
  );
  console.log(
    values.reference
      ? 'Robôs de referência: sem o Sino e sem a Academia.'
      : 'Os robôs abrem o Sino, com um envelope de teste, e pedem as lições da Academia.',
  );

  console.log('\nConta antiga: cartas, histórias e laços. De Cartas em diante, média por partida.');
  line(
    ...['Perfil', 'Dias', 'Inéditas/total', 'Novidade', 'Cartas', 'Inéditas'],
    ...['Distintas', 'Histórias', 'Laços', 'Decisões'],
  );
  for (const { label, games: group } of groups) {
    periods().forEach((_, index) => {
      const rows = group.map((game) => game.old[index]!);
      const each = rows.map(noveltyOf);
      const [novel, all] = [sumOf(each, 'novel'), sumOf(each, 'all')];
      line(
        ...[label, range(index), `${novel}/${all}`, percent(novel, all)],
        ...(['cards', 'fresh', 'distinct', 'stories', 'bonds', 'decisions'] as const).map((key) =>
          number(sumOf(rows, key) / group.length),
        ),
      );
    });
  }

  console.log('\nRégua nova: soma opções do ano, folhas do Sino e lições. Médias por partida.');
  line(
    ...['Perfil', 'Dias', 'Novidade', 'Novas', 'Chegam', 'Opções do ano', 'Folhas', 'Lições'],
    ...['Dias sem nada novo', 'Idem, pela conta antiga'],
  );
  for (const { label, games: group } of groups) {
    const full = group.map((game) => fullPeriods(game.arrivals, days));
    periods().forEach((_, index) => {
      const rows: FullPeriod[] = full.map((game) => game[index]!);
      line(
        label,
        range(index),
        percent(sumOf(rows, 'novel'), sumOf(rows, 'arrivals')),
        ...(
          ['novel', 'arrivals', 'options', 'sheets', 'lessons', 'empty', 'emptyOld'] as const
        ).map((key) => number(sumOf(rows, key) / group.length)),
      );
    });
  }

  console.log(
    '\nPrimeira hora, com uma visita a cada 5 minutos: a maior espera sem acontecimento.',
  );
  line('Perfil', 'Média (min)', 'Pior (min)');
  for (const { label, games: group } of groups) {
    const waits = group.map((game) => game.wait);
    line(
      label,
      number(waits.reduce((sum, wait) => sum + wait, 0) / waits.length),
      number(Math.max(...waits)),
    );
  }

  const window = Math.min(days, PERIOD_DAYS);
  console.log(`\nSegunda partida: os ${window} primeiros dias, em todos os pares do mesmo perfil.`);
  if (seeds < 2) {
    console.log('Precisa de duas sementes ou mais.');
    return;
  }
  line(
    ...['Perfil', 'A primeira durou', 'Cartas e histórias', 'Novas/chegam'],
    ...['Com tudo', 'Novas/chegam'],
  );
  for (const { label, games: group } of groups) {
    for (const played of [0, ...PLAYED_DAYS.filter((day) => day <= days)]) {
      const rows = group.flatMap((first) =>
        group
          .filter((second) => second.strategy === first.strategy && second.seed !== first.seed)
          .map((second) => secondGame(first.arrivals, played, second.arrivals, window)),
      );
      const [cards, cardsNovel] = [sumOf(rows, 'cards'), sumOf(rows, 'cardsNovel')];
      const [all, novel] = [sumOf(rows, 'all'), sumOf(rows, 'novel')];
      line(
        label,
        played === 0 ? '(é a primeira)' : `${played} dias`,
        percent(cardsNovel, cards),
        `${number(cardsNovel / rows.length)}/${number(cards / rows.length)}`,
        percent(novel, all),
        `${number(novel / rows.length)}/${number(all / rows.length)}`,
      );
    }
  }
}
