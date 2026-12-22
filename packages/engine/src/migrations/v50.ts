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
import { stateV49 } from './v49';

/** 24 bytes em hexadecimal: o mesmo tamanho da semente secreta da Temporada. */
const ENVELOPE = /^[0-9a-f]{48}$/;

const bellShape = exactObject({
  envelope: nullable(text),
  sheets: listOf(
    exactObject({ number: positive, year: positive, note: nullable(text), bearer: nullable(text) }),
  ),
  order: nullable(exactObject({ choice: oneOf(['works', 'promise', 'theft']), endsAtMs: natural })),
  endedYear: nullable(positive),
  scenes: natural,
});

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

type Bell = {
  envelope: string | null;
  sheets: { number: number; note: string | null }[];
  order: unknown;
  endedYear: number | null;
  scenes: number;
};

/**
 * As folhas vêm em sequência, uma aberta no máximo (mesmo depois da ordem, que só pede a sétima
 * anotada), e sem envelope não há mistério nenhum.
 */
function coherent(bell: Bell): boolean {
  const { envelope, sheets, order, endedYear, scenes } = bell;
  return (
    (envelope === null ? sheets.length === 0 && order === null : ENVELOPE.test(envelope)) &&
    sheets.length <= 10 &&
    sheets.every((sheet, index) => sheet.number === index + 1) &&
    sheets.every((sheet, index) => sheet.note !== null || index === sheets.length - 1) &&
    (order === null || (sheets.length >= 7 && sheets[6]!.note !== null)) &&
    (endedYear === null || order !== null) &&
    scenes <= (endedYear === null ? 0 : 3)
  );
}

export const stateV50: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules)) return `${at('rules')}: raiz sem regras`;
  const { bell, ...rest } = value;
  const { bell: rule, siege, ...rules } = value.rules;
  return (
    literal(50)(value.schemaVersion, at('schemaVersion')) ??
    positive(rule, at('rules.bell')) ??
    positive(siege, at('rules.siege')) ??
    bellShape(bell, at('bell')) ??
    (coherent(bell as Bell) ? null : `${at('bell')}: folhas, ordem e final não combinam`) ??
    stateV49({ ...rest, schemaVersion: 49, rules }, path)
  );
};

export const v49ToV50: MigrationStep = {
  from: 49,
  shape: stateV49,
  summary:
    'Abre o caderno do sino, com o envelope que o servidor der, e muda a guerra, no ano seguinte.',
  migrate: (state, context) => {
    const next = (state.clock as { year: number }).year + 1;
    return {
      ...state,
      schemaVersion: 50,
      rules: { ...(state.rules as StoredState), bell: next, siege: next },
      bell: {
        envelope: context.bellEnvelope ?? null,
        sheets: [],
        order: null,
        endedYear: null,
        scenes: 0,
      },
    };
  },
};
