import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { DIFFICULTY_IDS } from '@lotg/content';
import { format } from 'prettier';
import approved from './__measured__/baseline.json';
import { type MatrixResult } from './matrix';
import { differences, witness } from './measure-diff';
import {
  baseline,
  exact,
  inputs,
  keyOf,
  reportSample,
  sampleOf,
  sealOf,
  withBands,
} from './measurements';

const sample = process.argv[2] === 'sample';
const { values } = parseArgs({
  args: process.argv.slice(3).filter((arg) => arg !== '--'),
  options: { jobs: { type: 'string', default: '3' }, apply: { type: 'boolean' } },
});
const jobs = Number(values.jobs);
if (!Number.isInteger(jobs) || jobs < 1 || jobs > 3) throw new Error('--jobs deve ser 1, 2 ou 3');
if (sample && values.apply) throw new Error('A amostra não aceita --apply');
const dir = mkdtempSync(join(tmpdir(), 'lotg-balance-'));
console.error(dir);
const queue = [...DIFFICULTY_IDS];
const file = (id: string) => join(dir, id + '.json');
async function worker() {
  for (let difficulty = queue.shift(); difficulty; difficulty = queue.shift()) {
    const child = spawn(
      process.execPath,
      [
        '--import',
        'tsx',
        fileURLToPath(new URL('./measure-worker.ts', import.meta.url)),
        difficulty,
        file(difficulty),
        sample ? 'sample' : 'measure',
      ],
      { stdio: 'inherit' },
    );
    const [code] = await once(child, 'exit');
    if (code !== 0) throw new Error('Falha na medição de ' + difficulty);
  }
}
await Promise.all(Array.from({ length: jobs }, worker));
const results = DIFFICULTY_IDS.map(
  (id) => JSON.parse(readFileSync(file(id), 'utf8')) as MatrixResult,
);
const lord = results.find((m) => m.difficulty === 'lord');
if (!lord) throw new Error('Falta Senhor');
const bandsOf = (m: MatrixResult) =>
  Object.fromEntries(m.cells.map((cell) => [cell.key, baseline(cell.measure)]));
const extremes = sample
  ? (JSON.parse(readFileSync(file('lord') + '.extremes', 'utf8')) as MatrixResult[])
  : [];
const problems = [...results, ...extremes].flatMap((m) =>
  m.runs
    .filter(
      (r) => r.summary.commandsRefused || r.summary.guild.departed || r.summary.guild.dismissed,
    )
    .map((r) => m.difficulty + '/' + keyOf(r) + ' ' + r.seed + ' recusa ou partida de herói'),
);
if (sample) {
  for (const m of [...results, ...extremes]) {
    problems.push(...m.cells.flatMap((c) => c.violations.map((v) => m.difficulty + ' ' + v)));
    for (const { key, measure } of m.cells) {
      if (m.seeds.length === 1 && key.startsWith('week/'))
        console.log(
          key,
          m.seeds[0],
          'fome (h)',
          measure.famineHours.max,
          'perdas',
          measure.villagersLost.max,
          'soldo (h)',
          measure.guild.arrearsHours.max,
        );
    }
  }
}
const candidate = {
  inputs,
  seals: Object.fromEntries(results.map((m) => [m.difficulty, sealOf(bandsOf(m))])),
  bands: Object.fromEntries(results.map((m) => [m.difficulty, bandsOf(m)])),
  exact: Object.fromEntries(
    results.map((m) => [m.difficulty, exact(m.difficulty === 'lord' ? m : sampleOf(m))]),
  ),
  report: reportSample(sample ? lord : withBands(sampleOf(lord), bandsOf(lord))),
};
const json = await format(JSON.stringify(candidate), { parser: 'json', printWidth: 100 });
writeFileSync(file('candidate'), json);
const all = differences(approved, candidate);
const isIdentity = ({ path }: (typeof all)[number]) =>
  path[0] === 'inputs' && path[1] === 'identity';
// O selo muda junto com a faixa: só aparece quando é a única diferença, sinal de JSON adulterado.
const measuredChanges = all.filter((change) => !isIdentity(change) && change.path[0] !== 'seals');
const changes = measuredChanges.length
  ? measuredChanges
  : all.filter((change) => !isIdentity(change));
for (const { path, before, after } of all.filter(isIdentity)) {
  console.error('identidade', path[2], JSON.stringify(before), '→', JSON.stringify(after));
}
for (const change of changes) {
  const { path, before, after } = change;
  if (
    sample &&
    (path[0] === 'seals' || path[0] === 'bands' || (path[0] === 'exact' && path[1] === 'lord'))
  )
    continue;
  const seed = witness(change, results);
  console.log(path.join(' '), JSON.stringify(before), '→', JSON.stringify(after), seed ?? '');
}
for (const problem of problems) console.error(problem);
if (problems.length) process.exitCode = 1;
else if (!sample && values.apply)
  writeFileSync(new URL('./__measured__/baseline.json', import.meta.url), json);
else if (!sample && changes.length) process.exitCode = 1;
if (!sample) console.error(changes.length, 'diferenças');
