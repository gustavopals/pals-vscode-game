import { half, light, plain, shade } from '../panorama/kit';
import type { YearArt } from './types';

/**
 * O medalhão por cunhar: vale para o sinal do outono, seja qual for o ano que vem, e para um ano que
 * esta versão não conhece. Não tem nada que lembre um dos oito.
 */
export const blank: YearArt = {
  glyph: { tint: 'stone', art: 'bM12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z|lM12 6.5v.1M17.500 12h-.1M12 17.500v-.1M6.500 12h.1' },
  medal({ land }) {
    land
      .disc(60, 60, 48, half('stone'))
      .area('M60 12A48 48 0 0 0 12 60Q34 28 60 12Z', light('stone'), 0.7)
      .disc(60, 60, 36, shade('stone'), 0.5)
      .disc(60, 60, 34.5, plain('stone'))
      .area('M60 25.5A34.5 34.5 0 0 1 94.5 60A34.5 34.5 0 0 1 60 94.5Q84 60 60 25.5Z', half('stone'), 0.6)
      .line('M49 51Q49 40.500 60 40.500T71 51Q71 58.500 60 63V70', shade('stone'), 6.5)
      .disc(60, 80, 4, shade('stone'));
  },
  sign: { id: 'blank' },
}; // prettier-ignore
