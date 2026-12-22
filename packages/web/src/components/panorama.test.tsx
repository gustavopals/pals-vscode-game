import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import { ArtMode } from '../art/mode';
import { loadPreferences } from '../services/preferences';
import { memoryStore } from '../services/store';
import { goldenView } from '../test-helpers';
import { FiefPanorama } from './FiefPanorama';

const choice = { open: true, motion: true, onToggle: () => {} };
const panorama = (change: Partial<typeof choice> = {}) => (
  <FiefPanorama view={goldenView} size="full" choice={{ ...choice, ...change }} />
);
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

describe('o panorama na aba', () => {
  it('aberto, guarda o lugar da cena e diz em texto o que ela mostra', () => {
    const html = renderToString(panorama());
    expect(html).toContain('panorama-full');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('O feudo está em paz.');
    expect(html).toContain('Fazenda Nv1');
  });

  it('recolhido, sobra o botão e o texto', () => {
    const html = renderToString(panorama({ open: false }));
    expect(html).toContain('panorama-closed');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('O feudo está em paz.');
  });

  it('no modo discreto não há moldura nem botão: só o texto', () => {
    const html = discreet(panorama());
    expect(html).toMatch(/^<p class="sr-only">/);
    expect(html).not.toContain('panorama');
  });

  it('sem movimento, a moldura o diz à folha de estilo', () => {
    expect(renderToString(panorama())).not.toContain('still');
    expect(renderToString(panorama({ motion: false }))).toContain('still');
  });

  it('a escolha fica nas preferências: aberto e com movimento até o jogador dizer o contrário', () => {
    expect(loadPreferences(memoryStore())).toMatchObject({ panorama: true, panoramaMotion: true });
    const saved = memoryStore({ 'lords.preferences': { panorama: false, panoramaMotion: false } });
    expect(loadPreferences(saved)).toMatchObject({ panorama: false, panoramaMotion: false });
  });
});
