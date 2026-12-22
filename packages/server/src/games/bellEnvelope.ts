import { createHmac } from 'node:crypto';

/**
 * O envelope do mistério do sino de uma partida pessoal: 24 bytes que só este servidor sabe calcular.
 * O identificador da partida é público e a chave não é; por isso ninguém chega à verdade pelo código,
 * pela semente ou pela data. O rótulo separa este uso do hash dos códigos de recuperação.
 *
 * É calculado na criação ou na migração e fica gravado no estado: trocar a chave depois não muda a
 * partida de ninguém. Nunca vai para registro, resposta ou relatório.
 */
export const bellEnvelope = (secret: Uint8Array, gameId: string): string =>
  createHmac('sha256', secret).update(`sino:v1:${gameId}`).digest('hex').slice(0, 48);
