import {
  boolean,
  exactObject,
  listOf,
  literal,
  natural,
  nullable,
  oneOf,
  type Shape,
  text,
} from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV54 } from './v54';

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** As respostas de cada cena da primeira noite, congeladas aqui: a guarda não lê o conteúdo. */
export const FIRST_NIGHT_OPTIONS_V55: Record<string, readonly string[]> = {
  stake: ['well', 'road'],
  visitor: ['bench', 'queue', 'pennant', 'mule'],
  light: ['send', 'kindle', 'wait'],
  answer: ['signal', 'soup'],
};
/** As respostas da segunda cena, conforme o lugar da estaca. */
const VISITOR_OPTIONS_V55: Record<string, readonly string[]> = {
  well: ['bench', 'queue'],
  road: ['pennant', 'mule'],
};
const YEAR_MS_V55 = 84 * 2 * 3_600_000;

const firstNightShape = nullable(
  exactObject({
    scenes: listOf(
      exactObject({
        id: oneOf(Object.keys(FIRST_NIGHT_OPTIONS_V55)),
        arrivedAtMs: natural,
        optionId: nullable(text),
        answeredAtMs: nullable(natural),
      }),
    ),
  }),
);
const gatesShape = nullable(
  exactObject({
    lastOrderAtMs: natural,
    noSiege: boolean,
    closure: nullable(
      exactObject({
        closedAtMs: natural,
        openedAtMs: nullable(natural),
        turnedAway: natural,
        siege: boolean,
      }),
    ),
  }),
);

type Scene = {
  id: string;
  arrivedAtMs: number;
  optionId: string | null;
  answeredAtMs: number | null;
};

/** A história das cenas fecha: a estaca primeiro, cada uma uma vez, e a consequência só da resposta. */
function brokenNight(scenes: readonly Scene[], nowMs: number): string | null {
  const seen = new Map<string, Scene>();
  let last = 0;
  for (const scene of scenes) {
    const { id, arrivedAtMs, optionId, answeredAtMs } = scene;
    if (seen.has(id)) return 'a mesma cena duas vezes';
    if (arrivedAtMs < last || arrivedAtMs > nowMs) return 'cena fora da ordem do tempo';
    if ((optionId === null) !== (answeredAtMs === null)) return 'resposta pela metade';
    if (answeredAtMs !== null && (answeredAtMs < arrivedAtMs || answeredAtMs > nowMs)) {
      return 'resposta fora do tempo';
    }
    const cause = id === 'visitor' ? 'stake' : id === 'answer' ? 'light' : null;
    const place = cause === null ? null : (seen.get(cause)?.optionId ?? null);
    if (cause !== null && place === null) return 'consequência sem a resposta que a chamou';
    const options = id === 'visitor' ? VISITOR_OPTIONS_V55[place!] : FIRST_NIGHT_OPTIONS_V55[id];
    if (optionId !== null && !options!.includes(optionId)) return 'resposta desconhecida';
    seen.set(id, scene);
    last = arrivedAtMs;
  }
  return scenes[0]?.id === 'stake' ? null : 'a primeira cena não é a estaca';
}

export const stateV55: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value)) return `${path || 'estado'}: objeto ausente`;
  const { firstNight, gates, ...rest } = value;
  const invalid =
    literal(55)(value.schemaVersion, at('schemaVersion')) ??
    firstNightShape(firstNight, at('firstNight')) ??
    gatesShape(gates, at('gates')) ??
    stateV54({ ...rest, schemaVersion: 54 }, path);
  if (invalid !== null) return invalid;
  const nowMs = value.lastProcessedAt as number;
  if (object(firstNight)) {
    const broken = brokenNight(firstNight.scenes as Scene[], nowMs);
    if (broken !== null) return `${at('firstNight')}: ${broken}`;
  }
  if (!object(gates)) return null;
  const lastOrderAtMs = gates.lastOrderAtMs as number;
  if (lastOrderAtMs > nowMs) return `${at('gates')}: ordem no futuro`;
  if (!object(gates.closure)) return null;
  const { closedAtMs, openedAtMs } = gates.closure as { closedAtMs: number; openedAtMs: unknown };
  return closedAtMs < lastOrderAtMs ||
    closedAtMs > nowMs ||
    (typeof openedAtMs === 'number' && (openedAtMs < closedAtMs || openedAtMs > nowMs))
    ? `${at('gates.closure')}: fechamento fora da ordem do tempo`
    : null;
};

export const v54ToV55: MigrationStep = {
  from: 54,
  shape: stateV54,
  summary: 'Prepara a primeira noite e os portões do Ano 1.',
  // Quem já joga não ganha a primeira noite. Os portões contam da fronteira: nada do que passou se
  // desfaz, e quem está longe no Ano 1 de uma partida pessoal ainda recebe a proteção.
  migrate: (state, context) => ({
    ...state,
    schemaVersion: 55,
    firstNight: null,
    gates:
      context.personal === true && context.boundaryMs < YEAR_MS_V55
        ? { lastOrderAtMs: context.boundaryMs, noSiege: false, closure: null }
        : null,
  }),
};
