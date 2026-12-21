import {
  artThemes,
  councilCardThemes,
  expeditionModelThemes,
  heroLookParts,
  offerings,
  postNames,
  mapRules,
  fixedHexes,
  terrains,
  mapScenarios,
  sanctuaryReward,
  mapTexts,
  balance,
  vows,
  vowRules,
  vowTexts,
  expeditionModels,
  expeditionTexts,
  relics,
  relicTexts,
  buildings,
  caravanTemplates,
  masters,
  masterTemplates,
  chronicleTemplates,
  expeditionMapTemplate,
  sanctuaryConsolationTemplate,
  coldReliefs,
  councilCards,
  crestFields,
  crestFigures,
  crestMetals,
  crestPartitions,
  craftGuilds,
  enemies,
  foundingTemplates,
  heroAttributes,
  heroClasses,
  heroNames,
  heroStatuses,
  heroTraits,
  idleVillager,
  injuredLoss,
  injuryTemplates,
  marketTemplates,
  moraleBandTemplates,
  namedHeroes,
  objectives,
  raidSizes,
  raidTemplates,
  startingTiles,
  prowlingTileOrder,
  tavernCandidates,
  threatMarkTemplates,
  tileTypes,
  wageArrearsReliefs,
  warRaids,
  vigilRules,
  vigilTexts,
  hordeWaves,
  hordeUnits,
  hordeTiles,
  omenTexts,
  feats,
  featRules,
  yearChronicleTexts,
  siegeTexts,
} from '@lotg/content';

import { canonicalJson } from './canonical';

/**
 * O `contentHash` de `GET /version` e de `GET /catalog`: os 16 primeiros caracteres, em
 * hexadecimal, do SHA-256 do JSON canônico do conteúdo de jogo. Muda sempre que um número ou
 * um texto de `@lotg/content` muda.
 *
 * Este pacote não importa módulos do Node, então quem chama entrega o SHA-256. O servidor e o
 * simulador usam esta mesma função: um relatório de balanceamento e o servidor que está no ar
 * dizem o mesmo hash para o mesmo conteúdo. Conteúdo novo (cartas, tiles) entra na lista daqui.
 */
/**
 * O que entra no resumo: todos os números e todos os textos de jogo. As frases que só entram
 * dentro de outras (o alívio do frio, os ofícios, quem parte sem ofício) e as frases de cada
 * faixa da moral também contam: mudá-las muda o que o jogador lê. As cartas do Conselho
 * entram inteiras: texto, opções, custos, efeitos (os escondidos também) e a ordem do catálogo,
 * que faz parte do sorteio. Da Ameaça entram os tiles, os inimigos, os nomes dos tamanhos de
 * incursão e as frases de cada marca; os números dela, e os da Paliçada, estão em `balance`. Das
 * incursões entram as frases de cada inimigo (o aviso, o desfecho, o conselho) e as de quem se
 * fere e sara; os números (o roteiro, o estrago, o ferimento, a moral) estão em `balance.raids`.
 * Dos heróis entram as classes, os traços, os rótulos de estado, os heróis com nome que as
 * cartas entregam, os modelos de candidato e os nomes da Taverna (na ordem do sorteio) e as frases do fim do soldo em atraso; os números (soldo, prazos, nível, experiência, poder) estão em `balance.heroes`.
 * Do Mercado entram as frases da compra, da venda e do preço que cruza uma marca; os números (preços-base, margem, volume, passeio, estação, marcas) estão em `balance.market`.
 * Das caravanas entram as frases da partida e da chegada com escolta; as outras linhas estão em `chronicleTemplates` e os números, em `balance.market.caravan`.
 * Dos Mestres entram a ficha de cada um e as frases da chegada de quem esperava e da ordem que o deixa sem edifício; os números estão em `balance.masters`.
 */
function hashedContent(): Record<string, unknown> {
  return {
    artThemes,
    councilCardThemes,
    expeditionModelThemes,
    heroLookParts,
    offerings,
    postNames,
    mapRules,
    fixedHexes,
    terrains,
    mapScenarios,
    sanctuaryReward,
    mapTexts,
    balance,
    vows,
    vowRules,
    vowTexts,
    expeditionModels,
    expeditionTexts,
    relics,
    relicTexts,
    buildings,
    objectives,
    chronicleTemplates,
    expeditionMapTemplate,
    sanctuaryConsolationTemplate,
    foundingTemplates,
    coldReliefs,
    craftGuilds,
    moraleBandTemplates,
    idleVillager,
    councilCards,
    tileTypes,
    prowlingTileOrder,
    startingTiles,
    enemies,
    raidSizes,
    warRaids,
    vigilRules,
    vigilTexts,
    hordeWaves,
    hordeUnits,
    hordeTiles,
    omenTexts,
    feats,
    featRules,
    yearChronicleTexts,
    siegeTexts,
    threatMarkTemplates,
    raidTemplates,
    injuryTemplates,
    injuredLoss,
    heroClasses,
    heroAttributes,
    heroTraits,
    heroStatuses,
    namedHeroes,
    tavernCandidates,
    heroNames,
    wageArrearsReliefs,
    marketTemplates,
    caravanTemplates,
    masters,
    masterTemplates,
    crestFields,
    crestMetals,
    crestPartitions,
    crestFigures,
  };
}

export function contentHash(sha256Hex: (text: string) => string): string {
  return sha256Hex(canonicalJson(hashedContent())).slice(0, 16);
}
