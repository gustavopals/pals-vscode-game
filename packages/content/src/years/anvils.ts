import type { NamedYear } from './types';

export const yearOfTheAnvils: NamedYear = {
  id: 'anvils',
  title: 'Ano das Bigornas',
  text: 'O rei pediu ferro com pressa, e o martelo acordou todo mundo o ano inteiro.',
  chronicle:
    'O Ano {ano} entrou em {feudo} a marteladas, e ninguém dormiu depois das quatro. O escrivão tapou os ouvidos com cera e escreveu: Ano das Bigornas.',
  sign: {
    text: 'O rei encomendou ferraduras a todos os feudos, com pressa e sem dizer aonde vai. O ferreiro leu o pedido duas vezes e foi dormir cedo.',
    chronicle:
      'No {dia}º dia {daEstacao}, chegou a {feudo} uma encomenda de ferraduras, com pressa do rei e sem dizer aonde ele ia. O ferreiro leu o pedido duas vezes e foi dormir cedo.',
  },
  cards: [
    {
      theme: 'court',
      card: {
        id: 'thousandHorseshoes',
        title: 'Mil ferraduras',
        text: 'O rei quer mil ferraduras até o verão. O ferreiro fez a conta e chegou a duzentos e cinquenta cavalos, mas o mensageiro, que vem de lá, só viu doze. Cada vez que lhe perguntam pelos outros, ele come mais uma fatia de queijo.',
        weight: 0,
        autoResolve: { peasant: 'ask', lord: 'ask', ironKing: 'ask' },
        options: [
          {
            id: 'deliver',
            label: 'Entregar o que o fogo der',
            cost: { wood: 50 },
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'Mil é maneira de dizer. O rei diz, e o ferreiro conta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} entregou ao rei as ferraduras que o fogo deu. O mensageiro contou mil, de olhos fechados, e pagou.',
          },
          {
            id: 'ask',
            label: 'Perguntar por carta pelos outros cavalos',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Enquanto a carta vai, o ferreiro dorme.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} perguntou à corte pelos outros cavalos. A corte respondeu que a pergunta estava sendo ferrada.',
          },
        ],
      },
    },
    {
      theme: 'works',
      card: {
        id: 'smithWhoStopped',
        title: 'O ferreiro que parou às cinco',
        text: 'Às cinco da tarde o ferreiro pousou o martelo e foi para casa. Nunca ninguém tinha visto isso. Os aprendizes ficaram de braço no ar, a aldeia ouviu passarinho pela primeira vez no ano, e o mensageiro do rei quer saber se é uma revolta.',
        weight: 0,
        autoResolve: { peasant: 'custom', lord: 'custom', ironKing: 'custom' },
        options: [
          {
            id: 'evening',
            label: 'Pagar o serão aos aprendizes',
            cost: { food: 40 },
            effects: [{ type: 'addWeapons', amount: 8 }],
            hint: 'Sem o mestre por perto ninguém faz ferradura. Fazem o que sempre quiseram fazer.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou o serão aos aprendizes. De manhã não havia uma ferradura, e havia uma pilha de lâminas que o ferreiro virou, revirou e não criticou.',
          },
          {
            id: 'custom',
            label: 'Dizer que é costume da terra',
            effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
            hint: 'Passa a ser, se todos pararem também.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} disse ao mensageiro que parar às cinco era costume antigo da terra. Às cinco e um a aldeia inteira estava sentada, para não o deixar mentir.',
          },
        ],
      },
    },
    {
      theme: 'court',
      card: {
        id: 'kingsHorse',
        title: 'O cavalo do rei',
        text: 'O cavalo do rei veio buscar a encomenda em pessoa, com dois criados e cobertor bordado. Experimentou as ferraduras do feudo e recusou uma a uma. Agora está parado diante do burro do moleiro, olhando para os pés dele.',
        weight: 0,
        autoResolve: { peasant: 'donkeys', lord: 'donkeys', ironKing: 'donkeys' },
        options: [
          {
            id: 'barefoot',
            label: 'Deixá-lo ir descalço',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Com aveia para a viagem, e sem bilhete.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou tirar os ferros ao cavalo do rei e abrir o portão. Ele deu três voltas ao campo antes de lembrar que tinha dono.',
          },
          {
            id: 'donkeys',
            label: 'Dar-lhe as ferraduras do burro',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'O burro consente. Nunca ninguém lhe tinha invejado nada.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou dar ao cavalo do rei as ferraduras do burro. Saiu a passo curto, muito satisfeito, e os criados pagaram para não ter de explicar.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'smuggledIron',
      replaces: 'half',
      option: {
        id: 'oldHorseshoes',
        label: 'Comprar só as ferraduras velhas',
        cost: { gold: 90 },
        effects: [{ type: 'resources', amounts: { iron: 25 } }],
        hint: 'Já foram do rei, e nada impede que voltem a ser.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou ao carroceiro só as ferraduras velhas. Tinham o selo do rei, e o ferreiro riu tanto que teve de se sentar na bigorna.',
      },
    },
    {
      cardId: 'sawmillRest',
      replaces: 'rest',
      option: {
        id: 'sawsIntoShoes',
        label: 'Fazer das serras cegas ferraduras',
        cost: { wood: 20 },
        effects: [
          { type: 'resources', amounts: { gold: 50 } },
          { type: 'setFlag', flag: 'routine.sawmillRest' },
          { type: 'clearFlag', flag: 'routine.masonsMeal' },
          { type: 'clearFlag', flag: 'routine.neighborsWatch' },
          { type: 'clearFlag', flag: 'routine.moreMouths' },
        ],
        hint: 'O rei pediu mil, e não disse de quê.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fazer ferraduras das serras cegas. Têm dentes por dentro, e dizem que com elas nenhum cavalo escorrega nem reclama.',
      },
    },
    {
      cardId: 'passingMercenaries',
      replaces: 'train',
      option: {
        id: 'wornSwords',
        label: 'Trocar o jantar pelas espadas gastas',
        cost: { food: 50 },
        effects: [{ type: 'addWeapons', amount: 5 }],
        hint: 'O fio foi-se na guerra. O ferro, não.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu jantar aos mercenários em troca das espadas gastas. O mais velho despediu-se da dele pelo nome, que era Fernanda.',
      },
    },
    {
      cardId: 'veteranCaptain',
      replaces: 'feast',
      option: {
        id: 'sleepThroughNoise',
        label: 'Pedir que ensine a dormir com barulho',
        cost: { food: 30 },
        effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
        hint: 'Onze cercos, e nunca perdeu uma sesta.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu ao capitão que ensinasse a aldeia a dormir com barulho. O segredo é estar muito cansado e ter a consciência mais ou menos limpa.',
      },
    },
  ],
};
