import { writeFileSync } from 'node:fs';
import { DIFFICULTY_IDS } from '@lotg/content';
import { MATRIX_SEEDS, runMatrix, PROFILES } from './matrix';

const [id, path, mode] = process.argv.slice(2);
const difficulty = DIFFICULTY_IDS.find((d) => d === id);
if (!difficulty || !path) throw new Error('Dificuldade ou destino ausente');
const sample = mode === 'sample';
const result = await runMatrix({
  difficulty,
  seeds: sample ? MATRIX_SEEDS.slice(0, 3) : MATRIX_SEEDS,
});
writeFileSync(path, JSON.stringify(result));

// Só as células históricas, com a posição da semente na rodada de 50.
if (sample && difficulty === 'lord') {
  const extremes = [];
  for (const [number, id] of [
    [9, 'regular'],
    [36, 'explorador'],
    [46, 'explorador'],
  ] as const) {
    const seed = MATRIX_SEEDS[number - 1];
    const profile = PROFILES.find((p) => p.id === id);
    if (!seed || !profile) throw new Error('Extremo desconhecido');
    const m = await runMatrix({
      difficulty,
      timeScales: [3],
      profiles: [profile],
      seeds: [seed],
      seedIndices: [number - 1],
    });
    extremes.push(m);
  }
  writeFileSync(path + '.extremes', JSON.stringify(extremes));
}
