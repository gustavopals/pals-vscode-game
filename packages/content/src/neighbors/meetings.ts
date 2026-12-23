import type { Meeting } from './types';

/** Um encontro para cada par, na ordem das casas. O texto não supõe nada das outras cartas. */
export const meetings: readonly Meeting[] = [
  {
    houses: ['ford', 'steps'],
    letter: {
      id: 'meetFordSteps',
      title: 'A dívida que anda em círculo',
      theme: 'court',
      text: 'O Barão Fradique pediu a Dona Perpétua o dinheiro que deve a Dona Perpétua. Ela emprestou, para ele pagar, e agora cada um diz que a dívida é do outro. Escolheram o feudo para julgar porque fica longe dos dois e tem sopa.',
      arrival:
        'No {dia}º dia {daEstacao}, Dona Perpétua e o Barão Fradique chegaram a {feudo} com a mesma dívida, um de cada lado.',
      options: [
        {
          id: 'her',
          label: 'Dar razão a Dona Perpétua',
          effects: [{ type: 'resources', amounts: { gold: 80 } }],
          regard: { ford: 1, steps: -1 },
          hint: 'Ela já traz a conta feita, com a nossa parte.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão a Dona Perpétua. O Barão pediu-lhe emprestado para pagar a sentença.',
        },
        {
          id: 'him',
          label: 'Dar razão ao Barão',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { steps: 1, ford: -1 },
          hint: 'Ninguém nunca lhe deu razão. Vale só para ver a cara.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão ao Barão Fradique. Ele agradeceu por escrito, e o papel era emprestado.',
        },
        {
          id: 'soup',
          label: 'Servir sopa até esquecerem',
          cost: { food: 60 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1, steps: 1 },
          hint: 'Ninguém briga por ouro com a colher na boca.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} serviu sopa a Dona Perpétua e ao Barão. Na terceira tigela, ninguém devia nada. Na quarta, deviam os dois a nós.',
        },
      ],
    },
  },
  {
    houses: ['ford', 'silence'],
    letter: {
      id: 'meetFordSilence',
      title: 'A tabela e o voto',
      theme: 'road',
      text: 'As freiras de São Mudo atravessam o rio pelas pedras, caladas, e Dona Perpétua cobra. Elas mostram o voto; ela mostra a tabela. A Abadessa Escolástica mandou três lousas de queixa, e Dona Perpétua cobrou a passagem das lousas. Querem que o feudo diga quanto paga quem não pode regatear.',
      arrival:
        'No {dia}º dia {daEstacao}, uma freira e Dona Perpétua entraram em {feudo}. Só uma delas falava, e falava pelas duas.',
      options: [
        {
          id: 'vow',
          label: 'Dar razão ao voto',
          effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 40 } }],
          regard: { silence: 1, ford: -1 },
          hint: 'As freiras agradecem com um caminho que não passa pelo rio.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão às freiras de São Mudo. Elas festejaram em silêncio, com muitos cotovelos.',
        },
        {
          id: 'table',
          label: 'Dar razão à tabela',
          effects: [{ type: 'resources', amounts: { gold: 80 } }],
          regard: { ford: 1, silence: -1 },
          hint: 'Dona Perpétua reparte com quem sabe ler tabela.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão à tabela de Dona Perpétua. A Abadessa pagou, e escreveu a opinião dela numa lousa das grandes.',
        },
        {
          id: 'year',
          label: 'Pagar um ano pelas freiras',
          cost: { gold: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1, silence: 1 },
          hint: 'Um ano de pedras, com recibo.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou um ano de travessia às freiras. Dona Perpétua deu recibo, e a Abadessa escreveu embaixo: "caro".',
        },
      ],
    },
  },
  {
    houses: ['ford', 'halfWall'],
    letter: {
      id: 'meetFordHalfWall',
      title: 'A pedra e a vista',
      theme: 'works',
      text: 'O Sargento Hermógenes quer levar a muralha até o rio. Dona Perpétua não deixa, porque a muralha lhe tapa a vista, e a vista é o que ela cobra. Ele põe a primeira pedra de manhã, e ela a tira à tarde. Fazem isso há duas semanas, sempre com bom-dia e boa-tarde.',
      arrival:
        'No {dia}º dia {daEstacao}, o Sargento Hermógenes e Dona Perpétua trouxeram a {feudo} uma pedra, para ser julgada.',
      options: [
        {
          id: 'stays',
          label: 'Mandar que a pedra fique',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { halfWall: 1, ford: -1 },
          hint: 'Ele já disse que dorme em cima dela, por garantia.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou que a pedra ficasse. O Sargento Hermógenes montou guarda, e Dona Perpétua passou a cobrar dele o lugar.',
        },
        {
          id: 'goes',
          label: 'Mandar que a pedra saia',
          effects: [{ type: 'resources', amounts: { stone: 70 } }],
          regard: { ford: 1, halfWall: -1 },
          hint: 'Ela, e as outras que ele já tinha separado.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou tirar a pedra da margem. As outras vieram atrás, e o Sargento Hermógenes acompanhou-as até o portão, de chapéu na mão.',
        },
        {
          id: 'window',
          label: 'Abrir uma janela na muralha',
          cost: { wood: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1, halfWall: 1 },
          hint: 'Ele ganha muralha, e ela ganha moldura.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir uma janela na muralha da margem. Dona Perpétua cobra mais pela vista emoldurada, e o melhor freguês é a sentinela.',
        },
      ],
    },
  },
  {
    houses: ['steps', 'silence'],
    letter: {
      id: 'meetStepsSilence',
      title: 'Os três degraus',
      theme: 'court',
      text: 'A Abadessa Escolástica contou os Cem Degraus, e deram noventa e sete. Escreveu o número numa lousa e pendurou-a no portão do convento, sem comentário. O Barão Fradique diz que os outros três estão em obras. Pede ao feudo que vá contar, e que conte bem.',
      arrival:
        'No {dia}º dia {daEstacao}, o Barão Fradique pediu a {feudo} alguém que contasse uma escada com boa vontade.',
      options: [
        {
          id: 'hundred',
          label: 'Contar cem',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { steps: 1, silence: -1 },
          hint: 'O último pode ser contado quatro vezes, se for devagar.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} contou cem degraus na casa do Barão Fradique. O Barão pediu que contasse outra vez, só pelo gosto de ouvir.',
        },
        {
          id: 'ninetySeven',
          label: 'Contar os que há',
          effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 40 } }],
          regard: { silence: 1, steps: -1 },
          hint: 'A Abadessa sabe agradecer a quem confirma.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} contou os degraus que havia. O Barão ouviu o número sentado, no quinquagésimo.',
        },
        {
          id: 'picnic',
          label: 'Subir com a aldeia e merenda',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { steps: 1, silence: 1 },
          hint: 'Com merenda pelo meio, ninguém chega ao fim com o mesmo número.',
          chronicle:
            'No {dia}º dia {daEstacao}, a aldeia de {feudo} subiu a escada do Barão com merenda. Deu cento e doze, oitenta e um e "muitos", e as duas casas acharam justo.',
        },
      ],
    },
  },
  {
    houses: ['steps', 'halfWall'],
    letter: {
      id: 'meetStepsHalfWall',
      title: 'A catapulta de família',
      theme: 'war',
      text: 'O Barão Fradique vendeu ao Sargento Hermógenes uma catapulta de família. É uma cadeira de balanço. O Sargento Hermógenes já atirou com ela duas vezes e queixa-se de que puxa para a esquerda. O Barão não pode devolver o dinheiro, que só passou por lá.',
      arrival:
        'No {dia}º dia {daEstacao}, puseram diante do senhor de {feudo} uma cadeira de balanço, para ele dizer se era catapulta.',
      options: [
        {
          id: 'catapult',
          label: 'Declarar que é catapulta',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { steps: 1, halfWall: -1 },
          hint: 'Atirou duas vezes. Há catapulta com menos provas.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} declarou que era catapulta. O Sargento Hermógenes a levou de volta, e atira com ela à noite, para adormecer.',
        },
        {
          id: 'chair',
          label: 'Declarar que é cadeira',
          effects: [{ type: 'resources', amounts: { gold: 80 } }],
          regard: { halfWall: 1, steps: -1 },
          hint: 'O Barão devolve em colheres, e a nossa parte sai em colheres também.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} declarou que era cadeira. O Barão devolveu o preço em colheres, e o Sargento Hermógenes sentou-se nela para contá-las.',
        },
        {
          id: 'buy',
          label: 'Comprar a peça para o Salão',
          cost: { gold: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { steps: 1, halfWall: 1 },
          hint: 'Fica bem perto do fogo, apontada para a parede.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou a catapulta de família. Está no Salão, e só o tesoureiro tem coragem de se sentar.',
        },
      ],
    },
  },
  {
    houses: ['silence', 'halfWall'],
    letter: {
      id: 'meetSilenceHalfWall',
      title: 'A senha',
      theme: 'war',
      text: 'O Sargento Hermógenes pede a senha a quem passa pelo Meio-Muro, e as freiras de São Mudo não podem dizê-la. Já tem sete no galinheiro, muito bem tratadas. A Abadessa Escolástica mandou a senha numa lousa. Ele respondeu que senha escrita não vale, porque qualquer um lê.',
      arrival:
        'No {dia}º dia {daEstacao}, São Mudo pediu a {feudo} que fosse buscar sete freiras num galinheiro.',
      options: [
        {
          id: 'sentry',
          label: 'Dar razão à sentinela',
          effects: [{ type: 'resources', amounts: { food: 100 } }],
          regard: { halfWall: 1, silence: -1 },
          hint: 'Ele reparte os ovos com quem entende de guerra.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu razão à sentinela do Meio-Muro. Recebeu a parte dele em ovos, e em cada ovo havia um recado a carvão, de São Mudo.',
        },
        {
          id: 'latch',
          label: 'Abrir o galinheiro',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { silence: 1, halfWall: -1 },
          hint: 'A tramela é por fora, e a guarnição faz a sesta.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou abrir o galinheiro do Meio-Muro. Saíram as sete em fila, com as galinhas atrás, e ninguém disse uma palavra.',
        },
        {
          id: 'sneeze',
          label: 'Combinar um espirro como senha',
          cost: { food: 40 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { silence: 1, halfWall: 1 },
          hint: 'Não quebra voto. Ensaia-se à mesa, com pimenta.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} fez de um espirro a senha do Meio-Muro. As freiras passam todas, e desde então só foi preso quem tinha saúde.',
        },
      ],
    },
  },
];
