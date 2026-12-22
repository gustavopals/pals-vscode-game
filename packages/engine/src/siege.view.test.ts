import { siegeTexts } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo, deriveViewState } from './index';
import { readySiege } from './siege.test-helpers';
import { YEAR } from './test-helpers';

// Adições públicas sem gravação de estado nem sorteio na leitura.
describe('complementos da visão do Cerco', () => {
  it('explica a convocação bloqueada quando não há aldeões disponíveis', () => {
    const state = readySiege();
    state.settlement.population.villagers = 1;
    const offer = deriveViewState(state, state.lastProcessedAt).siege!.militiaOffer;
    expect(offer).toMatchObject({
      maxCount: 0,
      activeCount: 0,
      canCall: false,
      blockedReason: siegeTexts.militiaUnavailable,
    });
  });
  it('oferece termos, identidade do embate e quantidade ativa sem mutar a entrada', () => {
    const state = readySiege();
    const snapshot = JSON.stringify(state);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.siege!.militiaOffer).toMatchObject({
      termsText: siegeTexts.militiaTerms,
      activeCount: 0,
      targetId: expect.any(String),
    });
    expect(JSON.stringify(state)).toBe(snapshot);
    state.settlement.militia = { count: 3, untilMs: state.siege!.nextWaveAtMs! };
    expect(deriveViewState(state, state.lastProcessedAt).siege!.militiaOffer).toMatchObject({
      canCall: false,
      activeCount: 3,
      blockedReason: siegeTexts.militiaActive,
    });
  });
  for (const pace of [0.5, 1, 3]) {
    it(`expõe resumo, prazos reais e Reconstrução no ritmo ${pace}`, () => {
      let state = readySiege('lord', pace);
      for (const unit of Object.keys(state.army.units) as Array<keyof typeof state.army.units>)
        state.army.units[unit] = 0;
      while (state.siege!.nextWaveAtMs !== null)
        state = advanceTo(state, state.siege!.nextWaveAtMs!).state;
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.siege!.aftermath).toMatchObject({
        summary: siegeTexts.aftermath.summary
          .replace('{ondas}', String(state.siege!.current))
          .replace('{mortos}', String(state.siege!.deaths)),
        endsInSeconds: Math.ceil(
          (state.siege!.aftermathUntilMs! - state.lastProcessedAt) / pace / 1000,
        ),
        repairText: siegeTexts.aftermath.repair,
      });
      state = advanceTo(state, YEAR).state;
      expect(deriveViewState(state, YEAR).siege!.aftermath).toMatchObject({
        endsInSeconds: 0,
        repairText: null,
        reconstructionText: siegeTexts.reconstruction,
        reconstructionEndsInSeconds: expect.any(Number),
      });
    });
  }
  it('dá a vida das alas em número e, depois de cada onda, a ruptura e o relatório dela', () => {
    let state = readySiege();
    const start = deriveViewState(state, state.lastProcessedAt);
    expect(start.siege).not.toHaveProperty('breached');
    expect(start.siege).not.toHaveProperty('lastReportId');
    let fought = 0;
    while (state.siege!.nextWaveAtMs !== null) {
      state = advanceTo(state, state.siege!.nextWaveAtMs!).state;
      const snapshot = JSON.stringify(state);
      const view = deriveViewState(state, state.lastProcessedAt);
      fought += 1;
      expect(view.siege).toMatchObject({
        current: fought,
        breached: state.siege!.breached,
        lastReportId: state.army.reports.at(-1)!.id,
      });
      const { wings, hpText } = view.threat.defense.wall;
      expect(wings!.map(({ wing }) => wing)).toEqual(['left', 'center', 'right']);
      for (const { wing, hp, maxHp } of wings!) {
        expect(hp).toBe(state.settlement.wall.hp[wing]);
        expect(hpText[wing]).toContain(`${hp} de ${maxHp} de vida`);
      }
      expect(JSON.stringify(state)).toBe(snapshot);
    }
    state.army.reports = [];
    expect(deriveViewState(state, state.lastProcessedAt).siege).not.toHaveProperty('lastReportId');
  });
  it('sem muralha não há vida de ala: a falta dela não é uma ala caída', () => {
    const state = readySiege();
    state.settlement.buildings.palisade = 0;
    const { wall } = deriveViewState(state, state.lastProcessedAt).threat.defense;
    expect(wall).not.toHaveProperty('wings');
    expect(wall.hpText.left).toContain('sem muralha');
  });
  it('a ruptura e a vida das alas não contam a composição das ondas', () => {
    const state = readySiege();
    const other = readySiege();
    for (const wave of other.siege!.waves) {
      for (const post of wave.composition) post.count += 7;
    }
    const [view, twin] = [state, other].map((entry) =>
      deriveViewState(entry, entry.lastProcessedAt),
    );
    expect(Object.keys(twin!.siege!)).toEqual(Object.keys(view!.siege!));
    expect(twin!.threat.defense.wall).toEqual(view!.threat.defense.wall);
  });
});
