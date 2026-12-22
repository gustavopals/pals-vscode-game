import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import {
  BUILDING_IDS,
  HERO_CLASS_IDS,
  ITEM_SLOT_IDS,
  MORALE_BAND_IDS,
  RESOURCE_IDS,
  SEASON_IDS,
  TERRAIN_IDS,
  UNIT_IDS,
} from '../../../content/src/index';
import { GAME_ROUTES } from '../app/router';
import { GameIcon } from './GameIcon';
import { GAME_ICONS } from './gameIcons';
import { ArtMode } from './mode';

const sheets = import.meta.glob<string>('../theme/themes.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const css = Object.values(sheets)[0] ?? '';

describe('a família de ícones do jogo', () => {
  it('tem desenho próprio para cada identificador que a visão traz', () => {
    const shown = [
      ...RESOURCE_IDS,
      ...BUILDING_IDS,
      ...UNIT_IDS,
      ...HERO_CLASS_IDS,
      ...SEASON_IDS,
      ...MORALE_BAND_IDS,
      ...TERRAIN_IDS,
      ...ITEM_SLOT_IDS,
      ...GAME_ROUTES,
    ];
    expect(shown.filter((id) => !Object.hasOwn(GAME_ICONS, id))).toEqual([]);
  });

  it('cada desenho só usa as quatro peças e caminhos bem formados', () => {
    for (const [id, { art }] of Object.entries(GAME_ICONS)) {
      for (const piece of art.split('|')) {
        expect(piece, id).toMatch(/^[bplk][M][-\d. a-zA-Z]+$/);
        expect(piece, id).not.toContain('NaN');
      }
    }
  });

  it('é decoração, a menos que receba um nome', () => {
    const plain = renderToString(<GameIcon id="food" codicon="package" />);
    expect(plain).toContain('data-icon="food"');
    expect(plain).toContain('aria-hidden="true"');
    expect(plain).not.toContain('style=');
    const named = renderToString(<GameIcon id="food" label="Comida" />);
    expect(named).toContain('role="img"');
    expect(named).toContain('aria-label="Comida"');
    expect(named).not.toContain('aria-hidden');
  });

  it('o identificador desconhecido ganha o escudo de reserva, nunca um buraco nem um erro', () => {
    const reserve = renderToString(<GameIcon id="reserve" />);
    for (const id of ['dragonNest', 'toString', '__proto__', '']) {
      expect(renderToString(<GameIcon id={id} />)).toBe(
        reserve.replace('data-icon="reserve"', id === '' ? 'data-icon' : `data-icon="${id}"`),
      );
    }
  });

  it('no modo discreto não há desenho: fica o codicon do lugar, ou nada', () => {
    const discreet = (codicon?: string) =>
      renderToString(
        <ArtMode.Provider value={false}>
          <GameIcon id="market" codicon={codicon} />
        </ArtMode.Provider>,
      );
    expect(discreet('tag')).toBe('<span class="codicon codicon-tag" aria-hidden="true"></span>');
    expect(discreet()).toBe('');
  });

  it('nos três temas, o traço (a cor do texto) se destaca do fundo e da tinta', () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((at) => {
        const value = parseInt(hex.slice(at, at + 2), 16) / 255;
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const contrast = (a: string, b: string) => {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (light! + 0.05) / (dark! + 0.05);
    };
    const tints = [...new Set(Object.values(GAME_ICONS).map(({ tint }) => tint))];
    for (const theme of ['dark', 'light', 'high-contrast']) {
      const block = css.slice(css.indexOf(`[data-theme='${theme}'] {`));
      const color = (name: string) =>
        new RegExp(`--vscode-${name}:\\s*(#[0-9a-f]{6})`).exec(block)?.[1] ?? '';
      const ink = color('foreground');
      for (const back of ['editor-background', 'sideBar-background', 'editorWidget-background']) {
        expect(contrast(ink, color(back)), `${theme} ${back}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const tint of tints) {
        expect(contrast(ink, color(`gameIcon-${tint}`)), `${theme} ${tint}`).toBeGreaterThan(2.2);
      }
    }
  });
});
