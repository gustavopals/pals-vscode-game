import type { NamedYear } from './types';

export const yearOfTheWeddings: NamedYear = {
  id: 'weddings',
  title: 'Ano dos Casamentos',
  text: 'Metade da aldeia casou, e a outra metade carregou as mesas.',
  chronicle:
    'O Ano {ano} encontrou nove noivas à porta do Salão de {feudo}. O escrivão perdeu a conta dos noivos, pediu mais tinta e escreveu: Ano dos Casamentos.',
  sign: {
    text: 'Nove famílias pediram a mesma data, e nenhuma quer trocar. O escrivão perguntou o que tinha aquele dia, e todas coraram.',
    chronicle:
      'No {dia}º dia {daEstacao}, nove famílias de {feudo} pediram a mesma data, e nenhuma quer trocar. O escrivão perguntou o que tinha aquele dia, e todas coraram.',
  },
  cards: [
    {
      theme: 'hearth',
      card: {
        id: 'sameDate',
        title: 'A mesma data',
        text: 'As nove famílias continuam a querer o mesmo sábado. Há um padre, um tocador de rabeca e um vestido, que é emprestado e já serviu a seis cinturas. As mães vieram juntas ao Salão, o que nunca é bom sinal.',
        weight: 0,
        autoResolve: { peasant: 'lots', lord: 'lots', ironKing: 'lots' },
        options: [
          {
            id: 'allNine',
            label: 'Casar os nove pares de uma vez',
            cost: { food: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O vestido entra pela frente, sai por trás e dá a volta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} casou nove pares na mesma manhã. O vestido entrou nove vezes pela porta, e na última já vinha sozinho.',
          },
          {
            id: 'lots',
            label: 'Sortear os sábados',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'As mães aceitam a sorte, desde que possam conferir o chapéu.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} sorteou os sábados num chapéu. As mães conferiram o chapéu, o forro do chapéu e, por via das dúvidas, a cabeça do escrivão.',
          },
          {
            id: 'auction',
            label: 'Leiloar o primeiro sábado',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'As mães regateiam melhor que o tesoureiro.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} leiloou o primeiro sábado. Venceu a mãe que não deu lance nenhum: só olhou para as outras.',
          },
        ],
      },
    },
    {
      theme: 'hearth',
      card: {
        id: 'missingGroom',
        title: 'O noivo que não veio',
        text: 'O noivo de Filipa não veio. Veio um bilhete molhado, de terça-feira, dizendo que foi buscar uma coisa e já volta. A mesa está posta, os convidados têm fome, e Filipa já tirou os sapatos.',
        weight: 0,
        autoResolve: { peasant: 'search', lord: 'search', ironKing: 'search' },
        options: [
          {
            id: 'dance',
            label: 'Começar a festa sem ele',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'A noiva dança melhor descalça, e com todos.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou começar a festa sem o noivo. Ele chegou na quarta dança, encharcado, e teve de esperar a vez.',
          },
          {
            id: 'search',
            label: 'Mandar procurá-lo com os cães',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Eles acham depressa quem anda com queijo no bolso.',
            chronicle:
              'No {dia}º dia {daEstacao}, os cães de {feudo} acharam o noivo de Filipa. Estava no riacho desde terça, com água pelo peito, à procura da aliança. Tinha-a no dedo.',
          },
          {
            id: 'gifts',
            label: 'Guardar os presentes no Salão',
            effects: [{ type: 'resources', amounts: { gold: 80 } }],
            hint: 'Há quatro tachos iguais, e a noiva só quer um.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} guardou os presentes e vendeu os tachos repetidos, com licença da noiva. O noivo apareceu à noite, com frio, e perguntou pelo tacho.',
          },
        ],
      },
    },
    {
      theme: 'hearth',
      card: {
        id: 'nineCradles',
        title: 'Nove berços',
        text: 'Nove casamentos na primavera deram nove berços no outono, e a aldeia conta nos dedos e não comenta. O carpinteiro tem tábua para quatro. As avós já escolheram os nomes, que são três ao todo.',
        weight: 0,
        autoResolve: { peasant: 'manger', lord: 'manger', ironKing: 'manger' },
        options: [
          {
            id: 'planks',
            label: 'Ceder a madeira dos berços',
            cost: { wood: 50 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Sobra tábua para um décimo. Já houve quem perguntasse.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} cedeu madeira para nove berços. O carpinteiro gravou o nome em cada um: quatro João, três Maria e dois a decidir.',
          },
          {
            id: 'manger',
            label: 'Pôr os nove numa manjedoura só',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Cabem, desde que chorem por turnos.',
            chronicle:
              'No {dia}º dia {daEstacao}, os nove recém-nascidos de {feudo} dormiram numa manjedoura só. De manhã cada mãe levou o seu, ou o que mais parecia ser.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'roofBeforeCold',
      replaces: 'build',
      option: {
        id: 'marryTheFamilies',
        label: 'Casar uma família com a outra',
        cost: { food: 40 },
        effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
        hint: 'Elas se dão mal, o que já é meio caminho, e precisam de um teto só.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} casou a filha de uma família do palheiro com o filho da outra. Um tio ofereceu a casa, com a condição de não ter de ouvir as sogras.',
      },
    },
    {
      cardId: 'gamblingDebt',
      replaces: null,
      option: {
        id: 'inviteTheCollector',
        label: 'Convidar o cobrador para um casamento',
        cost: { food: 40 },
        effects: [{ type: 'morale', amount: 5, durationDays: 2 }],
        hint: 'Com quatro sogras à mesa, papel dobrado muda de bolso.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} convidou o cobrador para um casamento. Na terceira dança ele tinha perdido o papel, o chapéu e a vontade de cobrar {heroi}.',
      },
    },
    {
      cardId: 'squareDuel',
      replaces: 'train',
      option: {
        id: 'bestMen',
        label: 'Fazer dos dois padrinhos',
        cost: { food: 20 },
        effects: [{ type: 'morale', amount: 5, durationDays: 3 }],
        hint: 'Um segura a aliança, o outro o véu, e falta mão para a espada.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs {heroi} e {heroi2} a apadrinhar o mesmo casamento. Choraram os dois, e cada um jura que o outro começou.',
      },
    },
    {
      cardId: 'harvestFeast',
      replaces: 'modest',
      option: {
        id: 'weddingHarvest',
        label: 'Juntar a colheita e os casamentos',
        cost: { food: 60 },
        effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
        hint: 'Uma mesa só, e ninguém sabe a quem dar os parabéns.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} juntou na mesma mesa a colheita e os casamentos. Brindou-se nove vezes aos noivos e uma ao nabo, que era enorme.',
      },
    },
  ],
};
