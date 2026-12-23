import {
  type CreateGameRequest,
  DifficultySchema,
  GameSeedSchema,
  PaceTimeScaleSchema,
  ScenarioSchema,
} from '@lotg/protocol';

import { stripControl } from '../ui/format';

/** As abas da área central. */
export const ROUTES = [
  'welcome',
  'today',
  'fief',
  'council',
  'guild',
  'market',
  'army',
  'map',
  'academy',
  'chronicle',
  'kingdom',
  'settings',
  'news',
  'about',
] as const;
export type Route = (typeof ROUTES)[number];

/** Abas que só existem com um feudo aberto. */
export const GAME_ROUTES: readonly Route[] = [
  'today',
  'fief',
  'council',
  'guild',
  'market',
  'army',
  'map',
  'academy',
  'chronicle',
];
/** Abas que o jogador abre e fecha; as outras estão sempre lá. */
/** O Reino (estatísticas e ranking, ADR 0021) é da conta, e não do feudo: abre também sem um. */
export const CLOSABLE_ROUTES: readonly Route[] = [
  'chronicle',
  'kingdom',
  'settings',
  'news',
  'about',
];

const PATHS: Record<Route, string> = {
  welcome: 'boas-vindas',
  today: 'hoje',
  fief: 'feudo',
  council: 'conselho',
  guild: 'guilda',
  market: 'mercado',
  army: 'exercito',
  map: 'mapa',
  academy: 'academia',
  chronicle: 'cronica',
  kingdom: 'reino',
  settings: 'preferencias',
  news: 'novidades',
  about: 'sobre',
};

export const ROUTE_LABELS: Record<Route, string> = {
  welcome: 'Boas-vindas',
  today: 'Hoje',
  fief: 'Feudo',
  council: 'Conselho',
  guild: 'Guilda',
  market: 'Mercado',
  army: 'Exército',
  map: 'Mapa',
  academy: 'Academia',
  chronicle: 'Crônica',
  kingdom: 'Reino',
  settings: 'Preferências',
  news: 'Novidades',
  about: 'Sobre',
};

export const ROUTE_ICONS: Record<Route, string> = {
  welcome: 'home',
  today: 'calendar',
  fief: 'shield',
  council: 'law',
  guild: 'compass',
  market: 'tag',
  army: 'organization',
  map: 'map',
  academy: 'mortar-board',
  chronicle: 'book',
  kingdom: 'graph',
  settings: 'gear',
  news: 'megaphone',
  about: 'info',
};

/** `#/feudo` para a aba Feudo: o botão "voltar" e o recarregar da página funcionam. */
export function formatHash(route: Route): string {
  return `#/${PATHS[route]}`;
}

/** O que o link do resultado do ano leva além da semente: a prova inteira. */
export type NewGameLinkChoice = {
  pace?: NonNullable<CreateGameRequest['timeScale']> | null | undefined;
  difficulty?: string | null | undefined;
  scenario?: string | null | undefined;
};

/**
 * `#/nova?seed=…&pace=3&difficulty=lord&scenario=standard`: abre a criação de partida com tudo
 * preenchido. Só a semente, como nos links da v0.5, continua valendo.
 */
export function formatNewGameHash(seed?: string | null, choice: NewGameLinkChoice = {}): string {
  const params: string[] = [];
  const trimmed = seed?.trim();
  if (trimmed) {
    params.push(`seed=${encodeURIComponent(trimmed)}`);
  }
  if (choice.pace !== undefined && choice.pace !== null) {
    params.push(`pace=${choice.pace}`);
  }
  if (choice.difficulty !== undefined && choice.difficulty !== null) {
    params.push(`difficulty=${encodeURIComponent(choice.difficulty)}`);
  }
  if (choice.scenario !== undefined && choice.scenario !== null) {
    params.push(`scenario=${encodeURIComponent(choice.scenario)}`);
  }
  return params.length === 0 ? '#/nova' : `#/nova?${params.join('&')}`;
}

export type ParsedHash =
  | { kind: 'route'; route: Route }
  | {
      kind: 'newGame';
      /** A semente do link; `null` sem ela ou se for inválida. */
      seed: string | null;
      pace: number | null;
      difficulty: NonNullable<CreateGameRequest['difficulty']> | null;
      scenario: NonNullable<CreateGameRequest['scenario']> | null;
      /** O que o link trouxe e o app ignorou, em frases para o jogador ler. */
      warnings: string[];
    };

/** O pedaço de um valor do link que cabe numa frase: sem controle, até 24 caracteres. */
function quoted(value: string): string {
  const clean = stripControl(value);
  return `“${clean.length > 24 ? `${clean.slice(0, 24)}…` : clean}”`;
}

/**
 * Lê o endereço da barra (`#/feudo`, `#/nova?seed=…`). Devolve `null` para caminhos
 * desconhecidos. Em `#/nova` cada parâmetro é validado contra o protocolo: o inválido ou
 * desconhecido é ignorado e vira um aviso, nunca um erro. Vale a primeira ocorrência de cada um.
 */
export function parseHashTarget(hash: string): ParsedHash | null {
  const raw = hash.replace(/^#\/?/, '');
  const queryIndex = raw.indexOf('?');
  const path = (queryIndex === -1 ? raw : raw.slice(0, queryIndex)).replace(/\/+$/, '');
  if (path === 'nova') {
    const query = queryIndex === -1 ? '' : raw.slice(queryIndex + 1);
    const params = new URLSearchParams(query);
    const warnings: string[] = [];
    const first = (name: string) => params.get(name);

    const seedParam = first('seed');
    let seed: string | null = null;
    if (seedParam !== null && seedParam.trim() !== '') {
      const parsed = GameSeedSchema.safeParse(seedParam);
      seed = parsed.success ? parsed.data : null;
      if (!parsed.success) {
        warnings.push('A semente do link é inválida e foi ignorada.');
      }
    }

    const paceParam = first('pace');
    let pace: number | null = null;
    if (paceParam !== null) {
      const parsed = PaceTimeScaleSchema.safeParse(
        /^\d+(\.\d+)?$/.test(paceParam) ? Number(paceParam) : Number.NaN,
      );
      if (parsed.success && Number.isFinite(parsed.data)) {
        pace = parsed.data;
      } else {
        warnings.push(`O link trouxe um ritmo inválido (${quoted(paceParam)}); ele foi ignorado.`);
      }
    }

    const difficultyParam = first('difficulty');
    let difficulty: NonNullable<CreateGameRequest['difficulty']> | null = null;
    if (difficultyParam !== null) {
      const parsed = DifficultySchema.safeParse(difficultyParam);
      if (parsed.success) {
        difficulty = parsed.data;
      } else {
        warnings.push(
          `O link trouxe uma dificuldade desconhecida (${quoted(difficultyParam)}); ela foi ignorada.`,
        );
      }
    }

    const scenarioParam = first('scenario');
    let scenario: NonNullable<CreateGameRequest['scenario']> | null = null;
    if (scenarioParam !== null) {
      const parsed = ScenarioSchema.safeParse(scenarioParam);
      if (parsed.success) {
        scenario = parsed.data;
      } else {
        warnings.push(
          `O link trouxe um cenário desconhecido (${quoted(scenarioParam)}); ele foi ignorado.`,
        );
      }
    }

    const known = new Set(['seed', 'pace', 'difficulty', 'scenario']);
    const unknown = [...new Set(params.keys())].filter((name) => !known.has(name));
    for (const name of unknown.slice(0, 3)) {
      warnings.push(`O link trouxe um parâmetro desconhecido (${quoted(name)}); ele foi ignorado.`);
    }
    if (unknown.length > 3) {
      warnings.push('O link trouxe outros parâmetros desconhecidos; eles foram ignorados.');
    }
    return { kind: 'newGame', seed, pace, difficulty, scenario, warnings };
  }
  if (queryIndex !== -1) {
    return null;
  }
  const route = ROUTES.find((candidate) => PATHS[candidate] === path) ?? null;
  return route === null ? null : { kind: 'route', route };
}

export function parseHash(hash: string): Route | null {
  const parsed = parseHashTarget(hash);
  return parsed?.kind === 'route' ? parsed.route : null;
}

/**
 * A aba que de fato abre para um pedido: sem feudo, as abas do jogo levam às boas-vindas; com
 * feudo, as boas-vindas levam à aba padrão.
 */
export function resolveRoute(requested: Route, hasGame: boolean, fallback: Route): Route {
  if (!hasGame && GAME_ROUTES.includes(requested)) {
    return 'welcome';
  }
  if (hasGame && requested === 'welcome') {
    return fallback;
  }
  return requested;
}

/**
 * As abas à vista, na ordem: as fixas e depois as que o jogador abriu. O Conselho é fixo como o
 * feudo: é onde as cartas esperam, e o jogador não precisa lembrar de abri-lo. A Guilda também:
 * é onde a equipe e o soldo dela estão à vista. O Mercado também: sem ele, a aba diz como erguê-lo.
 * O Exército também, pelo mesmo motivo (o Quartel). A Academia só aparece no ano em que ela abre.
 */
export function visibleTabs(
  hasGame: boolean,
  opened: readonly Route[],
  hasAcademy = false,
): Route[] {
  const fixed: Route[] = hasGame
    ? [
        'today',
        'fief',
        'council',
        'guild',
        'market',
        'army',
        'map',
        ...(hasAcademy ? (['academy'] as const) : []),
      ]
    : ['welcome'];
  const extra = CLOSABLE_ROUTES.filter(
    (route) => opened.includes(route) && (hasGame || !GAME_ROUTES.includes(route)),
  );
  return [...fixed, ...extra];
}
