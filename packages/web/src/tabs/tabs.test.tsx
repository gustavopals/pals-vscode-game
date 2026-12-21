import type { VersionResponse } from '@lotg/protocol';
import type { ComponentChild } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import type { Loadable } from '../app/controller';
import type { Actions } from '../components/actions';
import { DEFAULT_PREFERENCES, type Preferences, type ThemeId } from '../services/preferences';
import { goldenView } from '../test-helpers';
import { APP_VERSION } from '../version';
import { AboutTab } from './About';
import { ChronicleTab } from './Chronicle';
import { parseChronicle, stripChronicleLinks } from './markdown';
import { type GameSettings, SettingsTab } from './Settings';
import { TodayTab } from './Today';

const noop = () => {};
const actions: Actions = { order: noop, run: noop, playNow: noop };
const html = (node: ComponentChild) => renderToString(<>{node}</>);

const tags = (markup: string, pattern: RegExp): string[] => markup.match(pattern) ?? [];
const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
const hasAttribute = (tag: string, name: string) => new RegExp(`\\s${name}(=|\\s|>|/)`).test(tag);
const inputs = (markup: string, name: string) =>
  tags(markup, /<input[^>]*>/g).filter((tag) => attribute(tag, 'name') === name);

/** As linhas de uma Crônica que só tem esta lista: a posição de cada uma é a ordem. */
const lines = (...texts: string[]) => texts.map((text, index) => ({ n: index + 1, text }));

describe('Markdown da Crônica (parseChronicle)', () => {
  it('a marca de expedição no fim da linha vira a ligação, e sai do texto (revisão, A2)', () => {
    const blocks = parseChronicle(
      '- Rolf partiu. <!-- expedition-3 -->\n- A Fazenda ficou pronta.\n- Rolf voltou. <!-- expedition-3 -->',
    );
    expect(blocks).toEqual([
      {
        kind: 'list',
        items: [
          { n: 1, text: 'Rolf partiu.', expeditionId: 'expedition-3' },
          { n: 2, text: 'A Fazenda ficou pronta.' },
          { n: 3, text: 'Rolf voltou.', expeditionId: 'expedition-3' },
        ],
      },
    ]);
    expect(stripChronicleLinks('- Rolf partiu. <!-- expedition-3 -->\r\n- Fim.\n')).toBe(
      '- Rolf partiu.\r\n- Fim.\n',
    );
  });

  it('lê o título, os anos e as linhas de cada ano', () => {
    const markdown = [
      '# Crônica de Pedra Alta',
      '',
      '## Ano 1',
      '',
      '- A Fazenda chegou ao nível 2.',
      '- Três aldeões se juntaram ao feudo.',
      '',
      '## Ano 2',
      '',
      '- A fome começou.',
      '',
    ].join('\n');
    expect(parseChronicle(markdown)).toEqual([
      { kind: 'title', text: 'Crônica de Pedra Alta' },
      { kind: 'heading', text: 'Ano 1' },
      {
        kind: 'list',
        items: [
          { n: 1, text: 'A Fazenda chegou ao nível 2.' },
          { n: 2, text: 'Três aldeões se juntaram ao feudo.' },
        ],
      },
      { kind: 'heading', text: 'Ano 2' },
      // A posição conta o documento inteiro, não a lista: é a âncora da linha.
      { kind: 'list', items: [{ n: 3, text: 'A fome começou.' }] },
    ]);
  });

  it('itens seguidos formam uma lista só, mesmo com linhas em branco entre eles', () => {
    expect(parseChronicle('- um\n- dois\n\n- três')).toEqual([
      { kind: 'list', items: lines('um', 'dois', 'três') },
    ]);
  });

  it('um título ou parágrafo entre itens separa as listas', () => {
    expect(parseChronicle('- um\n## Ano 2\n- dois\ntexto solto\n- três')).toEqual([
      { kind: 'list', items: [{ n: 1, text: 'um' }] },
      { kind: 'heading', text: 'Ano 2' },
      { kind: 'list', items: [{ n: 2, text: 'dois' }] },
      { kind: 'paragraph', text: 'texto solto' },
      { kind: 'list', items: [{ n: 3, text: 'três' }] },
    ]);
  });

  it('a Crônica ainda vazia traz a nota em itálico, sem os asteriscos', () => {
    expect(
      parseChronicle('# Crônica de Pedra Alta\n\n## Ano 1\n\n*Ainda não há nada a contar.*\n'),
    ).toEqual([
      { kind: 'title', text: 'Crônica de Pedra Alta' },
      { kind: 'heading', text: 'Ano 1' },
      { kind: 'note', text: 'Ainda não há nada a contar.' },
    ]);
  });

  it('linhas em branco e espaços nas pontas são ignorados', () => {
    expect(parseChronicle('')).toEqual([]);
    expect(parseChronicle('\n\n   \n\t\n')).toEqual([]);
    expect(parseChronicle('\n\n  # Título  \n\n\n   - item   \n\n')).toEqual([
      { kind: 'title', text: 'Título' },
      { kind: 'list', items: lines('item') },
    ]);
  });

  it('aceita quebras de linha do Windows (CRLF)', () => {
    expect(parseChronicle('# Crônica\r\n\r\n## Ano 1\r\n\r\n- um\r\n- dois\r\n')).toEqual([
      { kind: 'title', text: 'Crônica' },
      { kind: 'heading', text: 'Ano 1' },
      { kind: 'list', items: lines('um', 'dois') },
    ]);
  });

  it('o que não é título, ano, item nem nota fica como parágrafo, sem perder texto', () => {
    expect(parseChronicle('Texto comum.\n#sem espaço\n-sem espaço\n**negrito**\n*')).toEqual([
      { kind: 'paragraph', text: 'Texto comum.' },
      { kind: 'paragraph', text: '#sem espaço' },
      { kind: 'paragraph', text: '-sem espaço' },
      { kind: 'paragraph', text: '**negrito**' },
      { kind: 'paragraph', text: '*' },
    ]);
  });

  it('HTML no conteúdo continua sendo só texto', () => {
    expect(parseChronicle('- <b>forte</b>\n<script>alert(1)</script>')).toEqual([
      { kind: 'list', items: lines('<b>forte</b>') },
      { kind: 'paragraph', text: '<script>alert(1)</script>' },
    ]);
  });

  describe('"Sua escolha voltou" (V2D-T4.3)', () => {
    const answered = 'No 3º dia da Primavera, o senhor de Pedra Alta cedeu madeira ao celeiro.';
    const returned = 'No 5º dia da Primavera, o conselho voltou ao assunto: A vez de repartir.';
    const chronicle = [
      '# Crônica de Pedra Alta',
      '',
      '## Ano 1',
      '',
      '- No 2º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível.',
      `- ${answered}`,
      '- No 4º dia da Primavera, um novo aldeão se juntou ao feudo. Agora são 6.',
      `- ${returned}`,
      `  - Sua escolha voltou: “${answered}”`,
      '- No 6º dia da Primavera, o feudo inteiro comeu à mesma mesa.',
      '',
    ].join('\n');

    it('a nota recuada liga a continuação à linha da escolha, e não vira linha da Crônica', () => {
      const [, , list] = parseChronicle(chronicle);
      expect(list).toEqual({
        kind: 'list',
        items: [
          expect.objectContaining({ n: 1 }),
          { n: 2, text: answered },
          expect.objectContaining({ n: 3 }),
          {
            n: 4,
            text: returned,
            echo: { label: 'Sua escolha voltou', quote: answered, target: 2 },
          },
          // A linha seguinte continua a contagem: a nota não ocupou posição.
          { n: 5, text: 'No 6º dia da Primavera, o feudo inteiro comeu à mesma mesa.' },
        ],
      });
    });

    it('o rótulo é o do servidor: o app não escreve quem escolheu', () => {
      const expired = 'Sem palavra do senhor, o conselho guardou as reservas.';
      const [list] = parseChronicle(
        `- ${expired}\n- ${returned}\n  - A decisão do conselho voltou: “${expired}”\n`,
      );
      expect(list).toMatchObject({
        items: [
          { n: 1 },
          { n: 2, echo: { label: 'A decisão do conselho voltou', quote: expired, target: 1 } },
        ],
      });
    });

    it('com a mesma frase duas vezes, liga à mais recente antes da continuação', () => {
      const [list] = parseChronicle(
        `- ${answered}\n- outra coisa\n- ${answered}\n- ${returned}\n  - Sua escolha voltou: “${answered}”\n- ${answered}\n`,
      );
      expect(list).toMatchObject({ items: [{}, {}, {}, { n: 4, echo: { target: 3 } }, { n: 5 }] });
    });

    it('a frase citada pode ter aspas e dois-pontos: vale a nota inteira', () => {
      const quoted = 'O senhor decidiu sobre "Tábuas para as reservas": “ceder” a madeira.';
      const [list] = parseChronicle(
        `- ${quoted}\n- ${returned}\n  - Sua escolha voltou: “${quoted}”`,
      );
      expect(list).toMatchObject({
        items: [{}, { echo: { label: 'Sua escolha voltou', quote: quoted, target: 1 } }],
      });
    });

    it('sem a linha citada no texto, a nota fica, sem destino', () => {
      const [list] = parseChronicle(`- ${returned}\n  - Sua escolha voltou: “${answered}”`);
      expect(list).toEqual({
        kind: 'list',
        items: [
          {
            n: 1,
            text: returned,
            echo: { label: 'Sua escolha voltou', quote: answered, target: null },
          },
        ],
      });
    });

    it('um item recuado que não é uma citação continua sendo uma linha', () => {
      expect(parseChronicle('- um\n  - dois\n  - três: sem aspas')).toEqual([
        { kind: 'list', items: lines('um', 'dois', 'três: sem aspas') },
      ]);
      // Sem linha acima dela, a nota não tem de quem ser: fica como texto.
      expect(parseChronicle('  - Sua escolha voltou: “x”')).toEqual([
        { kind: 'list', items: lines('Sua escolha voltou: “x”') },
      ]);
    });
  });
});

describe('aba Crônica', () => {
  const render = (document: Loadable<string>) =>
    html(<ChronicleTab document={document} actions={actions} />);

  it('enquanto carrega, diz isso a leitores de tela e não mostra o download', () => {
    for (const document of [{ status: 'idle' }, { status: 'loading' }] as const) {
      const markup = render(document);
      expect(markup).toMatch(/<p[^>]*role="status"[^>]*>Abrindo a Crônica…<\/p>/);
      expect(markup).not.toContain('<button');
    }
  });

  it('em caso de erro, mostra o motivo como alerta e oferece tentar de novo', () => {
    const markup = render({ status: 'error', message: 'Sem ligação com o reino.' });
    expect(markup).toMatch(/<p[^>]*role="alert"[^>]*>Sem ligação com o reino\.<\/p>/);
    expect(markup).toMatch(/<button[^>]*>Tentar de novo<\/button>/);
    expect(markup).not.toContain('Baixar Crônica');
  });

  it('pronta: texto formatado com título, anos e lista, e o botão de download', () => {
    const markup = render({
      status: 'ready',
      value:
        '# Crônica de Pedra Alta\n\n## Ano 1\n\n- A Fazenda chegou ao nível 2.\n- Chegou um aldeão.\n',
    });
    expect(markup).toMatch(/<button[^>]*>Baixar Crônica \(Markdown\)<\/button>/);
    expect(markup).toContain('<h1>Crônica de Pedra Alta</h1>');
    expect(markup).toContain('<h2>Ano 1</h2>');
    // Cada linha tem a sua âncora; o foco só chega a ela por "Sua escolha voltou", não pelo Tab.
    expect(markup).toContain(
      '<ul><li id="cronica-1" tabindex="-1">A Fazenda chegou ao nível 2.</li>' +
        '<li id="cronica-2" tabindex="-1">Chegou um aldeão.</li></ul>',
    );
    // A sintaxe do Markdown não aparece crua.
    expect(markup).not.toContain('## ');
    expect(markup).not.toContain('- A Fazenda');
  });

  it('a Crônica vazia mostra a nota, sem os asteriscos', () => {
    const markup = render({
      status: 'ready',
      value: '# Crônica de Pedra Alta\n\n## Ano 1\n\n*Ainda não há nada a contar.*\n',
    });
    expect(markup).toMatch(/<p[^>]*>Ainda não há nada a contar\.<\/p>/);
    expect(markup).not.toContain('*');
    expect(markup).not.toContain('<ul>');
  });

  describe('"Sua escolha voltou" (V2D-T4.3)', () => {
    const answered = 'No 3º dia da Primavera, o senhor cedeu madeira ao celeiro.';
    const value = [
      '# Crônica de Pedra Alta',
      '',
      '## Ano 1',
      '',
      `- ${answered}`,
      '- No 4º dia da Primavera, um novo aldeão se juntou ao feudo.',
      '- No 5º dia da Primavera, o conselho voltou ao assunto: A vez de repartir.',
      `  - Sua escolha voltou: “${answered}”`,
      '',
    ].join('\n');
    const text = (markup: string) => markup.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');

    it('a continuação traz a escolha citada logo abaixo, com o botão que leva à linha dela', () => {
      const markup = render({ status: 'ready', value });
      const line = /<li id="cronica-3"[^>]*>.*?<\/li>/.exec(markup)?.[0] ?? '';
      expect(text(line)).toBe(
        'No 5º dia da Primavera, o conselho voltou ao assunto: A vez de repartir. ' +
          `Sua escolha voltou: “${answered}”`,
      );
      // A ligação não é dita só pelo ícone: o botão tem nome e diz o que faz.
      expect(line).toContain('codicon-history');
      expect(line).toMatch(
        /<button type="button" class="link" title="Ir à linha dessa escolha">Sua escolha voltou<\/button>/,
      );
      // A linha da escolha é a âncora: existe uma só, e é a primeira.
      expect(tags(markup, /<li id="cronica-1"[^>]*>/g)).toHaveLength(1);
      expect(markup).toContain(`<li id="cronica-1" tabindex="-1">${answered}</li>`);
      // A nota não virou uma linha a mais.
      expect(tags(markup, /<li /g)).toHaveLength(3);
      expect(markup).not.toContain('- Sua escolha');
    });

    it('sem a linha da escolha no texto, a nota fica como texto, sem botão morto', () => {
      const markup = render({
        status: 'ready',
        value: `- O conselho voltou ao assunto.\n  - Sua escolha voltou: “${answered}”\n`,
      });
      expect(text(markup)).toContain(`Sua escolha voltou: “${answered}”`);
      expect(tags(markup, /<button[^>]*class="link"[^>]*>/g)).toEqual([]);
    });

    it('HTML na frase citada também é só texto', () => {
      const markup = render({
        status: 'ready',
        value: '- <b>x</b>\n- volta\n  - Sua escolha voltou: “<b>x</b>”\n',
      });
      expect(markup).not.toContain('<b>');
      expect(markup).toContain('“&lt;b>x&lt;/b>”');
    });
  });

  it('HTML no texto da Crônica sai escapado, nunca como marcação', () => {
    const hostile = [
      '# <script>alert(1)</script>',
      '## <img src=x onerror=alert(2)>',
      '- <script>alert(3)</script>',
      '- <img src=x onerror="alert(4)">',
      '*<iframe src="javascript:alert(5)"></iframe>*',
      '<a href="javascript:alert(6)">clique</a>',
      '- Feudo de <b onmouseover=alert(7)>Zé</b> & cia',
    ].join('\n');
    const markup = render({ status: 'ready', value: hostile });
    for (const tag of ['<script', '<img', '<iframe', '<a ', '<b ', '<b>']) {
      expect(markup).not.toContain(tag);
    }
    // O texto continua lá, como texto.
    expect(markup).toContain('&lt;script>alert(1)&lt;/script>');
    expect(markup).toContain('&lt;img src=x onerror=alert(2)>');
    expect(markup).toContain('&lt;script>alert(3)&lt;/script>');
    expect(markup).toContain('&amp; cia');
    // Só os elementos que a aba desenha existem na saída.
    const elements = new Set([...markup.matchAll(/<([a-z0-9]+)[\s>]/g)].map((match) => match[1]));
    expect([...elements].sort()).toEqual(['article', 'button', 'div', 'h1', 'h2', 'li', 'p', 'ul']);
    // Nenhum atributo de evento chegou a uma tag.
    expect(tags(markup, /<[a-z0-9]+[^>]*\son[a-z]+=/g)).toEqual([]);
  });
});

describe('aba Preferências', () => {
  const render = (
    overrides: Partial<{
      preferences: Preferences;
      theme: ThemeId;
      browserNotificationsSupported: boolean;
      game: GameSettings | null;
    }> = {},
  ) =>
    html(
      <SettingsTab
        preferences={DEFAULT_PREFERENCES}
        theme="dark"
        browserNotificationsSupported={true}
        game={null}
        onChange={noop}
        onBrowserNotifications={noop}
        onNewGame={noop}
        {...overrides}
      />,
    );
  const checked = (markup: string, name: string) =>
    inputs(markup, name)
      .filter((tag) => hasAttribute(tag, 'checked'))
      .map((tag) => attribute(tag, 'value'));

  it('diz quais preferências também vão ao feudo', () => {
    expect(render()).toContain('A Vigília também fica no feudo aberto.');
  });

  it('três temas em botões de rádio, com o tema em uso marcado', () => {
    const markup = render();
    const themes = inputs(markup, 'theme');
    expect(themes.map((tag) => attribute(tag, 'value'))).toEqual([
      'dark',
      'light',
      'high-contrast',
    ]);
    expect(themes.every((tag) => attribute(tag, 'type') === 'radio')).toBe(true);
    for (const label of ['Escuro', 'Claro', 'Alto contraste']) {
      expect(markup).toContain(label);
    }
    expect(checked(markup, 'theme')).toEqual(['dark']);
    expect(checked(render({ theme: 'light' }), 'theme')).toEqual(['light']);
    expect(checked(render({ theme: 'high-contrast' }), 'theme')).toEqual(['high-contrast']);
  });

  it('sem escolha guardada, marca o tema que o sistema escolheu', () => {
    const markup = render({
      preferences: { ...DEFAULT_PREFERENCES, theme: null },
      theme: 'light',
    });
    expect(checked(markup, 'theme')).toEqual(['light']);
  });

  it('três níveis de notificação, com o escolhido marcado e o limite por hora explicado', () => {
    const markup = render();
    const levels = inputs(markup, 'notifications');
    expect(levels.map((tag) => attribute(tag, 'value'))).toEqual(['silent', 'essential', 'all']);
    expect(levels.every((tag) => attribute(tag, 'type') === 'radio')).toBe(true);
    for (const label of ['Silencioso', 'Essenciais', 'Todos']) {
      expect(markup).toContain(label);
    }
    // O padrão do GDD §13.5 é "Essenciais".
    expect(checked(markup, 'notifications')).toEqual(['essential']);
    expect(
      checked(
        render({ preferences: { ...DEFAULT_PREFERENCES, notifications: 'silent' } }),
        'notifications',
      ),
    ).toEqual(['silent']);
    expect(markup).toContain('No máximo três avisos por hora');
  });

  it('notificações do navegador: opção desligada por padrão e a permissão só ao ligar', () => {
    const markup = render();
    const [checkbox] = inputs(markup, 'browserNotifications');
    expect(attribute(checkbox ?? '', 'type')).toBe('checkbox');
    expect(hasAttribute(checkbox ?? '', 'checked')).toBe(false);
    expect(hasAttribute(checkbox ?? '', 'disabled')).toBe(false);
    expect(markup).toContain('O navegador pede a sua permissão ao ligar.');
    const enabled = render({
      preferences: { ...DEFAULT_PREFERENCES, browserNotifications: true },
    });
    expect(hasAttribute(inputs(enabled, 'browserNotifications')[0] ?? '', 'checked')).toBe(true);
  });

  it('navegador sem notificações: a opção fica desabilitada, com a explicação', () => {
    const markup = render({ browserNotificationsSupported: false });
    const [checkbox] = inputs(markup, 'browserNotifications');
    expect(hasAttribute(checkbox ?? '', 'disabled')).toBe(true);
    expect(markup).toContain('Este navegador não tem notificações.');
    expect(markup).not.toContain('pede a sua permissão');
  });

  it('modo discreto como caixa de seleção, refletindo a preferência', () => {
    const off = inputs(render(), 'discreetMode')[0] ?? '';
    expect(attribute(off, 'type')).toBe('checkbox');
    expect(hasAttribute(off, 'checked')).toBe(false);
    const on = render({ preferences: { ...DEFAULT_PREFERENCES, discreetMode: true } });
    expect(hasAttribute(inputs(on, 'discreetMode')[0] ?? '', 'checked')).toBe(true);
    expect(on).toContain('Modo discreto');
  });

  it('Hora da Vigília: 24 opções, com a guardada selecionada', () => {
    const options = (markup: string) => tags(markup, /<option[^>]*>/g);
    const selected = (markup: string) =>
      options(markup)
        .filter((tag) => hasAttribute(tag, 'selected'))
        .map((tag) => attribute(tag, 'value'));
    const markup = render();
    expect(markup).toMatch(/<select[^>]*name="vigilHour"/);
    expect(options(markup).map((tag) => attribute(tag, 'value'))).toEqual(
      Array.from({ length: 24 }, (_, hour) => String(hour)),
    );
    expect(markup).toContain('>00:00</option>');
    expect(markup).toContain('>23:00</option>');
    expect(selected(markup)).toEqual(['20']);
    expect(selected(render({ preferences: { ...DEFAULT_PREFERENCES, vigilHour: 6 } }))).toEqual([
      '6',
    ]);
    expect(selected(render({ preferences: { ...DEFAULT_PREFERENCES, vigilHour: 0 } }))).toEqual([
      '0',
    ]);
  });

  it('Hora da Vigília: exibe a regra e o aviso de fuso enviados na visão', () => {
    const markup = render({
      game: {
        difficultyLabel: 'Senhor',
        paceLabel: 'Normal',
        difficultyAbout: null,
        vigil: {
          hourLocal: 20,
          timezone: 'Fuso/Antigo',
          text: 'Vale para os ainda não marcados.',
          warning: 'Fuso não resolvido: UTC.',
        },
      },
    });
    expect(markup).toContain('Vale para os ainda não marcados.');
    expect(markup).toContain('Fuso do feudo: Fuso/Antigo');
    expect(markup).toContain('role="status">Fuso não resolvido: UTC.');
    expect(markup).not.toContain('Ainda não muda nada no jogo');
  });

  describe('esta partida: dificuldade e ritmo', () => {
    const game: GameSettings = {
      difficultyLabel: 'Senhor',
      paceLabel: 'Rápido: um ano em 56 horas',
      difficultyAbout: 'O feudo como foi pensado.',
    };
    const section = (markup: string) => {
      const start = markup.indexOf('<legend>Esta partida</legend>');
      return start === -1 ? null : markup.slice(start, markup.indexOf('</fieldset>', start));
    };

    it('sem feudo aberto, a seção não aparece', () => {
      expect(section(render())).toBeNull();
      expect(render()).not.toMatch(/Dificuldade|Ritmo/);
    });

    it('mostra os dois com os textos da visão e diz que não mudam durante o ano', () => {
      const text = (section(render({ game })) ?? '').replace(/<[^>]+>/g, '');
      expect(text).toContain(
        'Dificuldade: Senhor · Ritmo: Rápido: um ano em 56 horas (não mudam durante o ano)',
      );
    });

    it('o ritmo é o rótulo que veio pronto, qualquer que seja', () => {
      const text = section(render({ game: { ...game, paceLabel: 'Ritmo 7×: um ano em 1 dia' } }));
      expect(text).toContain('Ritmo: Ritmo 7×: um ano em 1 dia');
    });

    it('diz o que a dificuldade muda com a frase do servidor; sem ela, só os rótulos', () => {
      expect(section(render({ game }))).toContain('O feudo como foi pensado.');
      const without = section(render({ game: { ...game, difficultyAbout: null } })) ?? '';
      expect(without).not.toContain('O feudo como foi pensado.');
      expect(without).toContain('Dificuldade: Senhor');
    });

    it('só para leitura: nenhum campo, e o caminho para mudar é "Nova partida…"', () => {
      const markup = section(render({ game })) ?? '';
      expect(markup).not.toMatch(/<(input|select)/);
      expect(markup).toContain('comece uma nova partida');
      expect(markup).toContain('o feudo atual é arquivado');
      expect(markup).toMatch(/<button type="button"[^>]*>Nova partida…<\/button>/);
    });

    it('fica depois das preferências do navegador, que continuam com os mesmos campos', () => {
      const markup = render({ game });
      expect(markup.indexOf('Esta partida')).toBeGreaterThan(markup.indexOf('Hora da Vigília'));
      expect(tags(markup, /<(input|select)[^>]*>/g)).toHaveLength(3 + 3 + 1 + 1 + 2 + 1 + 1);
    });

    it('exibe a semente da partida, o link #/nova?seed=… e o botão "Nova partida com esta semente" (V5D-T1)', () => {
      const markup = section(render({ game: { ...game, seed: 'pedra-alta 42' } })) ?? '';
      expect(markup).not.toMatch(/<(input|select)/);
      expect(markup).toContain('<code>pedra-alta 42</code>');
      expect(markup).toContain('href="#/nova?seed=pedra-alta%2042"');
      expect(markup).toMatch(/<button type="button"[^>]*>Nova partida com esta semente<\/button>/);
    });
  });

  it('todo campo tem rótulo: nenhum input ou select fica fora de um <label>', () => {
    const markup = render();
    const labelled = tags(markup, /<label>.*?<\/label>/g).join('');
    const fields = tags(markup, /<(input|select)[^>]*>/g);
    // V4G-T1: o campo de fuso IANA; V6B-T2: os dois do panorama. Todos com rótulo.
    expect(fields.length).toBe(3 + 3 + 1 + 1 + 2 + 1 + 1);
    for (const field of fields) {
      expect(labelled).toContain(field);
    }
  });
});

describe('aba Sobre', () => {
  const version: VersionResponse = {
    server: '0.1.7',
    protocol: 1,
    contentHash: '0123456789abcdef',
    builtAt: '2026-10-01T12:00:00.000Z',
    features: { githubDevice: true },
  };
  const render = (server: Loadable<VersionResponse>) =>
    html(<AboutTab server={server} actions={actions} />);
  const states: Loadable<VersionResponse>[] = [
    { status: 'idle' },
    { status: 'loading' },
    { status: 'ready', value: version },
    { status: 'error', message: 'Sem ligação com o reino.' },
  ];

  it('mostra sempre a versão do app', () => {
    for (const state of states) {
      const markup = render(state);
      expect(markup).toContain('Lords of the Guild');
      expect(markup).toMatch(new RegExp(`<dt>App</dt><dd>${APP_VERSION.replace(/\./g, '\\.')}\\b`));
    }
  });

  it('com a resposta do servidor: versão, protocolo e hash do conteúdo', () => {
    const markup = render({ status: 'ready', value: { ...version, protocol: 7 } });
    expect(markup).toMatch(/<dt>Servidor<\/dt><dd>0\.1\.7 /);
    expect(markup).toContain('(protocolo 7)');
    expect(markup).toMatch(/<dt>Conteúdo<\/dt><dd[^>]*>0123456789abcdef<\/dd>/);
    expect(markup).toMatch(/<dt>Vínculo GitHub<\/dt><dd>ligado<\/dd>/);
    expect(markup).not.toContain('consultando');
  });

  it('diz quando o servidor não tem o vínculo com o GitHub', () => {
    const markup = render({
      status: 'ready',
      value: { ...version, features: { githubDevice: false } },
    });
    expect(markup).toMatch(/<dt>Vínculo GitHub<\/dt><dd>desligado neste servidor<\/dd>/);
  });

  it('enquanto consulta o servidor, diz "consultando…" sem inventar versão', () => {
    for (const state of [{ status: 'idle' }, { status: 'loading' }] as const) {
      const markup = render(state);
      expect(markup).toMatch(/<span[^>]*role="status"[^>]*>consultando…<\/span>/);
      expect(markup).not.toContain('Conteúdo');
      expect(markup).not.toContain('0123456789abcdef');
    }
  });

  it('se o servidor não respondeu, mostra o motivo', () => {
    const markup = render({ status: 'error', message: 'Sem ligação com o reino.' });
    expect(markup).toMatch(
      /<span[^>]*role="status"[^>]*>indisponível: Sem ligação com o reino\.<\/span>/,
    );
    expect(markup).not.toContain('consultando');
    expect(markup).not.toContain('Conteúdo');
  });

  it('leva à Privacidade e dá o crédito dos ícones', () => {
    const markup = render({ status: 'ready', value: version });
    expect(markup).toMatch(/<button[^>]*>Privacidade<\/button>/);
    expect(markup).toContain('Codicons');
  });

  it('não usa o nome do Visual Studio Code em nenhum estado', () => {
    for (const state of states) {
      const markup = render(state);
      expect(markup).not.toMatch(/Visual Studio Code/i);
      expect(markup).not.toMatch(/VS ?Code/i);
    }
  });
});

describe('ações das abas', () => {
  /** Percorre a árvore de componentes e clica em todos os botões, anotando o que foi pedido. */
  it('os botões da Crônica e do Sobre pedem comandos do app pelo id', () => {
    const ran: string[] = [];
    const recording: Actions = { ...actions, run: (id) => ran.push(id) };
    type VNodeLike = { type?: unknown; props?: Record<string, unknown> };
    const click = (node: unknown): void => {
      if (Array.isArray(node)) {
        node.forEach(click);
        return;
      }
      if (typeof node !== 'object' || node === null) {
        return;
      }
      const { type, props } = node as VNodeLike;
      if (typeof type === 'function') {
        click((type as (props: unknown) => unknown)(props));
        return;
      }
      if (type === 'button' && typeof props?.onClick === 'function') {
        (props.onClick as () => void)();
      }
      click(props?.children);
    };
    click(ChronicleTab({ document: { status: 'ready', value: '# Crônica' }, actions: recording }));
    click(ChronicleTab({ document: { status: 'error', message: 'falhou' }, actions: recording }));
    click(AboutTab({ server: { status: 'idle' }, actions: recording }));
    expect(ran).toEqual([
      'lords.downloadChronicle',
      'lords.openChronicle',
      'lords.openNews',
      'lords.privacy',
    ]);
  });
});

describe('aba Hoje — lembrete da Oferenda em "Antes de partir" (V6A-T5)', () => {
  const offeringBase = {
    hex: '0,4',
    year: 1,
    text: 'Uma oferenda por ano.',
    cost: [],
    reminder: 'O Santuário aceita uma oferenda neste ano.',
    options: [
      {
        id: 'seed' as const,
        label: 'Bênção da Semente',
        effect: 'A Fazenda produz 10% mais comida.',
        blockedReason: null,
      },
    ],
  };

  it('mostra sem alarme dentro de "Antes de partir" quando showOffering=true e Votos fechados, nunca junto da janela de Votos', () => {
    const closedVowsView = {
      ...goldenView,
      vows: { offer: [], taken: [], closesInSeconds: 0 },
      offering: offeringBase,
    };
    const shown = html(
      <TodayTab
        showOffering={true}
        view={closedVowsView}
        elapsed={0}
        online={true}
        retryInSeconds={null}
        report={null}
        actions={actions}
      />,
    );
    expect(shown).not.toMatch(/\sstyle=/i);
    expect(shown).toContain('id="leaving-title"');
    expect(shown).toContain('data-testid="offering-reminder"');
    expect(shown).toContain('O Santuário aceita uma oferenda neste ano.');
    expect(shown).toContain('Ver bênçãos');
    // Sem alarme (usa classe informativa, nunca danger nem warning).
    expect(shown).toMatch(/class="leaving-item leaving-info"[^>]*data-testid="offering-reminder"/);

    // Quando showOffering=false (já mostrado neste ano): não aparece.
    const hidden = html(
      <TodayTab
        showOffering={false}
        view={closedVowsView}
        elapsed={0}
        online={true}
        retryInSeconds={null}
        report={null}
        actions={actions}
      />,
    );
    expect(hidden).not.toContain('data-testid="offering-reminder"');

    // Com a janela de Votos aberta: nunca aparece junto.
    const openVowsView = {
      ...closedVowsView,
      vows: {
        offer: [
          {
            id: 'scarceFood' as const,
            label: 'Comida escassa',
            description: 'Menos comida.',
            legacyBonusPercent: 25,
          },
        ],
        taken: [],
        closesInSeconds: 3600,
      },
    };
    const withVows = html(
      <TodayTab
        showOffering={true}
        view={openVowsView}
        elapsed={0}
        online={true}
        retryInSeconds={null}
        report={null}
        actions={actions}
      />,
    );
    expect(withVows).not.toContain('data-testid="offering-reminder"');

    // Sem ligação: o botão do lembrete fica desabilitado.
    const offline = html(
      <TodayTab
        showOffering={true}
        view={closedVowsView}
        elapsed={0}
        online={false}
        retryInSeconds={10}
        report={null}
        actions={actions}
      />,
    );
    expect(offline).toMatch(/data-testid="offering-reminder"[\s\S]*?<button[^>]*disabled/);
  });
});
