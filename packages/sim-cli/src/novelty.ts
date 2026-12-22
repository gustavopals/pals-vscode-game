import { parseArgs } from 'node:util';

import { countArrivals, emptyPeriod, noveltyOf, PERIOD_DAYS, type Period } from './arrivals';
import { simulate } from './simulate';

// Os perfis e a cadência da medida do roadmap da v0.6, §7. Quem visita uma ou duas vezes por dia
// recebe menos cartas e as repete menos: misturar cadências muda a porcentagem sem mudar o jogo.
const STRATEGIES = ['economico', 'explorador', 'ousado'] as const;
// As sementes daquela medida, `nov-a` a `nov-e`, e as letras seguintes para amostras maiores.
const SEEDS = [...'abcdefghijklmnopqrstuvwxyz'].map((letter) => `nov-${letter}`);

const { values } = parseArgs({
  args: process.argv.slice(2).filter((arg) => arg !== '--'),
  options: {
    days: { type: 'string', default: '20' },
    'time-scale': { type: 'string', default: '3' },
    seeds: { type: 'string', default: '5' },
    sessions: { type: 'string', default: '4' },
  },
});
const days = Number(values.days);
const timeScale = Number(values['time-scale']);
const seeds = Number(values.seeds);
const sessionsPerDay = Number(values.sessions);
const within = (value: number, max: number) =>
  Number.isInteger(value) && value >= 1 && value <= max;
if (
  !within(days, 30) ||
  !within(seeds, SEEDS.length) ||
  !within(sessionsPerDay, 24) ||
  !Number.isFinite(timeScale) ||
  timeScale <= 0
) {
  throw new Error('Use 1 a 30 dias, 1 a 26 sementes, 1 a 24 sessões por dia e ritmo positivo.');
}

const periods = () => Array.from({ length: Math.ceil(days / PERIOD_DAYS) }, emptyPeriod);
const average = (sum: number, games: number) => (sum / games).toFixed(1).replace('.', ',');

function print(label: string, rows: readonly Period[], games: number): void {
  rows.forEach((row, index) => {
    const { novel, all } = noveltyOf(row);
    const first = PERIOD_DAYS * index + 1;
    console.log(
      [
        label,
        `${first} a ${Math.min(days, first + PERIOD_DAYS - 1)}`,
        `${novel}/${all}`,
        all === 0 ? '—' : `${Math.round((100 * novel) / all)}%`,
        ...[row.cards, row.fresh, row.distinct, row.stories, row.bonds, row.decisions].map((sum) =>
          average(sum, games),
        ),
      ].join('\t'),
    );
  });
}

console.log(
  `${seeds} sementes por perfil, ${sessionsPerDay} sessões por dia, ritmo ${timeScale}×.`,
);
console.log('Da coluna Cartas em diante, média por partida.\n');
console.log(
  'Perfil\tDias\tInéditas/total\tNovidade\tCartas\tInéditas\tDistintas\tHistórias\tLaços\tDecisões',
);
const total = periods();
for (const strategy of STRATEGIES) {
  const rows = periods();
  for (const seed of SEEDS.slice(0, seeds)) {
    const { events } = await simulate({ seed, days, timeScale, sessionsPerDay, strategy });
    countArrivals(events, timeScale, days, rows);
  }
  rows.forEach((row, index) => {
    const sum = total[index];
    if (sum === undefined) return;
    for (const key of Object.keys(row) as (keyof Period)[]) sum[key] += row[key];
  });
  print(strategy, rows, seeds);
}
print('total', total, seeds * STRATEGIES.length);
