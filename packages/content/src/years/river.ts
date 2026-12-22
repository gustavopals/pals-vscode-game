import type { NamedYear } from './types';

export const yearOfTheHighRiver: NamedYear = {
  id: 'river',
  title: 'Ano do Rio Alto',
  text: 'A água subiu e mudou de opinião sobre de quem é cada coisa.',
  chronicle:
    'O Ano {ano} chegou a {feudo} com água no segundo degrau do Salão. O escrivão subiu a mesa para o terceiro e escreveu: Ano do Rio Alto.',
  sign: {
    text: 'O riacho amanheceu do outro lado da cerca. Não levou nada, e também não voltou.',
    chronicle:
      'No {dia}º dia {daEstacao}, o riacho de {feudo} amanheceu do outro lado da cerca. Não levou nada, e também não voltou.',
  },
  cards: [
    {
      theme: 'harvest',
      card: {
        id: 'fieldThatMoved',
        title: 'O campo que mudou de dono',
        text: 'O riacho fez uma curva nova durante a noite, e o nabal de Zeferino acordou na margem de Balbina. Ele semeou, ela regou, e os dois madrugam para colher o mesmo nabo. Hoje vieram ao Salão, cada um com metade de um.',
        weight: 0,
        autoResolve: { peasant: 'split', lord: 'split', ironKing: 'split' },
        options: [
          {
            id: 'soup',
            label: 'Fazer a sopa antes da sentença',
            cost: { wood: 30 },
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'É difícil brigar por um nabo já cozido.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou cozinhar as duas metades do nabo com mais alguns. Zeferino repetiu, Balbina também, e ninguém se lembrou de pedir a sentença.',
          },
          {
            id: 'split',
            label: 'Dar os nabos a ele e a terra a ela',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Cada um sai achando que ganhou. Não convém que conversem.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} deu os nabos a Zeferino e a terra a Balbina. No ano que vem, se o riacho voltar, a sentença é a mesma, ao contrário.',
          },
          {
            id: 'fee',
            label: 'Cobrar a custa em nabos',
            effects: [{ type: 'resources', amounts: { food: 90 } }],
            hint: 'A justiça também janta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou em nabos a custa da sentença. Zeferino e Balbina saíram de acordo, pela primeira vez, sobre o que pensavam do juiz.',
          },
        ],
      },
    },
    {
      theme: 'road',
      card: {
        id: 'brotherInLawsFerry',
        title: 'A balsa do cunhado',
        text: 'O vau sumiu debaixo da água, e o cunhado do capataz tem uma balsa. Leva qualquer um de graça até a outra margem. A volta é que se paga, e já há onze pessoas do lado de lá discutindo o preço.',
        weight: 0,
        autoResolve: { peasant: 'fare', lord: 'fare', ironKing: 'fare' },
        options: [
          {
            id: 'partner',
            label: 'Entrar de sócio na balsa',
            cost: { wood: 50 },
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'A madeira é nossa, a margem também, e o cunhado é do capataz.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} entrou de sócio na balsa. O cunhado passou a cobrar também a ida, e chamou a isso ouvir o povo.',
          },
          {
            id: 'fare',
            label: 'Fixar o preço da volta',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Metade do que ele pede ainda é o dobro do que vale.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} fixou o preço da volta. Os onze atravessaram cantando, e o cunhado remou calado.',
          },
        ],
      },
    },
    {
      theme: 'works',
      card: {
        id: 'fenceInTheWater',
        title: 'A cerca no meio da água',
        text: 'O rio baixou só um pouco e deixou a cerca de pé no meio do leito, com água dos dois lados. Os peixes juntaram-se do lado de dentro. Gaspar, o moleiro rio acima, escreveu que são dele, porque passaram por lá primeiro.',
        weight: 0,
        autoResolve: { peasant: 'invite', lord: 'invite', ironKing: 'invite' },
        options: [
          {
            id: 'pond',
            label: 'Fechar a cerca e fazer um viveiro',
            cost: { wood: 40 },
            effects: [{ type: 'resources', amounts: { food: 130 } }],
            hint: 'Peixe cercado rende o ano inteiro e não pula portão.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fechar a cerca do rio e fez dela um viveiro. O moleiro Gaspar mandou outra carta, desta vez com cheiro de farinha e de inveja.',
          },
          {
            id: 'invite',
            label: 'Convidar o moleiro a reconhecê-los',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Um por um, pelo nome, diante de todos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} convidou o moleiro Gaspar a reconhecer os peixes dele. Reconheceu três. O quarto virou-lhe as costas.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'thawBridgePlea',
      replaces: 'hire',
      option: {
        id: 'basketOnARope',
        label: 'Esticar uma corda e alugar o cesto',
        cost: { wood: 20 },
        effects: [{ type: 'resources', amounts: { gold: 60 } }],
        hint: 'Cabe um lavrador ou duas cabras. Os três, nunca mais.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou esticar uma corda sobre o riacho e alugar o cesto. As cabras foram duas vezes, e a segunda foi por gosto.',
      },
    },
    {
      cardId: 'collapsedWell',
      replaces: 'repair',
      option: {
        id: 'bucketsAtTheDoor',
        label: 'Deixar os baldes à porta',
        effects: [{ type: 'morale', amount: 5, durationDays: 4 }],
        hint: 'Este ano a água entrega em casa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou deixar os baldes à porta. De manhã estavam cheios, e num deles havia uma truta.',
      },
    },
    {
      cardId: 'masonsMeal',
      replaces: 'feast',
      option: {
        id: 'fishTheFoundations',
        label: 'Assar o que nada no alicerce',
        cost: { wood: 15 },
        effects: [
          { type: 'morale', amount: 10, durationDays: 2 },
          { type: 'setFlag', flag: 'routine.masonsMeal' },
          { type: 'clearFlag', flag: 'routine.sawmillRest' },
          { type: 'clearFlag', flag: 'routine.neighborsWatch' },
          { type: 'clearFlag', flag: 'routine.moreMouths' },
        ],
        hint: 'O alicerce está cheio de água, e a água, de bagres.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu lenha aos pedreiros, que pescaram o almoço dentro da obra. O mestre proibiu a prática depois de repetir.',
      },
    },
    {
      cardId: 'refugeesAtGates',
      replaces: 'provide',
      option: {
        id: 'raftAndNets',
        label: 'Ceder madeira para barcos',
        cost: { wood: 40 },
        effects: [
          { type: 'resources', amounts: { food: 80 } },
          { type: 'morale', amount: 5, durationDays: 2 },
        ],
        hint: 'Quem perdeu a aldeia para o rio sabe onde o rio guarda o peixe.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu madeira às famílias da enchente. Fizeram barcos, pescaram uma semana, deixaram metade no portão e desceram o rio, desta vez por vontade própria.',
      },
    },
  ],
};
