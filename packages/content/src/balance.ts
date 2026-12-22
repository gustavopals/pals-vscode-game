import { hordeWavePlaces, hordeWaveYearFactors } from './horde';
import type {
  TerrainId,
  BuildingId,
  DifficultyId,
  EnemyId,
  ExpeditionOutcomeId,
  HeroAttributeId,
  HordeUnitId,
  HeroCaptureRuleId,
  InjurySeverityId,
  LineId,
  ItemRarityId,
  MarketResourceId,
  MoraleBandId,
  ProductionBuildingId,
  RaidSizeId,
  WatchtowerCompositionId,
  Ratio,
  ResourceAmounts,
  UnitId,
  ResourceId,
  SeasonId,
  WingId,
} from './ids';

/**
 * O que uma estação muda (GDD §4.1). Os fatores de produção valem a partir do instante exato da
 * virada; os de duração são fixados quando a obra começa ou o recrutamento é ordenado, e o prazo
 * não muda na virada seguinte (ADR 0013, decisão 13).
 */
export type SeasonEffects = {
  /** Fator sobre a produção de cada recurso. */
  readonly production: Record<ResourceId, Ratio>;
  /** Fator sobre o prazo de um recrutamento **ordenado** nesta estação. */
  readonly recruitmentDuration: Ratio;
  /** Fator sobre o prazo de uma obra **iniciada** nesta estação. */
  readonly constructionDuration: Ratio;
  /**
   * Fator sobre a duração dos nós de uma expedição **enviada** nesta estação (GDD §4.1: no verão
   * elas são 15% mais rápidas). Fixado no envio: a duração mostrada antes é a que vale.
   */
  readonly expeditionDuration: Ratio;
  /**
   * Lenha: madeira queimada por habitante por hora de jogo, em fração (1/2 é meia unidade).
   * Zero nas estações em que ninguém acende a lareira.
   */
  readonly firewoodPerVillagerPerHour: Ratio;
};

export type SeasonDef = {
  readonly id: SeasonId;
  readonly label: string;
  /** Artigo para montar "a Primavera" e "da Primavera" nas frases. */
  readonly article: 'a' | 'o';
  /** Duração em dias de jogo. */
  readonly days: number;
  readonly effects: SeasonEffects;
};

/**
 * Uma dificuldade (GDD §12.1), com o que a v0.2 usa dela. A opção que o Conselho escolhe quando
 * uma carta expira também depende da dificuldade, mas é marcada em cada carta (ADR 0014,
 * decisão 9): aqui ela só aparece na frase.
 */
export type DifficultyDef = {
  readonly label: string;
  /** Uma frase sobre o que muda nesta versão; as boas-vindas a mostram ao lado da opção. */
  readonly description: string;
  /** A que vale para quem não escolhe. */
  readonly recommended: boolean;
  /** Fator sobre a capacidade do Celeiro e do Armazém (GDD §5.5). */
  readonly storageCapacity: Ratio;
  /** A fome longa faz aldeões partirem (GDD §5.6). */
  readonly famineDesertion: boolean;
  /**
   * O que acontece ao herói onde um nó de expedição marca captura (GDD §12.1; ADR 0017,
   * decisão 8): ferimento grave no lugar dela, a captura, ou a morte.
   */
  readonly heroCapture: HeroCaptureRuleId;
  /** Astúcia da Horda (ADR 0020, decisão 15), em fração. Não sai no catálogo. */
  readonly cunning: Ratio;
  /** Tamanho das ondas preparadas para o Cerco (ADR 0020, decisão 19). */
  readonly siegeFactor: Ratio;
  /** O que faz a Horda crescer 10%: cada ano anterior ou cada Cerco vencido (ADR 0026). */
  readonly siegeGrowth: 'years' | 'victories';
};

/**
 * O que um edifício de armazenamento guarda (GDD §5.5). A capacidade é em unidades e vale para
 * **cada** recurso da lista: o Armazém no nível 1 guarda 1.000 de madeira e 1.000 de pedra.
 */
export type StorageDef = {
  readonly resources: readonly ResourceId[];
  /** Capacidade no nível 1. */
  readonly level1: number;
  /** O que cada nível acima do primeiro acrescenta. */
  readonly perLevel: number;
  /**
   * Onde esses recursos ficam enquanto o edifício não existe: "a despensa", "o pátio". Entra
   * nas frases no lugar do nome do edifício.
   */
  readonly unbuilt: { readonly label: string; readonly article: 'o' | 'a' };
};

/**
 * Troca de ofício e experiência do ofício (GDD §5.4; ADR 0013, decisões 1 e 13). Os prazos são
 * tempo de jogo e escalam com o ritmo.
 */
export type CraftDef = {
  /** Quanto dura a adaptação de quem acabou de chegar a um edifício, em tempo de jogo. */
  readonly adaptationMs: number;
  /** Quanto de um trabalhador adaptado vale quem ainda está em adaptação: 1/2 é metade. */
  readonly adaptationMultiplier: Ratio;
  /** Experiência que um edifício ocupado ganha a cada virada de dia de jogo. */
  readonly experiencePerDay: number;
  /** Experiência que um edifício vazio perde a cada virada de dia de jogo. */
  readonly experienceLossPerDay: number;
  readonly maxExperience: number;
  /** A mestria: o bônus de produção com a experiência no máximo. 3/10 é +30%. */
  readonly masteryBonus: Ratio;
  /**
   * Trabalhadores por nível do edifício para ele contar como ocupado na virada do dia: com 1,
   * a Serraria no nível 3 pede 3. Não é um limite de postos: cabem quantos o senhor mandar.
   */
  readonly occupiedWorkersPerLevel: number;
};

/** Uma faixa da moral: vale até `max`, inclusive, a partir do `max` da faixa anterior mais um. */
export type MoraleBandDef = {
  readonly id: MoraleBandId;
  readonly max: number;
  /** "Inquieto": como o cabeçalho a mostra. */
  readonly label: string;
};

/**
 * Moral (GDD §5.6 e §5.7; ADR 0013, decisões 1 e 19; ADR 0016, itens 2 e 3). Vai de 0 ao `max`
 * da última faixa e só muda na virada de cada dia de jogo: `base` mais os termos, limitada. Os
 * prazos são tempo de jogo e escalam com o ritmo, menos os três da deserção por fome
 * (`…RealMs`), que são **tempo real**: o motor os converte com o ritmo da partida.
 */
export type MoraleDef = {
  readonly base: number;
  /** A comida guardada: o estoque que cobre `coverMs` de consumo dos habitantes vale `bonus`. */
  readonly foodReserve: { readonly coverMs: number; readonly bonus: number };
  /** Com fome. */
  readonly famine: number;
  /** A mais, por dia de jogo inteiro de fome contínua. */
  readonly faminePerDay: number;
  /** Com tantos habitantes quantas vagas, ou mais. */
  readonly housingFull: number;
  /** Com frio (GDD §4.1). */
  readonly cold: number;
  /** O fator da moral na produção: `base + perPoint × moral`. Com 3/4 e 1/200, (150 + moral) / 200. */
  readonly multiplier: { readonly base: Ratio; readonly perPoint: Ratio };
  /** Da mais baixa à mais alta; o `max` da última é o máximo da moral. */
  readonly bands: readonly MoraleBandDef[];
  /** Na virada do dia, com a moral em `minMorale` ou mais e vaga nas casas: a chance de um colono chegar. */
  readonly arrival: { readonly minMorale: number; readonly chance: Ratio };
  /** Na virada do dia, com a moral em `maxMorale` ou menos: a chance de um aldeão partir. */
  readonly departure: { readonly maxMorale: number; readonly chance: Ratio };
  /** A carência da deserção: fome contínua, em tempo real, a partir da qual o primeiro aldeão deserta. */
  readonly famineDesertionAfterRealMs: number;
  /** O passo da deserção: depois da carência, mais um aldeão a cada tanto de fome, em tempo real. */
  readonly famineDesertionEveryRealMs: number;
  /**
   * A janela, em tempo real, em que a fome que reabre é a mesma que acabou: continua de onde
   * parou, com a duração e os desertores que já tinha. Passada a janela, a fome seguinte
   * começa do zero.
   */
  readonly famineResumeWithinRealMs: number;
  /** Nenhuma partida nem deserção deixa o feudo com menos aldeões do que isto. */
  readonly populationFloor: number;
};

/** Um ritmo que o jogador pode escolher ao criar a partida (GDD §4.2). */
export type PaceDef = {
  /** Horas de jogo por hora real. */
  readonly timeScale: number;
  readonly label: string;
  /** Quanto dura o ano em tempo real, pronto para "Rápido: um ano em 56 horas". */
  readonly description: string;
  /** Para quem é este ritmo, em uma frase. */
  readonly hint: string;
  readonly recommended: boolean;
};

/**
 * O Conselho do Feudo (GDD §7.1; ADR 0014, decisões 1 e 18). A cadência é tempo de jogo e escala
 * com o ritmo; o prazo de resposta é o único prazo de **tempo real** desta versão (`…RealMs`):
 * o motor o converte com o ritmo da partida no instante em que a carta chega.
 */
export type CouncilDef = {
  /** Dias de jogo entre um sorteio e o seguinte. A cadência é ancorada: anda sempre, sorteie ou não. */
  readonly drawIntervalDays: number;
  /** Quantas cartas podem esperar resposta ao mesmo tempo. */
  readonly maxPending: number;
  /** Quanto uma carta espera pela resposta, em tempo real, em qualquer ritmo. */
  readonly expiryRealMs: number;
};

/**
 * O que um nível da Torre de Vigia dá (GDD §6.1 e §8.2; ADR 0014, decisão 11; ADR 0016, item
 * 4). Com a Torre em qualquer nível a Ameaça aparece, com a explicação; cada nível diz com que
 * antecedência os vigias avisam de uma incursão e se já distinguem o tamanho dela.
 */
export type WatchtowerLevelDef = {
  /**
   * Antecedência do aviso de uma incursão, em **tempo real**, em qualquer ritmo: o motor a
   * converte com o ritmo da partida ao decidir o instante do aviso.
   */
  readonly warningRealMs: number;
  /** Os vigias dizem o tamanho da incursão que avisam. */
  readonly revealsRaidSize: boolean;
  /**
   * O que a Torre diz da composição: nada, só os tipos ("muitas feras"), a quantidade por ala
   * ("cerca de 30 lobos") ou a composição exata (GDD §8.3; ADR 0020, decisão 16).
   */
  readonly composition: WatchtowerCompositionId;
  /**
   * O dano fixo das torres em cada ala, por rodada de uma batalha de defesa: é o de
   * `battle.towers` (`damagePerLevel × (nível − fromLevel + 1)`, a partir de `fromLevel`), escrito
   * aqui para a visão e conferido por teste contra a regra da batalha.
   */
  readonly towerDamage: number;
};

/**
 * O que um nível da Paliçada segura (GDD §6.1 e §8.2; ADR 0014, decisão 11). Uma incursão do
 * tamanho que o nível segura, ou menor, não tira nada do feudo: nem recurso, nem aldeão ferido.
 */
export type PalisadeLevelDef = {
  /** O maior tamanho de incursão que este nível segura inteiro. */
  readonly absorbs: RaidSizeId;
};

/**
 * A muralha de pedra (GDD §6.1 a §6.3; ADR 0020, "Números da Fase E"): a vida de **cada ala**
 * por nível da Paliçada e o reparo.
 */
export type WallDef = {
  /** A vida de cada ala em cada nível da Paliçada, a partir do nível 1. */
  readonly hpByLevel: readonly number[];
  readonly repair: {
    /** A parte da pedra do nível que o reparo custa. */
    readonly stoneRatio: Ratio;
    /** O ouro do reparo, como parte da pedra do reparo (1: ouro igual à pedra). */
    readonly goldRatio: Ratio;
    /** O tempo de jogo de reparar 25% da vida de uma ala. */
    readonly quarterMs: number;
  };
};

/**
 * A Ameaça (GDD §8.2; ADR 0014, decisões 10 e 11): um número de 0 a `max` que só muda na virada
 * de cada dia de jogo e só aparece para quem tem a Torre de Vigia. Os prazos são tempo de jogo e
 * escalam com o ritmo.
 */
export type ThreatDef = {
  readonly max: number;
  /** Quanto a Ameaça cai quando uma expedição limpa um tile de ameaça (ADR 0018, decisão 14). */
  readonly tileClearedDrop: number;
  /** Quanto cada tile de ameaça ativo soma a cada dia de jogo. */
  readonly perActiveTilePerDay: number;
  /** Quanto cada dia de jogo de uma estação soma a mais: no outono os lobos descem a serra. */
  readonly seasonPerDay: Partial<Record<SeasonId, number>>;
  /**
   * Quem desce sobre o feudo em uma estação que soma à Ameaça, **mesmo sem tile de ameaça
   * ativo**: no outono os lobos descem a serra, com o Covil limpo ou não (ADR 0018, decisão 14).
   * Só as estações de `seasonPerDay` podem estar aqui.
   */
  readonly seasonEnemy: Partial<Record<SeasonId, EnemyId>>;
  /**
   * As marcas que, cruzadas para cima, viram linha na Crônica de quem tem a Torre, em ordem
   * crescente: a Ameaça sobe todo dia, e a Crônica só fala dela nestes dois momentos.
   */
  readonly chronicleMarks: readonly number[];
  /** Acima disto, cada virada de dia pode trazer uma incursão: a chance é `Ameaça − este valor`, em %. */
  readonly raidChanceAbove: number;
  /** A partir disto a incursão sorteada é média; abaixo, leve. */
  readonly mediumRaidAbove: number;
  /** Quanto a Ameaça cai em toda incursão, repelida ou sofrida. */
  readonly raidDrop: number;
  /** Quanto tempo de jogo passa entre o sorteio de uma incursão e a chegada dela. */
  readonly raidLeadMs: number;
  /** Um item por nível da Torre de Vigia, a partir do nível 1. */
  readonly watchtowerLevels: readonly WatchtowerLevelDef[];
  /** Múltiplo e mínimo da contagem aproximada por ala na Torre de Vigia. */
  readonly approximateRoundTo: number;
  /** Um item por nível da Paliçada, a partir do nível 1. */
  readonly palisadeLevels: readonly PalisadeLevelDef[];
  /**
   * A parte do estrago que passa quando a incursão é maior do que a Paliçada segura: a cerca
   * não a detém, mas ainda lhe tira a força. Vale para a perda de recursos e para os feridos.
   */
  readonly palisadeBreach: Ratio;
};

/** A incursão que o roteiro do ano 1 marca para todo feudo (GDD §8.2; ADR 0014, decisão 10). */
export type ScriptedRaidDef = {
  /** A ocorrência: é o `id` da incursão marcada no estado. */
  readonly id: string;
  readonly enemy: EnemyId;
  readonly size: RaidSizeId;
  /** O dia de jogo do ano 1 em cujo início ela chega: o primeiro dia é 1. */
  readonly atGameDay: number;
  /** O dia de jogo do ano 1 em cujo início soa o prenúncio, sem informação nenhuma. */
  readonly howlAtGameDay: number;
};

/** O que uma incursão de um tamanho custa a um feudo sem defesa (GDD §8.2). */
export type RaidDamageDef = {
  /** A parte do estoque que ela leva, de cada recurso da lista: 1/10 é 10%. */
  readonly lossRatio: Ratio;
  /** Os recursos que ela leva. */
  readonly resources: readonly ResourceId[];
  /** Quantos aldeões ela fere. */
  readonly injuries: number;
};

/**
 * As incursões (GDD §8.2 e §5.7; ADR 0014, decisões 10 e 20): a do roteiro, o que cada tamanho
 * custa e o que fica depois. Quando elas são sorteadas, com que antecedência a Torre avisa e o
 * que a Paliçada segura está em `threat`. Os prazos são tempo de jogo e escalam com o ritmo.
 */
export type RaidsDef = {
  /** As incursões do roteiro: só no ano 1, e só para quem ainda não passou do instante delas. */
  readonly scripted: readonly ScriptedRaidDef[];
  /** O estrago de cada inimigo, por tamanho, antes do que a Paliçada segura. */
  readonly damage: Record<EnemyId, Record<RaidSizeId, RaidDamageDef>>;
  /** Quanto tempo de jogo um ferido fica sem trabalhar. */
  readonly injuryMs: number;
  /** O que uma incursão com perdas tira da moral (negativo). */
  readonly moraleOnLosses: number;
  /** Por quantos dias de jogo. */
  readonly moraleLossDays: number;
  /** Como o termo aparece na conta da moral. */
  readonly moraleLabel: string;
};

/**
 * Heróis e soldo (GDD §9.1; ADR 0017, decisões 3, 5 e 7). O soldo é tempo de jogo e escala com
 * o ritmo; os quatro prazos do atraso (`…RealMs`) são **tempo real**, iguais em qualquer ritmo:
 * o motor os converte com o ritmo da partida.
 */
/**
 * A Taverna (GDD §5.7, §6.1 e §9.1; ADR 0017, decisões 4, 5 e 10). Tudo aqui é **tempo de jogo**
 * e escala com o ritmo. O custo e o prazo da obra estão em `buildings.tavern`; os modelos de
 * candidato e os nomes, em `tavernCandidates` e `heroNames`.
 */
export type TavernDef = {
  /** Quantos candidatos cada rotação traz, por nível da Taverna (o índice 0 é o nível 1). */
  readonly offersByLevel: readonly number[];
  /** De quanto em quanto tempo de jogo a lista de candidatos troca, a partir da inauguração. */
  readonly rotationMs: number;
  /** Moral permanente por nível da Taverna. */
  readonly moralePerLevel: number;
  /** Heróis que o feudo pode contratar a mais, por nível (somado a `heroes.limitBase`). */
  readonly heroLimitPerLevel: number;
  /** O festival, por ordem do senhor (`holdFestival`). */
  readonly festival: {
    readonly cost: ResourceAmounts;
    /** Moral somada enquanto o festival durar, como efeito temporário. */
    readonly morale: number;
    /** Quanto dura, em tempo de jogo: um número inteiro de dias de jogo. */
    readonly durationMs: number;
    /** O nome do termo na conta da moral. */
    readonly moraleLabel: string;
  };
};

export type HeroesDef = {
  /**
   * O soldo de um herói, em ouro por hora de jogo, pelo nível dele: uma entrada por nível, do 1
   * a `maxLevel`, sempre crescente (resposta do autor de 2026-10-07: o soldo cresce com o nível).
   */
  readonly wagePerHourByLevel: readonly number[];
  /** Quantos heróis o feudo contrata antes de ter a Taverna. */
  readonly limitBase: number;
  /**
   * O teto da lista de heróis no estado: nem a contratação nem uma recompensa (que o limite de
   * contratação não barra) põem no feudo mais heróis do que isto.
   */
  readonly rosterCap: number;
  /**
   * O teto da lista de heróis prometidos que ainda não chegaram (`guild.arriving`): os que uma
   * carta mandou vir depois e os que esperam lugar na lista cheia.
   */
  readonly arrivingCap: number;
  /** O soldo em atraso: o ouro acabou com soldo a pagar. */
  readonly arrears: {
    /** Atraso contínuo, em tempo real, a partir do qual quem não é Leal fica Descontente. */
    readonly discontentAfterRealMs: number;
    /** Atraso contínuo, em tempo real, a partir do qual o primeiro herói parte. */
    readonly leaveAfterRealMs: number;
    /** Depois disso, mais um herói a cada tanto de atraso, em tempo real. */
    readonly leaveEveryRealMs: number;
    /**
     * A janela, em tempo real, em que o atraso que reabre é o mesmo que fechou: continua de
     * onde parou, com a duração e os heróis que já tinha cobrado.
     */
    readonly resumeWithinRealMs: number;
    /** O fator do Descontente em todos os atributos, enquanto o atraso durar. */
    readonly discontentFactor: Ratio;
  };
  readonly maxLevel: number;
  /** Somado aos atributos a cada nível acima do primeiro, sem compor: 8/100 = +8%. */
  readonly levelBonus: Ratio;
  /**
   * Experiência para passar do nível `n` ao seguinte, a partir do nível 1: `100 × n^1,5`,
   * arredondado para baixo e **escrito número a número** (o motor não calcula potência
   * fracionária). Tem `maxLevel − 1` entradas.
   */
  readonly xpToNext: readonly number[];
  /** O poder de um herói: a soma dos atributos listados, cada um com o peso dele. */
  readonly power: Partial<Record<HeroAttributeId, Ratio>>;
};

/**
 * As expedições (GDD §9.2; ADR 0017, decisões 1, 7 e 9; ADR 0018, decisões 11 a 13). Os grafos
 * estão em `expeditionModels`; o fator de duração do verão, em `calendar.seasons[].effects`.
 */
export type ExpeditionsDef = {
  /**
   * Quanto a equipe espera a palavra do senhor em uma encruzilhada, em **tempo real**: igual em
   * qualquer ritmo, convertido quando a equipe chega ao nó.
   */
  readonly crossroadsWaitRealMs: number;
  /**
   * Os limiares do desfecho: a razão mínima entre `poder × sorte` e a dificuldade para cada um.
   * Abaixo do Revés é Desastre.
   */
  readonly outcome: Record<Exclude<ExpeditionOutcomeId, 'disaster'>, Ratio>;
  /** A sorte: um inteiro de `min` a `max`, uma vez por nó com dificuldade; `base` é o valor neutro. */
  readonly luck: { readonly min: number; readonly max: number; readonly base: number };
  /**
   * A parte do saque do nó que cada desfecho deixa a equipe trazer (pendência D-7): mais do que
   * o nó guarda no Sucesso Pleno, tudo no Sucesso, uma parte no Revés, nada no Desastre.
   */
  readonly lootShare: Record<ExpeditionOutcomeId, { readonly num: number; readonly den: number }>;
  /** A parte da experiência do nó que cada desfecho dá a quem continua na equipe: a derrota ensina. */
  readonly xpShare: Record<ExpeditionOutcomeId, Ratio>;
  /** Quantas expedições saem ao mesmo tempo em cada nível da Guilda dos Aventureiros. */
  readonly slotsByGuildLevel: readonly number[];
  /** Quantos relatórios de expedições concluídas o feudo guarda. */
  readonly reportsKept: number;
  /** Quantas variantes de grafo cada modelo tem. */
  readonly variantsPerModel: number;
  /** O maior número de heróis de uma equipe. */
  readonly teamMax: number;
  /**
   * Os limites de um grafo. A profundidade conta os nós que a equipe atravessa em um caminho,
   * com o retorno e sem as encruzilhadas; `maxSteps` conta todos, e é o teto do registro que a
   * expedição guarda no estado.
   */
  readonly graph: {
    readonly minDepth: number;
    readonly maxDepth: number;
    readonly maxSteps: number;
    readonly minNodeMs: number;
    readonly maxNodeMs: number;
  };
};

/**
 * Os ferimentos dos heróis (GDD §9.1; ADR 0017, decisão 8). Tempo de jogo: escala com o ritmo.
 * `harmWeight` é o peso de um herói comum no sorteio de quem sofre o desfecho; o traço que se
 * expõe mais traz o dele (`heroTraits[].effects.harmWeight`).
 */
export type InjuriesDef = {
  readonly durationMs: Record<InjurySeverityId, number>;
  readonly harmWeight: number;
};

/** O equipamento (GDD §9.1; ADR 0018, decisão 15): o teto do arsenal do feudo. */
export type EquipmentDef = {
  /** Quantos itens o arsenal guarda sem dono. O que passa disso vira ouro pelo valor do item. */
  readonly inventoryCap: number;
  /**
   * Quantos pontos de condição cada item equipado perde quando a equipe volta de uma expedição
   * concluída (V4B-T3; ADR 0019, decisão 5). A expedição perdida não volta com o item.
   */
  readonly wearPerExpedition: number;
  /** Quantos pontos cada item de quem comandou uma ala perde por batalha (V4D-T3.2). */
  readonly wearPerBattle: number;
  /** O reparo no Ferreiro, na mesma fila da forja. */
  readonly repair: {
    /** O ferro de cada ponto devolvido, por raridade (cobrado ao começar). */
    readonly ironPerPoint: Record<ItemRarityId, number>;
    /** O tempo de jogo de cada ponto, fixado ao começar. */
    readonly msPerPoint: number;
  };
};

/**
 * As caravanas (GDD §5.9; ADR 0018, decisão 17): só venda, de um recurso, com o preço fixado no
 * envio. A viagem é tempo de jogo (ADR 0017, decisão 1) e escala com o ritmo. A carga não conta
 * no volume diário do Mercado.
 */
export type CaravanDef = {
  /** Os recursos que uma caravana leva, na ordem do Mercado: o ferro não (ADR 0019, decisão 3). */
  readonly resources: readonly MarketResourceId[];
  /** O nível do Mercado a partir do qual uma caravana parte. */
  readonly requiresLevel: number;
  /** O máximo de unidades que uma caravana leva. */
  readonly maxUnits: number;
  /** Quanto dura a viagem, em ms de jogo. */
  readonly tripMs: number;
  /** O preço por unidade é o de venda do dia vezes esta fração, fixado no envio. */
  readonly priceRatio: Ratio;
  /** Quantas caravanas ficam na estrada ao mesmo tempo, por nível do Mercado, a partir do 1. */
  readonly slotsByLevel: readonly number[];
  /**
   * A emboscada, sorteada na chegada e só para a caravana sem escolta: a chance, em pontos
   * percentuais, é `basePercent` menos `perWatchtowerLevel` por nível da Torre de Vigia, nunca
   * menos que `floorPercent`. A emboscada leva `lossRatio` da carga, arredondada para baixo; o
   * resto é vendido.
   */
  readonly ambush: {
    readonly basePercent: number;
    readonly perWatchtowerLevel: number;
    readonly floorPercent: number;
    readonly lossRatio: Ratio;
  };
};

/**
 * Os Mestres (GDD §5.4; ADR 0018, decisão 18). Quem são está em `masters`; aqui ficam os
 * números. A adaptação é **tempo de jogo** e escala com o ritmo, como a de quem troca de ofício;
 * quanto rende quem se adapta é o `craft.adaptationMultiplier` de todo trabalhador.
 */
export type MastersDef = {
  /** O que o Mestre acrescenta à produção do edifício em que trabalha: 3/20 é "+15%". */
  readonly bonus: Ratio;
  /** Quantos Mestres um edifício produtivo aceita: o segundo é recusado, o bônus não soma. */
  readonly maxPerBuilding: number;
  /** Quanto dura a adaptação do Mestre que chega a um edifício, sem o bônus: um dia de jogo. */
  readonly adaptationMs: number;
  /**
   * Quantos Mestres o estado guarda, somando os do feudo e os que esperam à porta. Nunca tira a
   * recompensa de ninguém: cada Mestre com nome chega uma vez só, e todos cabem (teste de conteúdo).
   */
  readonly rosterCap: number;
};

/**
 * O Mercado (GDD §5.9; ADR 0018, decisão 16). Os preços são **milésimos de ouro por unidade**,
 * sempre inteiros. O dia do Mercado é o dia de jogo (ADR 0017, decisão 1): preço e volume mudam
 * na virada, e tudo aqui escala com o ritmo. O custo e o prazo da obra estão em
 * `buildings.market`.
 */
/**
 * O Ferreiro (GDD §5.1 e §6.1; ADR 0019, decisão 4). A arma não é um dos recursos do estoque: é
 * uma contagem de unidades inteiras, sem depósito (sem teto, como o ouro quando o Armazém não o
 * limita) e que não se vende.
 */
export type SmithyDef = {
  /** O nome da arma no plural, como a tela mostra o estoque dela. */
  readonly weaponsLabel: string;
  /** O que uma arma custa, em unidades, cobrado ao começar o lote. */
  readonly recipe: { readonly iron: number; readonly wood: number };
  /** O tempo de jogo de uma arma no nível 1. */
  readonly perWeaponMs: number;
  /**
   * O ganho por nível: o tempo de cada arma é `perWeaponMs × den / (den + (nível − 1) × num)`.
   * Com 1/10 é o "+10% de produção por nível" do GDD lido como produção, não como desconto.
   */
  readonly speedPerLevel: Ratio;
  /** O maior lote de uma ordem. */
  readonly batchMax: number;
};

/**
 * O exército (GDD §5.2, §6.1 e §10.2; ADR 0019, decisão 7). O soldado sai da população ao fim do
 * treino, come mais que um aldeão, não trabalha e não deserta. Os atributos de cada unidade
 * estão em `units.ts`.
 */
export type ArmyDef = {
  /** Campanha ofensiva (V4F-T2): tempo de cada trecho, vida por ala e guarnição da chegada. */
  readonly campaign: {
    readonly travelMs: number;
    readonly campWall: number;
    readonly minCommanders: number;
    readonly campGarrison: Record<
      SeasonId,
      ReadonlyArray<{
        readonly wing: WingId;
        readonly line: LineId;
        readonly unit: HordeUnitId;
        readonly count: number;
      }>
    >;
    readonly loot: ResourceAmounts;
  };
  /** O limite de soldados por nível do Quartel (`10 × nível`). */
  readonly capPerLevel: number;
  /**
   * O ganho de velocidade por nível: o treino de cada soldado leva
   * `base × den / (den + (nível − 1) × num)`, a mesma conta do Ferreiro.
   */
  readonly trainingSpeedPerLevel: Ratio;
  /** O maior lote de uma ordem de treino. */
  readonly batchMax: number;
  /** A comida de um soldado por hora de jogo, em fração (3/2 = 1,5), contra 1 do aldeão. */
  readonly foodPerSoldierPerHour: Ratio;
  /** Quantas formações o jogador guarda (ADR 0019, decisão 9). */
  readonly formationsCap: number;
  /** O máximo de soldados por posto; com o Quartel no nível dado ou acima, o máximo sobe. */
  readonly postMax: number;
  readonly postMaxFromLevel: { readonly level: number; readonly max: number };
  /** O tamanho do nome de uma formação, aparado. */
  readonly formationNameMinLength: number;
  readonly formationNameMaxLength: number;
  /** Quantos relatórios de batalha o exército guarda (`army.reports`, V4D-T1.6). */
  readonly reportsKept: number;
  readonly militia: {
    readonly maxShare: Ratio;
    /** Ficha 11.5: aldeões preparados pela vigília, sem parar o trabalho até a batalha. */
    readonly readyShare: Ratio;
    readonly unit: 'militia';
    readonly takesDamage: Ratio;
  };
};

/**
 * A batalha (GDD §10.1 a §10.4; ADR 0019, decisões 10 e 11). Tudo em inteiros e frações: um
 * arredondamento só, para baixo, no dano efetivo. Os atributos das unidades estão em `units.ts`
 * e os dos inimigos em `enemies.ts`.
 */
export type BattleDef = {
  /** O fim por tempo: em defesa é "Resistiu"; em ataque, o atacante recua. */
  readonly maxRounds: number;
  /** Quantas batalhas a prévia do Conselho de Guerra roda (GDD §10.5; ADR 0019, decisão 10). */
  readonly previewRuns: number;
  /**
   * O inimigo que a prévia supõe enquanto a Horda não é conhecida (V4D-T2; proposta do agente,
   * por aprovar): o total de unidades pelo tamanho da incursão que a Ameaça marca, e a parte de
   * cada posto, em percentuais que somam 100 (posto ausente = sem esquadrão).
   */
  readonly previewEnemy: {
    readonly units: Record<RaidSizeId, number>;
    readonly shares: Record<WingId, Record<LineId, number>>;
  };
  /** A sorte de cada esquadrão em cada rodada, um inteiro de `min` a `max`, sobre 100. */
  readonly luck: { readonly min: number; readonly max: number };
  /** O dano que a defesa do alvo absorve: `def × n × absorb`. */
  readonly absorb: Ratio;
  /** A parte do dano bruto que sempre passa. */
  readonly minDamage: Ratio;
  /** O ataque pelo flanco, quando a ala oposta não tem esquadrões. */
  readonly flank: Ratio;
  /** O contra-ataque do ciclo de arquétipos. */
  readonly counter: Ratio;
  /** A parte do dano à Retaguarda que os Escudeiros da Frente da ala tomam para si. */
  readonly shieldbearerShare: Ratio;
  readonly wall: {
    /** O dano à distância da Horda, que passa por cima da muralha. */
    readonly enemyRangedFactor: Ratio;
    /** Os arqueiros do jogador atrás da muralha de pé da própria ala. */
    readonly coverFactor: Ratio;
    /** A parte do golpe de quem ignora metade da muralha (o Ogro) que vai à muralha. */
    readonly ignoresHalfShare: Ratio;
  };
  /** As torres: dano fixo por ala, em cada rodada, a partir deste nível da Torre de Vigia. */
  readonly towers: { readonly fromLevel: number; readonly damagePerLevel: number };
  readonly morale: {
    readonly start: number;
    readonly perSquad: number;
    readonly perWing: number;
    readonly perCommander: number;
    /** Debandada com a moral igual ou abaixo deste valor, conferida no fim da rodada. */
    readonly routAtOrBelow: number;
  };
  /**
   * O dano de Mago e Clériga contra quem o sofre em dobro (`takesDoubleFrom`). As auras dos
   * comandantes são da classe do herói (`heroClasses[].aura`, em `heroes.ts`).
   */
  readonly undeadFactor: Ratio;
  /** A experiência de quem comandou uma ala, por desfecho, no molde de `expeditions.xpShare`. */
  readonly commanderXp: number;
  readonly commanderXpShare: { readonly won: Ratio; readonly lost: Ratio };
  /**
   * O comandante que cai fica ferido (V4D-T3.2; GDD §10.4): de forma grave quando a ala dele
   * perdeu ao menos `severeAtLoss` dos soldados com que começou, de leve abaixo disso. Os prazos
   * são os das expedições (`injuries.durationMs`). Em Rei de Ferro ele morre.
   */
  readonly commanderInjury: { readonly severeAtLoss: Ratio };
};

export type MarketDef = {
  /** O que se negocia, na ordem do sorteio do preço de cada dia. */
  readonly resources: readonly MarketResourceId[];
  /** O preço-base de cada recurso: é onde o preço nasce e para onde a reversão o puxa. */
  readonly basePrice: Record<MarketResourceId, number>;
  /** A venda paga esta fração do preço de compra do dia. */
  readonly sellRatio: Ratio;
  /** Unidades por recurso por dia de jogo, **somando compra e venda**, por nível do Mercado. */
  readonly dailyVolumePerLevel: number;
  /** O passeio do preço, uma vez por dia de jogo e só com o Mercado erguido. */
  readonly walk: {
    /** O passo sorteado vai de menos a mais este tanto por mil do preço de ontem. */
    readonly maxStepPerMille: number;
    /** A fração da distância até a base que o preço volta a cada dia. */
    readonly reversion: Ratio;
    /** O preço nunca fica abaixo desta fração da base, nem acima da outra. */
    readonly floor: Ratio;
    readonly ceiling: Ratio;
  };
  /**
   * O fator da estação sobre o preço negociado (GDD §4.1). Multiplica o que o jogador paga e
   * recebe, **sem alterar o passeio**: o preço guardado não sabe em que estação está.
   */
  readonly seasonal: Partial<Record<MarketResourceId, Partial<Record<SeasonId, Ratio>>>>;
  /**
   * As marcas da Crônica (como `threat.chronicleMarks`): o preço do passeio que desce até
   * `low` da base, ou sobe até `high`, ganha uma linha. Entre as duas, a mudança diária não é
   * notícia.
   */
  readonly swing: { readonly low: Ratio; readonly high: Ratio };
  /** As caravanas (ADR 0018, decisão 17): vender longe, por mais, com risco na estrada. */
  readonly caravan: CaravanDef;
};

export type Balance = {
  readonly resources: Record<ResourceId, { readonly label: string }>;
  readonly initial: {
    readonly villagers: number;
    readonly resources: Record<ResourceId, number>;
  };
  readonly production: {
    /** Unidades por trabalhador por hora no nível 1. */
    readonly perWorkerPerHour: Record<ProductionBuildingId, number>;
    /** Bônus somado a cada nível acima do primeiro: 2/10 = +20%. */
    readonly levelBonus: Ratio;
  };
  readonly consumption: { readonly foodPerVillagerPerHour: number };
  readonly housing: { readonly capacityPerLevel: Partial<Record<BuildingId, number>> };
  readonly recruitment: {
    readonly cost: ResourceAmounts;
    readonly durationMs: number;
    readonly maxQueue: number;
    readonly maxPerOrder: number;
  };
  readonly construction: {
    readonly costFactor: Ratio;
    readonly costFactorByBuilding: Partial<Record<BuildingId, Ratio>>;
    readonly timeFactor: Ratio;
    readonly maxDurationMs: number;
    readonly cancelRefund: Ratio;
    /** Quantas filas de obras o feudo pode ter. A primeira existe desde o começo (GDD §6.3). */
    readonly queues: number;
    /** O nível do Salão que abre a segunda fila. */
    readonly secondQueueTownHallLevel: number;
    /** Um edifício nunca ultrapassa o nível do Salão mais este valor. */
    readonly gateLevelsAboveTownHall: number;
  };
  /**
   * Armazenamento (GDD §5.5): `cap = máx(baseCapacity, capacidade do edifício) × fator da
   * dificuldade`. Recurso que nenhum edifício guarda (o ouro) não tem limite.
   */
  readonly storage: {
    /** Capacidade de cada recurso guardado enquanto o edifício dele não existe. */
    readonly baseCapacity: number;
    readonly buildings: Partial<Record<BuildingId, StorageDef>>;
  };
  readonly famine: { readonly productionMultiplier: Ratio };
  readonly craft: CraftDef;
  readonly morale: MoraleDef;
  /** O frio: sem lenha em uma estação que a queima, a produção de todo o feudo cai (GDD §4.1). */
  readonly winter: { readonly cold: { readonly productionMultiplier: Ratio } };
  readonly calendar: { readonly dayMs: number; readonly seasons: readonly SeasonDef[] };
  readonly settlement: { readonly nameMinLength: number; readonly nameMaxLength: number };
  readonly objectives: { readonly maxActive: number };
  readonly difficulties: Record<DifficultyId, DifficultyDef>;
  /** Na ordem em que as boas-vindas os mostram. */
  readonly paces: readonly PaceDef[];
  readonly council: CouncilDef;
  readonly threat: ThreatDef;
  readonly raids: RaidsDef;
  readonly heroes: HeroesDef;
  readonly outposts: {
    readonly cost: ResourceAmounts;
    readonly repairCost: ResourceAmounts;
    readonly durationMs: number;
    readonly limit: number;
    readonly townHallLevel: number;
    readonly ironPerHour: number;
    readonly productionFactor: Ratio;
    readonly resources: Readonly<Partial<Record<TerrainId, ResourceId>>>;
  };
  readonly chapel: {
    readonly morale: number;
    readonly healingDuration: Ratio;
    readonly effectText: string;
  };
  readonly tavern: TavernDef;
  readonly expeditions: ExpeditionsDef;
  readonly injuries: InjuriesDef;
  readonly equipment: EquipmentDef;
  readonly market: MarketDef;
  readonly masters: MastersDef;
  readonly smithy: SmithyDef;
  readonly army: ArmyDef;
  readonly battle: BattleDef;
  readonly wall: WallDef;
  readonly horde: HordeMindDef;
  readonly omens: OmensDef;
  /** Pontuação anual, sem efeito sobre o poder do feudo (proposta G-19). */
  readonly score: {
    readonly populationMax: number;
    readonly battlesWon: number;
    readonly expeditions: number;
    readonly expeditionLimit: number;
    readonly cards: number;
    readonly siegeVictory: number;
    readonly siegeGlorious: number;
    readonly feat: number;
  };
  readonly siege: {
    readonly waveIntervalRealMs: number;
    readonly waveYearFactors: readonly Ratio[];
    readonly wavePlaces: typeof hordeWavePlaces;
    readonly fall: {
      readonly resourcesLost: Ratio;
      readonly populationLost: Ratio;
      readonly buildingsDamaged: number;
      readonly levelsLost: number;
    };
    readonly reconstruction: { readonly costFactor: Ratio; readonly days: number };
    readonly mourning: { readonly morale: number; readonly days: number };
    readonly feast: { readonly morale: number; readonly days: number };
    readonly aftermathRepairFactor: Ratio;
  };
};

/**
 * A Horda que aprende (GDD §10.6; ADR 0020, decisão 15). Dado que o motor ainda não lê (V4E-T3).
 * `peso(tipo) = peso_base(estação) + astúcia × contra(tipo, última formação)`, em frações.
 */
export type HordeMindDef = {
  /**
   * Quanto peso um inimigo ganha, na unidade dos pesos-base (soma 100), por cada formação do
   * jogador **inteira** de uma unidade que o arquétipo dele vence. Escalado pela parte da
   * formação que é daquela unidade. O Escudeiro não é vencido por ninguém (0).
   */
  readonly counterWeights: Record<UnitId, number>;
  /** Sabotagem da Fortaleza (GDD §9.5; ADR 0020, decisão 17; V4F-T1). */
  readonly sabotage: {
    readonly maxPerYear: number;
    readonly waveReduction: Ratio;
    readonly alertIncrease: Ratio;
    readonly guardIncreasePerAttempt: Ratio;
  };
};

/** Os presságios (GDD §11.1; ADR 0020, decisão 18). */
export type OmenClarityId = 'vague' | 'partial' | 'exact';
export type OmensDef = {
  /** A chance, em por cento, na virada de outono e de inverno com a Torre no nível 1. */
  readonly chancePercent: number;
  /** O que cada nível da Torre acima do 1 acrescenta, em pontos percentuais. */
  readonly perTowerLevelAbove1: number;
  /** O teto da chance, em por cento. */
  readonly maxChancePercent: number;
  /** A clareza por nível da Torre, a partir do nível 1. */
  readonly clarityByLevel: readonly OmenClarityId[];
  /** Quantos presságios o estado guarda (o mais antigo sai). */
  readonly kept: number;
  /** "Cerca de N": o múltiplo a que a contagem do presságio parcial é arredondada. */
  readonly roundTo: number;
};

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

const SAME: Ratio = { num: 1, den: 1 };
const NO_FIREWOOD: Ratio = { num: 0, den: 1 };

// GDD §5.2, §5.3, §5.6 e §6.2. Todo número de jogo da v0.1 vive aqui ou em buildings.ts.
export const balance: Balance = {
  resources: {
    food: { label: 'Comida' },
    wood: { label: 'Madeira' },
    stone: { label: 'Pedra' },
    gold: { label: 'Ouro' },
    // O ferro vem da Mina Abandonada, do Mercado e dos Veios com posto ativo (D-23).
    iron: { label: 'Ferro' },
  },
  initial: {
    villagers: 5,
    resources: { food: 180, wood: 120, stone: 65, gold: 250, iron: 0 },
  },
  production: {
    perWorkerPerHour: { farm: 10, lumberMill: 8, quarry: 5, goldMine: 4 },
    levelBonus: { num: 2, den: 10 },
  },
  consumption: { foodPerVillagerPerHour: 1 },
  housing: { capacityPerLevel: { townHall: 5, housing: 5 } },
  recruitment: {
    cost: { food: 50, gold: 10 },
    durationMs: 20 * MINUTE_MS,
    maxQueue: 5,
    maxPerOrder: 5,
  },
  construction: {
    costFactor: { num: 16, den: 10 },
    costFactorByBuilding: { townHall: { num: 18, den: 10 } },
    timeFactor: { num: 3, den: 2 },
    maxDurationMs: 8 * HOUR_MS,
    cancelRefund: { num: 8, den: 10 },
    // GDD §6.1 e §6.3 (ADR 0013, decisão 18): o Salão no nível 4 abre a segunda fila.
    queues: 2,
    secondQueueTownHallLevel: 4,
    gateLevelsAboveTownHall: 1,
  },
  // GDD §5.2 e §5.5 (ADR 0013, decisão 17).
  storage: {
    baseCapacity: 500,
    buildings: {
      granary: {
        resources: ['food'],
        level1: 1000,
        perLevel: 600,
        unbuilt: { label: 'Despensa', article: 'a' },
      },
      warehouse: {
        // O ferro divide o Armazém com a madeira e a pedra, cada um com o seu limite (GDD §5.5:
        // "cada"; ADR 0019, decisão 3).
        resources: ['wood', 'stone', 'iron'],
        level1: 1000,
        perLevel: 600,
        unbuilt: { label: 'Pátio', article: 'o' },
      },
    },
  },
  famine: { productionMultiplier: { num: 3, den: 4 } },
  // GDD §5.3 e §5.4 (ADR 0013, decisões 1 e 13). A adaptação dura um dia de jogo: o teste de
  // conteúdo confere contra `calendar.dayMs`.
  craft: {
    adaptationMs: 2 * HOUR_MS,
    adaptationMultiplier: { num: 1, den: 2 },
    experiencePerDay: 4,
    experienceLossPerDay: 8,
    maxExperience: 100,
    masteryBonus: { num: 3, den: 10 },
    occupiedWorkersPerLevel: 1,
  },
  // GDD §5.6 e §5.7 (ADR 0013, decisões 1 e 19; ADR 0016, itens 2 e 3). 24 h de jogo de comida
  // são 12 dias de jogo. A deserção conta tempo real, em qualquer ritmo: 12 h de fome de
  // carência, depois um aldeão a cada 2 h; e a fome que reabre menos de 2 h depois de acabar é
  // a mesma. O teste de conteúdo confere as contas.
  morale: {
    base: 50,
    foodReserve: { coverMs: 24 * HOUR_MS, bonus: 10 },
    famine: -20,
    faminePerDay: -2,
    housingFull: -10,
    cold: -20,
    multiplier: { base: { num: 3, den: 4 }, perPoint: { num: 1, den: 200 } },
    bands: [
      { id: 'desperate', max: 24, label: 'Desesperado' },
      { id: 'restless', max: 49, label: 'Inquieto' },
      { id: 'content', max: 74, label: 'Contente' },
      { id: 'proud', max: 100, label: 'Orgulhoso' },
    ],
    arrival: { minMorale: 80, chance: { num: 1, den: 5 } },
    departure: { maxMorale: 25, chance: { num: 1, den: 5 } },
    famineDesertionAfterRealMs: 12 * HOUR_MS,
    famineDesertionEveryRealMs: 2 * HOUR_MS,
    famineResumeWithinRealMs: 2 * HOUR_MS,
    populationFloor: 3,
  },
  winter: { cold: { productionMultiplier: { num: 4, den: 5 } } },
  // GDD §4.1: a tabela de efeitos das estações, em frações.
  calendar: {
    dayMs: 2 * HOUR_MS,
    seasons: [
      {
        id: 'spring',
        label: 'Primavera',
        article: 'a',
        days: 24,
        effects: {
          production: {
            food: { num: 6, den: 5 },
            wood: SAME,
            stone: SAME,
            gold: SAME,
            iron: SAME,
          },
          recruitmentDuration: { num: 4, den: 5 },
          constructionDuration: SAME,
          expeditionDuration: SAME,
          firewoodPerVillagerPerHour: NO_FIREWOOD,
        },
      },
      {
        id: 'summer',
        label: 'Verão',
        article: 'o',
        days: 24,
        effects: {
          production: {
            food: SAME,
            wood: { num: 23, den: 20 },
            stone: { num: 23, den: 20 },
            gold: SAME,
            iron: SAME,
          },
          recruitmentDuration: SAME,
          constructionDuration: SAME,
          expeditionDuration: { num: 17, den: 20 },
          firewoodPerVillagerPerHour: NO_FIREWOOD,
        },
      },
      {
        id: 'autumn',
        label: 'Outono',
        article: 'o',
        days: 24,
        effects: {
          production: {
            food: { num: 13, den: 10 },
            wood: SAME,
            stone: SAME,
            gold: { num: 11, den: 10 },
            iron: SAME,
          },
          recruitmentDuration: SAME,
          constructionDuration: SAME,
          expeditionDuration: SAME,
          firewoodPerVillagerPerHour: NO_FIREWOOD,
        },
      },
      {
        id: 'winter',
        label: 'Inverno',
        article: 'o',
        days: 12,
        effects: {
          production: {
            food: { num: 2, den: 5 },
            wood: { num: 4, den: 5 },
            stone: { num: 4, den: 5 },
            gold: SAME,
            iron: SAME,
          },
          recruitmentDuration: SAME,
          constructionDuration: { num: 3, den: 2 },
          expeditionDuration: SAME,
          firewoodPerVillagerPerHour: { num: 1, den: 2 },
        },
      },
    ],
  },
  settlement: { nameMinLength: 2, nameMaxLength: 24 },
  objectives: { maxActive: 3 },
  // GDD §12.1, só com as linhas da v0.2 (ADR 0013, decisão 19a). O percentual de cada frase é
  // conferido contra o fator pelo teste de conteúdo.
  difficulties: {
    peasant: {
      label: 'Camponês',
      description:
        'O Celeiro e o Armazém guardam 25% a mais, ninguém deserta por fome e o Conselho, sem resposta sua, decide sem cobrar nada do feudo. Em expedição, seus heróis só se ferem.',
      recommended: false,
      storageCapacity: { num: 5, den: 4 },
      famineDesertion: false,
      heroCapture: 'injury',
      cunning: { num: 3, den: 10 },
      siegeFactor: { num: 7, den: 10 },
      siegeGrowth: 'years',
    },
    lord: {
      label: 'Senhor',
      description:
        'O feudo como foi pensado: a fome longa faz aldeões desertarem e o Conselho, sem resposta sua, decide sem cobrar nada do feudo. Em expedição, seus heróis podem ser capturados, e um resgate os traz de volta.',
      recommended: true,
      storageCapacity: { num: 1, den: 1 },
      famineDesertion: true,
      heroCapture: 'capture',
      cunning: { num: 1, den: 2 },
      siegeFactor: { num: 1, den: 1 },
      siegeGrowth: 'years',
    },
    ironKing: {
      label: 'Rei de Ferro',
      description:
        'O Celeiro e o Armazém guardam 20% a menos, a fome longa faz aldeões desertarem e o Conselho, sem resposta sua, escolhe o caminho mais duro. Em expedição, seus heróis podem morrer. A Horda volta maior contra quem a venceu.',
      recommended: false,
      storageCapacity: { num: 4, den: 5 },
      famineDesertion: true,
      heroCapture: 'death',
      cunning: { num: 4, den: 5 },
      siegeFactor: { num: 13, den: 10 },
      siegeGrowth: 'victories',
    },
  },
  // GDD §4.2 (ADR 0013, decisão 2). A descrição é a conta "ano de jogo ÷ ritmo", conferida pelo
  // teste de conteúdo: mudar o calendário ou um ritmo sem mudar a frase quebra o teste.
  paces: [
    {
      timeScale: 3,
      label: 'Rápido',
      description: 'um ano em 56 horas',
      hint: 'Para quem volta várias vezes ao dia e quer ver o inverno ainda nesta semana.',
      recommended: true,
    },
    {
      timeScale: 1,
      label: 'Normal',
      description: 'um ano em 7 dias',
      hint: 'Uma semana, um ano: para quem passa pelo feudo duas ou três vezes por dia.',
      recommended: false,
    },
    {
      timeScale: 0.5,
      label: 'Tranquilo',
      description: 'um ano em 14 dias',
      hint: 'Para quem abre o jogo uma vez por dia: o feudo anda devagar e espera por você.',
      recommended: false,
    },
  ],
  // GDD §7.1 (ADR 0014, decisões 1 e 18): um sorteio a cada 4 dias de jogo, no máximo 2 cartas
  // à espera, e 24 h reais para responder, em qualquer ritmo.
  council: {
    drawIntervalDays: 4,
    maxPending: 2,
    expiryRealMs: 24 * HOUR_MS,
  },
  // GDD §8.2 (ADR 0014, decisões 10 e 11): a subida, o sorteio da incursão (a chance é a Ameaça
  // menos `raidChanceAbove`, em %), o tamanho, a queda, o prazo até ela chegar, a Torre e a
  // Paliçada. O que cada incursão custa está em `raids`. O aviso da Torre é tempo real (ADR
  // 0016, item 4): 1 h no nível 1 e 2 h no nível 2, em qualquer ritmo.
  //
  // A subida, a queda e o limiar da média foram reequilibrados depois da revisão das Fases D e E
  // (eram +5, −10 e 60): com eles a Ameaça subia até 90-100 e ficava, e toda incursão sorteada
  // era média. Com +2, −35 e 70 ela oscila entre a calmaria e a marca dos 40, quase toda
  // incursão é leve, e as médias vêm com o outono (docs/balance-v0.2.md, seção 16).
  threat: {
    max: 100,
    tileClearedDrop: 30,
    perActiveTilePerDay: 2,
    seasonPerDay: { autumn: 3 },
    seasonEnemy: { autumn: 'wolves' },
    chronicleMarks: [40, 70],
    raidChanceAbove: 40,
    mediumRaidAbove: 70,
    raidDrop: 35,
    raidLeadMs: 6 * HOUR_MS,
    // Os níveis 3 a 5 (ADR 0020, "Números aprovados … D-7"): 3, 4 e 5 h reais, o dano de
    // 12 × (nível − 2) das torres e a composição revelada por partes.
    watchtowerLevels: [
      { warningRealMs: 1 * HOUR_MS, revealsRaidSize: false, composition: 'none', towerDamage: 0 },
      { warningRealMs: 2 * HOUR_MS, revealsRaidSize: true, composition: 'none', towerDamage: 0 },
      {
        warningRealMs: 3 * HOUR_MS,
        revealsRaidSize: true,
        composition: 'archetypes',
        towerDamage: 12,
      },
      {
        warningRealMs: 4 * HOUR_MS,
        revealsRaidSize: true,
        composition: 'approximate',
        towerDamage: 24,
      },
      { warningRealMs: 5 * HOUR_MS, revealsRaidSize: true, composition: 'exact', towerDamage: 36 },
    ],
    approximateRoundTo: 5,
    // Da Muralha de Pedra em diante a regra da v0.2 não muda (as incursões de hoje são leves ou
    // médias, e o nível 2 já segura as duas): o que cresce é a vida de cada ala (`wall`), que a
    // batalha das incursões usa a partir da V4E-T2. Decisão do agente, por aprovar.
    palisadeLevels: [
      { absorbs: 'light' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
    ],
    palisadeBreach: { num: 1, den: 2 },
  },
  // GDD §8.2 e §5.7 (ADR 0014, decisões 10 e 20). Os uivos soam no início do 10º dia de jogo do
  // ano 1 e os lobos chegam no início do 16º (30 h de jogo). O ferido fica de cama um dia de
  // jogo: o teste de conteúdo confere contra `calendar.dayMs`.
  raids: {
    scripted: [
      { id: 'wolvesYear1', enemy: 'wolves', size: 'light', atGameDay: 16, howlAtGameDay: 10 },
    ],
    damage: {
      wolves: {
        light: { lossRatio: { num: 1, den: 10 }, resources: ['food', 'wood'], injuries: 1 },
        medium: { lossRatio: { num: 3, den: 20 }, resources: ['food', 'wood'], injuries: 2 },
      },
      raiders: {
        light: { lossRatio: { num: 1, den: 10 }, resources: ['food', 'wood'], injuries: 1 },
        medium: { lossRatio: { num: 3, den: 20 }, resources: ['food', 'wood'], injuries: 2 },
      },
      horde: {
        light: { lossRatio: { num: 1, den: 10 }, resources: ['food', 'wood'], injuries: 1 },
        medium: { lossRatio: { num: 3, den: 20 }, resources: ['food', 'wood'], injuries: 2 },
      },
    },
    injuryMs: 2 * HOUR_MS,
    moraleOnLosses: -10,
    moraleLossDays: 2,
    moraleLabel: 'Incursão sofrida',
  },
  // GDD §9.1 (ADR 0017, decisões 3, 5 e 7). O soldo é por hora de jogo e cresce com o nível do
  // herói (resposta do autor de 2026-10-07): 2 no nível 1, como sempre foi, e dez vezes isso no
  // nível 10. A tabela é escrita número a número, e o teste do motor a confere.
  // Os prazos do atraso contam tempo real, em qualquer ritmo: 12 h para o Descontente, 24 h
  // para o primeiro herói partir, depois um a cada 2 h; e o atraso que reabre menos de 2 h
  // depois de fechar é o mesmo. O poder é ataque + defesa + vida ÷ 10. A tabela de experiência
  // é 100 × n^1,5, arredondado para baixo: o teste de conteúdo confere número a número.
  heroes: {
    wagePerHourByLevel: [2, 3, 4, 6, 8, 10, 12, 15, 18, 20],
    limitBase: 1,
    rosterCap: 12,
    arrivingCap: 4,
    arrears: {
      discontentAfterRealMs: 12 * HOUR_MS,
      leaveAfterRealMs: 24 * HOUR_MS,
      leaveEveryRealMs: 2 * HOUR_MS,
      resumeWithinRealMs: 2 * HOUR_MS,
      discontentFactor: { num: 4, den: 5 },
    },
    maxLevel: 10,
    levelBonus: { num: 8, den: 100 },
    xpToNext: [100, 282, 519, 800, 1118, 1469, 1852, 2262, 2700],
    power: { attack: SAME, defense: SAME, health: { num: 1, den: 10 } },
  },
  // GDD §8.1, ADR 0022 D-23/D-24. Prazo e taxa de ferro em tempo de jogo; reparo em madeira e pedra.
  outposts: {
    cost: { wood: 250, stone: 150, gold: 100 },
    repairCost: { wood: 125, stone: 75 },
    durationMs: 45 * MINUTE_MS,
    limit: 3,
    townHallLevel: 5,
    ironPerHour: 3,
    productionFactor: { num: 23, den: 20 },
    resources: { forest: 'wood', fields: 'food', hills: 'stone', ironVein: 'iron' },
  },
  chapel: {
    morale: 5,
    healingDuration: { num: 3, den: 4 },
    effectText: 'Moral +5; heróis com ferimentos novos têm prazo de cura 25% menor.',
  },
  // GDD §5.7, §6.1 e §9.1 (ADR 0017, decisões 4, 5 e 10). 24 h de jogo são 12 dias de jogo: a
  // rotação e o festival duram o mesmo, um dia real no Normal e 8 h no Rápido. O teste de
  // conteúdo confere as contas contra `calendar.dayMs` e a lista contra `buildings.tavern`.
  tavern: {
    offersByLevel: [2, 2, 3, 3, 3],
    rotationMs: 24 * HOUR_MS,
    moralePerLevel: 5,
    heroLimitPerLevel: 1,
    festival: {
      cost: { food: 100, gold: 50 },
      morale: 15,
      durationMs: 24 * HOUR_MS,
      moraleLabel: 'Festival na Taverna',
    },
  },
  // GDD §9.2 (ADR 0017, decisões 1 e 7; ADR 0018, decisões 11 a 13). A espera da encruzilhada é
  // de 12 h reais em qualquer ritmo. O desfecho compara `poder × sorte` com a dificuldade: 1,3
  // para o Sucesso Pleno, 1 para o Sucesso, 0,7 para o Revés. O Sucesso Pleno traz o saque do nó
  // e mais um quarto, o Sucesso, o saque, o Revés, metade, e o Desastre, nada; a experiência
  // segue as mesmas partes, mas o Desastre ainda ensina um quarto. A Guilda sustenta 1, 2, 2 e 3
  // expedições. Um caminho tem de 2 a 5 nós (a Patrulha tem 2), cada um de 5 a 60 minutos de jogo
  // (o Pântano Nebuloso tem cinco nós em cinco horas; pendência D-5).
  expeditions: {
    crossroadsWaitRealMs: 12 * HOUR_MS,
    outcome: {
      full: { num: 13, den: 10 },
      success: SAME,
      setback: { num: 7, den: 10 },
    },
    luck: { min: 85, max: 115, base: 100 },
    lootShare: {
      full: { num: 5, den: 4 },
      success: SAME,
      setback: { num: 1, den: 2 },
      disaster: { num: 0, den: 1 },
    },
    xpShare: {
      full: { num: 5, den: 4 },
      success: SAME,
      setback: { num: 1, den: 2 },
      disaster: { num: 1, den: 4 },
    },
    slotsByGuildLevel: [1, 2, 2, 3],
    reportsKept: 3,
    variantsPerModel: 3,
    teamMax: 4,
    graph: {
      minDepth: 2,
      // V4F-T1: quatro provas, saída da Fortaleza e retorno cumprem as seis horas do ADR 0020/17.
      maxDepth: 6,
      maxSteps: 8,
      minNodeMs: 5 * MINUTE_MS,
      maxNodeMs: 60 * MINUTE_MS,
    },
  },
  // GDD §9.1 (ADR 0017, decisão 8): o ferimento leve dura 2 h de jogo e o grave, 12 h de jogo.
  // No sorteio de quem sofre o desfecho, um herói comum pesa 5; o Corajoso pesa 6.
  injuries: {
    durationMs: { light: 2 * HOUR_MS, severe: 12 * HOUR_MS },
    harmWeight: 5,
  },
  // GDD §9.1 (ADR 0018, decisão 15): o arsenal guarda 30 itens.
  equipment: {
    inventoryCap: 30,
    // ADR 0019, decisão 5: 1 ponto por expedição concluída; reparo a 1 ferro por ponto nos itens
    // Comuns e Incomuns e a 2 nos Raros e Épicos, 2 min de jogo por ponto.
    wearPerExpedition: 1,
    // V4D-T3.2 (número do agente, por aprovar): 1 ponto por batalha comandada.
    wearPerBattle: 1,
    repair: {
      ironPerPoint: { common: 1, uncommon: 1, rare: 2, epic: 2 },
      msPerPoint: 2 * MINUTE_MS,
    },
  },
  // GDD §5.9 (ADR 0018, decisão 16). Os preços em milésimos de ouro por unidade: 1,0, 1,2 e 2,0.
  // O passo de até ±5% por dia de jogo, a volta de um décimo da distância até a base, o piso em
  // 60% e o teto em 160% dela; a venda a 85% da compra; 200 unidades por recurso por dia e por
  // nível. A comida custa 30% a mais no outono e no inverno (GDD §4.1). O teste de conteúdo
  // confere que o piso, o teto e as marcas dão milésimos inteiros em cada preço-base.
  market: {
    resources: ['food', 'wood', 'stone', 'iron'],
    // O ferro a 8,0 de ouro (V4B-T1; ADR 0019, decisão 3), sem fator de estação, com o mesmo
    // volume e a mesma venda a 85% dos outros.
    basePrice: { food: 1000, wood: 1200, stone: 2000, iron: 8000 },
    sellRatio: { num: 17, den: 20 },
    dailyVolumePerLevel: 200,
    walk: {
      maxStepPerMille: 50,
      reversion: { num: 1, den: 10 },
      floor: { num: 3, den: 5 },
      ceiling: { num: 8, den: 5 },
    },
    seasonal: { food: { autumn: { num: 13, den: 10 }, winter: { num: 13, den: 10 } } },
    // As marcas da Crônica ficam a 15% da base (revisão da Fase E, R3). A 80% e 125% o passeio
    // quase nunca as cruzava (6 linhas em 100 anos de jogo); a 90% e 110%, que foi a primeira
    // proposta, davam 12 linhas por ano de jogo, uma por semana; a 85% e 115% são 2,2 por ano.
    // O piso e o teto do passeio não mudaram. Decidido na revisão; o autor não leu.
    swing: { low: { num: 17, den: 20 }, high: { num: 23, den: 20 } },
    // ADR 0018, decisão 17. Uma caravana por vez a partir do Mercado Nv2; duas a partir do Nv4.
    // Com a Torre no nível 2 a conta daria zero: o piso de 2% mantém a escolha da escolta.
    // A caravana paga 15% sobre o balcão (resposta do autor de 2026-10-07): 17/20 × 23/20 =
    // 0,9775 do preço de compra, e comprar para revender por caravana sempre perde. Era 7/5,
    // que dava 1,19 (revisão da Fase E, D1). O schema recusa o número que reabrir a manobra.
    caravan: {
      // O que uma caravana leva: o ferro fica de fora (ADR 0019, decisão 3, "sem caravana de
      // ferro"). Na ordem de `market.resources`.
      resources: ['food', 'wood', 'stone'],
      requiresLevel: 2,
      maxUnits: 300,
      tripMs: 4 * HOUR_MS,
      priceRatio: { num: 23, den: 20 },
      slotsByLevel: [0, 1, 1, 2, 2],
      ambush: {
        basePercent: 10,
        perWatchtowerLevel: 5,
        floorPercent: 2,
        lossRatio: { num: 1, den: 2 },
      },
    },
  },
  // ADR 0018, decisão 18 e `masters (V3E-T3.1)`. A adaptação dura um dia de jogo, como a de quem
  // troca de ofício: o teste de conteúdo confere contra `calendar.dayMs`. O teto é um Mestre
  // por edifício produtivo: o quinto não teria onde render.
  masters: {
    bonus: { num: 3, den: 20 },
    maxPerBuilding: 1,
    adaptationMs: 2 * HOUR_MS,
    rosterCap: 4,
  },
  // ADR 0019, decisão 4: 2 de ferro e 1 de madeira por arma, 6 min de jogo cada, lotes de até 10.
  smithy: {
    weaponsLabel: 'Armas',
    recipe: { iron: 2, wood: 1 },
    perWeaponMs: 6 * MINUTE_MS,
    speedPerLevel: { num: 1, den: 10 },
    batchMax: 10,
  },
  // ADR 0019, decisão 7: limite de 10 por nível do Quartel, treino 5% mais rápido por nível,
  // lotes de até 10 e 1,5 de comida por soldado por hora de jogo.
  army: {
    // Proposta F-3: 3 h ao todo (ida e volta), paliçada Nv1 por ala, saque fixo sem sorteio.
    campaign: {
      travelMs: 90 * 60_000,
      campWall: 60,
      minCommanders: 1,
      campGarrison: {
        spring: [
          { wing: 'left', line: 'front', unit: 'raider', count: 4 },
          { wing: 'center', line: 'front', unit: 'raider', count: 6 },
          { wing: 'center', line: 'back', unit: 'banditArcher', count: 2 },
          { wing: 'right', line: 'front', unit: 'raider', count: 4 },
        ],
        summer: [
          { wing: 'left', line: 'front', unit: 'raider', count: 6 },
          { wing: 'center', line: 'front', unit: 'raider', count: 8 },
          { wing: 'center', line: 'back', unit: 'banditArcher', count: 3 },
          { wing: 'right', line: 'front', unit: 'raider', count: 6 },
        ],
        autumn: [
          { wing: 'left', line: 'front', unit: 'raider', count: 8 },
          { wing: 'center', line: 'front', unit: 'raider', count: 10 },
          { wing: 'center', line: 'back', unit: 'banditArcher', count: 4 },
          { wing: 'right', line: 'front', unit: 'raider', count: 8 },
        ],
        winter: [
          { wing: 'left', line: 'front', unit: 'raider', count: 10 },
          { wing: 'center', line: 'front', unit: 'raider', count: 12 },
          { wing: 'center', line: 'back', unit: 'banditArcher', count: 5 },
          { wing: 'right', line: 'front', unit: 'raider', count: 10 },
        ],
      },
      loot: { food: 40, wood: 30, gold: 50 },
    },
    capPerLevel: 10,
    trainingSpeedPerLevel: { num: 1, den: 20 },
    batchMax: 10,
    foodPerSoldierPerHour: { num: 3, den: 2 },
    // ADR 0019, decisão 9: até 5 formações salvas, até 20 soldados por posto (30 com o Quartel
    // no nível 5 ou acima).
    formationsCap: 5,
    postMax: 20,
    postMaxFromLevel: { level: 5, max: 30 },
    formationNameMinLength: 1,
    formationNameMaxLength: 30,
    // V4D-T1.6: os três relatórios de batalha mais recentes, como os de expedição.
    reportsKept: 3,
    militia: {
      maxShare: { num: 1, den: 2 },
      readyShare: { num: 1, den: 4 },
      unit: 'militia',
      takesDamage: { num: 5, den: 4 },
    },
  },
  // GDD §10.1 a §10.4 e ADR 0019, decisão 11 (os fatores do GDD em fração). Propostas do agente
  // (V4D-T1.3, por aprovar): o dano do Mago (20), a experiência do comandante (40, metade na
  // derrota) e a cura da Clériga sobre a vida da Frente no começo da batalha.
  battle: {
    maxRounds: 12,
    previewRuns: 200,
    previewEnemy: {
      units: { light: 24, medium: 40 },
      shares: {
        left: { front: 25, back: 0 },
        center: { front: 30, back: 15 },
        right: { front: 25, back: 5 },
      },
    },
    luck: { min: 90, max: 110 },
    absorb: { num: 1, den: 2 },
    minDamage: { num: 1, den: 5 },
    flank: { num: 5, den: 4 },
    counter: { num: 3, den: 2 },
    shieldbearerShare: { num: 1, den: 2 },
    wall: {
      enemyRangedFactor: { num: 7, den: 10 },
      coverFactor: { num: 6, den: 5 },
      ignoresHalfShare: { num: 1, den: 2 },
    },
    towers: { fromLevel: 3, damagePerLevel: 12 },
    morale: { start: 100, perSquad: 10, perWing: 20, perCommander: 15, routAtOrBelow: 30 },
    undeadFactor: { num: 2, den: 1 },
    commanderXp: 40,
    commanderXpShare: { won: { num: 1, den: 1 }, lost: { num: 1, den: 2 } },
    // V4D-T3.2 (número do agente, por aprovar): grave com metade da ala perdida.
    commanderInjury: { severeAtLoss: { num: 1, den: 2 } },
  },
  // Propostas do agente, D-21 a D-23, respondidas pelo autor: astúcia do ADR 0020 (3/10, 1/2, 4/5).
  horde: {
    counterWeights: { spearman: 100, swordsman: 100, archer: 100, knight: 100, shieldbearer: 0 },
    sabotage: {
      maxPerYear: 3,
      waveReduction: { num: 3, den: 20 },
      alertIncrease: { num: 1, den: 10 },
      guardIncreasePerAttempt: { num: 1, den: 10 },
    },
  },
  // Proposta G-19: pesos inteiros conservadores; não concede recurso ou Legado.
  score: {
    populationMax: 1,
    battlesWon: 10,
    expeditions: 5,
    expeditionLimit: 12,
    cards: 1,
    siegeVictory: 100,
    siegeGlorious: 50,
    feat: 25,
  },
  siege: {
    waveIntervalRealMs: 60 * MINUTE_MS,
    waveYearFactors: hordeWaveYearFactors,
    wavePlaces: hordeWavePlaces,
    fall: {
      resourcesLost: { num: 3, den: 10 },
      populationLost: { num: 1, den: 5 },
      buildingsDamaged: 2,
      levelsLost: 2,
    },
    reconstruction: { costFactor: { num: 4, den: 5 }, days: 2 },
    mourning: { morale: -10, days: 1 },
    // Proposta G-9: mesma duração do luto; o ADR não quantifica a duração da festa.
    feast: { morale: 15, days: 1 },
    // Proposta G-9: desconto conservador de 20%, só no custo do reparo da muralha.
    aftermathRepairFactor: { num: 4, den: 5 },
  },
  omens: {
    chancePercent: 35,
    perTowerLevelAbove1: 10,
    maxChancePercent: 90,
    clarityByLevel: ['vague', 'vague', 'partial', 'partial', 'exact'],
    kept: 6,
    roundTo: 5,
  },
  // A vida por ala (aprovada pelo autor em 2026-10-23, D-7): 60 e 100 nos níveis da Paliçada (as
  // premissas dos cenários de docs/content-v0.4.md, seção 2), depois 200, 320, 500 e 800.
  wall: {
    hpByLevel: [60, 100, 200, 320, 500, 800],
    repair: {
      stoneRatio: { num: 1, den: 2 },
      goldRatio: { num: 1, den: 1 },
      quarterMs: 15 * MINUTE_MS,
    },
  },
};
