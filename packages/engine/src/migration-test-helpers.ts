import { migrateState } from './migrations';
// O texto de cada retrato, lido pelo Vitest: cada teste interpreta a sua própria cópia.
const files = import.meta.glob<string>('./__fixtures__/state-v*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});

type Fixture = { name: string; version: number; timeScale: number; text: string };

export const fixtures: Fixture[] = Object.entries(files)
  .map(([path, text]) => {
    const name = path.slice(path.lastIndexOf('/') + 1);
    const version = Number(/^state-v(\d+)-/.exec(name)?.[1]);
    // O ritmo da versão 1 não estava no estado: vinha da linha da partida, e o bot jogou no 3.
    // Da versão 2 em diante ele está gravado, e quem carrega informa o mesmo número.
    const stored = (JSON.parse(text) as { settings: { timeScale?: number } }).settings.timeScale;
    return { name, version, timeScale: stored ?? (name.includes('-3x') ? 3 : 1), text };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const read = (fixture: Fixture) => JSON.parse(fixture.text) as Record<string, unknown>;
export const migrated = (fixture: Fixture) =>
  migrateState(read(fixture), { timeScale: fixture.timeScale });

// Ordenação independente da localidade. Uma versão acrescentada ao fim não redistribui as antigas.
export function migrationSlice(part?: string) {
  if (part === undefined) return fixtures;
  if (!/^[1-4]\/4$/.test(part)) throw new Error('MIGRATION_SLICE deve ser 1/4, 2/4, 3/4 ou 4/4');
  const offset = Number(part[0]) - 1;
  return [...fixtures]
    .sort((a, b) => a.version - b.version || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .filter((_, i) => i % 4 === offset);
}
