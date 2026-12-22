import type { Command, CommandType } from '@lotg/protocol';

import type { FoundingRefusal, NewGameChoice } from '../game/newGame';

/**
 * O que os componentes das abas podem pedir. Eles não falam com a rede nem abrem diálogos:
 * mandam uma ordem ao feudo ou executam um comando do app pelo id.
 */
export type Actions = {
  /** Uma ordem nova ao feudo. Cada clique é uma intenção nova, com `commandId` novo. */
  order<T extends CommandType>(type: T, payload: Extract<Command, { type: T }>['payload']): void;
  /** Executa um comando do app (`palette/commands.ts`). */
  run(commandId: string, arg?: unknown): void;
  /**
   * "Começar": cria a conta, se ainda não houver, e funda o feudo. `choice` é a dificuldade
   * e o ritmo marcados na tela; sem ela, valem os padrões do servidor. `seed` é a semente
   * escolhida (opcional). Devolve a recusa do servidor, para a tela a mostrar ao lado do campo;
   * `null` quando deu certo ou quando um aviso do canto já cuida do caso (sem rede, versão).
   */
  playNow(
    displayName: string,
    settlementName: string,
    choice?: NewGameChoice,
    seed?: string,
  ): Promise<FoundingRefusal | null> | void;
};
