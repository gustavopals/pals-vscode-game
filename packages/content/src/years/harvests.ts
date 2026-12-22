import type { NamedYear } from './types';

export const yearOfTwoHarvests: NamedYear = {
  id: 'harvests',
  title: 'Ano das Duas Colheitas',
  text: 'A terra deu duas vezes, e ninguém tinha saco para a segunda.',
  chronicle:
    'O Ano {ano} encontrou o trigo de {feudo} pela canela, sem que ninguém o tivesse semeado. O escrivão esperou que fosse engano, contou as espigas e escreveu: Ano das Duas Colheitas.',
  sign: {
    text: 'O trigo do ano passado brotou dentro do celeiro, entre as tábuas do chão. O caseiro varreu, e no dia seguinte havia mais.',
    chronicle:
      'No {dia}º dia {daEstacao}, o trigo do ano passado brotou no chão do depósito de {feudo}. O caseiro varreu, e no dia seguinte havia mais.',
  },
  cards: [
    {
      theme: 'harvest',
      card: {
        id: 'tooMuchBread',
        title: 'Pão a mais',
        text: 'Genoveva, a padeira, acordou a aldeia para pedir que comessem. Depois pediu que levassem, e hoje calçou com uma broa a mesa do Salão, que mancava. A mesa ficou ótima, e ela quer saber o que se faz com as outras trezentas.',
        weight: 0,
        autoResolve: { peasant: 'swap', lord: 'swap', ironKing: 'swap' },
        options: [
          {
            id: 'oven',
            label: 'Abrir o forno a quem passar',
            cost: { wood: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'O forno come lenha. O resto come pão.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir o forno a quem passasse. Passaram todos, e alguns deram a volta para passar de novo.',
          },
          {
            id: 'swap',
            label: 'Fazer a aldeia trocar receitas',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Sopa de pão, bolo de pão e um licor que ninguém devia ter provado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou a aldeia trocar receitas de pão velho. A do licor foi guardada a chave, e a chave, com Genoveva.',
          },
          {
            id: 'wedges',
            label: 'Vender as duras aos pedreiros',
            effects: [{ type: 'resources', amounts: { gold: 70 } }],
            hint: 'Servem de cunha, e não racham no inverno.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu as broas duras como cunhas de obra. Há uma torre, a três vales daqui, que está de pé por causa delas.',
          },
        ],
      },
    },
    {
      theme: 'harvest',
      card: {
        id: 'wheatInTheConfessional',
        title: 'Trigo no confessionário',
        text: 'O depósito encheu, o Salão encheu, e o padre emprestou o confessionário. Agora ele ouve os pecados do lado de fora, em pé, e a aldeia inteira ouve com ele. Nunca se pecou tão pouco por aqui.',
        weight: 0,
        autoResolve: { peasant: 'keep', lord: 'keep', ironKing: 'keep' },
        options: [
          {
            id: 'curtain',
            label: 'Erguer um biombo para o padre',
            cost: { wood: 35 },
            effects: [
              { type: 'morale', amount: 10, durationDays: 3 },
              { type: 'resources', amounts: { gold: 60 } },
            ],
            hint: 'Tábua fina custa pouco, e a aldeia dá esmola gorda para ser ouvida baixinho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou erguer um biombo para o padre. A fila dobrou a esquina, e a caixa das esmolas pediu uma irmã.',
          },
          {
            id: 'keep',
            label: 'Deixar tudo como está',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'A aldeia anda mais bem-comportada e muito mais informada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou o trigo no confessionário. Descobriu-se quem comeu o ganso da Páscoa, e foi perdoado por unanimidade.',
          },
          {
            id: 'sell',
            label: 'Levar o trigo à cidade',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Volta o segredo, e com ele o pecado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou levar à cidade o trigo do confessionário. Na semana seguinte o padre voltou a sentar-se, e a voltar tarde para o jantar.',
          },
        ],
      },
    },
    {
      theme: 'harvest',
      card: {
        id: 'fatRat',
        title: 'O rato gordo',
        text: 'O maior rato do depósito já não cabe no buraco por onde entrou. Os gatos foram lá, olharam e desistiram, e ele passeia entre os sacos com ar de quem faz a conta. O caseiro reparou numa coisa: onde ele dorme, o grão não mofa.',
        weight: 0,
        autoResolve: { peasant: 'warden', lord: 'warden', ironKing: 'warden' },
        options: [
          {
            id: 'gift',
            label: 'Mandá-lo de presente a um conde',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Vai em cesto forrado, com farnel e carta de recomendação.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o rato gordo de presente a um conde, em cesto forrado. A resposta veio depressa e agradecia o leitão.',
          },
          {
            id: 'warden',
            label: 'Nomeá-lo guarda do depósito',
            effects: [{ type: 'resources', amounts: { food: 80 } }],
            hint: 'Come por um e guarda por dez.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} nomeou o rato gordo guarda do depósito. O gato mais velho apresentou-se na mesma tarde, para receber ordens.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'fullGranary',
      replaces: 'firewood',
      option: {
        id: 'wheatBeer',
        label: 'Fazer cerveja e vendê-la',
        requires: { resources: { food: 300 } },
        cost: { food: 70 },
        effects: [{ type: 'resources', amounts: { gold: 80 } }],
        hint: 'A cevada reclama que o trigo lhe roubou o ofício.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fazer cerveja do trigo que não cabia. Vendeu-se toda, menos um barril, que o tesoureiro ainda procura.',
      },
    },
    {
      cardId: 'harvestFeast',
      replaces: 'modest',
      option: {
        id: 'twoFeasts',
        label: 'Fazer uma festa por colheita',
        cost: { food: 120 },
        effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
        hint: 'A segunda começa antes de a primeira acabar.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu uma festa por colheita. Quem foi para casa entre uma e outra perdeu o lugar.',
      },
    },
    {
      cardId: 'springSeeds',
      replaces: 'buy',
      option: {
        id: 'sproutedFloor',
        label: 'Semear o que brotou no chão',
        effects: [{ type: 'resources', amounts: { food: 40 } }],
        hint: 'Já tem raiz, já tem folha e já conhece a casa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou semear o trigo que tinha brotado no chão do depósito. Pegou tão depressa que o lavrador recuou um passo.',
      },
    },
    {
      cardId: 'commonGranaryPlanks',
      replaces: 'pay',
      option: {
        id: 'hangTheSacks',
        label: 'Pendurar os sacos no teto',
        effects: [{ type: 'morale', amount: 5, durationDays: 3 }],
        hint: 'De vez em quando cai um. Quase sempre no tesoureiro.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pendurar os sacos no teto do celeiro. O tesoureiro faz agora as contas de elmo.',
      },
    },
  ],
};
