import type { Actions } from '../components/actions';
import { type FoundingRefusal, refusedField } from '../game/newGame';
import { type Controller, describeError } from './controller';

/** As ações dos componentes ligadas direto ao controlador, sem ponte de mensagens. */
export function controllerActions(controller: Controller): Actions {
  return {
    order: (type, payload) => {
      void controller.order(type, payload as never);
    },
    run: (commandId, arg) => controller.runCommand(commandId, arg),
    playNow: async (displayName, settlementName, choice, seed) => {
      let refusal: FoundingRefusal | null = null;
      await controller.attempt(async () => {
        refusal = null;
        try {
          await controller.playNow(displayName, settlementName, choice, seed);
        } catch (error) {
          const { code, message } = describeError(error);
          // Sem rede vale o "Tentar de novo" do aviso, e versão velha pede para recarregar.
          if (code === 'NETWORK' || code === 'UPGRADE_REQUIRED') {
            throw error;
          }
          const details = (error as { details?: unknown }).details;
          refusal = { field: refusedField(details), message };
        }
      });
      return refusal;
    },
  };
}
