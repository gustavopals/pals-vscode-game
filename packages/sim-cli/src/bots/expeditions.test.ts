import { deriveViewState, type GameState } from '@lotg/engine';
import { describe, expect, it } from 'vitest';

import { accept, addHero, command, guildHall } from '../../../engine/src/test-helpers';
import { enviarExpedicoes, enviarExpedicoesOusado, erguerGuilda } from './policies';
import type { Act, Policy } from './types';

function readyTeam(guildLevel: number, chapelLevel: number): GameState {
  return guildHall(0, (draft) => {
    draft.settlement.buildings.townHall = 5;
    draft.settlement.buildings.guild = guildLevel;
    draft.settlement.buildings.chapel = chapelLevel;
    for (const classId of ['warrior', 'archer', 'mage', 'cleric'] as const) {
      addHero(draft, { classId, level: 10 });
    }
  });
}

async function send(policy: Policy, state: GameState) {
  const act: Act = async (type, payload) => {
    state = accept(state, command<Parameters<Act>[0]>(type, payload)).state;
    return deriveViewState(state, state.lastProcessedAt);
  };
  await policy.run(deriveViewState(state, state.lastProcessedAt), act);
  return state.guild.expeditions.map((expedition) => expedition.modelId);
}

describe('destinos lendários nas políticas da Guilda', () => {
  it.each([0, 1])(
    'considera a Capela Nv%d ao melhorar a Guilda de uma equipe que já cabe nas vagas',
    async (chapel) => {
      let state = readyTeam(3, chapel);
      state.guild.heroes = state.guild.heroes.slice(0, 2);
      const view = deriveViewState(state, 0);
      expect(view.guild.slots).toBe(2);
      const orders: string[] = [];
      const act: Act = async (type, payload) => {
        orders.push(type);
        state = accept(state, command<Parameters<Act>[0]>(type, payload)).state;
        return deriveViewState(state, state.lastProcessedAt);
      };
      await erguerGuilda.run(view, act);
      expect(orders).toEqual(chapel ? ['startConstruction'] : []);
    },
  );

  for (const policy of [enviarExpedicoes, enviarExpedicoesOusado]) {
    describe(policy.name, () => {
      it.each([
        [1, 1],
        [4, 0],
      ])('respeita a oferta com Guilda Nv%d e Capela Nv%d', async (guild, chapel) => {
        const state = readyTeam(guild, chapel);
        const sent = await send(policy, state);
        expect(sent.length).toBeGreaterThan(0);
        expect(sent).not.toContain('ancestralVault');
        expect(sent).not.toContain('hermitsRefuge');
        if (policy === enviarExpedicoesOusado) expect(sent[0]).toBe('patrol');
      });

      it('envia equipes às duas lendárias pelas vagas da mesma visita', async () => {
        expect(await send(policy, readyTeam(4, 1))).toEqual(['hermitsRefuge', 'ancestralVault']);
      });
    });
  }
});
