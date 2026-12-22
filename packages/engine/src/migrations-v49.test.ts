import { expect, it } from 'vitest';
import marked from './__fixtures__/state-v48-peasant-3x.json';
import original from './__fixtures__/state-v48-outposts.json';
import { migrateState } from './migrations';
import { stateV49 } from './migrations/v49';
import { beforeBell, newGame } from './test-helpers';

/** A forma da versão 49, que é a que estes retratos têm: o passo 49 → 50 vem depois. */
const currentShape = stateV49;

it('v49 preserva o retrato v48, abre os laços no ano seguinte e dá lista de nomes às marcas', () => {
  const before = {
    ...original,
    clock: { ...original.clock, year: 4 },
    vows: { ...original.vows, year: 4 },
  };
  const snapshot = JSON.parse(JSON.stringify(before));
  const state = migrateState(before, { timeScale: 1 });
  expect(before).toEqual(snapshot);
  // O passo 49 → 50 vem depois: a comparação tira o que só a v50 grava.
  expect({ ...beforeBell(state), schemaVersion: 49 }).toEqual({
    ...before,
    schemaVersion: 49,
    migratedAtMs: before.lastProcessedAt,
    rules: { renown: 1, memory: 1, bonds: 5 },
    guild: { ...before.guild, bonds: [] },
  });
  expect(migrateState(state, { timeScale: 1 })).toBe(state);

  // As marcas que já existiam ganham a lista de nomes, vazia: ninguém é citado de trás para frente.
  const withMarks = migrateState(marked, { timeScale: 1 });
  expect(marked.council.marks.length).toBeGreaterThan(0);
  expect(withMarks.council.marks).toEqual(
    marked.council.marks.map((mark) => ({ ...mark, names: [] })),
  );
  expect(withMarks.rules.bonds).toBe(marked.clock.year + 1);

  const fresh = newGame();
  expect(fresh).toMatchObject({ rules: { bonds: 1 }, guild: { bonds: [] } });
  expect(currentShape({ ...beforeBell(fresh), schemaVersion: 49 }, '')).toBeNull();
});

it('v49 confere a forma exata dos laços, dos nomes das marcas e da regra', () => {
  const base = { ...beforeBell(migrateState(original, { timeScale: 1 })), schemaVersion: 49 };
  // Um estado com quatro heróis já nomeados e a regra valendo desde o Ano 1.
  const state = {
    ...base,
    ids: { ...base.ids, hero: 4 },
    rules: { ...base.rules, bonds: 1 },
  };
  const names = ['Edda', 'Bruno'] as [string, string];
  const bond = {
    heroIds: ['hero-1', 'hero-2'] as [string, string],
    journeys: 3,
    mood: 'warm',
    status: 'companions',
    names,
  };
  const open = {
    heroIds: ['hero-3', 'hero-4'],
    journeys: 1,
    mood: 'sour',
    status: 'open',
    names: null,
  };
  const withBonds = (bonds: unknown[]) => ({ ...state, guild: { ...state.guild, bonds } });
  const guildError = (bonds: unknown): string | null =>
    currentShape({ ...state, guild: { ...state.guild, bonds } }, '');

  expect(currentShape(state, '')).toBeNull();
  expect(currentShape(withBonds([bond]), '')).toBeNull();
  expect(currentShape(withBonds([{ ...bond, status: 'rivals' }, open]), '')).toBeNull();
  expect(currentShape(withBonds([{ ...open, status: 'new' }]), '')).toBeNull();
  expect(currentShape(withBonds([{ ...open, status: 'apart' }]), '')).toBeNull();

  // Dupla repetida, em qualquer ordem, ou o mesmo herói em duas duplas ligadas.
  expect(guildError([bond, { ...bond, journeys: 4 }])).toContain('guild.bonds');
  expect(guildError([bond, { ...bond, heroIds: ['hero-2', 'hero-1'] }])).toContain('guild.bonds');
  expect(
    guildError([bond, { ...bond, heroIds: ['hero-1', 'hero-3'], status: 'rivals' }]),
  ).toContain('guild.bonds');
  // Laço formado sem nomes, ou nomes sem laço formado.
  expect(guildError([{ ...bond, names: null }])).toContain('guild.bonds');
  expect(guildError([{ ...open, names }])).toContain('guild.bonds');
  // Herói que o contador nunca deu, ou a mesma pessoa nos dois lados.
  expect(guildError([{ ...bond, heroIds: ['hero-1', 'hero-9'] }])).toContain('guild.bonds');
  expect(guildError([{ ...bond, heroIds: ['hero-1', 'hero-1'] }])).toContain('guild.bonds');
  // Duas histórias abertas, ou uma aberta entre quem já tem laço.
  expect(guildError([open, { ...open, heroIds: ['hero-1', 'hero-3'] }])).toContain('guild.bonds');
  expect(guildError([bond, { ...open, heroIds: ['hero-2', 'hero-3'] }])).toContain('guild.bonds');
  // Dois laços do mesmo herói: um aberto e outro formado já foi coberto; aqui, dois formados.
  expect(
    guildError([
      { ...bond, heroIds: ['hero-1', 'hero-2'] },
      { ...bond, heroIds: ['hero-2', 'hero-3'], status: 'rivals' },
    ]),
  ).toContain('guild.bonds');
  // Campo sobrando, faltando ou fora do conjunto.
  for (const broken of [
    { ...bond, extra: 1 },
    { ...bond, journeys: -1 },
    { ...bond, journeys: 1.5 },
    { ...bond, mood: 'cold' },
    { ...bond, status: 'married' },
    { ...bond, names: ['só um'] },
    { ...bond, heroIds: ['hero-1'] },
    { ...bond, heroIds: 'hero-1+hero-2' },
    null,
  ]) {
    expect(guildError([broken])).toContain('guild.bonds');
  }
  for (const key of ['heroIds', 'journeys', 'mood', 'status', 'names']) {
    const { [key]: dropped, ...rest } = bond as Record<string, unknown>;
    void dropped;
    expect(guildError([rest])).toContain('guild.bonds');
  }
  expect(guildError(undefined)).toContain('guild.bonds');
  expect(guildError({})).toContain('guild.bonds');
  const { bonds: gone, ...guildWithout } = state.guild;
  void gone;
  expect(currentShape({ ...state, guild: guildWithout }, '')).toContain('guild.bonds');
  expect(currentShape({ ...state, guild: { ...state.guild, bonds: [], extra: 1 } }, '')).toContain(
    'guild',
  );

  // Laço já formado antes do ano da regra: nada disso existe antes dela.
  const later = { ...state, rules: { ...state.rules, bonds: 2 } };
  expect(
    currentShape({ ...later, guild: { ...later.guild, bonds: [{ ...open, status: 'new' }] } }, ''),
  ).toBeNull();
  for (const early of [bond, open]) {
    expect(currentShape({ ...later, guild: { ...later.guild, bonds: [early] } }, '')).toContain(
      'guild.bonds',
    );
  }

  // A regra: inteiro positivo, e só ela.
  for (const rules of [
    { renown: 1, memory: 1 },
    { ...state.rules, bonds: 0 },
    { ...state.rules, bonds: 1.5 },
    { ...state.rules, extra: 1 },
  ]) {
    expect(currentShape({ ...state, rules }, '')).toContain('rules');
  }

  // Nomes das marcas: lista de textos, sempre presente.
  const marks = [
    { id: 'a', year: 1, names: [] },
    { id: 'b', year: 2, names: ['Vorgan Sem Trono'] },
  ];
  const withMarks = (list: unknown) => ({ ...state, council: { ...state.council, marks: list } });
  expect(currentShape(withMarks(marks), '')).toBeNull();
  for (const bad of [
    [{ id: 'a', year: 1 }],
    [{ id: 'a', year: 1, names: 'Edda' }],
    [{ id: 'a', year: 1, names: [3] }],
    [{ id: 'a', year: 1, names: [], extra: 1 }],
    [marks[0], marks[0]],
  ]) {
    expect(currentShape(withMarks(bad), '')).toContain('marks');
  }
});
