import type { NamedYear } from './types';

export const yearOfTheComet: NamedYear = {
  id: 'comet',
  title: 'Ano do Cometa',
  text: 'Uma estrela de rabo passou meses em cima do feudo, sem explicar o que queria.',
  chronicle:
    'O Ano {ano} amanheceu com uma estrela de rabo pendurada sobre {feudo}. O escrivão olhou, olhou outra vez e escreveu, de letra tremida: Ano do Cometa.',
  sign: {
    text: 'O escrivão viu uma estrela com rabo e apagou o registro duas vezes. Na terceira noite pediu a outra pessoa que visse por ele.',
    chronicle:
      'No {dia}º dia {daEstacao}, o escrivão de {feudo} viu uma estrela com rabo e apagou o registro duas vezes. Na terceira noite pediu a outra pessoa que visse por ele.',
  },
  cards: [
    {
      theme: 'road',
      card: {
        id: 'manWhoAlreadyKnew',
        title: 'O homem que já sabia',
        text: 'Um homem chamado Abel chegou a pé e disse que já sabia. Sabia da estrela, sabia da sopa e, quando lhe perguntaram o que mais, respondeu que também já sabia dessa pergunta. A aldeia faz fila, e ele cobra um ovo por resposta.',
        weight: 0,
        autoResolve: { peasant: 'key', lord: 'key', ironKing: 'key' },
        options: [
          {
            id: 'trails',
            label: 'Pagar por um dia inteiro de respostas',
            cost: { gold: 40 },
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 15, durationDays: 3 },
            ],
            hint: 'Quem veio de tão longe a pé sabe ao menos o caminho.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou a Abel um dia inteiro de respostas. As melhores foram sobre estradas, e as outras a aldeia ainda discute.',
          },
          {
            id: 'key',
            label: 'Perguntar pela chave da adega',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Ninguém a acha desde o inverno, e o tonel ficou do lado de dentro.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} perguntou a Abel pela chave da adega. Ele apontou para o bolso do taverneiro. Houve vinho para todos, e uma conversa em separado.',
          },
          {
            id: 'eggs',
            label: 'Cobrar metade dos ovos',
            effects: [{ type: 'resources', amounts: { food: 90 } }],
            hint: 'Ele já sabia que o senhor ia pedir.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou cobrar metade dos ovos de Abel. Já estavam separados num cesto, com o nome do cobrador.',
          },
        ],
      },
    },
    {
      theme: 'market',
      card: {
        id: 'debtsUntilTheEnd',
        title: 'Dívidas até o fim do mundo',
        text: 'Correu que o mundo acaba na lua cheia, e metade da aldeia pediu emprestado à outra metade, com prazo para o dia seguinte. Os que emprestaram também acreditam, e por isso nem pediram recibo. O tesoureiro não dorme: diz que é o maior negócio que já viu e não sabe de que lado ficar.',
        weight: 0,
        autoResolve: { peasant: 'forgive', lord: 'forgive', ironKing: 'forgive' },
        options: [
          {
            id: 'lend',
            label: 'Emprestar também, com recibo',
            cost: { gold: 50 },
            effects: [{ type: 'resources', amounts: { gold: 150 } }],
            hint: 'O mundo já acabou muitas vezes, e recibo não queima.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} emprestou ouro até o fim do mundo, com recibo e juros. O tesoureiro foi visto rezando para que não acabasse.',
          },
          {
            id: 'forgive',
            label: 'Declarar tudo perdoado na véspera',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Se acabar, sai barato. Se não acabar, vão lembrar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} declarou perdoadas as dívidas da lua cheia. Devedores e credores abraçaram-se, e um deles ainda tentou pedir mais um pouco.',
          },
        ],
      },
    },
    {
      theme: 'hearth',
      card: {
        id: 'dayAfterTheEnd',
        title: 'O dia seguinte',
        text: 'O mundo não acabou. A aldeia acordou sem galinhas, com três noivados por explicar, e a estrela foi embora sem se despedir. Estão todos na praça, de banho tomado, à espera de que alguém diga o que se faz agora.',
        weight: 0,
        autoResolve: { peasant: 'fields', lord: 'fields', ironKing: 'fields' },
        options: [
          {
            id: 'feast',
            label: 'Festejar o mundo que sobrou',
            cost: { food: 50 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Fica para o ano que vem também, se houver.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou festejar o mundo que sobrou. Dos três noivados, dois se mantiveram, e o terceiro pediu que o mundo acabasse outra vez.',
          },
          {
            id: 'fields',
            label: 'Mandar todos ao campo',
            effects: [{ type: 'resources', amounts: { food: 100 } }],
            hint: 'O fim do mundo não dispensa ninguém da colheita.',
            chronicle:
              'No {dia}º dia {daEstacao}, no dia seguinte ao fim do mundo, o senhor de {feudo} mandou todos ao campo. Foram de roupa de festa, que era a única limpa.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'springNews',
      replaces: 'cask',
      option: {
        id: 'nameTheStar',
        label: 'Fazer a aldeia batizar a estrela',
        cost: { food: 20 },
        effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
        hint: 'Já há quatro nomes e nenhum padrinho.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou a aldeia batizar a estrela. Ganhou Gertrudes, por aclamação e em homenagem à sogra do ferreiro, que não gostou.',
      },
    },
    {
      cardId: 'apprenticesTable',
      replaces: 'teach',
      option: {
        id: 'lookout',
        label: 'Fazer um mirante com os rapazes',
        cost: { wood: 30 },
        effects: [{ type: 'resources', amounts: { gold: 70 } }],
        hint: 'Aprendem a pregar tábua, e a aldeia paga para subir.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou os rapazes erguerem um mirante para ver a estrela. Ficou torto para o lado certo, e cobrou-se entrada.',
      },
    },
    {
      cardId: 'hordeSpy',
      replaces: 'hang',
      option: {
        id: 'showTheStar',
        label: 'Mostrar-lhe a estrela e soltá-lo',
        effects: [{ type: 'morale', amount: 10, durationDays: 2 }],
        hint: 'Que conte lá no norte em cima de quem ela está.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mostrou ao espião a estrela de rabo e disse que era nossa. O homem correu para o norte sem olhar para trás, nem para cima.',
      },
    },
    {
      cardId: 'tavernBard',
      replaces: 'meal',
      option: {
        id: 'songThatEndsWell',
        label: 'Pedir uma canção que acabe bem',
        cost: { food: 30 },
        effects: [{ type: 'morale', amount: 10, durationDays: 2 }],
        hint: 'Este ano todas acabam com o mundo, e ninguém pede a segunda caneca.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu ao bardo uma canção que acabasse bem. Ele só sabia uma, de um porco que foge, e teve de cantá-la nove vezes.',
      },
    },
  ],
};
