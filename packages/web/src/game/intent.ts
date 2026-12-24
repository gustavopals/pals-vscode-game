import type { Command, CommandType } from '@lotg/protocol';

/** As ordens que decidem a obra de um edifício: a nova de uma delas desfaz a espera das outras. */
const CONSTRUCTION_ORDERS: ReadonlySet<CommandType> = new Set([
  'startConstruction',
  'cancelConstruction',
  'planConstruction',
  'unplanConstruction',
  'setAutoStart',
]);

/**
 * As ordens que decidem o trabalho da forja do Ferreiro, lote de armas ou reparo (a fila é uma só): a nova aposenta a
 * retentativa da velha. Sem isso, um "Cancelar" que falhou na rede, reenviado depois de um lote
 * novo, cancelaria o lote novo (revisão da Fase B da v0.4, achado 1).
 */
const FORGE_ORDERS: ReadonlySet<CommandType> = new Set([
  'forgeWeapons',
  'cancelForge',
  'repairItem',
]);

/**
 * As ordens do treino do Quartel (um lote por vez): a nova aposenta a retentativa da velha, como a
 * forja. Sem isso, um "Cancelar o treino" que falhou na rede, reenviado depois de um lote novo,
 * cancelaria o lote novo. Dispensar é por unidade (`disbandSoldiers:<unidade>`), fora da família.
 */
const TRAINING_ORDERS: ReadonlySet<CommandType> = new Set(['trainSoldiers', 'cancelTraining']);

/** A Academia só tem um banco: pedir uma lição e interromper a que está em curso o disputam. */
const LESSON_ORDERS: ReadonlySet<CommandType> = new Set(['startLesson', 'cancelLesson']);

/**
 * A intenção de uma ordem: o que o jogador quis mexer, sem o valor que escolheu. Duas ordens com
 * a mesma intenção disputam a mesma coisa (os trabalhadores de um edifício, a obra de um
 * edifício, a resposta a uma carta, um candidato da Taverna, o caminho de uma expedição, o envio
 * a um destino, o espaço de equipamento de um herói, a negociação ou a caravana de um recurso,
 * o edifício de um Mestre), e a mais nova aposenta o "Tentar de novo"
 * da mais velha: reenviar a velha depois desfaria a nova, ou faria duas vezes o que o jogador
 * pediu uma.
 *
 * Só agrupa pelo alvo que vem na própria ordem: nenhuma regra de jogo.
 */
export function intentOf(type: CommandType, payload: Command['payload']): string {
  const fields = payload as Record<string, unknown>;
  if (type === 'setBattlePlan') {
    return `siege:plan:${String(fields.wave)}`;
  }
  if (type === 'repairWall' || type === 'emergencyRepair') {
    return 'wall';
  }
  if (TRAINING_ORDERS.has(type)) {
    return 'training';
  }
  if (LESSON_ORDERS.has(type)) {
    return 'lesson';
  }
  if (type === 'saveFormation' || type === 'deleteFormation') {
    return `formation:${String(fields.id)}`;
  }
  if (type === 'simulateBattle') {
    return `preview:${String(fields.formationId)}`;
  }
  if (type === 'attackCamp') {
    return 'campaign';
  }
  if (type === 'setActiveFormation') {
    return 'formation:active';
  }
  if (type === 'takeVows') {
    return 'vows';
  }
  if (type === 'disbandSoldiers') {
    return `disbandSoldiers:${String(fields.unit)}`;
  }
  // Equipar e desequipar mexem no equipamento de um herói: a ordem nova sobre ele aposenta a
  // retentativa da anterior, seja qual for o item ou o espaço. Colocar e retirar uma relíquia da
  // Capela disputam a mesma relíquia (`relic:<relicId>`).
  const family = CONSTRUCTION_ORDERS.has(type)
    ? 'construction'
    : type === 'equipItem' || type === 'unequipItem'
      ? 'equipment'
      : type === 'placeRelic' || type === 'removeRelic'
        ? 'relic'
        : FORGE_ORDERS.has(type)
          ? 'forge'
          : type;
  const target =
    fields.masterId ??
    fields.relicId ??
    fields.outpostId ??
    fields.hex ??
    fields.building ??
    fields.instanceId ??
    fields.bondId ??
    fields.offerId ??
    fields.expeditionId ??
    fields.modelId ??
    fields.resource ??
    fields.heroId ??
    fields.scene;
  return typeof target === 'string' ? `${family}:${target}` : family;
}

/**
 * Todas as disputas de uma ordem: a intenção dela e, no envio de uma expedição, cada herói da
 * equipe. Um herói só parte em uma jornada: `[Rolf → Floresta]` aposenta o "Tentar de novo" de
 * `[Rolf → Patrulha]`, que depois enviaria Rolf sem o jogador querer. Duas ordens disputam a
 * mesma coisa quando têm alguma destas chaves em comum. Como `intentOf`, só agrupa pelo que vem
 * na própria ordem: nenhuma regra de jogo.
 */
export function intentsOf(type: CommandType, payload: Command['payload']): string[] {
  const { heroIds } = payload as Record<string, unknown>;
  const heroes =
    type === 'sendExpedition' && Array.isArray(heroIds)
      ? heroIds.filter((heroId): heroId is string => typeof heroId === 'string')
      : [];
  // Uma caravana com escolta disputa também o herói: ele só escolta uma estrada por vez, e a
  // ordem nova com o mesmo herói aposenta a retentativa da velha.
  const { escortHeroId } = payload as Record<string, unknown>;
  const escort =
    type === 'sendCaravan' && typeof escortHeroId === 'string'
      ? [`${type}:hero:${escortHeroId}`]
      : [];
  return [intentOf(type, payload), ...heroes.map((heroId) => `${type}:hero:${heroId}`), ...escort];
}
