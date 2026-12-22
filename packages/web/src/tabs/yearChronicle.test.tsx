import { renderToString } from 'preact-render-to-string';
import { afterEach, describe, expect, it } from 'vitest';

import type { YearPortrait } from '@lotg/protocol';

import type { Controller } from '../app/controller';
import { ArtMode } from '../art/mode';
import { YearPortraits } from '../components/YearPortraits';
import { fakeApi, makeController, scriptedDialogs, settle } from '../test-helpers';
import { bindCommands, createCommands } from '../palette/commands';
import { ChronicleTab } from './Chronicle';

const markdown =
  '# Crônica do Ano 1 de Pedra Alta\n\n## O ano em números\n\n| Medida | Valor |\n|---|---|\n| Batalhas | 3 |\n\n## Pontuação\n\n120 pontos.\n\n## Feitos\n\n- **O primeiro inverno**: Sobreviveu ao Cerco.\n';
const controllers: Controller[] = [];
afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose();
});

async function setup(options: Parameters<typeof makeController>[0] = {}, year = 2) {
  const made = makeController({ signedIn: true, ...options });
  controllers.push(made.controller);
  made.api.state.yearChronicles[1] = markdown;
  made.api.state.view = {
    ...made.api.state.view,
    calendar: {
      ...made.api.state.view.calendar,
      year,
      completedYears: Array.from({ length: year - 1 }, (_, index) => index + 1),
    },
  };
  const script = scriptedDialogs();
  const downloads: { name: string; text: string }[] = [];
  const commands = createCommands(made.controller, script.dialogs, {
    download: (name, text) => {
      downloads.push({ name, text });
    },
    reload: () => {},
    sleep: async () => {},
    currentTheme: () => 'dark',
    openPalette: () => {},
    reveal: () => {},
  });
  bindCommands(made.controller, commands);
  await made.controller.start();
  await settle(made.controller);
  return {
    ...made,
    ...script,
    downloads,
    run: async (id: string, arg?: unknown) => {
      await commands.find((command) => command.id === id)!.run(arg);
    },
  };
}

describe('o ano em quatro quadros', () => {
  const portraits = (['spring', 'summer', 'autumn', 'winter'] as const).map(
    (season): YearPortrait => ({
      season,
      seasonLabel: season,
      text: `legenda de ${season}`,
      levels: { townHall: 2 },
      famine: false,
      outposts: [],
      garrison: false,
    }),
  );
  const show = (list: YearPortrait[] | undefined, art = true) =>
    renderToString(
      <ArtMode.Provider value={art}>
        <YearPortraits portraits={list} />
      </ArtMode.Provider>,
    );

  it('mostra os quatro com legenda; com menos, sem o campo ou no modo discreto, nada', () => {
    const html = show(portraits);
    expect(html.match(/<figure/g)).toHaveLength(4);
    expect(html).toContain('legenda de winter');
    expect(show(portraits.slice(1))).toBe('');
    expect(show(undefined)).toBe('');
    expect(show(portraits, false)).toBe('');
  });
});

describe('Crônica do Ano no app', () => {
  it('o seletor mantém a Crônica completa e o documento anual mostra a tabela, pontuação e Feitos', () => {
    const html = renderToString(
      <ChronicleTab
        document={{ status: 'ready', value: '# Crônica completa' }}
        yearDocument={{ status: 'ready', value: markdown }}
        selectedYear={1}
        completedYears={[1]}
        actions={{ run: () => {}, order: () => {}, playNow: () => {} }}
      />,
    );
    expect(html).toContain('<label for="chronicle-year">Ano</label>');
    expect(html).toContain('Crônica completa');
    expect(html).toContain('value="1"');
    expect(html).not.toContain('value="2"');
    expect(html).toContain('Baixar a Crônica do Ano');
    expect(html).toContain('<table>');
    expect(html).toContain('<th scope="col">Medida</th>');
    expect(html).toContain('<td>3</td>');
    expect(html).toContain('120 pontos.');
    expect(html).toContain('O primeiro inverno');
    expect(html).not.toContain('Baixar Crônica (Markdown)');
  });
  it('o botão "Copiar o resultado do ano" só vale com um ano encerrado (V6A-T2)', () => {
    const actions = { run: () => {}, order: () => {}, playNow: () => {} };
    const render = (completedYears: number[]) =>
      renderToString(
        <ChronicleTab
          document={{ status: 'ready', value: '# Crônica completa' }}
          completedYears={completedYears}
          selectedYear={null}
          actions={actions}
        />,
      );
    const button = (html: string) =>
      /<button[^>]*>(?:(?!<\/button>).)*Copiar o resultado do ano/.exec(html)?.[0] ?? '';
    expect(button(render([1]))).not.toBe('');
    expect(button(render([1]))).not.toContain('disabled');
    expect(button(render([]))).toContain('disabled');
  });
  it('seleciona um ano, baixa o texto anual com nome próprio e mantém o download geral', async () => {
    const made = await setup();
    await made.run('lords.selectChronicleYear', 1);
    expect(made.controller.yearChronicleDocument).toEqual({ status: 'ready', value: markdown });
    await made.run('lords.downloadYearChronicle', 1);
    await made.run('lords.downloadChronicle');
    expect(made.downloads).toEqual([
      { name: 'cronica-pedra-alta-ano-1.md', text: markdown },
      { name: 'cronica-pedra-alta.md', text: made.api.state.chronicleMarkdown },
    ]);
    expect(made.api.state.yearChronicleQueries).toEqual([1, 1]);
    await made.run('lords.selectChronicleYear', null);
    expect(made.controller.selectedChronicleYear).toBeNull();
  });
  it('a paleta só oferece anos encerrados; desistir não baixa e um ano sem registro explica a ausência', async () => {
    const made = await setup({}, 3);
    made.answers.push(undefined);
    await made.run('lords.downloadYearChronicle');
    expect(made.downloads).toEqual([]);
    expect(made.shown[0]).toMatchObject({
      kind: 'pick',
      items: [
        { label: 'Ano 1', value: 1 },
        { label: 'Ano 2', value: 2 },
      ],
    });
    made.answers.push(0);
    await made.run('lords.downloadYearChronicle');
    expect(made.downloads).toHaveLength(1);
    await made.run('lords.selectChronicleYear', 2);
    expect(made.controller.yearChronicleDocument).toMatchObject({
      status: 'error',
      message: expect.stringContaining('ainda não foi registrada'),
    });
  });
  it('sem ano encerrado explica a espera, desabilita o download anual e não abre uma lista vazia', async () => {
    const made = await setup({}, 1);
    const html = renderToString(
      <ChronicleTab
        document={{ status: 'ready', value: '# Crônica completa' }}
        completedYears={[]}
        actions={{ run: () => {}, order: () => {}, playNow: () => {} }}
      />,
    );
    expect(html).toContain('Ainda não há anos encerrados para ler.');
    expect(html).toContain('Baixar Crônica (Markdown)');
    expect(html).toMatch(/<button[^>]*disabled[^>]*>[\s\S]*?Baixar a Crônica do Ano/);
    expect(html).not.toContain('value="1"');
    await made.run('lords.downloadYearChronicle');
    expect(made.shown).toEqual([]);
    expect(made.downloads).toEqual([]);
    expect(made.api.state.yearChronicleQueries).toEqual([]);
    expect(
      made.controller.toasts.some((toast) => toast.text.includes('Ainda não há anos encerrados')),
    ).toBe(true);
  });
  it('recusa o ano corrente na seleção e no download mesmo com argumento direto', async () => {
    const made = await setup();
    await made.run('lords.selectChronicleYear', 2);
    await made.run('lords.downloadYearChronicle', 2);
    expect(made.controller.selectedChronicleYear).toBeNull();
    expect(made.downloads).toEqual([]);
    expect(made.api.state.yearChronicleQueries).toEqual([]);
  });
  it('resposta antiga não substitui outro ano selecionado nem baixa após sair da conta', async () => {
    const api = fakeApi();
    let finish: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const made = await setup({
      api,
      overrides: {
        fetch: async (input, init) => {
          if (String(input).includes('/years/1/')) await gate;
          return api.fetch(input, init);
        },
      },
    });
    const first = made.controller.selectChronicleYear(1);
    await made.controller.selectChronicleYear(2);
    finish!();
    await first;
    expect(made.controller.selectedChronicleYear).toBe(2);
    expect(made.controller.yearChronicleDocument.status).toBe('error');
    // Uma resposta em voo de outra conta também é descartada.
    let release: (() => void) | undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const otherApi = fakeApi();
    const other = await setup({
      api: otherApi,
      overrides: {
        fetch: async (input, init) => {
          const response = await otherApi.fetch(input, init);
          if (String(input).includes('/years/1/')) await pending;
          return response;
        },
      },
    });
    const download = other.run('lords.downloadYearChronicle', 1);
    await Promise.resolve();
    await other.controller.signOut();
    release!();
    await download;
    expect(other.downloads).toEqual([]);
    expect(other.controller.selectedChronicleYear).toBeNull();
  });
  it('uma falha de rede apresenta retentativa no documento; HTML do servidor permanece texto', async () => {
    const made = await setup();
    made.api.state.online = false;
    await made.run('lords.selectChronicleYear', 1);
    expect(made.controller.yearChronicleDocument.status).toBe('error');
    made.api.state.online = true;
    await made.run('lords.selectChronicleYear', 1);
    expect(made.controller.yearChronicleDocument.status).toBe('ready');
    const html = renderToString(
      <ChronicleTab
        document={{
          status: 'ready',
          value: '# <script>alert(1)</script>\n| Nome |\n|---|\n| <img src=x> |',
        }}
        actions={{ run: () => {}, order: () => {}, playNow: () => {} }}
      />,
    );
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('mostra a seção de Feitos novos do ano encerrado e deixa a Crônica antiga inalterada', () => {
    const oldHtml = renderToString(
      <ChronicleTab
        document={{ status: 'ready', value: '# Crônica completa' }}
        yearDocument={{ status: 'ready', value: markdown }}
        selectedYear={1}
        completedYears={[1]}
        events={[]}
        actions={{ run: () => {}, order: () => {}, playNow: () => {} }}
      />,
    );
    expect(oldHtml).not.toContain('year-collection');

    const withCollection = renderToString(
      <ChronicleTab
        document={{ status: 'ready', value: '# Crônica completa' }}
        yearDocument={{
          status: 'ready',
          value: `${markdown}\n## Outros Feitos\n\n- Os escribas registram um novo Feito no ano 1: Cartógrafo.\n`,
        }}
        selectedYear={1}
        completedYears={[1]}
        events={[
          {
            seq: 9,
            at: '2026-12-21T12:00:00.000Z',
            atMs: 1000,
            type: 'featEarned',
            text: 'Os escribas registram um novo Feito no ano 1: Cartógrafo.',
            data: { year: 1, id: 'cartographer', label: 'Cartógrafo', section: 'Outros Feitos' },
          },
          {
            seq: 10,
            at: '2026-12-21T12:01:00.000Z',
            atMs: 2000,
            type: 'featEarned',
            text: 'Os escribas registram um novo Feito no ano 2: Palavra Dada.',
            data: { year: 2, id: 'wordGiven', label: 'Palavra Dada', section: 'Outros Feitos' },
          },
        ]}
        actions={{ run: () => {}, order: () => {}, playNow: () => {} }}
      />,
    );
    expect(withCollection).not.toMatch(/\sstyle=/i);
    expect(withCollection).toContain('data-testid="year-collection"');
    expect(withCollection).toContain('Outros Feitos · Ano 1');
    expect(withCollection).toContain('<strong>Cartógrafo</strong>');
    expect(withCollection).not.toContain('Palavra Dada');
  });
});
