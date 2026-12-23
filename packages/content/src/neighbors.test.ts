import { describe, expect, it } from 'vitest';

import {
  councilCards,
  HOUSE_IDS,
  houseRules,
  houses,
  houseTexts,
  type Letter,
  type LetterOption,
  meetings,
  namedYears,
  stories,
} from './index';
import { HouseSchema, MeetingSchema } from './schemas';

const pairs = houses.flatMap(({ need, succession }) => [need, succession]);
const letters: Letter[] = [
  ...houses.map((house) => house.intro),
  ...pairs.flatMap((pair) => [pair.warm, pair.cold]),
  ...meetings.map((meeting) => meeting.letter),
];
const unique = (list: string[]) => expect(new Set(list).size).toBe(list.length);

/** O que a opção dá e tira, sem contar a estima: ela não paga nada. */
const worth = (option: LetterOption) => {
  const total: Record<string, number> = { morale: 0, reveal: 0, weapons: 0 };
  const add = (key: string, amount: number) => (total[key] = (total[key] ?? 0) + amount);
  for (const [key, amount] of Object.entries(option.cost ?? {})) add(key, -amount);
  for (const effect of option.effects) {
    if (effect.type === 'resources') {
      for (const [key, amount] of Object.entries(effect.amounts)) add(key, amount);
    } else if (effect.type === 'morale') add('morale', effect.amount * effect.durationDays);
    else if (effect.type === 'addWeapons') add('weapons', effect.amount);
    else add('reveal', 1);
  }
  return total;
};

describe('as casas vizinhas (v0.7, Fase C)', () => {
  it('quatro casas e um encontro para cada par passam no schema: vinte e seis cartas', () => {
    for (const house of houses) {
      expect(HouseSchema.safeParse(house).error?.issues ?? [], house.id).toEqual([]);
    }
    for (const meeting of meetings) {
      expect(MeetingSchema.safeParse(meeting).error?.issues ?? [], meeting.letter.id).toEqual([]);
    }
    expect(houses.map((house) => house.id)).toEqual(HOUSE_IDS);
    expect(meetings.map((meeting) => meeting.houses)).toEqual(
      HOUSE_IDS.flatMap((a, index) => HOUSE_IDS.slice(index + 1).map((b) => [a, b])),
    );
    expect(letters).toHaveLength(26);
    expect(houseTexts.regard).toHaveLength(2 * houseRules.maxRegard + 1);
  });

  it('nenhum id, título ou frase se repete, nem com as cartas e os Ecos', () => {
    const others = [
      ...councilCards,
      ...namedYears.flatMap((year) => year.cards.map((entry) => entry.card)),
      ...stories,
    ];
    unique([...others, ...letters].map((entry) => entry.id));
    unique([...others, ...letters].map((entry) => entry.title));
    unique(letters.map((letter) => letter.arrival));
    unique(letters.flatMap((letter) => letter.options.map((option) => option.chronicle)));
    for (const letter of letters) unique(letter.options.map((option) => option.label));
  });

  it('nenhum caminho dá prejuízo: só ganho, preço à vista e sempre uma saída de graça', () => {
    for (const { id, options } of letters) {
      expect(
        options.some((option) => option.cost === undefined),
        id,
      ).toBe(true);
      for (const option of options) {
        const spent = Object.values(option.cost ?? {}).reduce((sum, amount) => sum + amount, 0);
        expect(spent, id).toBeLessThanOrEqual(80);
        const { morale, reveal, weapons, ...resources } = worth(option);
        const gains = [morale!, reveal!, weapons!, ...Object.values(resources)];
        expect(
          gains.some((amount) => amount > 0),
          `${id}/${option.id}`,
        ).toBe(true);
        if (option.cost === undefined) expect(Math.min(...gains)).toBeGreaterThanOrEqual(0);
        expect(Math.max(0, ...Object.values(resources)), id).toBeLessThanOrEqual(160);
        for (const effect of option.effects) {
          if (effect.type === 'morale') {
            expect(effect.amount, id).toBeLessThanOrEqual(20);
            expect(effect.durationDays, id).toBeLessThanOrEqual(4);
          }
        }
      }
    }
  });

  it('nenhuma opção é melhor que a vizinha em tudo', () => {
    for (const { id, options } of letters) {
      for (const a of options) {
        for (const b of options.filter((option) => option !== a)) {
          const [left, right] = [worth(a), worth(b)];
          const keys = [...new Set([...Object.keys(left), ...Object.keys(right)])];
          expect(
            keys.every((key) => (left[key] ?? 0) >= (right[key] ?? 0)),
            `${id}: ${a.id} domina ${b.id}`,
          ).toBe(false);
        }
      }
    }
  });

  it('a casa magoada não é castigo: rende e custa como a amiga', () => {
    const best = (letter: Letter) =>
      Math.max(...letter.options.filter((o) => o.cost === undefined).map((o) => worth(o).morale!));
    for (const { warm, cold } of pairs) {
      expect(best(cold), cold.id).toBeGreaterThanOrEqual(best(warm));
      const price = (letter: Letter) =>
        Math.max(...letter.options.flatMap((option) => Object.values(option.cost ?? {})));
      expect(price(cold), cold.id).toBeLessThanOrEqual(price(warm));
    }
  });

  it('toda casa pode ficar amiga ou magoada já na apresentação', () => {
    for (const { id, intro } of houses) {
      const changes = intro.options.map((option) => option.regard?.[id] ?? 0);
      expect(changes, id).toEqual(expect.arrayContaining([1, -1]));
    }
  });

  it('a carta não diz a estação nem quantos anos se passaram desde a outra', () => {
    for (const { id, text, options } of letters) {
      const said = [text, ...options.map((option) => option.hint)].join(' ');
      expect(said, id).not.toMatch(/primavera|verão|outono|inverno|anos depois|ano passado/i);
    }
  });
});

/* O documento que o autor lê sai daqui, e por isso não diverge do conteúdo. */
const names = { food: 'comida', wood: 'madeira', stone: 'pedra', gold: 'ouro', iron: 'ferro' };
const said = (text: string) =>
  text
    .replace('{dia}', '9')
    .replace('{daEstacao}', 'do Outono')
    .replaceAll('{feudo}', 'Pedra Alta');
const nameOf = (id: string) => houses.find((house) => house.id === id)!.name;

function optionText(option: LetterOption): string {
  const parts = Object.entries(option.cost ?? {}).map(
    ([resource, amount]) => `custa ${amount} de ${names[resource as keyof typeof names]}`,
  );
  for (const effect of option.effects) {
    if (effect.type === 'morale') {
      parts.push(`+${effect.amount} de moral por ${effect.durationDays} dias de jogo`);
    } else if (effect.type === 'resources') {
      for (const [resource, amount] of Object.entries(effect.amounts)) {
        parts.push(`+${amount} de ${names[resource as keyof typeof names]}`);
      }
    } else if (effect.type === 'revealDestination') {
      parts.push('mostra um destino novo à Guilda, se ainda houver');
    } else {
      parts.push(`+${effect.amount} armas`);
    }
  }
  for (const [house, change] of Object.entries(option.regard ?? {})) {
    parts.push(`a ${nameOf(house)} se ${change > 0 ? 'agrada' : 'ofende'}`);
  }
  const text = parts.join('; ');
  return `- **${option.label}.** ${text[0]!.toUpperCase()}${text.slice(1)}.
  - A opção diz: ${option.hint}
  - A Crônica conta: ${said(option.chronicle)}`;
}

const letterText = (letter: Letter, heading: string) => `${heading}: ${letter.title}

${letter.text}

A Crônica anuncia: ${said(letter.arrival)}

${letter.options.map(optionText).join('\n')}
`;

const document = () => `# Os textos dos vizinhos

É tudo o que as quatro casas vizinhas dizem ao jogador, na ordem em que aparece. **Aguarda a leitura do autor.**

**Como funciona.** Do Ano 4 em diante chegam duas cartas de vizinho por ano, sem prazo para responder. Primeiro cada
casa se apresenta. Depois vem um aperto dela e, três anos ou mais adiante, a morte de quem escrevia e a chegada de quem
herda. No meio disso, duas casas às vezes brigam e pedem que o feudo julgue.

Cada resposta diz se a casa se agrada ou se ofende. Isso só muda a carta seguinte: a casa amiga manda uma, a magoada
manda outra. Nenhuma casa ataca, rouba ou cobra depois, e quem não responde não perde nada.

São ${letters.length} cartas: 4 apresentações, 8 apertos, 8 heranças e 6 brigas. Uma partida mostra até 16, e a partida
seguinte mostra outras. A ordem das casas é diferente em cada partida; a deste documento é só a da lista. Nos exemplos,
o feudo é Pedra Alta, e o dia escrito serve só para ler a frase inteira.

${houses
  .map(
    (house, index) => `## ${index + 1}. ${house.name}

**Quem escreve.** ${house.elder.name}. No Reino se lê: ${house.elder.about}

**Três anos depois, no Reino:** ${house.elder.aged}

**Quem herda.** ${house.heir.name}. No Reino se lê: ${house.heir.about}

${letterText(house.intro, '### A apresentação')}
${letterText(house.need.warm, '### O aperto, se a casa não está magoada')}
${letterText(house.need.cold, '### O aperto, se a casa está magoada')}
${letterText(house.succession.warm, '### A herança, se a casa não está magoada')}
${letterText(house.succession.cold, '### A herança, se a casa está magoada')}`,
  )
  .join('\n')}
## ${houses.length + 1}. As brigas entre duas casas

Só acontecem enquanto as duas casas ainda são de quem se apresentou. Uma partida mostra até ${houseRules.maxMeetings}, e vêm primeiro as das casas
que o feudo trata de modo mais diferente.

${meetings
  .map(({ houses: [a, b], letter }) => letterText(letter, `### ${nameOf(a)} e ${nameOf(b)}`))
  .join('\n')}
## ${houses.length + 2}. As frases curtas

**No alto da carta:** ${houseTexts.origin.replace('{casa}', nameOf('ford'))} Ou, numa briga: ${houseTexts.originOfTwo
  .replace('{casa}', nameOf('ford'))
  .replace('{outra}', nameOf('steps'))}

**No Reino, da casa mais magoada à mais amiga:**

${houseTexts.regard
  .map((text, index) => {
    const { elder } = houses[index % houses.length]!;
    return `- ${text.replace('{nome}', elder.called ?? elder.name)}`;
  })
  .join('\n')}
`;

it('o documento do autor é o conteúdo (UPDATE_GOLDEN=1 regrava)', async () => {
  await expect(document()).toMatchFileSnapshot(
    '../../../docs/planejamento-v0.7/textos-vizinhos.md',
  );
});
