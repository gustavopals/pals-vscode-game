import { expect, type Page, test } from '@playwright/test';

import { DEFAULT_SITE } from '../../packages/landing/src/site';

/**
 * A página de apresentação compilada, em um navegador de verdade. O que só um navegador prova:
 * a política de conteúdo valendo, as letras carregadas, a faixa do alto que acompanha a estação,
 * o teclado, o contraste do que foi desenhado e a página em larguras de celular.
 */

const GAME = DEFAULT_SITE.gameUrl;
const TITLE = 'O inverno vem aí. E traz catapulta.';
const SEASONS = [
  { id: 'primavera', season: 'spring', name: 'Primavera' },
  { id: 'verao', season: 'summer', name: 'Verão' },
  { id: 'outono', season: 'autumn', name: 'Outono' },
  { id: 'inverno', season: 'winter', name: 'Inverno' },
] as const;

/** Erros de script, recursos barrados pela política e pedidos a outras origens. */
function watch(page: Page) {
  const problems: string[] = [];
  const origins = new Set<string>();
  page.on('pageerror', (error) => problems.push(`exceção: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('requestfailed', (request) => problems.push(`falhou: ${request.url()}`));
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  return { problems, origins };
}

/** Passa pela página inteira para as imagens de carregamento tardio entrarem. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    window.scrollTo(0, 0);
  });
}

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

/** Põe o alto de uma estação logo abaixo da faixa presa e espera a faixa vestir a cor dela. */
async function goToSeason(page: Page, entry: (typeof SEASONS)[number]) {
  await page.evaluate((id) => {
    const section = document.getElementById(id);
    const bar = document.querySelector('.topbar');
    if (!section || !bar) throw new Error(`A página não tem #${id}.`);
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top - bar.getBoundingClientRect().height + 40);
  }, entry.id);
  await expect(page.locator('html')).toHaveAttribute('data-season', entry.season);
}

test.describe('primeira visita', () => {
  test('abre limpa: tudo desta origem, nada barrado, as letras carregadas', async ({
    page,
    baseURL,
  }) => {
    const { problems, origins } = watch(page);
    await page.goto('/');
    await scrollThrough(page);
    await page.evaluate(() => document.fonts.ready);

    expect([...origins]).toEqual([new URL(baseURL ?? '').origin]);
    expect(problems).toEqual([]);

    // Fraunces em pé e em itálico, e Instrument Sans.
    const loaded = await page.evaluate(() =>
      [...document.fonts]
        .filter((font) => font.status === 'loaded')
        .map((font) => `${font.family.replace(/['"]/g, '')} ${font.style}`),
    );
    expect(loaded.sort()).toEqual(['Fraunces italic', 'Fraunces normal', 'Instrument Sans normal']);

    const broken = await page.evaluate(() =>
      // As cenas guardadas (as outras estações, os outros momentos do Cerco) só vêm quando alguém as
      // pede; os testes de "o que se mexe" provam que chegam.
      [...document.images]
        // A cena da briga dos vizinhos não entra em tela estreita, e por isso nem é buscada.
        .filter((image) => image.getClientRects().length > 0 && image.naturalWidth === 0)
        .map((image) => image.src),
    );
    expect(broken).toEqual([]);
  });

  test('a política de conteúdo é estrita e barra o que for embutido', async ({ page }) => {
    await page.goto('/');
    const policy = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toMatch(/unsafe-inline|unsafe-eval|https?:|data:/);

    const ran = await page.evaluate(() => {
      const script = document.createElement('script');
      script.textContent = 'window.__embutido = true';
      document.head.append(script);
      const tag = document.createElement('style');
      tag.textContent = 'body { outline: 7px solid }';
      document.head.append(tag);
      return {
        script: '__embutido' in window,
        style: getComputedStyle(document.body).outlineWidth,
      };
    });
    expect(ran.script).toBe(false);
    expect(ran.style).not.toBe('7px');
  });

  test('o título avisa do inverno, na letra dos títulos, com a catapulta em itálico', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveTitle('Lords of the Guild: um ano inteiro para preparar um inverno');
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText(TITLE);
    expect(await title.evaluate((element) => getComputedStyle(element).fontFamily)).toContain(
      'Fraunces',
    );
    const threat = title.locator('em');
    await expect(threat).toHaveText('E traz catapulta.');
    expect(await threat.evaluate((element) => getComputedStyle(element).fontStyle)).toBe('italic');
    // O texto corrido é da outra família.
    expect(
      await page.locator('.lede').evaluate((element) => getComputedStyle(element).fontFamily),
    ).toContain('Instrument Sans');
  });

  test('"Jogar agora" está na primeira tela e leva ao jogo', async ({ page }) => {
    await page.goto('/');
    const play = page.getByRole('link', { name: 'Jogar agora' });
    await expect(play).toHaveCount(3);
    for (const link of await play.all()) await expect(link).toHaveAttribute('href', GAME);

    // O da faixa do alto e o da abertura cabem na primeira tela.
    const viewport = page.viewportSize();
    for (const link of [play.nth(0), play.nth(1)]) {
      const box = await link.boundingBox();
      expect(box).not.toBeNull();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(viewport?.height ?? 0);
    }

    // A faixa do alto acompanha a rolagem, com o mesmo botão.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = page.getByRole('banner');
    await expect(bar.getByRole('link', { name: 'Jogar agora' })).toBeInViewport();
    expect((await bar.boundingBox())?.y).toBe(0);
  });

  test('a página abre com uma captura real do jogo: larga no computador, estreita no celular', async ({
    page,
  }) => {
    await page.goto('/');
    const capture = page.getByRole('img', { name: /o panorama no verão/ });
    await expect(capture).toBeInViewport();
    expect(await capture.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(
      isPhone(page) ? 'jogo-panorama-verao-estreito' : 'jogo-panorama-verao-',
    );
    if (!isPhone(page)) {
      expect(await capture.evaluate((image: HTMLImageElement) => image.currentSrc)).not.toContain(
        'estreito',
      );
    }
  });
});

test.describe('o ano em quatro estações', () => {
  test('a faixa do alto leva a cada estação, e o título dela não some atrás dela', async ({
    page,
  }) => {
    test.skip(isPhone(page), 'no celular a faixa não traz as estações');
    await page.goto('/');
    const bar = page.getByRole('navigation', { name: 'As estações do ano' });

    for (const entry of SEASONS) {
      await bar.getByRole('link', { name: entry.name }).click();
      await expect(page).toHaveURL(new RegExp(`#${entry.id}$`));
      const section = page.locator(`#${entry.id}`);
      await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
      const [top, edge] = await Promise.all([
        section.evaluate((element) => element.getBoundingClientRect().top),
        page.locator('.topbar').evaluate((element) => element.getBoundingClientRect().bottom),
      ]);
      expect(top).toBeGreaterThanOrEqual(edge);
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  });

  test('a faixa do alto veste a estação que está sob ela, e volta ao papel fora delas', async ({
    page,
  }) => {
    await page.goto('/');
    const root = page.locator('html');
    const bar = page.locator('.topbar');
    const ground = () => bar.evaluate((element) => getComputedStyle(element).backgroundColor);
    await expect(root).not.toHaveAttribute('data-season');
    const paper = await ground();

    const seen = new Set([paper]);
    for (const entry of SEASONS) {
      await goToSeason(page, entry);
      // A cor da faixa é a do chão da estação; a transição acaba antes da medida.
      const expected = await page
        .locator(`#${entry.id}`)
        .evaluate((element) => getComputedStyle(element).backgroundColor);
      await expect.poll(ground).toBe(expected);
      seen.add(expected);
      if (!isPhone(page)) {
        const current = page.locator('.year-nav a[aria-current]');
        await expect(current).toHaveCount(1);
        await expect(current).toHaveText(entry.name);
      }
      expect(await lowContrast(page), `contraste com a faixa no ${entry.name}`).toEqual([]);
    }
    // Cinco chãos diferentes: o papel e as quatro estações.
    expect(seen.size).toBe(5);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(root).not.toHaveAttribute('data-season');
    await expect.poll(ground).toBe(paper);
  });

  test('no celular a faixa do alto não traz o índice; no computador, traz as quatro', async ({
    page,
  }) => {
    await page.goto('/');
    const links = page.getByRole('navigation', { name: 'As estações do ano' }).getByRole('link');
    if (isPhone(page)) {
      await expect(links).toHaveCount(0);
    } else {
      await expect(links).toHaveText(SEASONS.map((entry) => entry.name));
    }
  });

  test('nenhuma captura é desenhada maior do que tem nitidez para mostrar', async ({ page }) => {
    await page.goto('/');
    await scrollThrough(page);
    const shown = await page.locator('main img').evaluateAll((images) =>
      (images as HTMLImageElement[])
        .filter((image) => image.getClientRects().length > 0)
        .map((image) => ({
          source: image.currentSrc,
          natural: image.naturalWidth,
          drawn: image.getBoundingClientRect().width,
          cropped: getComputedStyle(image).objectFit === 'cover',
        })),
    );
    expect(shown.length).toBeGreaterThanOrEqual(17);
    for (const { source, natural, drawn, cropped } of shown) {
      expect(natural, source).toBeGreaterThan(0);
      if (cropped) continue;
      // Tela com letra: metade do arquivo, que sai em 2×. As cenas de borda a borda são só desenho
      // e aguentam até uma vez e meia menos que isso.
      const scene = /panorama|cerco|noite|estandarte|sino|ano-/.test(source);
      expect(drawn, source).toBeLessThanOrEqual(natural / (scene ? 1.3 : 2) + 1);
    }
    await expect(page.locator('.sheet, .face')).toHaveCount(4);
    await expect(page.locator('.units li')).toHaveCount(5);
    await expect(page.locator('.waves li')).toHaveCount(3);
  });

  test('sem JavaScript tudo aparece, e não sobra botão que não faz nada', async ({
    browser,
    baseURL,
  }, testInfo) => {
    const context = await browser.newContext({
      ...testInfo.project.use,
      baseURL,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TITLE);
    await expect(page.getByRole('link', { name: 'Jogar agora' }).first()).toHaveAttribute(
      'href',
      GAME,
    );
    // As quatro estações, as duas respostas da carta e os sete momentos do Cerco, em sequência.
    await expect(page.locator('.view:visible')).toHaveCount(4);
    await expect(page.locator('.card .reply:visible')).toHaveCount(2);
    await expect(page.locator('.moment:visible')).toHaveCount(7);
    // Depois do inverno: as duas notas da folha, os quatro anos já virados e as três sentenças.
    await expect(page.locator('.margin-note:visible')).toHaveCount(2);
    await expect(page.locator('.named-year:visible .year-told:visible')).toHaveCount(4);
    await expect(page.locator('.coin-front:visible')).toHaveCount(4);
    await expect(page.locator('.court .reply:visible')).toHaveCount(3);
    await expect(page.getByText('Ano de quê?').first()).toBeHidden();
    await expect(page.locator('button:visible')).toHaveCount(0);
    await expect(page.getByText('Aviso do vigia')).toBeHidden();
    expect(await lowContrast(page)).toEqual([]);
    await page.goto('/#inverno');
    await expect(page.locator('#inverno').getByRole('heading', { level: 2 })).toBeInViewport();
    await expect(page.locator('html')).not.toHaveAttribute('data-season');
    await context.close();
  });
});

test.describe('o que se mexe', () => {
  test('o panorama muda de estação ao toque, sem empurrar a página', async ({ page }) => {
    await page.goto('/');
    const height = () => page.evaluate(() => document.documentElement.scrollHeight);
    const before = await height();
    for (const entry of SEASONS) {
      const button = page.getByRole('button', { name: new RegExp(`^${entry.name}`) });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.year-strip [aria-pressed="true"]')).toHaveCount(1);
      const view = page.locator('.view:visible');
      await expect(view).toHaveCount(1);
      await expect(view).toHaveAttribute('data-view', entry.season);
      await expect
        .poll(() => view.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
    }
    expect(await height()).toBe(before);
  });

  test('a carta responde o que foi escolhido, e deixa mudar de ideia', async ({ page }) => {
    await page.goto('/');
    const replies = page.locator('.card .reply:visible');
    await expect(replies).toHaveCount(0);
    await page.getByRole('button', { name: /^Acolher a estrangeira/ }).click();
    await expect(replies).toHaveCount(1);
    await expect(replies).toContainText('Edda jurou a espada ao feudo que a acolheu.');
    await expect(page.locator('.reply-coda')).toBeVisible();
    expect(await lowContrast(page)).toEqual([]);
    await page.getByRole('button', { name: /^Cuidar e deixar partir/ }).click();
    await expect(replies).toHaveCount(1);
    await expect(replies).toContainText('à frente de três mulas carregadas.');
  });

  test('o Cerco vai pelo teclado, momento a momento, até os três fins', async ({ page }) => {
    await page.goto('/');
    const moment = page.locator('.moment:visible');
    await expect(moment).toHaveCount(1);
    await page.getByRole('button', { name: 'Esperar a noite' }).focus();
    const steps = [
      ['sighted', 'next,ahead,ahead'],
      ['beasts', 'past,next,ahead'],
      ['longNight', 'past,past,next'],
      ['victory', 'past,past,past'],
    ] as const;
    for (const [name, waves] of steps) {
      await page.keyboard.press('Enter');
      await expect(moment).toHaveAttribute('data-moment', name);
      // O foco segue para o botão da cena nova, e a cena dela carrega.
      await expect(moment.locator('button').first()).toBeFocused();
      const states = await page
        .locator('.waves li')
        .evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.state));
      expect(states.join()).toBe(waves);
      await expect
        .poll(() => moment.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
      expect(await lowContrast(page), name).toEqual([]);
    }
    for (const [button, name] of [
      ['Ulfrida cai', 'slain'],
      ['O portão cede', 'fall'],
    ] as const) {
      await page.getByRole('button', { name: 'Ver outro fim' }).click();
      await page.getByRole('button', { name: button }).click();
      await expect(moment).toHaveAttribute('data-moment', name);
    }
    await page.getByRole('button', { name: 'Recomeçar o Cerco' }).click();
    await expect(moment).toHaveAttribute('data-moment', 'before');
  });

  test('a folha do sino guarda a nota escolhida na margem', async ({ page }) => {
    await page.goto('/');
    const notes = page.locator('.margin-note:visible');
    await expect(notes).toHaveCount(0);
    await page.getByRole('button', { name: 'Dizer que foi um sapo' }).click();
    await expect(notes).toHaveText(/Sapo grande\.\s*$/);
    await page.getByRole('button', { name: 'Abrir um caderno' }).click();
    await expect(notes).toHaveText(/Botas do vigia: pagar\.\s*$/);
  });

  test('o ano só diz o nome depois de virado, pelo teclado, e a página não sai do lugar', async ({
    page,
  }) => {
    await page.goto('/');
    const year = page.locator('.named-year:visible');
    const turn = page.locator('.turn');
    const height = () => page.evaluate(() => document.documentElement.scrollHeight);
    const before = await height();
    await turn.focus();
    for (const name of [
      'Ano do Lobo',
      'Ano dos Casamentos',
      'Ano do Rio Alto',
      'Ano do Cometa',
      'Ano do Lobo',
    ]) {
      await expect(year).toHaveCount(1);
      await expect(year.getByText('Ano de quê?')).toBeVisible();
      await expect(year.getByText(name, { exact: true })).toBeHidden();
      // Quem ouve a página também não sabe antes da hora.
      await expect(year.getByRole('img')).toHaveCount(0);
      await expect(turn).toHaveText('Virar o ano');
      await page.keyboard.press('Enter');
      await expect(year.getByText(name, { exact: true })).toBeVisible();
      await expect(year.getByRole('img', { name: new RegExp(name) })).toBeVisible();
      await expect
        .poll(() => year.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
      expect(await lowContrast(page), name).toEqual([]);
      expect(await height(), name).toBe(before);
      await expect(turn).toBeFocused();
      await page.keyboard.press('Enter');
    }
  });

  test('a briga dos vizinhos aceita três sentenças, e cada um reage à sua', async ({ page }) => {
    await page.goto('/');
    const court = page.locator('.court');
    const reply = court.locator('.reply:visible');
    await expect(reply).toHaveCount(0);
    await expect(court.getByText('Falta a sentença.')).toBeVisible();
    for (const [verdict, vau, degraus, line] of [
      [/^Dar razão a Dona Perpétua/, 'agrada', 'ofende', 'para pagar a sentença.'],
      [/^Servir sopa/, 'agrada', 'agrada', 'Na quarta, deviam os dois a nós.'],
      [/^Dar razão ao Barão/, 'ofende', 'agrada', 'o papel era emprestado.'],
    ] as const) {
      const button = court.getByRole('button', { name: verdict });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(reply).toHaveCount(1);
      await expect(reply).toContainText(`A Casa do Vau se ${vau}.`);
      await expect(reply).toContainText(`A Casa dos Cem Degraus se ${degraus}.`);
      await expect(reply).toContainText(line);
      expect(await lowContrast(page)).toEqual([]);
    }
    await expect(court.getByText('Falta a sentença.')).toBeHidden();
  });

  test('os três escondidos contam os que faltam, em qualquer ordem', async ({ page }) => {
    await page.goto('/');
    const lines = [
      ['Olhar de perto a aldeia na neve', 'O guarda de neve.', 'Faltam 2.'],
      ['Olhar de perto o tapete da lareira', 'O gato.', 'Falta um.'],
      ['Olhar de perto a ponte', 'A raposa.', 'Os três!'],
    ] as const;
    for (const [spot, found, missing] of lines) {
      const button = page.getByRole('button', { name: spot });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      const box = await button.boundingBox();
      // Alvo de dedo, em qualquer tela.
      expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
      const line = page.locator('.found').filter({ hasText: found });
      await expect(line).toBeVisible();
      await expect(line).toContainText(missing);
    }
  });
});

test.describe('em qualquer tela', () => {
  test('nenhuma largura, de 320 a 1920 px, faz a página rolar de lado', async ({ page }) => {
    test.skip(isPhone(page), 'as larguras são trocadas no projeto de computador');
    for (const width of [320, 360, 412, 480, 600, 767, 768, 832, 1023, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `sobra horizontal a ${width} px`).toBe(0);
      // Nada desenhado passa da borda: nem título, nem tira de citação, nem captura.
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll('main *, .topbar *')]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width > 0 && (box.right > window.innerWidth + 0.5 || box.left < -0.5);
          })
          .map((element) => `${element.tagName}.${element.className}`),
      );
      expect(wide, `passa da borda a ${width} px`).toEqual([]);
      // A faixa do alto cabe em uma linha, com a marca e o botão inteiros.
      const bar = await page.evaluate(() => {
        const brand = document.querySelector('.brand')?.getBoundingClientRect();
        const play = document.querySelector('.topbar-cta')?.getBoundingClientRect();
        return { gap: (play?.left ?? 0) - (brand?.right ?? 0), height: play?.height ?? 0 };
      });
      expect(bar.gap, `marca e botão se cobrem a ${width} px`).toBeGreaterThan(0);
      expect(bar.height, `botão quebrado em duas linhas a ${width} px`).toBeLessThan(44);
    }
  });

  test('tudo o que se lê tem contraste de leitura', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(await lowContrast(page)).toEqual([]);
  });

  test('pelo teclado: foco sempre visível e nunca escondido atrás da faixa do alto', async ({
    page,
  }) => {
    await page.goto('/');
    const stops: string[] = [];
    for (let index = 0; index < 45; index += 1) {
      await page.keyboard.press('Tab');
      // A rolagem até o elemento com foco termina antes da medida.
      await page.waitForTimeout(50);
      const stop = await page.evaluate(() => {
        const element = document.activeElement;
        // O Tab deu a volta: saiu da página ou chegou a um elemento já visitado.
        if (!element || element === document.body || element.hasAttribute('data-visited')) {
          return null;
        }
        element.setAttribute('data-visited', '');
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const bar = document.querySelector('.topbar')?.getBoundingClientRect();
        return {
          name: (element.getAttribute('aria-label') ?? element.textContent ?? '')
            .replace(/\s+/g, ' ')
            .trim(),
          visible: element.matches(':focus-visible'),
          outline: `${style.outlineStyle} ${style.outlineWidth}`,
          underBar:
            !element.closest('.topbar') &&
            !element.classList.contains('skip-link') &&
            bar !== undefined &&
            box.top < bar.bottom,
        };
      });
      if (stop === null) break;
      stops.push(stop.name);
      expect(stop.visible, `${stop.name}: foco visível`).toBe(true);
      expect(stop.outline, `${stop.name}: anel de foco`).toMatch(/^solid [3-9]px$/);
      expect(stop.underBar, `${stop.name}: escondido atrás da faixa do alto`).toBe(false);
    }
    // No computador a faixa do alto traz as quatro estações; no celular, só o botão.
    expect(stops).toEqual([
      'Pular para o conteúdo',
      ...(isPhone(page) ? [] : SEASONS.map((entry) => entry.name)),
      'Jogar agora',
      'Jogar agora',
      // A tira das estações, a carta, os escondidos e o Cerco: tudo o que se toca, na ordem da leitura.
      'Primavera Um salão de madeira, poucas casas e muita opinião.',
      'Verão Trigo alto, cofre cheio. Ninguém fala em neve.',
      'Outono Bonito, não é? É o último aviso.',
      'Inverno Bem que eu avisei da catapulta.',
      'Acolher a estrangeira Uma espada leal fica no feudo, e toda espada cobra soldo.',
      'Cuidar e deixar partir Ela paga o cuidado em moedas, e diz que o irmão virá agradecer.',
      'Olhar de perto o tapete da lareira',
      'Olhar de perto a ponte',
      'Esperar a noite',
      'Olhar de perto a aldeia na neve',
      'Abrir um caderno',
      'Dizer que foi um sapo',
      'Virar o ano',
      'Dar razão a Dona Perpétua Ela já traz a conta feita, com a nossa parte.',
      'Servir sopa até esquecerem Ninguém briga por ouro com a colher na boca.',
      'Dar razão ao Barão Ninguém nunca lhe deu razão. Vale só para ver a cara.',
      'Jogar agora',
      'licenças',
    ]);
  });

  test('"Pular para o conteúdo" aparece com o foco e leva ao conteúdo', async ({ page }) => {
    await page.goto('/');
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
    await expect(skip).not.toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#conteudo$/);
  });
});

test.describe('com menos movimento', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nem o botão, nem a faixa do alto, nem o emblema, nem os vizinhos têm transição', async ({
    page,
  }) => {
    await page.goto('/');
    for (const selector of ['.cta', '.topbar', '.coin', '.party picture']) {
      const duration = await page
        .locator(selector)
        .first()
        .evaluate((element) => getComputedStyle(element).transitionDuration);
      expect(duration, selector).toMatch(/^0s(, 0s)*$/);
    }
  });
});

test.describe('o resto do site', () => {
  test('a página de caminho errado oferece a volta e o jogo', async ({ page }) => {
    const { problems } = watch(page);
    await page.goto('/404.html');
    await expect(page).toHaveTitle(/esta página não consta do almanaque/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Esta página não consta do almanaque.',
    );
    await expect(page.getByRole('link', { name: 'Jogar agora' })).toHaveAttribute('href', GAME);
    expect(await lowContrast(page)).toEqual([]);
    await page.getByRole('link', { name: 'Voltar ao começo' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TITLE);
    expect(problems).toEqual([]);
  });

  test('a prévia do link aponta para uma imagem de 1200 × 630 que existe', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    const meta = (property: string) =>
      page.locator(`meta[property="${property}"]`).getAttribute('content');
    expect(await meta('og:title')).toBe(TITLE);
    expect(await meta('og:url')).toBe(`${DEFAULT_SITE.siteUrl}/`);
    expect(await meta('og:image')).toBe(`${DEFAULT_SITE.siteUrl}/og.png`);

    const image = await request.get('/og.png');
    expect(image.ok()).toBe(true);
    expect(image.headers()['content-type']).toBe('image/png');
    // Largura e altura ficam no cabeçalho IHDR do PNG, nos bytes 16 a 23.
    const bytes = await image.body();
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test('robots.txt e as licenças das letras são servidos', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toBe('User-agent: *\nAllow: /\n');
    const licenses = await request.get('/licencas.txt');
    const text = await licenses.text();
    expect(text).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(text).toContain('The Fraunces Project Authors');
    expect(text).toContain('The Instrument Sans Project Authors');
  });

  test('capturas da página inteira, para olhos humanos', async ({ page }, testInfo) => {
    await page.goto('/');
    await scrollThrough(page);
    await page.evaluate(() => document.fonts.ready);
    // A faixa presa no alto e as colunas presas das estações apareceriam no meio da captura
    // da página inteira: sem a marca de estação a faixa fica em papel, no alto.
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-season');
      document.querySelector('.topbar')?.setAttribute('hidden', '');
    });
    const image = await page.screenshot({
      fullPage: true,
      animations: 'disabled',
      path: testInfo.outputPath(`pagina-${testInfo.project.name}.png`),
    });
    await testInfo.attach(`pagina-${testInfo.project.name}.png`, {
      body: image,
      contentType: 'image/png',
    });
  });
});

/**
 * Todo texto visível com contraste abaixo do mínimo contra o fundo que está de fato atrás
 * dele: 4,5:1, ou 3:1 para letra grande (24 px, ou 18,66 px em negrito). Fundos com
 * transparência são compostos subindo pelos ancestrais.
 */
function lowContrast(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    // A faixa troca de cor aos poucos com a estação: vale a cor em que ela para, não a do caminho.
    for (const change of document.getAnimations()) {
      if (change instanceof CSSTransition) change.finish();
    }
    type Rgba = [number, number, number, number];
    const parse = (value: string): Rgba => {
      const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
    };
    const over = (top: Rgba, bottom: Rgba): Rgba => {
      const alpha = top[3] + bottom[3] * (1 - top[3]);
      if (alpha === 0) return [0, 0, 0, 0];
      const mix = (index: 0 | 1 | 2) =>
        (top[index] * top[3] + bottom[index] * bottom[3] * (1 - top[3])) / alpha;
      return [mix(0), mix(1), mix(2), alpha];
    };
    const luminance = ([red, green, blue]: Rgba) => {
      const channel = (value: number) => {
        const unit = value / 255;
        return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
    };
    const background = (element: Element): Rgba => {
      let color: Rgba = [0, 0, 0, 0];
      for (let node: Element | null = element; node && color[3] < 1; node = node.parentElement) {
        color = over(color, parse(getComputedStyle(node).backgroundColor));
      }
      return over(color, [255, 255, 255, 1]);
    };

    const failures: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      const content = (node.textContent ?? '').trim();
      if (!element || content === '' || element.closest('.sr-only')) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || element.getClientRects().length === 0) continue;
      const text = over(parse(style.color), background(element));
      const [lighter, darker] = [luminance(text), luminance(background(element))].sort(
        (a, b) => b - a,
      );
      const ratio = ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
      const size = parseFloat(style.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) {
        failures.push(`${ratio.toFixed(2)}:1 em "${content.slice(0, 40)}"`);
      }
    }
    return failures;
  });
}
