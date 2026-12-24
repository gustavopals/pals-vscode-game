import { readFileSync } from 'node:fs';

import {
  type APIRequestContext,
  type BrowserContext,
  expect,
  type Page,
  type Request,
  type Response,
  test as base,
} from '@playwright/test';

import type { ViewState } from '../../packages/protocol/src/view';

export const API = `http://127.0.0.1:${process.env.E2E_API_PORT ?? 3100}`;
/** A semente dos feudos fundados com o conselho convocado: as mesmas cartas a cada execução. */
const COUNCIL_SEED = 'conselho-e2e';
export const HOUR = 3_600_000;
export const MINUTE = 60_000;

/**
 * O "mundo" de um teste: o servidor zerado, o relógio do servidor e o das páginas andando
 * juntos, e a lista do que deu errado no navegador.
 */
export type World = {
  /** Quanto o relógio já foi adiantado, em ms. */
  offsetMs: number;
  /** Erros de script e violações da política de conteúdo vistos em qualquer página. */
  problems: string[];
  /** Abre uma página com o relógio controlado, no instante atual do mundo. */
  open(context: BrowserContext, path?: string): Promise<Page>;
  /**
   * Adianta o servidor e as páginas dadas, e espera cada página terminar o ciclo de atualização
   * que o salto dispara. Sem essa espera, um segundo salto pegaria a leitura ainda em voo, o
   * que no tempo de verdade não acontece.
   *
   * Antes de saltar, espera as chamadas que cada página ainda tem em voo (a leitura dos eventos
   * que segue uma ordem, por exemplo: o resultado da ordem aparece na tela antes de ela
   * terminar). E só conta como ciclo o que a página pediu depois do salto: a resposta de uma
   * leitura anterior não diz que a página já viu o tempo passar, nem que renovou a sessão.
   */
  passTime(ms: number, ...pages: Page[]): Promise<void>;
  /** Como `passTime`, sem esperar o ciclo: para páginas sem sessão ou sem rede. */
  jump(ms: number, ...pages: Page[]): Promise<void>;
  /**
   * Convoca o Conselho: os feudos fundados daqui em diante recebem cartas (a primeira, 8 horas
   * depois da fundação no ritmo Normal) e nascem todos da mesma semente, para o sorteio tirar as
   * mesmas cartas a cada execução. Sem isto o conselho fica em recesso: os cenários que não são
   * sobre ele não dependem de qual carta saiu. Chame antes de fundar o feudo.
   */
  conveneCouncil(): void;
  /**
   * Solta os lobos: os feudos fundados daqui em diante recebem os uivos na hora 18 de jogo e a
   * incursão do roteiro na hora 30 (no ritmo Normal), e as incursões por Ameaça depois dela.
   * Sem isto a Horda fica calada: os cenários que não são sobre a incursão não perdem estoque,
   * braços nem moral para ela. Chame antes de fundar o feudo.
   */
  wolvesRoam(): void;
  /**
   * Põe um edifício do feudo em um nível, sem obra (`/__test/raise`): a Torre de Vigia ou a
   * Paliçada de pé antes da hora dos lobos, o Salão do Senhor no nível que libera a obra de
   * uma delas, ou a Taverna, que ganha os candidatos na leitura seguinte (o motor os sorteia
   * no primeiro avanço, como na inauguração).
   */
  raise(
    building:
      | 'watchtower'
      | 'palisade'
      | 'townHall'
      | 'warehouse'
      | 'tavern'
      | 'guild'
      | 'market'
      | 'smithy'
      | 'barracks'
      | 'chapel'
      | 'academy',
    level: number,
  ): Promise<void>;
  /**
   * Concede uma relíquia do catálogo ao feudo pela função `grantRelic` do motor (`/__test/relic`).
   */
  relic(
    relicId:
      | 'ancestralHorn'
      | 'oakHeart'
      | 'watchersEye'
      | 'ancientKingsSeal'
      | 'wolfBone'
      | 'hermitsLamp'
      | 'saltStone'
      | 'wintersCloak',
  ): Promise<void>;
  /**
   * Põe a equipe do feudo parada em uma encruzilhada, agora, sem depender da semente
   * (`/__test/crossroads`): a Guilda dos Aventureiros de pé e o primeiro herói que está no feudo
   * na encruzilhada da Floresta Antiga, com a Postura e o prazo pedidos (12 horas de relógio, se
   * nenhum for dado). O feudo precisa ter um herói. Daí em diante a escolha e o prazo são os do
   * motor.
   */
  crossroads(posture?: 'cautious' | 'balanced' | 'bold', expiresInMs?: number): Promise<void>;
  /**
   * Põe um herói no feudo, pronto, sem carta nem Taverna (`/__test/hero`): a equipe de um cenário
   * das expedições, com o nome, a classe e o nível pedidos, sem traço e sem item. Daí em diante
   * tudo o que acontece a ele é do motor.
   */
  hero(
    name: string,
    options?: { classId?: 'warrior' | 'archer' | 'mage' | 'cleric'; level?: number },
  ): Promise<void>;
  /**
   * Revela um destino ao feudo (`/__test/reveal`), pelo identificador dele: o que pede três
   * heróis ou uma classe entra na lista da Guilda sem as jornadas que o descobrem.
   */
  reveal(modelId: string): Promise<void>;
  /**
   * Ajusta a névoa de hexágonos já existentes no mapa (`/__test/map-fog`), para a aba Mapa ter
   * hexágonos explorados e ações vindas do motor sem esperar a revelação da V5E-T2.
   */
  mapFog(hexes: Record<string, 'unknown' | 'sighted' | 'explored' | 'claimed'>): Promise<void>;
  /**
   * Põe em cativeiro o herói com este nome, que está no feudo e pronto (`/__test/captive`): o
   * cenário do Resgate tem um cativo sem depender de um Desastre. Daí em diante é do motor.
   */
  captive(name: string): Promise<void>;
  /** Põe um item do conteúdo no arsenal do feudo (`/__test/item`), pelo nome interno dele. */
  item(defId: string, condition?: number): Promise<void>;
  /** Põe soldados no exército de todos os feudos (`/__test/soldiers`), sem passar pelo treino. */
  soldiers(
    units: Partial<Record<'spearman' | 'swordsman' | 'archer' | 'knight' | 'shieldbearer', number>>,
  ): Promise<void>;
  /**
   * Põe o estoque de um recurso de todos os feudos em um valor, em unidades (`/__test/stock`):
   * o ouro para contratar na Taverna ou a comida de um festival, sem jogar as horas que a Mina
   * leva para juntá-los. Daí em diante a produção, o consumo e o soldo são os do motor.
   */
  stock(resource: 'food' | 'wood' | 'stone' | 'iron' | 'gold', amount: number): Promise<void>;
  /**
   * Põe a Ameaça de todos os feudos em um valor (`/__test/threat`), para um cenário que precisa
   * de uma marca da Crônica cedo. Daí em diante a subida e as marcas são as do motor.
   */
  threat(level: number): Promise<void>;
  /**
   * Põe um Mestre sem edifício no feudo (`/__test/master`), pelo nome interno dele (`odo`,
   * `berta`): a alocação de um cenário sem depender da expedição que o acha. Daí em diante a
   * adaptação, o bônus e a conta da produção são os do motor.
   */
  master(masterId?: 'odo' | 'berta' | 'gil' | 'ximena'): Promise<void>;
  /**
   * Os feudos fundados daqui em diante nascem desta semente (o servidor de teste a aceita): é
   * como o desfecho de uma caravana é sempre o mesmo. `qa-10-32` é emboscada na primeira
   * caravana sem escolta, com a Torre em qualquer nível; `estrada-e2e`, nunca (o primeiro
   * sorteio dela, 99, passa de todas as chances). Chame antes de fundar o feudo.
   */
  seed(seed: string): void;
  /** Comanda o GitHub de mentira do servidor de teste. */
  github(action: string, data?: Record<string, unknown>): Promise<unknown>;
  control(path: string, data?: Record<string, unknown>): Promise<unknown>;
};

export const test = base.extend<{ world: World }>({
  world: [
    async ({ request }, use) => {
      const control = async (path: string, data: Record<string, unknown> = {}) => {
        const response = await request.post(`${API}/__test/${path}`, { data });
        expect(response.ok(), `controle ${path}`).toBe(true);
        return response.json() as Promise<unknown>;
      };
      await control('reset');
      let councilInSession = false;
      let customSeed: string | null = null;
      let wolvesRoaming = false;
      const watched = new WeakSet<BrowserContext>();
      /**
       * Fica entre a página e `POST /v1/games`. Com o conselho em recesso (o padrão), manda o
       * servidor adiar o sorteio do feudo recém-fundado antes de a resposta chegar à página; com
       * ele convocado, acrescenta a semente fixa ao pedido (o servidor de teste a aceita). Com a
       * Horda calada (o padrão), manda o servidor tirar os lobos do caminho, também antes de a
       * resposta chegar.
       */
      const watchFoundings = async (context: BrowserContext) => {
        if (watched.has(context)) {
          return;
        }
        watched.add(context);
        await context.route('**/v1/games', async (route) => {
          const request = route.request();
          if (request.method() !== 'POST') {
            await route.fallback();
            return;
          }
          const seed = customSeed ?? (councilInSession ? COUNCIL_SEED : null);
          const seeded =
            seed === null
              ? {}
              : {
                  postData: JSON.stringify({
                    ...(request.postDataJSON() as Record<string, unknown>),
                    seed,
                  }),
                };
          if (councilInSession && wolvesRoaming) {
            // Nada a mudar no feudo recém-fundado: o pedido segue, só com a semente.
            await route.continue(seeded);
            return;
          }
          const response = await route.fetch(seeded);
          if (response.ok()) {
            if (!councilInSession) {
              await control('council-recess');
            }
            if (!wolvesRoaming) {
              await control('horde-quiet');
            }
          }
          await route.fulfill({ response });
        });
      };
      const world: World = {
        offsetMs: 0,
        problems: [],
        control,
        conveneCouncil: () => {
          councilInSession = true;
        },
        wolvesRoam: () => {
          wolvesRoaming = true;
        },
        raise: async (building, level) => {
          await control('raise', { building, level });
        },
        relic: async (relicId) => {
          await control('relic', { relicId });
        },
        soldiers: async (units) => {
          await control('soldiers', { units });
        },
        stock: async (resource, amount) => {
          await control('stock', { resource, amount });
        },
        crossroads: async (posture = 'balanced', expiresInMs) => {
          await control('crossroads', {
            posture,
            ...(expiresInMs === undefined ? {} : { expiresInMs }),
          });
        },
        hero: async (name, options = {}) => {
          await control('hero', { name, ...options });
        },
        reveal: async (modelId) => {
          await control('reveal', { modelId });
        },
        mapFog: async (hexes) => {
          await control('map-fog', { hexes });
        },
        captive: async (name) => {
          const result = (await control('captive', { name })) as { placed: number };
          expect(result.placed, `${name} em cativeiro`).toBeGreaterThan(0);
        },
        item: async (defId, condition) => {
          await control('item', { defId, condition });
        },
        master: async (masterId = 'odo') => {
          await control('master', { masterId });
        },
        seed: (seed) => {
          customSeed = seed;
        },
        threat: async (level) => {
          await control('threat', { level });
        },
        github: (action, data = {}) => control('github', { action, ...data }),
        open: async (context, path = '/') => {
          await watchFoundings(context);
          const page = await context.newPage();
          watch(page, world.problems);
          inFlight(page);
          await page.clock.install({ time: new Date(Date.now() + world.offsetMs) });
          await page.goto(path);
          return page;
        },
        jump: async (ms, ...pages) => {
          await control('advance', { ms });
          world.offsetMs += ms;
          await Promise.all(pages.map((page) => page.clock.fastForward(ms)));
        },
        passTime: async (ms, ...pages) => {
          await Promise.all(pages.map((page) => atRest(page, 'antes do salto')));
          const cycles = pages.map(nextCycle);
          // Quem solta os lobos quer o ataque: um dia sem ordens fecharia os portões do Ano 1.
          if (wolvesRoaming) {
            await control('gates-off');
          }
          await control('advance', { ms });
          world.offsetMs += ms;
          // Daqui em diante o servidor já está no instante novo: o que a página pedir é do salto.
          for (const cycle of cycles) {
            cycle.arm();
          }
          await Promise.all(pages.map((page) => page.clock.fastForward(ms)));
          await Promise.all(cycles.map((cycle) => cycle.done));
          await Promise.all(pages.map((page) => atRest(page, 'depois do ciclo')));
        },
      };
      await use(world);
      // Nenhum teste termina com erro de script nem com recurso barrado pela política.
      expect(world.problems, 'erros no navegador').toEqual([]);
    },
    { auto: true },
  ],
});

/** Registra exceções não tratadas e violações de CSP. Respostas 4xx e rede caída são esperadas. */
function watch(page: Page, problems: string[]): void {
  page.on('pageerror', (error) => problems.push(`exceção: ${error.message}`));
  page.on('console', (message) => {
    const text = message.text();
    if (message.type() === 'error' && /Content Security Policy|Refused to/i.test(text)) {
      problems.push(`CSP: ${text}`);
    }
  });
}

/** As chamadas à API que cada página fez e que ainda não terminaram. */
const flights = new WeakMap<Page, Set<Request>>();

/** Passa a acompanhar as chamadas de uma página à API; devolve as que estão em voo. */
function inFlight(page: Page): Set<Request> {
  const known = flights.get(page);
  if (known !== undefined) {
    return known;
  }
  const pending = new Set<Request>();
  flights.set(page, pending);
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/v1/')) {
      pending.add(request);
    }
  });
  page.on('requestfinished', (request) => pending.delete(request));
  page.on('requestfailed', (request) => pending.delete(request));
  return pending;
}

/** Espera a página não ter chamada nenhuma à API em voo. */
async function atRest(page: Page, when: string): Promise<void> {
  const pending = inFlight(page);
  await expect
    .poll(() => [...pending].map((request) => `${request.method()} ${request.url()}`), {
      message: `chamadas em voo ${when}`,
      intervals: [5, 10, 25, 50, 100],
    })
    .toEqual([]);
}

/**
 * O ciclo de atualização que um salto dispara em uma página: ela lê a visão e, em seguida, os
 * eventos novos. Só conta o que a página pede depois de `arm()`, e a leitura dos eventos só
 * conta se foi pedida depois da leitura da visão. A resposta de uma leitura que já estava em voo
 * (a dos eventos que segue uma ordem) não é o ciclo: quem saísse daqui por ela encontraria a
 * página ainda com o access token antigo, que o salto fez vencer.
 */
function nextCycle(page: Page): { arm(): void; done: Promise<void> } {
  const views = new WeakSet<Request>();
  const events = new WeakSet<Request>();
  let armed = false;
  let viewAsked = false;
  let viewRead = false;
  let eventsRead = false;
  let finish = (): void => undefined;
  const onRequest = (request: Request) => {
    if (!armed) {
      return;
    }
    const path = new URL(request.url()).pathname;
    if (/\/games\/[^/]+\/view$/.test(path)) {
      views.add(request);
      viewAsked = true;
    } else if (viewAsked && /\/games\/[^/]+\/events$/.test(path)) {
      events.add(request);
    }
  };
  const onResponse = (response: Response) => {
    const request = response.request();
    if (views.has(request) && response.status() < 400) {
      // 200, ou 304 quando nada mudou. O 401 do token vencido não conta: a página renova a
      // sessão e pede de novo.
      viewRead = true;
    } else if (events.has(request) && response.ok()) {
      eventsRead = true;
    }
    if (viewRead && eventsRead) {
      finish();
    }
  };
  const done = new Promise<void>((resolve) => {
    finish = () => {
      page.off('request', onRequest);
      page.off('response', onResponse);
      resolve();
    };
  });
  page.on('request', onRequest);
  page.on('response', onResponse);
  return {
    arm: () => {
      armed = true;
    },
    done,
  };
}

export { expect };

/** O botão que funda o primeiro feudo, nas boas-vindas. */
export const startButton = (page: Page) =>
  page
    .getByRole('tabpanel', { name: 'Boas-vindas' })
    .getByRole('button', { name: 'Começar', exact: true });

/**
 * Clica em "Começar" e tira o ponteiro dali: parado no mesmo ponto, ele ficaria sobre um número
 * do feudo novo, e a faixa que o explica cobriria a barra de atividades.
 */
export async function start(page: Page) {
  await startButton(page).click();
  await page.mouse.move(0, 0);
}

/** Abre a dificuldade, o ritmo e o cenário, que as boas-vindas trazem resumidos em uma linha. */
export async function openChoices(page: Page) {
  const choices = page.getByRole('tabpanel', { name: 'Boas-vindas' }).locator('details.terms');
  await expect(choices).toBeVisible();
  if (!(await choices.evaluate((element) => (element as HTMLDetailsElement).open))) {
    await choices.locator('summary').click();
  }
  await expect(choices.getByRole('radiogroup', { name: 'Ritmo' })).toBeVisible();
}

/** Troca o ritmo antes de fundar o feudo. */
export async function choosePace(page: Page, pace: RegExp) {
  await openChoices(page);
  await page
    .getByRole('tabpanel', { name: 'Boas-vindas' })
    .getByRole('radiogroup', { name: 'Ritmo' })
    .getByRole('radio', { name: pace })
    .check();
}

/** "Começar" pela aba de boas-vindas: dois campos e um clique. */
export async function playNow(page: Page, name = 'Gustavo', settlement = 'Pedra Alta') {
  const welcome = page.getByRole('tabpanel', { name: 'Boas-vindas' });
  await welcome.getByLabel('Como devemos chamar quem governa?').fill(name);
  if (settlement !== 'Pedra Alta') {
    await welcome.getByLabel('Nome do feudo').fill(settlement);
  }
  await start(page);
  await expect(page.getByRole('heading', { name: settlement, level: 1 })).toBeVisible();
}

/** Abre a paleta com F1, digita e escolhe o primeiro resultado com Enter. */
export async function palette(page: Page, text: string) {
  await page.keyboard.press('F1');
  // Pelo nome: uma aba pode ter outras caixas de combinação (os `<select>` do Exército).
  const box = page.getByRole('combobox', { name: 'Paleta de comandos' });
  await expect(box).toBeFocused();
  await box.fill(text);
  await page.keyboard.press('Enter');
}

export const toasts = (page: Page) => page.getByRole('region', { name: 'Avisos' });
export const fief = (page: Page) => page.getByRole('tabpanel', { name: 'Feudo' });
export const tree = (page: Page) => page.getByRole('tree');

/**
 * As linhas da árvore com o nome ou a descrição cortados pela largura da barra lateral (o texto
 * passa da caixa dele, ou a caixa passa da linha): o que ficou de fora só se leria passando o
 * mouse. Devolve o `data-node` e o texto de cada uma.
 */
export const cutTreeRows = (page: Page) =>
  tree(page).evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>('.tree-label, .tree-description')]
      .filter((element) => {
        const row = element.closest<HTMLElement>('[data-node]');
        const box = element.getBoundingClientRect();
        const bounds = row?.getBoundingClientRect();
        return (
          element.scrollWidth > element.clientWidth + 1 ||
          (bounds !== undefined && box.right > bounds.right + 1)
        );
      })
      .map(
        (element) =>
          `${element.closest('[data-node]')?.getAttribute('data-node') ?? '?'}: ${element.textContent ?? ''}`,
      ),
  );
export const statusBar = (page: Page) => page.getByRole('contentinfo', { name: 'Barra de status' });

/** A linha de um recurso na tabela da aba Feudo. */
export const resourceRow = (page: Page, name: string) =>
  fief(page)
    .getByRole('table')
    .first()
    .getByRole('row', { name: new RegExp(`^${name}`) });

/** O estoque (número inteiro) de um recurso, lido da tabela. */
export async function stock(page: Page, name: string): Promise<number> {
  const text = await resourceRow(page, name).getByRole('cell').first().innerText();
  return Number(text.replace(/\./g, '').replace(',', '.'));
}

/** O que o navegador guardou do app. */
export const stored = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      Object.keys(localStorage)
        .filter((key) => key.startsWith('lords.'))
        .map((key) => [key, localStorage.getItem(key)]),
    ),
  );

// O que o servidor diz do Conselho e da Crônica: os testes leem dele a carta que está na mesa e
// os eventos da partida, e conferem que a tela mostra exatamente o que ele mandou.

export type CardOption = {
  id: string;
  label: string;
  affordable: boolean;
  locked: boolean;
  effectsText: string;
  hint: string;
};
export type Card = {
  instanceId: string;
  title: string;
  text: string;
  expiresInSeconds: number;
  defaultOptionId: string;
  defaultOptionLabel: string;
  expiryNote: string;
  /** A escolha que trouxe a carta, quando ela é a continuação de outra. */
  followsFrom: { title: string; optionLabel: string; text: string } | null;
  options: CardOption[];
};
export type ServerEvent = {
  seq: number;
  type: string;
  /** Instante do evento em tempo de jogo. */
  atMs: number;
  text: string;
  data: Record<string, string | number>;
};

/** As credenciais e a partida que a página guardou: para ler do servidor o que ela deve mostrar. */
export async function session(page: Page) {
  const saved = await stored(page);
  const tokens = JSON.parse(saved['lords.tokens'] ?? '{}') as { accessToken: string };
  const account = JSON.parse(saved['lords.account:self'] ?? '{}') as { gameId: string };
  return {
    url: `${API}/v1/games/${account.gameId}`,
    headers: { authorization: `Bearer ${tokens.accessToken}` },
  };
}

/** As cartas à espera, como o servidor as mostra agora. */
export async function pendingCards(page: Page, request: APIRequestContext): Promise<Card[]> {
  const { url, headers } = await session(page);
  const response = await request.get(`${url}/view`, { headers });
  expect(response.status(), 'leitura da visão').toBe(200);
  const body = (await response.json()) as { view: { council: { pending: Card[] } } };
  return body.view.council.pending;
}

/**
 * A Ameaça como o servidor a manda (GDD §8.2). Sem a Torre de Vigia a resposta só tem a frase da
 * névoa, a Torre e a defesa; o número, a tendência, as origens e os tiles só existem com ela.
 */
export type ServerThreat = {
  known: boolean;
  text: string;
  level?: number;
  max?: number;
  risePerDay?: number;
  nextLevel?: number;
  nextRiseInSeconds?: number;
  trend?: string;
  sources?: string[];
  tiles?: Array<{ id: string; label: string; active: boolean }>;
  incoming: unknown;
  watchtower: { building: string; level: number; text: string; next: string | null };
  defense: { palisadeLevel: number; text: string };
};

/** O corpo de `GET /view` do feudo da página, lido agora, na forma que quem chama espera. */
async function readView<View>(page: Page, request: APIRequestContext): Promise<View> {
  const { url, headers } = await session(page);
  const response = await request.get(`${url}/view`, { headers });
  expect(response.status(), 'leitura da visão').toBe(200);
  const body = (await response.json()) as { view: View };
  return body.view;
}

/** A visão inteira do feudo da página, como o servidor a manda agora. */
export const serverView = (page: Page, request: APIRequestContext) =>
  readView<ViewState>(page, request);

/** A Ameaça do feudo da página, como o servidor a mostra agora. */
export async function serverThreat(page: Page, request: APIRequestContext): Promise<ServerThreat> {
  return (await readView<{ threat: ServerThreat }>(page, request)).threat;
}

/** Todos os eventos da partida, na ordem em que aconteceram. */
export async function gameEvents(page: Page, request: APIRequestContext): Promise<ServerEvent[]> {
  const { url, headers } = await session(page);
  const events: ServerEvent[] = [];
  for (let after = 0, more = true; more;) {
    const response = await request.get(`${url}/events?after=${after}`, { headers });
    expect(response.status(), 'leitura dos eventos').toBe(200);
    const page = (await response.json()) as {
      events: ServerEvent[];
      lastSeq: number;
      hasMore: boolean;
    };
    events.push(...page.events);
    after = page.lastSeq;
    more = page.hasMore;
  }
  return events;
}

/** Os três temas do app (GDD §13.7). */
export const THEMES = ['dark', 'light', 'high-contrast'] as const;

/** Troca o tema pela preferência guardada e recarrega a página, como quem volta com outro tema. */
export async function applyTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.evaluate((chosen) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, theme: chosen }));
  }, theme);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

/** Contraste de todo texto visível contra o fundo que ele realmente tem (WCAG 2.x). */
export const lowContrast = (page: Page) =>
  page.evaluate(() => {
    type Rgb = [number, number, number, number];
    const parse = (value: string): Rgb => {
      const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
    };
    const over = (top: Rgb, bottom: Rgb): Rgb => [
      top[0] * top[3] + bottom[0] * (1 - top[3]),
      top[1] * top[3] + bottom[1] * (1 - top[3]),
      top[2] * top[3] + bottom[2] * (1 - top[3]),
      1,
    ];
    const luminance = ([r, g, b]: Rgb) => {
      const channel = (value: number) => {
        const unit = value / 255;
        return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const background = (element: Element): Rgb => {
      const layers: Rgb[] = [];
      for (let node: Element | null = element; node !== null; node = node.parentElement) {
        const color = parse(getComputedStyle(node).backgroundColor);
        if (color[3] > 0) {
          layers.push(color);
          if (color[3] === 1) {
            break;
          }
        }
      }
      return layers.reduceRight<Rgb>((below, layer) => over(layer, below), [255, 255, 255, 1]);
    };
    const failures: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const element = node.parentElement;
      const text = node.textContent?.trim() ?? '';
      if (element === null || text === '') {
        continue;
      }
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const disabled = element.closest(':disabled') !== null;
      if (
        disabled ||
        element.closest('.sr-only') !== null ||
        box.width === 0 ||
        box.height === 0 ||
        style.visibility === 'hidden'
      ) {
        continue;
      }
      const back = background(element);
      const fore = over(parse(style.color), back);
      const [light, dark] = [luminance(fore), luminance(back)].sort((a, b) => b - a) as [
        number,
        number,
      ];
      const ratio = (light + 0.05) / (dark + 0.05);
      if (ratio < 4.5) {
        failures.push(`${ratio.toFixed(2)} "${text.slice(0, 30)}" <${element.className}>`);
      }
    }
    return [...new Set(failures)];
  });

/** Quanto a página e o conteúdo da aba passam da largura da janela: zero é não transbordar. */
export const overflow = (page: Page) =>
  page.evaluate(() => {
    const content = document.querySelector('.editor-content');
    return {
      page: document.documentElement.scrollWidth - window.innerWidth,
      content: content === null ? 0 : content.scrollWidth - content.clientWidth,
    };
  });

/** A versão da raiz: os cenários conferem o que a tela mostra sem repetir o número a cada publicação. */
export const VERSION = (
  JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
    version: string;
  }
).version;
