import { academyEchoes } from './academyEchoes';
import { firstNightEchoes } from './firstNight';
import type { CouncilEffect } from './council';
import type { ArtThemeId } from './art';
import type { ResourceAmounts } from './ids';

/**
 * Os Ecos (v0.6, Fase C): cartas de história que citam uma decisão antiga e mudam conforme ela.
 *
 * - Não são sorteadas nem ocupam as duas vagas do Conselho, e não têm prazo.
 * - Cada uma chega uma vez por partida, na primeira ocasião depois de `afterYears` anos da escolha.
 * - Nunca castigam: o ganho é sempre ganho, o preço está sempre à vista, e há sempre uma opção
 *   sem custo.
 */

/** O que um eco pode fazer: só ganho, e sempre à vista. */
export type StoryEffect = Extract<
  CouncilEffect,
  { type: 'resources' | 'morale' | 'addWeapons' | 'revealDestination' }
>;

export type StoryOption = {
  readonly id: string;
  readonly label: string;
  readonly cost?: ResourceAmounts;
  readonly effects: readonly StoryEffect[];
  readonly hint: string;
  readonly chronicle: string;
};

/** Um jeito de ler a história: o da escolha `mark`. */
export type StoryReading = {
  /** O identificador de `choiceMarks`. */
  readonly mark: string;
  /** A situação, em 2 a 4 frases, que cita a decisão. */
  readonly text: string;
  /** A frase da Crônica quando a história chega. */
  readonly arrival: string;
  /** Duas ou três; ao menos uma sem custo. */
  readonly options: readonly StoryOption[];
};

export type Story = {
  readonly id: string;
  readonly title: string;
  readonly theme: ArtThemeId;
  /** Anos de jogo entre a escolha e a história. */
  readonly afterYears: 1 | 2 | 3 | 5;
  /** Uma por escolha possível; vale a da escolha mais antiga que ainda não teve esta história. */
  readonly readings: readonly StoryReading[];
};

/**
 * O que também deixa marca, além das cartas e das histórias (Fase D), pelo `cardId` e o `optionId`:
 *
 * - `bond:warm` e `bond:sour`, com o id da opção: a decisão sobre dois heróis. A leitura pode citar
 *   `{heroi}` e `{heroi2}`.
 * - `siege`, com `fall`, `victory`, `glorious` ou `slain`: o desfecho do Cerco. Pode citar `{rival}`.
 * - `outpost`, com `claimed`: o primeiro posto avançado de pé. O texto pode citar `{posto}`; a
 *   chegada e a Crônica não, porque a de terceiros não mostra o nome que o dono deu (E-11).
 * - `lesson:<id>`, com `left`: quem ensinou uma lição da Academia foi embora. Não cita nome.
 * - `firstNight:stake` e `firstNight:answer`, com o id da opção: as respostas da primeira noite que voltam.
 */
export const MARK_SOURCES = {
  'bond:warm': ['heroi', 'heroi2'],
  'bond:sour': ['heroi', 'heroi2'],
  siege: ['rival'],
  outpost: ['posto'],
  'lesson:ditches': [],
  'lesson:decoyFires': [],
  'lesson:cellars': [],
  'lesson:commonPot': [],
  'lesson:evenings': [],
  'lesson:winterRye': [],
  'lesson:families': [],
  'lesson:rammedEarth': [],
  'lesson:scouts': [],
  'lesson:company': [],
  'lesson:salting': [],
  'firstNight:stake': [],
  'firstNight:answer': [],
} as const;

/**
 * As escolhas que o Conselho lembra: a opção `optionId` da carta (ou da história) `cardId`. Escrito
 * fora do catálogo de cartas para não mexer nele, cuja ordem faz parte do sorteio.
 */
export type ChoiceMark = {
  readonly id: string;
  readonly cardId: string;
  readonly optionId: string;
};
export const choiceMarks: readonly ChoiceMark[] = [
  // Das cartas do Conselho.
  { id: 'eddaSheltered', cardId: 'woundedStranger', optionId: 'shelter' },
  { id: 'eddaTended', cardId: 'woundedStranger', optionId: 'tend' },
  { id: 'crowsTower', cardId: 'northernCrows', optionId: 'raise' },
  { id: 'crowsHermit', cardId: 'northernCrows', optionId: 'ask' },
  { id: 'crowsIgnored', cardId: 'northernCrows', optionId: 'ignore' },
  { id: 'bardPaid', cardId: 'tavernBard', optionId: 'pay' },
  { id: 'bardFed', cardId: 'tavernBard', optionId: 'meal' },
  { id: 'bardDismissed', cardId: 'tavernBard', optionId: 'dismiss' },
  { id: 'recruitTrained', cardId: 'firstRecruit', optionId: 'train' },
  { id: 'recruitFarmed', cardId: 'firstRecruit', optionId: 'farm' },
  { id: 'travelersHosted', cardId: 'moreMouths', optionId: 'host' },
  { id: 'travelersProvided', cardId: 'moreMouths', optionId: 'provide' },
  { id: 'travelersTurnedAway', cardId: 'moreMouths', optionId: 'close' },
  { id: 'refugeesSheltered', cardId: 'refugeesAtGates', optionId: 'shelter' },
  { id: 'refugeesProvided', cardId: 'refugeesAtGates', optionId: 'provide' },
  { id: 'refugeesRefused', cardId: 'refugeesAtGates', optionId: 'refuse' },
  { id: 'smithTaught', cardId: 'smithsDaughter', optionId: 'teach' },
  { id: 'smithTradition', cardId: 'smithsDaughter', optionId: 'tradition' },
  { id: 'taxPaid', cardId: 'kingsTax', optionId: 'pay' },
  { id: 'taxRefused', cardId: 'kingsTax', optionId: 'refuse' },
  { id: 'roofBuilt', cardId: 'roofBeforeCold', optionId: 'build' },
  { id: 'roofHall', cardId: 'roofBeforeCold', optionId: 'hall' },
  { id: 'roofAxes', cardId: 'roofBeforeCold', optionId: 'axes' },
  // Das próprias histórias: a resposta que volta em outro ano.
  { id: 'yardGiven', cardId: 'ladAtTheGate', optionId: 'yard' },
  { id: 'fieldDrill', cardId: 'ladAtTheGate', optionId: 'drill' },
  { id: 'inesShed', cardId: 'girlOnTheCart', optionId: 'shed' },
  { id: 'inesGate', cardId: 'girlOnTheCart', optionId: 'gate' },
  { id: 'joanaCity', cardId: 'crookedMark', optionId: 'city' },
  { id: 'joanaBench', cardId: 'crookedMark', optionId: 'bench' },
  // Dos laços entre heróis (V6D-T1).
  { id: 'bondToasted', cardId: 'bond:warm', optionId: 'toast' },
  { id: 'bondWagered', cardId: 'bond:warm', optionId: 'wager' },
  { id: 'bondParted', cardId: 'bond:warm', optionId: 'part' },
  { id: 'bondReconciled', cardId: 'bond:sour', optionId: 'reconcile' },
  { id: 'bondCompeted', cardId: 'bond:sour', optionId: 'compete' },
  { id: 'bondSplit', cardId: 'bond:sour', optionId: 'part' },
  // Do desfecho do Cerco e do posto avançado.
  { id: 'siegeFell', cardId: 'siege', optionId: 'fall' },
  { id: 'siegeHeld', cardId: 'siege', optionId: 'victory' },
  { id: 'siegeUnbroken', cardId: 'siege', optionId: 'glorious' },
  { id: 'siegeSlain', cardId: 'siege', optionId: 'slain' },
  { id: 'outpostRaised', cardId: 'outpost', optionId: 'claimed' },
  // Do segundo lote: mais uma carta e as histórias que continuam.
  { id: 'masonsFeasted', cardId: 'masonsMeal', optionId: 'feast' },
  { id: 'masonsShared', cardId: 'masonsMeal', optionId: 'bread' },
  { id: 'masonsRefused', cardId: 'masonsMeal', optionId: 'refuse' },
  { id: 'crowTraded', cardId: 'crowThatStayed', optionId: 'trade' },
  { id: 'crowMistaken', cardId: 'crowThatStayed', optionId: 'any' },
  { id: 'crowTaught', cardId: 'crowThatStayed', optionId: 'teach' },
  { id: 'planksSent', cardId: 'villageUphill', optionId: 'return' },
  { id: 'sailGiven', cardId: 'villageUphill', optionId: 'sail' },
  { id: 'gateOrdered', cardId: 'villageUphill', optionId: 'order' },
  { id: 'inesBanner', cardId: 'girlOnTheCart', optionId: 'banner' },
  { id: 'inesBread', cardId: 'inesBox', optionId: 'back' },
  { id: 'inesHalf', cardId: 'inesBox', optionId: 'half' },
  { id: 'quiteriaLodge', cardId: 'leftByTheHorde', optionId: 'lodge' },
  { id: 'sistersTable', cardId: 'insideTheWall', optionId: 'dine' },
  { id: 'anselmoBench', cardId: 'insideTheWall', optionId: 'bench' },
  // Da carta de outono de cada ano com nome (v0.7): voltam cinco anos depois.
  { id: 'wolfKid', cardId: 'whoHowledFirst', optionId: 'kid' },
  { id: 'wolfTalk', cardId: 'whoHowledFirst', optionId: 'talk' },
  { id: 'fairMessage', cardId: 'leftByTheFair', optionId: 'message' },
  { id: 'fairScales', cardId: 'leftByTheFair', optionId: 'scales' },
  { id: 'ratGift', cardId: 'fatRat', optionId: 'gift' },
  { id: 'ratWarden', cardId: 'fatRat', optionId: 'warden' },
  { id: 'pondClosed', cardId: 'fenceInTheWater', optionId: 'pond' },
  { id: 'millerInvited', cardId: 'fenceInTheWater', optionId: 'invite' },
  { id: 'endFeasted', cardId: 'dayAfterTheEnd', optionId: 'feast' },
  { id: 'endFields', cardId: 'dayAfterTheEnd', optionId: 'fields' },
  { id: 'porterHired', cardId: 'groomsMiracle', optionId: 'porter' },
  { id: 'groomSecret', cardId: 'groomsMiracle', optionId: 'secret' },
  { id: 'horseBarefoot', cardId: 'kingsHorse', optionId: 'barefoot' },
  { id: 'horseShod', cardId: 'kingsHorse', optionId: 'donkeys' },
  { id: 'cradlePlanks', cardId: 'nineCradles', optionId: 'planks' },
  { id: 'cradleManger', cardId: 'nineCradles', optionId: 'manger' },
  // Da Academia (v0.7, Fase D): a despedida de quem ensinou.
  { id: 'ditchesLeft', cardId: 'lesson:ditches', optionId: 'left' },
  { id: 'decoyFiresLeft', cardId: 'lesson:decoyFires', optionId: 'left' },
  { id: 'cellarsLeft', cardId: 'lesson:cellars', optionId: 'left' },
  { id: 'commonPotLeft', cardId: 'lesson:commonPot', optionId: 'left' },
  { id: 'eveningsLeft', cardId: 'lesson:evenings', optionId: 'left' },
  { id: 'winterRyeLeft', cardId: 'lesson:winterRye', optionId: 'left' },
  { id: 'familiesLeft', cardId: 'lesson:families', optionId: 'left' },
  { id: 'rammedEarthLeft', cardId: 'lesson:rammedEarth', optionId: 'left' },
  { id: 'scoutsLeft', cardId: 'lesson:scouts', optionId: 'left' },
  { id: 'companyLeft', cardId: 'lesson:company', optionId: 'left' },
  { id: 'saltingLeft', cardId: 'lesson:salting', optionId: 'left' },
  // Da primeira noite (v0.8, Fase B): onde se bateu a estaca e o que se combinou com Brígida.
  { id: 'stakeAtTheWell', cardId: 'firstNight:stake', optionId: 'well' },
  { id: 'stakeAtTheRoad', cardId: 'firstNight:stake', optionId: 'road' },
  { id: 'brigidaSignal', cardId: 'firstNight:answer', optionId: 'signal' },
  { id: 'brigidaSoup', cardId: 'firstNight:answer', optionId: 'soup' },
];

/**
 * O primeiro lote (V6C-T2; docs/ecos-v0.6-lote-1.md). Cada leitura só afirma o que a carta de origem
 * garante: o que as continuações dela decidem depois (quem ficou, quem partiu, o que se pagou) fica de
 * fora. A história pode esperar a vez por mais de um ano, então nenhuma
 * diz em que estação chega nem conta os anos que passaram.
 */
export const stories: readonly Story[] = [
  {
    id: 'oldWound',
    title: 'O homem da cicatriz',
    theme: 'road',
    afterYears: 1,
    readings: [
      {
        mark: 'eddaSheltered',
        text: 'Um homem de queixo cortado perguntou no portão pela estrangeira que o feudo acolheu ferida. O corte é obra dela, e o talho que ela trazia no flanco, obra dele. Não quer briga: os dois guardavam a mesma carga, para patrões diferentes, e nenhum dos patrões pagou. A carga ele enterrou, e está cansado de ser o único que sabe onde.',
        arrival:
          'No {dia}º dia {daEstacao}, um homem de queixo cortado chegou a {feudo} perguntando pela estrangeira que ali achou teto.',
        options: [
          {
            id: 'dig',
            label: 'Desenterrar a carga com ele',
            cost: { food: 40 },
            effects: [
              { type: 'resources', amounts: { gold: 40 } },
              { type: 'addWeapons', amount: 5 },
            ],
            hint: 'Duas pás, um dia de lama e o que a ferrugem poupou.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou desenterrar a carga do homem da cicatriz. Havia espadas boas embaixo das ruins, e uma bolsa que ele jurou ter esquecido.',
          },
          {
            id: 'road',
            label: 'Pedir que desenhe a estrada',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 40 } }],
            hint: 'Quem foge de dois patrões conhece muita trilha, e este paga a própria sopa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu papel e carvão ao homem da cicatriz. Ele desenhou a estrada de memória, pagou a sopa e partiu antes da chuva.',
          },
          {
            id: 'table',
            label: 'Sentá-lo à mesa',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Uma briga contada pelo outro lado rende mais de uma noite.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} sentou à mesa o homem da cicatriz. Ele contou a briga com dois garfos, e perdeu de novo.',
          },
        ],
      },
      {
        mark: 'eddaTended',
        text: 'Edda, a estrangeira que o feudo tratou e deixou partir, passou outra vez pela estrada, agora de pé e à frente de três mulas. Escolta mercadores. Mostrou a cicatriz à mulher que a costurou e disse que o ponto ficou torto. Acha que as moedas daquele dia foram poucas, e desta vez traz com que acertar.',
        arrival:
          'No {dia}º dia {daEstacao}, Edda voltou a {feudo} de pé, à frente de três mulas carregadas.',
        options: [
          {
            id: 'bale',
            label: 'Escolher um fardo das mulas',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'Pano da cidade, que a feira compra sem perguntar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} escolheu um fardo das mulas de Edda. Ela disse que era o pior dos três, e a feira pagou como se fosse o melhor.',
          },
          {
            id: 'swords',
            label: 'Comprar as espadas que ela leva',
            cost: { gold: 60 },
            effects: [{ type: 'addWeapons', amount: 8 }],
            hint: 'Preço de quem já dormiu aqui com febre.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou as espadas que Edda levava na terceira mula. Ela testou o fio de cada uma antes de entregar.',
          },
          {
            id: 'news',
            label: 'Pedir notícias da estrada',
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 5, durationDays: 3 },
            ],
            hint: 'Ela viu mais mundo neste tempo do que o feudo inteiro.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Edda notícias da estrada. A conversa atravessou o jantar, e o mapa ficou com marca de caneca.',
          },
        ],
      },
    ],
  },
  {
    id: 'crowThatStayed',
    title: 'O corvo que ficou',
    theme: 'wilds',
    afterYears: 1,
    readings: [
      {
        mark: 'crowsTower',
        text: 'Os corvos do norte foram embora, menos um. Fez ninho na torre que o feudo mandou aumentar naquele outono e rouba tudo o que brilha: botões, fivelas, um dedal. O vigia diz que o ninho já pesa mais que o corvo. O tesoureiro só quer a colher de prata de volta.',
        arrival:
          'No {dia}º dia {daEstacao}, o vigia de {feudo} contou o que havia no ninho do corvo que ficou na torre.',
        options: [
          {
            id: 'empty',
            label: 'Esvaziar o ninho',
            effects: [{ type: 'resources', amounts: { gold: 70 } }],
            hint: 'Volta a colher, e volta o que ninguém sabia ter perdido.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou esvaziar o ninho do corvo. Acharam a colher do tesoureiro e três moedas que ele disse serem dele também.',
          },
          {
            id: 'trade',
            label: 'Trocar o brilho por pão',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Uma casca de pão por botão: a aldeia vai subir a torre para ver.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou trocar pão pelo tesouro do corvo. Ele devolveu um botão por dia, sempre à mesma hora, e houve fila na escada.',
          },
        ],
      },
      {
        mark: 'crowsHermit',
        text: 'Chegou um rapaz descalço da parte do eremita que o feudo consultou naquele outono. Um dos corvos que ficaram no telhado é do velho, e ele o quer de volta. Perguntado como se reconhece o bicho, o rapaz desdobrou o recado e leu. Dizia que era preto.',
        arrival:
          'No {dia}º dia {daEstacao}, o eremita mandou a {feudo} um rapaz descalço buscar um corvo.',
        options: [
          {
            id: 'any',
            label: 'Entregar o primeiro que pousar',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'O eremita saberá a diferença, ou não. Já correm apostas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} entregou ao rapaz do eremita o primeiro corvo que pousou. A aldeia apostou o domingo inteiro se era aquele.',
          },
          {
            id: 'right',
            label: 'Procurar o corvo certo',
            cost: { food: 40 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 100 } }],
            hint: 'Dá trabalho e gasta isca, e o velho paga com moeda antiga e conversa sobre trilhas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou procurar o corvo do eremita. Era o que respondia ao assobio, e o rapaz pagou com moedas que ninguém mais cunha.',
          },
        ],
      },
      {
        mark: 'crowsIgnored',
        text: 'O feudo não deu importância aos corvos do norte, e um deles parece ter se ofendido: ficou. Dorme na viga do Salão e aprendeu duas palavras com os conselheiros. A primeira é "não", e a segunda, "depois". Já respondeu a um lavrador, que foi embora satisfeito.',
        arrival:
          'No {dia}º dia {daEstacao}, um corvo do norte tomou assento na viga do Salão de {feudo}.',
        options: [
          {
            id: 'teach',
            label: 'Ensinar-lhe a dizer sim',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Com queijo e paciência ele aprende. O conselho ainda está tentando.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ensinar o corvo a dizer sim. Gastou-se um queijo inteiro, e no dia seguinte havia mais gente do que de costume na audiência.',
          },
          {
            id: 'barn',
            label: 'Mandá-lo guardar o celeiro',
            effects: [{ type: 'resources', amounts: { food: 80 } }],
            hint: 'Os ratos não sabem que ele só fala.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o corvo para o celeiro. Ele disse não aos ratos a noite toda, e a conta dos sacos fechou como não fechava havia tempo.',
          },
        ],
      },
    ],
  },
  {
    id: 'fourthTale',
    title: 'A quarta história',
    theme: 'hearth',
    afterYears: 1,
    readings: [
      {
        mark: 'bardPaid',
        text: 'A canção que o feudo pagou ao bardo correu três reinos e voltou mudada. Nela o celeiro é um castelo, os lobos são um dragão e o taverneiro morre no fim. Chegam viajantes para ver o lugar. O taverneiro, vivo, serve a mesa e não desmente.',
        arrival:
          'No {dia}º dia {daEstacao}, viajantes chegaram a {feudo} cantando errado a canção que o senhor pagou ao bardo.',
        options: [
          {
            id: 'teeth',
            label: 'Vender dentes do dragão',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'O boi que os forneceu já não faz caso.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} autorizou a venda de dentes do dragão na praça. Eram de boi, e um viajante reparou, e comprou dois.',
          },
          {
            id: 'truth',
            label: 'Contar a versão verdadeira',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Tem menos dragão e mais gente conhecida.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} contou aos viajantes a história como ela foi. A aldeia corrigiu cada frase, e ninguém concordou com ninguém.',
          },
          {
            id: 'ending',
            label: 'Pagar um final melhor',
            cost: { gold: 50 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'O taverneiro pede para viver, ou ao menos para morrer lutando.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou ao bardo um final novo. O taverneiro agora mata o dragão, e desde então anda de peito estufado entre as mesas.',
          },
        ],
      },
      {
        mark: 'bardFed',
        text: 'O bardo que ganhou mesa e cama pagou o feudo com duas estrofes e meia. Voltou com a metade que faltava. Atravessou três vales para isso e diz que não vinha dormindo direito. A palavra que lhe fugia era "nabo".',
        arrival:
          'No {dia}º dia {daEstacao}, o bardo voltou a {feudo} para acabar a estrofe que deixou pela metade.',
        options: [
          {
            id: 'tavern',
            label: 'Reunir a Taverna para ouvir',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Meia estrofe é curta. A ceia em volta dela, não.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} reuniu a Taverna para ouvir o fim da estrofe. Durou o tempo de um gole, e pediram que cantasse de novo até acabar a sopa.',
          },
          {
            id: 'fair',
            label: 'Mandá-lo cantar na feira',
            effects: [{ type: 'resources', amounts: { gold: 70 } }],
            hint: 'O chapéu roda, e metade é da casa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o bardo cantar na feira. O chapéu voltou pesado, e os nabos acabaram antes do meio-dia.',
          },
        ],
      },
      {
        mark: 'bardDismissed',
        text: 'O bardo que o feudo mandou embora cantou noutra praça. Cantou um lugar onde ninguém canta, a Taverna é muda e à noite só se ouve o vento. Queria ofender. Agora vem gente da cidade pagar para dormir aqui.',
        arrival:
          'No {dia}º dia {daEstacao}, hóspedes da cidade chegaram a {feudo} à procura do silêncio de que falava o bardo.',
        options: [
          {
            id: 'quiet',
            label: 'Cobrar pelo silêncio',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'É a única mercadoria que não ocupa o depósito.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs preço no silêncio da Taverna. Os hóspedes pagaram adiantado, cochichando.',
          },
          {
            id: 'noise',
            label: 'Dar uma noite de música',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Os hóspedes vão reclamar, e a aldeia vai dançar por cima.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu a Taverna para uma noite de música. Dois hóspedes foram embora, e os outros foram vistos em cima da mesa.',
          },
        ],
      },
    ],
  },
  {
    id: 'ladAtTheGate',
    title: 'O rapaz do portão',
    theme: 'war',
    afterYears: 1,
    readings: [
      {
        mark: 'recruitTrained',
        text: 'O pai do rapaz que o feudo fez lanceiro já não finge que não vê. Todo fim de tarde encosta na cerca do Quartel e corrige quem treina, ele que nunca segurou uma lança. O sargento ia mandá-lo calar quando notou que o homem tinha razão. Hoje ele veio com um feixe de hastes de freixo, descascadas em casa.',
        arrival:
          'No {dia}º dia {daEstacao}, o pai do primeiro recruta de {feudo} trouxe ao Quartel um feixe de hastes de freixo.',
        options: [
          {
            id: 'shafts',
            label: 'Ficar com as hastes',
            effects: [{ type: 'addWeapons', amount: 5 }],
            hint: 'Ponta de ferro se arranja. Haste reta, não.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com as hastes de freixo do lavrador. O homem contou quantas eram, duas vezes, e voltou para a cerca.',
          },
          {
            id: 'yard',
            label: 'Dar-lhe um canto do pátio',
            cost: { wood: 40 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Do lado de dentro da cerca ele vai falar mais alto.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu ao pai do recruta um canto do pátio. No primeiro dia ele mandou o sargento endireitar as costas.',
          },
        ],
      },
      {
        mark: 'recruitFarmed',
        text: 'O rapaz que o feudo mandou de volta à Fazenda nunca largou a ideia da lança. Os espantalhos do campo estão em duas fileiras, os altos atrás, e o da ponta usa um elmo de abóbora. Os pardais não descem mais. O pai já não sabe se aquilo é lavoura ou revista de tropa.',
        arrival: 'No {dia}º dia {daEstacao}, os espantalhos de {feudo} amanheceram em formação.',
        options: [
          {
            id: 'grain',
            label: 'Colher o que os pardais deixaram',
            effects: [{ type: 'resources', amounts: { food: 90 } }],
            hint: 'Este ano deixaram tudo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou colher o campo dos espantalhos. Nenhuma espiga bicada, e o rapaz fez os espantalhos descansarem.',
          },
          {
            id: 'drill',
            label: 'Deixar que treine os amigos',
            cost: { wood: 40 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Bastam varas compridas e um campo que ninguém pise.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou o rapaz da Fazenda treinar os amigos no campo. Marcharam entre os espantalhos, e de longe não se sabia quem era quem.',
          },
        ],
      },
    ],
  },
  {
    id: 'girlOnTheCart',
    title: 'A menina da carroça',
    theme: 'road',
    afterYears: 2,
    readings: [
      {
        mark: 'travelersHosted',
        text: 'Voltou a menina dos viajantes que o feudo acolheu, a que dormia perto do forno. Inês comanda agora a carroça do pai, mais duas que são dela e quatro homens que lhe obedecem. Lembrava onde se guarda o pão e foi direto ao lugar. Quer fazer do feudo uma parada da caravana.',
        arrival:
          'No {dia}º dia {daEstacao}, uma caravana entrou em {feudo}, e quem a comandava era a menina que um dia dormiu ali.',
        options: [
          {
            id: 'load',
            label: 'Aceitar a carga que ela oferece',
            effects: [{ type: 'resources', amounts: { wood: 40, stone: 20 } }],
            hint: 'É o que a família devia pelo pouso, nas contas dela.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aceitou a carga da caravana de Inês. Ela riscou uma linha num caderno velho e pareceu mais leve.',
          },
          {
            id: 'grain',
            label: 'Comprar grão a preço de casa',
            cost: { gold: 50 },
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'O preço que ela faz a quem já lhe deu pão.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou grão a Inês. Ela pesou os sacos na frente de todos e pôs um punhado a mais em cada um.',
          },
          {
            id: 'shed',
            label: 'Erguer um galpão para ela',
            cost: { wood: 60 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Quem tem onde guardar a carga tem por que voltar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ergueu um galpão para a caravana de Inês. Ela escolheu o canto mais perto do forno.',
          },
        ],
      },
      {
        mark: 'travelersProvided',
        text: 'Inês era a menor da família de viajantes a quem o feudo deu pão e queijo para a estrada. Guardou o pano do queijo. Hoje ele vai no mastro da primeira carroça de uma caravana inteira, e há mercadores que tiram o chapéu achando que é brasão. Ela parou para saber se o feudo se importa.',
        arrival:
          'No {dia}º dia {daEstacao}, uma caravana parou em {feudo} com um pano de queijo hasteado no mastro.',
        options: [
          {
            id: 'toll',
            label: 'Cobrar pelo uso do brasão',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'Ela acha justo. O queijo também não era de graça para quem o fez.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou de Inês o uso do pano. Ela pagou sem regatear e pediu recibo, com brasão.',
          },
          {
            id: 'banner',
            label: 'Bordar-lhe um pano novo',
            cost: { gold: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'As bordadeiras já discutem se o queijo deve aparecer.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou bordar um pano novo para a caravana de Inês. O queijo ficou no centro, em fio amarelo, e a aldeia saiu para vê-lo partir.',
          },
        ],
      },
      {
        mark: 'travelersTurnedAway',
        text: 'A família que achou o portão fechado seguiu estrada, e a estrada lhe fez bem. Inês, a filha, comanda hoje uma caravana e parou do lado de fora, no mesmo lugar da outra vez. Não guarda mágoa, guarda preço. Vende aqui um pouco mais caro, e a aldeia compra, porque o grão é bom.',
        arrival:
          'No {dia}º dia {daEstacao}, uma caravana parou do lado de fora de {feudo}, no lugar exato em que a dona dela já tinha esperado um dia.',
        options: [
          {
            id: 'spot',
            label: 'Cobrar o lugar na estrada',
            effects: [{ type: 'resources', amounts: { gold: 70 } }],
            hint: 'Ela ri, paga e anota.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou da caravana de Inês o lugar na estrada. Ela pagou, anotou e aumentou o preço das agulhas.',
          },
          {
            id: 'buy',
            label: 'Comprar o grão assim mesmo',
            cost: { gold: 60 },
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Mais caro que o de costume, e melhor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou o grão de Inês sem discutir o preço. Ela ficou um instante com a resposta pronta e sem ter a quem dar.',
          },
          {
            id: 'gate',
            label: 'Abrir o portão desta vez',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Ela vai reparar na dobradiça. Teve tempo de decorá-la.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu o portão à caravana de Inês e mandou servir sopa. Ela entrou devagar e disse que por dentro era menor.',
          },
        ],
      },
    ],
  },
  {
    id: 'villageUphill',
    title: 'A aldeia que a água levou',
    theme: 'hearth',
    afterYears: 2,
    readings: [
      {
        mark: 'refugeesSheltered',
        text: 'A aldeia que a enchente levou está de pé outra vez, um pouco mais longe do rio. A rua maior se chama Palha Nova, por causa da noite em que o feudo abriu os portões aos refugiados. De lá chegou um carro de boi com o primeiro queijo do lugar. É duro, salgado e do tamanho da roda do carro.',
        arrival:
          'No {dia}º dia {daEstacao}, um carro de boi trouxe a {feudo} o primeiro queijo da aldeia que a enchente tinha levado.',
        options: [
          {
            id: 'cheese',
            label: 'Repartir o queijo',
            effects: [{ type: 'resources', amounts: { food: 100 } }],
            hint: 'Vai ser preciso um serrote.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou serrar e repartir o queijo da aldeia nova. Rendeu para todas as casas, e a casca ainda calçou uma porta.',
          },
          {
            id: 'return',
            label: 'Devolver o carro cheio de tábuas',
            cost: { wood: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Rua nova sempre tem um telhado por acabar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} devolveu o carro de boi carregado de tábuas. Meia aldeia foi junto para conhecer a rua Palha Nova, e voltou no dia seguinte.',
          },
        ],
      },
      {
        mark: 'refugeesProvided',
        text: 'Os sacos de pão que o feudo pôs nas carroças dos refugiados tiveram vida longa. Viraram cortina, depois camisa, depois a vela de um barco na aldeia que se reergueu perto do rio. O barqueiro veio com ela debaixo do braço, remendada, saber se o feudo a queria de volta. Trouxe peixe, para o caso de haver aluguel.',
        arrival:
          'No {dia}º dia {daEstacao}, um barqueiro veio devolver a {feudo} uns sacos de pão que tinham virado vela.',
        options: [
          {
            id: 'fish',
            label: 'Ficar com o peixe',
            effects: [{ type: 'resources', amounts: { food: 100 } }],
            hint: 'Aluguel de saco não é coisa que se veja todo dia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o peixe e deixou a vela. O barqueiro achou o aluguel barato e foi embora depressa, antes que mudassem de ideia.',
          },
          {
            id: 'river',
            label: 'Perguntar aonde o rio vai',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 40 } }],
            hint: 'Barqueiro conhece as margens, e este leva passageiro que paga.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} quis saber do barqueiro aonde o rio vai. Ele riscou as margens no chão com o remo e deixou a paga de um passageiro.',
          },
          {
            id: 'sail',
            label: 'Dar-lhe pano novo',
            cost: { gold: 50 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'A vela velha fica na parede do Salão, com cheiro de peixe.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu pano novo ao barqueiro e pendurou a vela velha no Salão. Quem chega perto ainda lê o nome do feudo entre os remendos.',
          },
        ],
      },
      {
        mark: 'refugeesRefused',
        text: 'As famílias da enchente que acharam os portões fechados ergueram outra aldeia, vale abaixo, e lá descobriram um ofício. Fazem portões. O mestre deles explicou, sem ironia nenhuma, que tiveram bastante tempo para olhar o do feudo. Trouxe um de amostra, e ele não range.',
        arrival:
          'No {dia}º dia {daEstacao}, uma aldeia de gente que {feudo} não recebeu mandou oferecer portões.',
        options: [
          {
            id: 'sample',
            label: 'Ficar com a amostra',
            effects: [{ type: 'resources', amounts: { wood: 60, stone: 20 } }],
            hint: 'Carvalho seco e soleira de pedra: serve inteiro ou desmontado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o portão de amostra. Desmontado, deu tábua e soleira, e o mestre assistiu a tudo com dor visível.',
          },
          {
            id: 'timber',
            label: 'Vender madeira à aldeia',
            cost: { wood: 80 },
            effects: [{ type: 'resources', amounts: { gold: 160 } }],
            hint: 'Quem vive de portão nunca tem tábua bastante.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu madeira à aldeia dos portões. Pagaram à vista e mediram cada tábua.',
          },
          {
            id: 'order',
            label: 'Encomendar um portão',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'O velho range, e a aldeia inteira conhece o rangido.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} encomendou um portão novo. Na primeira noite ninguém dormiu, à espera do rangido.',
          },
        ],
      },
    ],
  },
  {
    id: 'crookedMark',
    title: 'A marca torta',
    theme: 'works',
    afterYears: 2,
    readings: [
      {
        mark: 'smithTaught',
        text: 'Joana, a filha do ferreiro, assina tudo o que faz desde que o feudo a deixou aprender: um risco torto no cabo. O primeiro foi um escorregão. Agora um armeiro da cidade só quer peça com o risco, e já apareceram falsificações. Reconhecem-se porque o risco é reto.',
        arrival:
          'No {dia}º dia {daEstacao}, um armeiro da cidade veio a {feudo} atrás das peças com o risco torto.',
        options: [
          {
            id: 'sell',
            label: 'Vender a fornada ao armeiro',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Ele paga pela peça, e paga de novo pelo risco.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao armeiro a fornada de Joana. Ele passou o polegar em cada risco antes de abrir a bolsa.',
          },
          {
            id: 'keep',
            label: 'Ficar com a fornada',
            effects: [{ type: 'addWeapons', amount: 5 }],
            hint: 'Torto, só o risco.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com a fornada de Joana. O armeiro foi embora com uma dobradiça, e contente.',
          },
          {
            id: 'city',
            label: 'Mandá-la ver a forja da cidade',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Leva a bolsa, o martelo e um pai que finge não estar preocupado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou Joana conhecer a forja da cidade. O pai conferiu a sela três vezes e não disse nada.',
          },
        ],
      },
      {
        mark: 'smithTradition',
        text: 'Joana, a filha do ferreiro, voltou à roca, como o feudo decidiu, e consertou a roca. Depois consertou a da vizinha, o balde do poço e uma carroça que ia passando. Hoje vem gente de três vales com coisa quebrada até a cozinha dela. O pai diz que aquilo não é ferraria, e só vai lá quando não consegue soldar.',
        arrival:
          'No {dia}º dia {daEstacao}, fez fila de carroças quebradas em {feudo}, e a fila acabava na cozinha da filha do ferreiro.',
        options: [
          {
            id: 'fee',
            label: 'Cobrar parada das carroças',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'Carroça quebrada não tem pressa nem para onde ir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou parada das carroças em fila. Pagaram todas, e uma delas ainda pediu para ser empurrada.',
          },
          {
            id: 'blades',
            label: 'Entregar-lhe as lâminas velhas',
            effects: [{ type: 'addWeapons', amount: 5 }],
            hint: 'Havia um monte delas atrás do depósito, dadas por perdidas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou à cozinha de Joana as lâminas velhas do depósito. Voltaram retas, afiadas e com cheiro de cebola.',
          },
          {
            id: 'bench',
            label: 'Pôr uma bancada na cozinha',
            cost: { wood: 50 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'A mesa de jantar já tem marcas de martelo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pôr uma bancada na cozinha de Joana. A mãe dela agradeceu em nome da mesa.',
          },
        ],
      },
    ],
  },
  {
    id: 'clerksError',
    title: 'A conta do escrivão',
    theme: 'court',
    afterYears: 2,
    readings: [
      {
        mark: 'taxPaid',
        text: 'O escrivão do rei voltou sem o arauto e sem o cavalo. Achou nos livros que um imposto pago pelo feudo foi anotado duas vezes. A coroa não devolve ouro, explicou, mas também não suporta conta torta. Precisa que alguém o ajude a errar de volta.',
        arrival:
          'No {dia}º dia {daEstacao}, o escrivão do rei chegou a pé a {feudo}, com um livro de contas debaixo do braço.',
        options: [
          {
            id: 'gold',
            label: 'Aceitar o troco sem recibo',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Ele insiste que a bolsa nunca existiu.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aceitou do escrivão uma bolsa que não consta em livro nenhum. Os dois olharam para a janela enquanto ela mudava de mão.',
          },
          {
            id: 'stone',
            label: 'Receber em pedra da coroa',
            effects: [{ type: 'resources', amounts: { stone: 50 } }],
            hint: 'Sobrou de uma torre que o rei desistiu de querer.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recebeu a diferença em pedra da coroa. No livro entrou como chuva.',
          },
          {
            id: 'bed',
            label: 'Dar pouso ao escrivão',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Depois do segundo copo ele conta a corte inteira, sem dizer nomes.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu pouso ao escrivão do rei. Ele contou a corte inteira sem dizer um nome, e a mesa adivinhou todos.',
          },
        ],
      },
      {
        mark: 'taxRefused',
        text: 'A recusa do imposto chegou à corte, e cresceu pelo caminho. Conta-se lá que o feudo devolveu o arauto montado de costas, com o selo pendurado na orelha. O arauto veio em pessoa pedir que alguém desminta. Trouxe presentes e não quis tirar o chapéu.',
        arrival:
          'No {dia}º dia {daEstacao}, o arauto do rei voltou a {feudo}, desta vez sem rolo e com presentes.',
        options: [
          {
            id: 'deny',
            label: 'Desmentir na praça',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Os presentes ficam. A história, provavelmente, também.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} desmentiu na praça a história do arauto. Falou bem e foi claro, e ninguém acreditou.',
          },
          {
            id: 'tell',
            label: 'Pedir que ele mesmo conte',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Ele conta melhor do que gostaria.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu ao arauto que contasse ele mesmo o caso da orelha. Na segunda vez ele já fazia as vozes.',
          },
        ],
      },
    ],
  },
  {
    id: 'twoChimneys',
    title: 'As duas chaminés',
    theme: 'hearth',
    afterYears: 3,
    readings: [
      {
        mark: 'roofBuilt',
        text: 'Das casas que o feudo cobriu antes do frio saem duas fumaças, e agora vai sair um casamento. O filho de uma e a filha da outra querem a festa debaixo daqueles tetos. Não cabe todo mundo. O carpinteiro mediu, coçou a cabeça e propôs derrubar a parede entre as duas casas.',
        arrival:
          'No {dia}º dia {daEstacao}, as duas famílias que ganharam teto em {feudo} anunciaram um casamento.',
        options: [
          {
            id: 'wall',
            label: 'Ceder o carpinteiro',
            effects: [{ type: 'resources', amounts: { wood: 50, stone: 30 } }],
            hint: 'A parede fica por conta dos noivos, e o entulho, do feudo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cedeu o carpinteiro aos noivos e ficou com a parede. Dançou-se onde ela estava.',
          },
          {
            id: 'square',
            label: 'Levar a festa para a praça',
            cost: { food: 80 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Cabem todos, e a chuva que espere.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} levou o casamento das duas famílias para a praça. A mesa foi de uma ponta à outra, e ainda faltou banco.',
          },
        ],
      },
      {
        mark: 'roofHall',
        text: 'Um dos meninos que o feudo abrigou no Salão cresceu ouvindo o conselho por baixo dos bancos. Tomé imita cada conselheiro, com a tosse e tudo. Na última feira fez a voz do tesoureiro e cobrou duas dívidas que o verdadeiro dava por perdidas. O tesoureiro não sabe se o prende ou se o contrata.',
        arrival:
          'No {dia}º dia {daEstacao}, cobraram-se dívidas antigas na feira de {feudo} com a voz do tesoureiro, e não era ele.',
        options: [
          {
            id: 'coins',
            label: 'Ficar com o que ele cobrou',
            effects: [{ type: 'resources', amounts: { gold: 100 } }],
            hint: 'O tesoureiro vai dizer que a ideia foi dele.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com as dívidas que Tomé cobrou. O tesoureiro conferiu as moedas e pediu, baixo, que ele ensinasse a tosse.',
          },
          {
            id: 'show',
            label: 'Pedir uma sessão inteira',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Ceia para o povo, e o conselho na primeira fila, de braços cruzados.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Tomé uma sessão inteira do conselho. Ele fez todas as vozes, e pela primeira vez a pauta acabou.',
          },
        ],
      },
      {
        mark: 'roofAxes',
        text: 'As duas famílias que o feudo mandou à mata com machados foram resmungando, e nunca mais pararam, nem de cortar nem de resmungar. Hoje têm a própria serra e o telhado mais reto do vale. Vieram ao Salão queixar-se de que a madeira delas é boa demais para o preço que lhe dão. Querem que alguém concorde.',
        arrival:
          'No {dia}º dia {daEstacao}, as duas famílias dos machados voltaram ao Salão de {feudo} para reclamar do preço da madeira.',
        options: [
          {
            id: 'agree',
            label: 'Concordar com elas',
            effects: [{ type: 'resources', amounts: { wood: 90 } }],
            hint: 'Elas descarregam enquanto reclamam do caminho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão às famílias da serra. Elas deixaram uma carga em agradecimento e reclamaram do lugar onde a puseram.',
          },
          {
            id: 'spears',
            label: 'Encomendar lanças',
            cost: { gold: 60 },
            effects: [{ type: 'addWeapons', amount: 9 }],
            hint: 'Vão dizer que o prazo é curto, e entregar antes.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} encomendou lanças às famílias da serra. Vieram antes do prazo, com a queixa de que ninguém tinha ido buscar.',
          },
        ],
      },
    ],
  },
  {
    id: 'inesBox',
    title: 'O caixote de Inês',
    theme: 'market',
    afterYears: 1,
    readings: [
      {
        mark: 'inesShed',
        text: 'O galpão que o feudo ergueu para Inês encheu, esvaziou e encheu de novo. Numa das voltas ficou lá um caixote com o nome do feudo escrito a carvão. Ela mandou dizer que não o esqueceu, deixou. É a parte do feudo, e só falta dizer em que forma a quer receber.',
        arrival:
          'No {dia}º dia {daEstacao}, achou-se no galpão da caravana, em {feudo}, um caixote com o nome do feudo escrito a carvão.',
        options: [
          {
            id: 'coin',
            label: 'Pedir a parte em ouro',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Ela já imaginava, e deixou a bolsa por cima.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu o caixote de Inês e ficou com a bolsa. Embaixo havia um queijo, que não constava do acordo.',
          },
          {
            id: 'food',
            label: 'Pedir a parte em grão',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'A próxima carroça vem mais baixa nas rodas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu em grão a parte da caravana. A carroça atolou no portão, de tão cheia, e desatolá-la virou festa.',
          },
          {
            id: 'back',
            label: 'Devolver o caixote com pão',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'A estrada inteira vai ouvir essa história, com algum exagero.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} devolveu fechado o caixote de Inês, com um pão quente em cima. Ela comeu o pão ali mesmo, sentada na tampa.',
          },
        ],
      },
      {
        mark: 'inesGate',
        text: 'Desde que o feudo abriu o portão a Inês, as carroças dela dormem do lado de dentro. Ontem havia outra família parada lá fora, no lugar em que a dela esperou, com pó da estrada e uma menina no colo. Inês olhou para a menina e depois para a dobradiça. Disse que paga metade.',
        arrival:
          'No {dia}º dia {daEstacao}, Inês chegou a {feudo} e achou outra família à espera diante do portão.',
        options: [
          {
            id: 'half',
            label: 'Pagar a outra metade',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Sopa, palha limpa e um lugar perto do forno.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou a outra metade e abriu o portão. A menina dormiu perto do forno, e Inês ficou para ver.',
          },
          {
            id: 'cart',
            label: 'Pedir que a caravana os leve',
            effects: [{ type: 'resources', amounts: { wood: 50, stone: 30 } }],
            hint: 'Para caberem na carroça, alguma carga tem de ficar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Inês que levasse a família na caravana. Ela descarregou meia carroça ali mesmo e pôs a menina na frente, com as rédeas.',
          },
        ],
      },
    ],
  },
  {
    id: 'yardLesson',
    title: 'A lição do pátio',
    theme: 'war',
    afterYears: 2,
    readings: [
      {
        mark: 'yardGiven',
        text: 'O canto do pátio que o feudo deu ao pai do recruta virou escola. Vem quem quer: rapazes, moças, um padeiro viúvo. A regra é uma só, e quem deixa cair a lança paga com uma história. Por enquanto sabem mais histórias do que lança.',
        arrival:
          'No {dia}º dia {daEstacao}, o lavrador que ensina lança em {feudo} já não cabia no canto do pátio.',
        options: [
          {
            id: 'spears',
            label: 'Recolher as lanças que fizeram',
            effects: [{ type: 'addWeapons', amount: 7 }],
            hint: 'Cada um fez a sua, e a do padeiro é a melhor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recolheu as lanças feitas no canto do pátio. A do padeiro foi a que o sargento guardou para si.',
          },
          {
            id: 'open',
            label: 'Abrir o pátio por um dia',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Sopa para todos, e o sargento também vai deixar cair a dele.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu o pátio à aldeia inteira por um dia. O sargento deixou cair a lança de propósito e contou uma história comprida.',
          },
        ],
      },
      {
        mark: 'fieldDrill',
        text: 'Os rapazes que o feudo deixou treinar entre os espantalhos cresceram, e cresceram alinhados. Semeiam em fileira, colhem em fileira e discutem em fileira. O vizinho de cerca oferece ouro para que colham o campo dele antes da chuva. Perguntam se podem ir marchando.',
        arrival:
          'No {dia}º dia {daEstacao}, os rapazes dos espantalhos se apresentaram em fileira ao Salão de {feudo}.',
        options: [
          {
            id: 'march',
            label: 'Deixar que vão marchando',
            effects: [{ type: 'resources', amounts: { gold: 100 } }],
            hint: 'O vizinho paga por braço, e braço é o que não falta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou os rapazes irem marchando ao campo do vizinho. Voltaram no mesmo passo, com o ouro na ponta de uma vara.',
          },
          {
            id: 'home',
            label: 'Guardar os braços em casa',
            effects: [{ type: 'resources', amounts: { food: 120 } }],
            hint: 'O campo daqui também tem chuva marcada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} guardou os rapazes para a colheita da casa. Fizeram em um dia o que costumava levar três, e discutiram a ordem dos cestos.',
          },
          {
            id: 'parade',
            label: 'Pôr a aldeia para assistir',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Pão, um banco para os velhos e o elmo de abóbora na frente.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs a aldeia para assistir à marcha dos rapazes. O pai apontava o dele a cada volta, como se ninguém soubesse.',
          },
        ],
      },
    ],
  },
  {
    id: 'joanasChest',
    title: 'O baú de Joana',
    theme: 'works',
    afterYears: 3,
    readings: [
      {
        mark: 'joanaCity',
        text: 'Joana voltou da cidade com um baú que dois homens mal carregam. Ficou mais tempo do que disse, porque a forja de lá não queria devolvê-la. No baú há ferramentas que o pai não sabe nomear. Ele as segura pelo lado errado, com muito respeito.',
        arrival:
          'No {dia}º dia {daEstacao}, Joana voltou a {feudo} com um baú que dois homens mal carregavam.',
        options: [
          {
            id: 'fire',
            label: 'Acender a forja nessa noite',
            cost: { wood: 60 },
            effects: [{ type: 'addWeapons', amount: 11 }],
            hint: 'O fogo come lenha, e a vizinhança não vai dormir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou acender a forja na noite em que Joana voltou. De manhã havia lâminas até no peitoril da janela, todas com o risco torto.',
          },
          {
            id: 'spare',
            label: 'Vender as ferramentas repetidas',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Ela trouxe duas de cada, por não acreditar na estrada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu as ferramentas que Joana trouxe em dobro. O armeiro que as comprou perguntou para que serviam.',
          },
          {
            id: 'father',
            label: 'Deixar os dois com o baú',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'O pai tem perguntas, e vai fingir que são dela.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou pai e filha a sós com o baú. Pela porta ouviu-se o ferreiro perguntar, e a rua inteira se calou para escutar.',
          },
        ],
      },
      {
        mark: 'joanaBench',
        text: 'A bancada que o feudo pôs na cozinha de Joana já não cabe na cozinha. A família janta no quintal, entre arados, rodas e um sino sem badalo. Há dono que nunca voltou para buscar o que deixou. Joana quer saber o que faz com aquilo, e onde põe a sopa.',
        arrival:
          'No {dia}º dia {daEstacao}, a cozinha de Joana, em {feudo}, ficou sem lugar para a panela.',
        options: [
          {
            id: 'plows',
            label: 'Emprestar os arados ao campo',
            effects: [{ type: 'resources', amounts: { food: 120 } }],
            hint: 'Arado consertado não gosta de ficar parado no quintal.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou para o campo os arados do quintal de Joana. Abriram sulco reto, e a família voltou a jantar sentada.',
          },
          {
            id: 'swords',
            label: 'Guardar as armas esquecidas',
            effects: [{ type: 'addWeapons', amount: 7 }],
            hint: 'Quem esquece uma espada na cozinha dos outros não volta para explicar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recolheu as armas que ninguém foi buscar. Joana entregou cada uma com o nome do dono num barbante, por educação.',
          },
          {
            id: 'room',
            label: 'Erguer uma oficina no quintal',
            cost: { wood: 80 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'A mãe já escolheu onde volta a ficar a mesa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ergueu uma oficina no quintal de Joana. O pai levou a própria bigorna, só para ver se cabia, e a deixou lá.',
          },
        ],
      },
    ],
  },
  // O segundo lote (V6D-T2; docs/ecos-v0.6-lote-2.md). As leituras de dois heróis valem estejam eles no
  // feudo ou não, e as do rival, seja quem for que conduza a Horda agora. Nenhuma diz de quem se fala
  // no masculino ou no feminino. O nome do posto só entra em `text`.
  {
    id: 'heroesTableware',
    title: 'Louça de heróis',
    theme: 'hearth',
    afterYears: 2,
    readings: [
      {
        mark: 'bondToasted',
        text: 'Desde o brinde do senhor a {heroi} e {heroi2}, a Taverna tem duas canecas que não servem a mais ninguém. O taverneiro lava as duas toda noite, usadas ou não, e as deixa lado a lado na prateleira. Um mercador quis comprar uma. O taverneiro perguntou, muito sério, o que ele faria com metade.',
        arrival:
          'No {dia}º dia {daEstacao}, um mercador ofereceu ouro por uma das canecas de {heroi} e {heroi2}, na Taverna de {feudo}, e saiu sem ela.',
        options: [
          {
            id: 'copies',
            label: 'Encomendar canecas aos pares',
            cost: { wood: 40 },
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'O forno do oleiro come lenha, e a feira gosta de história.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} encomendou canecas aos pares, como as de {heroi} e {heroi2}. A feira levou todas, e houve quem se casasse para não desfazer o jogo.',
          },
          {
            id: 'health',
            label: 'Brindar às duas canecas',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Com outras canecas, que o taverneiro está olhando.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} brindou a {heroi} e {heroi2}. As duas canecas foram cheias e postas na mesa, e de manhã estavam vazias.',
          },
        ],
      },
      {
        mark: 'bondReconciled',
        text: 'A panela que {heroi} e {heroi2} esvaziaram na noite em que o feudo trancou a porta da cozinha ganhou fama de fazer as pazes. Já jantaram dela um sogro e um genro, dois vizinhos de cerca e os donos do mesmo bode. A cozinheira só impõe uma condição: não se sai antes do fundo. Agora três aldeias a pedem emprestada.',
        arrival:
          'No {dia}º dia {daEstacao}, três aldeias pediram emprestada a {feudo} a panela em que {heroi} e {heroi2} fizeram as pazes.',
        options: [
          {
            id: 'lend',
            label: 'Emprestar a panela',
            effects: [{ type: 'resources', amounts: { food: 110 } }],
            hint: 'Panela emprestada volta cheia, por educação.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} emprestou às aldeias a panela de {heroi} e {heroi2}. Voltou cheia de cada uma, e com um amassado que nenhuma soube explicar.',
          },
          {
            id: 'kitchen',
            label: 'Abrir a cozinha aos brigados',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Há mais brigas guardadas no feudo do que parece.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu a cozinha a quem tivesse briga por acabar. Entraram carrancudos, e de madrugada foi preciso pedir que cantassem mais baixo.',
          },
        ],
      },
    ],
  },
  {
    id: 'openWager',
    title: 'Quem está ganhando',
    theme: 'war',
    afterYears: 2,
    readings: [
      {
        mark: 'bondWagered',
        text: 'Já não se sabe qual era a aposta que o senhor propôs a {heroi} e {heroi2}, e o escrivão jura que a anotou. Isso não impediu a aldeia de tomar partido. Na porta do estábulo há duas colunas de riscos de carvão, uma para cada nome, e volta e meia aparece um risco novo. O cavalariço quer a porta de volta.',
        arrival:
          'No {dia}º dia {daEstacao}, o cavalariço de {feudo} veio queixar-se dos riscos que a aposta de {heroi} e {heroi2} deixou na porta do estábulo.',
        options: [
          {
            id: 'pot',
            label: 'Recolher o pote das apostas',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Estava debaixo do cocho, à espera de um vencedor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recolheu o pote das apostas sobre {heroi} e {heroi2}. Os dois partidos acharam injusto, e foi a primeira vez que concordaram.',
          },
          {
            id: 'tie',
            label: 'Declarar empate',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Cada metade da aldeia vai entender que ganhou.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} declarou empate entre {heroi} e {heroi2}. As duas metades da aldeia festejaram a vitória em ruas separadas, com a mesma música.',
          },
          {
            id: 'door',
            label: 'Dar uma porta nova ao estábulo',
            cost: { wood: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'A velha, com os riscos, vai para a parede da Taverna.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu porta nova ao estábulo e mandou pendurar a velha na Taverna. No dia seguinte havia um risco a mais em cada coluna.',
          },
        ],
      },
      {
        mark: 'bondCompeted',
        text: 'A disputa entre {heroi} e {heroi2} começou antes do sol e gastou todos os bonecos de treino do pátio. O carpinteiro teve de fazer outros, sempre dois de cada vez, para não ouvir que um era mais mole. A rapaziada da aldeia pegou o costume de madrugar, e nunca há boneco que chegue. Ele pede licença para pôr nos próximos a cara de um cunhado.',
        arrival:
          'No {dia}º dia {daEstacao}, o carpinteiro de {feudo} contou os bonecos de treino que a disputa de {heroi} e {heroi2} lhe custou, e pediu um favor em troca.',
        options: [
          {
            id: 'face',
            label: 'Conceder a cara do cunhado',
            cost: { wood: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'O cunhado há de aparecer para conferir a semelhança.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou o carpinteiro pôr nos bonecos a cara do cunhado. O cunhado veio ver, achou o nariz grande e pediu uma vara para treinar.',
          },
          {
            id: 'racks',
            label: 'Recolher o que ficou no pátio',
            effects: [{ type: 'addWeapons', amount: 6 }],
            hint: 'Quem madruga para treinar esquece a espada na hora do almoço.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou recolher as armas esquecidas no pátio. Cada dono veio depois, muito cedo, perguntar por uma espada que era de um amigo.',
          },
        ],
      },
    ],
  },
  {
    id: 'ownerlessThings',
    title: 'Coisas sem dono',
    theme: 'hearth',
    afterYears: 3,
    readings: [
      {
        mark: 'bondParted',
        text: 'Quando o feudo separou as equipes de {heroi} e {heroi2}, sobrou o cobertor que a dupla dividia na estrada. Cada qual disse que não era seu. A Guilda o guardou numa arca, dobrado, com os dois nomes num papel, e até a traça o respeitou. Hoje precisaram da arca.',
        arrival:
          'No {dia}º dia {daEstacao}, achou-se numa arca da Guilda de {feudo} o cobertor que {heroi} e {heroi2} dividiam na estrada.',
        options: [
          {
            id: 'hang',
            label: 'Pendurar o cobertor na Guilda',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Tapa uma corrente de ar e uma mancha antiga.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pendurar na Guilda o cobertor de {heroi} e {heroi2}. A sala ficou mais quente, e o papel com os nomes foi pregado ao lado.',
          },
          {
            id: 'scouts',
            label: 'Entregar o cobertor aos batedores',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 60 } }],
            hint: 'Foi feito para dormir no mato, e a arca não é mato.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} entregou aos batedores o cobertor de {heroi} e {heroi2}. Voltou com cheiro de fogueira, uma queimadura nova e umas moedas embrulhadas na ponta.',
          },
          {
            id: 'weave',
            label: 'Tecer um para cada equipe',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Todos iguais, para acabar com a cerimônia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou tecer cobertores iguais para a Guilda inteira. Na primeira semana já estavam todos trocados.',
          },
        ],
      },
      {
        mark: 'bondSplit',
        text: 'No tempo em que {heroi} e {heroi2} não se falavam e o feudo separou as equipes, alguém pôs um saleiro em cada ponta da mesa da Guilda. Ficaram os dois. A comida melhorou, a fama correu, e a Guilda de um feudo vizinho mandou uma carta com lacre perguntando qual é a receita.',
        arrival:
          'No {dia}º dia {daEstacao}, chegou a {feudo} uma carta com lacre perguntando a receita da mesa da Guilda, que eram os dois saleiros de {heroi} e {heroi2}.',
        options: [
          {
            id: 'recipe',
            label: 'Vender a receita',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Uma folha inteira, com o sal escondido no meio.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao feudo vizinho a receita da mesa da Guilda. Tinha dezoito passos, e só o nono importava.',
          },
          {
            id: 'shakers',
            label: 'Responder com dois saleiros',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Sem bilhete. Eles que pensem.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} respondeu à carta com dois saleiros e mais nada. Os vizinhos levaram um mês para agradecer.',
          },
          {
            id: 'cure',
            label: 'Salgar carne para a despensa',
            cost: { gold: 50 },
            effects: [{ type: 'resources', amounts: { food: 150 } }],
            hint: 'Já que o assunto é sal.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou sal e mandou salgar carne até acabarem as barricas. A Guilda provou primeiro, pelas duas pontas da mesa.',
          },
        ],
      },
    ],
  },
  {
    id: 'leftByTheHorde',
    title: 'O que a Horda não levou',
    theme: 'war',
    afterYears: 2,
    readings: [
      {
        mark: 'siegeFell',
        text: 'Na noite em que o feudo caiu diante da Horda de {rival}, Quitéria, a porteira, trancou o portão, embora já não houvesse muro dos lados. Levou a chave no avental e nunca tocou no assunto. Hoje a pôs na mesa do Salão. Quer saber se ainda serve.',
        arrival:
          'No {dia}º dia {daEstacao}, Quitéria, a porteira de {feudo}, trouxe ao Salão a chave que guardava desde a noite em que a Horda de {rival} venceu.',
        options: [
          {
            id: 'try',
            label: 'Experimentar a chave',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'O portão é outro. A mão é a mesma.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} foi com Quitéria experimentar a chave no portão novo. Entrou e girou. O ferreiro disse que era impossível e pediu para ver de novo.',
          },
          {
            id: 'chest',
            label: 'Abrir a arca do porão',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'A Horda não achou a arca porque não perguntou à porteira.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} abriu com a chave de Quitéria uma arca do porão, e estava cheia. Ela explicou que tinha avisado, mas falou baixo.',
          },
          {
            id: 'lodge',
            label: 'Levantar uma guarita para ela',
            cost: { wood: 50 },
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Com janela para a estrada e lugar para uma cadeira.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} levantou uma guarita para Quitéria ao lado do portão. Ela pendurou a chave num prego antes de haver telhado.',
          },
        ],
      },
      {
        mark: 'siegeSlain',
        text: 'No dia em que {rival} tombou diante do feudo, o elmo rolou para trás do curral. Uma galinha o achou antes dos soldados. Choca ali dentro desde então, e raposa nenhuma chega perto. Agora um nobre quer o elmo para o salão dele, e falta quem avise a galinha.',
        arrival:
          'No {dia}º dia {daEstacao}, um nobre veio a {feudo} comprar o elmo de {rival} e o encontrou ocupado por uma galinha.',
        options: [
          {
            id: 'sell',
            label: 'Vender o elmo ao nobre',
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'Com milho e paciência, a galinha sai por bem.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao nobre o elmo de {rival}. Foi com uma pena dentro, que ele tomou por enfeite de guerra.',
          },
          {
            id: 'hens',
            label: 'Deixar a galinha em paz',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Os ovos são grandes, e os pintos não têm medo de nada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou o elmo de {rival} com a galinha. O nobre foi embora com uma dúzia de ovos e a sensação de ter perdido uma batalha.',
          },
          {
            id: 'show',
            label: 'Mostrar os dois na praça',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Um elmo que assustou o vale, e quem manda nele agora.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pôr na praça o elmo de {rival}, com a galinha dentro. As crianças bateram continência.',
          },
        ],
      },
    ],
  },
  {
    id: 'insideTheWall',
    title: 'Do lado de dentro do muro',
    theme: 'works',
    afterYears: 2,
    readings: [
      {
        mark: 'siegeHeld',
        text: 'Quando a Horda de {rival} abriu a brecha, a primeira coisa que a tapou foi uma mesa de jantar. Benta e Firmina, irmãs, viraram a mesa de lado e se encostaram nela até chegar a tropa. O feudo aguentou, e a mesa voltou para casa com nove furos. As duas ceiam nela todo dia e não querem ouvir falar em outra.',
        arrival:
          'No {dia}º dia {daEstacao}, duas irmãs de {feudo} recusaram uma mesa nova e mostraram os furos que a Horda de {rival} deixou na velha.',
        options: [
          {
            id: 'dine',
            label: 'Jantar com as irmãs',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'O senhor fica com a ponta que balança.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} jantou com Benta e Firmina na mesa dos nove furos. Ensinaram-lhe onde não pousar o copo.',
          },
          {
            id: 'shields',
            label: 'Cortar escudos pelo molde',
            cost: { wood: 60 },
            effects: [{ type: 'addWeapons', amount: 11 }],
            hint: 'Quatro dedos de carvalho, já experimentados.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou cortar escudos da grossura da mesa das irmãs. Firmina conferiu um por um, batendo com o nó do dedo.',
          },
          {
            id: 'tips',
            label: 'Ficar com as pontas de ferro',
            effects: [{ type: 'resources', amounts: { iron: 20 } }],
            hint: 'Elas juntaram um pote, contando com as da parede.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o pote de pontas de ferro das irmãs. Benta tinha separado as da Horda das que eram nossas e erraram.',
          },
        ],
      },
      {
        mark: 'siegeUnbroken',
        text: 'A Horda de {rival} não abriu uma só brecha, e Anselmo, o pedreiro, ficou com um monte de pedra cortada para remendos que o muro não pediu. O monte continua no meio da rua, e as carroças dão a volta. Ele não cede uma lasca. Diz que no dia em que ceder vai fazer falta.',
        arrival:
          'No {dia}º dia {daEstacao}, os carroceiros de {feudo} pediram passagem pela rua onde Anselmo guarda a pedra que a Horda de {rival} não o deixou usar.',
        options: [
          {
            id: 'works',
            label: 'Levar a pedra para as obras',
            effects: [{ type: 'resources', amounts: { stone: 90 } }],
            hint: 'Com Anselmo ao lado da carroça, contando.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou levar a pedra de Anselmo para as obras. Ele contou os blocos na saída, contou na chegada e desconfiou da estrada.',
          },
          {
            id: 'carters',
            label: 'Vender a pedra aos carroceiros',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Quem dá a volta todo dia paga bem pela reta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu aos carroceiros a pedra de Anselmo, e a rua ficou livre. No dia seguinte ainda desviavam, por costume.',
          },
          {
            id: 'bench',
            label: 'Fazer dela um banco',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Comprido, ao sol, com a pedra toda à vista do dono.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fazer com a pedra de Anselmo um banco junto ao muro. Ele se sentou primeiro, para ver se rachava.',
          },
        ],
      },
    ],
  },
  {
    id: 'keptSeat',
    title: 'Lugar marcado',
    theme: 'hearth',
    afterYears: 2,
    readings: [
      {
        mark: 'quiteriaLodge',
        text: 'Na guarita que o feudo levantou para Quitéria há chaves que não são daqui. Gente da estrada começou a deixar com ela a chave da casa que a Horda lhe levou, e ela pendura cada uma num prego, com o nome da aldeia embaixo. Ontem acabou a parede.',
        arrival:
          'No {dia}º dia {daEstacao}, acabou, na guarita de {feudo}, a parede em que Quitéria pendura as chaves de casas que já não existem.',
        options: [
          {
            id: 'wall',
            label: 'Dar-lhe outra parede',
            cost: { wood: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Tábua lisa e pregos de sobra.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu outra parede a Quitéria. Antes do anoitecer já havia uma chave nela, e a mulher que a trouxe ficou olhando um bom tempo.',
          },
          {
            id: 'ask',
            label: 'Perguntar de onde veio cada uma',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 60 } }],
            hint: 'Ela sabe o caminho de todas, e há viajante que paga para ouvir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Quitéria que dissesse de onde veio cada chave. Levou a noite, e dois viajantes pagaram a ceia de todos ao ouvir o nome da aldeia deles.',
          },
          {
            id: 'hands',
            label: 'Oferecer trabalho aos donos',
            effects: [{ type: 'resources', amounts: { wood: 60, stone: 40 } }],
            hint: 'Quem fez aquelas casas ainda sabe fazer.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ofereceu trabalho a quem deixou chave com Quitéria. Vieram com as próprias ferramentas, que a Horda também não tinha achado.',
          },
        ],
      },
      {
        mark: 'sistersTable',
        text: 'Desde que o senhor jantou com Benta e Firmina, a aldeia inteira quer lugar à mesa dos nove furos. As irmãs fizeram uma lista, e a lista já passa da próxima colheita. Benta quer mandar fazer uma segunda mesa. Firmina concorda, desde que a furem em combate.',
        arrival:
          'No {dia}º dia {daEstacao}, Benta e Firmina trouxeram ao Salão de {feudo} a lista de quem espera lugar à mesa dos nove furos.',
        options: [
          {
            id: 'second',
            label: 'Encomendar a segunda mesa',
            cost: { wood: 70 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Os arqueiros já se ofereceram para os furos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} encomendou outra mesa para as irmãs. Os furos foram abertos no pátio, com plateia, e Firmina reprovou dois.',
          },
          {
            id: 'leftovers',
            label: 'Aceitar a parte do senhor',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Quem espera na lista vai mandando presunto.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aceitou a sua parte dos presentes que chegam às irmãs. Eram tantos presuntos que Firmina passou a exigir pão.',
          },
          {
            id: 'place',
            label: 'Vender um lugar na lista',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'Há um mercador com pressa e bolsa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu a um mercador o primeiro lugar da lista. Sentaram-no na ponta que balança.',
          },
        ],
      },
      {
        mark: 'anselmoBench',
        text: 'O banco que o feudo fez com a pedra de Anselmo virou lugar de fechar negócio. Dizem que palavra dada ali não racha. Já saíram dele uma ponte, três noivados e um testamento, com Anselmo sentado na ponta, de testemunha. Ele só pede que falem alto.',
        arrival:
          'No {dia}º dia {daEstacao}, dois mercadores atravessaram {feudo} sem olhar as bancas, só para fechar negócio no banco de Anselmo.',
        options: [
          {
            id: 'deal',
            label: 'Fechar ali uma venda de madeira',
            cost: { wood: 70 },
            effects: [{ type: 'resources', amounts: { gold: 160 } }],
            hint: 'Tábua das obras por ouro da estrada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu madeira no banco de Anselmo. Ele mandou repetir o preço duas vezes, por causa do vento.',
          },
          {
            id: 'stones',
            label: 'Pedir uma pedra por acordo',
            effects: [{ type: 'resources', amounts: { stone: 100 } }],
            hint: 'Quem promete sobre pedra que traga a sua.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu uma pedra a cada um que fechasse negócio no banco. Anselmo escolheu as melhores e devolveu uma por falta de caráter.',
          },
          {
            id: 'afternoon',
            label: 'Passar a tarde no banco',
            effects: [{ type: 'morale', amount: 15, durationDays: 2 }],
            hint: 'Ouve-se mais ali do que no conselho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} passou a tarde no banco de Anselmo. Ouviu um noivado, duas dívidas e a opinião do pedreiro sobre o muro, que foi a mais comprida.',
          },
        ],
      },
    ],
  },
  {
    id: 'nothingToReport',
    title: 'Nada a declarar',
    theme: 'road',
    afterYears: 2,
    readings: [
      {
        mark: 'outpostRaised',
        text: 'Os relatórios de {posto} sempre couberam numa linha: nada a declarar. O último chegou do posto avançado com onze folhas. Nelas consta que apareceu um cachorro, que o cachorro é bom e que a guarda pede licença para ficar com ele. No lugar da assinatura há uma pata.',
        arrival:
          'No {dia}º dia {daEstacao}, um posto avançado mandou a {feudo} um relatório de onze folhas, e todas falavam de um cachorro.',
        options: [
          {
            id: 'grant',
            label: 'Conceder a licença',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'O cachorro, ao que tudo indica, já se mudou.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} concedeu licença ao cachorro do posto avançado. O relatório seguinte voltou a ter uma linha, com pelos.',
          },
          {
            id: 'trail',
            label: 'Perguntar por onde ele anda',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 70 } }],
            hint: 'Cachorro solto conhece o mato melhor que batedor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou seguir o cachorro do posto avançado por um dia. Ele mostrou três tocas, um atalho e uma bolsa enterrada que não era osso.',
          },
          {
            id: 'bones',
            label: 'Mandar ossos e uma coberta',
            cost: { food: 50 },
            effects: [{ type: 'resources', amounts: { wood: 100, stone: 50 } }],
            hint: 'A guarda costuma agradecer com a carroça cheia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ossos e uma coberta ao cachorro do posto avançado. A carroça voltou com lenha, pedra e um bilhete que era só uma pata.',
          },
        ],
      },
    ],
  },
  {
    id: 'stoneOnTheWay',
    title: 'A pedra no meio do caminho',
    theme: 'road',
    afterYears: 3,
    readings: [
      {
        mark: 'outpostRaised',
        text: 'Não havia caminho até {posto}. Fez-se a pé, por quem levava pão ao posto avançado, e hoje tem duas valas, uma curva sem motivo e uma pedra onde todo mundo descansa. Olália montou ali um caldeirão de sopa. Mandou perguntar ao feudo de quem é a pedra.',
        arrival:
          'No {dia}º dia {daEstacao}, perguntaram ao senhor de {feudo} de quem é a pedra em que todos descansam, no caminho do posto avançado.',
        options: [
          {
            id: 'hers',
            label: 'Dizer que a pedra é dela',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Ela já a varre todas as manhãs.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu a Olália a pedra do caminho do posto avançado. Ela continua deixando que todos se sentem, mas agora oferece.',
          },
          {
            id: 'curve',
            label: 'Endireitar a curva',
            cost: { food: 70 },
            effects: [{ type: 'resources', amounts: { gold: 160 } }],
            hint: 'Um dia de enxada, e as carroças ganham a tarde.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou endireitar o caminho do posto avançado, e as carroças pagaram pela tarde ganha. A curva velha continua em uso, por quem não tem pressa.',
          },
          {
            id: 'soup',
            label: 'Aceitar a parte da sopa',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Vem na carroça do pão, que voltava vazia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aceitou uma parte da sopa de Olália. A carroça que levava pão ao posto avançado passou a voltar quente.',
          },
        ],
      },
    ],
  },
  {
    id: 'masonsNote',
    title: 'O recado dos pedreiros',
    theme: 'works',
    afterYears: 3,
    readings: [
      {
        mark: 'masonsFeasted',
        text: 'No dia em que o feudo serviu caldo e pão aos pedreiros, cantou-se na obra até a tarde, e a canção ficou. Eles ainda assentam pedra no compasso dela. O mestre de obras reparou que todo muro novo sobe reto até a altura do refrão. Ali faz uma barriga.',
        arrival:
          'No {dia}º dia {daEstacao}, o mestre de obras de {feudo} descobriu por que os muros novos têm todos a mesma barriga.',
        options: [
          {
            id: 'newSong',
            label: 'Pagar outra canção',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Uma sem refrão, se houver.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou uma canção nova para a obra. Os muros passaram a subir retos, e a antiga ficou para a hora do almoço.',
          },
          {
            id: 'chorus',
            label: 'Deixar que cantem',
            effects: [{ type: 'resources', amounts: { stone: 90 } }],
            hint: 'Barriga não derruba muro, e a pedra vem no ritmo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou os pedreiros com a canção deles. A pedreira aprendeu a letra, e naquela semana a pedra chegou em coro.',
          },
        ],
      },
      {
        mark: 'masonsShared',
        text: 'No dia em que repartiram o pão que havia, os pedreiros do feudo não acharam faca e usaram a colher de pedreiro. Pegaram gosto. Hoje só comem pão de quinas certas, e a padeira desistiu de discutir. Assa pão quadrado, que empilha.',
        arrival:
          'No {dia}º dia {daEstacao}, a padeira de {feudo} começou a assar pão quadrado, por exigência dos pedreiros.',
        options: [
          {
            id: 'stack',
            label: 'Empilhar pão na despensa',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Sem um vão entre um e outro.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou encher a despensa de pão quadrado. Os pedreiros vieram arrumar e usaram prumo.',
          },
          {
            id: 'arch',
            label: 'Encomendar um arco de pão',
            cost: { food: 70 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Eles garantem que fica de pé sem manteiga.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} encomendou aos pedreiros um arco de pão para a praça. Ficou de pé até a hora do almoço, quando um menino comeu a pedra do meio.',
          },
          {
            id: 'carts',
            label: 'Vender pão aos carroceiros',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Pão que não rola é pão que viaja.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu pão quadrado aos carroceiros. Um deles dormiu com a cabeça no seu e o almoçou no dia seguinte.',
          },
        ],
      },
      {
        mark: 'masonsRefused',
        text: 'Os pedreiros que o feudo mandou voltar ao trabalho sem almoço deixaram a queixa por escrito, do jeito deles. Na pedra mais alta daquela obra há um prato vazio, talhado com capricho. O telhador deu com ele e riu tanto que precisou descer. Agora a aldeia inteira quer subir.',
        arrival:
          'No {dia}º dia {daEstacao}, descobriu-se no alto de uma obra de {feudo} um prato vazio, talhado na pedra.',
        options: [
          {
            id: 'climb',
            label: 'Subir para ver',
            effects: [{ type: 'morale', amount: 20, durationDays: 2 }],
            hint: 'Dizem que até a colher está lá.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} subiu à obra para ver o prato dos pedreiros. Demorou a descer e disse que a colher estava muito bem feita.',
          },
          {
            id: 'lunch',
            label: 'Servir o almoço que faltou',
            cost: { food: 70 },
            effects: [{ type: 'resources', amounts: { stone: 140 } }],
            hint: 'Atrasado, mas com sobremesa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} serviu aos pedreiros o almoço que lhes faltou. Trabalharam até tarde, e um deles subiu com o cinzel e encheu o prato.',
          },
        ],
      },
    ],
  },
  {
    id: 'crowsHeirs',
    title: 'Os herdeiros do corvo',
    theme: 'wilds',
    afterYears: 3,
    readings: [
      {
        mark: 'crowTraded',
        text: 'O corvo a quem o feudo dava pão em troca de botões ensinou o ofício aos filhotes. Agora são cinco na janela da torre, cada um com um botão no bico, e nem todos os botões são daqui. Um alfaiate veio a pé, de dois vales adiante, segurando a camisa fechada com a mão.',
        arrival:
          'No {dia}º dia {daEstacao}, um alfaiate chegou a pé a {feudo}, com a camisa sem botões, perguntando por cinco corvos.',
        options: [
          {
            id: 'tailor',
            label: 'Devolver os botões ao alfaiate',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Ele paga pelo achado e não discute o método.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} devolveu os botões ao alfaiate, numa bacia. Ele reconheceu os seus, pagou e levou também os de um concorrente.',
          },
          {
            id: 'five',
            label: 'Dar pão aos cinco',
            cost: { food: 60 },
            effects: [{ type: 'resources', amounts: { gold: 160 } }],
            hint: 'Cinco bicos procuram melhor do que um.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pôr pão para os cinco corvos. Trouxeram botões, duas fivelas de prata e, já no fim, a bolsa do alfaiate, que foi devolvida com um pedido de desculpas.',
          },
        ],
      },
      {
        mark: 'crowMistaken',
        text: 'O eremita a quem o feudo mandou o primeiro corvo que pousou devolveu o bicho. No recado, diz que demorou a dar pela troca, porque a conversa era boa. Não está zangado. Só quer saber se o dele ainda anda por aqui, e se este sempre roubou nas damas.',
        arrival:
          'No {dia}º dia {daEstacao}, o eremita devolveu a {feudo} um corvo que não era o dele, com um recado educado.',
        options: [
          {
            id: 'both',
            label: 'Mandar-lhe os dois',
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 60 } }],
            hint: 'O velho desenha trilhas quando está contente.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ao eremita os dois corvos. Ele respondeu com um saquinho de moedas antigas e a notícia de que agora perdia de ambos.',
          },
          {
            id: 'player',
            label: 'Ficar com o jogador',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'A Taverna tem tabuleiro e falta de adversário.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o corvo que jogava damas. Ganhou do taverneiro, do sargento e de um frade, e só roubou do frade.',
          },
          {
            id: 'invite',
            label: 'Convidar o eremita para a ceia',
            cost: { food: 60 },
            effects: [{ type: 'resources', amounts: { gold: 150 } }],
            hint: 'Ele desce da serra com fome velha e moeda mais velha ainda.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} convidou o eremita para cear com os corvos. Comeu por três, pagou por cinco e só conversou com os bichos.',
          },
        ],
      },
      {
        mark: 'crowTaught',
        text: 'O corvo que o feudo ensinou a dizer sim tomou gosto e passou a responder antes do conselho. Por conta dele já estão autorizados dois casamentos, um moinho na praça e a criação de abelhas no Salão. As abelhas chegaram hoje.',
        arrival:
          'No {dia}º dia {daEstacao}, entregaram no Salão de {feudo} as colmeias que um corvo tinha autorizado.',
        options: [
          {
            id: 'bees',
            label: 'Ficar com as abelhas',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Mel na despensa e audiências mais curtas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com as abelhas no Salão. Os discursos encurtaram muito, e houve mel para o pão.',
          },
          {
            id: 'mill',
            label: 'Vender a licença do moinho',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'O moleiro paga para tê-la por escrito.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao moleiro, por escrito, a licença que o corvo tinha dado de boca. O corvo assistiu e disse sim.',
          },
          {
            id: 'weddings',
            label: 'Dar a festa dos casamentos',
            cost: { food: 80 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O Salão disse sim, e o Salão cumpre.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu a festa dos dois casamentos. Perguntaram aos noivos se aceitavam, e a resposta veio da viga, quatro vezes.',
          },
        ],
      },
    ],
  },
  {
    id: 'downriverNews',
    title: 'Notícias rio abaixo',
    theme: 'road',
    afterYears: 2,
    readings: [
      {
        mark: 'planksSent',
        text: 'Das tábuas que o feudo mandou para a rua Palha Nova, a aldeia fez um coreto. Só depois de pronto alguém perguntou quem tocava. Ninguém tocava. Convidaram o feudo para a inauguração e pedem que leve, se tiver, um músico.',
        arrival:
          'No {dia}º dia {daEstacao}, a aldeia da rua Palha Nova convidou {feudo} para inaugurar um coreto, e pediu que levasse a música.',
        options: [
          {
            id: 'pans',
            label: 'Mandar quem bata panela',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Boa vontade não falta, e panela também não.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ao coreto de Palha Nova doze batedores de panela. Foram aplaudidos por muito tempo, de medo que recomeçassem.',
          },
          {
            id: 'planks',
            label: 'Pedir as tábuas que sobraram',
            effects: [{ type: 'resources', amounts: { wood: 110 } }],
            hint: 'Quem não sabe tocar também não sabia medir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou buscar as tábuas que sobraram do coreto. Vieram mais do que tinham ido, e o carpinteiro refez a conta em voz baixa.',
          },
          {
            id: 'ball',
            label: 'Levar músicos e ceia',
            cost: { food: 70 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O baile é lá, e a panela é nossa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} levou músicos e ceia à inauguração do coreto. As duas aldeias dançaram, e o coreto foi o único que não balançou.',
          },
        ],
      },
      {
        mark: 'sailGiven',
        text: 'Com o pano novo que o feudo lhe deu, o barqueiro desceu o rio mais longe do que nunca. Voltou com sal, uma cesta de limões e uma mulher que desenha mapas e não sabe nadar. Diz que o sal ele comprou, os limões ganhou, e a mulher já estava no barco.',
        arrival:
          'No {dia}º dia {daEstacao}, o barqueiro voltou a {feudo} com sal, limões e uma desenhista de mapas.',
        options: [
          {
            id: 'maps',
            label: 'Dar pouso à desenhista',
            cost: { food: 50 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 120 } }],
            hint: 'Ela paga a estadia e risca o que viu das margens.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu pouso à desenhista de mapas. Ela encheu a mesa do Salão de rios, pagou a estadia e perguntou se havia volta por terra.',
          },
          {
            id: 'salt',
            label: 'Ficar com o sal',
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'O que se salga hoje se come quando fizer falta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o sal do barqueiro, e a despensa atravessou a semana cheirando a mar. O taverneiro guardou um punhado debaixo de chave.',
          },
          {
            id: 'lemons',
            label: 'Repartir os limões',
            effects: [{ type: 'morale', amount: 20, durationDays: 2 }],
            hint: 'Quase ninguém aqui viu um. Vai haver caretas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou repartir os limões do barqueiro na praça. Não se avisou os primeiros, e os primeiros não avisaram os outros.',
          },
        ],
      },
      {
        mark: 'gateOrdered',
        text: 'O portão que o feudo encomendou não range, e daí veio o problema: já não se ouve quem entra. Numa semana passaram por ele um vendedor de panelas, quatro gansos e a sogra do guarda. O mestre dos portões voltou com a solução debaixo do braço. É um rangido, feito sob medida.',
        arrival:
          'No {dia}º dia {daEstacao}, o mestre dos portões voltou a {feudo} para vender um rangido.',
        options: [
          {
            id: 'creak',
            label: 'Comprar o rangido',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Ele garante que é igual ao antigo, só que afinado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou o rangido e mandou montá-lo no portão. Naquela noite o feudo inteiro dormiu bem, menos a sogra do guarda.',
          },
          {
            id: 'geese',
            label: 'Ficar com os gansos',
            effects: [{ type: 'resources', amounts: { food: 120 } }],
            hint: 'Ganso também avisa, e ainda põe ovo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com os gansos no lugar do rangido. Desde então se ouve quem entra, quem sai e quem só pensou nisso.',
          },
          {
            id: 'pedlar',
            label: 'Cobrar a banca do vendedor',
            effects: [{ type: 'resources', amounts: { gold: 100 } }],
            hint: 'Ele vendeu bem, e com a bolsa à mostra.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou do vendedor de panelas o lugar da banca. Ele pagou, juntou as panelas todas e saiu pelo portão sem que se ouvisse nada.',
          },
        ],
      },
    ],
  },
  {
    id: 'caravanFame',
    title: 'A fama da caravana',
    theme: 'market',
    afterYears: 2,
    readings: [
      {
        mark: 'inesBread',
        text: 'Inês comeu um pão quente sentada no caixote que o feudo lhe devolveu, e contou isso por onde passou. A estrada não guarda bem as proporções. Espalhou-se que aqui se dá pão quente a quem trouxer um caixote. Hoje de manhã havia vinte e dois na praça, com os donos ao lado.',
        arrival:
          'No {dia}º dia {daEstacao}, vinte e dois viajantes chegaram a {feudo}, cada um com um caixote, à espera de pão quente.',
        options: [
          {
            id: 'bake',
            label: 'Dar o pão que a estrada prometeu',
            cost: { food: 80 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O forno aguenta. A padeira diz que também.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou assar pão para os donos dos vinte e dois caixotes. Comeram sentados nas tampas, todos virados para o forno.',
          },
          {
            id: 'crates',
            label: 'Trocar os caixotes por conversa',
            effects: [{ type: 'resources', amounts: { wood: 110 } }],
            hint: 'Tábua boa, e eles não querem carregá-la de volta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} explicou o engano aos viajantes, e eles deixaram os caixotes para não voltar carregados. Num havia um gato, que também ficou.',
          },
          {
            id: 'fair',
            label: 'Abrir os caixotes na feira',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'Quem vem de tão longe não traz caixote vazio.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir os caixotes na feira e ficou com a parte da praça. Vendeu-se de tudo, até o que um dono não sabia que trazia.',
          },
        ],
      },
      {
        mark: 'inesHalf',
        text: 'Lia dormiu perto do forno na noite em que o feudo e Inês pagaram a meias o abrigo da família dela. Ficou com a ideia de que no mundo tudo se paga assim. Hoje faz as contas da caravana, e quem vem regatear sai com metade antes de abrir a boca. Ela trouxe ao feudo metade de um lucro.',
        arrival:
          'No {dia}º dia {daEstacao}, uma moça chamada Lia trouxe a {feudo} a metade exata de um lucro.',
        options: [
          {
            id: 'coins',
            label: 'Receber a metade em ouro',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'Contada, embrulhada e com meio barbante.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recebeu de Lia a metade do lucro. Sobrava uma moeda, e ela quis saber onde havia um machado.',
          },
          {
            id: 'cargo',
            label: 'Pedir a metade em carga',
            effects: [{ type: 'resources', amounts: { wood: 70, stone: 40 } }],
            hint: 'Meia carroça, medida a olho por quem não erra.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu em carga a metade de Lia. Ela descarregou só o lado esquerdo, e a carroça foi embora torta.',
          },
          {
            id: 'iron',
            label: 'Comprar ferro a meio preço',
            cost: { gold: 60 },
            effects: [{ type: 'resources', amounts: { iron: 30 } }],
            hint: 'Ela já traz a metade calculada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou a Lia ferro por metade do preço. Ela entregou metade do que havia na carroça e achou a conta muito bonita.',
          },
        ],
      },
      {
        mark: 'inesBanner',
        text: 'O pano que o feudo mandou bordar para Inês tem um queijo no centro, em fio amarelo. De longe, a estrada o toma pelo sol. Há três aldeias que só semeiam depois que ele passa, e têm colhido bem. Mandaram agradecer ao feudo, e Inês não teve coragem de explicar.',
        arrival:
          'No {dia}º dia {daEstacao}, três aldeias mandaram agradecer a {feudo} pelo sol que a caravana de Inês leva no mastro.',
        options: [
          {
            id: 'thanks',
            label: 'Aceitar os agradecimentos',
            effects: [{ type: 'resources', amounts: { food: 140 } }],
            hint: 'Vêm em sacos, e os sacos vêm cheios.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aceitou o grão das três aldeias. Perguntaram-lhe pelo sol, e ele respondeu, com verdade, que estava bonito naquele dia.',
          },
          {
            id: 'truth',
            label: 'Explicar que é um queijo',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Com calma, e com o queijo na mão.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} explicou às três aldeias que o sol era um queijo. Ouviram com atenção e, na dúvida, continuam semeando depois dele.',
          },
        ],
      },
    ],
  },
  // Os Ecos tardios (v0.7): a carta de outono de cada ano com nome, cinco anos depois.
  {
    id: 'grayAtTheCouncil',
    title: 'O cinzento da última fila',
    theme: 'wilds',
    afterYears: 5,
    readings: [
      {
        mark: 'wolfKid',
        text: 'O lobo velho comeu o cabrito que o feudo lhe mandou e não esqueceu o endereço. Anos depois há um lobo novo, de focinho cinzento, sentado na última fila do Conselho. Não incomoda. Só levanta uma orelha quando alguém mente, e a reunião de hoje durou metade.',
        arrival:
          'No {dia}º dia {daEstacao}, um lobo cinzento sentou-se na última fila do Conselho de {feudo}.',
        options: [
          {
            id: 'chair',
            label: 'Dar-lhe cadeira e jantar',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'A aldeia dorme bem com ele à mesa. O tesoureiro, menos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu cadeira e jantar ao lobo cinzento. Ele come no chão e usa a cadeira para o rabo.',
          },
          {
            id: 'ledger',
            label: 'Pedir que ouça o tesoureiro',
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'Bastam duas orelhas e uma pergunta sobre a adega.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} leu as contas em voz alta diante do lobo. À terceira orelha levantada, o tesoureiro lembrou-se de uma bolsa.',
          },
        ],
      },
      {
        mark: 'wolfTalk',
        text: 'Ninguém soube o que o senhor e o lobo velho conversaram naquela manhã, à porta do feudo. Hoje a serra mandou resposta. São seis lobos sentados em fila diante do portão, e o do meio traz uma bota, que põe no chão com cuidado e empurra com o focinho.',
        arrival:
          'No {dia}º dia {daEstacao}, seis lobos trouxeram uma bota ao portão de {feudo} e sentaram-se à espera.',
        options: [
          {
            id: 'follow',
            label: 'Seguir a fila até a serra',
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 10, durationDays: 2 },
            ],
            hint: 'A bota tem dono, ou teve, e a fila já se virou para partir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou seguir os lobos até a serra. Acharam o par da bota e um caminho que não estava em mapa nenhum. O dono, não.',
          },
          {
            id: 'trade',
            label: 'Dar pela bota um bom assado',
            cost: { food: 50 },
            effects: [{ type: 'resources', amounts: { gold: 150 } }],
            hint: 'Dentro dela há qualquer coisa que tilinta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} trocou a bota por um assado. Estava cheia de moedas até o tornozelo, e os lobos acharam que quem perdeu foi ele.',
          },
        ],
      },
    ],
  },
  {
    id: 'boysAccounts',
    title: 'As contas do menino',
    theme: 'market',
    afterYears: 5,
    readings: [
      {
        mark: 'fairScales',
        text: 'Duarte, o menino que a feira esqueceu, tem hoje barba e a balança mais honesta de três vales. Consertou-a aqui, com uma faca de cozinha, no outono em que esperava a mãe. A feira voltou à estrada, passou perto, e uma vendedora de fitas mandou perguntar se ainda há quem espere.',
        arrival:
          'No {dia}º dia {daEstacao}, Duarte pendurou na praça de {feudo} a balança que consertou em menino.',
        options: [
          {
            id: 'square',
            label: 'Emprestar-lhe a praça por um dia',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Ele quer que ela o encontre no mesmo lugar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} emprestou a praça a Duarte. A vendedora de fitas chegou à tarde, pesou-se na balança e disse que estava mais leve do que na véspera.',
          },
          {
            id: 'taxSacks',
            label: 'Pedir que pese os sacos do imposto',
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'A balança do rei também pesa a favor de quem recebe.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Duarte que pesasse os sacos do imposto. Sobraram dois, e o cobrador pediu para ficar com a balança, por via das dúvidas.',
          },
        ],
      },
      {
        mark: 'fairMessage',
        text: 'O recado que o feudo mandou atrás da feira levou anos para ter resposta. Veio hoje, escrito numa fita azul de onze passos, porque a mãe de Duarte, o menino que ficou esperando, não sabia ser breve. No fim da fita há um nó, e no nó, uma chave.',
        arrival:
          'No {dia}º dia {daEstacao}, chegou a {feudo} uma fita azul de onze passos, com uma carta escrita de ponta a ponta.',
        options: [
          {
            id: 'read',
            label: 'Lê-la em voz alta na praça',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Duarte segura uma ponta. A aldeia segura o resto.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ler na praça a fita da mãe de Duarte. Quem segurava o meio soube das coisas antes de quem segurava o fim, e chorou-se por turnos.',
          },
          {
            id: 'key',
            label: 'Mandar Duarte com a chave',
            cost: { food: 50 },
            effects: [{ type: 'resources', amounts: { gold: 100 } }, { type: 'revealDestination' }],
            hint: 'Ela abre um baú, a três dias daqui, e ele já sabe andar sozinho.',
            chronicle:
              'No {dia}º dia {daEstacao}, Duarte saiu de {feudo} com a chave e um farnel. Voltou com um baú de fitas vendidas, um caminho novo e a mãe, que achou a praça mais estreita.',
          },
        ],
      },
    ],
  },
  {
    id: 'ratDynasty',
    title: 'A casa do rato gordo',
    theme: 'harvest',
    afterYears: 5,
    readings: [
      {
        mark: 'ratGift',
        text: 'O conde a quem o feudo mandou o rato gordo deu-lhe almofada, sino e nome de família. Hoje chegou uma carruagem pequena, puxada por dois furões, com um rato de colete e um convite para o batizado. O padrinho, diz o papel, é o senhor.',
        arrival:
          'No {dia}º dia {daEstacao}, uma carruagem puxada por furões trouxe a {feudo} um convite de batizado.',
        options: [
          {
            id: 'cheese',
            label: 'Mandar um queijo de padrinho',
            cost: { food: 40 },
            effects: [{ type: 'resources', amounts: { gold: 150 } }],
            hint: 'O conde retribui presente com presente, e é exagerado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou um queijo ao batizado. O conde respondeu com uma bolsa de ouro e pediu que, da próxima vez, o queijo viesse antes da cerimônia.',
          },
          {
            id: 'host',
            label: 'Fazer o batizado aqui',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Os gatos ficam em casa, por educação.',
            chronicle:
              'No {dia}º dia {daEstacao}, batizaram-se em {feudo} onze ratinhos, com o senhor por padrinho. Os gatos assistiram da janela e portaram-se como parentes pobres.',
          },
        ],
      },
      {
        mark: 'ratWarden',
        text: 'O rato gordo que o feudo nomeou guarda do depósito morreu velho, de colete, com o serviço em dia. O filho apresentou-se esta manhã para o cargo. Trouxe referências, que são três espigas sem mofo, e uma reclamação sobre a goteira do canto.',
        arrival:
          'No {dia}º dia {daEstacao}, o filho do rato gordo apresentou-se em {feudo} para o lugar do pai.',
        options: [
          {
            id: 'appoint',
            label: 'Dar-lhe posse com cerimônia',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Ele jurou sobre uma broa, e depois comeu a broa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu posse ao filho do rato gordo. O gato mais velho segurou a vela, e viu-se que estava comovido.',
          },
          {
            id: 'drip',
            label: 'Consertar a goteira do canto',
            cost: { wood: 30 },
            effects: [{ type: 'resources', amounts: { food: 140 } }],
            hint: 'Ele tem razão. O pai já dizia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou consertar a goteira que o rato apontou. Atrás dos sacos molhados havia outros, secos, que ninguém contava desde o tempo do pai dele.',
          },
        ],
      },
    ],
  },
  {
    id: 'grandchildOfTheFish',
    title: 'O peixe que voltou',
    theme: 'harvest',
    afterYears: 5,
    readings: [
      {
        mark: 'pondClosed',
        text: 'No viveiro que o feudo cercou no meio do rio nasceu um peixe que já não cabe nele. Encosta à cerca todas as tardes e olha para fora. As crianças o chamam de Bispo, e o velho Gaspar vem todo domingo dizer que o avô desse peixe era dele.',
        arrival:
          'No {dia}º dia {daEstacao}, o maior peixe do viveiro de {feudo} encostou à cerca e não quis sair de lá.',
        options: [
          {
            id: 'open',
            label: 'Abrir a cerca ao Bispo',
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'As crianças pediram. Gaspar também, mas de rede na mão.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir a cerca, e o Bispo saiu devagar, como quem sai da missa. Na tarde seguinte estava de volta, com mais dois.',
          },
          {
            id: 'widen',
            label: 'Alargar o viveiro',
            cost: { wood: 50 },
            effects: [{ type: 'resources', amounts: { food: 160 } }],
            hint: 'Onde cabe o Bispo cabe uma diocese.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou alargar o viveiro. O Bispo deu a volta inteira, encostou à cerca nova e olhou para fora outra vez.',
          },
        ],
      },
      {
        mark: 'millerInvited',
        text: 'O velho Gaspar nunca esqueceu o peixe que lhe virou as costas diante de todos. Voltou hoje com um balde. Diz que o apanhou rio acima, que pediram desculpa um ao outro e que o peixe quer ver o lugar onde aconteceu.',
        arrival:
          'No {dia}º dia {daEstacao}, o moleiro Gaspar trouxe a {feudo} um peixe num balde, para uma visita.',
        options: [
          {
            id: 'ceremony',
            label: 'Recebê-los com as honras do caso',
            cost: { food: 30 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Todos se lembram. Os que não se lembram já ouviram contar melhor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} recebeu o moleiro Gaspar e o peixe. Houve discurso, houve lágrimas, e o peixe foi solto de frente para o público.',
          },
          {
            id: 'flour',
            label: 'Pedir a farinha da reconciliação',
            effects: [{ type: 'resources', amounts: { food: 120 } }],
            hint: 'Quem faz as pazes não regateia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Gaspar farinha pelas pazes. Ele deu seis sacos e ficou de conversa com o balde até anoitecer.',
          },
        ],
      },
    ],
  },
  {
    id: 'worldEndsAgain',
    title: 'O fim do mundo, outra vez',
    theme: 'hearth',
    afterYears: 5,
    readings: [
      {
        mark: 'endFeasted',
        text: 'Desde o ano em que o feudo festejou o mundo que sobrou, a festa repete-se, cada vez com menos gente que se lembre do motivo. Este ano os mais novos perguntaram o que se comemora. Os velhos reuniram-se, discutiram a tarde inteira e mandaram perguntar ao senhor.',
        arrival:
          'No {dia}º dia {daEstacao}, a aldeia de {feudo} perguntou ao senhor o que se festeja no dia do mundo que sobrou.',
        options: [
          {
            id: 'tell',
            label: 'Contar a história com ceia',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Ela melhora muito com a barriga cheia.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} contou como o mundo não acabou. Os mais novos acharam o fim fraco e pediram que, da próxima vez, ele acabasse um pouco.',
          },
          {
            id: 'stalls',
            label: 'Alugar a praça às barracas',
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'Festa sem motivo é a que mais vende.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} alugou a praça no dia do mundo que sobrou. Vendeu-se até um pedaço da estrela, que era de queijo.',
          },
        ],
      },
      {
        mark: 'endFields',
        text: 'A colheita que a aldeia fez de roupa de festa, no dia seguinte ao fim do mundo, foi a mais bem-vestida de que há notícia. Pegou. Hoje ninguém daqui colhe sem sapato engraxado, e uma aldeia vizinha veio aprender como se faz.',
        arrival:
          'No {dia}º dia {daEstacao}, uma aldeia inteira veio a {feudo} aprender a colher de roupa de festa.',
        options: [
          {
            id: 'lesson',
            label: 'Pôr a visita a colher conosco',
            effects: [{ type: 'resources', amounts: { food: 140 } }],
            hint: 'Aprende-se fazendo. No nosso campo, de preferência.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs a aldeia vizinha a colher no nosso campo. Foram embora cansados, elegantes e muito agradecidos.',
          },
          {
            id: 'ball',
            label: 'Emendar a colheita num baile',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Já estão todos vestidos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou emendar a colheita num baile. Dançou-se entre os feixes, e achou-se trigo nos sapatos até o inverno.',
          },
        ],
      },
    ],
  },
  {
    id: 'crutchesOnTheDoor',
    title: 'As muletas na porta',
    theme: 'hearth',
    afterYears: 5,
    readings: [
      {
        mark: 'porterHired',
        text: 'O homem das muletas carregou peregrinos na fila do estábulo até o último ir embora. Chama-se Jacinto, soube-se depois, e nunca mais largou o ofício. Voltou hoje, com ombros de touro e uma velha às costas, que garante ter sido curada de tanto rir pelo caminho.',
        arrival:
          'No {dia}º dia {daEstacao}, Jacinto, o das muletas, chegou a {feudo} com uma velha às costas.',
        options: [
          {
            id: 'stay',
            label: 'Oferecer aos dois a mesa do Salão',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'A velha conta melhor do que ele, e conta tudo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} sentou Jacinto e a velha à mesa do Salão. Ela contou como ele fingia ser coxo, e riu tanto que teve de ser carregada para a cama.',
          },
          {
            id: 'carry',
            label: 'Pedir a Jacinto uma mão na pedreira',
            effects: [{ type: 'resources', amounts: { stone: 110 } }],
            hint: 'Para quem carregou a fila inteira, pedra não reclama.',
            chronicle:
              'No {dia}º dia {daEstacao}, Jacinto passou o dia na pedreira de {feudo}. Falou com cada pedra, por hábito, e perguntou-lhes de onde vinham.',
          },
        ],
      },
      {
        mark: 'groomSecret',
        text: 'O cavalariço Nicolau guardou anos a fio o segredo do homem das muletas, e isso o deixou curvado. Hoje pediu para falar. Tem uma lista: é o segredo dele e mais dezesseis, que os peregrinos lhe foram contando ao ver que ele era de confiança.',
        arrival:
          'No {dia}º dia {daEstacao}, o cavalariço Nicolau pediu ao senhor de {feudo} licença para esvaziar os segredos.',
        options: [
          {
            id: 'hear',
            label: 'Escutar tudo no estábulo, com vinho',
            cost: { food: 30 },
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 15, durationDays: 3 },
            ],
            hint: 'Um dos segredos é um lugar. Os outros são ótimos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ouviu os segredos de Nicolau até de madrugada. O cavalariço saiu dali um palmo mais alto, e o cavalo, muito impressionado.',
          },
          {
            id: 'box',
            label: 'Dar-lhe a caixa das velas para guardar',
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'Ele sempre soube onde ela estava. É o segredo número três.',
            chronicle:
              'No {dia}º dia {daEstacao}, Nicolau entregou ao senhor de {feudo} a caixa das velas do ano dos peregrinos. Disse que a guardava dos ladrões e que nunca ninguém lhe perguntou.',
          },
        ],
      },
    ],
  },
  {
    id: 'kingWalksHome',
    title: 'O rei veio a pé',
    theme: 'court',
    afterYears: 5,
    readings: [
      {
        mark: 'horseBarefoot',
        text: 'O cavalo do rei, que saiu daqui descalço, nunca mais aceitou ferradura. A corte achou bonito e imitou. Hoje parou diante do portão um duque sem sapatos, com os pés em estado de fazer pena, que veio agradecer a moda e perguntar se alguém tem um banco.',
        arrival:
          'No {dia}º dia {daEstacao}, um duque descalço bateu ao portão de {feudo} e pediu um banco.',
        options: [
          {
            id: 'boots',
            label: 'Vender-lhe um par de botas',
            effects: [{ type: 'resources', amounts: { gold: 140 } }],
            hint: 'Ele paga o que for, desde que seja segredo.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao duque um par de botas de lavrador. Ele chorou ao calçá-las e saiu do feudo pela porta de trás.',
          },
          {
            id: 'basin',
            label: 'Dar-lhe bacia, banco e jantar',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Não é todo dia que um duque fica do nosso tamanho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu bacia e jantar ao duque descalço. Ele ajudou a lavar a louça, quebrou três tigelas e foi muito aplaudido.',
          },
        ],
      },
      {
        mark: 'horseShod',
        text: 'O cavalo do rei gastou as ferraduras do burro até o fio e não quis outras. Mandaram-no de volta, com os mesmos dois criados, agora mais velhos. O burro do moleiro ouviu os cascos na estrada, ergueu a cabeça e foi para o portão sozinho.',
        arrival:
          'No {dia}º dia {daEstacao}, o cavalo do rei voltou a {feudo} atrás do burro do moleiro.',
        options: [
          {
            id: 'forge',
            label: 'Ferrar os dois na mesma tarde',
            cost: { wood: 30 },
            effects: [{ type: 'resources', amounts: { gold: 150 } }],
            hint: 'Os criados trouxeram a bolsa do rei e nenhuma vontade de regatear.',
            chronicle:
              'No {dia}º dia {daEstacao}, o ferreiro de {feudo} ferrou na mesma tarde o cavalo do rei e o burro do moleiro. Os dois compararam os pés e partiram juntos até a ponte.',
          },
          {
            id: 'pasture',
            label: 'Deixá-los pastar juntos',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'O rei pode esperar. Ele tem outros onze.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou o cavalo do rei no pasto com o burro. Os criados arregaçaram as mangas e, ao fim da semana, já sabiam ordenhar.',
          },
        ],
      },
    ],
  },
  {
    id: 'nineOfTheSameAge',
    title: 'Os nove da mesma idade',
    theme: 'hearth',
    afterYears: 5,
    readings: [
      {
        mark: 'cradlePlanks',
        text: 'Os nove berços que o feudo mandou fazer ficaram pequenos no mesmo mês. São nove crianças da mesma idade, quatro atendem por João, e desde ontem ninguém acha o sino da capela, a escada do pedreiro nem o bode. Do palheiro vem um repique abafado.',
        arrival:
          'No {dia}º dia {daEstacao}, sumiram de {feudo} um sino, uma escada e um bode, e ninguém achou as nove crianças para perguntar.',
        options: [
          {
            id: 'join',
            label: 'Subir ao palheiro com merenda',
            cost: { food: 30 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Estão armando um navio. Falta quem o comande.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} subiu ao palheiro e achou um navio com sino, mastro e bode. Foi nomeado grumete, por falta de experiência.',
          },
          {
            id: 'cradles',
            label: 'Trocar os berços velhos pelo sino',
            effects: [{ type: 'resources', amounts: { wood: 110 } }],
            hint: 'Eles já não cabem, e nove berços dão boa tábua.',
            chronicle:
              'No {dia}º dia {daEstacao}, as nove crianças de {feudo} devolveram o sino e entregaram os berços para tábua. O bode preferiu ficar com elas.',
          },
        ],
      },
      {
        mark: 'cradleManger',
        text: 'Os nove que dormiram numa manjedoura só nunca aprenderam direito quem é filho de quem. Jantam cada dia numa casa e chamam de mãe quem estiver com a panela. Hoje vieram os nove ao Salão, em fila por altura, pedir uma coisa: um cão, a dividir por todos.',
        arrival:
          'No {dia}º dia {daEstacao}, nove crianças pediram ao senhor de {feudo} um cão, a dividir por todas.',
        options: [
          {
            id: 'dog',
            label: 'Dar o cão e o que ele come',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O do ferreiro teve seis. Um deles já segue a fila.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu um cão às nove crianças. Chama-se João, para não complicar, e janta em nove casas.',
          },
          {
            id: 'errands',
            label: 'Trocar o cão por um dia de recados',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'Nove crianças chegam a todas as portas antes do boato.',
            chronicle:
              'No {dia}º dia {daEstacao}, as nove crianças de {feudo} levaram num dia os recados de um mês. O cão foi com elas, entregou dois e comeu um.',
          },
        ],
      },
    ],
  },
  ...academyEchoes,
  ...firstNightEchoes,
];

export const storyRules = {
  /** Quantas histórias esperam resposta ao mesmo tempo; as outras aguardam a vez, sem se perder. */
  maxOpen: 2,
  /**
   * Dias de jogo entre a chegada de uma história e a da seguinte: uma por estação, 14 h reais no 3× e
   * 42 h no 1×. Com 14 dias, quase todas se gastavam nos dez primeiros dias reais do 3×.
   */
  intervalDays: 21,
  /** O dia do ano a partir do qual chegam: a virada já tem os Votos e a Promessa. */
  firstDayOfYear: 3,
} as const;

export const storyTexts = {
  remembered: 'O Conselho vai lembrar desta escolha.',
  origin: 'Uma lembrança do Ano {ano}.',
  errors: {
    STORY_NOT_OPEN: 'Essa história não está mais à espera de resposta.',
  },
} as const;
