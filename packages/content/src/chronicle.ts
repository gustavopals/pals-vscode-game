import type { EnemyId, MoraleBandId, ProductionBuildingId } from './ids';

export const EVENT_TYPES = [
  'vowsTaken',
  'relicFound',
  'relicPlaced',
  'relicRemoved',
  'siegeWon',
  'siegeGlorious',
  'siegeFell',
  'warlordSlain',
  'militiaCalled',
  'militiaDisbanded',
  'reconstructionStarted',
  'siegeScheduled',
  'siegeWaveFought',
  'battlePlanSet',
  'waveFormationSwapped',
  'armyMarched',
  'campAssaulted',
  'armyReturned',
  'vigilChanged',
  'dayStarted',
  'seasonChanged',
  'yearStarted',
  'yearNamed',
  'yearSign',
  'featEarned',
  'yearEnded',
  'constructionStarted',
  'constructionAutoStarted',
  'constructionFinished',
  'constructionCancelled',
  'buildingFounded',
  'recruitmentStarted',
  'recruitmentFinished',
  'famineStarted',
  'famineEnded',
  'coldStarted',
  'coldEnded',
  'storageFilled',
  'storageWasted',
  'craftMastered',
  'moraleBandChanged',
  'villagerArrived',
  'villagerLeft',
  'villagerDeserted',
  'cardDrawn',
  'cardAnswered',
  'cardExpired',
  'cardEffectApplied',
  'threatRose',
  'wolvesHowl',
  'raidAnnounced',
  'raidRepelled',
  'raidSuffered',
  'villagerInjured',
  'villagerRecovered',
  'wageArrearsStarted',
  'wageArrearsEnded',
  'heroDiscontent',
  'heroLeft',
  'heroDismissed',
  'heroJoined',
  'heroHired',
  'festivalHeld',
  'festivalEnded',
  'expeditionSent',
  'expeditionNodeResolved',
  'expeditionNodeFailed',
  'expeditionAtCrossroads',
  'expeditionPathChosen',
  'expeditionPostureDecided',
  'expeditionReturned',
  'expeditionLost',
  'heroInjured',
  'heroRecovered',
  'heroCaptured',
  'heroDied',
  'heroRescued',
  'heroLeveledUp',
  'itemFound',
  'itemSold',
  'itemEquipped',
  'itemUnequipped',
  'destinationRevealed',
  'outpostNamed',
  'offeringMade',
  'storyArrived',
  'storyAnswered',
  'warlordSpoke',
  'warlordRose',
  'promiseMade',
  'promiseKept',
  'bondStirred',
  'bondDecided',
  'bondEnded',
  'seasonPortrait',
  'bellSheetArrived',
  'bellSheetNoted',
  'bellOrdered',
  'bellEnded',
  'bellScene',
  'bellYear',
  'blessingEnded',
  'lessonStarted',
  'lessonCancelled',
  'lessonLearned',
  'teacherLeft',
  'customShown',
  'eveningTale',
  'familyArrived',
  'companyHired',
  'companyLeft',
  'featsRemembered',
  'outpostStarted',
  'outpostClaimed',
  'outpostDamaged',
  'outpostRepaired',
  'mapRevealed',
  'sanctuaryExplored',
  'threatTileCleared',
  'threatTileRestored',
  'marketTraded',
  'marketPriceSwing',
  'caravanSent',
  'caravanArrived',
  'caravanAmbushed',
  'masterArrived',
  'masterWaiting',
  'masterAssigned',
  'forgeStarted',
  'forgeCancelled',
  'weaponsForged',
  'trainingStarted',
  'trainingCancelled',
  'soldiersTrained',
  'trainingShortfall',
  'soldiersDisbanded',
  'formationSaved',
  'formationActivated',
  'formationDeleted',
  'battleFought',
  'commanderInjured',
  'commanderDied',
  'battleSimulated',
  'itemWorn',
  'repairStarted',
  'itemRepaired',
  'wallRepairStarted',
  'wallRepaired',
  'wallDamaged',
  'omenSeen',
  'fortressAppeared',
  'campAppeared',
  'hordeSabotaged',
  'hordeAlerted',
  'objectiveCompleted',
  'settlementRenamed',
  'firstNightArrived',
  'firstNightAnswered',
  'gatesClosed',
  'gatesOpened',
  'raidTurnedAway',
  'siegeTurnedAway',
] as const;
export type GameEventType = (typeof EVENT_TYPES)[number];

/**
 * Marcadores aceitos nos modelos de frase:
 * {dia} dia da estação · {estacao} "Primavera" · {aEstacao} "a Primavera" · {daEstacao} "da Primavera"
 * {ano} · {feudo} · {edificio} "a Serraria" · {nivel} · {quantidade} · {objetivo} · {recompensa}
 * {alivio} por que o frio passou: uma das frases de `coldReliefs`
 * {deposito} onde o recurso fica: "o Celeiro", "a despensa" · {recurso} "comida"
 * {perda} o que se perdeu: "120 de comida e 40 de madeira"
 * {artifices} quem trabalha no edifício: "os lenhadores" · {feito} o que se diz de quem domina o
 * ofício: as duas frases vêm de `craftGuilds`
 * {moral} a faixa da moral, em minúscula: "inquieto"
 * {aldeao} quem partiu: "um lenhador" (de `craftGuilds`) ou "um aldeão sem ofício"
 * {carta} o título de uma carta do Conselho: "Tábuas para as reservas"
 * {opcao} a opção escolhida, em minúscula, para o meio da frase: "conservar as reservas"
 * {ameaca} a Ameaça, de 0 a 100, depois de subir: "45"
 * {inimigo} quem ataca, em minúscula: "lobos" (de `enemies`)
 * {bando} o que os vigias contaram: "uma matilha pequena" (de `enemies`)
 * {heroi} o nome de um herói: "Edda"
 * {classe} a classe dele, em minúscula e concordando com o nome: "guerreira", "arqueiro"
 * {preco} o ouro que uma contratação custou, já com o desconto: "88"; no Mercado, o ouro de uma
 * negociação inteira, com as casas que tiver: "154,7"
 * {expedicao} o nome de uma expedição: "Patrulha dos Arredores"
 * {herois} quem vai nela, pelo nome: "Edda e Rolf"
 * {no} o título de um nó do caminho: "A ronda pelas cercas"
 * {desfecho} o desfecho de um nó, em minúscula: "sucesso pleno"
 * {postura} a Postura da expedição, em minúscula: "cautelosa"
 * {saque} o que a expedição trouxe: "22 de ouro e 15 de madeira"
 * {item} o nome de um item: "Lança de caça"
 * {destino} o nome de um destino revelado: "Ruínas de Vel'Thar"
 * {lugar} um tile do mapa, com artigo: "o Covil de Lobos"
 * {mestre} um Mestre, com o tratamento ("Mestre Odo"), ou quem ensina na Academia ("Leocádia")
 *
 * Nas frases de uma incursão, {perda} é tudo o que ela custou, feridos inclusive ("18 de comida,
 * 12 de madeira e um aldeão ferido"), {nivel} é o nível da Paliçada que a teria detido e
 * {aldeao}, quem se feriu.
 */
export const CHRONICLE_PLACEHOLDERS = [
  'votos',
  'reliquia',
  'pressagio',
  'dia',
  'estacao',
  'aEstacao',
  'daEstacao',
  'ano',
  'feudo',
  'edificio',
  'nivel',
  'quantidade',
  'objetivo',
  'recompensa',
  'alivio',
  'deposito',
  'recurso',
  'perda',
  'artifices',
  'feito',
  // O Senhor da Guerra, pelo nome, e o que ele manda dizer.
  'rival',
  'fala',
  // A Promessa do Ano e o título de quem a cumpre.
  'promessa',
  'titulo',
  'moral',
  'aldeao',
  'carta',
  'opcao',
  'ameaca',
  'inimigo',
  'bando',
  'heroi',
  'heroi2',
  'heroiFerido',
  'classe',
  'preco',
  'expedicao',
  'herois',
  'no',
  'desfecho',
  'retorno',
  'postura',
  'saque',
  'item',
  'destino',
  'lugar',
  'mestre',
  // Uma lição da Academia, pelo nome.
  'licao',
  // A quantidade de um lote da forja e os pontos de um reparo, já no plural certo ("1 arma").
  'armas',
  // O lote de uma ordem do Quartel, já no plural certo ("3 lanceiros").
  'tropa',
  // O nome de uma formação salva.
  'formacao',
  'pontos',
  // Os fatores decisivos de uma batalha, em uma frase: "a muralha, as torres e o flanco".
  'fatores',
  // As alas da muralha de que a frase fala, com a vida que ficou: "a ala esquerda (40 de 200) e
  // o centro (120 de 200)".
  'alas',
  // A onda da Horda de que a frase de sabotagem fala ("a primeira onda", "a segunda onda").
  'onda',
] as const;
export type ChroniclePlaceholder = (typeof CHRONICLE_PLACEHOLDERS)[number];

// GDD Apêndice E: tom de crônica medieval, frases curtas.
export const chronicleTemplates: Record<GameEventType, string> = {
  // A primeira noite: cada cena e cada resposta têm a sua frase (`firstNight.ts`); estas são a reserva.
  firstNightArrived: 'Na primeira noite de {feudo}, houve quem esperasse a palavra do senhor.',
  firstNightAnswered: 'Na primeira noite de {feudo}, o senhor deu a palavra dele.',
  // Os portões fechados do Ano 1 (`gates.ts`).
  gatesClosed:
    'No {dia}º dia {daEstacao}, {feudo} fechou os portões. O vigia ficou com a chave e mostrou-a a todos, um por um.',
  gatesOpened:
    'No {dia}º dia {daEstacao}, abriram-se os portões de {feudo}. Do lado de fora esperavam um almocreve e um ganso, que não vinham juntos.',
  raidTurnedAway:
    'No {dia}º dia {daEstacao}, um bando achou fechados os portões de {feudo}. Bateu, esperou um pouco e foi embora.',
  siegeTurnedAway:
    'No {dia}º dia {daEstacao}, a Horda chegou a {feudo}, leu "fechado" no portão e discutiu se aquilo valia. Decidiu que valia, por este ano.',
  outpostNamed: 'No {dia}º dia {daEstacao}, mudou o nome do posto em {lugar}.',
  offeringMade: 'No {dia}º dia {daEstacao}, o altar recebeu uma oferenda pela {recompensa}.',
  storyArrived: 'No {dia}º dia {daEstacao}, uma lembrança bateu à porta de {feudo}: "{carta}".',
  storyAnswered: 'No {dia}º dia {daEstacao}, em "{carta}", {feudo} decidiu {opcao}.',
  warlordSpoke:
    'No {dia}º dia {daEstacao}, um mensageiro da Horda trouxe a {feudo} as palavras de {rival}: {fala}',
  warlordRose:
    'Com o Ano {ano} veio a notícia do norte: {rival} tomou o estandarte de quem caiu em {feudo}.',
  promiseMade:
    'No {dia}º dia {daEstacao}, diante do povo, {feudo} fez a Promessa do Ano: "{promessa}".',
  promiseKept: 'No {dia}º dia {daEstacao}, {feudo} cumpriu a Promessa do Ano. O povo diz {titulo}.',
  bondStirred:
    'No {dia}º dia {daEstacao}, {heroi} e {heroi2} voltaram a {feudo} com uma história entre os dois.',
  bondDecided:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} decidiu o que fazer de {heroi} e {heroi2}.',
  bellSheetArrived: 'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}.',
  bellSheetNoted:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} anotou "{carta}" no caderno do sino.',
  bellOrdered: 'No {dia}º dia {daEstacao}, o senhor de {feudo} disse o que se faria com o sino.',
  bellEnded: 'No {dia}º dia {daEstacao}, o lago de {feudo} respondeu.',
  bellScene: 'No {dia}º dia {daEstacao}, o lago de {feudo} deu mais o que contar.',
  bellYear: 'O lago de {feudo} teve o seu ano.',
  seasonPortrait: 'O feudo de {feudo} ao fim da estação.',
  bondEnded: 'No {dia}º dia {daEstacao}, {heroi} já não tinha {heroi2} em {feudo}.',
  blessingEnded: 'Ao fim do ano, cessou a {recompensa}.',
  // A Academia: cada lição tem as suas frases (`academy.ts`); estas são a reserva.
  lessonStarted: 'No {dia}º dia {daEstacao}, {mestre} começou a ensinar em {feudo}: {licao}.',
  lessonCancelled: 'No {dia}º dia {daEstacao}, a lição de {mestre} parou no meio em {feudo}.',
  lessonLearned: 'No {dia}º dia {daEstacao}, {feudo} aprendeu com {mestre}: {licao}.',
  teacherLeft: 'No {dia}º dia {daEstacao}, {mestre} despediu-se de {feudo}.',
  customShown: 'No {dia}º dia {daEstacao}, viu-se em {feudo} o que {mestre} ensinou.',
  eveningTale: 'Naquele inverno, {feudo} passou as noites ouvindo histórias.',
  familyArrived:
    'No {dia}º dia {daEstacao}, com os recém-chegados a {feudo} veio mais um da família, que não estava na conta.',
  companyHired:
    'No {dia}º dia {daEstacao}, {feudo} pagou adiantado à Companhia do Capitão Ildefonso. Os homens armaram as barracas, e o cozinheiro pediu um ajudante.',
  // A partida tem três frases (`academyTexts.company.left`); esta é a reserva.
  companyLeft: 'No {dia}º dia {daEstacao}, acabou o contrato da Companhia em {feudo}.',
  featsRemembered:
    'Na virada para o Ano {ano}, os escribas de {feudo} releram as Crônicas antigas e registraram o que já estava feito: {feito}.',
  outpostStarted: 'No {dia}º dia {daEstacao}, os pedreiros começaram um posto avançado em {lugar}.',
  outpostClaimed:
    'No {dia}º dia {daEstacao}, a bandeira de {feudo} foi hasteada no posto avançado de {lugar}.',
  outpostDamaged:
    'No {dia}º dia {daEstacao}, o ataque que rompeu a defesa danificou o posto avançado em {lugar}: a produção cessou até o reparo.',
  outpostRepaired:
    'No {dia}º dia {daEstacao}, os pedreiros repararam o posto avançado em {lugar}: a produção foi retomada.',
  mapRevealed: 'No {dia}º dia {daEstacao}, a Torre de Vigia avistou novas terras.',
  sanctuaryExplored:
    'No {dia}º dia {daEstacao}, os batedores de {feudo} alcançaram o Santuário e encontraram {reliquia}.',
  relicFound:
    'No {dia}º dia {daEstacao}, {feudo} recebeu uma relíquia: {reliquia}. O tesouro foi guardado para a Capela.',
  relicPlaced:
    'No {dia}º dia {daEstacao}, {reliquia} ganhou lugar na Capela de {feudo}. Seu efeito vale a partir do próximo amanhecer.',
  relicRemoved:
    'No {dia}º dia {daEstacao}, {reliquia} foi retirada da Capela de {feudo}. Seu efeito cessou.',

  siegeWon:
    'No {dia}º dia {daEstacao}, {feudo} resistiu ao Cerco do Inverno: Vitória, apesar das brechas.',
  siegeGlorious:
    'No {dia}º dia {daEstacao}, {feudo} venceu o Cerco do Inverno sem ala rompida: Vitória Gloriosa.',
  siegeFell:
    'No {dia}º dia {daEstacao}, o Cerco trouxe a Queda. {feudo} sobrevive em ruínas; haverá outra primavera.',
  warlordSlain:
    'No {dia}º dia {daEstacao}, o Senhor da Guerra tombou diante de {feudo}. A Longa Noite terminou.',
  militiaCalled: 'No {dia}º dia {daEstacao}, {feudo} convocou {quantidade} aldeões para a milícia.',
  militiaDisbanded: 'No {dia}º dia {daEstacao}, a milícia de {feudo} foi desfeita.',
  reconstructionStarted:
    'No {dia}º dia {daEstacao}, começou a Primavera da Reconstrução em {feudo}. O custo das novas obras cai temporariamente.',

  siegeScheduled:
    'No {dia}º dia {daEstacao}, os vigias de {feudo} marcaram a Vigília do Cerco do Inverno.',
  siegeWaveFought: 'No {dia}º dia {daEstacao}, {feudo} enfrentou {onda}: {desfecho}.',
  battlePlanSet: 'No {dia}º dia {daEstacao}, {feudo} confiou {onda} a {formacao}.',
  waveFormationSwapped:
    'No {dia}º dia {daEstacao}, {feudo} trocou a defesa de {onda} para {formacao}.',

  armyMarched:
    'No {dia}º dia {daEstacao}, os estandartes de {feudo} partiram contra o Acampamento de Saqueadores. Os postos deixados para trás aguardam a volta.',
  campAssaulted:
    'No {dia}º dia {daEstacao}, o exército de {feudo} enfrentou a paliçada dos saqueadores: {desfecho}.',
  armyReturned:
    'No {dia}º dia {daEstacao}, os estandartes de {feudo} voltaram do Acampamento. {retorno}',

  vigilChanged:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} mudou a Hora da Vigília. Os acontecimentos já marcados mantiveram sua hora.',
  dayStarted: 'Amanhece o {dia}º dia {daEstacao} em {feudo}.',
  seasonChanged: 'Chega {aEstacao} a {feudo}.',
  vowsTaken: '{feudo} firmou para o Ano {ano}: {votos}.',
  yearStarted: 'Começa o ano {ano} da Casa de {feudo}.',
  // As duas frases de verdade são as de cada ano (`years/`).
  yearNamed: 'O Ano {ano} de {feudo} ganhou nome.',
  yearSign: 'No {dia}º dia {daEstacao}, algo mudou no ar de {feudo}.',
  featEarned: 'Os escribas de {feudo} registram um novo Feito no ano {ano}: {feito}.',
  yearEnded:
    'Encerra-se o ano {ano} da Casa de {feudo}. Os escribas registram {pontos} pontos e os Feitos do ano.',
  constructionStarted:
    'No {dia}º dia {daEstacao}, os pedreiros começaram a erguer {edificio} ao {nivel}º nível.',
  // A planejada marcada "iniciar quando houver recursos", iniciada pelo motor (GDD §6.3).
  constructionAutoStarted:
    'No {dia}º dia {daEstacao}, com as reservas cheias, os pedreiros começaram sozinhos a erguer {edificio} ao {nivel}º nível.',
  constructionFinished:
    'No {dia}º dia {daEstacao}, os pedreiros ergueram {edificio} ao {nivel}º nível.',
  constructionCancelled:
    'No {dia}º dia {daEstacao}, os pedreiros largaram as ferramentas: {edificio} fica no {nivel}º nível.',
  buildingFounded: 'No {dia}º dia {daEstacao}, ergueu-se {edificio} em {feudo}.',
  recruitmentStarted:
    'No {dia}º dia {daEstacao}, o Salão mandou chamar novos aldeões: {quantidade}.',
  recruitmentFinished:
    'No {dia}º dia {daEstacao}, um novo aldeão se juntou ao feudo. Agora são {quantidade}.',
  famineStarted:
    'No {dia}º dia {daEstacao}, as despensas de {feudo} ficaram vazias. A fome começou.',
  famineEnded: 'No {dia}º dia {daEstacao}, voltou a haver pão em {feudo}. A fome acabou.',
  coldStarted:
    'No {dia}º dia {daEstacao}, queimou-se a última acha de lenha em {feudo}. O frio entrou nas casas.',
  coldEnded: 'No {dia}º dia {daEstacao}, {alivio} em {feudo}. O frio passou.',
  storageFilled:
    'No {dia}º dia {daEstacao}, {deposito} de {feudo} encheu: não cabe mais {recurso}, e o que chegar se perde.',
  // O dia do modelo é o que acabou: a conta fecha na virada.
  storageWasted:
    'No {dia}º dia {daEstacao}, a produção de {feudo} não coube nos depósitos e foi ao chão: {perda}.',
  // A experiência do ofício chegou ao máximo (GDD §5.4): uma vez por edifício e por ano.
  craftMastered: 'No {dia}º dia {daEstacao}, {artifices} de {feudo} dominaram o ofício: {feito}.',
  // A faixa da moral mudou (GDD §5.7). Cada faixa tem a sua frase, para quem sobe e para quem
  // desce, em `moraleBandTemplates`; esta só vale para uma faixa que ainda não tenha a dela.
  moraleBandChanged: 'No {dia}º dia {daEstacao}, o ânimo de {feudo} mudou: o povo está {moral}.',
  // Moral alta e vaga nas casas: um colono chega sem ninguém o chamar.
  villagerArrived:
    'No {dia}º dia {daEstacao}, um colono bateu ao portão, atraído pela fama de {feudo}. Agora são {quantidade}.',
  // Moral baixa: alguém vai embora.
  villagerLeft:
    'No {dia}º dia {daEstacao}, {aldeao} juntou a trouxa e deixou {feudo}: o povo anda sem ânimo. Restam {quantidade}.',
  // Fome longa: alguém foge (GDD §5.6).
  villagerDeserted:
    'No {dia}º dia {daEstacao}, {aldeao} fugiu da fome de {feudo} na calada da noite. Restam {quantidade}.',
  // O Conselho do Feudo (GDD §7). Estas são as frases gerais: cada carta pode trazer a sua para
  // a chegada (`arrival`), cada opção traz a da escolha (`chronicle`) e pode trazer a da
  // expiração (`expiredChronicle`), e o efeito que só aparece depois traz a dele (`hidden`).
  cardDrawn: 'No {dia}º dia {daEstacao}, o conselho de {feudo} pediu audiência: {carta}.',
  cardAnswered: 'No {dia}º dia {daEstacao}, o senhor de {feudo} decidiu sobre "{carta}": {opcao}.',
  // A carta expirou sem resposta: a frase diz qual e o que o conselho fez.
  cardExpired:
    'No {dia}º dia {daEstacao}, o conselho de {feudo} esperou em vão pelo senhor e decidiu sozinho sobre "{carta}": {opcao}.',
  // O efeito que a opção escondia: é aqui que o jogador o descobre.
  cardEffectApplied:
    'No {dia}º dia {daEstacao}, uma decisão antiga do conselho de {feudo} mostrou a que veio: {carta}.',
  // A Ameaça cruzou uma marca (GDD §8.2). Só quem tem a Torre de Vigia recebe a linha: sem
  // vigias, ninguém conta. Cada marca tem a sua frase em `threatMarkTemplates`; esta só vale
  // para uma marca que ainda não tenha a dela.
  threatRose:
    'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: a Ameaça chegou a {ameaca}.',
  // As incursões (GDD §8.2). Estas são as frases gerais: cada inimigo tem as dele em
  // `raidTemplates`, que contam como o bando chegou, o que a defesa fez e o que teria mudado o
  // desfecho; e quem se fere e quem sara, em `injuryTemplates`.
  wolvesHowl: 'No {dia}º dia {daEstacao}, ouviram-se uivos na mata ao redor de {feudo}.',
  raidAnnounced:
    'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: {inimigo} a caminho.',
  raidRepelled:
    'No {dia}º dia {daEstacao}, {inimigo} chegaram a {feudo} e recuaram diante da paliçada.',
  raidSuffered:
    'No {dia}º dia {daEstacao}, {inimigo} caíram sobre {feudo}: o ataque custou {perda}.',
  villagerInjured:
    'No {dia}º dia {daEstacao}, {aldeao} de {feudo} saiu ferido do ataque. Fica de cama até sarar.',
  villagerRecovered: 'No {dia}º dia {daEstacao}, {aldeao} de {feudo} sarou das feridas.',
  // O soldo dos heróis (GDD §9.1). O atraso abre no instante em que o ouro acaba com soldo a
  // pagar; a frase de quando ele fecha depende do porquê e está em `wageArrearsReliefs`.
  wageArrearsStarted:
    'No {dia}º dia {daEstacao}, o cofre de {feudo} ficou vazio: já não há com que pagar o soldo dos heróis.',
  wageArrearsEnded:
    'No {dia}º dia {daEstacao}, voltou a haver ouro no cofre de {feudo}. O soldo está em dia.',
  heroDiscontent:
    'No {dia}º dia {daEstacao}, {heroi} cobrou o soldo atrasado diante de todo o salão de {feudo}. Anda descontente.',
  heroLeft:
    'No {dia}º dia {daEstacao}, {heroi} cansou de esperar o soldo, juntou as armas e deixou {feudo}.',
  heroDismissed: 'No {dia}º dia {daEstacao}, o senhor de {feudo} dispensou {heroi}.',
  // Um herói que chega por carta (GDD §9.1). O herói com nome pode trazer a frase dele
  // (`namedHeroes[].arrival`), para quando chega depois da escolha que o prometeu.
  heroJoined: 'No {dia}º dia {daEstacao}, {heroi}, {classe}, passou a servir a {feudo}.',
  // A Taverna (GDD §6.1 e §9.1). {preco} é o ouro pago, já com o desconto: "88".
  heroHired:
    'No {dia}º dia {daEstacao}, {heroi}, {classe}, aceitou na Taverna o soldo de {feudo}. O senhor pagou {preco} de ouro pelo trato.',
  festivalHeld:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir os barris da Taverna: houve festival, e o povo cantou até tarde.',
  festivalEnded:
    'No {dia}º dia {daEstacao}, os barris secaram em {feudo}: o festival ficou para trás, e o povo voltou ao trabalho.',
  // As expedições (GDD §9.2 e §9.4). Estas são as frases gerais: cada nó do grafo traz a dele
  // (`text`, ou a do desfecho, em `trial.outcomes`), e as variantes do prazo e da volta estão em
  // `expeditionTemplates`.
  expeditionSent:
    'No {dia}º dia {daEstacao}, partiu de {feudo} uma expedição: {expedicao}. A equipe: {herois}.',
  expeditionNodeResolved:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" passou por {no}: {desfecho}.',
  // O nó que terminou em Revés ou Desastre: é o que a Crônica mostra de um nó (o que deu certo
  // fica no relatório; pendência D-12). A frase de verdade é a do desfecho, no grafo.
  expeditionNodeFailed:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" sofreu em {no}: {desfecho}.',
  expeditionAtCrossroads:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" parou em uma encruzilhada: {no}. A equipe espera a palavra do senhor de {feudo}.',
  expeditionPathChosen:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou dizer à expedição "{expedicao}": {opcao}.',
  expeditionPostureDecided:
    'No {dia}º dia {daEstacao}, sem palavra do senhor de {feudo}, a expedição "{expedicao}" seguiu a postura {postura}: {opcao}.',
  expeditionReturned:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" voltou a {feudo} com {saque}. A equipe está de novo no feudo: {herois}.',
  // O que o desfecho de um nó faz ao herói e ao mundo (GDD §9.1 e §9.2; ADR 0017, decisão 8;
  // ADR 0018, decisões 14 e 15). O ferimento tem uma frase por gravidade em `heroHarmTemplates`,
  // e a volta de quem perdeu alguém, em `expeditionTemplates`.
  expeditionLost:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" não voltou a {feudo}: ninguém da equipe ficou de pé, e o que traziam se perdeu.',
  heroInjured: 'No {dia}º dia {daEstacao}, {heroi} voltou de "{expedicao}" com ferimentos.',
  heroRecovered:
    'No {dia}º dia {daEstacao}, {heroi} sarou das feridas e já pode partir de {feudo} outra vez.',
  heroCaptured:
    'No {dia}º dia {daEstacao}, {heroi} caiu em cativeiro em "{expedicao}". Só um resgate traz de volta a {feudo} quem ficou lá.',
  heroDied:
    'No {dia}º dia {daEstacao}, {heroi} tombou em "{expedicao}" e não se levantou. {feudo} guarda as armas que ficaram.',
  heroRescued:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" abriu o cativeiro: {heroi} ganhou a liberdade e volta a servir a {feudo}.',
  heroLeveledUp:
    'No {dia}º dia {daEstacao}, {heroi} aprendeu com a estrada: chegou ao nível {nivel}.',
  itemFound:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" pôs na bagagem um achado: {item}.',
  itemSold:
    'No {dia}º dia {daEstacao}, o arsenal de {feudo} não tinha onde guardar mais nada: {item} foi a um mascate, por {preco} de ouro.',
  itemEquipped:
    'No {dia}º dia {daEstacao}, {heroi} passou a levar um item do arsenal de {feudo}: {item}.',
  itemUnequipped:
    'No {dia}º dia {daEstacao}, {heroi} devolveu um item ao arsenal de {feudo}: {item}.',
  destinationRevealed:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" achou o caminho de um lugar novo: {destino}.',
  threatTileCleared:
    'No {dia}º dia {daEstacao}, a expedição "{expedicao}" limpou {lugar}. Dali já não sai quem ronde {feudo}, até a virada do ano.',
  threatTileRestored:
    'No {dia}º dia {daEstacao}, com o ano novo, voltou a haver movimento: {lugar} está ocupado outra vez.',
  // O Mercado (GDD §5.9). Estas são as frases gerais: a compra e a venda têm cada uma a sua, e
  // o preço que sobe e o que cai também, em `marketTemplates`. A mudança diária de preço não
  // gera linha: só o preço que cruza uma das marcas de `balance.market.swing`.
  marketTraded:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} negociou no Mercado: {quantidade} de {recurso}, por {preco} de ouro.',
  marketPriceSwing:
    'No {dia}º dia {daEstacao}, o preço de {recurso} mudou muito no Mercado de {feudo}.',
  // As caravanas (GDD §5.9; ADR 0018, decisão 17). A partida sem escolta é a frase daqui; a
  // escoltada tem a dela em `caravanTemplates`. A chegada é uma linha só: a da venda inteira ou
  // a da emboscada, que diz o que se perdeu e o que o resto rendeu.
  caravanSent:
    'No {dia}º dia {daEstacao}, uma caravana deixou {feudo} rumo a {destino}, com {quantidade} de {recurso}. Vai sem escolta.',
  caravanArrived:
    'No {dia}º dia {daEstacao}, a caravana de {feudo} chegou a {destino} e vendeu {quantidade} de {recurso}, por {preco} de ouro.',
  caravanAmbushed:
    'No {dia}º dia {daEstacao}, a caravana de {feudo} caiu em uma emboscada a caminho de {destino}: levaram {perda}. O que restou, {quantidade} de {recurso}, foi vendido por {preco} de ouro.',
  // Os Mestres (GDD §5.4; ADR 0018, decisão 18). A chegada de quem esperava à porta e a ordem
  // que deixa o Mestre sem edifício têm frase própria em `masterTemplates`.
  masterArrived:
    'No {dia}º dia {daEstacao}, {mestre} chegou a {feudo} para ficar. Espera que o senhor lhe dê um edifício.',
  // O Ferreiro (GDD §6.1; ADR 0019, decisão 4): a forja de um lote de armas.
  forgeStarted: 'No {dia}º dia {daEstacao}, o ferreiro de {feudo} acendeu a forja para {armas}.',
  forgeCancelled:
    'No {dia}º dia {daEstacao}, o ferreiro de {feudo} apagou a forja: o lote de {armas} ficou por fazer.',
  weaponsForged: 'No {dia}º dia {daEstacao}, a forja de {feudo} entregou {armas}.',
  // O Quartel (GDD §6.1 e §10.2; ADR 0019, decisão 7): o treino de um lote de soldados.
  trainingStarted:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} chamou ao pátio do Quartel: {tropa}.',
  trainingCancelled:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} mandou o pátio dispersar: o treino de {tropa} ficou por fazer.',
  soldiersTrained:
    'No {dia}º dia {daEstacao}, terminou o treino no Quartel de {feudo}: {tropa} para o exército.',
  trainingShortfall:
    'No {dia}º dia {daEstacao}, faltaram aldeões em {feudo} para fechar o lote do Quartel: {tropa} ficaram por treinar, e o custo não volta.',
  soldiersDisbanded:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} dispensou o serviço de {tropa}: a lavoura os recebe de volta como aldeões.',
  // As formações salvas (GDD §10.8; ADR 0019, decisões 8 e 9). `{formacao}` é o nome que o
  // jogador deu, já aparado.
  formationSaved:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} riscou no chão a formação "{formacao}".',
  formationActivated:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} mandou que a formação "{formacao}" guardasse o feudo.',
  formationDeleted:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} apagou do chão a formação "{formacao}".',
  // A batalha (GDD §10.4 e §10.7; V4D-T3.3). {desfecho} vem de `battleOutcomeLabels` e
  // {fatores}, dos três fatores decisivos do relatório, com as frases de `battleFactorLabels`.
  battleFought:
    'No {dia}º dia {daEstacao}, o exército de {feudo} travou batalha: {desfecho}. Pesou mais {fatores}.',
  commanderInjured:
    'No {dia}º dia {daEstacao}, {heroi} caiu à frente da ala quando a linha cedeu, e saiu da batalha com ferimentos.',
  commanderDied:
    'No {dia}º dia {daEstacao}, {heroi} caiu à frente da ala quando a linha cedeu e não se levantou. {feudo} guarda as armas que ficaram.',
  // A prévia do Conselho de Guerra (GDD §10.5): escondida da Crônica (CHRONICLE_HIDDEN_EVENT_TYPES).
  battleSimulated:
    'No {dia}º dia {daEstacao}, o capitão de {feudo} ensaiou no chão a batalha da formação "{formacao}".',
  // O desgaste e o reparo do equipamento (GDD §9.1; ADR 0019, decisão 5). Só o item que chega a
  // zero tem linha: cada ponto perdido no caminho não é notícia.
  itemWorn:
    'No {dia}º dia {daEstacao}, {item}, de {heroi}, gastou-se de vez na estrada e já não serve de nada até o ferreiro de {feudo} o refazer.',
  repairStarted:
    'No {dia}º dia {daEstacao}, o ferreiro de {feudo} pôs {item} na bancada: {pontos} a refazer.',
  // A muralha (GDD §6.3; V4E-T1). {alas} é a lista das alas, com a vida de cada uma.
  wallRepairStarted:
    'No {dia}º dia {daEstacao}, os pedreiros de {feudo} largaram as outras obras e subiram à muralha para refazer {alas}.',
  wallRepaired: 'No {dia}º dia {daEstacao}, a muralha de {feudo} voltou a ficar inteira.',
  wallDamaged: 'No {dia}º dia {daEstacao}, a batalha deixou marcas na muralha de {feudo}: {alas}.',
  omenSeen: 'No {dia}º dia {daEstacao}, os vigias de {feudo} trouxeram um presságio: {pressagio}',
  fortressAppeared:
    'No {dia}º dia {daEstacao}, estandartes surgiram ao norte de {feudo}: a Fortaleza da Horda se prepara para o inverno.',
  campAppeared:
    'No {dia}º dia {daEstacao}, viajantes avistaram um Acampamento de Saqueadores nas colinas de {feudo}.',
  hordeSabotaged:
    'No {dia}º dia {daEstacao}, a expedição de {feudo} sabotou as defesas da Fortaleza: {onda} da Horda foi enfraquecida.',
  hordeAlerted:
    'No {dia}º dia {daEstacao}, a Horda foi alertada por intrusos na Fortaleza: a primeira onda virá reforçada.',
  itemRepaired:
    'No {dia}º dia {daEstacao}, o ferreiro de {feudo} devolveu {item} ao arsenal, inteiro outra vez.',
  masterWaiting:
    'No {dia}º dia {daEstacao}, {mestre} chegou aos portões de {feudo}, mas não há vaga nas casas. Espera à porta até haver uma.',
  masterAssigned: 'No {dia}º dia {daEstacao}, {mestre} tomou a seu cargo {edificio} de {feudo}.',
  objectiveCompleted:
    'No {dia}º dia {daEstacao}, cumpriu-se um objetivo: {objetivo}. Recompensa: {recompensa}.',
  settlementRenamed: 'No {dia}º dia {daEstacao}, o feudo passou a se chamar {feudo}.',
};

/** A linha agrupada de `mapRevealed` quando uma expedição conclui o percurso (GDD §8.1). */
export const expeditionMapTemplate =
  'No {dia}º dia {daEstacao}, a expedição "{expedicao}" trouxe novos detalhes para o mapa.';

/** A linha de `sanctuaryExplored` quando o feudo já possui todas as relíquias (GDD §8.1; D-6). */
export const sanctuaryConsolationTemplate =
  'No {dia}º dia {daEstacao}, os batedores de {feudo} alcançaram o Santuário; com todas as relíquias já guardadas, recolheram {quantidade} de ouro.';

/**
 * As frases do Mercado (GDD §5.9; ADR 0018, decisão 16). A negociação é o mesmo evento com uma
 * frase por sentido: `buy`, o que o feudo comprou, e `sell`, o que vendeu; {quantidade} são as
 * unidades e {preco}, o ouro da ordem inteira. O preço que cruza uma marca também: `high`, o que
 * subiu até a marca de cima, e `low`, o que desceu até a de baixo.
 */
export const marketTemplates = {
  buy: 'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou no Mercado {quantidade} de {recurso}, por {preco} de ouro.',
  sell: 'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu no Mercado {quantidade} de {recurso}, por {preco} de ouro.',
  high: 'No {dia}º dia {daEstacao}, faltou {recurso} nas bancas do Mercado de {feudo}: o preço subiu muito além do costume.',
  low: 'No {dia}º dia {daEstacao}, sobrou {recurso} nas bancas do Mercado de {feudo}: o preço caiu muito abaixo do costume.',
} as const;
export type MarketTemplate = keyof typeof marketTemplates;

/**
 * As frases dos Mestres que mudam com o caso (ADR 0018, decisão 18): `admitted` é a chegada de
 * quem esperava à porta (`masterArrived`), e `released`, a do Mestre que o senhor deixa sem
 * edifício (`masterAssigned`).
 */
export const masterTemplates = {
  admitted:
    'No {dia}º dia {daEstacao}, abriu-se uma vaga nas casas de {feudo}, e {mestre}, que esperava à porta, entrou para ficar.',
  released:
    'No {dia}º dia {daEstacao}, {mestre} deixou o ofício por ordem do senhor de {feudo} e aguarda outro.',
} as const;
export type MasterTemplate = keyof typeof masterTemplates;

/**
 * As frases das caravanas que mudam com o caso (ADR 0018, decisão 17): `escorted` é a partida
 * com um herói de escolta ({heroi}), e `escortedArrival`, a chegada dela, que devolve o herói ao
 * feudo. {quantidade} são as unidades, {destino}, para onde ela vai, e {preco}, o ouro da venda.
 */
export const caravanTemplates = {
  escorted:
    'No {dia}º dia {daEstacao}, uma caravana deixou {feudo} rumo a {destino}, com {quantidade} de {recurso}. {heroi} vai de escolta.',
  escortedArrival:
    'No {dia}º dia {daEstacao}, a caravana de {feudo} chegou a {destino} e vendeu {quantidade} de {recurso}, por {preco} de ouro. {heroi}, que a escoltava, está de volta.',
} as const;
export type CaravanTemplate = keyof typeof caravanTemplates;

/**
 * O ferimento de um herói é o mesmo evento com uma frase por caso (ADR 0017, decisão 8): leve,
 * grave e `spared`, o ferimento grave que a dificuldade pôs no lugar de uma captura.
 */
export const heroHarmTemplates = {
  light:
    'No {dia}º dia {daEstacao}, {heroi} sofreu um ferimento leve em "{expedicao}". Termina a jornada, mas depois precisa de descanso.',
  severe:
    'No {dia}º dia {daEstacao}, {heroi} sofreu um ferimento grave em "{expedicao}". Termina a jornada, mas vai demorar a pegar em armas de novo.',
  spared:
    'No {dia}º dia {daEstacao}, por pouco {heroi} não ficou em cativeiro em "{expedicao}": a equipe conseguiu a fuga, ao preço de um ferimento grave.',
} as const;
export type HeroHarmTemplate = keyof typeof heroHarmTemplates;

/**
 * Desistir de quem está em cativeiro é o mesmo evento da dispensa (`heroDismissed`), com a
 * frase dele: `captiveWithItems` quando o herói levava algum item, que fica lá com ele.
 * Nenhuma flexiona o herói. Rascunho que o autor não leu.
 */
export const heroDismissalTemplates = {
  captive:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} desistiu de {heroi}: ninguém mais parte para o resgate.',
  captiveWithItems:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} desistiu de {heroi}: ninguém mais parte para o resgate, e o que {heroi} levava ficou no cativeiro.',
} as const;
export type HeroDismissalTemplate = keyof typeof heroDismissalTemplates;

/**
 * Por que o frio passou: a frase que entra em {alivio} no modelo de `coldEnded`. `firewood`
 * quando voltou a haver madeira para queimar; `thaw` quando a estação da lenha terminou.
 */
export const coldReliefs = {
  firewood: 'as lareiras voltaram a arder',
  thaw: 'o gelo cedeu',
} as const;
export type ColdRelief = keyof typeof coldReliefs;

/**
 * O fim do soldo em atraso é o mesmo evento com uma frase por motivo: `paid` quando voltou a
 * haver ouro para a equipe; `noHeroes` quando já não há herói a quem pagar (o último partiu ou
 * foi dispensado).
 */
export const wageArrearsReliefs = {
  paid: 'No {dia}º dia {daEstacao}, voltou a haver ouro no cofre de {feudo}. O soldo está em dia.',
  noHeroes:
    'No {dia}º dia {daEstacao}, já não há herói a quem {feudo} deva soldo. A conta está fechada.',
} as const;
export type WageArrearsRelief = keyof typeof wageArrearsReliefs;

/**
 * Quem trabalha em cada edifício produtivo, e o que a Crônica diz deles quando dominam o ofício:
 * entram em {artifices} e {feito} no modelo de `craftMastered`. `artisan` é um deles, para a
 * linha de quem parte ({aldeao}). As frases ficam no meio de outra: minúscula, sem ponto.
 */
export const craftGuilds: Record<
  ProductionBuildingId,
  { readonly artisans: string; readonly artisan: string; readonly feat: string }
> = {
  farm: {
    artisans: 'os lavradores',
    artisan: 'um lavrador',
    feat: 'já não há sulco torto nos campos',
  },
  lumberMill: {
    artisans: 'os lenhadores',
    artisan: 'um lenhador',
    feat: 'já nenhum machado erra o golpe',
  },
  quarry: {
    artisans: 'os canteiros',
    artisan: 'um canteiro',
    feat: 'a rocha agora se parte onde eles querem',
  },
  goldMine: { artisans: 'os mineiros', artisan: 'um mineiro', feat: 'já nenhum veio lhes escapa' },
};

/** Quem parte sem ter ofício: entra em {aldeao} como os de `craftGuilds`. */
export const idleVillager = 'um aldeão sem ofício';

/**
 * A mudança de faixa da moral é o mesmo evento com uma frase por faixa de chegada e por
 * sentido: `rose` para quem subiu até ela, `fell` para quem desceu. A faixa mais baixa não tem
 * `rose` e a mais alta não tem `fell`: ninguém chega a elas por esse lado.
 */
export const moraleBandTemplates: Record<
  MoraleBandId,
  { readonly rose?: string; readonly fell?: string }
> = {
  desperate: {
    fell: 'No {dia}º dia {daEstacao}, o povo de {feudo} perdeu a esperança. Já se fala em ir embora.',
  },
  restless: {
    rose: 'No {dia}º dia {daEstacao}, o pior passou em {feudo}, mas o povo ainda anda inquieto.',
    fell: 'No {dia}º dia {daEstacao}, o povo de {feudo} anda inquieto. Há resmungos junto ao poço.',
  },
  content: {
    rose: 'No {dia}º dia {daEstacao}, os resmungos cessaram em {feudo}. O povo está contente.',
    fell: 'No {dia}º dia {daEstacao}, o orgulho de {feudo} arrefeceu. O povo segue contente, e só.',
  },
  proud: {
    rose: 'No {dia}º dia {daEstacao}, o povo de {feudo} anda de cabeça erguida. Fala-se do feudo nas estradas.',
  },
};

/**
 * A Ameaça que sobe é o mesmo evento com uma frase por marca cruzada (`balance.threat.
 * chronicleMarks`): na primeira os vigias ainda só escutam; na segunda já veem. Cada marca tem a
 * frase da primeira vez (`first`) e a de quando a Ameaça volta a ela (`again`): só uma incursão a
 * faz cair, então quem cruza a marca de novo é a matilha que voltou depois de um ataque, e a
 * Crônica não repete, palavra por palavra, o anúncio de antes. Uma marca sem frase aqui usa a de
 * `chronicleTemplates.threatRose`.
 */
export const threatMarkTemplates: Readonly<
  Record<number, { readonly first: string; readonly again: string }>
> = {
  40: {
    first:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} contam mais uivos a cada noite. A Ameaça chegou a {ameaca}.',
    again:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} tornam a ouvir uivos: os lobos voltaram. A Ameaça chegou a {ameaca}.',
  },
  70: {
    first:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} já não dormem: há olhos acesos na orla da mata. A Ameaça chegou a {ameaca}.',
    again:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} tornam a ver olhos acesos na orla da mata. A Ameaça chegou a {ameaca}.',
  },
};

/**
 * As frases de uma incursão, por inimigo (GDD §8.2 e §12.3). A linha da incursão resolvida conta
 * três coisas, cada uma com a sua frase, e o motor as junta nesta ordem:
 *
 * 1. `arrival`: **o aviso**. Como o bando chegou: sem ninguém o ver (`unwarned`), avistado pelos
 *    vigias (`warned`) ou contado por eles (`sized`, com {bando}). Abre a linha e leva a data.
 * 2. `outcome`: **a defesa e a perda**. A Paliçada o segurou (`held`), tirou-lhe a força
 *    (`breached`) ou não existia (`open`); {perda} é tudo o que o ataque custou. `emptyHanded` é
 *    o ataque que passou e não achou nada.
 * 3. `advice`: **o que teria mudado o desfecho**: a Paliçada por erguer (`build`) ou o nível que
 *    faltou (`upgrade`, com {nivel}). Não sai quando a Paliçada segurou.
 *
 * `howl` é o prenúncio do ano 1, sem informação nenhuma: quem não tem Torre lê que falta quem
 * vigie. `announced` é o aviso dos vigias: `sized` quando a Torre já distingue o tamanho.
 */
export type RaidTemplates = {
  readonly howl: { readonly unwatched: string; readonly watched: string };
  readonly announced: { readonly warned: string; readonly sized: string };
  readonly arrival: {
    readonly unwarned: string;
    readonly warned: string;
    readonly sized: string;
  };
  readonly outcome: {
    readonly held: string;
    readonly breached: string;
    readonly open: string;
    readonly emptyHanded: string;
  };
  readonly advice: { readonly build: string; readonly upgrade: string };
};

const humanRaidTemplates: RaidTemplates = {
  howl: {
    unwatched:
      'No {dia}º dia {daEstacao}, viajantes viram tropas nas colinas de {feudo}. Sem vigias, ninguém sabe quantas são.',
    watched:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} dobraram a ronda: há tropas nas colinas.',
  },
  announced: {
    warned:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: {inimigo} a caminho. Ainda não se distingue quantos são.',
    sized:
      'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: {inimigo} a caminho. Contam {bando}.',
  },
  arrival: {
    unwarned:
      'No {dia}º dia {daEstacao}, {inimigo} chegaram a {feudo} sem que ninguém os visse vir.',
    warned: 'No {dia}º dia {daEstacao}, {inimigo} que os vigias avistaram chegaram a {feudo}.',
    sized:
      'No {dia}º dia {daEstacao}, {inimigo} chegaram a {feudo}: {bando}, como os vigias contaram.',
  },
  outcome: {
    held: 'A defesa resistiu: nada se perdeu e ninguém se feriu.',
    breached: 'A defesa lhes quebrou o ímpeto, mas não os deteve: o ataque custou {perda}.',
    open: 'O ataque atravessou a defesa e custou {perda}.',
    emptyHanded: 'Não acharam o que levar nem a quem ferir.',
  },
  advice: {
    build: 'Uma formação preparada e uma paliçada teriam ajudado.',
    upgrade: 'Uma paliçada no nível {nivel} e uma formação preparada teriam ajudado.',
  },
};

export const raidTemplates: Record<EnemyId, RaidTemplates> = {
  wolves: {
    howl: {
      unwatched:
        'No {dia}º dia {daEstacao}, ouviram-se uivos na mata ao redor de {feudo}. Sem quem vigie, ninguém sabe quantos são.',
      watched:
        'No {dia}º dia {daEstacao}, ouviram-se uivos na mata ao redor de {feudo}. Os vigias dobraram a ronda.',
    },
    announced: {
      warned:
        'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: lobos a caminho. Da torre ainda não se distingue quantos são.',
      sized:
        'No {dia}º dia {daEstacao}, os vigias de {feudo} deram o alarme: lobos a caminho. Contam {bando}.',
    },
    arrival: {
      unwarned:
        'No {dia}º dia {daEstacao}, os lobos chegaram a {feudo} sem que ninguém os visse vir.',
      warned:
        'No {dia}º dia {daEstacao}, os lobos que os vigias tinham avistado chegaram a {feudo}.',
      sized:
        'No {dia}º dia {daEstacao}, os lobos chegaram a {feudo}: {bando}, como os vigias tinham contado.',
    },
    outcome: {
      held: 'Recuaram diante da paliçada: nada se perdeu e ninguém se feriu.',
      breached: 'A paliçada lhes quebrou o ímpeto, mas não os deteve: o ataque custou {perda}.',
      open: 'Nada os deteve: o ataque custou {perda}.',
      emptyHanded: 'Não acharam o que levar nem a quem ferir.',
    },
    advice: {
      build: 'Uma paliçada os teria detido.',
      upgrade: 'Uma paliçada no nível {nivel} os teria detido.',
    },
  },
  raiders: humanRaidTemplates,
  horde: humanRaidTemplates,
};

/**
 * Quem se fere em uma incursão e quem sara são os mesmos eventos com uma frase para quem tinha
 * ofício (`worker`: {aldeao} é "um lenhador", de `craftGuilds`) e outra para quem não tinha
 * (`idle`: {aldeao} é o de `idleVillager`). Quem tinha ofício volta a ele quando sara.
 */
export const injuryTemplates = {
  villagerInjured: {
    worker:
      'No {dia}º dia {daEstacao}, {aldeao} de {feudo} saiu ferido do ataque. Larga o ofício até sarar.',
    idle: 'No {dia}º dia {daEstacao}, {aldeao} de {feudo} saiu ferido do ataque. Fica de cama até sarar.',
  },
  villagerRecovered: {
    worker: 'No {dia}º dia {daEstacao}, {aldeao} de {feudo} sarou das feridas e voltou ao ofício.',
    idle: 'No {dia}º dia {daEstacao}, {aldeao} de {feudo} sarou das feridas.',
  },
} as const satisfies Partial<
  Record<GameEventType, { readonly worker: string; readonly idle: string }>
>;

/** O que um ataque custa em gente, para o fim da lista de {perda}: "um aldeão ferido". */
export const injuredLoss = {
  one: 'um aldeão ferido',
  many: '{quantidade} aldeões feridos',
} as const;

/**
 * A obra que ergue um edifício do zero (nível 0 → 1) é o mesmo evento com outra frase: não há
 * nível a que subir nem em que ficar. A conclusão tem evento próprio, `buildingFounded`.
 */
export const foundingTemplates = {
  constructionStarted:
    'No {dia}º dia {daEstacao}, os pedreiros começaram a levantar {edificio} em {feudo}.',
  constructionAutoStarted:
    'No {dia}º dia {daEstacao}, com as reservas cheias, os pedreiros começaram sozinhos a levantar {edificio} em {feudo}.',
  constructionCancelled:
    'No {dia}º dia {daEstacao}, os pedreiros largaram as ferramentas: {edificio} ficou só nos alicerces.',
} as const satisfies Partial<Record<GameEventType, string>>;
export type FoundingEventType = keyof typeof foundingTemplates;

/**
 * A recompensa que não coube inteira no depósito (GDD §5.5) é o mesmo evento com outra frase:
 * a linha promete a recompensa inteira e diz o que foi ao chão. {perda} é a lista do que se
 * perdeu ("25,2 de comida") e entra depois dos dois pontos, como no fecho do dia.
 */
export const cutRewardTemplates = {
  objectiveCompleted:
    'No {dia}º dia {daEstacao}, cumpriu-se um objetivo: {objetivo}. Recompensa: {recompensa}. Faltou lugar no depósito, e foi ao chão: {perda}.',
} as const satisfies Partial<Record<GameEventType, string>>;

/** O desfecho de uma batalha, do ponto de vista do feudo, para o meio da frase de `battleFought`. */
export const battleOutcomeLabels = {
  victory: 'vitória',
  held: 'a linha resistiu até o fim',
  defeat: 'derrota',
  withdrew: 'o inimigo resistiu até o fim',
} as const;

/**
 * Os fatores decisivos de uma batalha (`battleReport.ts`), para a frase de `battleFought`: uma
 * forma para o fator que favoreceu o feudo (`player`) e outra para o que favoreceu a Horda
 * (`horde`). Sem número: o relatório guarda o dano de cada um.
 */
export const battleFactorLabels = {
  wallAbsorbed: { player: 'a muralha, que segurou o golpe', horde: 'a muralha' },
  counter: {
    player: 'a tropa certa contra o inimigo',
    horde: 'o inimigo certo contra a nossa tropa',
  },
  exposedRear: {
    player: 'a retaguarda inimiga exposta',
    horde: 'a nossa Retaguarda exposta depois que a Frente caiu',
  },
  flank: { player: 'o ataque pelo flanco', horde: 'o flanco que o inimigo achou' },
  tower: { player: 'as torres', horde: 'as torres' },
  aura: { player: 'os comandantes à frente das alas', horde: 'os chefes do inimigo' },
} as const;

/** A frase de `battleFought` quando nenhum fator pesou: só a força dos braços. */
export const battleNoFactorText = 'a força dos braços';
