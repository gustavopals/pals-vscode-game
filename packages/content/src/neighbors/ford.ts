import type { House } from './types';

export const houseOfTheFord: House = {
  id: 'ford',
  name: 'Casa do Vau',
  crest: { partition: 'waves', field: 'azure', figure: 'key', metal: 'gold' },
  elder: {
    name: 'Dona Perpétua',
    about: 'Viúva, dona de uma ponte que o rio levou. O pedágio, o rio não levou.',
    aged: 'Ganhou uma bengala, e aponta com ela para a ponte que não há.',
  },
  heir: {
    name: 'Constança',
    about: 'Neta de Dona Perpétua. Herdou o livro do pedágio e virou a página.',
  },
  intro: {
    id: 'fordToll',
    title: 'A ponte de Dona Perpétua',
    theme: 'road',
    text: 'Dona Perpétua, da Casa do Vau, cobra pedágio numa ponte que o rio levou há onze anos. Cobra pela vista, que diz ser a mesma. Um carreteiro do feudo não pagou, e ela ficou com a mula. Hoje a mula voltou sozinha, com a conta presa na orelha.',
    arrival:
      'No {dia}º dia {daEstacao}, uma mula voltou sozinha a {feudo} com uma conta presa na orelha. A letra era da Casa do Vau.',
    options: [
      {
        id: 'pay',
        label: 'Pagar a conta',
        cost: { gold: 40 },
        effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
        regard: { ford: 1 },
        hint: 'A mula voltou mais gorda do que foi.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou a Dona Perpétua o pedágio da ponte que não há. Ela mandou recibo e uma cenoura, para a mula.',
      },
      {
        id: 'correct',
        label: 'Devolver a conta corrigida',
        effects: [{ type: 'resources', amounts: { gold: 70 } }],
        regard: { ford: -1 },
        hint: 'Onze anos sem ponte são onze anos de pedágio a devolver.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} devolveu a Dona Perpétua a conta corrigida. Ela conferiu, achou certo, pagou e deixou de cumprimentar.',
      },
    ],
  },
  need: {
    warm: {
      id: 'fordInspector',
      title: 'Uma ponte até quinta-feira',
      theme: 'works',
      text: 'A coroa mandou avisar que vem conferir a ponte de Dona Perpétua, já que ela paga imposto por uma. Dona Perpétua nunca deixou de pagar, para não levantar suspeitas. Agora precisa de uma ponte até quinta-feira, e aceita emprestada.',
      arrival:
        'No {dia}º dia {daEstacao}, Dona Perpétua mandou perguntar se {feudo} tinha uma ponte que não estivesse usando.',
      options: [
        {
          id: 'lend',
          label: 'Emprestar-lhe tábuas e pedreiros',
          cost: { wood: 60 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1 },
          hint: 'Só precisa aguentar um fiscal, e dizem que ele é magro.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou uma ponte à Casa do Vau. Durou o tempo do fiscal, que atravessou, assinou e não olhou para trás.',
        },
        {
          id: 'swear',
          label: 'Jurar que a ponte existe',
          effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
          hint: 'Existiu. O juramento não pergunta quando.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} jurou ao fiscal que havia ponte na Casa do Vau. O fiscal pediu para vê-la, e Dona Perpétua cobrou-lhe a vista.',
        },
        {
          id: 'truth',
          label: 'Contar a verdade ao fiscal',
          effects: [{ type: 'resources', amounts: { gold: 110 } }],
          regard: { ford: -1 },
          hint: 'A coroa gratifica a verdade, quando ela sai barata.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} contou ao fiscal que a ponte se foi com o rio. Dona Perpétua ficou livre do imposto e nem assim agradeceu.',
        },
      ],
    },
    cold: {
      id: 'fordChair',
      title: 'A cadeira na margem',
      theme: 'road',
      text: 'Dona Perpétua mandou pôr uma cadeira na margem, virada para o feudo. Senta-se ali todas as tardes, de xale, e olha. Não diz nada. Os pedreiros já erraram duas fiadas.',
      arrival:
        'No {dia}º dia {daEstacao}, Dona Perpétua sentou-se na margem, de frente para {feudo}, e ficou olhando.',
      options: [
        {
          id: 'chair',
          label: 'Pôr outra cadeira, virada para ela',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Já há fila para sentar.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou pôr uma cadeira diante da de Dona Perpétua. A aldeia revezou-se nela a semana inteira, e ninguém piscou primeiro.',
        },
        {
          id: 'firewood',
          label: 'Mandar-lhe lenha',
          cost: { wood: 40 },
          effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
          regard: { ford: 1 },
          hint: 'Ela vai agradecer à lenha, e não a nós.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou lenha à margem. Dona Perpétua aqueceu os pés, virou a cadeira um palmo e deu os pedreiros por vistos.',
        },
        {
          id: 'view',
          label: 'Cobrar-lhe a vista',
          effects: [{ type: 'resources', amounts: { gold: 80 } }],
          regard: { ford: -1 },
          hint: 'Foi ela quem ensinou que vista se cobra.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou a Dona Perpétua a conta da vista. Ela pagou em moeda miúda, uma por tarde, para ter de voltar.',
        },
      ],
    },
  },
  succession: {
    warm: {
      id: 'fordFirstPlank',
      title: 'A primeira tábua',
      theme: 'works',
      text: 'Dona Perpétua morreu de pé, com troco no bolso. A neta, Constança, herdou a casa e o livro do pedágio, onde achou o nosso feudo anotado à margem: "dá para conversar". Quer fazer a ponte de novo e pede que a primeira tábua seja daqui.',
      arrival:
        'No {dia}º dia {daEstacao}, Constança, neta de Dona Perpétua, veio a {feudo} pedir uma tábua.',
      options: [
        {
          id: 'plank',
          label: 'Pôr a primeira tábua',
          cost: { wood: 60 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1 },
          hint: 'Uma tábua é modo de dizer. São umas sessenta.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs a primeira tábua da ponte de Constança. Ela a atravessou inteira, que era um passo, e cobrou de si mesma o pedágio.',
        },
        {
          id: 'passage',
          label: 'Pedir passagem livre aos carreteiros',
          effects: [{ type: 'resources', amounts: { gold: 100 } }],
          hint: 'Carreteiro que não paga pedágio vende mais barato aqui.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Constança passagem livre para os carreteiros da terra. Ela concedeu por escrito, e no verso pôs quanto a avó teria cobrado.',
        },
      ],
    },
    cold: {
      id: 'fordChapter',
      title: 'Um capítulo inteiro',
      theme: 'road',
      text: 'Dona Perpétua morreu de pé, com troco no bolso. A neta, Constança, veio trazer a notícia e um livro de contas, onde o nosso feudo ocupa um capítulo. Quer fazer a ponte de novo. Se dermos as tábuas, ela arranca o capítulo; se não dermos, ela lê.',
      arrival:
        'No {dia}º dia {daEstacao}, Constança, neta de Dona Perpétua, chegou a {feudo} com um livro aberto na página.',
      options: [
        {
          id: 'planks',
          label: 'Dar as tábuas da ponte',
          cost: { wood: 60 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { ford: 1 },
          hint: 'É um capítulo comprido, e a letra da avó era miúda.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu as tábuas da ponte a Constança. Ela arrancou o capítulo e fez dele um barquinho, que foi o primeiro a passar por baixo.',
        },
        {
          id: 'read',
          label: 'Pedir que leia em voz alta',
          effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
          hint: 'A aldeia sempre quis saber o que a velha achava de cada um.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu a Constança que lesse o livro na praça. Dona Perpétua tinha razão em quase tudo, e foi muito aplaudida.',
        },
      ],
    },
  },
};
