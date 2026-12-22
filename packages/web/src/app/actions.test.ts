import { ApiClientError, NetworkError } from '@lotg/client-sdk';
import { describe, expect, it } from 'vitest';

import { controllerActions } from './actions';
import type { Controller } from './controller';

/** Um controlador que falha ao fundar; `attempt` guarda o que iria para o aviso do canto. */
function founding(error: unknown) {
  const toasts: unknown[] = [];
  const controller = {
    playNow: () => (error === null ? Promise.resolve() : Promise.reject(error)),
    attempt: async (task: () => Promise<void>) => {
      try {
        await task();
      } catch (caught) {
        toasts.push(caught);
      }
    },
  } as unknown as Controller;
  return { toasts, result: controllerActions(controller).playNow('Lia', 'Pedra Alta') };
}

describe('fundar o feudo', () => {
  it('a recusa volta para o campo dela, sem aviso no canto', async () => {
    const { toasts, result } = founding(
      new ApiClientError(400, 'VALIDATION', 'Este nome não serve.', {
        issues: [{ path: 'settlementName' }],
      }),
    );
    expect(await result).toEqual({ field: 'settlementName', message: 'Este nome não serve.' });
    expect(toasts).toEqual([]);
  });

  it('sem rede ou com versão velha, quem fala é o aviso do canto', async () => {
    const old = new ApiClientError(426, 'UPGRADE_REQUIRED', 'Recarregue.', undefined);
    for (const error of [new NetworkError('sem rede'), old]) {
      const { toasts, result } = founding(error);
      expect(await result).toBeNull();
      expect(toasts).toEqual([error]);
    }
  });

  it('quando dá certo, não há o que dizer', async () => {
    const { toasts, result } = founding(null);
    expect(await result).toBeNull();
    expect(toasts).toEqual([]);
  });
});
