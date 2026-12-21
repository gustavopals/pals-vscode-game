import {
  exactObject,
  listOf,
  literal,
  natural,
  nullable,
  oneOf,
  positive,
  text,
  type Shape,
} from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV47 } from './v47';

const markShape = exactObject({ id: text, year: positive });
const storiesShape = exactObject({
  open: listOf(
    exactObject({
      instanceId: text,
      storyId: text,
      markId: text,
      markYear: positive,
      arrivedAtMs: natural,
    }),
  ),
  told: listOf(text),
  nextAtMs: natural,
});
const warlordShape = exactObject({
  generation: positive,
  sinceYear: positive,
  encounters: natural,
  last: nullable(exactObject({ year: positive, result: oneOf(['fall', 'victory', 'glorious']) })),
  slainYear: nullable(positive),
});
const promiseShape = nullable(
  exactObject({ year: positive, promiseId: text, fulfilledAtMs: nullable(natural) }),
);

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const stateV48: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules) || !object(value.council) || !object(value.horde))
    return `${at('rules')}: raiz sem regras, Conselho ou Horda`;
  const { promise, ...rest } = value;
  const { memory, ...rules } = value.rules;
  const { marks, stories, ...council } = value.council;
  const { warlord, ...horde } = value.horde;
  const invalid =
    literal(48)(value.schemaVersion, at('schemaVersion')) ??
    positive(memory, at('rules.memory')) ??
    listOf(markShape)(marks, at('council.marks')) ??
    storiesShape(stories, at('council.stories')) ??
    warlordShape(warlord, at('horde.warlord')) ??
    promiseShape(promise, at('promise')) ??
    stateV47({ ...rest, schemaVersion: 47, rules, council, horde }, path);
  if (invalid) return invalid;

  // Cada marca e cada história só existem uma vez: é o que impede um eco de se repetir.
  const ids = (marks as { id: string }[]).map((mark) => mark.id);
  if (new Set(ids).size !== ids.length) return `${at('council.marks')}: marca repetida`;
  const { open, told } = stories as {
    open: { storyId: string; instanceId: string }[];
    told: string[];
  };
  const last = Number((value.ids as StoredState).story ?? 0);
  const issued = (id: string) =>
    /^story-[1-9][0-9]*$/.test(id) && Number(id.slice('story-'.length)) <= last;
  if (new Set(told).size !== told.length) return `${at('council.stories.told')}: história repetida`;
  if (
    open.some((entry) => !told.includes(entry.storyId)) ||
    new Set(open.map((entry) => entry.storyId)).size !== open.length ||
    new Set(open.map((entry) => entry.instanceId)).size !== open.length ||
    open.some((entry) => !issued(entry.instanceId))
  )
    return `${at('council.stories.open')}: história aberta sem registro, repetida ou fora do contador`;
  return null;
};

export const v47ToV48: MigrationStep = {
  from: 47,
  shape: stateV47,
  summary: 'Abre a memória do Conselho, o rival e a Promessa a partir do ano seguinte.',
  migrate(state) {
    const next = (state.clock as { year: number }).year + 1;
    return {
      ...state,
      schemaVersion: 48,
      rules: { ...(state.rules as StoredState), memory: next },
      council: {
        ...(state.council as StoredState),
        marks: [],
        stories: { open: [], told: [], nextAtMs: 0 },
      },
      horde: {
        ...(state.horde as StoredState),
        warlord: { generation: 1, sinceYear: next, encounters: 0, last: null, slainYear: null },
      },
      promise: null,
    };
  },
};
