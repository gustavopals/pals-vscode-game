import { describe, expect, it } from 'vitest';

import {
  CLOSABLE_ROUTES,
  formatHash,
  formatNewGameHash,
  GAME_ROUTES,
  parseHash,
  parseHashTarget,
  resolveRoute,
  type Route,
  ROUTE_ICONS,
  ROUTE_LABELS,
  ROUTES,
  visibleTabs,
} from './router';

describe('endereço da aba (hash)', () => {
  it('toda aba vai para o endereço e volta dele', () => {
    for (const route of ROUTES) {
      const hash = formatHash(route);
      expect(hash.startsWith('#/')).toBe(true);
      expect(parseHash(hash)).toBe(route);
    }
  });

  it('cada aba tem um endereço só dela, em português', () => {
    const hashes = ROUTES.map(formatHash);
    expect(new Set(hashes).size).toBe(ROUTES.length);
    expect(formatHash('fief')).toBe('#/feudo');
    expect(formatHash('today')).toBe('#/hoje');
    expect(formatHash('council')).toBe('#/conselho');
    expect(formatHash('map')).toBe('#/mapa');
    expect(formatHash('chronicle')).toBe('#/cronica');
    expect(formatHash('settings')).toBe('#/preferencias');
    expect(formatHash('about')).toBe('#/sobre');
    expect(formatHash('news')).toBe('#/novidades');
    expect(formatHash('welcome')).toBe('#/boas-vindas');
  });

  it('aceita o endereço sem a barra inicial e com barra sobrando no fim', () => {
    expect(parseHash('#feudo')).toBe('fief');
    expect(parseHash('feudo')).toBe('fief');
    expect(parseHash('#/feudo/')).toBe('fief');
    expect(parseHash('#/hoje//')).toBe('today');
    expect(parseHash('#/conselho')).toBe('council');
    expect(parseHash('#/mapa')).toBe('map');
    expect(parseHash('#/mapa/')).toBe('map');
  });

  it('endereço vazio ou desconhecido não é aba nenhuma', () => {
    expect(parseHash('')).toBeNull();
    expect(parseHash('#')).toBeNull();
    expect(parseHash('#/')).toBeNull();
    expect(parseHash('#/mercadinho')).toBeNull();
    expect(parseHash('#/feudo/obras')).toBeNull();
    // O nome interno da aba não é endereço.
    expect(parseHash('#/fief')).toBeNull();
    expect(parseHash('#/council')).toBeNull();
    expect(parseHash('#/feudos')).toBeNull();
  });

  it('toda aba tem rótulo e ícone', () => {
    for (const route of ROUTES) {
      expect(ROUTE_LABELS[route]).not.toBe('');
      expect(ROUTE_ICONS[route]).toMatch(/^[a-z-]+$/);
    }
  });

  it('#/nova?seed=… gera e lê o link da semente (V5D-T1)', () => {
    expect(formatNewGameHash('pedra-alta-42')).toBe('#/nova?seed=pedra-alta-42');
    expect(formatNewGameHash('  com espaço & sinal  ')).toBe(
      '#/nova?seed=com%20espa%C3%A7o%20%26%20sinal',
    );
    expect(formatNewGameHash('')).toBe('#/nova');
    expect(formatNewGameHash()).toBe('#/nova');

    const bare = { pace: null, difficulty: null, scenario: null, warnings: [] };
    expect(parseHashTarget('#/nova?seed=pedra-alta-42')).toEqual({
      kind: 'newGame',
      seed: 'pedra-alta-42',
      ...bare,
    });
    expect(parseHashTarget('#/nova?seed=com%20espa%C3%A7o%20%26%20sinal')).toEqual({
      kind: 'newGame',
      seed: 'com espaço & sinal',
      ...bare,
    });
    expect(parseHashTarget('#/nova')).toEqual({ kind: 'newGame', seed: null, ...bare });
    expect(parseHashTarget('#/nova?seed=   ')).toEqual({ kind: 'newGame', seed: null, ...bare });
    expect(parseHashTarget(`#/nova?seed=${'x'.repeat(65)}`)).toMatchObject({
      kind: 'newGame',
      seed: null,
      warnings: ['A semente do link é inválida e foi ignorada.'],
    });
    expect(parseHashTarget('#/feudo')).toEqual({ kind: 'route', route: 'fief' });
    expect(parseHashTarget('#/feudo?seed=abc')).toBeNull();
    expect(parseHash('#/nova?seed=pedra-alta-42')).toBeNull();
  });
});

describe('link do resultado do ano (V6A-T2)', () => {
  it('leva semente, ritmo, dificuldade e cenário, e o link só com a semente continua valendo', () => {
    expect(
      formatNewGameHash('pedra-alta-42', { pace: 3, difficulty: 'lord', scenario: 'ironRidge' }),
    ).toBe('#/nova?seed=pedra-alta-42&pace=3&difficulty=lord&scenario=ironRidge');
    expect(formatNewGameHash('x', { pace: 0.5 })).toBe('#/nova?seed=x&pace=0.5');
    expect(formatNewGameHash('x', {})).toBe('#/nova?seed=x');
    expect(
      parseHashTarget('#/nova?seed=pedra-alta-42&pace=3&difficulty=lord&scenario=ironRidge'),
    ).toEqual({
      kind: 'newGame',
      seed: 'pedra-alta-42',
      pace: 3,
      difficulty: 'lord',
      scenario: 'ironRidge',
      warnings: [],
    });
    // Ida e volta: o que o app escreve, o app lê igual.
    const hash = formatNewGameHash('com espaço & sinal', {
      pace: 7.5,
      difficulty: 'lord',
      scenario: 'standard',
    });
    expect(parseHashTarget(hash)).toMatchObject({
      seed: 'com espaço & sinal',
      pace: 7.5,
      difficulty: 'lord',
      scenario: 'standard',
      warnings: [],
    });
  });

  it('valor inválido ou parâmetro desconhecido é ignorado com aviso legível, sem quebrar', () => {
    const parsed = parseHashTarget(
      '#/nova?seed=abc&pace=rapido&difficulty=impossivel&scenario=lua&extra=1&pace=3',
    );
    expect(parsed).toMatchObject({
      kind: 'newGame',
      seed: 'abc',
      pace: null,
      difficulty: null,
      scenario: null,
    });
    const { warnings } = parsed as { warnings: string[] };
    expect(warnings).toEqual([
      'O link trouxe um ritmo inválido (“rapido”); ele foi ignorado.',
      'O link trouxe uma dificuldade desconhecida (“impossivel”); ela foi ignorada.',
      'O link trouxe um cenário desconhecido (“lua”); ele foi ignorado.',
      'O link trouxe um parâmetro desconhecido (“extra”); ele foi ignorado.',
    ]);
    const flood = Array.from({ length: 500 }, (_, index) => `p${index}=1`).join('&');
    expect((parseHashTarget(`#/nova?${flood}`) as { warnings: string[] }).warnings).toHaveLength(4);
    expect(parseHashTarget('#/nova?pace=0')).toMatchObject({
      pace: null,
      warnings: ['O link trouxe um ritmo inválido (“0”); ele foi ignorado.'],
    });
    expect(parseHashTarget('#/nova?pace=-2&pace=Infinity')).toMatchObject({ pace: null });
    // Texto comprido ou com controle não vai inteiro para a tela.
    const long = parseHashTarget(`#/nova?scenario=${'z'.repeat(80)}%07`) as { warnings: string[] };
    expect(long.warnings[0]!.length).toBeLessThan(90);
    expect(long.warnings[0]).not.toContain('\u0007');
  });
});

describe('resolveRoute', () => {
  it('sem feudo, as abas do jogo levam às boas-vindas', () => {
    for (const route of GAME_ROUTES) {
      expect(resolveRoute(route, false, 'welcome')).toBe('welcome');
    }
  });

  it('sem feudo, Preferências e Sobre continuam abrindo', () => {
    expect(resolveRoute('settings', false, 'welcome')).toBe('settings');
    expect(resolveRoute('about', false, 'welcome')).toBe('about');
    expect(resolveRoute('news', false, 'welcome')).toBe('news');
    expect(resolveRoute('welcome', false, 'welcome')).toBe('welcome');
  });

  it('com feudo, as boas-vindas levam à aba padrão', () => {
    expect(resolveRoute('welcome', true, 'fief')).toBe('fief');
    expect(resolveRoute('welcome', true, 'today')).toBe('today');
  });

  it('com feudo, qualquer outra aba abre como pedida', () => {
    const others: Route[] = ['today', 'fief', 'council', 'guild', 'chronicle', 'settings', 'about'];
    for (const route of others) {
      expect(resolveRoute(route, true, 'fief')).toBe(route);
    }
  });
});

describe('visibleTabs', () => {
  it('sem feudo, só as boas-vindas', () => {
    expect(visibleTabs(false, [])).toEqual(['welcome']);
  });

  it('com feudo, Hoje, Feudo, Conselho, Guilda, Mercado, Exército e Mapa estão sempre lá, nessa ordem', () => {
    expect(visibleTabs(true, [])).toEqual([
      'today',
      'fief',
      'council',
      'guild',
      'market',
      'army',
      'map',
    ]);
  });

  it('a Academia só aparece com a visão dela, antes das abas abertas (V7D-T3)', () => {
    expect(visibleTabs(true, ['about'], true).slice(-3)).toEqual(['map', 'academy', 'about']);
    expect(visibleTabs(false, [], true)).toEqual(['welcome']);
  });

  it('as abas abertas vêm depois das fixas, em ordem estável', () => {
    expect(visibleTabs(true, ['about', 'chronicle', 'settings'])).toEqual([
      'today',
      'fief',
      'council',
      'guild',
      'market',
      'army',
      'map',
      'chronicle',
      'settings',
      'about',
    ]);
    expect(visibleTabs(true, ['settings'])).toEqual([
      'today',
      'fief',
      'council',
      'guild',
      'market',
      'army',
      'map',
      'settings',
    ]);
  });

  it('sem feudo, a Crônica aberta não aparece; Preferências e Sobre, sim', () => {
    expect(visibleTabs(false, ['chronicle', 'settings', 'about'])).toEqual([
      'welcome',
      'settings',
      'about',
    ]);
  });

  it('uma aba fixa na lista de abertas não aparece duas vezes', () => {
    expect(
      visibleTabs(true, ['fief', 'today', 'council', 'guild', 'market', 'army', 'map']),
    ).toEqual(['today', 'fief', 'council', 'guild', 'market', 'army', 'map']);
    expect(visibleTabs(false, ['welcome'])).toEqual(['welcome']);
  });

  it('só Crônica, Reino, Preferências, Novidades e Sobre podem ser fechadas', () => {
    expect([...CLOSABLE_ROUTES].sort()).toEqual([
      'about',
      'chronicle',
      'kingdom',
      'news',
      'settings',
    ]);
    expect([...GAME_ROUTES].sort()).toEqual([
      'academy',
      'army',
      'chronicle',
      'council',
      'fief',
      'guild',
      'map',
      'market',
      'today',
    ]);
  });

  it('sem feudo, o Conselho não aparece nem abre: é aba do jogo', () => {
    expect(visibleTabs(false, [])).not.toContain('council');
    expect(resolveRoute('council', false, 'welcome')).toBe('welcome');
  });
});
