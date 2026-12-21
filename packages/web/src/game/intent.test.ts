import { describe, expect, it } from 'vitest';

import { intentOf, intentsOf } from './intent';

describe('a intenção de uma ordem', () => {
  it('é o alvo, sem o valor escolhido', () => {
    expect(intentOf('setWorkers', { building: 'farm', count: 2 })).toBe(
      intentOf('setWorkers', { building: 'farm', count: 3 }),
    );
    expect(intentOf('setWorkers', { building: 'farm', count: 2 })).not.toBe(
      intentOf('setWorkers', { building: 'quarry', count: 2 }),
    );
    expect(intentOf('answerCard', { instanceId: 'masonsMeal-4', optionId: 'bread' })).toBe(
      intentOf('answerCard', { instanceId: 'masonsMeal-4', optionId: 'feast' }),
    );
    expect(intentOf('recruitVillagers', { quantity: 1 })).toBe(
      intentOf('recruitVillagers', { quantity: 5 }),
    );
  });

  it('as ordens da obra de um edifício são uma intenção só', () => {
    const farm = intentOf('startConstruction', { building: 'farm' });
    expect(intentOf('planConstruction', { building: 'farm', autoStart: true })).toBe(farm);
    expect(intentOf('cancelConstruction', { building: 'farm' })).toBe(farm);
    expect(intentOf('unplanConstruction', { building: 'farm' })).toBe(farm);
    expect(intentOf('setAutoStart', { building: 'farm', autoStart: false })).toBe(farm);
    expect(intentOf('startConstruction', { building: 'granary' })).not.toBe(farm);
    // Os trabalhadores do mesmo edifício são outra conversa.
    expect(intentOf('setWorkers', { building: 'farm', count: 1 })).not.toBe(farm);
  });

  it('cada candidato, cada herói e o festival têm a sua', () => {
    expect(intentOf('hireHero', { offerId: 'offer-1' })).not.toBe(
      intentOf('hireHero', { offerId: 'offer-2' }),
    );
    expect(intentOf('dismissHero', { heroId: 'hero-1' })).toBe('dismissHero:hero-1');
    expect(intentOf('holdFestival', {})).toBe('holdFestival');
  });

  it('as expedições: o caminho é da expedição, o envio é do destino, e o equipamento, do herói', () => {
    expect(intentOf('chooseExpeditionPath', { expeditionId: 'expedition-2', optionId: 'a' })).toBe(
      intentOf('chooseExpeditionPath', { expeditionId: 'expedition-2', optionId: 'b' }),
    );
    expect(
      intentOf('chooseExpeditionPath', { expeditionId: 'expedition-3', optionId: 'a' }),
    ).not.toBe(intentOf('chooseExpeditionPath', { expeditionId: 'expedition-2', optionId: 'a' }));
    expect(
      intentOf('sendExpedition', { modelId: 'patrol', heroIds: ['hero-1'], posture: 'bold' }),
    ).toBe(
      intentOf('sendExpedition', { modelId: 'patrol', heroIds: ['hero-2'], posture: 'cautious' }),
    );
    // O envio também disputa cada herói da equipe: outro destino com o mesmo herói é a mesma
    // disputa (revisão, A12); outra equipe para outro destino, não.
    const patrolRolf = intentsOf('sendExpedition', {
      modelId: 'patrol',
      heroIds: ['hero-2'],
      posture: 'bold',
    });
    const forestBoth = intentsOf('sendExpedition', {
      modelId: 'oldForest',
      heroIds: ['hero-1', 'hero-2'],
      posture: 'bold',
    });
    const forestEdda = intentsOf('sendExpedition', {
      modelId: 'oldForest',
      heroIds: ['hero-1'],
      posture: 'bold',
    });
    const shared = (a: string[], b: string[]) => a.filter((entry) => b.includes(entry));
    expect(shared(patrolRolf, forestBoth)).toEqual(['sendExpedition:hero:hero-2']);
    expect(shared(patrolRolf, forestEdda)).toEqual([]);
    expect(patrolRolf[0]).toBe(
      intentOf('sendExpedition', { modelId: 'patrol', heroIds: [], posture: 'bold' }),
    );
    // As outras ordens têm uma intenção só.
    expect(intentsOf('setWorkers', { building: 'farm', count: 2 })).toEqual(['setWorkers:farm']);
    // Equipar e desequipar mexem no mesmo herói: a ordem nova aposenta a retentativa da outra.
    expect(intentOf('equipItem', { heroId: 'hero-1', itemId: 'item-1' })).toBe(
      intentOf('unequipItem', { heroId: 'hero-1', slot: 'weapon' }),
    );
    expect(intentOf('equipItem', { heroId: 'hero-1', itemId: 'item-1' })).not.toBe(
      intentOf('equipItem', { heroId: 'hero-2', itemId: 'item-1' }),
    );
    // A dispensa do mesmo herói é outra conversa.
    expect(intentOf('dismissHero', { heroId: 'hero-1' })).not.toBe(
      intentOf('equipItem', { heroId: 'hero-1', itemId: 'item-1' }),
    );
  });
});

describe('o Mercado, as caravanas e os Mestres', () => {
  it('a negociação e a caravana são do recurso; o Mestre, dele, qualquer que seja o edifício', () => {
    expect(
      intentOf('trade', { resource: 'wood', direction: 'sell', amount: 10, quoteDay: 3 }),
    ).toBe('trade:wood');
    // Comprar e vender o mesmo recurso disputam o mesmo alvo: a ordem nova aposenta a velha.
    expect(intentOf('trade', { resource: 'wood', direction: 'buy', amount: 50, quoteDay: 3 })).toBe(
      'trade:wood',
    );
    expect(
      intentOf('trade', { resource: 'stone', direction: 'sell', amount: 10, quoteDay: 3 }),
    ).toBe('trade:stone');
    expect(
      intentOf('sendCaravan', { resource: 'wood', amount: 100, escortHeroId: null, quoteDay: 3 }),
    ).toBe('sendCaravan:wood');
    expect(intentOf('assignMaster', { masterId: 'master-1', building: 'farm' })).toBe(
      intentOf('assignMaster', { masterId: 'master-1', building: 'quarry' }),
    );
    expect(intentOf('assignMaster', { masterId: 'master-2', building: 'farm' })).not.toBe(
      intentOf('assignMaster', { masterId: 'master-1', building: 'farm' }),
    );
  });

  it('a caravana com escolta disputa também o herói', () => {
    const escorted = intentsOf('sendCaravan', {
      resource: 'wood',
      amount: 100,
      escortHeroId: 'hero-1',
      quoteDay: 3,
    });
    expect(escorted).toEqual(['sendCaravan:wood', 'sendCaravan:hero:hero-1']);
    expect(
      intentsOf('sendCaravan', { resource: 'stone', amount: 9, escortHeroId: null, quoteDay: 3 }),
    ).toEqual(['sendCaravan:stone']);
  });

  it('forjar e cancelar a forja disputam a mesma fila: a ordem nova aposenta a retentativa da velha', () => {
    // Revisão da Fase B da v0.4, achado 1: o "Tentar de novo" de um cancelamento que falhou não
    // pode sobreviver a um lote novo e cancelá-lo depois.
    expect(intentOf('forgeWeapons', { amount: 3 })).toBe(intentOf('cancelForge', {}));
    expect(intentsOf('forgeWeapons', { amount: 3 })).toEqual(intentsOf('cancelForge', {}));
    expect(intentOf('forgeWeapons', { amount: 3 })).not.toBe(
      intentOf('trade', { resource: 'iron', direction: 'buy', amount: 3, quoteDay: 0 }),
    );
  });

  it('o reparo entra na família da forja: a fila é uma só, e as retentativas se aposentam', () => {
    expect(intentOf('repairItem', { itemId: 'item-1' })).toBe(
      intentOf('forgeWeapons', { amount: 3 }),
    );
    expect(intentOf('repairItem', { itemId: 'item-1' })).toBe(intentOf('cancelForge', {}));
    // Dois itens diferentes disputam a mesma fila: o item não é alvo próprio.
    expect(intentsOf('repairItem', { itemId: 'item-1' })).toEqual(
      intentsOf('repairItem', { itemId: 'item-2' }),
    );
  });

  it('postos avançados: reivindicação é por hexágono e reparo é por posto', () => {
    expect(intentOf('claimOutpost', { hex: '-3,0' })).toBe('claimOutpost:-3,0');
    expect(intentOf('claimOutpost', { hex: '-3,0' })).not.toBe(
      intentOf('claimOutpost', { hex: '1,0' }),
    );
    expect(intentOf('repairOutpost', { outpostId: 'outpost-1' })).toBe('repairOutpost:outpost-1');
    expect(intentOf('repairOutpost', { outpostId: 'outpost-1' })).not.toBe(
      intentOf('repairOutpost', { outpostId: 'outpost-2' }),
    );
    expect(intentOf('repairOutpost', { outpostId: 'outpost-1' })).not.toBe(
      intentOf('claimOutpost', { hex: '-3,0' }),
    );
  });

  it('batismo de posto é por posto e oferenda disputa o altar do ano (V6A-T4/T5)', () => {
    expect(intentOf('nameOutpost', { outpostId: 'outpost-1', name: 'Vigia' })).toBe(
      'nameOutpost:outpost-1',
    );
    expect(intentOf('nameOutpost', { outpostId: 'outpost-1', name: 'A' })).not.toBe(
      intentOf('nameOutpost', { outpostId: 'outpost-2', name: 'A' }),
    );
    expect(intentOf('nameOutpost', { outpostId: 'outpost-1', name: 'A' })).not.toBe(
      intentOf('repairOutpost', { outpostId: 'outpost-1' }),
    );
    expect(intentOf('makeOffering', { year: 1, blessingId: 'seed' })).toBe('makeOffering');
    expect(intentOf('makeOffering', { year: 1, blessingId: 'seed' })).toBe(
      intentOf('makeOffering', { year: 1, blessingId: 'road' }),
    );
  });
});
