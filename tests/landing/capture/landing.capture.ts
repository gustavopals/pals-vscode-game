import { resolve } from 'node:path';

import {
  type APIRequestContext,
  type Browser,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test';

import { GAME_ICONS } from '../../../packages/web/src/art/gameIcons';

/**
 * As imagens que a página de apresentação mostra do jogo são capturas de verdade, feitas aqui: um
 * feudo no app compilado, contra a API no ritmo de produção. O porte do feudo é posto pelo
 * servidor das capturas (server.ts); o que a tela mostra dele é do jogo. Como rodar e o que
 * fazer com os arquivos: packages/landing/README.md, seção "Capturas do jogo".
 */

const ROOT = resolve(import.meta.dirname, '../../..');
const OUT = resolve(ROOT, 'packages/landing/test-results/capture');
const API = `http://127.0.0.1:${process.env.E2E_API_PORT ?? 3190}`;
const LANDING = 'http://localhost:4174';
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** Quanto dura um dia do feudo no relógio de quem joga, no ritmo de produção (ADR 0011). */
const DAY = 40 * MINUTE;
/** O ano do jogo: 24 dias de Primavera, 24 de Verão, 24 de Outono e 12 de Inverno. */
const YEAR = 84 * DAY;

/**
 * As janelas, em pixels de CSS; as capturas saem em 2×. Se uma mudar, mudam juntos `width` e
 * `height` da imagem em packages/landing/index.html (o roteiro imprime o tamanho de cada recorte).
 */
const WIDE = { width: 1040, height: 765 };
const NARROW = { width: 480, height: 780 };

/** O feudo crescido das capturas. O castelo de pedra pede o Salão e a Paliçada no alto. */
const GROWN = {
  villagers: 30,
  morale: 70,
  buildings: {
    townHall: 6,
    farm: 6,
    lumberMill: 5,
    quarry: 5,
    goldMine: 4,
    housing: 7,
    granary: 8,
    warehouse: 8,
    watchtower: 3,
    palisade: 5,
    tavern: 3,
    guild: 3,
    market: 3,
    smithy: 3,
    barracks: 5,
    chapel: 2,
  },
  workers: { farm: 6, lumberMill: 3, quarry: 6, goldMine: 12 },
  units: { spearman: 8, swordsman: 4, archer: 12 },
  stock: { food: 1900, wood: 3600, stone: 2600, iron: 240, gold: 2900 },
};

test.describe.configure({ mode: 'serial' });

/**
 * Um mundo novo para um roteiro: o banco vazio, o relógio na fundação, a conta aberta no navegador
 * e as ferramentas que os dois roteiros usam.
 */
async function newWorld(browser: Browser, request: APIRequestContext) {
  let now = 0;
  const control = async (path: string, data: Record<string, unknown> = {}) => {
    const response = await request.post(`${API}/__test/${path}`, { data });
    expect(response.ok(), `controle ${path}: ${await response.text()}`).toBe(true);
    const { now: at } = (await response.json()) as { now?: string };
    if (at !== undefined) now = Date.parse(at);
  };
  await control('reset');

  const context = await browser.newContext({
    deviceScaleFactor: 2,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'dark',
  });
  // A semente decide o mapa: com ela fixa, a captura dele é a mesma a cada execução.
  await context.route('**/v1/games', async (route) => {
    const founding = route.request();
    if (founding.method() !== 'POST') return route.fallback();
    const choices = founding.postDataJSON() as Record<string, unknown>;
    return route.continue({ postData: JSON.stringify({ ...choices, seed: 'pedra-alta' }) });
  });
  // Uma página por vez, sempre no mesmo contexto: a sessão renova o token dela e segue.
  let open: Page | null = null;
  /**
   * Abre o jogo em uma aba, com o relógio do navegador na hora pedida. A luz do panorama sai
   * dessa hora (5 às 8 amanhece, 17 às 20 entardece): fixá-la é o que deixa a cena estável.
   */
  const visit = async (
    path: string,
    tab: string,
    { hour = 10, viewport = WIDE, light = false } = {},
  ): Promise<{ page: Page; panel: Locator }> => {
    await open?.close();
    const page = await context.newPage();
    open = page;
    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme: light ? 'light' : 'dark', reducedMotion: 'reduce' });
    const local = new Date(now - 3 * HOUR);
    local.setUTCHours(hour + 3, 0, 0, 0);
    await page.clock.install({ time: local });
    const panel = page.getByRole('tabpanel', { name: tab });
    const go = () =>
      expect(async () => {
        await page.goto(path);
        await expect(panel).toBeVisible({ timeout: 2_000 });
      }).toPass({ timeout: 20_000 });
    // A volta de uma ausência longa abre o Relatório de Retorno em Hoje, depois da primeira
    // leitura: a ida à aba é repetida quando a página sossega.
    await go();
    await page.waitForLoadState('networkidle');
    await go();
    return { page, panel };
  };
  /** Deixa o tempo passar no motor, sem cartas nem incursões, e repõe o porte do feudo. */
  const comeBack = async (ms: number) => {
    await control('quiet');
    await control('advance', { ms });
    await control('estate', GROWN);
  };
  const still = { caret: 'hide', animations: 'disabled' } as const;
  /**
   * Guarda o recorte pedido, sem ponteiro sobre botão nenhum, e diz o tamanho dele. A `margin` é a
   * folga em volta, para o que se desenha por fora da caixa, como a moldura dos quadros; `sides`,
   * a folga só dos lados, para o que vai de borda a borda da aba.
   */
  const shoot = async (
    page: Page,
    name: string,
    target: Locator,
    {
      height,
      margin = 0,
      sides = margin,
    }: { height?: number; margin?: number; sides?: number } = {},
  ) => {
    await page.mouse.move(8, 8);
    const inner = await target.boundingBox();
    const box = inner && {
      x: inner.x - sides,
      y: inner.y - margin,
      width: inner.width + 2 * sides,
      height: inner.height + 2 * margin,
    };
    const bottom = (page.viewportSize()?.height ?? 0) - 24;
    // A janela é alta o bastante para nada rolar: rolando, o cabeçalho fixo cobriria o recorte.
    if (box === null || box.y + (height ?? box.height) > bottom) {
      throw new Error(`${name} não cabe inteiro na janela.`);
    }
    const clip = {
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(height ?? box.height),
    };
    await page.screenshot({ path: resolve(OUT, `${name}.png`), clip, ...still });
    console.log(`${name}: ${clip.width * 2} × ${clip.height * 2} px`);
  };
  const scene = (panel: Locator, season: string, hour: string, mood = 'peace') =>
    expect(panel.locator('.panorama .pan')).toHaveClass(
      new RegExp(`pan-${season} pan-${hour} pan-${mood}`),
    );
  /** O panorama sozinho, na largura em que o desenho foi feito: a página o mostra de borda a borda. */
  const panorama = async (
    name: string,
    season: string,
    light: string,
    hour: number,
    mood?: string,
  ) => {
    const { page, panel } = await visit('/#/feudo', 'Feudo', {
      hour,
      viewport: { width: 1548, height: 1000 },
    });
    await scene(panel, season, light, mood);
    // O botão de recolher fica por cima do desenho; a captura é só do desenho.
    await page.getByRole('button', { name: 'Panorama do feudo' }).evaluate((button) => {
      button.hidden = true;
    });
    await shoot(page, name, panel.locator('.panorama .pan'));
  };

  /**
   * Recorta um desenho do jogo, sem o fundo da tela: a cópia fica sozinha na janela, na largura
   * pedida. `inside` é a classe de que as tintas dele dependem.
   */
  const cutout = async (page: Page, name: string, html: string, width: number, inside = 'art') => {
    await page.evaluate(
      ([markup, size, around]) => {
        const box = document.createElement('div');
        box.id = 'recorte';
        box.className = around;
        box.innerHTML = markup;
        Object.assign(box.style, {
          position: 'absolute',
          inset: '0 auto auto 0',
          width: `${size}px`,
          height: 'auto',
          aspectRatio: 'auto',
          background: 'none',
        });
        const drawing = box.firstElementChild as SVGElement;
        Object.assign(drawing.style, {
          display: 'block',
          position: 'static',
          width: '100%',
          height: 'auto',
        });
        for (const child of [...document.body.children]) (child as HTMLElement).hidden = true;
        for (const child of [...document.body.children]) {
          (child as HTMLElement).style.setProperty('display', 'none', 'important');
        }
        document.documentElement.style.background = 'transparent';
        document.body.style.background = 'transparent';
        document.body.append(box);
      },
      [html, String(width), inside] as const,
    );
    const target = page.locator('#recorte > svg');
    await target.screenshot({ path: resolve(OUT, `${name}.png`), omitBackground: true, ...still });
    console.log(`${name}: recortado`);
  };

  /** Funda Pedra Alta pela porta da frente. */
  const found = async () => {
    const first = await visit('/', 'Boas-vindas');
    await first.panel.getByLabel('Como devemos chamar quem governa?').fill('Lia');
    await first.panel.getByRole('button', { name: 'Começar' }).click();
    await expect(first.page.getByRole('heading', { name: 'Pedra Alta', level: 1 })).toBeVisible();
    await control('quiet');
  };
  return { context, control, visit, comeBack, still, shoot, scene, panorama, cutout, found };
}

test('jogo: o feudo nas quatro estações, as cartas, os rostos, a encruzilhada e o mapa', async ({
  browser,
  request,
}) => {
  const world = await newWorld(browser, request);
  const { context, control, visit, comeBack, still, shoot, scene, panorama, cutout } = world;

  // Primavera do Ano 1: o feudo recém-fundado, pela porta da frente, ao amanhecer.
  await world.found();
  await panorama('jogo-panorama-primavera', 'spring', 'dawn', 6);

  // O mesmo feudo, crescido: uma carta na mesa, no tema claro.
  await control('estate', GROWN);
  await control('card', { cardId: 'springNews' });
  for (const [name, viewport] of [
    ['jogo-carta', { width: 1200, height: 1000 }],
    ['jogo-carta-estreito', { width: NARROW.width, height: 1800 }],
  ] as const) {
    const council = await visit('/#/conselho', 'Conselho', { light: true, viewport });
    const card = council.panel.getByRole('article', { name: 'A notícia da primavera' });
    await expect(card.locator('.card-scene svg')).toHaveCount(1);
    await shoot(council.page, name, card);
  }

  // A cena da carta que a página deixa responder.
  await control('estate', GROWN);
  await control('card', { cardId: 'woundedStranger' });
  const stranger = await visit('/#/conselho', 'Conselho', {
    light: true,
    viewport: { width: 1200, height: 1000 },
  });
  const road = stranger.panel
    .getByRole('article', { name: 'Estrangeira ferida' })
    .locator('.card-scene');
  await expect(road.locator('svg')).toHaveCount(1);
  await road.evaluate((box) => {
    Object.assign(box.style, { width: '360px', borderRadius: '0', boxShadow: 'none' });
  });
  await shoot(stranger.page, 'jogo-estrada', road);
  await control('estate', GROWN);

  // Edda foi acolhida no Ano 1. O motor traz a história de volta sozinho, e ela não tem prazo.
  await control('remember', { cardId: 'woundedStranger', optionId: 'shelter' });

  // Verão do Ano 3: a aba Feudo da abertura, com uma obra de verdade em andamento. Os dois anos
  // passam no motor, com os Cercos deles, e o porte do feudo é reposto no fim.
  await comeBack(2 * YEAR + 34.5 * DAY);
  // A equipe: os dois irmãos da carta e dois nomes da Taverna, um de cada classe.
  for (const hero of [
    { name: 'Edda', classId: 'warrior', gender: 'f', level: 4, traits: ['loyal'] },
    { name: 'Rolf', classId: 'archer', gender: 'm', level: 3, traits: ['prudent'] },
    { name: 'Leonor', classId: 'mage', gender: 'f', level: 3, traits: [] },
    { name: 'Egas', classId: 'cleric', gender: 'm', level: 2, traits: [] },
  ]) {
    await control('hero', hero);
  }
  for (const [name, viewport] of [
    ['jogo-lembranca', { width: 1200, height: 1400 }],
    ['jogo-lembranca-estreito', { width: NARROW.width, height: 2400 }],
  ] as const) {
    const council = await visit('/#/conselho', 'Conselho', { light: true, viewport });
    const story = council.panel.getByRole('article', { name: 'O homem da cicatriz' });
    await expect(story).toContainText('Uma lembrança do Ano 1');
    await expect(story.locator('.card-scene svg')).toHaveCount(1);
    await shoot(council.page, name, story);
  }
  const fief = await visit('/#/feudo', 'Feudo');
  await scene(fief.panel, 'summer', 'day');
  await fief.panel
    .getByRole('listitem')
    .filter({ hasText: 'Mina de Ouro Nv4' })
    .getByRole('button', { name: 'Melhorar' })
    .click();
  await expect(fief.panel.locator('.active-construction')).toContainText('Mina de Ouro');
  /**
   * A captura da abertura, larga ou estreita. Confere que o que o texto alternativo e a legenda
   * da página descrevem está mesmo à vista: se a tela mudar, isto falha e o texto é relido.
   */
  const opening = async (
    name: string,
    viewport: typeof WIDE,
    shown: (panel: Locator) => Locator[],
  ) => {
    const { page, panel } = await visit('/#/feudo', 'Feudo', { viewport });
    await scene(panel, 'summer', 'day');
    for (const piece of [
      panel.locator('.panorama .pan'),
      panel.getByRole('heading', { name: 'Pedra Alta', level: 1 }),
      panel.getByRole('table').first(),
      page.getByRole('contentinfo', { name: 'Barra de status' }),
      ...shown(panel),
    ]) {
      await expect(piece, `fora da captura ${name}: releia o texto dela`).toBeInViewport({
        ratio: 0.9,
      });
    }
    await page.mouse.move(8, 8);
    await page.screenshot({ path: resolve(OUT, `${name}.png`), ...still });
  };
  await opening('jogo-feudo', WIDE, (panel) => [
    panel.page().getByRole('tree', { name: 'Feudo' }).locator('[data-node="fief"]'),
    panel.locator('.active-construction'),
    panel.getByRole('heading', { name: /^Trabalhadores/ }),
  ]);
  await opening('jogo-feudo-estreito', NARROW, () => []);
  await panorama('jogo-panorama-verao', 'summer', 'day', 10);

  // O rosto de cada herói da equipe, recortado.
  for (const hero of ['Edda', 'Rolf', 'Leonor', 'Egas']) {
    const guild = await visit('/#/guilda', 'Guilda', { viewport: { width: 1480, height: 2600 } });
    const team = guild.panel.getByRole('list', { name: 'A equipe' });
    const face = team
      .getByRole('listitem')
      .filter({ hasText: `${hero} ·` })
      .locator('svg.portrait');
    await expect(face).toHaveCount(1);
    const markup = await face.evaluate((svg) => svg.outerHTML);
    await cutout(guild.page, `jogo-rosto-${hero.toLowerCase()}`, markup, 280);
  }

  // Os dois irmãos voltaram brigados: a história entre eles, com os dois retratos.
  await control('bond', { pair: ['Edda', 'Rolf'], mood: 'sour' });
  for (const [name, viewport] of [
    ['jogo-laco', { width: 1200, height: 1400 }],
    ['jogo-laco-estreito', { width: NARROW.width, height: 2400 }],
  ] as const) {
    const guild = await visit('/#/guilda', 'Guilda', { light: true, viewport });
    const story = guild.panel.getByRole('article', { name: 'De quem foi a culpa' });
    await expect(story).toContainText('Entre Edda e Rolf');
    await expect(story.locator('.portrait')).toHaveCount(2);
    await shoot(guild.page, name, story);
  }

  // Edda e Rolf na encruzilhada da Floresta Antiga, à espera da palavra do senhor.
  await control('crossroads');
  const fork = await visit('/#/guilda', 'Guilda', { viewport: { width: 1040, height: 2600 } });
  const crossroads = fork.panel.locator('article[data-crossroads]');
  await expect(crossroads).toContainText('A trilha se divide');
  await expect(crossroads).toContainText('Equilibrada');
  await expect(crossroads.locator('.card-scene svg')).toHaveCount(1);
  await shoot(fork.page, 'jogo-encruzilhada', crossroads);

  // O mapa: três postos de pé, dois com nome, e a equipe na estrada.
  await control('map', {
    outposts: [
      { hex: '-3,0', name: 'Vigia do Corvo' },
      { hex: '0,-2', name: 'Marco do Norte' },
      { hex: '2,1', name: null },
    ],
  });
  const map = await visit('/#/mapa', 'Mapa', { viewport: { width: 1400, height: 1200 } });
  await expect(map.page.locator('.hex-map-svg .map-art')).toBeVisible();
  await map.page.locator('g[data-hex="-3,0"]').click();
  await expect(map.page.locator('#hex-sheet-title')).toHaveText('Vigia do Corvo');
  await shoot(map.page, 'jogo-mapa', map.page.locator('.map-layout'));
  await shoot(map.page, 'jogo-mapa-estreito', map.page.locator('.hex-map-stage'));

  // Outono, ao entardecer.
  await comeBack(24 * DAY);
  await panorama('jogo-panorama-outono', 'autumn', 'dusk', 18);
  // De noite, sem a Horda à porta, uma raposa atravessa a ponte: a página a esconde aqui.
  await panorama('jogo-noite', 'autumn', 'night', 22);

  // Inverno: a Horda diante dos portões, depois da primeira onda.
  await comeBack(18 * DAY);
  await control('siege', { inMinutes: 90 });
  await control('advance', { ms: 1.52 * HOUR });
  await panorama('jogo-panorama-inverno', 'winter', 'night', 22, 'siege');

  // Modo discreto: a barra de status vira um contador.
  const quiet = await visit('/#/feudo', 'Feudo', { viewport: { width: 1280, height: 765 } });
  await quiet.page.keyboard.press('F1');
  await quiet.page.getByRole('combobox').fill('modo discreto');
  await quiet.page.keyboard.press('Enter');
  const status = quiet.page.getByRole('contentinfo', { name: 'Barra de status' });
  await expect(status).toHaveText(/^\s*\d\d:\d\d\s*Comandos\s*F1\s*$/);
  await quiet.page.mouse.move(8, 8);
  await status.screenshot({ path: resolve(OUT, 'jogo-discreto-barra.png'), ...still });
  await context.close();
});

/** O que o feudo já ergueu em cada estação do ano dos quadros: o porte de um primeiro ano sem pressa. */
const SEASONS_OF_GROWTH = [
  { villagers: 8, buildings: { townHall: 2, farm: 2, lumberMill: 2, housing: 2 } },
  { villagers: 14, buildings: { townHall: 3, housing: 4, granary: 3, tavern: 2, market: 1 } },
  {
    villagers: 22,
    buildings: { townHall: 5, farm: 4, housing: 6, guild: 2, watchtower: 2, palisade: 4 },
  },
  {
    villagers: 24,
    buildings: {
      townHall: 6,
      farm: 6,
      lumberMill: 5,
      quarry: 5,
      goldMine: 4,
      housing: 7,
      granary: 4,
      warehouse: 4,
      tavern: 2,
      watchtower: 3,
      smithy: 2,
      barracks: 5,
      palisade: 5,
    },
    workers: { farm: 18 },
    // Guarda bastante para atravessar o Cerco de pé.
    units: { spearman: 24, swordsman: 12, archer: 36 },
    post: 12,
  },
];

/** As legendas do jogo para cada momento, como a página as cita (packages/landing/index.html). */
const MOMENTS = {
  before: 'O campo está vazio.',
  sighted: 'A primeira onda está à vista da muralha.',
  beasts: 'A primeira onda recuou.',
  longNight: 'A nevasca esconde',
  victory: 'Amanheceu. O estandarte de Ulfrida Olho Pálido se afasta',
  slain: 'Amanheceu. O estandarte de Ulfrida Olho Pálido está caído',
  fall: 'O portão cedeu.',
} as const;

/**
 * Os sete momentos do Cerco, como a aba Exército os desenha. Cada desfecho é um mundo à parte, com a
 * mesma semente e a mesma história: o Cerco de verdade, com o chefe na última onda; o mesmo Cerco
 * sem ele; e o de um feudo que ficou sem tropa.
 */
const OUTCOMES = [
  { ending: 'slain', chief: true, defended: true },
  { ending: 'victory', chief: false, defended: true },
  { ending: 'fall', chief: true, defended: false },
] as const;

for (const { ending, chief, defended } of OUTCOMES) {
  test(`jogo: o Cerco até ${ending}`, async ({ browser, request }) => {
    const world = await newWorld(browser, request);
    const { context, control, visit, comeBack, shoot, cutout } = world;
    const moment = async (name: keyof typeof MOMENTS, hour = 22) => {
      for (const [suffix, viewport] of [
        ['', { width: 1548, height: 4600 }],
        ['-estreito', { width: NARROW.width, height: 4600 }],
      ] as const) {
        const army = await visit('/#/exercito', 'Exército', { viewport, hour });
        const figure = army.page.getByTestId('siege-scene');
        await expect(figure.locator('.siege-art')).toHaveAttribute('data-moment', name);
        await expect(figure.locator('figcaption')).toContainText(MOMENTS[name]);
        console.log(`  ${await figure.locator('figcaption').innerText()}`);
        await shoot(army.page, `jogo-cerco-${name}${suffix}`, figure.locator('.siege-frame'));
      }
    };
    await world.found();
    await control('estate', GROWN);
    await comeBack(2 * YEAR + 76.5 * DAY);
    await control('siege', { inMinutes: 90, chief });
    if (ending === 'slain') {
      await moment('before', 18);
      // O estandarte do rival, recortado da cena, à luz do dia.
      const army = await visit('/#/exercito', 'Exército', {
        viewport: { width: 1548, height: 4600 },
      });
      const [look, banner] = await army.page.locator('.siege-art').evaluate((art) => {
        const live = art.querySelector<SVGSVGElement>('svg:has(.siege-cloth)')!;
        const { x, y, width, height } = live.getBBox();
        live.setAttribute('viewBox', `${x - 2} ${y - 2} ${width + 4} ${height + 4}`);
        live.setAttribute('class', '');
        return [art.className, live.outerHTML] as const;
      });
      await cutout(army.page, 'jogo-estandarte', banner, 200, look);
      await control('advance', { ms: 0.75 * HOUR });
      await moment('sighted');
      await control('advance', { ms: 0.77 * HOUR });
      await moment('beasts');
      await control('advance', { ms: 1.2 * HOUR });
      await moment('longNight');
      await control('advance', { ms: 1.2 * HOUR });
    } else {
      if (!defended) {
        await control('estate', {
          units: { spearman: 0, swordsman: 0, archer: 0 },
          villagers: 12,
          post: 1,
        });
      }
      await control('advance', { ms: 4 * HOUR });
    }
    await moment(ending);
    await context.close();
  });
}

test('jogo: o sino, os anos com nome e os vizinhos', async ({ browser, request }) => {
  const world = await newWorld(browser, request);
  const { context, control, visit, comeBack, shoot, cutout } = world;
  await world.found();
  await control('estate', GROWN);
  /** Guarda o desenho achado na aba Reino, recortado na largura pedida. */
  const fromKingdom = async (name: string, drawing: string, width: number, inside?: string) => {
    const { page, panel } = await visit('/#/reino', 'Reino', {
      viewport: { width: 1480, height: 5000 },
    });
    const svg = panel.locator(drawing);
    await expect(svg).toHaveCount(1);
    const markup = await svg.evaluate((element) => element.outerHTML);
    // Os recortes do desenho são achados pelo `id`, e o original continua na página, escondido.
    const own = markup.replace(/( id="|url\(#)/g, '$1copia-');
    await cutout(page, name, own, width, inside);
  };
  // Outono do Ano 6: quatro anos já têm nome.
  await comeBack(5 * YEAR + 70 * DAY);
  await control('bell');
  await control('years', { lived: ['wolf', 'comet', 'river', 'weddings'], next: 'fair' });
  for (const year of ['wolf', 'comet', 'river', 'weddings']) {
    const medal = `.year-medal[data-year="${year}"] > svg`;
    await fromKingdom(`jogo-ano-${year}`, medal, 320, 'art year-medal');
  }

  // O lago na noite da primeira folha, na largura em que o desenho foi feito.
  for (const [name, viewport, width] of [
    ['jogo-sino', { width: 1900, height: 5000 }, 1200],
    ['jogo-sino-estreito', { width: NARROW.width, height: 5600 }, 400],
  ] as const) {
    const kingdom = await visit('/#/reino', 'Reino', { viewport, hour: 22 });
    const lake = kingdom.page.getByTestId('bell-lake');
    await expect(lake.locator('figcaption')).toContainText('embaixo delas há o vulto de um sino');
    const frame = lake.locator('.bell-frame');
    await frame.evaluate((box, size) => {
      const { style } = box as HTMLElement;
      style.width = `${size}px`;
      style.maxWidth = 'none';
    }, width);
    await expect(frame.locator('svg').first()).toBeVisible();
    await shoot(kingdom.page, name, frame);
  }

  // Os quatro vizinhos, no ano em que se apresentaram, e a briga entre dois deles.
  await control('neighbors', {
    letters: [
      ['fordToll', 'x'],
      ['stepsDinner', 'x'],
      ['silenceSlate', 'x'],
      ['halfWallAttack', 'x'],
      ['meetFordSteps', null],
    ],
  });
  for (const [name, face] of [
    ['perpetua', 'ford'],
    ['fradique', 'steps'],
    ['escolastica', 'silence'],
    ['hermogenes', 'halfWall'],
  ] as const) {
    await fromKingdom(`jogo-vizinho-${name}`, `.neighbor [data-face="${face}"] svg`, 280);
  }
  const council = await visit('/#/conselho', 'Conselho', {
    light: true,
    viewport: { width: 1200, height: 2400 },
  });
  const table = council.panel
    .getByRole('article', { name: 'A dívida que anda em círculo' })
    .locator('.card-scene');
  await expect(table.locator('svg')).toHaveCount(1);
  await table.evaluate((box) => {
    Object.assign(box.style, { width: '360px', borderRadius: '0', boxShadow: 'none' });
  });
  await shoot(council.page, 'jogo-briga', table);
  await context.close();
});

test('jogo: os ícones, cada um no traço dele', async ({ browser, request }) => {
  const world = await newWorld(browser, request);
  await world.found();
  const { page } = await world.visit('/#/feudo', 'Feudo', { light: true });
  const icons = Object.values(GAME_ICONS);
  // Uma folha só, em duas larguras: 19 por fileira no computador, 8 no celular.
  for (const [name, columns] of [
    ['jogo-icones', 19],
    ['jogo-icones-estreito', 8],
  ] as const) {
    const pitch = 44;
    const rows = Math.ceil(icons.length / columns);
    const sheet = icons
      .map(({ tint, art, turn }, index) => {
        // A última fileira fica no meio.
        const row = Math.floor(index / columns);
        const missing = row === rows - 1 ? rows * columns - icons.length : 0;
        const x = ((index % columns) + missing / 2) * pitch + 10;
        const pieces = art
          .split('|')
          .map((piece) => `<path class="gi-${piece[0]}" d="${piece.slice(1)}"/>`)
          .join('');
        return `<g class="gi gi-${tint}" transform="translate(${x} ${row * pitch + 10})"><g transform="rotate(${turn} 12 12)">${pieces}</g></g>`;
      })
      .join('');
    const width = columns * pitch;
    await world.cutout(
      page,
      name,
      `<svg viewBox="0 0 ${width} ${rows * pitch}">${sheet}</svg>`,
      width * 1.4,
      '',
    );
    await page.locator('#recorte').evaluate((box) => box.remove());
  }
  await world.context.close();
});

test('jogo: o ano em quatro quadros, na Crônica do Ano', async ({ browser, request }) => {
  const { context, control, visit, shoot, found } = await newWorld(browser, request);
  await found();
  // Cada estação termina pelos jobs do servidor: são eles que gravam o quadro dela.
  for (const [index, growth] of SEASONS_OF_GROWTH.entries()) {
    await control('estate', { ...growth, stock: GROWN.stock });
    await control('quiet');
    await control('advance', {
      ms: (index === 3 ? 12 : 24) * DAY + (index === 0 ? 2 * MINUTE : 0),
    });
    await control('jobs');
  }
  for (const [name, viewport] of [
    ['jogo-quadros', { width: 1100, height: 2400 }],
    ['jogo-quadros-estreito', { width: NARROW.width, height: 2600 }],
  ] as const) {
    const chronicle = await visit('/#/cronica', 'Crônica', { viewport });
    const wall = chronicle.panel.getByRole('region', { name: 'O ano em quatro quadros' });
    await expect(wall.locator('.pan-land')).toHaveCount(4);
    await expect(wall).not.toContainText('Faltava comida');
    // O feudo atravessa o Cerco de pé: o último quadro é o maior.
    await expect(wall).toContainText('Inverno Salão do Senhor Nv6');
    await shoot(chronicle.page, name, wall, { margin: 12 });
  }
  await context.close();
});

test('prévia do link: o título da abertura sobre a noite do Cerco, em 1200 × 630', async ({
  browser,
}) => {
  // A política de conteúdo da página barra estilos injetados; só aqui ela é contornada, para
  // compor a imagem com as letras, as cores e a captura que a página já tem.
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    bypassCSP: true,
    locale: 'pt-BR',
  });
  const page = await context.newPage();
  await page.goto(LANDING);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: /^Inverno/ }).click();
  await page.addStyleTag({
    content: `
      .skip-link, .year-nav, .topbar-cta, .opening-side, .year-note, .year-line, .manual,
      .season, .dawn, .colophon { display: none !important; }
      html, body { height: 630px; overflow: hidden; }
      .topbar { position: absolute; left: 0; right: 0; height: 76px; padding: 0 48px;
        border: 0; }
      .brand { font-size: 26px; gap: 14px; }
      .brand img { width: 38px; height: 38px; }
      .opening-text { display: block; max-width: none; margin: 0; padding: 76px 48px 0; }
      .opening .kicker { display: none; }
      .opening h1 { margin: 0; font-size: 92px; line-height: 0.92; }
      .year { position: absolute; left: 0; right: 0; top: 278px; height: 352px; overflow: hidden; }
      .views img { width: 1284px; max-width: none; height: 352px; margin-left: -42px; }
      .year-strip { display: none; }
    `,
  });
  const night = page.locator('.view[data-view="winter"] img');
  await expect(night).toBeVisible();
  await expect.poll(() => night.evaluate((image: HTMLImageElement) => image.complete)).toBe(true);
  await page.screenshot({
    path: resolve(ROOT, 'packages/landing/public/og.png'),
    clip: { x: 0, y: 0, width: 1200, height: 630 },
  });
  await context.close();
});
