import { resolve } from 'node:path';

import {
  type APIRequestContext,
  type Browser,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test';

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
  /** O panorama sozinho, na largura em que a página o mostra. */
  const panorama = async (
    name: string,
    season: string,
    light: string,
    hour: number,
    mood?: string,
  ) => {
    const { page, panel } = await visit('/#/feudo', 'Feudo', {
      hour,
      viewport: { width: 1260, height: 800 },
    });
    await scene(panel, season, light, mood);
    // O botão de recolher fica por cima do desenho; a captura é só do desenho.
    await page.getByRole('button', { name: 'Panorama do feudo' }).evaluate((button) => {
      button.hidden = true;
    });
    await shoot(page, name, panel.locator('.panorama .pan'));
  };

  /** Funda Pedra Alta pela porta da frente. */
  const found = async () => {
    const first = await visit('/', 'Boas-vindas');
    await first.panel.getByLabel('Como devemos chamar quem governa?').fill('Lia');
    await first.panel.getByRole('button', { name: 'Jogar agora' }).click();
    await expect(first.page.getByRole('heading', { name: 'Pedra Alta', level: 1 })).toBeVisible();
    await control('quiet');
  };
  return { context, control, visit, comeBack, still, shoot, scene, panorama, found };
}

test('jogo: o feudo nas quatro estações, as cartas, a equipe, a encruzilhada, o mapa, o rival e o Cerco', async ({
  browser,
  request,
}) => {
  const world = await newWorld(browser, request);
  const { context, control, visit, comeBack, still, shoot, scene, panorama } = world;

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

  // Os retratos, na lista da equipe.
  for (const [name, width] of [
    ['jogo-equipe', 1480],
    ['jogo-equipe-estreito', NARROW.width],
  ] as const) {
    const guild = await visit('/#/guilda', 'Guilda', { viewport: { width, height: 2600 } });
    const team = guild.panel.getByRole('list', { name: 'A equipe' });
    await expect(team.locator('svg.portrait')).toHaveCount(4);
    // Com folga: sem ela, as molduras e os botões encostariam na borda da imagem.
    await shoot(guild.page, name, team, { margin: 10 });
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
  const road = await visit('/#/guilda', 'Guilda', { viewport: { width: 1040, height: 2600 } });
  const crossroads = road.panel.locator('article[data-crossroads]');
  await expect(crossroads).toContainText('A trilha se divide');
  await expect(crossroads).toContainText('Equilibrada');
  await expect(crossroads.locator('.card-scene svg')).toHaveCount(1);
  await shoot(road.page, 'jogo-encruzilhada', crossroads);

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

  // Quem conduz a Horda, na aba Exército. O Cerco marcado vem antes dele: a janela é bem alta.
  for (const [name, width] of [
    ['jogo-rival', 1040],
    ['jogo-rival-estreito', NARROW.width],
  ] as const) {
    const army = await visit('/#/exercito', 'Exército', { viewport: { width, height: 4200 } });
    const rival = army.panel.locator('.warlord');
    await expect(rival.locator('.war-banner')).toHaveCount(1);
    // A legenda da página conta esta derrota.
    await expect(rival).toContainText('Da última vez, no Ano 2, Pedra Alta caiu.');
    await shoot(army.page, name, rival, { margin: 8 });
  }

  // Inverno: a Horda diante dos portões, depois da primeira onda; e o Cerco antes da última.
  await comeBack(18 * DAY);
  await control('siege', { inMinutes: 90 });
  await control('advance', { ms: 1.52 * HOUR });
  await panorama('jogo-panorama-inverno', 'winter', 'night', 22, 'siege');
  await control('advance', { ms: 1.2 * HOUR });
  for (const [name, viewport] of [
    ['jogo-cerco', { width: 1280, height: 4200 }],
    ['jogo-cerco-estreito', { width: NARROW.width, height: 4600 }],
  ] as const) {
    const army = await visit('/#/exercito', 'Exército', { viewport, hour: 22 });
    const siege = army.page.getByTestId('siege-panel');
    // A legenda da página conta este momento: a segunda onda passou, e a última se junta.
    await expect(siege.locator('.siege-art')).toHaveAttribute('data-moment', 'longNight');
    await expect(siege.locator('.siege-heading')).toContainText('A onda 3 chega em');
    await expect(siege.locator('.siege-wing-cracked')).toHaveCount(3);
    // Da cena ao relógio. Mais abaixo vêm os presságios, que contam o que há na Horda.
    const [panel, heading] = await Promise.all([
      siege.boundingBox(),
      siege.locator('.siege-heading').boundingBox(),
    ]);
    if (panel === null || heading === null) throw new Error('O Cerco mudou de disposição.');
    await shoot(army.page, name, siege, {
      height: heading.y + heading.height - panel.y - 1,
      sides: viewport.width < 720 ? 10 : 16,
    });
  }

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

test('prévia do link: o título do almanaque ao lado da captura do jogo, em 1200 × 630', async ({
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
  await page.addStyleTag({
    content: `
      .skip-link, .year-nav, .topbar-cta, .lede, .action, .phone-note, .screen figcaption,
      .manual, .season, .dawn, .colophon, .calendar a * { display: none !important; }
      html, body { height: 630px; overflow: hidden; }
      .topbar { position: absolute; left: 0; right: 0; height: 84px; padding: 0 56px;
        border: 0; }
      .brand { font-size: 28px; gap: 14px; }
      .brand img { width: 40px; height: 40px; }
      .opening { display: block; position: relative; max-width: none; height: 630px;
        margin: 0; padding: 118px 56px 0; }
      .opening-text { display: block; }
      .opening .kicker { font-size: 17px; }
      .opening h1 { max-width: 6.2em; margin-top: 18px; font-size: 84px; line-height: 0.95; }
      /* Só a aba Feudo, sem a árvore: assim o panorama cabe inteiro, com o castelo no meio. */
      .screen { position: absolute; left: 600px; top: 112px; width: 600px; height: 496px;
        margin: 0; overflow: hidden; box-shadow: -14px 14px 0 var(--vermilion); }
      .screen img { width: 900px; max-width: none; margin-left: -301px; border: 0;
        box-shadow: none; }
      .calendar { position: absolute; left: 0; right: 0; top: 608px; border: 0; }
      .calendar ol { grid-template-columns: repeat(4, 1fr); }
      .calendar a { height: 22px; padding: 0; }
    `,
  });
  await expect(page.locator('.screen img')).toBeVisible();
  await page.screenshot({
    path: resolve(ROOT, 'packages/landing/public/og.png'),
    clip: { x: 0, y: 0, width: 1200, height: 630 },
  });
  await context.close();
});
