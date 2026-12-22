import {
  exactObject,
  listOf,
  literal,
  natural,
  nullable,
  positive,
  text,
  type Shape,
} from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV51 } from './v51';

const lettersShape = listOf(
  exactObject({ id: text, instanceId: text, atMs: natural, optionId: nullable(text) }),
);

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

type Letters = { id: string; instanceId: string; atMs: number }[];

export const stateV52: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules)) return `${at('rules')}: raiz sem regras`;
  const { neighbors, ...rest } = value;
  const { neighbors: rule, ...rules } = value.rules;
  if (!object(neighbors) || Object.keys(neighbors).sort().join() !== 'letters,regard') {
    return `${at('neighbors')}: esperava só as cartas e a estima`;
  }
  const { letters, regard } = neighbors;
  if (
    !object(regard) ||
    Object.values(regard).some((level) => !Number.isInteger(level) || Math.abs(level as number) > 2)
  ) {
    return `${at('neighbors.regard')}: esperava um inteiro de -2 a 2 por casa`;
  }
  const invalid =
    literal(52)(value.schemaVersion, at('schemaVersion')) ??
    positive(rule, at('rules.neighbors')) ??
    lettersShape(letters, at('neighbors.letters')) ??
    stateV51({ ...rest, schemaVersion: 51, rules }, path);
  if (invalid) return invalid;

  // Cada carta chega uma vez, em ordem, com um número que o contador das histórias já deu.
  const list = letters as Letters;
  const issued = Number((value.ids as StoredState).story ?? 0);
  const echoes = (value.council as { stories: { open: { instanceId: string }[] } }).stories.open;
  const instances = [...echoes, ...list].map((entry) => entry.instanceId);
  if (
    new Set(list.map((entry) => entry.id)).size !== list.length ||
    new Set(instances).size !== instances.length ||
    list.some(
      ({ instanceId, atMs }, index) =>
        !/^story-[1-9][0-9]*$/.test(instanceId) ||
        Number(instanceId.slice('story-'.length)) > issued ||
        atMs > (value.lastProcessedAt as number) ||
        (index > 0 && atMs <= list[index - 1]!.atMs),
    )
  ) {
    return `${at('neighbors.letters')}: carta repetida, fora de ordem ou fora do contador`;
  }
  return null;
};

export const v51ToV52: MigrationStep = {
  from: 51,
  shape: stateV51,
  summary: 'Abre a correspondência das casas vizinhas, que começa no ano seguinte.',
  migrate: (state) => ({
    ...state,
    schemaVersion: 52,
    rules: {
      ...(state.rules as StoredState),
      neighbors: (state.clock as { year: number }).year + 1,
    },
    neighbors: { letters: [], regard: {} },
  }),
};
