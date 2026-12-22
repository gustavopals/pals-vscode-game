/** Consequências conhecidas antes de responder à carta. */
export const councilEffectTexts = {
  weaponsCost: '−{armas}',
  addSoldiers: '+{tropa} no Quartel, já treinado',
  addSoldiersPlural: '+{tropa} no Quartel, já treinados',
  smithySpeed:
    'forja {pct}% mais rápida nos lotes encomendados nos próximos {dias} de jogo ({prazo})',
  smithyBatch:
    '+{armas} por lote encomendado nos próximos {dias} de jogo ({prazo}), menos no lote máximo',
  addItem: '+{quantidade} {item} no arsenal',
  fullInventory: '{item}: o arsenal está cheio, e ela vira {ouro} de ouro',
  trainHalf: 'o lote em treino fica pronto na metade do tempo que falta',
  trainBoost: 'o tempo que falta ao lote em treino cai {pct}%',
  startBuilding: 'começa agora a obra {edificio} Nv{nivel}, {pct}% mais barata',
  omen: {
    1: 'um presságio vago da {onda} noite do Cerco',
    3: 'um presságio parcial da {onda} noite do Cerco',
    5: 'a composição exata da {onda} noite do Cerco',
  },
  threat: '{delta} de Ameaça',
  scheduleRaid: 'provoca uma incursão leve dos saqueadores',
  repairWall: 'começa agora o reparo da muralha, {pct}% mais barato',
  healWall: 'recupera na hora {pct}% da vida da ala mais danificada',
  revealRaid: 'mostra a composição exata da incursão avistada',
  repairDiscount: 'o reparo da muralha sai {pct}% mais barato até o fim do Rescaldo',
  militiaReady: 'até {n} aldeões entram como milícia na primeira noite',
  militiaReadyOne: 'até {n} aldeão entra como milícia na primeira noite',
  militiaReadyNone: 'hoje ninguém sobra para a milícia: a promessa vale com quem houver na noite',
} as const;
