import type { ExpeditionModelId } from './ids';

/**
 * A arte do jogo como dados (roadmap da v0.6, V6B-T1). Só aparência: nada aqui muda regra,
 * estado ou sorteio. O motor escolhe a peça (`engine/src/heroLook.ts`) ou o tema, e o app desenha
 * pelo identificador, com um desenho de reserva para o que ainda não conhece.
 *
 * A **ordem e a quantidade** das listas de peças fazem parte da escolha: mudá-las troca o rosto
 * dos heróis que já existem.
 */

/**
 * Os oito temas públicos das cenas (uma por tema, não por carta). Cada carta do Conselho e cada
 * modelo de expedição tem um, escolhido **só pelo que o texto já conta**: o tema nunca denuncia
 * continuação, efeito escondido nem carta futura.
 */
export const ART_THEME_IDS = [
  'harvest',
  'works',
  'market',
  'hearth',
  'war',
  'wilds',
  'court',
  'road',
] as const;
export type ArtThemeId = (typeof ART_THEME_IDS)[number];

/** O nome de cada tema, para a descrição em texto da cena. */
export const artThemes: Record<ArtThemeId, { readonly label: string }> = {
  harvest: { label: 'colheita e despensa' },
  works: { label: 'obras e ofícios' },
  market: { label: 'comércio e ouro' },
  hearth: { label: 'gente e lar' },
  war: { label: 'armas e muralha' },
  wilds: { label: 'mata e bichos' },
  court: { label: 'coroa e juramentos' },
  road: { label: 'estrada e viajantes' },
};

/**
 * O tema de cada carta do Conselho, pelo identificador. O teste de conteúdo confere que toda carta
 * tem um e que nenhum identificador sobra. Escrito carta a carta (e não dentro das cartas) para
 * não mexer no catálogo, cuja ordem faz parte do sorteio.
 */
export const councilCardThemes: Readonly<Record<string, ArtThemeId>> = {
  commonGranaryPlanks: 'harvest',
  commonGranaryShare: 'harvest',
  commonGranaryOutcome: 'harvest',
  thawBridgePlea: 'works',
  thawBridgeSlab: 'works',
  thawBridgeCrossing: 'works',
  palisadePromisePlea: 'hearth',
  palisadePromiseDeadline: 'hearth',
  palisadePromiseReckoning: 'hearth',
  collapsedWell: 'works',
  masonsMeal: 'works',
  sawmillRest: 'works',
  neighborsWatch: 'hearth',
  moreMouths: 'road',
  springSeeds: 'harvest',
  springNews: 'hearth',
  apprenticesTable: 'works',
  fullGranary: 'harvest',
  dampFirewood: 'works',
  roofBeforeCold: 'works',
  harvestFeast: 'harvest',
  woundedStranger: 'road',
  refugeesAtGates: 'hearth',
  refugeesReturn: 'hearth',
  refugeesCraft: 'works',
  tavernBard: 'hearth',
  tornMap: 'road',
  itinerantMerchant: 'market',
  firstRecruit: 'war',
  veteranCaptain: 'war',
  fieldBlight: 'harvest',
  mysteriousMerchant: 'market',
  merchantLead: 'market',
  merchantFinalOffer: 'market',
  merchantBoycott: 'market',
  royalCaravan: 'market',
  kingsTax: 'court',
  kingsCollector: 'court',
  kingsAnswer: 'court',
  passingRecruiter: 'war',
  gamblingDebt: 'hearth',
  squareDuel: 'hearth',
  wanderingHealer: 'hearth',
  smithsDaughter: 'works',
  temperingSecret: 'works',
  lordsSword: 'works',
  passingMercenaries: 'war',
  smuggledIron: 'market',
  northernCrows: 'wilds',
  hordeDeserter: 'war',
  hordeSpy: 'war',
  raidersAskPassage: 'war',
  crackedWall: 'war',
  warCouncil: 'war',
  afterTheStorm: 'war',
  siegeEve: 'war',
  whitePaws: 'wilds',
  whiteWolf: 'wilds',
  forestReturns: 'wilds',
};

/** O tema da encruzilhada de cada destino: o destino o jogador já conhece pelo nome. */
export const expeditionModelThemes: Record<ExpeditionModelId, ArtThemeId> = {
  patrol: 'road',
  oldForest: 'wilds',
  whiteWolfHunt: 'wilds',
  wolfDen: 'wilds',
  rescue: 'hearth',
  ruins: 'road',
  abandonedMine: 'works',
  swamp: 'wilds',
  sabotage: 'war',
  ancestralVault: 'court',
  hermitsRefuge: 'hearth',
};

/**
 * As peças do rosto de um herói. Cada peça é sorteada **por conta própria** pelo motor (função
 * pura da fundação do feudo e do id do herói): nenhuma depende de outra, e nenhuma é gênero. A
 * forma de tratamento do herói vem de outro lugar e não entra na conta.
 */
export const heroLookParts = {
  skin: {
    pale: 'pele muito clara',
    fair: 'pele clara',
    olive: 'pele azeitonada',
    tan: 'pele morena',
    brown: 'pele parda',
    dark: 'pele escura',
  },
  face: {
    oval: 'rosto oval',
    round: 'rosto redondo',
    square: 'rosto quadrado',
    long: 'rosto comprido',
  },
  hair: {
    bald: 'careca',
    cropped: 'cabelo rente',
    short: 'cabelo curto',
    long: 'cabelo comprido',
    braided: 'cabelo trançado',
    tied: 'cabelo preso',
  },
  hairColor: {
    black: 'preto',
    brown: 'castanho',
    chestnut: 'ruivo escuro',
    red: 'ruivo',
    blond: 'louro',
    grey: 'grisalho',
  },
  brow: {
    thin: 'sobrancelha fina',
    straight: 'sobrancelha reta',
    thick: 'sobrancelha grossa',
  },
  beard: {
    none: 'sem barba',
    stubble: 'barba rala',
    short: 'barba curta',
    full: 'barba cheia',
    moustache: 'bigode',
  },
} as const;

export type HeroLookPartId = keyof typeof heroLookParts;
