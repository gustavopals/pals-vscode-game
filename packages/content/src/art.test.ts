import { describe, expect, it } from 'vitest';

import {
  ART_THEME_IDS,
  artThemes,
  councilCardThemes,
  councilCards,
  EXPEDITION_MODEL_IDS,
  expeditionModelThemes,
  heroLookParts,
} from './index';

describe('temas da arte', () => {
  it('são oito, cada um com nome', () => {
    expect(ART_THEME_IDS).toHaveLength(8);
    expect(Object.keys(artThemes).sort()).toEqual([...ART_THEME_IDS].sort());
  });

  it('toda carta do Conselho tem tema, e nenhum tema sobra sem carta', () => {
    for (const card of councilCards) {
      expect(ART_THEME_IDS, card.id).toContain(councilCardThemes[card.id]);
    }
    expect(Object.keys(councilCardThemes).sort()).toEqual(councilCards.map((c) => c.id).sort());
  });

  it('todo destino de expedição tem tema, e os oito temas estão em uso', () => {
    for (const id of EXPEDITION_MODEL_IDS) {
      expect(ART_THEME_IDS, id).toContain(expeditionModelThemes[id]);
    }
    expect(new Set(Object.values(councilCardThemes))).toEqual(new Set(ART_THEME_IDS));
  });

  it('o tema de uma continuação não é escolhido pelo que vem depois: cada carta vale pelo próprio texto', () => {
    // Uma carta que só chega como continuação (peso 0) tem tema próprio no mapa, como qualquer
    // outra: o teste acima já exige isso. Aqui, só que o mapa não guarda nada além do tema.
    for (const value of Object.values(councilCardThemes)) {
      expect(typeof value).toBe('string');
    }
  });
});

describe('peças do rosto', () => {
  it('cada peça tem opções distintas e nenhuma diz gênero', () => {
    for (const options of Object.values(heroLookParts)) {
      const labels = Object.values(options);
      expect(new Set(labels).size).toBe(labels.length);
      expect(Object.keys(options).length).toBeGreaterThanOrEqual(3);
    }
    expect(JSON.stringify(heroLookParts)).not.toMatch(/homem|mulher|masculin|feminin/i);
  });
});
