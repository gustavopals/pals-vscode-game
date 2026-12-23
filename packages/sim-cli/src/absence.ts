import { parseArgs } from 'node:util';

import { advanceTo, type GameEvent } from '@lotg/engine';

import { simulate, type SimulationOptions } from './simulate';

/**
 * Quem joga um pouco e some (v0.8, Fase B; planejamento da primeira noite, seção 6). O Explorador joga
 * no Senhor, no ritmo Rápido, uma visita por hora real, e some por 72 horas, com e sem os portões do
 * Ano 1. A segunda parte prova que nada muda para quem dá ao menos uma ordem por dia.
 */
const { values } = parseArgs({
  args: process.argv.slice(2).filter((arg) => arg !== '--'),
  options: {
    seeds: { type: 'string', default: '8' },
    away: { type: 'string', default: '72' },
    'time-scale': { type: 'string', default: '3' },
  },
});
const seeds = Number(values.seeds);
const away = Number(values.away);
const timeScale = Number(values['time-scale']);
if (![seeds, away].every((value) => Number.isInteger(value) && value >= 1) || !(timeScale > 0)) {
  throw new Error('Use sementes e horas inteiras a partir de 1 e ritmo positivo.');
}

const HOUR = 3_600_000;
const YEAR = 168 * HOUR;
const SESSIONS = 24;
const ATTACKS = ['raidSuffered', 'raidRepelled'];
const list = Array.from({ length: seeds }, (_, index) => `ausencia-${index + 1}`);
const base = (seed: string, gates: boolean): SimulationOptions => ({
  seed,
  days: 1,
  timeScale,
  strategy: 'explorador',
  sessionsPerDay: SESSIONS,
  eventsOnly: true,
  gates,
});

type Row = {
  attacks: number;
  suffered: number;
  late: number;
  lateYear1: number;
  turned: number;
  falls: number;
  fallsYear1: number;
};

async function absence(seed: string, hours: number, gates: boolean): Promise<Row> {
  const played = await simulate({ ...base(seed, gates), hours });
  const leftAt = hours * HOUR * timeScale;
  const { state, events } = advanceTo(played.finalState, leftAt + away * HOUR * timeScale);
  const attacks = events.filter(({ type }) => ATTACKS.includes(type));
  const late = attacks.filter(({ atMs }) => atMs > leftAt + 24 * HOUR * timeScale);
  const falls = events.filter(({ type }) => type === 'siegeFell');
  const inYear1 = ({ atMs }: GameEvent) => atMs < YEAR;
  return {
    attacks: attacks.length,
    suffered: attacks.filter(({ type }) => type === 'raidSuffered').length,
    late: late.length,
    lateYear1: late.filter(inYear1).length,
    turned: state.stats.raids_turned ?? 0,
    falls: falls.length,
    fallsYear1: falls.filter(inYear1).length,
  };
}

const range = (numbers: number[]) => {
  const [low, high] = [Math.min(...numbers), Math.max(...numbers)];
  return low === high ? String(low) : `${low} a ${high}`;
};

console.log(
  `# ${away} horas reais de ausência, Explorador, Senhor, ritmo ${timeScale}, ${seeds} sementes\n`,
);
console.log(
  '| Portões | Jogou antes | Ataques travados | Sofridos | Travados depois de 24 h | Desses, no Ano 1 | Meia-volta | Quedas | Quedas no Ano 1 |',
);
console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
for (const gates of [false, true]) {
  for (const hours of [1, 8, 24]) {
    const rows: Row[] = [];
    for (const seed of list) rows.push(await absence(seed, hours, gates));
    const of = (key: keyof Row) => range(rows.map((row) => row[key]));
    const total = (key: keyof Row) => rows.reduce((sum, row) => sum + row[key], 0);
    console.log(
      `| ${gates ? 'sim' : 'não'} | ${hours} h | ${of('attacks')} | ${of('suffered')} | ${of('late')} | ${of('lateYear1')} | ${of('turned')} | ${total('falls')} em ${seeds} | ${total('fallsYear1')} em ${seeds} |`,
    );
  }
}

console.log('\n# Quem dá ao menos uma ordem por dia: a partida com portões contra a sem portões\n');
console.log('| Visitas por dia | Fechamentos | Partidas iguais |');
console.log('| ---: | ---: | ---: |');
for (const sessionsPerDay of [1, 4]) {
  let closed = 0;
  let same = 0;
  for (const seed of list) {
    const play = (gates: boolean) =>
      simulate({ ...base(seed, gates), days: 4, sessionsPerDay, eventsOnly: true });
    const [plain, guarded] = [await play(false), await play(true)];
    closed += guarded.events.filter(({ type }) => type === 'gatesClosed').length;
    // `gates` é o instante da última ordem: só existe na partida com a regra.
    const bare = ({ finalState, events }: typeof plain) =>
      JSON.stringify({ state: { ...finalState, gates: null }, events });
    if (bare(plain) === bare(guarded)) same += 1;
  }
  console.log(`| ${sessionsPerDay} | ${closed} | ${same} em ${seeds} |`);
}
