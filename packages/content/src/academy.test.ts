import { describe, expect, it } from 'vitest';

import { academyEchoes } from './academyEchoes';
import {
  academyRules,
  academyTexts,
  balance,
  buildings,
  chronicleTemplates,
  eveningTales,
  featRules,
  houses,
  LESSON_IDS,
  type Lesson,
  lessons,
  longFeats,
  longFeatTexts,
  SEASON_IDS,
  type SeasonId,
  type StoryOption,
} from './index';
import { LessonSchema } from './schemas';

const unique = (list: readonly string[]) => expect(new Set(list).size).toBe(list.length);
const linesOf = ({ arrival, learned, first, farewell }: Lesson) => [
  arrival,
  learned,
  first,
  farewell,
];

describe('a Academia (v0.7, Fase D)', () => {
  it('cinco lições passam no schema: três do outono e duas do inverno', () => {
    for (const lesson of lessons) {
      expect(LessonSchema.safeParse(lesson).error?.issues ?? [], lesson.id).toEqual([]);
    }
    expect(lessons.map((lesson) => lesson.id)).toEqual(LESSON_IDS);
    const count = (season: SeasonId) => lessons.filter((one) => one.season === season).length;
    expect(SEASON_IDS.map(count)).toEqual([0, 0, 3, 2]);
  });

  it('nada se repete: ids, nomes de gente, títulos e frases', () => {
    unique(lessons.map((lesson) => lesson.label));
    unique(lessons.flatMap(linesOf));
    unique(eveningTales);
    const names = lessons.map((lesson) => lesson.teacher.name);
    unique(names);
    const neighbors = houses.flatMap((house) => [house.elder.name, house.heir.name]).join(' ');
    for (const name of names) expect(neighbors).not.toContain(name);
    expect(eveningTales).toHaveLength(12);
  });

  it('cada lição tem um Eco que cita quem foi embora', () => {
    expect(academyEchoes.flatMap((echo) => echo.readings.map((reading) => reading.mark))).toEqual(
      LESSON_IDS.map((id) => `${id}Left`),
    );
    academyEchoes.forEach((echo, index) => {
      const said = `${echo.title} ${echo.readings[0]!.text}`;
      expect(said, echo.id).toContain(lessons[index]!.teacher.name);
      expect(
        echo.readings[0]!.options.some((option) => option.cost === undefined),
        echo.id,
      ).toBe(true);
    });
  });

  it('o que a frase diz é o que a regra faz', () => {
    const effect = (id: string) => {
      const lesson = lessons.find((one) => one.id === id)!;
      return `${lesson.effect} ${lesson.price}`;
    };
    expect(effect('cellars')).toMatch(/10%.*um nível só.*25%/);
    expect(academyRules.cellars.levelsLost).toBeLessThan(balance.siege.fall.levelsLost);
    expect(effect('commonPot')).toContain('40% menos lenha');
    expect(effect('evenings')).toContain('60 de experiência');
    // Toda lição diz o preço, e nenhuma promete vitória.
    for (const lesson of lessons) {
      expect(lesson.price.length, lesson.id).toBeGreaterThan(20);
      expect(lesson.effect, lesson.id).not.toMatch(/vit[óo]ria|vence/i);
    }
    expect(academyRules.traditionYears).toBe(featRules.customYears);
    expect(featRules.windows).toBe(SEASON_IDS.length);
    expect(buildings.academy).toMatchObject({ maxLevel: 1, requires: { townHall: 3 } });
  });
});

/* O documento que o autor lê sai daqui, e por isso não diverge do conteúdo. */
const seasons: Record<SeasonId, string> = {
  spring: 'primavera',
  summer: 'verão',
  autumn: 'outono',
  winter: 'inverno',
};
const names = { food: 'comida', wood: 'madeira', stone: 'pedra', gold: 'ouro', iron: 'ferro' };
const said = (text: string) =>
  text
    .replaceAll('{dia}', '9')
    .replaceAll('{daEstacao}', 'do Outono')
    .replaceAll('{feudo}', 'Pedra Alta')
    .replaceAll('{rival}', 'Vorgan Sem Trono')
    .replaceAll('{heroi}', 'Edda')
    .replaceAll('{mestre}', 'Leocádia')
    .replaceAll('{licao}', 'Valas e estrepes')
    .replaceAll('{ano}', '2')
    .replaceAll('{feito}', 'Três Invernos');

function optionText(option: StoryOption): string {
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
    } else if (effect.type === 'addWeapons') {
      parts.push(`+${effect.amount} armas`);
    } else {
      parts.push('mostra um destino novo à Guilda, se ainda houver');
    }
  }
  const text = parts.join('; ');
  return `- **${option.label}.** ${text[0]!.toUpperCase()}${text.slice(1)}.
  - A opção diz: ${option.hint}
  - A Crônica conta: ${said(option.chronicle)}`;
}

const document = () => `# Os textos da Academia e dos Feitos longos

É tudo o que a Academia diz ao jogador, e as frases dos oito Feitos novos. **Aguarda a leitura do autor.**

**Como funciona.** Do Ano 2 em diante, com o Salão no nível 3, o feudo pode erguer a Academia. Uma pessoa chega, ensina
durante ${academyRules.lessonDays} dias de jogo, e o que ela ensinou vira costume: uma regra do feudo que muda e fica assim até ser trocada. São
quatro lugares, um por estação. Só há lições para o outono e o inverno; as outras duas janelas esperam.

No ritmo Rápido cabe uma lição por ano; nos outros, duas. A primeira custa ${academyRules.gold[0]} de ouro e cada uma custa mais que a anterior, até
${academyRules.gold.at(-1)}. Aprender de novo custa metade. Trocar manda embora quem ensinou o costume antigo, e no ano seguinte chega uma
história sobre o que essa pessoa deixou. Não escolher nada não custa nada.

Nos exemplos, o feudo é Pedra Alta, e o dia escrito serve só para ler a frase inteira.

${lessons
  .map((lesson, index) => {
    const [reading] = academyEchoes[index]!.readings;
    return `## ${index + 1}. ${lesson.label} (${seasons[lesson.season]})

**Quem ensina.** ${lesson.teacher.name}. ${lesson.teacher.about}

**O que muda.** ${lesson.effect}

**O preço.** ${lesson.price}

**Na boca do povo.** ${lesson.saying}

**Na Crônica:**

- A chegada: ${said(lesson.arrival)}
- O fim da lição: ${said(lesson.learned)}
- A primeira vez que o costume age: ${said(lesson.first)}
- A despedida, quando é trocado: ${said(lesson.farewell)}

**A história do ano seguinte: ${academyEchoes[index]!.title}**

${reading!.text}

A Crônica anuncia: ${said(reading!.arrival)}

${reading!.options.map(optionText).join('\n')}
`;
  })
  .join('\n')}
## ${lessons.length + 1}. As histórias dos serões

Com o costume dos Serões, a Crônica guarda uma por inverno, nesta ordem.

${eveningTales.map((tale, index) => `${index + 1}. ${said(tale)}`).join('\n')}

## ${lessons.length + 2}. As frases curtas da Academia

- **A casa, por erguer:** ${academyTexts.unbuilt}
- **A casa, de pé:** ${academyTexts.description}
- **Em Hoje, sem a casa:** ${academyTexts.reminderUnbuilt}
- **Em Hoje, com a casa:** ${academyTexts.reminder}
- **Durante a lição:** ${said(academyTexts.underway)}
- **As janelas:** ${SEASON_IDS.map((season) => academyTexts.windows[season]).join(', ')}.
- **Janela vazia:** ${academyTexts.empty}
- **Janela sem lições ainda:** ${academyTexts.notYet}
- **Costume novo:** ${said(academyTexts.custom)}
- **Depois de ${academyRules.traditionYears} viradas de ano:** ${said(academyTexts.tradition)}
- **Antes de trocar:** ${said(academyTexts.replaces)}
- **Antes de trocar uma tradição:** ${said(academyTexts.replacesTradition)}
- **Quem volta a ensinar:** ${said(academyTexts.back)}
- **Fim da lição repetida:** ${said(academyTexts.relearned)}
- **Lição interrompida:** ${said(academyTexts.cancelled)}
- **Fogueiras com o Voto da Horda astuta:** ${academyTexts.suspended}
- **Fogueiras com esse Voto já escolhido para o ano seguinte:** ${academyTexts.suspendedNext}
- **Fogueiras que chegam depois de a Horda se preparar:** ${academyTexts.nextAutumn}
- **Panela com o Manto do Inverno:** ${academyTexts.cloak}
- **Serões escolhidos com o inverno já começado:** ${academyTexts.nextWinter}
- **Milícia, com os Porões:** ${academyTexts.militia}
- **Relatório da batalha, com as Valas:** ${academyTexts.ditchesReport}

**Quando a ordem não pode ser cumprida:**

${Object.values(academyTexts.errors)
  .map((text) => `- ${said(text)}`)
  .join('\n')}

## ${lessons.length + 3}. Os oito Feitos longos

Contam anos, não dão ponto e saem uma vez por partida. O que a partida já tinha feito antes vale. Numa partida antiga,
os que já estavam feitos saem juntos, em uma linha só.

${longFeats
  .map(
    (feat) => `- **${feat.label}.** ${feat.description}
  - Na coleção: ${feat.phrase}${'chronicle' in feat ? `\n  - Na Crônica: ${said(feat.chronicle)}` : ''}`,
  )
  .join('\n')}

**Três Vezes de Pé** só aparece na lista depois da segunda Queda. **As Quatro Janelas** só aparece quando houver lições
para as quatro estações.

**Palavra de Senhor, numa partida antiga:** ${said(longFeatTexts.since.replace('{descricao}', longFeats[5].description))}

**A linha da partida antiga:** ${said(chronicleTemplates.featsRemembered)}
`;

it('o documento do autor é o conteúdo (UPDATE_GOLDEN=1 regrava)', async () => {
  await expect(document()).toMatchFileSnapshot(
    '../../../docs/planejamento-v0.7/textos-academia.md',
  );
});
