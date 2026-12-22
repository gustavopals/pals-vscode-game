import type { NamedYear } from './types';

export const yearOfTheFair: NamedYear = {
  id: 'fair',
  title: 'Ano da Feira',
  text: 'A Feira das Sete Estradas armou-se na praça, e a praça nunca mais coube em si.',
  chronicle:
    'O Ano {ano} entrou em {feudo} a martelo, antes do galo. O escrivão foi ver o que era, comprou uma fita e escreveu: Ano da Feira.',
  sign: {
    text: 'Três mercadores perguntaram, no mesmo dia, de que lado bate o sol na praça. Ninguém pergunta isso para passar uma noite só.',
    chronicle:
      'No {dia}º dia {daEstacao}, três mercadores perguntaram de que lado bate o sol na praça de {feudo}. Ninguém pergunta isso para passar uma noite só.',
  },
  cards: [
    {
      theme: 'market',
      card: {
        id: 'shadowInspector',
        title: 'O fiscal da sombra',
        text: 'A Feira das Sete Estradas escolheu o feudo este ano, sem avisar. Chegou primeiro um homem com uma vara, que mede a sombra da praça e vende cada palmo dela para o verão. A do Salão ele já vendeu duas vezes. Quer saber com quem divide.',
        weight: 0,
        autoResolve: { peasant: 'measure', lord: 'measure', ironKing: 'measure' },
        options: [
          {
            id: 'awning',
            label: 'Dar a sombra aos da terra',
            cost: { wood: 40 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Toldo para quem vende nabo. O de fora que traga chapéu.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou estender toldos sobre as bancas da terra. Nunca se vendeu nabo tão fresco, nem tão orgulhoso.',
          },
          {
            id: 'measure',
            label: 'Medir a vara',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Falta um palmo à vara, e a praça inteira quer ver.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou medir a vara do fiscal. Faltava um palmo. Desde então a aldeia chama de vara qualquer coisa mal contada.',
          },
          {
            id: 'share',
            label: 'Dividir com ele',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'A sombra é do feudo. A vara é dele.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} dividiu a sombra com o fiscal. Num dia nublado venderam também a das nuvens.',
          },
        ],
      },
    },
    {
      theme: 'market',
      card: {
        id: 'saintsTooth',
        title: 'O dente do santo',
        text: 'Há na feira três barracas com o dente verdadeiro do mesmo santo. Os donos se dão bem e almoçam juntos. O problema é uma freguesa, que comprou os três e agora quer saber a qual deles deve rezar.',
        weight: 0,
        autoResolve: { peasant: 'license', lord: 'license', ironKing: 'license' },
        options: [
          {
            id: 'trial',
            label: 'Julgar os dentes em público',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Quem perder paga o almoço seguinte. O de hoje é por nossa conta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} julgou três dentes em praça pública. Um era de cabra, outro também, e a freguesa decidiu rezar à cabra.',
          },
          {
            id: 'license',
            label: 'Cobrar licença por dente',
            effects: [{ type: 'resources', amounts: { gold: 110 } }],
            hint: 'O santo tinha trinta e dois. Ainda há margem.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} passou a cobrar licença por dente de santo. Na mesma tarde apareceram mais quatro, todos em dia com o tesoureiro.',
          },
        ],
      },
    },
    {
      theme: 'road',
      card: {
        id: 'leftByTheFair',
        title: 'O que a feira esqueceu',
        text: 'A feira foi embora numa manhã e deixou a praça mais larga do que era. Ficaram onze cadeiras, uma balança que pesa a favor de quem vende e um menino. Ele combinou com a mãe de esperar ali: ela vende fitas e volta com a feira, só não disse em que ano.',
        weight: 0,
        autoResolve: { peasant: 'scales', lord: 'scales', ironKing: 'scales' },
        options: [
          {
            id: 'message',
            label: 'Mandar recado atrás da feira',
            cost: { food: 60 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 70 } }],
            hint: 'O mensageiro leva farnel e volta com troco, e às vezes com um mapa.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou recado atrás da feira. O mensageiro a alcançou no terceiro vale, deu o recado a quem vendia fitas e voltou de bolso cheio e sem resposta.',
          },
          {
            id: 'scales',
            label: 'Dar-lhe a balança para consertar',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Quem vai esperar precisa de ofício.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu ao menino da feira a balança torta. Ele a consertou em dois dias, e em três o moleiro já sentia saudade dela.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'tavernBard',
      replaces: 'meal',
      option: {
        id: 'singAtTheFair',
        label: 'Pô-lo para cantar na feira',
        effects: [{ type: 'resources', amounts: { gold: 60 } }],
        hint: 'Ele divide o chapéu ao meio. O chapéu, não: o que cair dentro.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs o bardo para cantar na feira. Caíram no chapéu moedas de quatro reinos e um dente de santo.',
      },
    },
    {
      cardId: 'royalCaravan',
      replaces: 'hospitality',
      option: {
        id: 'stallForTheKing',
        label: 'Armar-lhe banca no meio da feira',
        cost: { food: 50 },
        effects: [{ type: 'resources', amounts: { gold: 100 } }],
        hint: 'O intendente vende o que é do rei, e o feudo fica com o aluguel.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} armou banca para a caravana do rei entre o fumeiro e o engolidor de fogo. O intendente vendeu tudo e foi embora a pé, muito contente.',
      },
    },
    {
      cardId: 'passingRecruiter',
      replaces: null,
      option: {
        id: 'recruitAtTheFair',
        label: 'Mandá-lo procurar na feira',
        effects: [{ type: 'resources', amounts: { gold: 40 } }],
        hint: 'Ele jura que reconhece gente de espada. Na feira há quem as engula.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o recrutador procurar na feira. Voltou com dois engolidores de espada, pagou a licença da praça e pediu para não se falar mais nisso.',
      },
    },
    {
      cardId: 'kingsTax',
      replaces: 'negotiate',
      option: {
        id: 'payInRibbons',
        label: 'Pagar em fitas',
        cost: { food: 60 },
        effects: [],
        hint: 'A coroa pediu o devido. Não disse que não podia ser azul.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} trocou grão por fitas na feira e pagou o imposto com elas. O arauto leu o rolo três vezes, não achou nada contra e partiu muito enfeitado.',
      },
    },
  ],
};
