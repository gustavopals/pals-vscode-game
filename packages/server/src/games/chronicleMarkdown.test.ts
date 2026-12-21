import { splitChronicleLink } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import { type ChronicleRow, chronicleMarkdown } from './chronicleMarkdown';

const row = (kind: string, text: string, data: ChronicleRow['payload']['data'] = {}) => ({
  kind,
  payload: { text, data },
});

const planksAnswered = row('cardAnswered', 'No 3º dia da Primavera, o senhor cedeu madeira.', {
  cardId: 'commonGranaryPlanks',
  instanceId: 'commonGranaryPlanks-1',
  optionId: 'cede',
});
const shareDrawn = row('cardDrawn', 'No 5º dia da Primavera, o conselho voltou ao assunto.', {
  cardId: 'commonGranaryShare',
  instanceId: 'commonGranaryShare-2',
  source: 'continuation',
  previousCardId: 'commonGranaryPlanks',
  previousOptionId: 'cede',
  previousInstanceId: 'commonGranaryPlanks-1',
});

describe('Markdown da Crônica', () => {
  it('título, o ano 1 e a nota de que ainda não há nada a contar', () => {
    expect(chronicleMarkdown('Pedra Alta', [])).toBe(
      '# Crônica de Pedra Alta\n\n## Ano 1\n\n*Ainda não há nada a contar.*\n',
    );
  });

  it('uma linha por evento, na ordem, e um cabeçalho a cada ano que começa', () => {
    const markdown = chronicleMarkdown('Vila Nova', [
      row('constructionFinished', 'Os pedreiros ergueram as Habitações.'),
      row('yearStarted', 'Começa o ano 2 da Casa de Vila Nova.', { year: 2 }),
      row('seasonChanged', 'Chega a Primavera a Vila Nova.'),
    ]);
    expect(markdown.split('\n')).toEqual([
      '# Crônica de Vila Nova',
      '',
      '## Ano 1',
      '',
      '- Os pedreiros ergueram as Habitações.',
      '',
      '## Ano 2',
      '',
      '- Começa o ano 2 da Casa de Vila Nova.',
      '- Chega a Primavera a Vila Nova.',
      '',
    ]);
  });
});

describe('"Sua escolha voltou" (V2D-T4.3)', () => {
  it('a continuação cita, logo abaixo, a linha da escolha que a trouxe', () => {
    const markdown = chronicleMarkdown('Pedra Alta', [
      row('cardDrawn', 'No 3º dia da Primavera, o conselho pediu audiência.', {
        cardId: 'commonGranaryPlanks',
        instanceId: 'commonGranaryPlanks-1',
        source: 'draw',
      }),
      planksAnswered,
      row('constructionFinished', 'Os pedreiros ergueram as Habitações.'),
      shareDrawn,
    ]);
    expect(markdown.split('\n').slice(4)).toEqual([
      '- No 3º dia da Primavera, o conselho pediu audiência.',
      '- No 3º dia da Primavera, o senhor cedeu madeira.',
      '- Os pedreiros ergueram as Habitações.',
      '- No 5º dia da Primavera, o conselho voltou ao assunto.',
      '  - Sua escolha voltou: “No 3º dia da Primavera, o senhor cedeu madeira.”',
      '',
    ]);
    // Continua sendo uma linha por evento: a nota é recuada, não um item da lista.
    expect(markdown.split('\n').filter((line) => line.startsWith('- '))).toHaveLength(4);
  });

  it('quando quem escolheu foi o conselho, a nota diz isso', () => {
    const expired = row('cardExpired', 'Sem palavra do senhor, o conselho guardou as reservas.', {
      cardId: 'commonGranaryPlanks',
      instanceId: 'commonGranaryPlanks-1',
      optionId: 'keep',
    });
    expect(chronicleMarkdown('Pedra Alta', [expired, shareDrawn])).toContain(
      '\n  - A decisão do conselho voltou: “Sem palavra do senhor, o conselho guardou as reservas.”\n',
    );
  });

  it('liga pela ocorrência: a mesma carta respondida duas vezes não se confunde', () => {
    const again = row('cardAnswered', 'No 9º dia do Verão, o senhor pagou o conserto.', {
      cardId: 'commonGranaryPlanks',
      instanceId: 'commonGranaryPlanks-7',
      optionId: 'pay',
    });
    const markdown = chronicleMarkdown('Pedra Alta', [planksAnswered, again, shareDrawn]);
    expect(markdown).toContain('Sua escolha voltou: “No 3º dia da Primavera, o senhor cedeu');
    expect(markdown).not.toContain('voltou: “No 9º dia');
  });

  it('sem a linha da escolha (ainda não aconteceu, ou não é desta Crônica), não inventa nota', () => {
    // A continuação antes do desfecho, uma carta de sorteio e uma ocorrência desconhecida.
    const draw = row('cardDrawn', 'O conselho pediu audiência.', {
      cardId: 'masonsMeal',
      instanceId: 'masonsMeal-4',
      source: 'draw',
    });
    const orphan = row('cardDrawn', 'O conselho voltou a um assunto antigo.', {
      cardId: 'tollReturn',
      instanceId: 'tollReturn-9',
      source: 'continuation',
      previousInstanceId: 'toll-8',
    });
    const markdown = chronicleMarkdown('Pedra Alta', [shareDrawn, planksAnswered, draw, orphan]);
    expect(markdown).not.toContain('voltou: “');
    expect(markdown.split('\n').filter((line) => line.startsWith('  - '))).toEqual([]);
  });
});

describe('a ligação com o relatório de uma expedição (revisão da Fase D, A2)', () => {
  const sent = (expeditionId: string) =>
    row(
      'expeditionSent',
      'No 3º dia da Primavera, partiu de Pedra Alta uma expedição: Patrulha dos Arredores. A equipe: Edda.',
      {
        expeditionId,
        modelId: 'patrol',
      },
    );
  const rows = [
    row('constructionFinished', 'Os pedreiros ergueram a Guilda.'),
    sent('expedition-1'),
    sent('expedition-2'),
    row('heroCaptured', 'Rolf caiu em cativeiro.', {
      heroId: 'hero-2',
      expeditionId: 'expedition-2',
    }),
    // Um identificador fora da forma não vira marca: nada que venha do banco entra cru no documento.
    row('expeditionReturned', 'A expedição voltou.', { expeditionId: 'expedition-3 --> <b>' }),
  ];

  it('sem pedir, o documento sai limpo: é o que o jogador baixa', () => {
    const markdown = chronicleMarkdown('Pedra Alta', rows);
    expect(markdown).not.toContain('<!--');
    expect(chronicleMarkdown('Pedra Alta', rows, { links: false })).toBe(markdown);
  });

  it('com links, cada linha de expedição leva a marca dela, e duas frases iguais ficam distintas', () => {
    const lines = chronicleMarkdown('Pedra Alta', rows, { links: true })
      .split('\n')
      .filter((line) => line.startsWith('- '))
      .map((line) => splitChronicleLink(line.slice(2)));
    expect(lines.map((line) => line.expeditionId)).toEqual([
      null,
      'expedition-1',
      'expedition-2',
      'expedition-2',
      null,
    ]);
    // A frase volta inteira, sem a marca, e as duas partidas têm a mesma.
    expect(lines[1]?.text).toBe(lines[2]?.text);
    expect(lines[1]?.text).toBe(rows[1]?.payload.text);
    expect(lines[4]?.text).toBe('A expedição voltou.');
  });
});

describe('nomes de postos e escape Markdown na Crônica do dono (V6A-T4)', () => {
  it('mostra o nome da época sem reescrever entradas antigas e escapa injeção de Markdown inclusive em citações', () => {
    const named1 = row(
      'outpostNamed',
      'No 1º dia da Primavera, mudou o nome do posto em Floresta (1,0).',
      { outpostId: 'outpost-1', hex: '1,0', outpostName: "São D'Oeste-2" },
    );
    const injection = row(
      'cardAnswered',
      'No 2º dia da Primavera, o senhor reforçou o posto em Floresta (1,0).',
      {
        cardId: 'outpostCard',
        instanceId: 'outpostCard-1',
        outpostId: 'outpost-1',
        outpostName: '[clique](https://evil.example) **x**\n- falso <!-- expedition-1 -->',
      },
    );
    const echo = row('cardDrawn', 'No 5º dia da Primavera, o conselho voltou ao posto.', {
      cardId: 'outpostEcho',
      instanceId: 'outpostEcho-2',
      source: 'continuation',
      previousInstanceId: 'outpostCard-1',
    });
    const renamed = row(
      'outpostNamed',
      'No 6º dia da Primavera, mudou o nome do posto em Floresta (1,0).',
      { outpostId: 'outpost-1', hex: '1,0', outpostName: 'Vigia do Corvo' },
    );

    const markdown = chronicleMarkdown('Pedra Alta', [named1, injection, echo, renamed]);
    // Nome válido com hífen e apóstrofo sai legível, sem barra invertida espúria.
    expect(markdown).toContain(
      "- No 1º dia da Primavera, mudou o nome do posto em Floresta (1,0). (São D'Oeste-2)",
    );
    // Mudar depois não reescreve a linha antiga.
    expect(markdown).toContain(
      '- No 6º dia da Primavera, mudou o nome do posto em Floresta (1,0). (Vigia do Corvo)',
    );
    // Injeção de Markdown, HTML, link, comentário de expedição e quebra de linha são neutralizados.
    expect(markdown).not.toContain('[clique](https://evil.example)');
    expect(markdown).not.toContain('**x**');
    expect(markdown).not.toContain('\n- falso');
    expect(markdown).not.toContain('<!-- expedition-1 -->');
    expect(markdown).toContain('\\[clique\\]\\(https://evil\\.example\\)');
    // A citação mantém o mesmo escape e continua numa única linha recuada.
    const echoLine = markdown.split('\n').find((line) => line.includes('Sua escolha voltou:'));
    expect(echoLine).toBeDefined();
    expect(echoLine).toContain('\\[clique\\]');
    expect(echoLine).not.toContain('<!--');
  });
});
