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
  readonly afterYears: 1 | 2 | 3;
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
 */
export const MARK_SOURCES = {
  'bond:warm': ['heroi', 'heroi2'],
  'bond:sour': ['heroi', 'heroi2'],
  siege: ['rival'],
  outpost: ['posto'],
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
];

export const storyRules = {
  /** Quantas histórias esperam resposta ao mesmo tempo; as outras aguardam a vez, sem se perder. */
  maxOpen: 2,
  /**
   * Dias de jogo entre a chegada de uma história e a da seguinte: 9 h reais no 3× e 28 h no 1×. Com
   * 3 dias, as do ano se gastavam na primeira quinzena (medido com os robôs em 2026-12-21).
   */
  intervalDays: 14,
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
