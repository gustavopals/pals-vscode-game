import type { NamedYear } from './types';

export const yearOfTheWolf: NamedYear = {
  id: 'wolf',
  title: 'Ano do Lobo',
  text: 'Os lobos deixaram de ser notícia e passaram a ser vizinhos.',
  chronicle:
    'O escrivão de {feudo} deixou em branco o nome do Ano {ano}, à espera de um motivo. Ao primeiro uivo, escreveu: Ano do Lobo.',
  sign: {
    text: 'Uma loba dormiu no adro, encostada à lenha, e foi embora de manhã, sem pressa. O cão do ferreiro fingiu que não viu.',
    chronicle:
      'No {dia}º dia {daEstacao}, uma loba dormiu no adro de {feudo} e foi embora de manhã, sem pressa. O cão do ferreiro fingiu que não viu.',
  },
  cards: [
    {
      theme: 'wilds',
      card: {
        id: 'wolfInTheYard',
        title: 'A loba do adro',
        text: 'A loba do outono voltou com três crias e escolheu para elas a pilha de lenha do Salão. Não rosna para ninguém. O lenhador, que derruba carvalho sozinho, pergunta se o senhor não quer ir lá pedir licença.',
        weight: 0,
        autoResolve: { peasant: 'wait', lord: 'wait', ironKing: 'wait' },
        options: [
          {
            id: 'bone',
            label: 'Deixar-lhe um osso à porta',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Quem come à nossa porta costuma vigiar a porta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou deixar um osso à loba do adro. Nessa noite não faltou galinha nenhuma, nem raposa ficou para contar.',
          },
          {
            id: 'wait',
            label: 'Esperar que ela se mude',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'As crianças já deram nome às crias. E às pulgas.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} resolveu esperar que a loba se mudasse. A aldeia passou três noites contando as crias pela janela.',
          },
          {
            id: 'otherPile',
            label: 'Mandar usar a lenha de trás',
            effects: [{ type: 'resources', amounts: { wood: 60 } }],
            hint: 'Atrás da pilha nova há uma velha, que ninguém via por preguiça.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou usar a lenha de trás. Era boa e era muita, e o lenhador ficou calado o resto do dia.',
          },
        ],
      },
    },
    {
      theme: 'wilds',
      card: {
        id: 'shepherdOfForty',
        title: 'O pastor que conta quarenta',
        text: 'Bento, o pastor, tem quarenta ovelhas e conta todas em voz alta antes de dormir. Há uma semana a conta dá quarenta e uma. A que sobra é sempre a última, a cinzenta, que não bale e de quem as outras guardam distância.',
        weight: 0,
        autoResolve: { peasant: 'stop', lord: 'stop', ironKing: 'stop' },
        options: [
          {
            id: 'supper',
            label: 'Servir ceia à que sobra',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Ela come à parte, e não é capim.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou servir ceia à ovelha que sobrava. Desde então nenhum lobo de fora chega perto do rebanho de Bento.',
          },
          {
            id: 'stop',
            label: 'Aconselhar Bento a parar em quarenta',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'É um bom número para pegar no sono.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} aconselhou Bento a parar a conta em quarenta. Ele dorme melhor. A quadragésima primeira também.',
          },
          {
            id: 'shear',
            label: 'Mandar tosquiar todas',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'A lã cinzenta é curta, mas a feira paga por novidade.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou tosquiar as quarenta e uma. A última esperou a vez com boa educação, e o tosquiador só tremeu depois.',
          },
        ],
      },
    },
    {
      theme: 'wilds',
      card: {
        id: 'whoHowledFirst',
        title: 'Quem uivou primeiro',
        text: 'Numa noite de lua a aldeia uivou. Começou com um, ninguém diz quem, a rua inteira respondeu, e a serra ouviu e uivou de volta com muito mais gente. Esta manhã há um lobo velho sentado diante do portão, como quem foi chamado.',
        weight: 0,
        autoResolve: { peasant: 'talk', lord: 'talk', ironKing: 'talk' },
        options: [
          {
            id: 'kid',
            label: 'Mandar-lhe um cabrito de desculpas',
            cost: { food: 50 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 60 } }],
            hint: 'Ele não vai comer aqui, e quem for atrás aprende o caminho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ao lobo velho um cabrito de desculpas. Os caçadores foram atrás dele por uma trilha que não conheciam e voltaram com uma bolsa que alguém perdera nela.',
          },
          {
            id: 'talk',
            label: 'Sair para falar com ele',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Quem chama tem de ter o que dizer.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} saiu para falar com o lobo velho. Ficaram sentados até o meio-dia, e nenhum dos dois contou o que se disse.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'neighborsWatch',
      replaces: 'fires',
      option: {
        id: 'hireTheWolf',
        label: 'Contratar a loba do adro',
        cost: { food: 25 },
        effects: [
          { type: 'morale', amount: 10, durationDays: 3 },
          { type: 'setFlag', flag: 'routine.neighborsWatch' },
          { type: 'clearFlag', flag: 'routine.masonsMeal' },
          { type: 'clearFlag', flag: 'routine.sawmillRest' },
          { type: 'clearFlag', flag: 'routine.moreMouths' },
        ],
        hint: 'Cobra em galinha, mas só uma, e escolhe a mais velha.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} entregou a vigília à loba do adro. O ladrão devolveu as galinhas durante a noite e deixou o poleiro varrido.',
      },
    },
    {
      cardId: 'collapsedWell',
      replaces: 'repair',
      option: {
        id: 'digWhereTheWolfDug',
        label: 'Cavar onde o lobo cavou',
        effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
        hint: 'Bicho com sede não cava por esporte.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou cavar onde o lobo tinha cavado. A água veio na altura do cotovelo, e o mestre de obras pediu para falar com o lobo.',
      },
    },
    {
      cardId: 'wanderingHealer',
      replaces: 'herbs',
      option: {
        id: 'wolfLick',
        label: 'Deixar a loba lamber a ferida',
        cost: { food: 20 },
        effects: [{ type: 'healHero', mode: 'half' }],
        hint: 'O curandeiro diz que é remédio antigo. E que era ideia dele.',
        chronicle:
          'No {dia}º dia {daEstacao}, {heroi} deixou que a loba lhe lambesse a ferida em {feudo}. O curandeiro tomou nota, pediu segredo e foi vender o segredo no feudo seguinte.',
      },
    },
    {
      cardId: 'squareDuel',
      replaces: 'train',
      option: {
        id: 'countWolves',
        label: 'Mandar os dois contar lobos',
        effects: [{ type: 'morale', amount: 5, durationDays: 3 }],
        hint: 'Numa noite inteira no mato sobra pouco assunto para brigar.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou {heroi} e {heroi2} contar lobos na serra até de manhã. Cada um trouxe um número, e a briga passou a ser essa.',
      },
    },
  ],
};
