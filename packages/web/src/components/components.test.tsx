import {
  DisplayNameSchema,
  type GameEvent,
  type ReturnReport,
  type ViewState,
} from '@lotg/protocol';
import { Component, type ComponentChild } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import golden from '../../../engine/src/__golden__/view-seed-pedra-alta.json';
import { ArtMode } from '../art/mode';
import type { NewGameOptions } from '../game/newGame';
import { buildReturnReport } from '../game/returnReport';
import { FiefTab } from '../tabs/Fief';
import { TodayTab } from '../tabs/Today';
import {
  activeConstruction,
  autumnView,
  catalogFixture,
  coldView,
  councilView,
  craftsView,
  FOOD_RUNS_OUT_AHEAD,
  goldenView,
  impoverishedView,
  initialView,
  mealCard,
  proudView,
  queuesView,
  shareCard,
  unlockedView,
  winterWith,
  withCards,
  withFoodAhead,
  withPlanned,
  withQueues,
  withResource,
  withUpgrade,
} from '../test-helpers';
import type { Actions } from './actions';
import { FamineBanner } from './Banners';
import { ConstructionsPanel } from './ConstructionsPanel';
import {
  formatApprox,
  formatAway,
  formatCountdown,
  formatDuration,
  formatNumber,
  formatSigned,
  remaining,
} from './format';
import { MoralePanel } from './Panels';
import { ResourcesTable } from './ResourcesTable';
import { Today } from './Today';
import { nameProblem, Welcome } from './Welcome';
import { WorkersPanel } from './WorkersPanel';

// O CSS é lido como texto pelo Vitest, sem tocar o sistema de arquivos.
const sheets = import.meta.glob<string>('../**/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const THEMES_FILE = '../theme/themes.css';

const view = golden.afterFirstAllocation as unknown as ViewState;
/** O feudo recém-fundado, já no segundo dia: a orientação da primeira hora saiu de cena. */
const settledView: ViewState = {
  ...initialView,
  calendar: { ...initialView.calendar, dayOfYear: 2 },
};
const actions: Actions = { order: () => {}, run: () => {}, playNow: () => {} };
/** Os componentes de classe só acendem ou selam números: não têm botão, e não se abrem aqui. */
const isFunctional = (type: unknown): type is (props: unknown) => unknown =>
  typeof type === 'function' && !(type.prototype instanceof Component);
/** No modo discreto: valem os codicons. Os ícones do jogo são de `art/gameIcon.test.tsx`. */
const html = (node: ComponentChild) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

const fief = (
  overrides: Partial<{
    view: ViewState;
    elapsed: number;
    online: boolean;
    retryInSeconds: number | null;
    chronicle: GameEvent[];
  }> = {},
) =>
  html(
    <FiefTab
      view={view}
      elapsed={0}
      online={true}
      retryInSeconds={null}
      chronicle={[]}
      actions={actions}
      {...overrides}
    />,
  );

const welcome = (
  overrides: Partial<{
    account: { displayName: string } | null;
    busy: boolean;
    online: boolean;
    githubAvailable: boolean;
    options: NewGameOptions | null;
    legacy: number | null;
    initialSeed: string | null;
    initialLink: {
      pace: number | null;
      difficulty: string | null;
      scenario: string | null;
      warnings: string[];
    } | null;
    openSeed: boolean;
  }> = {},
) =>
  html(
    <Welcome
      account={null}
      busy={false}
      online={true}
      githubAvailable={true}
      options={null}
      actions={actions}
      {...overrides}
    />,
  );

describe('formatação', () => {
  it('números e taxas em pt-BR', () => {
    expect(formatNumber(1024)).toBe('1.024');
    expect(formatNumber(7.5)).toBe('7,5');
    expect(formatSigned(15)).toBe('+15');
    expect(formatSigned(-5)).toBe('−5');
    expect(formatSigned(0)).toBe('0');
  });

  it('contagem regressiva por segundo', () => {
    expect(formatCountdown(299)).toBe('04:59');
    expect(formatCountdown(0)).toBe('00:00');
    expect(formatCountdown(4050)).toBe('1:07:30');
    expect(formatCountdown(-3)).toBe('00:00');
    expect(remaining(300, 1.9)).toBe(299);
    expect(remaining(300, 999)).toBe(0);
  });

  it('durações e ausências por extenso', () => {
    expect(formatDuration(300)).toBe('5 min');
    expect(formatDuration(4080)).toBe('1 h 08 min');
    expect(formatDuration(7200)).toBe('2 h');
    expect(formatApprox(133_200)).toBe('37 h');
    expect(formatApprox(1500)).toBe('25 min');
    expect(formatApprox(3 * 86_400)).toBe('3 dias');
    expect(formatAway(5 * 3600)).toBe('5 horas');
    expect(formatAway(3600)).toBe('1 hora');
    expect(formatAway(51 * 3600)).toBe('2 dias e 3 horas');
    expect(formatAway(24 * 3600)).toBe('1 dia');
  });
});

describe('boas-vindas', () => {
  it('primeira abertura: dois campos e "Começar", mais as duas entradas de outro navegador', () => {
    const page = welcome();
    expect(page.match(/<input /g)).toHaveLength(2);
    expect(page).toContain('Como devemos chamar quem governa?');
    expect(page).toContain('value="Pedra Alta"');
    expect(page).toContain('Começar');
    expect(page).toContain('Entrar com GitHub');
    expect(page).toContain('Usar Código do Reino');
    // Sem as opções do servidor a tela é a da v0.1: nada de dificuldade nem de ritmo.
    expect(page).not.toMatch(/Dificuldade|Ritmo|e-mail/i);
    // Nome e senha só aparecem para quem quer voltar: nada a preencher para começar.
    expect(page).toContain('Entrar com nome e senha');
    // Quem volta acha a entrada antes do formulário, sem rolar a página.
    expect(page.indexOf('Já tem um feudo?')).toBeLessThan(page.indexOf('<form'));
    expect(page).not.toContain('type="password"');
    expect(page).not.toContain('type="radio"');
  });

  it('servidor sem o vínculo GitHub ligado: o botão não aparece', () => {
    const page = welcome({ githubAvailable: false });
    expect(page).not.toContain('Entrar com GitHub');
    expect(page).toContain('Usar Código do Reino');
  });

  it('conta já existente sem feudo só pede o nome do feudo', () => {
    const page = welcome({ account: { displayName: 'Gustavo' } });
    expect(page.match(/<input /g)).toHaveLength(1);
    expect(page).toContain('Fundar o feudo');
    expect(page).toContain('Bem-vindo de volta, <strong>Gustavo</strong>');
    expect(page).not.toContain('Entrar com GitHub');
  });

  it('enquanto a conta é criada, os botões ficam desabilitados', () => {
    const page = welcome({ busy: true });
    expect(page).toContain('Abrindo os portões…');
    expect(page.match(/disabled/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it('sem ligação, explica e não deixa enviar', () => {
    const page = welcome({ online: false });
    expect(page).toContain('Sem ligação com o reino.');
    expect(page).toMatch(/<button type="submit"[^>]*disabled/);
  });

  it('com initialSeed (#/nova?seed=…), abre com o campo da semente preenchido (V5D-T1)', () => {
    const page = welcome({ initialSeed: 'semente-do-link' });
    expect(page).toContain('Semente (opcional)');
    expect(page).toContain('name="seed"');
    expect(page).toContain('value="semente-do-link"');
    expect(page).not.toContain('Escolher semente…');
  });
});

describe('boas-vindas: link do resultado do ano (V6A-T2)', () => {
  const options = catalogFixture().newGame;
  const checked = (page: string, name: string) =>
    (page.match(/<input[^>]*type="radio"[^>]*>/g) ?? [])
      .filter(
        (tag) => new RegExp(`\\sname="${name}"`).test(tag) && /\schecked(=|\s|>|\/)/.test(tag),
      )
      .map((tag) => /\svalue="([^"]*)"/.exec(tag)?.[1]);

  it('vem tudo preenchido: dificuldade, ritmo e cenário do link, e a semente', () => {
    const page = welcome({
      options,
      legacy: 500,
      initialSeed: 'pedra-alta-42',
      initialLink: { pace: 0.5, difficulty: 'ironKing', scenario: 'ironRidge', warnings: [] },
    });
    expect(page).toContain('data-testid="welcome-link"');
    expect(page).toContain('Você chegou por um link');
    expect(checked(page, 'difficulty')).toEqual(['ironKing']);
    expect(checked(page, 'pace')).toEqual(['0.5']);
    expect(checked(page, 'scenario')).toEqual(['ironRidge']);
    expect(page).toContain('value="pedra-alta-42"');
    expect(page).not.toContain('welcome-link-notes');
  });

  it('Serra do Ferro sem Legado suficiente explica por quê e fica no cenário padrão', () => {
    const page = welcome({
      options,
      legacy: 10,
      initialLink: { pace: null, difficulty: null, scenario: 'ironRidge', warnings: [] },
    });
    expect(checked(page, 'scenario')).toEqual(['standard']);
    expect(page).toContain('welcome-link-notes');
    expect(page).toContain('Serra do Ferro está trancado');
    expect(page).toContain('Requer 200 pontos de Legado na conta.');
  });

  it('o aviso de parâmetro ignorado aparece, escapado, e não quebra a tela', () => {
    const page = welcome({
      options,
      initialLink: {
        pace: null,
        difficulty: null,
        scenario: null,
        warnings: ['O link trouxe um parâmetro desconhecido (“<b>x</b>”); ele foi ignorado.'],
      },
    });
    expect(page).toContain('&lt;b');
    expect(page).not.toContain('<b>x</b>');
    expect(checked(page, 'difficulty')).toEqual(['lord']);
  });

  it('sem as opções do servidor, a prova do link espera em vez de abrir outra', () => {
    const initialLink = { pace: 0.5, difficulty: 'ironKing', scenario: null, warnings: [] };
    const waiting = welcome({ options: null, initialLink });
    expect(waiting).toContain('Esperando as opções da prova');
    expect(waiting).not.toContain('Confira a prova abaixo');
  });

  it('sem link, nada muda', () => {
    expect(welcome({ options })).not.toContain('welcome-link');
  });
});

describe('boas-vindas: dificuldade e ritmo (GDD §13.9)', () => {
  const options = catalogFixture().newGame;
  const tags = (page: string, pattern: RegExp) => page.match(pattern) ?? [];
  const attribute = (tag: string, name: string) =>
    new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
  const radios = (page: string, name: string) =>
    tags(page, /<input[^>]*type="radio"[^>]*>/g).filter((tag) => attribute(tag, 'name') === name);
  const checked = (page: string, name: string) =>
    radios(page, name)
      .filter((tag) => /\schecked(=|\s|>|\/)/.test(tag))
      .map((tag) => attribute(tag, 'value'));
  /** O texto do elemento com este id. */
  const textOf = (page: string, id: string) =>
    new RegExp(`id="${id}"[^>]*>([^<]*)<`).exec(page)?.[1] ?? null;

  it('três grupos de opções, na ordem do servidor, cada um com nome para leitores de tela', () => {
    const page = welcome({ options });
    const groups = tags(page, /<fieldset[^>]*>/g);
    expect(groups).toHaveLength(3);
    expect(groups.every((tag) => attribute(tag, 'role') === 'radiogroup')).toBe(true);
    expect(groups.map((tag) => textOf(page, attribute(tag, 'aria-labelledby') ?? ''))).toEqual([
      'Dificuldade',
      'Ritmo',
      'Cenário',
    ]);
    expect(radios(page, 'difficulty').map((tag) => attribute(tag, 'value'))).toEqual([
      'peasant',
      'lord',
      'ironKing',
    ]);
    expect(radios(page, 'pace').map((tag) => attribute(tag, 'value'))).toEqual(['3', '1', '0.5']);
    expect(radios(page, 'scenario').map((tag) => attribute(tag, 'value'))).toEqual([
      'standard',
      'ironRidge',
    ]);
  });

  it('cada opção tem a linha curta como nome e uma frase como descrição, as duas à vista', () => {
    const page = welcome({ options });
    const named = (name: string) =>
      radios(page, name).map((tag) => ({
        line: textOf(page, attribute(tag, 'aria-labelledby') ?? ''),
        about: textOf(page, (attribute(tag, 'aria-describedby') ?? '').split(' ')[0] ?? ''),
      }));
    expect(named('difficulty')).toEqual([
      { line: 'Camponês', about: options.difficulties[0]?.description },
      { line: 'Senhor (recomendado)', about: options.difficulties[1]?.description },
      { line: 'Rei de Ferro', about: options.difficulties[2]?.description },
    ]);
    expect(named('pace')).toEqual([
      { line: 'Rápido: um ano em 56 horas (recomendado)', about: options.paces[0]?.hint },
      { line: 'Normal: um ano em 7 dias', about: options.paces[1]?.hint },
      { line: 'Tranquilo: um ano em 14 dias', about: options.paces[2]?.hint },
    ]);
    expect(named('scenario')).toEqual([
      { line: 'Terras do Feudo (recomendado)', about: options.scenarios?.[0]?.description },
      { line: 'Serra do Ferro (200 de Legado)', about: options.scenarios?.[1]?.description },
    ]);
    // Nenhuma frase fica escondida atrás de um clique ou do mouse (o ícone decorativo do cadeado é vazio).
    expect(
      page.replace(/<span class="codicon [^"]*" aria-hidden="true"><\/span>/g, ''),
    ).not.toMatch(/hidden|title="/);
  });

  it('cenário: sem Legado suficiente aparece trancado com o motivo do servidor; com Legado libera e sem catálogo de cenários omite o grupo (V5E-T4)', () => {
    const locked = welcome({ options, legacy: 0 });
    const lockedRadios = radios(locked, 'scenario');
    expect(checked(locked, 'scenario')).toEqual(['standard']);
    expect(lockedRadios[0]).not.toMatch(/\sdisabled/);
    expect(lockedRadios[1]).toMatch(/\sdisabled/);
    expect(locked).toContain('Requer 200 pontos de Legado na conta.');
    expect(locked).toContain('codicon-lock');

    const partial = welcome({ options, account: { displayName: 'Gustavo' }, legacy: 50 });
    expect(radios(partial, 'scenario')[1]).toMatch(/\sdisabled/);
    expect(partial).toContain('Requer 200 pontos de Legado na conta. Legado atual: 50.');

    const unlocked = welcome({ options, account: { displayName: 'Gustavo' }, legacy: 200 });
    expect(radios(unlocked, 'scenario')[1]).not.toMatch(/\sdisabled/);
    expect(unlocked).not.toContain('Requer 200 pontos de Legado na conta.');
    expect(unlocked).toContain('Serra do Ferro (200 de Legado)');

    // Servidor anterior sem `scenarios`: só Dificuldade e Ritmo aparecem.
    const { scenarios: _s, ...oldNewGame } = options;
    void _s;
    const withoutScenarios = welcome({
      options: {
        ...oldNewGame,
        defaults: {
          difficulty: options.defaults.difficulty,
          timeScale: options.defaults.timeScale,
        },
      },
    });
    expect(tags(withoutScenarios, /<fieldset[^>]*>/g)).toHaveLength(2);
    expect(withoutScenarios).not.toContain('Cenário');
  });

  it('vem marcado o que o servidor manda marcar, e diz que os dois não mudam durante o ano', () => {
    const page = welcome({ options });
    expect(checked(page, 'difficulty')).toEqual(['lord']);
    expect(checked(page, 'pace')).toEqual(['3']);
    // Fechadas, as escolhas dizem em uma linha o que se leva, e que não há volta.
    expect(page).toMatch(/<details class="terms">/);
    const summary = /<summary>(.*?)<\/summary>/s.exec(page)?.[1]?.replace(/<[^>]*>/g, '') ?? '';
    expect(summary).toContain('Começo recomendado');
    expect(summary).toContain('Dificuldade Senhor');
    expect(summary).toContain('Ritmo Rápido: um ano em 56 horas');
    expect(summary).toContain('Cenário Terras do Feudo');
    expect(page.split('</details>')[1]).toContain('Os três não mudam depois de fundado o feudo.');
  });

  it('o resumo só diz "recomendado" quando tudo o que está marcado é', () => {
    const page = welcome({
      options: catalogFixture({ difficulty: 'lord', timeScale: 1 }).newGame,
    });
    expect(page).not.toContain('Começo recomendado');
    expect(page).toContain('Seu começo');
  });

  it('quem chega por um link já encontra as escolhas abertas', () => {
    const link = { pace: null, difficulty: null, scenario: null, warnings: [] };
    expect(welcome({ options, initialLink: link })).toMatch(/<details class="terms" open/);
    expect(welcome({ options, initialSeed: 'x' })).toMatch(/<details class="terms" open/);
  });

  it('enquanto as opções não chegam, o lugar delas fica guardado', () => {
    const waiting = (
      <Welcome
        account={null}
        busy={false}
        online={true}
        githubAvailable={false}
        options={null}
        optionsPending={true}
        actions={actions}
      />
    );
    expect(html(waiting)).toContain('terms-pending');
    expect(welcome()).not.toContain('terms-pending');
  });

  it('o marcado é o padrão do servidor, mesmo quando o recomendado é outro', () => {
    const testServer = catalogFixture({ difficulty: 'ironKing', timeScale: 1 }).newGame;
    const page = welcome({ options: testServer });
    expect(checked(page, 'difficulty')).toEqual(['ironKing']);
    expect(checked(page, 'pace')).toEqual(['1']);
    // A marca de recomendado continua onde o servidor a pôs.
    expect(page).toContain('Rápido: um ano em 56 horas (recomendado)');
    expect(page).toContain('Senhor (recomendado)');
  });

  it('os textos são os do servidor: o app não escreve rótulo nem frase de opção', () => {
    const other: NewGameOptions = {
      difficulties: [
        {
          id: 'lord',
          label: 'Alcaide',
          description: 'Frase que só o servidor conhece.',
          recommended: false,
        },
      ],
      paces: [
        {
          timeScale: 1,
          label: 'Passo de boi',
          description: 'um ano em 9 luas',
          hint: 'Para quem ara devagar.',
          recommended: false,
        },
      ],
      scenarios: [
        {
          id: 'standard',
          label: 'Planalto Inventado',
          description: 'Descrição exclusiva do servidor.',
          legacyCost: 0,
          costLabel: null,
          lockedReason: null,
          recommended: false,
        },
        {
          id: 'ironRidge',
          label: 'Cume Inventado',
          description: 'Pedras inventadas pelo servidor.',
          legacyCost: 777,
          costLabel: '777 brasões',
          lockedReason: 'Exige 777 brasões do servidor.',
          recommended: false,
        },
      ],
      defaults: { difficulty: 'lord', timeScale: 1, scenario: 'standard' },
    };
    const page = welcome({ options: other, legacy: 0 });
    expect(page).toContain('Alcaide');
    expect(page).toContain('Frase que só o servidor conhece.');
    expect(page).toContain('Passo de boi: um ano em 9 luas');
    expect(page).toContain('Para quem ara devagar.');
    expect(page).toContain('Planalto Inventado');
    expect(page).toContain('Cume Inventado (777 brasões)');
    expect(page).toContain('Exige 777 brasões do servidor.');
    expect(page).not.toMatch(
      /Senhor|Camponês|Rei de Ferro|Rápido|Tranquilo|recomendado|Serra do Ferro|Terras do Feudo|200 de Legado/,
    );
  });

  it('escolher é opcional: com os nomes válidos, "Começar" já pode ser clicado', () => {
    const page = welcome({ options, account: { displayName: 'Gustavo' } });
    expect(/<button type="submit"[^>]*>/.exec(page)?.[0]).not.toContain('disabled');
    // E continua sendo um botão só, depois das opções.
    expect(page.match(/<button type="submit"/g)).toHaveLength(1);
    expect(page.indexOf('type="submit"')).toBeGreaterThan(page.lastIndexOf('type="radio"'));
  });

  it('enquanto o feudo é fundado, as opções ficam travadas junto com o botão', () => {
    const page = welcome({ options, busy: true });
    expect(tags(page, /<fieldset[^>]*>/g).every((tag) => /\sdisabled/.test(tag))).toBe(true);
  });

  it('quem já tem conta e ainda não tem feudo também escolhe', () => {
    const page = welcome({ options, account: { displayName: 'Gustavo' } });
    expect(radios(page, 'difficulty')).toHaveLength(3);
    expect(radios(page, 'pace')).toHaveLength(3);
  });
});

describe('boas-vindas: texto e regra dos nomes', () => {
  const submit = (page: string) => /<button type="submit"[^>]*>/.exec(page)?.[0] ?? '';

  it('não promete que "cada semana é um ano" (o ritmo é do servidor, ADR 0011)', () => {
    for (const page of [welcome(), welcome({ account: { displayName: 'Gustavo' } })]) {
      expect(page).not.toMatch(/cada semana/i);
      expect(page).not.toMatch(/semana[^.]*\bano\b/i);
    }
    expect(welcome()).toContain('o mundo continua andando com a aba fechada');
  });

  it('diz a regra dos nomes e limita os campos a 24 caracteres', () => {
    const page = welcome();
    expect(page).toContain('De 2 a 24 caracteres.');
    expect(page.match(/<input [^>]*>/g)?.every((tag) => /maxlength="24"/i.test(tag))).toBe(true);
  });

  it('o botão espera por quem escreve: o que falta é dito ao lado do campo, e não com ele apagado', () => {
    expect(submit(welcome())).not.toContain('disabled');
    expect(welcome()).not.toContain('gate-problem');
    expect(nameProblem('  ', 'de quem governa')).toBe('Falta o nome de quem governa.');
    expect(nameProblem('a', 'do feudo')).toContain('De 2 a 24 caracteres.');
  });

  it('aceita exatamente os nomes que o protocolo aceita', () => {
    const names = ['', 'a', ' a ', '   ', 'ab', 'Dona Urraca', 'a\u0000b'];
    for (const name of [...names, 'x'.repeat(24), `  ${'x'.repeat(24)}  `, 'x'.repeat(25)]) {
      expect(nameProblem(name, 'do feudo') === null, JSON.stringify(name)).toBe(
        DisplayNameSchema.safeParse(name).success,
      );
    }
  });
});

describe('aba Feudo', () => {
  const page = fief();

  it('a habitação e o "a caminho" são os números da visão, sem conta no app', () => {
    // Números que não fecham entre si de propósito: pela conta antiga (aldeões + a caminho)
    // a habitação seria 7/10.
    const odd = fief({
      view: {
        ...view,
        population: { ...view.population, villagers: 5, inTraining: 2, housed: 9, vacancies: 1 },
      },
    });
    expect(odd).toContain('Habitação 9/10');
    expect(odd).not.toContain('Habitação 7/10');
    expect(odd).toContain('A caminho 2');
  });

  it('com gente a caminho, a habitação conta quem ainda não chegou', () => {
    const training = fief({
      view: {
        ...view,
        population: { ...view.population, inTraining: 2, housed: 7, vacancies: 3 },
      },
    });
    expect(training).toContain('Aldeões 5');
    expect(training).toContain('Habitação 7/10');
    expect(training).toContain('A caminho 2');
  });

  it('com aldeões a caminho, mostra quanto falta para o próximo chegar', () => {
    const waiting = (inTraining: number, secondsToNextRecruit: number | null, elapsed = 0) =>
      html(
        <FiefTab
          view={{
            ...view,
            population: { ...view.population, inTraining, secondsToNextRecruit },
          }}
          elapsed={elapsed}
          online={true}
          retryInSeconds={null}
          chronicle={[]}
          actions={actions}
        />,
      );
    const one = waiting(1, 400);
    expect(one).toContain('1 a caminho.');
    expect(one).toMatch(/Chega em <strong class="num">06:40<\/strong>/);
    expect(one).toContain('(próximo em 06:40)');
    // A contagem desce com o tempo desde que a visão chegou, sem falar com o servidor.
    expect(waiting(3, 400, 100)).toMatch(/O próximo chega em <strong class="num">05:00<\/strong>/);
    // Sem prazo com gente a caminho: a fila está parada pela fome.
    const frozen = waiting(2, null);
    expect(frozen).toContain('A chegada está parada enquanto durar a fome.');
    expect(frozen).not.toContain('próximo em');
    // Ninguém a caminho: nada disso aparece.
    expect(page).not.toContain('a caminho.');
  });

  it('cabeçalho com nome, Salão, calendário e população', () => {
    expect(page).toContain('<h1>Pedra Alta</h1>');
    expect(page).toContain('Salão Nv1 · Primavera, dia 1 do Ano 1');
    expect(page).toContain('Aldeões 5');
    expect(page).toContain('Habitação 5/10');
    expect(page).toContain('Livres 3');
  });

  it('tabela de recursos com o limite ("—" para o ouro), taxa com sinal e a explicação do número', () => {
    expect(page).toContain('aria-live="polite"');
    // O limite é um número com explicação: onde o recurso fica e de onde vem a capacidade.
    expect(page).toContain(
      '<th scope="row">Comida</th><td class="num">180</td><td class="num">' +
        '<span class="explained" tabindex="0" data-tip="Despensa: 500 iniciais">500',
    );
    expect(page).toMatch(
      /<th scope="row">Ouro<\/th><td class="num">270<\/td><td class="num">—<\/td>/,
    );
    // Os dois lavradores acabaram de chegar: rendem metade enquanto se adaptam (V2C-T3).
    expect(page).toContain('+7');
    expect(page).toContain(
      'data-tip="Fazenda: 2 trabalhadores (2 em adaptação por 2 h, valendo metade: contam como 1) × 10 × 1 (Nv1) × 1,2 (primavera) = 12/h; consumo 5 × 1 = 5/h"',
    );
    // Para leitores de tela, a explicação acompanha o número em vez de substituí-lo.
    expect(page).toContain('+7<span class="sr-only"> (Fazenda: 2 trabalhadores');
  });

  it('trabalhadores com − e +, rotulados para leitores de tela', () => {
    expect(page).toContain('Trabalhadores (2/5)');
    expect(page).toContain('aria-label="Pôr mais um trabalhador em Fazenda"');
    expect(page).toContain('aria-label="Tirar um trabalhador de Serraria"');
    // Quem chega à linha ouve também quantos se adaptam e a experiência do ofício (V2C-T3).
    expect(page).toContain(
      'aria-label="Fazenda nível 1: 2 trabalhadores, 12 por hora; 2 em adaptação; experiência 0 de 100, subindo"',
    );
  });

  it('construções com custos em chips e o que falta em texto, não só em cor', () => {
    expect(page).toContain('Os pedreiros estão livres.');
    expect(page).toContain('Salão do Senhor Nv1 → Nv2');
    expect(page).toContain('150 madeira (faltam 30)');
    expect(page).toContain('Faltam 30 madeira e 35 pedra.');
    expect(page).toContain('80 madeira');
  });

  it('obra ativa mostra contagem regressiva, progresso e Cancelar', () => {
    const building = withQueues(view, [
      activeConstruction({
        building: 'farm',
        label: 'Fazenda',
        secondsRemaining: 180,
        totalSeconds: 300,
        progressPercent: 40,
        refund: [
          { resource: 'wood', label: 'Madeira', amount: 64, lost: 0 },
          { resource: 'gold', label: 'Ouro', amount: 32, lost: 0 },
        ],
      }),
    ]);
    const active = fief({ view: building });
    expect(active).toContain('Fazenda → Nv2');
    expect(active).toContain('03:00');
    expect(active).toContain('aria-label="Obra de Fazenda: 40% concluída"');
    expect(active).toContain('aria-label="Cancelar a obra: Fazenda"');
    expect(active).not.toContain('Os pedreiros estão livres.');
    // O que volta ao cancelar vem do servidor; o app não conhece a regra dos 80%.
    expect(active).toContain('Cancelar devolve 64 madeira e 32 ouro.');
  });

  it('objetivos com o porquê e a recompensa; Crônica com as últimas linhas', () => {
    const line: GameEvent = {
      seq: 1,
      type: 'objectiveCompleted',
      at: '2026-10-01T12:00:00.000Z',
      atMs: 0,
      text: 'Cumpriu-se um objetivo.',
      data: {},
    };
    const withChronicle = fief({ chronicle: [line] });
    expect(withChronicle).toContain('Inicie a melhoria das Habitações');
    expect(withChronicle).toContain('Recompensa: +30 madeira.');
    expect(withChronicle).toContain('Cumpriu-se um objetivo.');
    expect(page).toContain('Ainda não há nada a contar.');
  });

  it('a fome aparece como aviso, com papel para leitores de tela', () => {
    const starving = fief({
      view: {
        ...view,
        famine: {
          sinceMs: 0,
          secondsElapsed: 10,
          endsInSeconds: null,
          text: 'Fome: a produção cai para 75%.',
        },
      },
    });
    expect(starving).toContain('Fome em andamento.');
    expect(starving).toContain('role="status"');
    expect(starving).toContain('Fome: a produção cai para 75%.');
  });

  it('sem ligação: último estado em modo leitura, com todas as ordens desabilitadas', () => {
    const offline = fief({ online: false, retryInSeconds: 5 });
    expect(offline).toContain('Sem ligação com o reino.');
    expect(offline).toContain(
      'O mundo continua andando. Seus comandos voltam quando a ligação voltar.',
    );
    expect(offline).toContain('Nova tentativa em 5 s.');
    expect(offline).toContain('<h1>Pedra Alta</h1>');
    // Só o que navega segue ativo: "Tentar agora" e a abertura da Crônica. O objetivo parado por
    // madeira que ninguém corta pede uma ordem, e espera a ligação.
    const labels = [...offline.matchAll(/<button(?![^>]*disabled)[^>]*>([^<]*)/g)].map(
      (match) => match[1],
    );
    expect(labels.sort()).toEqual(['Abrir a Crônica', 'Tentar agora']);
  });

  it('os botões dão ordens novas, com o tipo e o conteúdo certos', () => {
    // As ordens saem de `actions.order`; aqui só se confere que o painel não tem outro caminho.
    expect(page).not.toMatch(/<a /);
    expect(page).not.toContain('<form');
  });
});

describe('aba Feudo: estações, lenha e frio', () => {
  /** O texto de uma página sem as marcas, para conferir frases que atravessam elementos. */
  const text = (page: string) =>
    page
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  /** O bloco de aviso (`.banner`) que contém o trecho. */
  const banner = (page: string, fragment: string) =>
    (page.match(/<div class="banner[^"]*" role="[a-z]+">.*?<\/div><\/div>/g) ?? []).find((block) =>
      block.includes(fragment),
    );
  /** A linha de um recurso na tabela. */
  const row = (page: string, label: string) =>
    new RegExp(`<tr><th scope="row">${label}</th>.*?</tr>`).exec(page)?.[0] ?? '';

  const autumn = fief({ view: autumnView });
  const cold = fief({ view: coldView });
  const lit = fief({ view: winterWith({ stock: 90, missing: 59, depletesInSeconds: 36_000 }) });
  const stocked = fief({
    view: winterWith({ stock: 900, missing: 0, depletesInSeconds: 360_000 }),
  });

  it('o cabeçalho diz, por extenso, o que a estação muda', () => {
    expect(fief()).toContain(
      '<p class="season muted">Primavera: comida × 1,2; recrutamento com prazo × 0,8.</p>',
    );
    expect(autumn).toContain('Salão Nv3 · Outono, dia 23 do Ano 1');
    expect(autumn).toContain('<p class="season muted">Outono: comida × 1,3; ouro × 1,1.</p>');
    expect(cold).toContain(
      'Inverno: comida × 0,4; madeira e pedra × 0,8; obras iniciadas com prazo × 1,5; a lareira queima 0,5 de madeira por habitante por hora.',
    );
    // A frase é a do servidor: o app não escreve fator nenhum.
    const other = fief({
      view: {
        ...view,
        calendar: { ...view.calendar, seasonEffects: 'Frase que só o servidor sabe.' },
      },
    });
    expect(other).toContain('<p class="season muted">Frase que só o servidor sabe.</p>');
    expect(other).not.toContain('comida × 1,2; recrutamento');
  });

  it('a explicação de cada taxa aparece inteira, com o fator da estação', () => {
    for (const why of [
      'Fazenda: 10 trabalhadores × 10 × 1,2 (Nv2) × 1,3 (outono) = 156/h; consumo 18 × 1 = 18/h',
      'Mina de Ouro: 3 trabalhadores × 4 × 1 (Nv1) × 1,1 (outono) = 13,2/h',
      // No painel de trabalhadores, a produção bruta de cada edifício.
      '10 trabalhadores × 10 × 1,2 (Nv2) × 1,3 (outono) = 156/h',
    ]) {
      expect(autumn).toContain(`data-tip="${why}"`);
      // E vai junto do número para leitores de tela, sem cortes.
      expect(autumn).toContain(`<span class="sr-only"> (${why})</span>`);
    }
    expect(autumn).toContain('+138');
    expect(autumn).toContain('+13,2');
    expect(autumn).toContain('156/h');
  });

  it('no frio, a explicação traz o inverno, o frio e a lenha, termo a termo', () => {
    // A moral entra como mais um fator, com o número dela (GDD §5.7).
    const wood =
      'Serraria: 0 trabalhadores × 8 × 1 (Nv1) × 0,8 (inverno) × 1,05 (moral 60) × 0,8 (frio) = 0/h; −9/h (lenha de 18 habitantes)';
    expect(cold).toContain(`data-tip="${wood}"`);
    expect(cold).toContain(
      'data-tip="10 trabalhadores × 10 × 1,2 (Nv2) × 1,06 (mestria 20) × 0,4 (inverno) × 1,05 (moral 60) × 0,8 (frio) = 42,74/h"',
    );
    expect(row(cold, 'Madeira')).toContain('−9<span class="sr-only">');
    expect(row(cold, 'Madeira')).toContain('class="num negative"');
  });

  it('no outono, a conta da lenha do inverno fica à vista, com o que falta guardar', () => {
    const note = banner(autumn, 'vai queimar') ?? '';
    expect(text(note)).toBe(
      'Inverno em 4 h. O Inverno vai queimar 216 de madeira com 18 habitantes. A Serraria repõe 0 e há 60 em estoque: faltam 156 de madeira.',
    );
    // Faltando lenha, o aviso ganha o destaque; é nota, não região viva: os números mudam a
    // cada leitura e um leitor de tela não deve repeti-los sozinho.
    expect(note).toContain('class="banner banner-warning" role="note"');
    expect(note).toContain('codicon-flame');
    // No outono ainda não há lareira nem frio.
    expect(autumn).not.toContain('class="hearth"');
    expect(autumn).not.toContain('Frio em andamento.');
  });

  it('com lenha guardada para o inverno inteiro, a conta sossega', () => {
    const { nextSeason } = autumnView.calendar;
    if (nextSeason.firewood === null) {
      throw new Error('O golden do outono deixou de trazer a conta da lenha.');
    }
    const ready = fief({
      view: {
        ...autumnView,
        calendar: {
          ...autumnView.calendar,
          nextSeason: {
            ...nextSeason,
            firewood: {
              ...nextSeason.firewood,
              stock: 300,
              missing: 0,
              text: 'O Inverno vai queimar 216 de madeira com 18 habitantes. O estoque e a Serraria dão conta.',
            },
          },
        },
      },
    });
    const note = banner(ready, 'vai queimar') ?? '';
    expect(text(note)).toContain('O estoque e a Serraria dão conta.');
    expect(note).toContain('class="banner" role="note"');
  });

  it('fora do outono e do inverno não há conta de lenha', () => {
    const spring = fief();
    expect(spring).not.toContain('role="note"');
    expect(spring).not.toContain('Lareira');
    expect(spring).not.toContain('codicon-flame');
  });

  it('com o inverno a menos de um dia e o outono no meio (ritmo Rápido), a conta aparece se a madeira não basta', () => {
    const ahead = autumnView.calendar.nextFirewoodSeason;
    if (ahead === null) {
      throw new Error('O golden do outono deixou de trazer a estação da lenha.');
    }
    // Fim do verão: a próxima estação é o outono, que não queima nada.
    const summer = (secondsUntil: number, missing: number) =>
      fief({
        view: {
          ...autumnView,
          calendar: {
            ...autumnView.calendar,
            nextSeason: {
              ...autumnView.calendar.nextSeason,
              id: 'autumn',
              label: 'Outono',
              firewood: null,
            },
            nextFirewoodSeason: {
              ...ahead,
              secondsUntil,
              firewood: { ...ahead.firewood, missing },
            },
          },
        },
      });
    const note = banner(summer(18 * 3600 + 2400, 156), 'vai queimar') ?? '';
    expect(text(note)).toBe(
      'Inverno em 18 h. O Inverno vai queimar 216 de madeira com 18 habitantes. A Serraria repõe 0 e há 60 em estoque: faltam 156 de madeira.',
    );
    expect(note).toContain('class="banner banner-warning" role="note"');
    // A mais de um dia, ou com a conta fechada, o feudo não fala de lenha antes do outono.
    expect(summer(24 * 3600, 156)).not.toContain('vai queimar');
    expect(summer(18 * 3600, 0)).not.toContain('vai queimar');
  });

  it('no inverno, o cabeçalho mostra a lenha por hora e em quanto tempo a madeira acaba', () => {
    expect(text(lit)).toContain('Lareira: 9 de madeira por hora · madeira acaba em 10 h');
    expect(lit).toContain('<p class="hearth">');
    // A tabela diz o mesmo prazo na linha da madeira: os dois saem do mesmo número, e nenhum
    // desce sozinho com o relógio local (um diria "9 h" enquanto o outro ainda diz "10 h").
    expect(row(lit, 'Madeira')).toContain('<span class="warning">acaba em 10 h</span>');
    expect(
      text(
        fief({
          view: winterWith({ stock: 90, missing: 59, depletesInSeconds: 36_000 }),
          elapsed: 20,
        }),
      ),
    ).toContain('· madeira acaba em 10 h');
    // A conta inteira fica à vista, sem o tom de frio.
    const note = banner(lit, 'Lareira acesa.') ?? '';
    expect(text(note)).toBe(
      'Lareira acesa. Até a Primavera a lareira ainda queima 149 de madeira. A Serraria repõe 0 e há 90 em estoque: faltam 59 de madeira.',
    );
    expect(note).toContain('class="banner banner-warning" role="note"');
    expect(lit).not.toContain('Frio em andamento.');
  });

  it('em outro ritmo, a lareira e os prazos são os que a visão traz: o app não converte nada', () => {
    // A visão já vem em tempo real: no ritmo Rápido a lareira queima três vezes mais por hora
    // de relógio e os prazos são um terço. A tela escreve os números como vieram.
    const base = winterWith({ stock: 90, missing: 59, depletesInSeconds: 12_000 });
    const fast = fief({
      view: {
        ...base,
        winter: base.winter === null ? null : { ...base.winter, firewoodPerHour: 27 },
        resources: base.resources.map((entry) =>
          entry.id === 'wood' ? { ...entry, perHour: -27 } : entry,
        ),
      },
    });
    expect(text(fast)).toContain('Lareira: 27 de madeira por hora · madeira acaba em 3 h');
    expect(row(fast, 'Madeira')).toContain('−27<span class="sr-only">');
    expect(row(fast, 'Madeira')).toContain('<span class="warning">acaba em 3 h</span>');
  });

  it('com lenha para o resto do inverno, ninguém anuncia que a madeira acaba', () => {
    expect(text(stocked)).toContain('Lareira: 9 de madeira por hora');
    expect(stocked).not.toContain('madeira acaba em');
    expect(row(stocked, 'Madeira')).not.toContain('acaba em');
    // A madeira cai, mas não acaba: a lareira apaga antes.
    expect(row(stocked, 'Madeira')).toContain('<span class="muted">caindo</span>');
    const note = banner(stocked, 'Lareira acesa.') ?? '';
    expect(text(note)).toContain('O estoque e a Serraria dão conta.');
    expect(note).toContain('class="banner" role="note"');
  });

  it('o frio é um aviso próprio, com ícone, o que custa, a conta e a saída', () => {
    const warning = banner(cold, 'Frio em andamento.') ?? '';
    expect(warning).toContain('class="banner banner-warning" role="status"');
    expect(warning).toContain('codicon-flame');
    expect(text(warning)).toBe(
      'Frio em andamento. Frio: sem lenha, a produção de todo o feudo cai para 80%. A lareira pede 9/h e a Serraria entrega 0/h: o frio passa quando sobrar madeira, ou na Primavera. Faltam 149 de madeira para atravessar o resto do Inverno. Ponha aldeões na Serraria.',
    );
    // O texto é o do servidor.
    const other = fief({
      view: {
        ...coldView,
        winter:
          coldView.winter === null
            ? null
            : {
                ...coldView.winter,
                cold: { secondsElapsed: 60, endsInSeconds: null, text: 'Frase do servidor.' },
              },
      },
    });
    expect(text(banner(other, 'Frio em andamento.') ?? '')).toBe(
      'Frio em andamento. Frase do servidor. Ponha aldeões na Serraria.',
    );
    // No frio, quem traz a conta da lenha é o aviso: a nota da lareira acesa sai.
    expect(cold).not.toContain('Lareira acesa.');
    expect(cold).not.toContain('Fome em andamento.');
  });

  it('no frio, o cabeçalho diz há quanto tempo, e a madeira aparece em falta', () => {
    expect(text(cold)).toContain('· sem lenha, frio há 50 min');
    expect(cold).not.toContain('madeira acaba em');
    expect(row(cold, 'Madeira')).toContain('<span class="warning">em falta</span>');
  });

  it('a fome e o frio juntos são dois avisos, cada um com o seu ícone e o seu texto', () => {
    const both = fief({
      view: {
        ...coldView,
        famine: {
          sinceMs: 0,
          secondsElapsed: 10,
          endsInSeconds: null,
          text: 'Fome: a produção cai para 75%.',
        },
      },
    });
    const famine = banner(both, 'Fome em andamento.') ?? '';
    const chill = banner(both, 'Frio em andamento.') ?? '';
    expect(famine).not.toBe(chill);
    expect(famine).toContain('codicon-warning');
    expect(famine).not.toContain('codicon-flame');
    expect(chill).toContain('codicon-flame');
    expect(chill).not.toContain('codicon-warning');
    expect(text(famine)).toContain('Ponha aldeões na Fazenda.');
    expect(text(chill)).toContain('Ponha aldeões na Serraria.');
  });

  it('quando o servidor prevê o fim da fome e do frio, os avisos não mandam pôr mais gente', () => {
    // Quem chegou ao ofício ainda se adapta: a frase do servidor já diz o prazo e o porquê.
    const { winter } = coldView;
    if (winter === null || winter.cold === null) {
      throw new Error('O golden do frio deixou de ter frio.');
    }
    const recovering = fief({
      view: {
        ...coldView,
        famine: {
          sinceMs: 0,
          secondsElapsed: 10,
          endsInSeconds: 7200,
          text: 'Fome: a produção cai para 75%. Os lavradores ainda se adaptam: em 2 h rendem inteiro, a comida volta a sobrar e a fome acaba. Não é preciso mexer neles.',
        },
        winter: {
          ...winter,
          cold: {
            ...winter.cold,
            endsInSeconds: 7200,
            text: 'Frio: a Serraria entrega 1,44/h. Os lenhadores ainda se adaptam: em 2 h rendem inteiro e o frio passa. Não é preciso mexer neles.',
          },
        },
      },
    });
    expect(text(banner(recovering, 'Fome em andamento.') ?? '')).toBe(
      'Fome em andamento. Fome: a produção cai para 75%. Os lavradores ainda se adaptam: em 2 h rendem inteiro, a comida volta a sobrar e a fome acaba. Não é preciso mexer neles.',
    );
    expect(text(banner(recovering, 'Frio em andamento.') ?? '')).toBe(
      'Frio em andamento. Frio: a Serraria entrega 1,44/h. Os lenhadores ainda se adaptam: em 2 h rendem inteiro e o frio passa. Não é preciso mexer neles.',
    );
    expect(recovering).not.toContain('Ponha aldeões');
  });

  it('as obras dizem, uma vez só, por que o prazo é maior no inverno', () => {
    const note = 'No Inverno, o prazo de uma obra iniciada agora é × 1,5.';
    expect(cold.split(note)).toHaveLength(2);
    expect(cold).toContain(`<p class="muted hint construction-note">${note}</p>`);
    // O prazo já é o de quem começa agora: 675 s, e não os 450 s do outono.
    expect(cold).toContain('Fazenda Nv2 → Nv3<span class="muted"> · 12 min</span>');
    expect(autumn).toContain('Fazenda Nv2 → Nv3<span class="muted"> · 7 min 30 s</span>');
    expect(autumn).not.toContain('o prazo de uma obra');
  });

  it('o recrutamento diz por que o prazo é menor na primavera', () => {
    const spring = fief();
    expect(text(spring)).toContain(
      'Cada aldeão custa 50 comida e 10 ouro e leva 16 min. Na Primavera, o prazo de um recrutamento ordenado agora é × 0,8.',
    );
    expect(text(autumn)).toContain('Cada aldeão custa 50 comida e 10 ouro e leva 20 min.');
    expect(autumn).not.toContain('o prazo de um recrutamento');
  });

  it('a aba Hoje também avisa do frio', () => {
    const page = html(
      <TodayTab
        view={coldView}
        elapsed={0}
        online={true}
        retryInSeconds={null}
        report={null}
        actions={actions}
      />,
    );
    expect(page).toContain('Frio em andamento.');
    expect(page).toContain('Faltam 149 de madeira');
    expect(page).toContain('Inverno: comida × 0,4');
  });
});

describe('aba Feudo: armazenamento (GDD §5.5)', () => {
  const text = (page: string) =>
    page
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const row = (page: string, label: string) =>
    new RegExp(`<tr><th scope="row">${label}</th>.*?</tr>`).exec(page)?.[0] ?? '';
  /** Os avisos de depósito, logo abaixo da tabela: um por edifício. */
  const notes = (page: string) =>
    /<ul class="storage-notes">(.*?)<\/ul>/.exec(page)?.[1]?.match(/<li .*?<\/li>/g) ?? [];
  const buttons = (markup: string) => markup.match(/<button[^>]*>[^<]*<\/button>/g) ?? [];

  /** A comida a quatro horas de encher a Despensa, antes de o Salão liberar o Celeiro. */
  const soon = withResource(view, 'food', { stock: 412, perHour: 22, fullInSeconds: 14_400 });
  /** O Pátio cheio de madeira e de pedra, com o Armazém pronto para ser erguido. */
  const affordable = withUpgrade(unlockedView, 'warehouse', {
    affordable: true,
    blockedCode: null,
    blockedReason: null,
    cost: [
      { resource: 'wood', label: 'Madeira', amount: 160, missing: 0 },
      { resource: 'stone', label: 'Pedra', amount: 80, missing: 0 },
    ],
  });
  const woodFull = withResource(affordable, 'wood', {
    stock: 500,
    perHour: 72,
    full: true,
    fullInSeconds: null,
    fullNote: 'Pátio cheio: 72/h de madeira indo ao chão. Construa o Armazém ou gaste madeira.',
    wastingPerHour: 72,
    wastedToday: 24,
  });
  const bothFull = withResource(woodFull, 'stone', {
    stock: 500,
    perHour: 15,
    full: true,
    fullInSeconds: null,
    fullNote: 'Pátio cheio: 15/h de pedra indo ao chão. Construa o Armazém ou gaste pedra.',
    wastingPerHour: 15,
    wastedToday: 0,
  });

  it('longe de encher, a tendência diz "cheio em" sem alarme e sem aviso', () => {
    const page = fief();
    // 58.599 s no golden: pouco mais de 16 horas, já contando o fim da adaptação e a moral que
    // sobe na virada do dia.
    expect(row(page, 'Comida')).toContain('<span class="muted">cheio em 16 h</span>');
    expect(row(page, 'Comida')).not.toContain('codicon-warning');
    expect(page).not.toContain('storage-notes');
  });

  it('a menos de 8 h de encher, o destaque é ícone e texto, e a saída fica ao lado', () => {
    const page = fief({ view: soon });
    expect(row(page, 'Comida')).toContain(
      '<span class="warning"><span class="codicon codicon-warning" aria-hidden="true"></span> cheio em 4 h</span>',
    );
    const [note, ...others] = notes(page);
    expect(others).toEqual([]);
    expect(text(note ?? '')).toContain('Despensa: comida no limite de 500 em 4 h.');
    // Custo e benefício lado a lado: o que a obra pede, quanto leva e o que ela muda.
    expect(text(note ?? '')).toContain(
      '160 madeira, 80 pedra · 10 min · Capacidade de comida: 500 → 1.000.',
    );
    // O Celeiro ainda espera o Salão: o botão está lá, desabilitado, com o motivo do servidor.
    expect(text(note ?? '')).toContain('Melhore antes o Salão do Senhor para o nível 2.');
    expect(buttons(note ?? '')).toEqual([
      '<button type="button" disabled>Construir Celeiro</button>',
    ]);
    // Exatamente 8 horas não é "antes de uma ausência acabar": sem destaque.
    const calm = fief({ view: withResource(view, 'food', { fullInSeconds: 8 * 3600 }) });
    expect(row(calm, 'Comida')).toContain('<span class="muted">cheio em 8 h</span>');
    expect(calm).not.toContain('storage-notes');
  });

  it('cheio: diz que a produção está se perdendo, quanto, o que fazer, e põe o botão ao lado', () => {
    const page = fief({ view: woodFull });
    expect(text(row(page, 'Madeira'))).toContain('cheio: a produção está se perdendo');
    expect(row(page, 'Madeira')).toContain('codicon-warning');
    // A taxa continua sendo o saldo da produção; o que se perde vem na frase do servidor.
    expect(row(page, 'Madeira')).toContain('+72');
    const [note] = notes(page);
    expect(text(note ?? '')).toContain(
      'Pátio cheio: 72/h de madeira indo ao chão. Construa o Armazém ou gaste madeira. Hoje já se perderam 24.',
    );
    expect(text(note ?? '')).toContain(
      '160 madeira, 80 pedra · 10 min · Capacidade de madeira, de pedra e de ferro: 500 → 1.000 cada.',
    );
    expect(buttons(note ?? '')).toEqual(['<button type="button">Construir Armazém</button>']);
  });

  it('a madeira e a pedra dividem o Armazém: um aviso, as duas frases, um botão', () => {
    const page = fief({ view: bothFull });
    const found = notes(page);
    expect(found).toHaveLength(1);
    expect(text(found[0] ?? '')).toContain('72/h de madeira indo ao chão');
    expect(text(found[0] ?? '')).toContain('15/h de pedra indo ao chão');
    expect(buttons(found[0] ?? '')).toHaveLength(1);
    // Sem perda anotada no dia, a frase do servidor vai sozinha.
    expect(text(found[0] ?? '')).not.toContain('Hoje já se perderam 0');
  });

  it('o botão do aviso pede a obra pelo comando de construir, com o edifício do recurso', () => {
    const ran: Array<[string, unknown]> = [];
    const recording: Actions = { ...actions, run: (id, arg) => ran.push([id, arg]) };
    type VNodeLike = { type?: unknown; props?: Record<string, unknown> };
    // Percorre a árvore de componentes (sem ganchos) e clica em todos os botões habilitados.
    const click = (node: unknown): void => {
      if (Array.isArray(node)) {
        node.forEach(click);
        return;
      }
      if (typeof node !== 'object' || node === null) {
        return;
      }
      const { type, props } = node as VNodeLike;
      if (isFunctional(type)) {
        click(type(props));
        return;
      }
      if (type === 'button' && typeof props?.onClick === 'function' && props.disabled !== true) {
        (props.onClick as () => void)();
      }
      click(props?.children);
    };
    click(<ResourcesTable view={bothFull} disabled={false} actions={recording} />);
    expect(ran).toEqual([['lords.build', 'warehouse']]);
    // Sem ligação, nem esse botão manda nada.
    ran.length = 0;
    click(<ResourcesTable view={bothFull} disabled={true} actions={recording} />);
    expect(ran).toEqual([]);
    expect(buttons(notes(fief({ view: bothFull, online: false }))[0] ?? '')).toEqual([
      '<button type="button" disabled>Construir Armazém</button>',
    ]);
  });

  it('com o depósito já erguido, o botão é "Ampliar"; sem recursos, diz o que falta', () => {
    const built = withResource(
      withUpgrade(unlockedView, 'granary', { fromLevel: 1, targetLevel: 2 }),
      'food',
      {
        stock: 1000,
        cap: 1000,
        capBreakdown: 'Celeiro Nv1: 1.000',
        storageLabel: 'Celeiro',
        perHour: 31,
        full: true,
        fullInSeconds: null,
        fullNote:
          'Celeiro cheio: 31/h de comida indo ao chão. Amplie o Celeiro, recrute aldeões ou ponha parte dos lavradores em outro ofício.',
        wastingPerHour: 31,
      },
    );
    const page = fief({ view: built });
    // O nome do lugar não se repete na explicação do limite.
    expect(row(page, 'Comida')).toContain('data-tip="Celeiro Nv1: 1.000"');
    const [note] = notes(page);
    expect(buttons(note ?? '')).toEqual([
      '<button type="button" disabled>Ampliar Celeiro</button>',
    ]);
    expect(text(note ?? '')).toContain('Faltam 139 madeira e 72 pedra.');
  });

  it('com a obra do depósito em andamento, o aviso fica e o botão some', () => {
    const building: ViewState = {
      ...withResource(woodFull, 'wood', {
        fullNote:
          'Pátio cheio: 72/h de madeira indo ao chão. A obra do Armazém já vai abrir espaço.',
      }),
      constructions: {
        ...woodFull.constructions,
        available: woodFull.constructions.available.filter(
          (upgrade) => upgrade.building !== 'warehouse',
        ),
      },
    };
    const [note] = notes(fief({ view: building }));
    expect(text(note ?? '')).toContain('A obra do Armazém já vai abrir espaço.');
    expect(buttons(note ?? '')).toEqual([]);
  });

  it('antes do Salão Nv2, a frase do servidor já diz o que trava: o motivo não se repete', () => {
    const locked = withResource(view, 'wood', {
      stock: 500,
      perHour: 24,
      full: true,
      fullNote:
        'Pátio cheio: 24/h de madeira indo ao chão. Melhore antes o Salão do Senhor para o nível 2. Até lá, gaste madeira.',
      wastingPerHour: 24,
    });
    const [note] = notes(fief({ view: locked }));
    expect(text(note ?? '').split('Melhore antes o Salão do Senhor para o nível 2.')).toHaveLength(
      2,
    );
    expect(buttons(note ?? '')).toEqual([
      '<button type="button" disabled>Construir Armazém</button>',
    ]);
  });

  it('estoque herdado acima do limite: "cheio", com a explicação de por que nada entra', () => {
    const inherited = withResource(view, 'wood', {
      stock: 640,
      perHour: 0,
      full: true,
      fullNote:
        'Pátio cheio: há mais madeira do que cabe, e nada entra até o estoque baixar de 500.',
    });
    const page = fief({ view: inherited });
    expect(row(page, 'Madeira')).toContain(
      'data-tip="Pátio cheio: há mais madeira do que cabe, e nada entra até o estoque baixar de 500."',
    );
    expect(text(row(page, 'Madeira'))).not.toContain('a produção está se perdendo');
    expect(text(notes(page)[0] ?? '')).toContain('nada entra até o estoque baixar de 500');
    // No limite exato e sem nada a entrar não há frase: só "cheio".
    const still = fief({ view: withResource(view, 'wood', { stock: 500, full: true }) });
    expect(row(still, 'Madeira')).toContain('<span class="muted">cheio</span>');
    expect(still).not.toContain('storage-notes');
  });

  it('subindo sem previsão de encher, "crescendo" explica por quê', () => {
    const autumn = fief({ view: autumnView });
    expect(row(autumn, 'Comida')).toContain(
      'data-tip="Não enche antes da virada para o Inverno.">crescendo',
    );
    expect(row(autumn, 'Comida')).toContain('data-tip="Celeiro Nv3: 2.200">2.200');
    expect(autumn).not.toContain('storage-notes');
    // O ouro não tem limite: cresce, e não há o que explicar.
    expect(row(autumn, 'Ouro')).toContain('<span class="muted">crescendo</span>');
  });

  it('a comida que cresce agora e acaba depois da virada: o prazo, com a conta do servidor', () => {
    const ahead = withFoodAhead(autumnView, FOOD_RUNS_OUT_AHEAD, 3600);
    const food = row(fief({ view: ahead }), 'Comida');
    // O prazo passa na frente de "crescendo", e a explicação é a frase da previsão.
    expect(food).toContain('<span class="warning">');
    expect(food).toContain(`data-tip="${FOOD_RUNS_OUT_AHEAD.text}">acaba em 8 h`);
    expect(food).not.toContain('crescendo');
    // Sem prazo na previsão (a comida atravessa a estação), a linha continua como era.
    const lasting = withFoodAhead(
      autumnView,
      { ...FOOD_RUNS_OUT_AHEAD, depletesInSeconds: null },
      3600,
    );
    expect(row(fief({ view: lasting }), 'Comida')).toContain(
      'data-tip="Não enche antes da virada para o Inverno.">crescendo',
    );
  });

  it('o que acaba passa na frente do que enche', () => {
    const page = fief({
      view: withResource(initialView, 'food', { full: true, fullNote: null }),
    });
    expect(text(row(page, 'Comida'))).toContain('acaba em 36 h');
    expect(text(row(page, 'Comida'))).not.toContain('cheio');
  });

  it('o Celeiro e o Armazém aparecem em "Construir", com o que mudam e o motivo do bloqueio', () => {
    const construct = (page: string) => page.split('<h3>Construir</h3>')[1] ?? '';
    const locked = fief();
    expect(locked).toContain('<h3>Melhorar</h3>');
    const lockedList = text(construct(locked));
    expect(lockedList).toContain('Celeiro · 10 min');
    expect(lockedList).toContain('Capacidade de comida: 500 → 1.000.');
    expect(lockedList).toContain('Capacidade de madeira, de pedra e de ferro: 500 → 1.000 cada.');
    expect(lockedList).toContain('Melhore antes o Salão do Senhor para o nível 2.');
    // Nada de "Nv0": o que não existe se constrói.
    expect(locked).not.toContain('Nv0');
    expect(construct(locked)).toContain(
      'disabled aria-label="Construir Celeiro">Construir</button>',
    );
    expect(construct(locked)).toContain('aria-label="Planejar Armazém"');
    // Os edifícios que já existem continuam em "Melhorar", e os novos não entram lá.
    const improve = locked.split('<h3>Melhorar</h3>')[1]?.split('<h3>Construir</h3>')[0] ?? '';
    expect(improve).toContain('aria-label="Melhorar Fazenda"');
    expect(improve).not.toContain('Celeiro');

    // Liberado e pago: o botão se oferece.
    const open = construct(fief({ view: affordable }));
    expect(open).toMatch(
      /<button type="button" aria-label="Construir Armazém">Construir<\/button>/,
    );
    // Liberado e sem recursos: o que falta, em texto.
    expect(text(construct(fief({ view: unlockedView })))).toContain(
      'Faltam 139 madeira e 72 pedra.',
    );
  });

  it('um custo que não cabe no depósito mostra o motivo que veio do servidor', () => {
    const reason =
      'A obra pede 875 de madeira e o Pátio só guarda 500: construa o Armazém primeiro.';
    const page = fief({
      view: withUpgrade(view, 'townHall', {
        blockedCode: 'EXCEEDS_STORAGE',
        blockedReason: reason,
      }),
    });
    expect(page).toContain(`<span class="blocked">${reason}</span>`);
    expect(page).toContain('disabled aria-label="Melhorar Salão do Senhor"');
  });

  it('uma obra planejada do que ainda não existe também não fala em "Nv0"', () => {
    const page = fief({ view: withPlanned(unlockedView, [{ building: 'granary' }]) });
    expect(page).toContain('<span class="upgrade-name">Construir: Celeiro<span class="muted">');
    expect(page).not.toContain('Nv0');
  });

  it('cancelar perto do limite: diz o que volta e o que se perderia', () => {
    const active = (refund: NonNullable<ViewState['constructions']['active']>['refund']) =>
      fief({
        view: withQueues(view, [
          activeConstruction({
            secondsRemaining: 180,
            totalSeconds: 300,
            progressPercent: 40,
            refund,
          }),
        ]),
      });
    const tight = active([
      { resource: 'wood', label: 'Madeira', amount: 30, lost: 34 },
      { resource: 'stone', label: 'Pedra', amount: 16, lost: 0 },
    ]);
    expect(tight).toContain(
      'Cancelar devolve 30 madeira e 16 pedra. Não cabem no depósito e se perderiam: 34 madeira.',
    );
    expect(tight).toContain(
      'title="Devolve 30 madeira e 16 pedra. Não cabem no depósito e se perderiam: 34 madeira."',
    );
    // Depósito cheio: nada entra, e a tela diz isso em vez de "devolve 0".
    const none = active([{ resource: 'wood', label: 'Madeira', amount: 0, lost: 64 }]);
    expect(none).toContain(
      'Nada volta ao estoque. Não cabem no depósito e se perderiam: 64 madeira.',
    );
  });

  it('o objetivo do Salão diz o ouro que rende e o que ele libera', () => {
    expect(fief({ view: unlockedView })).toContain(
      'Recompensa: +50 ouro e desbloqueia o Celeiro, o Armazém e a Torre de Vigia.',
    );
  });
});

describe('aba Feudo: filas de obras e planejadas (GDD §6.3)', () => {
  const text = (markup: string) =>
    markup
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  /** As linhas da lista de filas, uma por fila aberta e, se houver, a da fila ainda fechada. */
  const queues = (page: string) =>
    /<ul class="queues"[^>]*>(.*?)<\/ul>/.exec(page)?.[1]?.match(/<li .*?<\/li>/g) ?? [];
  /** As planejadas, na ordem em que a página as mostra. */
  const plans = (page: string) =>
    /<ol class="upgrades"[^>]*>(.*?)<\/ol>/.exec(page)?.[1]?.match(/<li .*?<\/li>/g) ?? [];
  const mark = (plan: string) => /<input[^>]*>/.exec(plan)?.[0] ?? '';

  type VNodeLike = { type?: unknown; props?: Record<string, unknown> };
  /**
   * Aciona, sem navegador, o controle com este nome: percorre a árvore de componentes (nenhum
   * deles usa ganchos) e chama o `onClick` de quem tem o `aria-label`, se não estiver desabilitado.
   */
  const press = (node: unknown, label: string): boolean => {
    if (Array.isArray(node)) {
      return node.some((child) => press(child, label));
    }
    if (typeof node !== 'object' || node === null) {
      return false;
    }
    const { type, props } = node as VNodeLike;
    if (isFunctional(type)) {
      return press(type(props), label);
    }
    if (props?.['aria-label'] === label && typeof props.onClick === 'function') {
      if (props.disabled !== true) {
        (props.onClick as (event: { preventDefault(): void }) => void)({ preventDefault() {} });
      }
      return true;
    }
    return press(props?.children, label);
  };
  const ordering = (shown: ViewState, disabled = false) => {
    const orders: Array<[string, unknown]> = [];
    const recording: Actions = {
      ...actions,
      order: (type, payload) => orders.push([type, payload]),
    };
    const panel = (
      <ConstructionsPanel
        constructions={shown.constructions}
        elapsed={0}
        disabled={disabled}
        actions={recording}
      />
    );
    return { orders, press: (label: string) => press(panel, label) };
  };

  it('uma fila só: os pedreiros livres e, logo abaixo, o que abre a segunda, sem botão morto', () => {
    const [free, locked, ...rest] = queues(fief({ view: initialView }));
    expect(rest).toEqual([]);
    expect(text(free ?? '')).toBe('Os pedreiros estão livres.');
    // A frase é a do servidor; o cadeado acompanha o texto, não o substitui.
    expect(text(locked ?? '')).toBe('A segunda fila abre com o Salão do Senhor Nv4.');
    expect(locked).toContain('codicon-lock');
    expect(locked).not.toContain('<button');
    // Com uma fila só, ninguém precisa de número de fila.
    expect(free).not.toContain('Fila 1');
  });

  it('uma fila só, ocupada: a obra e o motivo da segunda fila continuam lado a lado', () => {
    const [busy, locked] = queues(fief({ view: withQueues(view, [activeConstruction()]) }));
    expect(text(busy ?? '')).toContain('Serraria → Nv2');
    expect(text(busy ?? '')).not.toContain('Fila');
    expect(text(locked ?? '')).toBe('A segunda fila abre com o Salão do Senhor Nv4.');
  });

  const BUSY = 'Os pedreiros já estão ocupados: não há fila de obras livre.';
  it('duas filas abertas: uma linha por fila, cada uma com número, prazo, progresso e Cancelar', () => {
    const page = fief({ view: queuesView });
    const [first, second, ...rest] = queues(page);
    // As duas ocupadas: por que nenhuma outra obra começa, dito uma vez, e não em cada edifício.
    expect(rest.map((line) => text(line))).toEqual([BUSY]);
    expect(page.split(`>${BUSY}<`)).toHaveLength(1);
    expect(page).toContain(`title="${BUSY}"`);
    expect(text(first ?? '')).toContain('Fila 1Serraria → Nv203:00Cancelar');
    expect(text(second ?? '')).toContain('Fila 2Mina de Ouro → Nv206:00Cancelar');
    expect(first).toContain('aria-label="Cancelar a obra: Serraria"');
    expect(second).toContain('aria-label="Cancelar a obra: Mina de Ouro"');
    expect(first).toContain('aria-label="Obra de Serraria: 40% concluída"');
    expect(second).toContain('aria-label="Obra de Mina de Ouro: 25% concluída"');
    expect(second).toContain('Cancelar devolve 96 madeira e 64 pedra.');
    // Com as duas abertas, não há fila fechada a explicar.
    expect(page).not.toContain('A segunda fila abre');
  });

  it('duas filas, uma livre: a linha da fila livre diz de quem são os pedreiros parados', () => {
    const [first, second] = queues(
      fief({ view: withQueues(queuesView, [null, activeConstruction()]) }),
    );
    expect(text(first ?? '')).toBe('Fila 1Os pedreiros estão livres.');
    expect(text(second ?? '')).toContain('Fila 2Serraria → Nv2');
  });

  it('cada fila desconta o seu prazo com o relógio da página', () => {
    const [first, second] = queues(fief({ view: queuesView, elapsed: 90 }));
    expect(text(first ?? '')).toContain('01:30');
    expect(text(second ?? '')).toContain('04:30');
  });

  it('cancelar manda a obra da linha em que o botão está', () => {
    const { orders, press } = ordering(queuesView);
    expect(press('Cancelar a obra: Mina de Ouro')).toBe(true);
    expect(orders).toEqual([['cancelConstruction', { building: 'goldMine' }]]);
  });

  it('as planejadas vêm na ordem da lista, com a marca, o custo, o prazo e o que cada uma espera', () => {
    const page = fief({ view: queuesView });
    expect(page).toContain(
      'As marcadas começam sozinhas, na ordem da lista, assim que houver recursos e pedreiros livres.',
    );
    const rows = plans(page);
    expect(rows.map((row) => /class="upgrade-name">([^<]*)</.exec(row)?.[1])).toEqual([
      'Serraria Nv2 → Nv3',
      'Habitações Nv1 → Nv2',
      'Fazenda Nv1 → Nv2',
      'Salão do Senhor Nv4 → Nv5',
      'Pedreira Nv5 → Nv6',
    ]);
    // A frase é a do servidor, com maiúscula e ponto; o prazo entra só quando há um.
    expect(
      rows.map((row) => text(/class="plan-waiting">(.*?)<\/span><\/li>/.exec(row)?.[1] ?? '')),
    ).toEqual([
      'Espera a obra da Serraria terminar: em 3 min.',
      'Espera os pedreiros terminarem outra obra: em 3 min.',
      'Espera 15 de ouro: em 1 h 51 min.',
      'Não cabe no Pátio: construa o Armazém.',
      'Espera o Salão do Senhor chegar ao nível 5: melhore-o.',
    ]);
    // A marca é uma caixa de seleção com nome próprio; só a das Habitações está desligada.
    expect(rows.map((row) => /aria-label="([^"]*)"/.exec(mark(row))?.[1])).toEqual([
      'Iniciar quando houver recursos: Serraria',
      'Iniciar quando houver recursos: Habitações',
      'Iniciar quando houver recursos: Fazenda',
      'Iniciar quando houver recursos: Salão do Senhor',
      'Iniciar quando houver recursos: Pedreira',
    ]);
    expect(rows.map((row) => /\bchecked\b/.test(mark(row)))).toEqual([
      true,
      false,
      true,
      true,
      true,
    ]);
    expect(rows.every((row) => text(row).includes('Iniciar quando houver recursos'))).toBe(true);
    // O custo fica na linha, com o que falta por extenso, e o prazo da obra ao lado do nome.
    expect(text(rows[2] ?? '')).toContain('Fazenda Nv1 → Nv2 · 5 min');
    expect(text(rows[2] ?? '')).toContain('40 ouro (faltam 15)');
    // Nenhuma delas pode começar agora: não há "Iniciar agora" para oferecer.
    expect(page).not.toContain('Iniciar agora');
  });

  it('o prazo da espera desce com o relógio da página', () => {
    const [first, , third] = plans(fief({ view: queuesView, elapsed: 60 }));
    expect(text(first ?? '')).toContain('Espera a obra da Serraria terminar: em 2 min.');
    expect(text(third ?? '')).toContain('Espera 15 de ouro: em 1 h 50 min.');
  });

  it('uma manual que já pode começar diz isso e traz "Iniciar agora"', () => {
    const ready = withPlanned(view, [{ building: 'farm' }]);
    const [row, ...rest] = plans(fief({ view: ready }));
    expect(rest).toEqual([]);
    expect(text(row ?? '')).toContain('Pode começar agora.');
    expect(row).toContain('aria-label="Iniciar agora: Fazenda"');
    expect(/\bchecked\b/.test(mark(row ?? ''))).toBe(false);
    const { orders, press } = ordering(ready);
    expect(press('Iniciar agora: Fazenda')).toBe(true);
    expect(orders).toEqual([['startConstruction', { building: 'farm' }]]);
  });

  it('um clique na marca manda a ordem de ligar; outro, na marcada, a de desligar', () => {
    const { orders, press } = ordering(queuesView);
    expect(press('Iniciar quando houver recursos: Habitações')).toBe(true);
    expect(press('Iniciar quando houver recursos: Fazenda')).toBe(true);
    expect(press('Tirar da lista: Pedreira')).toBe(true);
    expect(orders).toEqual([
      ['setAutoStart', { building: 'housing', autoStart: true, targetLevel: 2 }],
      ['setAutoStart', { building: 'farm', autoStart: false, targetLevel: 2 }],
      ['unplanConstruction', { building: 'quarry' }],
    ]);
  });

  it('sem ligação, a marca e os botões da lista ficam travados e nada é enviado', () => {
    const offline = plans(fief({ view: queuesView, online: false }));
    expect(offline.every((row) => /\bdisabled\b/.test(mark(row)))).toBe(true);
    const { orders, press } = ordering(queuesView, true);
    expect(press('Iniciar quando houver recursos: Habitações')).toBe(true);
    expect(press('Cancelar a obra: Serraria')).toBe(true);
    expect(orders).toEqual([]);
  });

  it('sem planejadas, a lista e a explicação dela não aparecem', () => {
    const page = fief({ view });
    expect(page).not.toContain('Planejadas');
    expect(page).not.toContain('As marcadas começam sozinhas');
  });

  it('a obra já planejada não oferece "Planejar" de novo; as outras, sim', () => {
    const page = fief({ view: withPlanned(view, [{ building: 'farm', autoStart: true }]) });
    expect(page).not.toContain('aria-label="Planejar Fazenda"');
    expect(page).toContain('aria-label="Planejar Serraria"');
  });

  it('"Planejar" manda o nível que a linha mostra: a tela atrasada não planeja outro', () => {
    const { orders, press } = ordering(view);
    expect(press('Planejar Fazenda')).toBe(true);
    expect(orders).toEqual([['planConstruction', { building: 'farm', targetLevel: 2 }]]);
  });
});

describe('aba Feudo: troca de ofício e experiência (GDD §5.3 e §5.4)', () => {
  const text = (markup: string) =>
    markup
      .replace(/<span class="sr-only">.*?<\/span>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  /** O painel de trabalhadores de uma página. */
  const section = (page: string) =>
    /<section aria-labelledby="workers-title">(.*?)<\/section>/.exec(page)?.[1] ?? '';
  /** A linha de um edifício no painel. */
  const worker = (page: string, label: string) =>
    section(page)
      .match(/<li .*?<\/li>/g)
      ?.find((entry) => entry.includes(`<span class="worker-name">${label} `)) ?? '';
  /** O trecho da linha com esta classe, inteiro: conta os `span` abertos até o que o fecha. */
  const part = (markup: string, name: string) => {
    const start = markup.search(new RegExp(`<span class="${name}[ "]`));
    if (start < 0) {
      return '';
    }
    let depth = 0;
    for (const tag of markup.slice(start).matchAll(/<span\b[^>]*>|<\/span>/g)) {
      depth += tag[0] === '</span>' ? -1 : 1;
      if (depth === 0) {
        return markup.slice(start, start + tag.index + tag[0].length);
      }
    }
    return '';
  };
  const crafts = fief({ view: craftsView });
  const rules = craftsView.workersRules;

  it('o custo da troca fica à vista antes de qualquer clique, nas frases do servidor', () => {
    expect(text(/<p class="muted hint craft-rules">.*?<\/p>/.exec(crafts)?.[0] ?? '')).toBe(
      `${rules.adaptationText} ${rules.removalText}`,
    );
    expect(rules.adaptationText).toBe('Quem troca de ofício produz metade por 2 h.');
    // No começo do jogo, com todos livres, a regra já está lá.
    expect(fief({ view: initialView })).toContain(initialView.workersRules.adaptationText);
  });

  it('cada edifício diz o que um trabalhador a mais rende agora e depois da adaptação', () => {
    expect(text(part(worker(crafts, 'Fazenda'), 'worker-gain'))).toBe(
      '+1 aqui: +10,2/h agora, +20,4/h depois de 2 h',
    );
    expect(text(part(worker(crafts, 'Serraria'), 'worker-gain'))).toBe(
      '+1 aqui: +5,2/h agora, +10,4/h depois de 2 h',
    );
    // O botão "+" aponta para a frase: quem usa leitor de tela ouve o custo junto com o botão.
    expect(worker(crafts, 'Serraria')).toContain(
      'aria-label="Pôr mais um trabalhador em Serraria" aria-describedby="worker-gain-lumberMill"',
    );
    expect(worker(crafts, 'Serraria')).toContain('id="worker-gain-lumberMill"');
    // No ritmo Rápido o prazo é o que o servidor mandou.
    const fast = fief({
      view: { ...craftsView, workersRules: { ...rules, adaptationSeconds: 2400 } },
    });
    expect(text(part(worker(fast, 'Fazenda'), 'worker-gain'))).toBe(
      '+1 aqui: +10,2/h agora, +20,4/h depois de 40 min',
    );
  });

  it('quem ainda se adapta aparece com a contagem regressiva e o que rende enquanto isso', () => {
    const farm = worker(crafts, 'Fazenda');
    expect(text(part(farm, 'worker-adapting'))).toBe(
      '2 em adaptação por mais 38:00, rendendo 10,2/h cada',
    );
    expect(farm).toContain('codicon-history');
    // A contagem desce com o relógio da página, sem falar com o servidor.
    expect(
      text(part(worker(fief({ view: craftsView, elapsed: 61 }), 'Fazenda'), 'worker-adapting')),
    ).toBe('2 em adaptação por mais 36:59, rendendo 10,2/h cada');
    expect(text(part(worker(crafts, 'Pedreira'), 'worker-adapting'))).toBe(
      '1 em adaptação por mais 1:38:00, rendendo 3,7/h cada',
    );
    // Sem ninguém em adaptação, a linha não existe.
    expect(worker(crafts, 'Serraria')).not.toContain('worker-adapting');
    expect(worker(crafts, 'Mina de Ouro')).not.toContain('em adaptação');
  });

  it('a experiência de cada ofício: número, tendência em palavra, bônus e barra rotulada', () => {
    const farm = worker(crafts, 'Fazenda');
    expect(text(part(farm, 'worker-craft'))).toBe('Experiência 40/100, subindo · +12% de produção');
    expect(farm).toContain('codicon-arrow-up');
    expect(farm).toContain(
      '<progress class="craft-bar" max="100" value="40" aria-label="Experiência do ofício em Fazenda: 40 de 100">',
    );
    // A explicação do número: o porquê deste edifício e, em seguida, a regra geral.
    expect(farm).toContain(
      `data-tip="A experiência sobe 4 a cada virada do dia enquanto houver ao menos 3 trabalhadores. ${rules.experienceText}"`,
    );
    const mill = worker(crafts, 'Serraria');
    expect(text(part(mill, 'worker-craft'))).toBe('Ofício dominado · +30% de produção');
    expect(mill).toContain('value="100"');
    expect(mill).not.toContain('codicon-arrow');
    expect(mill).toContain('data-tip="Ofício dominado: 30% a mais de produção.');
  });

  it('a experiência que cai, ou que parou por falta de gente, mostra o porquê e o que fazer', () => {
    const mine = worker(crafts, 'Mina de Ouro');
    expect(text(part(mine, 'worker-craft'))).toBe('Experiência 16/100, caindo · +4,8% de produção');
    expect(mine).toContain('codicon-arrow-down');
    expect(text(part(mine, 'worker-note'))).toBe(
      'Sem ninguém na Mina de Ouro, o ofício se perde: 8 de experiência a menos a cada virada do dia.',
    );
    // O aviso tem ícone e texto; a cor só acompanha.
    expect(mine).toContain(
      '<span class="worker-note warning"><span class="codicon codicon-warning"',
    );
    const quarry = worker(crafts, 'Pedreira');
    expect(text(part(quarry, 'worker-note'))).toBe(
      'A experiência não sobe: a Pedreira no nível 3 pede ao menos 3 trabalhadores (falta 1).',
    );
    // Com a frase à vista, a explicação do número não a repete: fica só a regra.
    expect(quarry).toContain(`data-tip="${rules.experienceText}"`);
    // Quem sobe ou já dominou não tem aviso, e o começo do jogo (tudo vazio, nada a perder) também não.
    expect(worker(crafts, 'Fazenda')).not.toContain('worker-note');
    expect(worker(crafts, 'Serraria')).not.toContain('worker-note');
    expect(section(fief({ view: initialView }))).not.toContain('worker-note');
  });

  it('a taxa de cada edifício continua explicada, agora com a mestria e a adaptação', () => {
    expect(worker(crafts, 'Fazenda')).toContain(
      'data-tip="4 trabalhadores (2 em adaptação por 38 min, valendo metade: contam como 3) × 10 × 1,4 (Nv3) × 1,12 (mestria 40) × 1,3 (outono) = 61,15/h"',
    );
    expect(worker(crafts, 'Serraria')).toContain(
      'aria-label="Serraria nível 1: 4 trabalhadores, 41,6 por hora; ofício dominado"',
    );
    expect(worker(crafts, 'Mina de Ouro')).toContain(
      'aria-label="Mina de Ouro nível 1: 0 trabalhadores, 0 por hora; experiência 16 de 100, caindo"',
    );
  });

  it('+ e − mandam a ordem direto, sem diálogo; sem ligação, nada sai', () => {
    type VNodeLike = { type?: unknown; props?: Record<string, unknown> };
    const press = (node: unknown, label: string): boolean => {
      if (Array.isArray(node)) {
        return node.some((child) => press(child, label));
      }
      if (typeof node !== 'object' || node === null) {
        return false;
      }
      const { type, props } = node as VNodeLike;
      if (isFunctional(type)) {
        return press(type(props), label);
      }
      if (props?.['aria-label'] === label && typeof props.onClick === 'function') {
        if (props.disabled !== true) {
          (props.onClick as () => void)();
        }
        return true;
      }
      return press(props?.children, label);
    };
    const ordering = (disabled: boolean) => {
      const orders: Array<[string, unknown]> = [];
      const recording: Actions = {
        ...actions,
        order: (type, payload) => orders.push([type, payload]),
      };
      const panel = (
        <WorkersPanel
          workers={craftsView.workers}
          rules={rules}
          population={craftsView.population}
          elapsed={0}
          disabled={disabled}
          actions={recording}
        />
      );
      return { orders, press: (label: string) => press(panel, label) };
    };
    const online = ordering(false);
    expect(online.press('Pôr mais um trabalhador em Serraria')).toBe(true);
    expect(online.press('Tirar um trabalhador de Fazenda')).toBe(true);
    // A Mina está vazia: o "−" existe, desabilitado, e não manda nada.
    expect(online.press('Tirar um trabalhador de Mina de Ouro')).toBe(true);
    expect(online.orders).toEqual([
      ['setWorkers', { building: 'lumberMill', count: 5 }],
      ['setWorkers', { building: 'farm', count: 3 }],
    ]);
    const offline = ordering(true);
    offline.press('Pôr mais um trabalhador em Serraria');
    expect(offline.orders).toEqual([]);
  });
});

describe('aba Feudo: moral (GDD §5.7)', () => {
  /** O texto de um trecho sem as marcas e sem o que só os leitores de tela leem. */
  const text = (page: string) =>
    page
      .replace(/<span class="sr-only">.*?<\/span>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  /** A linha da moral no cabeçalho. */
  const headline = (page: string) => /<p class="morale">.*?<\/p>/.exec(page)?.[0] ?? '';
  /** O painel "Moral". */
  const panel = (page: string) =>
    /<section aria-labelledby="morale-title">.*?<\/section>/.exec(page)?.[0] ?? '';
  /** As linhas da conta, como o jogador as lê: "+10 Comida guardada para 24 h". */
  const terms = (page: string) =>
    [
      ...(/<ul class="morale-terms"[^>]*>(.*?)<\/ul>/.exec(page)?.[1] ?? '').matchAll(
        /<li[^>]*>(.*?)<\/li>/g,
      ),
    ].map((match) => text((match[1] ?? '').replace(/<\/span><span>/g, '</span> <span>')));
  const withMorale = (base: ViewState, patch: Partial<ViewState['morale']>): ViewState => ({
    ...base,
    morale: { ...base.morale, ...patch },
  });

  const fresh = fief({ view: initialView });
  const cold = fief({ view: coldView });
  const poor = fief({ view: impoverishedView });
  const proud = fief({ view: proudView });

  it('o cabeçalho mostra a moral e a faixa, com o ícone da faixa e o que ela faz com a produção', () => {
    expect(text(headline(fresh))).toBe(
      'Moral 50 (Contente): não mexe na produção · na virada do dia, sobe para 60',
    );
    expect(headline(fresh)).toContain('codicon-smiley');
    expect(text(headline(proud))).toBe('Moral 80 (Orgulhoso): produção × 1,15');
    expect(headline(proud)).toContain('codicon-star-full');
    expect(text(headline(poor))).toBe('Moral 0 (Desesperado): produção × 0,75');
    expect(headline(poor)).toContain('codicon-thumbsdown');
    // A faixa nunca é dita só pelo ícone: o nome dela está sempre no texto.
    for (const page of [fresh, cold, poor, proud]) {
      expect(text(headline(page))).toMatch(
        /^Moral \d+ \((Desesperado|Inquieto|Contente|Orgulhoso)\)/,
      );
    }
  });

  it('a moral que vai cair diz para onde, com seta e verbo, não só com cor', () => {
    expect(text(headline(cold))).toBe(
      'Moral 60 (Contente): produção × 1,05 · na virada do dia, cai para 40 (Inquieto)',
    );
    expect(headline(cold)).toContain(
      '<span class="warning"> · <span class="codicon codicon-arrow-down" aria-hidden="true"></span> na virada do dia, cai para 40 (Inquieto)</span>',
    );
    // A que sobe não é alarme: seta para cima, sem o tom de aviso.
    expect(headline(fresh)).toContain(
      '<span class="muted"> · <span class="codicon codicon-arrow-up"',
    );
    // A que fica onde está não anuncia nada.
    expect(text(headline(poor))).not.toContain('na virada do dia');
    // O ícone só ganha o tom de aviso quando a moral está tirando produção.
    expect(headline(poor)).toContain(
      '<span class="warning"><span class="codicon codicon-thumbsdown"',
    );
    expect(headline(cold)).not.toContain(
      '<span class="warning"><span class="codicon codicon-smiley"',
    );
  });

  it('a explicação do número é a conta da próxima virada, com o prazo e o que fazer', () => {
    const why =
      'Moral 60 (Contente): produção × 1,05. ' +
      'A moral só muda na virada do dia: na próxima, cai de 60 para 40 (Inquieto). ' +
      'A conta dessa virada, daqui a 30 min: 50 (base) + 10 (comida guardada para 24 h) − 20 (frio) = 40. ' +
      'O que mais pesa é o frio (−20). Ponha gente na Serraria: com lenha na lareira o frio passa, e a moral sobe na virada seguinte.';
    expect(headline(cold)).toContain(`data-tip="${why}"`);
    // Vai junto do número para leitores de tela e pode ser alcançada pelo teclado.
    expect(headline(cold)).toContain(`<span class="sr-only"> (${why})</span>`);
    expect(headline(cold)).toContain('<span class="explained" tabindex="0"');
    // O prazo desce com o relógio da página.
    expect(headline(fief({ view: coldView, elapsed: 20 * 60 }))).toContain('daqui a 10 min:');
  });

  it('o painel abre a conta termo a termo, com o total e a faixa da próxima virada', () => {
    expect(terms(cold)).toEqual([
      '50 Base',
      '+10 Comida guardada para 24 h',
      '−20 Frio',
      '= 40 Inquieto, na próxima virada do dia',
    ]);
    expect(terms(fresh)).toEqual([
      '50 Base',
      '+10 Comida guardada para 24 h',
      '= 60 Contente, na próxima virada do dia',
    ]);
    expect(panel(cold)).toContain(
      '<ul class="morale-terms" aria-label="A conta da próxima virada do dia">',
    );
    // O que pesa tem o sinal de menos no texto; a cor só acompanha.
    expect(panel(cold)).toContain('<span class="num negative">−20</span>');
    expect(panel(cold)).toContain('<span class="num">+10</span>');
    // O total explica-se pela conta em uma linha, que é a do servidor.
    expect(panel(cold)).toContain(
      'data-tip="50 (base) + 10 (comida guardada para 24 h) − 20 (frio) = 40"',
    );
  });

  it('diz o que a moral faz agora e, à parte, quando e para onde ela muda', () => {
    expect(text(panel(cold))).toContain('Moral 60 (Contente): produção × 1,05.');
    expect(text(panel(cold))).toContain(
      'A moral só muda na virada do dia: na próxima, cai de 60 para 40 (Inquieto). Faltam 30:00.',
    );
    // A contagem desce com o relógio da página, sem falar com o servidor.
    const later = html(<MoralePanel morale={coldView.morale} elapsed={61} />);
    expect(text(later)).toContain('Faltam 28:59.');
    expect(text(panel(poor))).toContain('na próxima, continua em 0. Faltam 1:40:00.');
  });

  it('a soma que passa do limite mostra o limite: o total é o da visão, não uma soma do app', () => {
    expect(terms(poor)).toEqual([
      '50 Base',
      '−20 Fome',
      '−42 21 dias inteiros de fome',
      '−20 Frio',
      '= 0 Desesperado, na próxima virada do dia',
    ]);
    expect(panel(poor)).toContain('= −32; a moral não desce de 0"');
  });

  it('com algo pesando, o conselho do servidor vem com o sinal de aviso', () => {
    const advice = /<p class="morale-advice">.*?<\/p>/.exec(panel(cold))?.[0] ?? '';
    expect(advice).toContain('<span class="warning"><span class="codicon codicon-warning"');
    expect(text(advice)).toBe(
      'O que mais pesa é o frio (−20). Ponha gente na Serraria: com lenha na lareira o frio passa, e a moral sobe na virada seguinte.',
    );
    expect(text(panel(poor))).toContain(
      'O que mais pesa é a fome (−62). Ponha mais gente na Fazenda: quando a comida voltar a sobrar, a fome acaba e a moral sobe na virada seguinte.',
    );
    // A frase é a do servidor: o app não escreve conselho nenhum.
    const other = fief({
      view: withMorale(coldView, { advice: 'Conselho que só o servidor dá.' }),
    });
    expect(text(panel(other))).toContain('Conselho que só o servidor dá.');
    expect(text(panel(other))).not.toContain('Ponha gente na Serraria');
  });

  it('sem nada pesando, o conselho é uma dica (o bônus da comida), e não se repete', () => {
    const page = fief({ view: unlockedView });
    const advice = /<p class="morale-advice">.*?<\/p>/.exec(panel(page))?.[0] ?? '';
    expect(advice).toContain('<span class="muted"><span class="codicon codicon-lightbulb"');
    expect(advice).not.toContain('codicon-warning');
    const hint =
      'Com 192 de comida guardada (o que 8 habitantes comem em 24 h), a moral ganha 10. Faltam 44.';
    expect(text(advice)).toBe(hint);
    expect(panel(page).split(hint)).toHaveLength(2);
    // Sem conselho, não há linha de conselho; a comida guardada continua explicada.
    expect(panel(fresh)).not.toContain('morale-advice');
    expect(text(panel(fresh))).toContain(
      'Há comida guardada para 24 h (120 para 5 habitantes): a moral ganha 10.',
    );
  });

  it('o que as viradas fazem com o povo vem nas frases do servidor', () => {
    expect(panel(proud)).toContain(
      '<ul class="morale-notes"><li>Com a moral em 80 ou mais e vaga nas casas, cada virada do dia tem 20% de chance de trazer um colono.</li></ul>',
    );
    expect(panel(poor)).toContain(
      '<li>Restam 3 aldeões: com 3 ou menos, ninguém mais parte nem deserta.</li>',
    );
    expect(panel(fresh)).not.toContain('morale-notes');
  });

  it('um efeito passageiro entra na conta com o nome dele e diz quando acaba', () => {
    expect(terms(proud)).toEqual([
      '50 Base',
      '+30 Festa da colheita',
      '= 80 Orgulhoso, na próxima virada do dia',
    ]);
    expect(text(panel(proud))).toContain(
      'Passageiro: festa da colheita (+30), por mais 9 h 23 min.',
    );
    expect(text(html(<MoralePanel morale={proudView.morale} elapsed={23 * 60} />))).toContain(
      'por mais 9 h.',
    );
    expect(panel(fresh)).not.toContain('Passageiro:');
  });

  it('em outro ritmo, os prazos e as frases são os que a visão traz: o app não converte nada', () => {
    const fast = fief({
      view: withMorale(initialView, {
        nextUpdateInSeconds: 2400,
        terms: [
          { id: 'base', label: 'Base', amount: 50 },
          { id: 'foodReserve', label: 'Comida guardada para 8 h', amount: 10 },
        ],
        breakdown: '50 (base) + 10 (comida guardada para 8 h) = 60',
      }),
    });
    expect(terms(fast)[1]).toBe('+10 Comida guardada para 8 h');
    expect(text(panel(fast))).toContain('Faltam 40:00.');
    expect(headline(fast)).toContain(
      'daqui a 40 min: 50 (base) + 10 (comida guardada para 8 h) = 60.',
    );
    expect(fast).not.toContain('guardada para 24 h)');
  });

  it('recrutar mostra o que a ordem custa à moral, ao lado do custo em recursos', () => {
    const recruit =
      /<section aria-labelledby="recruit-title">.*?<\/section>/.exec(fresh)?.[0] ?? '';
    expect(text(recruit)).toContain(
      'Cada aldeão custa 50 comida e 10 ouro e leva 16 min. Na Primavera, o prazo de um recrutamento ordenado agora é × 0,8. ' +
        'Chamar aldeões agora gasta a comida guardada, que vale 10 de moral. Com as casas cheias a moral perde 10: para evitar, chame até 4.',
    );
    // Vem antes dos botões: o custo é lido antes do clique.
    expect(recruit.indexOf('recruit-morale')).toBeLessThan(recruit.indexOf('<button'));
    // Sem custo para a moral, a linha não aparece.
    expect(cold).not.toContain('recruit-morale');
  });

  it('na fome, um segundo aviso diz o que as viradas vão fazer com o povo, fora da região viva', () => {
    const notes = [
      'Depois de 12 h de fome, deserta um aldeão a cada 2 h, na virada do dia. Faltam 11 h 40 min para o primeiro.',
      'Com a moral em 25 ou menos, cada virada do dia tem 20% de chance de levar um aldeão embora.',
    ];
    const page = html(
      <FamineBanner
        famine={{
          sinceMs: 0,
          secondsElapsed: 10,
          endsInSeconds: null,
          text: 'Fome: a produção cai para 75%.',
        }}
        notes={notes}
      />,
    );
    const banners = page.match(/<div class="banner[^"]*" role="[a-z]+">.*?<\/div><\/div>/g) ?? [];
    expect(banners).toHaveLength(2);
    // O alarme é região viva e não muda a cada leitura.
    expect(banners[0]).toContain('role="status"');
    expect(text(banners[0] ?? '')).toBe(
      'Fome em andamento. Fome: a produção cai para 75%. Ponha aldeões na Fazenda.',
    );
    // O prazo da deserção muda a cada leitura: um leitor de tela não o repete sozinho.
    expect(banners[1]).toContain('role="note"');
    expect(text(banners[1] ?? '')).toBe(`O povo e a fome. ${notes.join(' ')}`);
    // No feudo empobrecido, o aviso diz que o piso segura os últimos.
    expect(text(poor)).toContain(
      'O povo e a fome. Restam 3 aldeões: com 3 ou menos, ninguém mais parte nem deserta.',
    );
    // Sem fome, nenhum dos dois; com fome e sem frases, só o alarme.
    expect(proud).not.toContain('O povo e a fome.');
    expect(
      html(
        <FamineBanner
          famine={{ sinceMs: 0, secondsElapsed: 10, endsInSeconds: null, text: 'Fome.' }}
          notes={[]}
        />,
      ),
    ).not.toContain('O povo e a fome.');
  });

  it('a explicação de cada taxa traz o fator da moral, com o número dela', () => {
    expect(proud).toContain(
      'data-tip="6 trabalhadores × 10 × 1,2 (Nv2) × 1,06 (mestria 20) × 1,15 (moral 80) = 87,77/h"',
    );
    expect(poor).toContain('× 0,75 (moral 0) × 0,75 (fome) × 0,8 (frio) = 0/h');
    // Com a moral que não mexe na produção, o fator não aparece.
    expect(fresh).not.toContain('(moral 50)');
  });
});

describe('aba Hoje', () => {
  const report: ReturnReport = {
    awaySeconds: 5 * 3600,
    resources: [{ id: 'food', label: 'Comida', before: 180, after: 255, delta: 75 }],
    counts: {
      daysPassed: 2,
      constructionsFinished: 1,
      villagersArrived: 3,
      objectivesCompleted: 1,
    },
    famine: 'none',
    highlights: ['No 1º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível.'],
    blocks: {
      prospered: [
        {
          text: 'No 1º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível.',
          topic: 'construction',
        },
        { text: 'Chegaram 3 recrutas que o Salão mandou chamar.', topic: 'people' },
      ],
      cost: [],
      pending: [],
    },
  };
  /** Um feudo sem nada a preparar: ninguém livre e uma obra que começa sozinha. */
  const calm = withPlanned(unlockedView, [
    {
      building: 'farm',
      autoStart: true,
      waiting: { reason: 'resources', text: 'espera 59 de madeira', etaSeconds: 7200 },
    },
  ]);
  /** O texto sem as marcas; cada título, parágrafo, linha e botão é um trecho à parte. */
  const plain = (page: string) =>
    page
      .replace(/<\/(h2|h3|p|li|button|summary)>/g, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  /** Um bloco do relatório, do título ao fim dele. */
  const reportBlock = (page: string, id: 'prospered' | 'cost' | 'pending') =>
    new RegExp(`<section class="report-block report-${id}".*?</section>`).exec(page)?.[0] ?? '';
  const today = (shown: ReturnReport | null, online = true) =>
    html(
      <TodayTab
        view={view}
        elapsed={0}
        online={online}
        retryInSeconds={null}
        report={shown}
        actions={actions}
      />,
    );

  type VNodeLike = { type?: unknown; props?: Record<string, unknown> };
  /** Aciona o botão com este texto, percorrendo a árvore de elementos sem um navegador. */
  const click = (node: unknown, label: string): void => {
    if (Array.isArray(node)) {
      node.forEach((child) => click(child, label));
      return;
    }
    if (typeof node !== 'object' || node === null) {
      return;
    }
    const { type, props } = node as VNodeLike;
    if (isFunctional(type)) {
      click(type(props), label);
      return;
    }
    if (type === 'button' && props?.children === label) {
      (props.onClick as () => void)();
    }
    click(props?.children, label);
  };

  it('mostra o Relatório de Retorno: o tempo fora, os três blocos, a conta dos estoques e a Crônica da ausência', () => {
    const page = today(report);
    expect(page).toContain('Você esteve fora por <strong>5 horas</strong>');
    expect(page).toContain('O mundo andou 2 dias de jogo.');
    // Os três blocos, nesta ordem, antes da tabela.
    expect([...page.matchAll(/<h3 id="([a-z]+)-title">/g)].map((match) => match[1])).toEqual([
      'prospered',
      'cost',
      'pending',
      'stock',
    ]);
    expect(page).toContain('+75');
    expect(page).toContain('Marcar como lido');
    expect(page).toContain('Ir para o feudo');
    // As linhas da Crônica da ausência ficam recolhidas: os blocos são o que se lê primeiro.
    expect(page).toMatch(
      /<details class="report-chronicle"><summary>A Crônica da ausência \(1 linha\)<\/summary><ul class="chronicle"><li>No 1º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível\.<\/li><\/ul><\/details>/,
    );
    expect(today({ ...report, highlights: [] })).not.toContain('report-chronicle');
    // A legenda da tabela também: quem volta lê os números, e abre a conta se quiser.
    expect(page).toContain('<details class="report-legend"><summary>Como ler esta conta</summary>');
    expect(today({ ...report, highlights: ['uma', 'duas'] })).toContain(
      'A Crônica da ausência (2 linhas)',
    );
  });

  describe('os três blocos (V2D-T4)', () => {
    const shown = (current: ViewState, patch: Partial<ReturnReport> = {}, online = true) =>
      html(
        <Today report={{ ...report, ...patch }} view={current} actions={actions} online={online} />,
      );

    it('"O feudo prosperou": o título com o ícone e a contagem, e uma linha por boa notícia', () => {
      const block = reportBlock(shown(calm), 'prospered');
      expect(plain(block)).toBe(
        'O feudo prosperou (2) ' +
          'No 1º dia da Primavera, os pedreiros ergueram as Habitações ao 2º nível. ' +
          'Chegaram 3 recrutas que o Salão mandou chamar.',
      );
      expect(block).toContain('codicon-pass');
      // Boa notícia não pede ação: são linhas de texto, sem botão.
      expect(block.match(/<li class="report-line">/g)).toHaveLength(2);
      expect(block).not.toContain('<button');
    });

    it('um bloco vazio também é notícia: cada um diz o que não houve', () => {
      const page = shown(calm, { blocks: { prospered: [], cost: [], pending: [] } });
      expect(plain(reportBlock(page, 'prospered'))).toBe(
        'O feudo prosperou Nenhuma obra terminou e ninguém chegou desta vez.',
      );
      expect(plain(reportBlock(page, 'cost'))).toBe(
        'O que exigiu um preço Nada: a sua ausência não custou nada ao feudo.',
      );
      // Sem nada a decidir, o bloco diz quando o conselho volta a se reunir.
      expect(plain(reportBlock(page, 'pending'))).toBe(
        'Você ainda pode decidir Nada espera a sua decisão agora. Próxima audiência em 1 h 50 min. Ver o Conselho',
      );
      // Um relatório sem os blocos (de quem não os preenche) é desenhado do mesmo jeito.
      const bare = { ...report };
      delete bare.blocks;
      const old = html(<Today report={bare} view={calm} actions={actions} />);
      expect(plain(reportBlock(old, 'cost'))).toBe(plain(reportBlock(page, 'cost')));
    });

    const price: ReturnReport['blocks'] = {
      prospered: [],
      cost: [
        {
          text: 'Despensa sem espaço: 120 de comida foram ao chão.',
          topic: 'storage:granary',
          severity: 'warning',
          action: { command: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' },
        },
        {
          text: 'No 2º dia da Primavera, sem palavra do senhor, o conselho mandou guardar cada saco.',
          topic: 'council',
          severity: 'warning',
          action: { command: 'lords.openPanel', arg: 'council', label: 'Ver o Conselho' },
        },
        {
          text: 'Desertaram 2 aldeões: a fome durou demais.',
          topic: 'food',
          severity: 'warning',
          action: { command: 'lords.allocateWorkers', arg: 'farm', label: 'Alocar na Fazenda' },
        },
      ],
      pending: [],
    };

    it('"O que exigiu um preço": cada perda com o porquê e o botão da próxima ação', () => {
      const block = reportBlock(shown(calm, { blocks: price }), 'cost');
      expect(plain(block)).toBe(
        'O que exigiu um preço (3) ' +
          'Atenção: Despensa sem espaço: 120 de comida foram ao chão. Ver os depósitos ' +
          'Atenção: No 2º dia da Primavera, sem palavra do senhor, o conselho mandou guardar cada saco. Ver o Conselho ' +
          'Atenção: Desertaram 2 aldeões: a fome durou demais. Alocar na Fazenda',
      );
      // A perda nunca é dita só pela cor: ícone, palavra para leitores de tela e frase.
      expect(block.match(/class="leaving-item leaving-warning"/g)).toHaveLength(3);
      expect(block.match(/<span class="sr-only">Atenção: <\/span>/g)).toHaveLength(3);
      // O botão é descrito pela frase do item: há mais de um botão igual na aba.
      expect(block).toContain(
        '<p id="cost-item-2"><span class="codicon codicon-warning" aria-hidden="true"></span> ',
      );
      expect(block).toContain(
        '<button type="button" class="secondary" aria-describedby="cost-item-2">Alocar na Fazenda</button>',
      );
    });

    it('o botão de uma perda acompanha o feudo de agora, não o do instante em que o relatório saiu', () => {
      // Com o Celeiro ao alcance, o botão do depósito é a obra; com uma carta à espera, o do
      // conselho diz isso.
      const able = withCards(withUpgrade(calm, 'granary', { blockedReason: null }), [mealCard]);
      const block = reportBlock(shown(able, { blocks: price }), 'cost');
      expect(
        [...block.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((match) => match[1]),
      ).toEqual(['Construir Celeiro', 'Decidir a carta à espera', 'Alocar na Fazenda']);
    });

    it('cada botão executa o comando do item; sem ligação, só o que navega continua valendo', () => {
      const ran: Array<[string, unknown]> = [];
      const recording: Actions = { ...actions, run: (id, arg) => ran.push([id, arg]) };
      const element = (
        <Today report={{ ...report, blocks: price }} view={calm} actions={recording} />
      );
      click(element, 'Ver os depósitos');
      click(element, 'Alocar na Fazenda');
      click(element, 'Marcar como lido');
      expect(ran).toEqual([
        ['lords.openPanel', 'fief'],
        ['lords.allocateWorkers', 'farm'],
        ['lords.markRead', undefined],
      ]);
      const offline = reportBlock(shown(calm, { blocks: price }, false), 'cost');
      expect(offline).toContain(
        'aria-describedby="cost-item-2" disabled>Alocar na Fazenda</button>',
      );
      expect(offline).toContain('aria-describedby="cost-item-0">Ver os depósitos</button>');
      expect(plain(shown(calm, { blocks: price }, false))).toContain(
        'Sem ligação com o reino: as cartas, os prazos e os botões são os do último estado conhecido do feudo.',
      );
      expect(shown(calm, { blocks: price })).not.toContain('os botões são os do último estado');
    });

    it('"Você ainda pode decidir": as cartas com o prazo e "Decidir", depois as obras e os aldeões livres', () => {
      const waiting = withCards(initialView, [shareCard, mealCard]);
      const block = reportBlock(shown(waiting), 'pending');
      expect(plain(block)).toBe(
        'Você ainda pode decidir (4) ' +
          `Conselho: “A vez de repartir” · expira em 22 h. ${shareCard.followsFrom?.text} Decidir ` +
          'Conselho: “A refeição dos pedreiros” · expira em 23 h. Decidir ' +
          'Sugestão: Os pedreiros estão livres e nenhuma obra começa sozinha. Planejar obras ' +
          'Sugestão: 5 aldeões livres, sem ofício. Alocar trabalhadores',
      );
      // A carta com prazo folgado leva o ícone do conselho, sem palavra de urgência.
      expect(block.match(/codicon-law/g)).toHaveLength(3);
      expect(block.match(/codicon-info/g)).toHaveLength(2);
      // Com o relatório à vista, as cartas estão nele: a seção à parte não se repete.
      expect(shown(waiting)).not.toContain('id="decisions-title"');
      expect(shown(waiting)).not.toContain('Nada espera a sua decisão');
    });

    it('o prazo de uma carta desce com o relógio da página; perto do fim, ganha o sinal de aviso', () => {
      const waiting = withCards(calm, [mealCard]);
      const late = html(
        <Today report={report} view={waiting} actions={actions} elapsed={18 * 3600} />,
      );
      const block = reportBlock(late, 'pending');
      expect(plain(block)).toBe(
        'Você ainda pode decidir (1) Atenção: Conselho: “A refeição dos pedreiros” · expira em 5 h. Decidir',
      );
      expect(block).toContain('class="leaving-item leaving-warning"');
    });

    it('"Decidir" leva à aba do Conselho, onde a carta se lê inteira', () => {
      const ran: Array<[string, unknown]> = [];
      const recording: Actions = { ...actions, run: (id, arg) => ran.push([id, arg]) };
      click(
        <Today report={report} view={withCards(calm, [mealCard])} actions={recording} />,
        'Decidir',
      );
      expect(ran).toEqual([['lords.openPanel', 'council']]);
    });

    it('a ausência montada de eventos: cada um no seu bloco, na aba', () => {
      let seq = 0;
      const event = (type: GameEvent['type'], text: string, data: GameEvent['data'] = {}) =>
        ({ seq: (seq += 1), type, at: '2026-10-01T12:00:00.000Z', atMs: seq, text, data }) as const;
      const built = buildReturnReport(
        calm,
        withCards(calm, [shareCard]),
        [
          event('constructionAutoStarted', 'Os pedreiros começaram sozinhos a erguer a Fazenda.'),
          event('storageWasted', 'Foi ao chão.', { wasted_food: 96 }),
          event('cardExpired', 'O conselho decidiu sozinho: repartir o pão.'),
          event('cardDrawn', 'O conselho voltou ao assunto: A vez de repartir.'),
        ],
        6 * 3600_000,
      );
      const page = html(
        <Today report={built} view={withCards(calm, [shareCard])} actions={actions} />,
      );
      expect(plain(reportBlock(page, 'prospered'))).toBe(
        'O feudo prosperou (1) Os pedreiros começaram sozinhos a erguer a Fazenda.',
      );
      expect(plain(reportBlock(page, 'cost'))).toBe(
        'O que exigiu um preço (2) ' +
          'Atenção: Despensa sem espaço: 96 de comida foram ao chão. Ver os depósitos ' +
          'Atenção: O conselho decidiu sozinho: repartir o pão. Decidir a carta à espera',
      );
      expect(plain(reportBlock(page, 'pending'))).toContain('Conselho: “A vez de repartir”');
      // O fecho diário do desperdício dá o número, e não vira linha em lugar nenhum.
      expect(page).not.toContain('Foi ao chão.');
      expect(page).toContain('A Crônica da ausência (3 linhas)');
    });
  });

  it('sem estoques a comparar, diz por quê e mostra o resto do relatório', () => {
    const page = today({ ...report, resources: [] });
    expect(page).toContain('Você esteve fora por <strong>5 horas</strong>');
    expect(page).toContain('O jogo foi atualizado desde a sua última visita');
    expect(page).not.toContain('<table');
    expect(page).toContain('O feudo prosperou (2)');
    expect(page).toContain('os pedreiros ergueram as Habitações');
    // Com estoques, a frase não aparece.
    expect(today(report)).not.toContain('O jogo foi atualizado');
    expect(today(report)).toContain('<table');
  });

  describe('produção, gasto e perda', () => {
    const text = (page: string) =>
      page
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    const cells = (page: string, label: string) =>
      [
        ...(
          new RegExp(`<tr[^>]*><th scope="row"[^>]*>${label}</th>(.*?)</tr>`).exec(page)?.[1] ?? ''
        ).matchAll(/<td[^>]*>([^<]*)<\/td>/g),
      ].map((match) => match[1]);
    const ledger: ReturnReport = {
      ...report,
      resources: [
        {
          id: 'food',
          label: 'Comida',
          before: 180,
          after: 255,
          delta: 75,
          spent: 150,
          // Uma recompensa de +40 cortada no limite: 14,8 entraram e 25,2 foram ao chão.
          received: 14.8,
          cut: 25.2,
          wasted: 120,
          produced: 210.2,
        },
        {
          id: 'wood',
          label: 'Madeira',
          before: 320,
          after: 500,
          delta: 180,
          spent: 240,
          received: 30,
          wasted: 76,
          produced: 390,
        },
        {
          id: 'stone',
          label: 'Pedra',
          before: 200,
          after: 164,
          delta: -36,
          spent: 80,
          received: 0,
          wasted: 0,
          produced: 44,
        },
        {
          id: 'gold',
          label: 'Ouro',
          before: 270,
          after: 262,
          delta: -8,
          spent: 0,
          received: 0,
          wasted: 0,
          produced: -8,
        },
      ],
    };
    const page = today(ledger);

    it('a tabela abre a conta: antes, produção, gasto, recebido, perdido e agora', () => {
      const headers = [...page.matchAll(/<th scope="col"[^>]*>([^<]*)<\/th>/g)].map(
        (match) => match[1],
      );
      expect(headers).toEqual([
        'Recurso',
        'Antes',
        'Produção',
        'Gasto',
        'Recebido',
        'Perdido',
        'Agora',
      ]);
      // A produção é o que o feudo rendeu: o que entrou no estoque (390) mais o que não coube
      // (76). A perda aparece como perda, com sinal, e a conta fecha na linha.
      expect(cells(page, 'Madeira')).toEqual(['320', '+466', '−240', '+30', '−76', '500']);
      // A recompensa aparece inteira em Recebido (+40), e o que ela perdeu (25,2) está no
      // Perdido, com o que a produção deixou no chão (94,8): não é produção que não houve.
      expect(cells(page, 'Comida')).toEqual(['180', '+305', '−150', '+40', '−120', '255']);
      // O que não houve fica como traço, e não como zero a ser lido.
      expect(cells(page, 'Pedra')).toEqual(['200', '+44', '−80', '—', '—', '164']);
      expect(cells(page, 'Ouro')).toEqual(['270', '−8', '—', '—', '—', '262']);
      expect(text(page)).toContain(
        'Perdido é o que não coube no depósito e foi ao chão, da produção ou de uma recompensa.',
      );
      // Antes + produção − gasto + recebido − perdido = agora, em toda linha.
      const number = (cell: string | undefined) =>
        cell === '—'
          ? 0
          : Number((cell ?? '').replace('−', '-').replace('+', '').replace(',', '.'));
      for (const label of ['Comida', 'Madeira', 'Pedra', 'Ouro']) {
        const [before, ...rest] = cells(page, label).map(number);
        const after = rest.pop() ?? 0;
        expect((before ?? 0) + rest.reduce((sum, value) => sum + value, 0)).toBeCloseTo(after, 6);
      }
    });

    it('a recompensa cortada no limite não é produção: Recebido a mostra inteira, e Perdido, o corte', () => {
      // A Despensa cheia e ninguém na Fazenda: o feudo só consumiu (38,8). A recompensa de +40
      // deixou 4,8 no estoque; 35,2 não couberam.
      const cut = today({
        ...report,
        resources: [
          {
            id: 'food',
            label: 'Comida',
            before: 500,
            after: 466,
            delta: -34,
            spent: 0,
            received: 4.8,
            cut: 35.2,
            wasted: 35.2,
            produced: -38.8,
          },
        ],
      });
      expect(cells(cut, 'Comida')).toEqual(['500', '−38,8', '—', '+40', '−35,2', '466']);
      // Um relatório sem o corte à parte (eventos de antes dele) continua fechando a conta.
      const old = today({
        ...report,
        resources: ledger.resources.map((row) => {
          const earlier = { ...row };
          delete earlier.cut;
          return earlier;
        }),
      });
      expect(cells(old, 'Comida')).toEqual(['180', '+330,2', '−150', '+14,8', '−120', '255']);
    });

    it('o que foi ao chão fica na coluna Perdido; quem diz onde e o que fazer é o bloco do preço', () => {
      // A linha solta abaixo da tabela saiu: o depósito, o total e o botão estão em "O que
      // exigiu um preço", montado dos mesmos números (`buildReturnReport`).
      expect(page).not.toContain('class="waste"');
      expect(page).not.toContain('Foram ao chão, por falta de espaço');
      // Um relatório sem as parcelas (montado por uma versão anterior) mostra a variação.
      expect(cells(today(report), 'Comida')).toEqual(['180', '+75', '—', '—', '—', '255']);
    });

    it('a tabela tem título e fica abaixo dos três blocos', () => {
      expect(page).toMatch(
        /<table class="resources report[^"]*"[^>]* aria-labelledby="stock-title">/,
      );
      expect(text(/<h3 id="stock-title">.*?<\/h3>/.exec(page)?.[0] ?? '')).toBe(
        'O saldo dos estoques',
      );
      expect(page.indexOf('id="pending-title"')).toBeLessThan(page.indexOf('id="stock-title"'));
    });
  });

  describe('moral e gente (GDD §5.6 e §5.7)', () => {
    /** O texto sem as marcas; cada parágrafo é uma frase à parte. */
    const text = (page: string) =>
      page
        .replace(/<\/p>/g, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    /** O trecho do relatório que fala da moral e de quem chegou ou se foi. */
    const block = (page: string) => /<div class="morale-report">.*?<\/div>/.exec(page)?.[0] ?? '';
    const shown = (current: ViewState, patch: Partial<ReturnReport>) =>
      html(<Today report={{ ...report, ...patch }} view={current} actions={actions} />);
    const content = { value: 60, band: 'content', bandLabel: 'Contente' } as const;
    const desperate = { value: 0, band: 'desperate', bandLabel: 'Desesperado' } as const;

    it('a moral que caiu diz de onde veio e o que fazer; quem se foi está no bloco do preço', () => {
      const events = (['villagerLeft', 'villagerDeserted', 'villagerDeserted'] as const).map(
        (type, index): GameEvent => ({
          seq: index + 1,
          type,
          at: '2026-10-01T12:00:00.000Z',
          atMs: index,
          text: type,
          data: {},
        }),
      );
      const built = buildReturnReport(coldView, impoverishedView, events, 30 * 3600_000);
      const page = html(<Today report={built} view={impoverishedView} actions={actions} />);
      expect(text(block(page))).toBe(
        'Moral 0 (Desesperado): caiu de 60 (Contente). ' +
          // O conselho é o da visão de agora, na frase do servidor.
          'O que mais pesa é a fome (−62). Ponha mais gente na Fazenda: quando a comida voltar a sobrar, a fome acaba e a moral sobe na virada seguinte. ' +
          'Ver a moral',
      );
      expect(block(page)).toContain('codicon-thumbsdown');
      expect(block(page)).toContain('<button type="button" class="link">Ver a moral</button>');
      // Quem se foi, somado, cada frase com o porquê e o botão da saída.
      const cost = plain(reportBlock(page, 'cost'));
      expect(cost).toContain('Atenção: Partiu 1 aldeão: a moral estava baixa. Ver a moral');
      expect(cost).toContain(
        'Atenção: Desertaram 2 aldeões: a fome durou demais. Alocar na Fazenda',
      );
    });

    it('"Ver a moral" leva ao feudo, onde o painel abre a conta termo a termo', () => {
      const ran: Array<[string, unknown]> = [];
      const recording: Actions = { ...actions, run: (id, arg) => ran.push([id, arg]) };
      click(
        <Today
          report={{ ...report, morale: { ...desperate, before: content } }}
          view={impoverishedView}
          actions={recording}
        />,
        'Ver a moral',
      );
      expect(ran).toEqual([['lords.openPanel', 'fief']]);
    });

    it('o colono que veio sozinho é boa notícia, e a moral que subiu não pede conselho', () => {
      const arrival: GameEvent = {
        seq: 1,
        type: 'villagerArrived',
        at: '2026-10-01T12:00:00.000Z',
        atMs: 1,
        text: 'Um colono bateu ao portão.',
        data: {},
      };
      const built = buildReturnReport(goldenView, proudView, [arrival], 30 * 3600_000);
      const page = html(<Today report={built} view={proudView} actions={actions} />);
      expect(text(block(page))).toBe('Moral 80 (Orgulhoso): subiu de 50 (Contente).');
      expect(block(page)).toContain('codicon-star-full');
      expect(block(page)).not.toContain('class="warning"');
      expect(block(page)).not.toContain('Ver a moral');
      // O colono está em "O feudo prosperou", com o porquê; não é perda nem pede ação.
      expect(plain(reportBlock(page, 'prospered'))).toBe(
        'O feudo prosperou (1) Chegou 1 colono sem ninguém chamar: a moral alta atrai gente.',
      );
    });

    it('sem perda nem queda, mas com algo pesando na conta de agora, o conselho aparece', () => {
      const page = shown(coldView, { morale: { ...content, before: content } });
      expect(text(block(page))).toBe(
        'Moral 60 (Contente), como na sua última visita. ' +
          'O que mais pesa é o frio (−20). Ponha gente na Serraria: com lenha na lareira o frio passa, e a moral sobe na virada seguinte. ' +
          'Ver a moral',
      );
    });

    it('a dica do bônus da comida não vira conselho do relatório: fica no painel do feudo', () => {
      const page = shown(unlockedView, {
        morale: { value: 50, band: 'content', bandLabel: 'Contente' },
      });
      expect(text(block(page))).toBe('Moral 50 (Contente).');
    });

    it('um relatório sem a moral (de quem não a preenche) não ganha o trecho', () => {
      expect(today(report)).not.toContain('morale-report');
    });
  });

  it('sem relatório, diz quando ele aparece; sem ligação, avisa', () => {
    expect(html(<Today report={null} view={settledView} actions={actions} />)).toContain(
      'Nada de novo desde a sua última visita.',
    );
    // No primeiro dia não houve visita anterior: a seção vazia só confundiria.
    expect(today(null)).not.toContain('Nada de novo');
    expect(today(null)).not.toContain('id="report-title"');
    expect(today(null)).not.toContain('report-block');
    expect(today(null, false)).toContain('Sem ligação com o reino.');
  });

  describe('antes de partir (GDD §2.3)', () => {
    /** O texto sem as marcas; cada título, parágrafo e botão é um trecho à parte. */
    const text = (page: string) =>
      page
        .replace(/<\/(h2|p|button)>/g, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    /** A seção inteira, do título ao fim dela. */
    const section = (page: string) =>
      /<section aria-labelledby="leaving-title">.*?<\/section>/.exec(page)?.[0] ?? '';
    const items = (page: string) => section(page).match(/<li .*?<\/li>/g) ?? [];
    const shown = (current: ViewState, shownReport: ReturnReport | null = null, online = true) =>
      html(<Today report={shownReport} view={current} actions={actions} online={online} />);
    /** Um feudo sem nada a preparar: ninguém livre e uma obra que começa sozinha. */
    const ready = withPlanned(unlockedView, [
      {
        building: 'farm',
        autoStart: true,
        waiting: { reason: 'resources', text: 'espera 59 de madeira', etaSeconds: 7200 },
      },
    ]);

    it('sem relatório, a seção abre a aba; com relatório, vem logo abaixo dele', () => {
      // O título dos objetivos recebe foco (`tabindex`): a expressão aceita os dois desenhos.
      const order = (page: string) =>
        [...page.matchAll(/<h2 id="([a-z]+)-title"[^>]*>/g)].map((match) => match[1]);
      // Primeiro o que o feudo pede hoje; logo depois, os objetivos em aberto.
      expect(order(shown(settledView))).toEqual(['leaving', 'objectives', 'report', 'decisions']);
      // Depois de uma ausência: o que aconteceu e o que espera resposta (os blocos do
      // relatório), depois o que preparar (GDD §2.3) e o que buscar a seguir.
      expect(order(shown(settledView, report))).toEqual(['report', 'leaving', 'objectives']);
    });

    it('com carta à espera, as decisões pendentes passam na frente de "Antes de partir"', () => {
      const order = (page: string) =>
        [...page.matchAll(/<h2 id="([a-z]+)-title"[^>]*>/g)].map((match) => match[1]);
      expect(order(shown(councilView))).toEqual(['decisions', 'leaving', 'objectives', 'report']);
      // Com o relatório, as cartas estão no bloco "Você ainda pode decidir", acima de tudo.
      const page = shown(councilView, report);
      expect(order(page)).toEqual(['report', 'leaving', 'objectives']);
      expect(page.indexOf('A vez de repartir')).toBeLessThan(page.indexOf('id="leaving-title"'));
    });

    it('com o relatório à vista, não repete o que "Você ainda pode decidir" já traz com botão', () => {
      // As obras que não começam sozinhas e os aldeões livres estão no terceiro bloco.
      const covered = shown(settledView, report);
      expect(items(covered)).toEqual([]);
      expect(text(section(covered))).toBe(
        'Antes de partir O que há a preparar já está acima, com o botão que resolve.',
      );
      // E não afirma que o feudo está pronto: há o que fazer, só que mais acima.
      expect(section(covered)).not.toContain('O feudo está preparado');
      expect(
        covered.match(/Os pedreiros estão livres e nenhuma obra começa sozinha\./g),
      ).toHaveLength(1);
      // O que está acontecendo agora (a fome, o frio) continua à vista, mesmo que o relatório conte
      // a perda da ausência: são coisas diferentes. Por ser urgente, abre a aba, antes do relatório.
      const hungry = shown(impoverishedView, {
        ...report,
        blocks: {
          prospered: [],
          cost: [{ text: 'A fome começou.', topic: 'food', severity: 'warning' }],
          pending: [],
        },
      });
      expect(items(hungry)).toEqual([]);
      const urgent =
        /<section aria-labelledby="urgent-title".*?<\/section>/.exec(hungry)?.[0] ?? '';
      expect(text(urgent)).toMatch(
        /^Não pode esperar Urgente: A fome já dura 40 h: .* Alocar na Fazenda Urgente: O frio já dura 4 h/,
      );
      expect(hungry.indexOf(urgent)).toBeLessThan(hungry.indexOf('id="report-title"'));
      expect(covered).not.toContain('Não pode esperar');
      // Sem relatório, a lista é a inteira.
      expect(items(shown(settledView))).toHaveLength(2);
    });

    it('no primeiro dia quem conduz são os objetivos: vêm antes, e a lista não repete o que pedem', () => {
      const order = [...shown(initialView).matchAll(/<h2 id="([a-z]+)-title"[^>]*>/g)].map(
        (match) => match[1],
      );
      expect(order).toEqual(['objectives', 'decisions']);
      expect(shown(initialView)).not.toContain('Planejar obras');
      // O que é urgente aparece, abaixo dos objetivos.
      const { calendar, objectives } = initialView;
      const hungry = { ...impoverishedView, calendar, objectives };
      const page = shown(hungry);
      expect(items(page).length).toBeGreaterThan(0);
      expect(page.indexOf('id="objectives-title"')).toBeLessThan(
        page.indexOf('id="leaving-title"'),
      );
    });

    it('uma linha por item, com a frase e o botão que resolve', () => {
      const page = shown(settledView);
      expect(text(section(page))).toBe(
        'Antes de partir O que vale resolver antes de sair, do mais urgente ao menos. ' +
          'Sugestão: Os pedreiros estão livres e nenhuma obra começa sozinha. Planejar obras ' +
          'Sugestão: 5 aldeões livres, sem ofício. Alocar trabalhadores',
      );
      expect(items(page)).toHaveLength(2);
      expect(items(page)[0]).toContain(
        '<button type="button" class="secondary">Planejar obras</button>',
      );
    });

    it('a urgência tem ícone e palavra: não depende da cor', () => {
      const [famine, cold] = items(shown(impoverishedView));
      expect(famine).toContain('class="leaving-item leaving-danger"');
      expect(famine).toContain('codicon-error');
      expect(famine).toContain('<span class="sr-only">Urgente: </span>');
      expect(text(famine ?? '')).toBe(
        'Urgente: A fome já dura 40 h: saldo de comida de −3/h. Alocar na Fazenda',
      );
      expect(text(cold ?? '')).toContain('O frio já dura 4 h');
      const [storage] = items(shown(proudView));
      expect(storage).toContain('class="leaving-item leaving-warning"');
      expect(storage).toContain('codicon-warning');
      expect(storage).toContain('<span class="sr-only">Atenção: </span>');
      expect(items(shown(settledView))[0]).toContain('codicon-info');
    });

    it('cada botão executa o comando do item, com o edifício certo', () => {
      const ran: Array<[string, unknown]> = [];
      const recording: Actions = { ...actions, run: (id, arg) => ran.push([id, arg]) };
      const press = (current: ViewState, label: string) =>
        click(<Today report={null} view={current} actions={recording} />, label);
      press(impoverishedView, 'Alocar na Fazenda');
      press(impoverishedView, 'Alocar na Serraria');
      press(proudView, 'Construir Celeiro');
      press(settledView, 'Planejar obras');
      press(settledView, 'Alocar trabalhadores');
      expect(ran).toEqual([
        ['lords.allocateWorkers', 'farm'],
        ['lords.allocateWorkers', 'lumberMill'],
        ['lords.build', 'granary'],
        ['lords.planConstruction', undefined],
        ['lords.allocateWorkers', undefined],
      ]);
    });

    it('sem nada a preparar, diz que o feudo está pronto para a ausência', () => {
      const page = shown(ready);
      expect(text(section(page))).toBe(
        'Antes de partir O feudo está preparado para a sua ausência.',
      );
      expect(section(page)).toContain('codicon-pass');
      expect(section(page)).not.toContain('<ul');
      expect(section(page)).not.toContain('<button');
    });

    it('nunca mais de cinco linhas', () => {
      const crowded = withResource(
        { ...impoverishedView, resources: proudView.resources },
        'food',
        { perHour: -3 },
      );
      expect(items(shown(crowded))).toHaveLength(5);
    });

    it('sem ligação, os botões que dão ordens ficam desabilitados; o que navega continua', () => {
      const offline = items(shown(impoverishedView, null, false));
      expect(offline[0]).toContain(
        '<button type="button" class="secondary" disabled>Alocar na Fazenda</button>',
      );
      // No feudo empobrecido não há Celeiro a erguer ainda: o botão do depósito leva ao feudo.
      const storage = items(
        shown(withResource(impoverishedView, 'stone', { fullInSeconds: 3600 }), null, false),
      ).find((item) => item.includes('Ver os depósitos'));
      expect(storage).toContain(
        '<button type="button" class="secondary">Ver os depósitos</button>',
      );
    });

    it('sem ligação, a lista vazia não afirma que o feudo está preparado: diz que é o último estado conhecido', () => {
      const page = shown(ready, null, false);
      expect(text(section(page))).toBe(
        'Antes de partir Sem ligação com o reino: este é o último estado conhecido do feudo. ' +
          'Nele não havia nada a preparar; confira de novo quando a ligação voltar.',
      );
      expect(section(page)).not.toContain('O feudo está preparado para a sua ausência.');
      // O ícone também muda: o visto é uma garantia, e sem ligação não há garantia.
      expect(section(page)).not.toContain('codicon-pass');
      expect(section(page)).toContain('codicon-debug-disconnect');
      expect(section(page)).toContain('class="leaving-stale"');
      // Com ligação, a frase e o visto são os de sempre.
      expect(section(shown(ready))).toContain('codicon-pass');
    });

    it('sem ligação, a lista diz que os itens e os prazos são os do último estado conhecido', () => {
      const offline = section(shown(impoverishedView, null, false));
      expect(text(offline)).toContain(
        'Sem ligação com o reino: a lista e os prazos são os do último estado conhecido do feudo.',
      );
      expect(offline).not.toContain('O que vale resolver antes de sair');
      expect(items(shown(impoverishedView, null, false))).toHaveLength(
        items(shown(impoverishedView)).length,
      );
      expect(section(shown(impoverishedView))).toContain(
        'O que vale resolver antes de sair, do mais urgente ao menos.',
      );
    });

    it('a aba Hoje passa o estado da ligação adiante', () => {
      const passed = (online: boolean) =>
        section(
          html(
            <TodayTab
              view={settledView}
              elapsed={0}
              online={online}
              retryInSeconds={null}
              report={null}
              actions={actions}
            />,
          ),
        );
      expect(passed(false)).toContain('disabled');
      expect(passed(true)).not.toContain('disabled');
    });
  });
});

describe('cores', () => {
  const names = Object.keys(sheets);
  const component = names.filter((name) => name !== THEMES_FILE);

  it('nenhuma cor fixa fora de theme/themes.css: só variáveis --vscode-*', () => {
    expect(names).toContain(THEMES_FILE);
    expect(component.sort()).toEqual([
      '../art/academy.css',
      '../art/academy/academyArt.css',
      '../art/art.css',
      '../art/bell.css',
      '../art/bell/bellArt.css',
      '../art/cards.css',
      '../art/feedback.css',
      '../art/gameIcon.css',
      '../art/houses/houses.css',
      '../art/houses/neighbors.css',
      '../art/map/map.css',
      '../art/ornaments.css',
      '../art/panorama/panorama.css',
      '../art/portrait.css',
      '../art/portraitArt.css',
      '../art/siege.css',
      '../art/siege/siegeArt.css',
      '../art/years/years.css',
      '../styles.css',
      '../workbench/workbench.css',
      './welcome.css',
    ]);
    for (const name of component) {
      const styles = sheets[name] ?? '';
      expect(styles.length, name).toBeGreaterThan(1000);
      expect(styles, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(styles, name).not.toMatch(/\b(rgb|rgba|hsl|hsla|oklch)\(/);
      // O panorama, a carta do mapa, o lago do sino, os vizinhos e a Academia misturam variáveis dos temas (pigmento, luz da hora, bruma): com as variáveis
      // e as misturas trocadas por um sinal, nenhuma cor sobra. As outras folhas nem misturam.
      const mixing = /\/(panorama|map|bellArt|houses|neighbors|academyArt)\.css$/.test(name);
      let mixed = styles.replace(/var\(--[\w-]+(, 0%)?\)/g, '@');
      const mix = /color-mix\(\s*in srgb,\s*@(?: @| \d+%)?,\s*@(?: @| \d+%)?\s*\)/g;
      for (let depth = 0; mixing && depth < 3; depth += 1) {
        mixed = mixed.replace(mix, '@');
      }
      expect(mixed, name).not.toContain('color-mix(');
      const named = /:\s*(white|black|red|green|blue|gray|grey|yellow|orange)\s*[;!]/i;
      expect(styles, name).not.toMatch(named);
    }
    const styles = sheets['../styles.css'] ?? '';
    expect(styles).toContain('var(--vscode-foreground)');
    expect(styles).toContain('prefers-reduced-motion');
    expect(styles).toContain(':focus-visible');
  });

  it('toda variável usada tem valor nos três temas', () => {
    const themes = sheets[THEMES_FILE] ?? '';
    const blocks = {
      dark: themes.slice(
        themes.indexOf(":root[data-theme='dark']"),
        themes.indexOf(":root[data-theme='light']"),
      ),
      light: themes.slice(
        themes.indexOf(":root[data-theme='light']"),
        themes.indexOf(":root[data-theme='high-contrast']"),
      ),
      contrast: themes.slice(themes.indexOf(":root[data-theme='high-contrast']")),
    };
    const base = themes.slice(0, themes.indexOf(":root[data-theme='dark']"));
    const used = new Set<string>();
    for (const name of component) {
      // Uma variável com valor reserva (`var(--x, …)`) também precisa existir nos temas.
      for (const match of (sheets[name] ?? '').matchAll(/var\((--vscode-[A-Za-z0-9-]+)/g)) {
        used.add(match[1] ?? '');
      }
    }
    expect(used.size).toBeGreaterThan(40);
    for (const variable of used) {
      for (const [theme, block] of Object.entries(blocks)) {
        const defined = block.includes(`${variable}:`) || base.includes(`${variable}:`);
        expect(defined, `${variable} no tema ${theme}`).toBe(true);
      }
    }
  });
});
