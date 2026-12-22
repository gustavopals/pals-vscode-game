import { balance, councilCards, type CouncilOption } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { optionView } from './councilView';
import { councilOptionCost } from './councilWar';
import { readySiege } from './siege.test-helpers';
import { giveItem, newGame } from './test-helpers';

const option = (cardId: string, id: string) =>
  councilCards.find((card) => card.id === cardId)!.options.find((entry) => entry.id === id)!;
const empty = 'Sem custo e sem efeito imediato.';
const hidden = new Set(['setFlag', 'clearFlag', 'scheduleCard']);

describe('consequências conhecidas das cartas', () => {
  for (const card of councilCards) {
    for (const choice of card.options) {
      it(`${card.id}/${choice.id} mostra cada efeito visível e o custo`, () => {
        const state = newGame();
        state.map.discovered = [];
        state.settlement.buildings.watchtower = 2;
        state.settlement.buildings.palisade = 3;
        state.settlement.wall.hp = { left: 100, center: 100, right: 100 };
        const render = (entry: CouncilOption) =>
          optionView(state, entry, 3, [], card.id).effectsText;
        const text = render(choice);
        expect(text).not.toMatch(/[{}]/);
        if (choice.weaponsCost) {
          expect(text).toContain(
            `−${choice.weaponsCost} ${choice.weaponsCost === 1 ? 'arma' : 'armas'}`,
          );
        }
        if (
          Object.keys(councilOptionCost(state, choice)).length ||
          choice.weaponsCost ||
          choice.effects.some((effect) => !hidden.has(effect.type))
        ) {
          expect(text).not.toBe(empty);
        }
        const { hidden: secret, ...known } = choice;
        if (secret) expect(render(known)).toBe(text);
        for (const effect of choice.effects) {
          // Cada Mestre depende da sua própria história.
          state.council.flags = {};
          if (effect.type === 'addMaster') {
            for (const flag of effect.ifFlags ?? []) state.council.flags[flag] = true;
          }
          // Conservar o custo variável para que ele sozinho não passe por consequência.
          const single = { ...known, effects: [effect], cost: {}, weaponsCost: 0 };
          const cost = render({ ...single, effects: [], cost: councilOptionCost(state, single) });
          const description = render(single);
          if (hidden.has(effect.type)) {
            expect(description).toBe(empty);
            continue;
          }
          const prefix = cost === empty ? '' : cost + '; ';
          expect(description.startsWith(prefix)).toBe(true);
          const part = description.slice(prefix.length);
          expect(part, effect.type).not.toBe(empty);
          expect(part, effect.type).toMatch(/^[^{}]+$/);
          expect(render(choice)).toContain(part);
        }
      });
    }
  }

  it.each([
    [
      'smithsDaughter',
      'teach',
      'forja 20% mais rápida nos lotes encomendados nos próximos 12 dias de jogo (8 h)',
    ],
    [
      'temperingSecret',
      'pay',
      '+1 arma por lote encomendado nos próximos 15 dias de jogo (10 h), menos no lote máximo',
    ],
    ['lordsSword', 'blade', '+1 Espada do Senhor no arsenal'],
    ['passingMercenaries', 'hire', '−120 ouro; −5 armas; +5 espadachins no Quartel, já treinados'],
    ['passingMercenaries', 'train', 'o lote em treino fica pronto na metade do tempo que falta'],
    ['northernCrows', 'raise', 'começa agora a obra da Torre de Vigia Nv3, 25% mais barata'],
    ['northernCrows', 'ask', 'um presságio vago da primeira noite do Cerco'],
    ['hordeDeserter', 'question', 'um presságio parcial da primeira noite do Cerco'],
    ['raidersAskPassage', 'pay', '−10 de Ameaça'],
    ['crackedWall', 'repair', 'começa agora o reparo da muralha, 20% mais barato'],
    ['crackedWall', 'patch', 'recupera na hora 25% da vida da ala mais danificada'],
    ['warCouncil', 'listen', 'mostra a composição exata da incursão avistada'],
    ['afterTheStorm', 'rebuild', 'o reparo da muralha sai 30% mais barato até o fim do Rescaldo'],
  ])('%s/%s no ritmo 3', (card, id, phrase) => {
    expect(optionView(newGame(), option(card, id), 3).effectsText).toContain(phrase);
  });

  it('mostra o valor de venda quando o arsenal está cheio', () => {
    const state = newGame();
    for (let i = 0; i < balance.equipment.inventoryCap; i++) giveItem(state, 'ashBow');
    expect(optionView(state, option('lordsSword', 'blade'), 3).effectsText).toContain(
      'Espada do Senhor: o arsenal está cheio, e ela vira 120 de ouro',
    );
  });

  it('concorda com um aldeão, uma arma e um soldado', () => {
    const state = newGame();
    state.settlement.population.villagers = 4;
    expect(optionView(state, option('siegeEve', 'vigil'), 3).effectsText).toContain(
      'até 1 aldeão entra como milícia na primeira noite',
    );
    expect(
      optionView(
        state,
        {
          ...option('passingMercenaries', 'hire'),
          cost: {},
          weaponsCost: 1,
          effects: [{ type: 'addSoldiers', unit: 'spearman', amount: 1 }],
        },
        3,
      ).effectsText,
    ).toBe('−1 arma; +1 lanceiro no Quartel, já treinado');
  });

  it('calcula a redução de treino fora da metade e o limite da milícia', () => {
    const state = readySiege();
    const training: CouncilOption = {
      ...option('passingMercenaries', 'train'),
      effects: [{ type: 'trainBoost', factor: { num: 3, den: 4 } }],
    };
    expect(optionView(state, training, 3).effectsText).toContain(
      'o tempo que falta ao lote em treino cai 25%',
    );
    expect(optionView(state, option('siegeEve', 'vigil'), 3).effectsText).toContain(
      'até 7 aldeões entram como milícia na primeira noite',
    );
  });

  it('preserva o inimigo mesmo no presságio exato', () => {
    const state = readySiege();
    const read = () => optionView(state, option('hordeDeserter', 'buy'), 3);
    const before = read();
    expect(before.effectsText).toBe('−60 ouro; a composição exata da segunda noite do Cerco');
    const post = state.horde.wavePlan!.waves.find((wave) => wave.number === 2)!.composition[0]!;
    post.unit = post.unit === 'wolf' ? 'raider' : 'wolf';
    expect(read()).toEqual(before);
  });

  it('só a Torre diz quando os saqueadores chegam', () => {
    const state = newGame();
    const risk = option('raidersAskPassage', 'risk');
    const before = optionView(state, risk, 3);
    expect(before.effectsText).toBe(
      'provoca uma incursão leve dos saqueadores; +5 de moral por 2 dias de jogo (1 h 20 min)',
    );
    const effects = risk.effects.map((effect) =>
      effect.type === 'scheduleRaid' ? { ...effect, afterMs: 1 } : effect,
    );
    expect(optionView(state, { ...risk, effects }, 3)).toEqual(before);
  });
});
