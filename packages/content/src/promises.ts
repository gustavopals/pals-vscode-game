/**
 * A Promessa do Ano (v0.6, Fase C): na primavera o senhor diz ao povo como quer que o ano seja
 * lembrado. É intenção, e não prova: cumprida, dá um título e uma linha na Crônica; não cumprida,
 * não custa nada nem é citada. Não dá ponto, e por isso não se confunde com Voto nem com Feito.
 */
export type PromiseMeasure =
  /** Sem fome e sem frio até a virada do ano: só se sabe no fecho. */
  | { readonly kind: 'noScarcity' }
  | {
      readonly kind: 'expeditions' | 'battlesWon' | 'cardsAnswered' | 'population' | 'trained';
      readonly target: number;
    };

export type YearPromise = {
  readonly id: string;
  /** "Ninguém passa frio": o que o senhor anuncia. */
  readonly label: string;
  /** O que é preciso fazer, em uma frase. */
  readonly goal: string;
  readonly measure: PromiseMeasure;
  /** "o Previdente": o título de quem cumpre, no meio de uma frase. */
  readonly title: string;
  /** A linha da Crônica de quem cumpre. */
  readonly chronicle: string;
};

/**
 * Três por ano, em rodízio pela ordem daqui: as três primeiras nos anos ímpares, as outras nos
 * pares. No Ano 1 só entram metas que um feudo novo alcança (medido com os bots no 3× e no 1×, em
 * 2026-12-21: 18 a 23 cartas, 18 a 37 soldados, mas só 4 a 7 expedições).
 */
export const promises: readonly YearPromise[] = [
  {
    id: 'warmHearths',
    label: 'Ninguém passa fome nem frio',
    goal: 'Chegar à virada do ano sem fome e sem frio.',
    measure: { kind: 'noScarcity' },
    title: 'Senhor das Lareiras Acesas',
    chronicle:
      'Ao fim do Ano {ano}, {feudo} cumpriu a promessa da primavera: nenhuma panela vazia, nenhuma lareira apagada. O povo chamou o seu senhor de {titulo}.',
  },
  {
    id: 'openDoors',
    label: 'Ouvir quem bate à porta',
    goal: 'Responder a 8 cartas do Conselho neste ano.',
    measure: { kind: 'cardsAnswered', target: 8 },
    title: 'Senhor da Porta Aberta',
    chronicle:
      'No {dia}º dia {daEstacao}, {feudo} deu a oitava resposta do ano a quem veio pedir. A promessa estava cumprida, e o povo passou a dizer {titulo}.',
  },
  {
    id: 'readyArms',
    label: 'Formar quem nos guarde',
    goal: 'Treinar 20 soldados neste ano.',
    measure: { kind: 'trained', target: 20 },
    title: 'Mestre de Armas',
    chronicle:
      'No {dia}º dia {daEstacao}, o vigésimo soldado do ano vestiu as cores de {feudo}. A promessa estava cumprida, e o pátio saudou o {titulo}.',
  },
  {
    id: 'openRoads',
    label: 'Abrir as estradas',
    goal: 'Enviar 8 expedições neste ano.',
    measure: { kind: 'expeditions', target: 8 },
    title: 'Senhor das Estradas',
    chronicle:
      'No {dia}º dia {daEstacao}, a oitava equipe do ano deixou {feudo}, e a promessa da primavera estava cumprida. Nas estalagens já falavam do {titulo}.',
  },
  {
    id: 'fullHouses',
    label: 'Encher as casas de gente',
    goal: 'Ter 50 habitantes ao mesmo tempo neste ano.',
    measure: { kind: 'population', target: 50 },
    title: 'Senhor das Casas Cheias',
    chronicle:
      'No {dia}º dia {daEstacao}, {feudo} contou cinquenta pessoas sob os seus telhados. A promessa da primavera estava cumprida: era a terra do {titulo}.',
  },
  {
    id: 'safeWalls',
    label: 'Defender a nossa gente',
    goal: 'Vencer 3 batalhas neste ano.',
    measure: { kind: 'battlesWon', target: 3 },
    title: 'Escudo de Pedra',
    chronicle:
      'No {dia}º dia {daEstacao}, {feudo} venceu a terceira batalha do ano e cumpriu o que prometera na primavera. Nos muros, chamaram o senhor de {titulo}.',
  },
];

export const promiseRules = { perYear: 3 } as const;

export const promiseTexts = {
  name: 'Promessa do Ano',
  description:
    'Diga ao povo como este ano será lembrado. Cumprir dá um título na Crônica. Não cumprir não custa nada.',
  reminder: 'O povo espera ouvir a Promessa do Ano.',
  underway: 'A promessa deste ano: {promessa}.',
  fulfilled: 'Promessa cumprida. O povo diz {titulo}.',
  errors: {
    PROMISE_YEAR: 'O ano mudou. Confira as promessas deste ano.',
    PROMISE_CLOSED: 'A Promessa do Ano se faz na primavera.',
    ALREADY_PROMISED: 'O povo já ouviu a promessa deste ano.',
    INVALID_PROMISE: 'Escolha uma das promessas deste ano.',
  },
} as const;
