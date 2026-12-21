import { z } from 'zod';

/** Os seis Feitos anuais da v0.4 (GDD, Apêndice E). Sem Legado ou bônus de poder. */
export const scoringFeats = [
  { id: 'firstWinter', label: 'Primeiro Inverno', description: 'Sobreviver ao Cerco do Inverno.' },
  { id: 'intactWall', label: 'Muralha Intacta', description: 'Conquistar uma Vitória Gloriosa.' },
  {
    id: 'hordeKingslayer',
    label: 'Regicida da Horda',
    description: 'Derrotar o Senhor da Guerra.',
  },
  {
    id: 'feint',
    label: 'A Finta',
    description: 'Vencer o cerco após mudar mais de 60% da formação do ensaio do dia 6.',
  },
  { id: 'saboteur', label: 'Sabotador', description: 'Enviar três sabotagens no mesmo ano.' },
  { id: 'rescue', label: 'Resgate', description: 'Recuperar um herói capturado.' },
] as const;

/** Os oito Feitos de coleção da v0.6 (Fase A): zero ponto, fora do Legado e do ranking. */
export const collectionFeats = [
  {
    id: 'cartographer',
    label: 'Cartógrafo',
    description: 'Explore ou reivindique todas as terras até a distância 3 do feudo.',
    scope: 'house',
    visibility: 'visible',
  },
  {
    id: 'fullGranary',
    label: 'Celeiro Cheio',
    description: 'Feche um ano inteiro sem fome nem frio.',
    scope: 'year',
    visibility: 'visible',
  },
  {
    id: 'belovedLord',
    label: 'Senhor Amado',
    description: 'Mantenha a moral em 80 ou mais por 12 dias de jogo seguidos.',
    scope: 'house',
    visibility: 'visible',
  },
  {
    id: 'ironKing',
    label: 'Rei de Ferro',
    description: 'Vença o Cerco na dificuldade Rei de Ferro.',
    scope: 'year',
    visibility: 'visible',
  },
  {
    id: 'wordGiven',
    label: 'Palavra Dada',
    description: 'Responda a 3 cartas seguidas sem deixar nenhuma expirar.',
    scope: 'house',
    visibility: 'visible',
  },
  {
    id: 'noStepBack',
    label: 'Nenhum Passo Atrás',
    description: 'Repila 3 incursões seguidas.',
    scope: 'house',
    visibility: 'visible',
  },
  {
    id: 'byAThread',
    label: 'Por Um Fio',
    description: 'Vença o Cerco depois de perder uma ala em combate.',
    scope: 'year',
    visibility: 'rumor',
  },
  {
    id: 'fromTheAshes',
    label: 'Das Cinzas',
    description: 'Vença o Cerco no ano seguinte a uma Queda.',
    scope: 'year',
    visibility: 'rumor',
  },
] as const;

export type CollectionFeatId = (typeof collectionFeats)[number]['id'];
export const feats = [...scoringFeats, ...collectionFeats] as const;
export type FeatId = (typeof feats)[number]['id'];

export const featRules = {
  feintChangedShare: { num: 3, den: 5 },
  sabotagesPerYear: 3,
  cartographerRadius: 3,
  belovedMorale: 80,
  belovedDays: 12,
  answeredCards: 3,
  repelledRaids: 3,
  highlights: 3,
} as const;

export const YearEndedDataSchema = z.strictObject({
  year: z.number().int().nonnegative(),
  populationMax: z.number().int().nonnegative(),
  battles: z.number().int().nonnegative(),
  battlesWon: z.number().int().nonnegative(),
  expeditions: z.number().int().nonnegative(),
  cards: z.number().int().nonnegative(),
  siegeResult: z.enum(['none', 'victory', 'glorious', 'fall']),
  score: z.number().int().nonnegative(),
  feats: z.string(),
  vows: z.string().optional(),
  legacy: z.number().int().nonnegative().optional(),
});

export type YearEndedData = z.infer<typeof YearEndedDataSchema>;

/** Apresentação do documento anual; as frases dos acontecimentos vêm dos próprios eventos. */
export const yearChronicleTexts = {
  collection: 'Outros Feitos',
  next: 'Próximo Feito: {feito} ({atual} de {total}).',
  renown: {
    limited: 'Expedições enviadas (até {limite})',
    siege: 'Vitória no Cerco',
    glorious: 'Bônus de Vitória Gloriosa',
    rescue: 'Resgate um herói capturado para conquistar o Feito Resgate.',
    sabotage: 'Faltam {quantidade} sabotagens para o Feito Sabotador.',
    lastSabotage: 'Falta uma sabotagem para o Feito Sabotador.',
  },
  title: 'Crônica do Ano {ano} — {feudo}',
  siege: 'O Cerco do Inverno',
  statistics: 'O ano em números',
  score: 'Pontuação',
  feats: 'Feitos do ano',
  emptySeason: 'Os escribas não registraram acontecimentos nesta estação.',
  noFeats: 'Nenhum Feito foi conquistado neste ano.',
  metric: 'Estatística',
  value: 'Total',
  points: '{pontos} pontos.',
  metrics: {
    populationMax: 'População máxima',
    battles: 'Batalhas travadas',
    battlesWon: 'Batalhas vencidas ou resistidas',
    expeditions: 'Expedições enviadas',
    cards: 'Cartas resolvidas',
  },
  siegeResults: {
    none: 'Não houve cerco concluído neste ano.',
    victory: 'Vitória — o feudo resistiu, apesar das brechas.',
    glorious: 'Vitória Gloriosa — nenhuma ala foi rompida.',
    fall: 'Queda — o feudo sobrevive em ruínas; haverá outra primavera.',
  },
} as const;
