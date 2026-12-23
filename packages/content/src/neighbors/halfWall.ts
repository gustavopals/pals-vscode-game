import type { House } from './types';

export const houseOfTheHalfWall: House = {
  id: 'halfWall',
  name: 'Casa do Meio-Muro',
  crest: { partition: 'bordure', field: 'gules', figure: 'tower', metal: 'gold' },
  elder: {
    name: 'Sargento Hermógenes',
    called: 'O Sargento Hermógenes',
    about: 'Soldado velho. Ergueu meia muralha, e foi a metade que dá para nós.',
    aged: 'Já não sobe à muralha sem ajuda. Diz que a ajuda é a guarnição.',
  },
  heir: {
    name: 'Rosaura',
    about: 'Filha do Sargento Hermógenes. Herdou meia muralha e um varal inteiro.',
  },
  intro: {
    id: 'halfWallAttack',
    title: 'Meia muralha',
    theme: 'war',
    text: 'O Sargento Hermógenes, soldado velho, passou a vida erguendo uma muralha em volta da casa e só fez a metade que dá para nós. Do outro lado há um varal. Diz que o inimigo há de vir daqui, porque daqui já veio um cobrador. Pede que o feudo o ataque, só para ver se ela aguenta.',
    arrival:
      'No {dia}º dia {daEstacao}, o Sargento Hermógenes, da Casa do Meio-Muro, pediu a {feudo} o favor de atacá-lo.',
    options: [
      {
        id: 'turnips',
        label: 'Atacar com nabos',
        cost: { food: 40 },
        effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
        regard: { halfWall: 1 },
        hint: 'O que não derruba muralha engrossa a sopa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou atacar o Meio-Muro com nabos. A muralha aguentou, o Sargento Hermógenes chorou, e à noite houve sopa dos dois lados.',
      },
      {
        id: 'stone',
        label: 'Vender-lhe pedra para a outra metade',
        cost: { stone: 40 },
        effects: [{ type: 'resources', amounts: { gold: 110 } }],
        hint: 'Ele paga adiantado. A outra metade é que nunca se adianta.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu ao Sargento Hermógenes pedra para a outra metade da muralha. Ele agradeceu e subiu mais um palmo na nossa.',
      },
      {
        id: 'around',
        label: 'Dar a volta e bater à porta',
        effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
        regard: { halfWall: -1 },
        hint: 'São quarenta passos, e o varal não resiste muito.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou dar a volta ao Meio-Muro e bater à porta. O Sargento Hermógenes abriu, de elmo, e disse que assim não valia.',
      },
    ],
  },
  need: {
    warm: {
      id: 'halfWallLaundry',
      title: 'As camisas de Rosaura',
      theme: 'works',
      text: 'Caiu um pedaço da muralha do Sargento Hermógenes, e caiu para dentro, em cima do varal. Ele diz que foi o inimigo. Rosaura, a filha, diz que foi a chuva, e que as camisas eram dela. Ele pede pedreiros com urgência; ela pede que os pedreiros venham sem pressa nenhuma.',
      arrival:
        'No {dia}º dia {daEstacao}, chegaram a {feudo} duas cartas do Meio-Muro, uma do pai e outra da filha, pedindo coisas contrárias.',
      options: [
        {
          id: 'masons',
          label: 'Mandar os pedreiros mais vagarosos',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { halfWall: 1 },
          hint: 'Temos dos bons. Almoçam duas vezes.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ao Meio-Muro os pedreiros mais vagarosos. Em nove dias assentaram quatro pedras, e as camisas secaram todas.',
        },
        {
          id: 'rubble',
          label: 'Ficar com o entulho',
          effects: [{ type: 'resources', amounts: { stone: 90 } }],
          hint: 'É pedra boa, e já vem quebrada.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o entulho do Meio-Muro. O Sargento Hermógenes contou as pedras na saída e deu a cada uma baixa com honra.',
        },
        {
          id: 'rain',
          label: 'Dar razão à chuva',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { halfWall: -1 },
          hint: 'A filha vai gostar. Quem assina pela casa é o pai.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão à chuva. O Sargento Hermógenes fechou o Meio-Muro às visitas, e as visitas continuaram entrando pelo varal.',
        },
      ],
    },
    cold: {
      id: 'halfWallWar',
      title: 'Guerra depois da sesta',
      theme: 'war',
      text: 'O Sargento Hermógenes declarou guerra ao feudo. Mandou a declaração, um mapa com as nossas posições e um pedido para só começarmos depois da sesta. Na lista do exército dele há um nome só, e está escrito a carvão. A guerra vai até as seis, porque às seis ele janta.',
      arrival:
        'No {dia}º dia {daEstacao}, o Sargento Hermógenes, do Meio-Muro, declarou guerra a {feudo} e pediu resposta com calma.',
      options: [
        {
          id: 'surrender',
          label: 'Assinar a rendição com pão e vinho',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { halfWall: 1 },
          hint: 'Ele nunca ganhou nenhuma, e já está na idade.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} rendeu-se ao Sargento Hermógenes, com pão e vinho. Ele ditou termos duros, adormeceu no terceiro e acordou nosso amigo.',
        },
        {
          id: 'postpone',
          label: 'Adiar a guerra para o ano que vem',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Dá tempo a todos, e a ele de achar mais um soldado.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} e o Sargento Hermógenes adiaram a guerra para o ano seguinte. Assinaram os dois, e puseram a culpa no tempo.',
        },
        {
          id: 'map',
          label: 'Cobrar resgate pelo mapa',
          effects: [{ type: 'resources', amounts: { gold: 80 } }],
          regard: { halfWall: -1 },
          hint: 'É o único que ele tem, e sem mapa não há guerra.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou ao Sargento Hermógenes resgate pelo mapa. Ele pagou, conferiu as nossas posições e corrigiu o lugar da cozinha.',
        },
      ],
    },
  },
  succession: {
    warm: {
      id: 'halfWallStone',
      title: 'A pedra com o nome dele',
      theme: 'works',
      text: 'O Sargento Hermógenes morreu no posto, que era uma cadeira em cima da muralha. Rosaura, a filha, quer vender as pedras, todas menos uma: a que tem o nome dele. Ele nunca disse qual era. Ela já virou duzentas.',
      arrival:
        'No {dia}º dia {daEstacao}, Rosaura, do Meio-Muro, trouxe a {feudo} a notícia do pai e uma pergunta sobre pedras.',
      options: [
        {
          id: 'search',
          label: 'Mandar a aldeia procurar',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { halfWall: 1 },
          hint: 'Virar pedra dá fome, e nessa todo mundo quer ajudar.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou a aldeia procurar a pedra do Sargento Hermógenes. Estava debaixo da cadeira. Tinha o nome dele e, embaixo, o de Rosaura.',
        },
        {
          id: 'buy',
          label: 'Comprar as pedras já viradas',
          cost: { gold: 50 },
          effects: [{ type: 'resources', amounts: { stone: 140 } }],
          hint: 'Passaram a vida viradas para cá. Já conhecem o caminho.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou a Rosaura as pedras já viradas. Os pedreiros as olharam outra vez, uma por uma, por via das dúvidas.',
        },
        {
          id: 'keep',
          label: 'Pedir que a deixe de pé',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Assim não é preciso saber qual é.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Rosaura que deixasse a muralha de pé. Ela deixou, e mudou o varal para o nosso lado, que pega mais sol.',
        },
      ],
    },
    cold: {
      id: 'halfWallTreaty',
      title: 'Falta dizer quem ganhou',
      theme: 'court',
      text: 'O Sargento Hermógenes morreu em guerra com metade do vale, e Rosaura, a filha, herdou as guerras todas. Está fazendo as pazes por ordem de distância, e o feudo é o mais perto. Trouxe o tratado pronto. Só falta dizer quem ganhou.',
      arrival:
        'No {dia}º dia {daEstacao}, Rosaura, do Meio-Muro, trouxe a {feudo} a notícia do pai e um tratado de paz.',
      options: [
        {
          id: 'his',
          label: 'Escrever que ganhou ele',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { halfWall: 1 },
          hint: 'Custa uma linha.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} assinou que a guerra foi ganha pelo Sargento Hermógenes. Rosaura foi ler o tratado para ele, em voz alta, e demorou a voltar.',
        },
        {
          id: 'draw',
          label: 'Brindar ao empate',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { halfWall: 1 },
          hint: 'Foi uma guerra sem mortos e com muita sesta.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} e Rosaura brindaram ao empate. Contaram-se as batalhas uma por uma, e em nenhuma se achou quem tivesse aparecido.',
        },
        {
          id: 'ours',
          label: 'Escrever que ganhamos nós',
          effects: [{ type: 'resources', amounts: { stone: 110 } }],
          regard: { halfWall: -1 },
          hint: 'Ela paga a derrota em pedra, que é o que tem.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} assinou que tinha ganhado a guerra do Meio-Muro. Rosaura pagou em pedra, e pediu recibo de cada uma.',
        },
      ],
    },
  },
};
