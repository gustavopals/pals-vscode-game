import { it, expect } from 'vitest';
import { fixtures, migrationSlice } from './migration-test-helpers';

it('cada retrato pertence a uma única fatia não vazia', () => {
  const slices = ['1/4', '2/4', '3/4', '4/4'].map(migrationSlice);
  const names = slices.flat().map((f) => f.name);
  expect(slices.every((s) => s.length > 0)).toBe(true);
  expect(new Set(names).size).toBe(names.length);
  expect(names.sort()).toEqual(fixtures.map((f) => f.name).sort());
  expect(migrationSlice()).toEqual(fixtures);
});
it.each(['', '0/4', '5/4', '2/3', '1'])('recusa fatia inválida %s', (value) => {
  expect(() => migrationSlice(value)).toThrow('MIGRATION_SLICE');
});
