import { describe, expect, it } from 'vitest';

import { gameEvent, goldenView } from '../test-helpers';
import {
  buildYearResultText,
  newGameUrl,
  siegeLabelOf,
  type YearResultInput,
  yearResultFromEvents,
} from './shareResult';

const base: YearResultInput = {
  name: 'Pedra Alta',
  year: 1,
  score: 268,
  siegeResult: 'glorious',
  siegeLabel: 'Vitória Gloriosa',
  feats: ['Primeiro Inverno', 'Muralha Intacta'],
  vows: [],
  difficultyLabel: 'Senhor',
  paceLabel: 'Rápido: um ano em 56 horas',
  scenarioLabel: 'Terras do Feudo',
  seasonCode: null,
  link: { kind: 'url', url: 'https://jogo.test/#/nova?seed=abc&pace=3&difficulty=lord' },
};

describe('texto do resultado do ano (V6A-T2)', () => {
  it('uma vitória gloriosa do Ano 1, com o link', () => {
    expect(buildYearResultText(base)).toBe(
      [
        'Pedra Alta fechou o Ano 1 em Lords of the Guild.',
        'Renome: 268 pontos.',
        'Cerco: Vitória Gloriosa.',
        'Feitos: Primeiro Inverno, Muralha Intacta.',
        'Votos: nenhum.',
        'Senhor · Rápido: um ano em 56 horas · Terras do Feudo',
        'Governe a mesma terra: https://jogo.test/#/nova?seed=abc&pace=3&difficulty=lord',
      ].join('\n'),
    );
  });

  it('a Queda tem texto digno: o feudo caiu no inverno e ainda está de pé', () => {
    const text = buildYearResultText({
      ...base,
      siegeResult: 'fall',
      siegeLabel: 'Queda',
      feats: [],
      score: 41,
    });
    expect(text).toContain('Cerco: Pedra Alta caiu no inverno e ainda está de pé.');
    expect(text).toContain('Feitos: nenhum.');
    expect(text).not.toMatch(/derrota|perdeu|fracasso/i);
  });

  it('sem Cerco no ano, diz isso e não inventa resultado', () => {
    const text = buildYearResultText({
      ...base,
      siegeResult: 'none',
      siegeLabel: 'Não houve cerco concluído neste ano',
    });
    expect(text).toContain('Cerco: Não houve cerco concluído neste ano.');
  });

  it('cerco sem rótulo conhecido some em vez de aparecer vazio', () => {
    expect(buildYearResultText({ ...base, siegeLabel: null })).not.toContain('Cerco:');
  });

  it('lista os Votos pelo nome', () => {
    expect(buildYearResultText({ ...base, vows: ['Sem muralhas', 'Horda astuta'] })).toContain(
      'Votos: Sem muralhas, Horda astuta.',
    );
  });

  it('do Ano 2 em diante avisa que a jornada do link começa no Ano 1', () => {
    const text = buildYearResultText({ ...base, year: 3 });
    expect(text).toContain('Pedra Alta fechou o Ano 3');
    expect(text).toContain('A jornada do link começa no Ano 1');
    expect(buildYearResultText(base)).not.toContain('jornada do link');
  });

  it('na Temporada aberta vai sem link e diz que a semente sai com o ranking', () => {
    const text = buildYearResultText({
      ...base,
      seasonCode: '2026-W48',
      link: { kind: 'season-pending' },
    });
    expect(text).toContain('Temporada 2026-W48');
    expect(text).toContain('A semente da Temporada sai com o ranking');
    expect(text).not.toContain('http');
    expect(text).not.toContain('Governe a mesma terra');
  });

  it('sem semente, sem link e sem frase sobre ele', () => {
    const text = buildYearResultText({ ...base, link: { kind: 'none' } });
    expect(text).not.toContain('Governe a mesma terra');
    expect(text).not.toContain('http');
  });

  it('não leva nome de conta nem identificador', () => {
    const text = buildYearResultText(base);
    expect(text).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    expect(text).not.toContain('Gustavo');
  });

  it('nomes com Unicode, emoji e quebra de linha ficam em uma linha só', () => {
    const text = buildYearResultText({
      ...base,
      name: 'Vale d’Água 🏰\nforjado',
      feats: ['Muralha Intacta'],
    });
    expect(text.split('\n')).toHaveLength(7);
    expect(text.split('\n')[0]).toBe(
      'Vale d’Água 🏰 forjado fechou o Ano 1 em Lords of the Guild.',
    );
  });
});

describe('endereço do resultado', () => {
  it('junta a página e o link da criação de partida', () => {
    expect(
      newGameUrl('https://jogo.test/app/', 'abc', {
        pace: 3,
        difficulty: 'lord',
        scenario: 'standard',
      }),
    ).toBe('https://jogo.test/app/#/nova?seed=abc&pace=3&difficulty=lord&scenario=standard');
  });
});

describe('rótulo do Cerco a partir da Crônica do Ano', () => {
  const doc = (siege: string) =>
    [
      '# Crônica do Ano 1 — Pedra Alta',
      '## Primavera',
      '- algo',
      '## Verão',
      '- algo',
      '## Outono',
      '- algo',
      '## Inverno',
      '- algo',
      '## O Cerco do Inverno',
      '',
      siege,
      '',
      '## O ano em números',
      '',
      '| Estatística | Total |',
      '|---|---|',
      '| População máxima | 12 |',
    ].join('\n');

  it('fica com o que vem antes do travessão', () => {
    expect(siegeLabelOf(doc('Vitória Gloriosa — nenhuma ala foi rompida.'))).toBe(
      'Vitória Gloriosa',
    );
    expect(siegeLabelOf(doc('Queda — o feudo sobrevive em ruínas; haverá outra primavera.'))).toBe(
      'Queda',
    );
    expect(siegeLabelOf(doc('Não houve cerco concluído neste ano.'))).toBe(
      'Não houve cerco concluído neste ano',
    );
  });

  it('um documento que o app não reconhece não derruba nada', () => {
    expect(siegeLabelOf('')).toBeNull();
    expect(siegeLabelOf('# só um título')).toBeNull();
  });
});

describe('o resultado a partir dos eventos e da visão', () => {
  const feats = {
    catalog: [
      {
        id: 'firstWinter',
        label: 'Primeiro Inverno',
        description: '.',
        scoring: true,
        scope: 'year',
        earned: true,
      },
      {
        id: 'intactWall',
        label: 'Muralha Intacta',
        description: '.',
        scoring: true,
        scope: 'year',
        earned: true,
      },
      {
        id: 'rescue',
        label: 'Resgate',
        description: '.',
        scoring: true,
        scope: 'year',
        earned: false,
      },
      {
        id: 'cartographer',
        label: 'Cartógrafo',
        description: '.',
        scoring: false,
        scope: 'house',
        earned: true,
      },
    ],
    highlights: [],
  } as unknown as NonNullable<typeof goldenView.feats>;
  const ended = (year: number, data: Record<string, unknown> = {}) =>
    gameEvent(10 * year, 'yearEnded', 'Encerra-se o ano.', {
      year,
      score: 268,
      siegeResult: 'glorious',
      feats: 'firstWinter,intactWall',
      ...data,
    });

  it('usa o evento do ano pedido, só os Feitos que pontuaram e os Votos do evento', () => {
    const events = [
      ended(1),
      ended(2, { score: 90, feats: 'rescue', vows: 'noWalls', legacy: 12 }),
      gameEvent(11, 'vowsTaken', 'Pedra Alta firmou para o Ano 2: Sem muralhas.', { year: 2 }),
    ];
    expect(yearResultFromEvents(1, events, feats, undefined)).toEqual({
      year: 1,
      score: 268,
      siegeResult: 'glorious',
      feats: ['Primeiro Inverno', 'Muralha Intacta'],
      vows: [],
    });
    expect(yearResultFromEvents(2, events, feats, undefined)).toEqual({
      year: 2,
      score: 90,
      siegeResult: 'glorious',
      feats: ['Resgate'],
      vows: ['Sem muralhas'],
    });
  });

  it('ano sem evento carregado não devolve nada, em vez de misturar com outro ano', () => {
    expect(yearResultFromEvents(3, [ended(1), ended(2)], feats, undefined)).toBeNull();
    expect(yearResultFromEvents(1, [], feats, undefined)).toBeNull();
  });

  it('visão sem o catálogo de Feitos deixa a lista de Feitos de fora', () => {
    expect(yearResultFromEvents(1, [ended(1)], undefined, undefined)?.feats).toBeNull();
  });

  it('um evento de dados estranhos não derruba a leitura', () => {
    const odd = gameEvent(10, 'yearEnded', 'x', {
      year: 1,
      score: 'muito',
      siegeResult: 7,
      feats: 3,
    });
    expect(yearResultFromEvents(1, [odd], feats, undefined)).toBeNull();
  });
});
