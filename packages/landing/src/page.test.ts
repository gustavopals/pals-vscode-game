import {
  bellSheets,
  bondMoments,
  buildings,
  chronicleTemplates,
  councilCards,
  expeditionModels,
  expeditionOutcomes,
  feats,
  longFeats,
  heroClasses,
  heroTraits,
  houses,
  houseTexts,
  meetings,
  namedYears,
  namedHeroes,
  omenTexts,
  postNames,
  promises,
  promiseTexts,
  siegeTexts,
  stories,
  units,
  unitTexts,
  warlords,
  yearChronicleTexts,
} from '@lotg/content';
import { describe, expect, it } from 'vitest';

import health from '../../../.github/workflows/health.yml?raw';
import smoke from '../../../scripts/landing-smoke.sh?raw';
import { GAME_ICONS } from '../../web/src/art/gameIcons';
import siegeScene from '../../web/src/ui/siegeScene.ts?raw';
import notFoundHtml from '../404.html?raw';
import indexHtml from '../index.html?raw';

/**
 * As páginas são HTML escrito à mão: estes testes leem o texto delas, sem DOM, e conferem o
 * que não pode se perder em uma edição: a política de conteúdo, o destino do botão, e que a
 * página só diz do jogo o que o jogo diz de si.
 */

const pages = { 'index.html': indexHtml, '404.html': notFoundHtml };

const tags = (html: string, name: string): string[] =>
  html.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];
const attribute = (tag: string, name: string): string | null =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
/** O texto visível, sem marcação e com os espaços de quebra de linha reduzidos a um. */
const text = (html: string): string =>
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
/** As opções de uma carta ou de uma encruzilhada, como pares [rótulo, pista]. */
const optionsOf = (fragment: string): string[][] =>
  [
    ...fragment.matchAll(
      /<span class="option-label">([\s\S]*?)<\/span>\s*<span class="option-hint"\s*>([\s\S]*?)<\/span\s*>/g,
    ),
  ].map((match) => [text(match[1] ?? '').trim(), text(match[2] ?? '').trim()]);
/** A frase do jogo como expressão em que cada marcador (`{feudo}`, `${...}`) aceita qualquer valor. */
const asPattern = (template: string): RegExp =>
  new RegExp(
    `^${template
      .split(/\$?\{[^}]+\}/)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('.+')}$`,
  );
/** O texto de cada `<li>` da lista com a classe dada. */
const itemsOf = (html: string, className: string): string[] =>
  (
    new RegExp(`<ul class="${className}">([\\s\\S]*?)</ul>`)
      .exec(html)?.[1]
      ?.match(/<li\b[^>]*>[\s\S]*?<\/li>/g) ?? []
  ).map((item) => text(item).trim());

describe.each(Object.entries(pages))('%s', (_name, html) => {
  it('está em português do Brasil e tem um único título principal', () => {
    expect(html).toMatch(/<html lang="pt-BR">/);
    expect(tags(html, 'h1')).toHaveLength(1);
  });

  it('tem política de conteúdo estrita: só esta origem, nada embutido, nada de fora', () => {
    const csp = tags(html, 'meta')
      .filter((tag) => attribute(tag, 'http-equiv') === 'Content-Security-Policy')
      .map((tag) => attribute(tag, 'content'));
    expect(csp).toHaveLength(1);
    const policy = csp[0] ?? '';
    expect(policy).toContain("default-src 'none'");
    for (const directive of ['script-src', 'style-src', 'img-src', 'font-src']) {
      expect(policy).toContain(`${directive} 'self';`);
    }
    expect(policy).not.toMatch(/unsafe-inline|unsafe-eval|https?:|data:|\*/);
  });

  it('não tem estilo nem script embutido', () => {
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/<style\b/);
    expect(html).not.toMatch(/\son[a-z]+="/);
    for (const script of tags(html, 'script')) {
      expect(attribute(script, 'src')).toMatch(/^\/src\//);
      expect(attribute(script, 'type')).toBe('module');
    }
    // Um <script> com conteúdo seria barrado pela política; aqui ele nem chega a existir.
    expect(html).not.toMatch(/<script\b[^>]*>\s*[^<\s]/);
  });

  it('não escreve endereço nenhum: os de fora entram pelos marcadores do build', () => {
    expect(html).not.toMatch(/https?:\/\//);
    const markers = new Set(html.match(/%[A-Z][A-Z_]*%/g) ?? []);
    for (const marker of markers) expect(['%GAME_URL%', '%SITE_URL%']).toContain(marker);
  });

  it('toda imagem tem texto alternativo e tamanho declarado', () => {
    const images = tags(html, 'img');
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(attribute(image, 'alt'), image).not.toBeNull();
      expect(attribute(image, 'width'), image).toMatch(/^\d+$/);
      expect(attribute(image, 'height'), image).toMatch(/^\d+$/);
    }
  });

  it('o botão "Jogar agora" leva ao jogo', () => {
    // O Prettier pode quebrar a linha dentro da marca de fechamento: `</a\n>`.
    const links = html.match(/<a\b[^>]*>[\s\S]*?<\/a\s*>/g) ?? [];
    const play = links.filter((link) => text(link).trim() === 'Jogar agora');
    expect(play.length).toBeGreaterThan(0);
    for (const link of play) expect(link).toMatch(/\shref="%GAME_URL%"/);
    // E nada mais aponta para o jogo com outro nome.
    const toGame = links.filter((link) => /%GAME_URL%/.test(link));
    expect(toGame).toEqual(play);
  });

  it('não usa o nome de nenhum editor de código', () => {
    expect(html).not.toMatch(/Visual Studio Code|VS ?Code|VSCode/i);
  });
});

describe('index.html', () => {
  const html = indexHtml;
  const prose = text(html);

  it('o título da aba não é o do jogo (o monitor de saúde distingue os dois sites)', () => {
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
    expect(title).toMatch(/^Lords of the Guild: /);
    expect(title).not.toBe('Lords of the Guild');
  });

  it('o monitor de saúde e a verificação de fumaça procuram exatamente esse título', () => {
    const title = /<title>[^<]*<\/title>/.exec(html)?.[0] ?? '';
    expect(health).toContain(`grep --quiet '${title}'`);
    expect(smoke).toContain(`'${title}'`);
  });

  it('abre com o aviso do inverno, e diz ali mesmo que não há cadastro', () => {
    const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '';
    expect(text(h1).trim()).toBe('O inverno vem aí. E traz catapulta.');
    const opening = html.slice(html.indexOf('class="opening"'), html.indexOf('class="year"'));
    expect(text(opening)).toMatch(/Jogar agora\s+Sem cadastro/);
  });

  it('abre com uma captura real do jogo, e só ela não espera a rolagem', () => {
    // A abertura mostra o verão; as outras estações ficam guardadas até alguém pedir.
    const eager = tags(html, 'img').filter(
      (image) => attribute(image, 'alt') !== '' && attribute(image, 'loading') !== 'lazy',
    );
    expect(eager.map((image) => attribute(image, 'src'))).toEqual([
      '/src/assets/jogo-panorama-verao.webp',
    ]);
    expect(html).toMatch(/data-view="summer">/);
    // Toda captura diz que é captura; o que é desenho solto do jogo diz que é desenho do jogo.
    for (const image of tags(html, 'img')) {
      const source = attribute(image, 'src') ?? '';
      const alt = attribute(image, 'alt') ?? '';
      if (/\/jogo-icones/.test(source)) expect(alt).toMatch(/^Desenhos do jogo:/);
      else if (/\/jogo-/.test(source)) expect(alt, source).toMatch(/^Captura real/);
      // Nenhuma pintura conceitual: se uma voltar, volta com a legenda de IA (veja o cólofon).
      else expect(source).toMatch(/^\/(icon|favicon|src\/assets\/(icon|marca))/);
    }
  });

  it('tem o botão na faixa do alto, na abertura e no fecho', () => {
    expect(html.match(/href="%GAME_URL%"/g)).toHaveLength(3);
    expect(html).toMatch(/class="topbar-cta" href="%GAME_URL%"/);
  });

  it('a prévia do link tem título, descrição e imagem com endereço completo', () => {
    const meta = (property: string) =>
      attribute(
        tags(html, 'meta').find((tag) => attribute(tag, 'property') === property) ?? '',
        'content',
      );
    expect(meta('og:title')).toBe('O inverno vem aí. E traz catapulta.');
    expect(meta('og:description')).toMatch(/Cerco do Inverno/);
    expect(meta('og:url')).toBe('%SITE_URL%/');
    expect(meta('og:image')).toBe('%SITE_URL%/og.png');
    expect(html).toMatch(/<link rel="canonical" href="%SITE_URL%\/" \/>/);
  });

  it('o ano tem quatro estações, na ordem, cada uma com a âncora que a faixa do alto aponta', () => {
    const sections = tags(html, 'section').filter((tag) => attribute(tag, 'data-season') !== null);
    expect(sections.map((tag) => [attribute(tag, 'id'), attribute(tag, 'data-season')])).toEqual([
      ['primavera', 'spring'],
      ['verao', 'summer'],
      ['outono', 'autumn'],
      ['inverno', 'winter'],
    ]);
    // A faixa do alto leva às quatro, e o script acha a estação de cada ligação.
    const anchors = ['#primavera', '#verao', '#outono', '#inverno'];
    const hrefs = tags(html, 'a').map((tag) => attribute(tag, 'href'));
    for (const anchor of anchors) {
      expect(hrefs.filter((href) => href === anchor)).toHaveLength(1);
    }
    expect(
      tags(html, 'a')
        .map((tag) => attribute(tag, 'data-season-link'))
        .filter((season) => season !== null),
    ).toEqual(sections.map((tag) => attribute(tag, 'data-season')));
  });

  it('a hierarquia dos títulos não pula nível', () => {
    const levels = (html.match(/<h[1-6]\b/g) ?? []).map((tag) => Number(tag[2]));
    expect(levels[0]).toBe(1);
    levels.reduce((previous, level) => {
      expect(level - previous).toBeLessThanOrEqual(1);
      return level;
    });
  });

  describe('só diz do jogo o que o jogo diz de si', () => {
    /** O texto de cada `<p>` de um trecho de HTML, sem marcação. */
    const paragraphs = (fragment: string): string[] =>
      (fragment.match(/<p\b[^>]*>[\s\S]*?<\/p>/g) ?? []).map((line) => text(line).trim());

    it('toda linha da Crônica citada, em qualquer estação, é uma frase do conteúdo do jogo', () => {
      const quotes =
        html.match(/<blockquote class="chronicle-lines">[\s\S]*?<\/blockquote>/g) ?? [];
      const lines = quotes.flatMap(paragraphs);
      expect(lines.length).toBeGreaterThanOrEqual(7);

      // As frases gerais e as que cada resposta, lembrança e história entre heróis escreve.
      const patterns = [
        ...Object.values(chronicleTemplates),
        ...councilCards.flatMap((card) => card.options.map((option) => option.chronicle)),
        ...stories.flatMap((story) => story.readings.map((reading) => reading.arrival)),
        ...Object.values(bondMoments).flatMap((moment) =>
          moment.options.map((option) => option.chronicle),
        ),
        ...namedYears.map((year) => year.chronicle),
        ...meetings.flatMap(({ letter }) => letter.options.map((option) => option.chronicle)),
      ].map(asPattern);
      for (const line of lines) {
        expect(
          patterns.some((pattern) => pattern.test(line)),
          `"${line}" não é uma frase da Crônica`,
        ).toBe(true);
      }
    });

    it('cada resposta da carta mostra o que o jogo escreve por ela, na hora e anos depois', () => {
      const card = councilCards.find((item) => item.id === 'woundedStranger');
      const story = stories.find((item) => item.id === 'oldWound');
      const replies = [
        { name: 'shelter', index: 0, mark: 'eddaSheltered' },
        { name: 'tend', index: 1, mark: 'eddaTended' },
      ];
      for (const { name, index, mark } of replies) {
        // As opções da página têm a ordem das do jogo (conferida no teste da carta).
        const reply =
          new RegExp(`data-reply="${name}">([\\s\\S]*?)</blockquote>\\s*</div>`).exec(html)?.[1] ??
          '';
        const lines = paragraphs(
          (`${reply}</blockquote>`.match(/<blockquote[\s\S]*?<\/blockquote>/g) ?? []).join(' '),
        );
        const later = story?.readings.find((reading) => reading.mark === mark)?.arrival ?? '';
        expect(lines, name).toHaveLength(2);
        expect(lines[0]).toMatch(asPattern(card?.options[index]?.chronicle ?? ''));
        expect(lines[1]).toMatch(asPattern(later));
      }
      const shown = /<div class="card" data-card>([\s\S]*?)<\/article>/.exec(html)?.[1] ?? '';
      expect([...shown.matchAll(/data-option="(\w+)"/g)].map((match) => match[1])).toEqual(
        replies.map((reply) => reply.name),
      );
    });

    describe('depois do primeiro inverno', () => {
      const after = html.slice(
        html.indexOf('<section class="after"'),
        html.indexOf('class="dawn"'),
      );
      /** O texto do primeiro elemento com a classe, em um trecho. */
      const first = (fragment: string, className: string) =>
        text(
          new RegExp(`<(\\w+) class="${className}"[^>]*>([\\s\\S]*?)</\\1\\s*>`).exec(
            fragment,
          )?.[2] ?? '',
        ).trim();

      it('vem entre o Inverno e o fecho, com a promessa do que já existe', () => {
        expect(html.indexOf('id="inverno"')).toBeLessThan(html.indexOf('id="depois"'));
        expect(after).toContain('id="depois"');
        expect(prose).not.toMatch(/Academia/i);
      });

      it('do Sino só se lê a primeira folha, sem palpite, final nem conta de folhas', () => {
        const leaf = /<article class="leaf" data-card>([\s\S]*?)<\/article>/.exec(after)?.[1] ?? '';
        const [sheet, ...later] = bellSheets;
        expect(first(leaf, 'leaf-from')).toBe(sheet?.from);
        expect(first(leaf, 'card-title')).toBe(sheet?.title);
        expect(first(leaf, 'card-text')).toBe(sheet?.readings[0]?.text);
        expect(
          [...leaf.matchAll(/<span class="option-label">([^<]*)</g)].map((match) => match[1]),
        ).toEqual(sheet?.notes.map((note) => note.label));
        expect(
          paragraphs(leaf.slice(leaf.indexOf('leaf-margin'))).map((line) =>
            line.replace(/^Na margem:\s*/, ''),
          ),
        ).toEqual(sheet?.notes.map((note) => note.margin));
        // O mistério é do jogo: nem as outras folhas, nem quantas são, nem as três explicações.
        for (const { title } of later) expect(prose).not.toContain(title);
        expect(text(after)).not.toMatch(
          /(\d+|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze) folhas/i,
        );
        expect(text(after)).not.toMatch(/mestre de obras|cozinheira|tesoureiro|roubado|promessa/i);
      });

      it('cada ano mostrado tem o nome, o sinal e a frase do jogo', () => {
        const shown = after.match(/<li class="named-year"[\s\S]*?<\/li>/g) ?? [];
        expect(shown).toHaveLength(4);
        shown.forEach((item, index) => {
          const year = namedYears.find((entry) => entry.id === attribute(item, 'data-year'));
          expect(first(item, 'year-title')).toBe(year?.title);
          expect(first(item, 'sign-line')).toBe(year?.sign.text);
          expect(first(item, 'chronicle-lines')).toBe(
            year?.chronicle.replace('{feudo}', 'Pedra Alta').replace('{ano}', String(index + 3)),
          );
          expect(item).toContain(`o emblema do ${year?.title}`);
          expect(item).toContain(`/src/assets/jogo-ano-${year?.id}.webp`);
        });
        // A página diz que há outros.
        expect(namedYears.length).toBeGreaterThan(shown.length);
      });

      it('os vizinhos são os do jogo, e a briga é a carta, palavra por palavra', () => {
        expect(houses).toHaveLength(4);
        for (const { elder } of houses) {
          expect(text(after)).toContain(`${elder.name} `);
          expect(text(after)).toContain(elder.about);
        }
        const court =
          /<article class="court" data-card>([\s\S]*?)<\/article>/.exec(after)?.[1] ?? '';
        const letter = meetings.find((entry) => entry.letter.id === 'meetFordSteps')?.letter;
        expect(first(court, 'card-title')).toBe(letter?.title);
        expect(first(court, 'card-text')).toBe(letter?.text);
        // No meio fica a sopa, entre um e outro.
        const order = ['her', 'soup', 'him'];
        const options = order.map((id) => letter?.options.find((option) => option.id === id));
        expect([...court.matchAll(/data-option="(\w+)"/g)].map((match) => match[1])).toEqual(order);
        expect(optionsOf(court)).toEqual(options.map((option) => [option?.label, option?.hint]));
        for (const option of options) {
          const reply =
            new RegExp(`data-reply="${option?.id}">([\\s\\S]*?)</blockquote>`).exec(court)?.[1] ??
            '';
          expect(paragraphs(reply)).toHaveLength(1);
          expect(paragraphs(reply)[0]).toMatch(asPattern(option?.chronicle ?? ''));
          expect(itemsOf(reply, 'regard')).toEqual(
            (['ford', 'steps'] as const).map((id) => {
              const name = houses.find((house) => house.id === id)?.name ?? '';
              const pleased = (option?.regard?.[id] ?? 0) > 0;
              const line = houseTexts[pleased ? 'pleased' : 'offended'].replace('{casa}', name);
              return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
            }),
          );
        }
      });
    });

    it('a carta do Conselho mostrada é a "Estrangeira ferida", palavra por palavra', () => {
      const card = /<div class="card" data-card>([\s\S]*?)<\/article>/.exec(html)?.[1] ?? '';
      const def = councilCards.find((item) => item.id === 'woundedStranger');
      expect(def).toBeDefined();
      expect(text(/<p class="card-title">([^<]*)<\/p>/.exec(card)?.[1] ?? '').trim()).toBe(
        def?.title,
      );
      expect(
        paragraphs(/<blockquote class="card-text">([\s\S]*?)<\/blockquote>/.exec(card)?.[1] ?? ''),
      ).toEqual([def?.text]);
      expect(optionsOf(card)).toEqual(
        def?.options.map((option) => [option.label, option.hint ?? '']),
      );
    });

    it('o tamanho do baralho do Conselho é o do jogo', () => {
      const count = /<span data-council-count>(\d+)<\/span>/.exec(html)?.[1];
      expect(Number(count)).toBe(councilCards.length);
    });

    it('a encruzilhada mostrada é uma captura real da aba Guilda, e diz o que mostra', () => {
      const sheet =
        /<figure class="shot shot-crossroads">([\s\S]*?)<\/figure>/.exec(html)?.[1] ?? '';
      const image = tags(sheet, 'img')[0] ?? '';
      expect(attribute(image, 'src')).toBe('/src/assets/jogo-encruzilhada.webp');
      expect(attribute(image, 'alt')).toMatch(/^Captura real do jogo, na aba Guilda:/);
      const forest = expeditionModels.find((model) => model.id === 'oldForest');
      const fork = Object.values(forest?.variants[0]?.nodes ?? {}).find(
        (node) => node.kind === 'crossroads',
      );
      expect(fork?.kind).toBe('crossroads');
      // A captura é da encruzilhada da Floresta Antiga, e a legenda e o texto alternativo dizem isso.
      expect(forest?.label).toBe('Floresta Antiga');
      expect(text(sheet)).toContain('a encruzilhada da Floresta Antiga');
    });

    it('os desfechos de uma prova são os do jogo', () => {
      expect(itemsOf(html, 'outcomes')).toEqual(
        (['full', 'success', 'setback', 'disaster'] as const).map(
          (outcome) => expeditionOutcomes[outcome].label,
        ),
      );
    });

    it('os ícones contados são os que o jogo tem', () => {
      const count = /<span data-icon-count>(\d+)<\/span>/.exec(html)?.[1];
      expect(Number(count)).toBe(Object.keys(GAME_ICONS).length);
    });

    it('as Promessas do Ano citadas são do jogo, cada uma com o título que ela dá', () => {
      const shown = [
        ...html.matchAll(
          /<span class="promise-label">([^<]*)<\/span>\s*<span class="promise-title">([^<]*)<\/span>/g,
        ),
      ].map((match) => [match[1], match[2]]);
      expect(shown).toEqual(promises.slice(0, 3).map(({ label, title }) => [label, title]));
      expect(prose).toContain(promiseTexts.name);
    });

    it('as três falas do rival são as do jogo, para o Cerco que terminou daquele jeito', () => {
      const shown = [...html.matchAll(/<dt>([^<]*)<\/dt>\s*<dd>("[^<]*")<\/dd>/g)].map((match) => [
        match[1],
        text(match[2] ?? '').trim(),
      ]);
      expect(shown.map(([when]) => when)).toEqual([
        'Se o seu feudo caiu',
        'Se você venceu',
        'Se a muralha nem abriu',
      ]);
      expect(warlords.speech.fall).toContain(shown[0]?.[1]);
      expect(warlords.speech.victory).toContain(shown[1]?.[1]);
      expect(warlords.speech.glorious).toContain(shown[2]?.[1]);
    });

    it('as fichas dos heróis dizem a classe e o traço do jogo, com a frase do traço', () => {
      const sheets = html.match(/<li class="sheet">[\s\S]*?<\/li>/g) ?? [];
      const shown = sheets.map((sheet) => ({
        name: text(/<p class="sheet-name">([^<]*)<\/p>/.exec(sheet)?.[1] ?? '').trim(),
        line: text(/<p class="sheet-class">([^<]*)<\/p>/.exec(sheet)?.[1] ?? '').trim(),
        trait: paragraphs(sheet).at(-1),
      }));
      // A página mostra os dois heróis da carta da estrangeira; os heróis com nome que vieram
      // depois não precisam estar nela, mas quem estiver tem de dizer o que o jogo diz.
      expect(shown.map((sheet) => sheet.name)).toEqual(['Edda', 'Rolf']);
      const expected = Object.values(namedHeroes)
        .filter((hero) => shown.some((sheet) => sheet.name === hero.name))
        .map((hero) => {
          const heroClass = heroClasses[hero.classId];
          const trait = heroTraits[hero.traits[0] ?? 'loyal'];
          const feminine = hero.gender === 'f';
          return {
            name: hero.name,
            line: `${feminine ? heroClass.labelFeminine : heroClass.label} · ${
              feminine ? trait.labelFeminine : trait.label
            }`,
            trait: trait.text,
          };
        });
      expect(shown).toEqual(expected);
    });

    it('as tropas são as cinco do Quartel, e quem vence quem é o que o jogo diz', () => {
      expect(itemsOf(html, 'units')).toEqual(
        Object.values(units).map((unit) => {
          const rule =
            unit.counters === null
              ? unitTexts.neutral
              : unitTexts.counters.replace('{unidade}', `o ${units[unit.counters].label}`);
          return `${unit.label} ${rule}`;
        }),
      );
    });

    it('os presságios citados são presságios vagos do jogo, palavra por palavra', () => {
      const omens = paragraphs(
        /<blockquote class="omen-lines">([\s\S]*?)<\/blockquote>/.exec(html)?.[1] ?? '',
      );
      expect(omens).toHaveLength(3);
      const vague: readonly string[] = Object.values(omenTexts.vague);
      for (const omen of omens) expect(vague).toContain(omen);
    });

    it('as três ondas, os três fins do Cerco e os Feitos são os do jogo', () => {
      const waves = (
        /<ol class="waves">([\s\S]*?)<\/ol>/.exec(html)?.[1]?.match(/<li>[\s\S]*?<\/li>/g) ?? []
      ).map((item) => text(item).trim());
      expect(waves).toEqual(Object.values(siegeTexts.waves));
      expect(itemsOf(html, 'endings')).toEqual([
        yearChronicleTexts.siegeResults.glorious,
        yearChronicleTexts.siegeResults.victory,
        yearChronicleTexts.siegeResults.fall,
      ]);
      // Os rumores são surpresa: a página não os conta.
      // Os Feitos longos só aparecem no Ano 2: entram na página quando a versão deles sair.
      const long = new Set<string>(longFeats.map((feat) => feat.id));
      const known = feats.filter(
        (feat) => !long.has(feat.id) && !('visibility' in feat && feat.visibility === 'rumor'),
      );
      expect(itemsOf(html, 'feats')).toEqual(known.map((feat) => feat.label));
    });

    it('os sete momentos do Cerco trazem a legenda que o jogo escreve embaixo da cena', () => {
      const moments = [
        ...html.matchAll(
          /data-moment="(\w+)">([\s\S]*?)<figcaption class="moment-line">([\s\S]*?)<\/figcaption>/g,
        ),
      ];
      expect(moments.map((match) => match[1])).toEqual([
        'before',
        'sighted',
        'beasts',
        'longNight',
        'victory',
        'slain',
        'fall',
      ]);
      const caption = siegeScene.slice(siegeScene.indexOf('export function siegeCaption'));
      for (const [, moment = '', picture = '', line = ''] of moments) {
        // O trecho da função que escreve a legenda daquele momento, com os modelos dela.
        const block =
          new RegExp(`case '${moment}':([\\s\\S]*?)(?=\\n    case '|\\n  \\}\\n\\})`).exec(
            caption,
          )?.[1] ?? '';
        const templates = [...block.matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? '');
        expect(templates.length, moment).toBeGreaterThan(0);
        const said = text(line).trim();
        expect(
          templates.some((template) => asPattern(template).test(said)),
          `"${said}" não é a legenda de ${moment}`,
        ).toBe(true);
        const image = tags(picture, 'img')[0] ?? '';
        expect(attribute(image, 'src')).toBe(`/src/assets/jogo-cerco-${moment}.webp`);
        expect(attribute(image, 'alt')).toMatch(/^Captura real do jogo, na aba Exército\./);
        expect(picture).toContain(`/src/assets/jogo-cerco-${moment}-estreito.webp`);
      }
      // O estado da muralha, que entra no meio de duas legendas, também é frase do jogo.
      expect(siegeScene).toContain('`A muralha está rachada ${list(cracks)}.`');
      expect(prose.match(/A muralha está rachada na ala esquerda/g)).toHaveLength(2);
      // Todo botão do Cerco leva a um momento que existe.
      const names = moments.map((match) => match[1]);
      for (const match of html.matchAll(/data-go="(\w+)"/g)) expect(names).toContain(match[1]);
    });

    it('as capturas mostram o que o texto diz: a carta, a lembrança, os heróis, o mapa, o rival', () => {
      const alt = (name: string) =>
        attribute(
          tags(html, 'img').find(
            (image) => attribute(image, 'src') === `/src/assets/${name}.webp`,
          ) ?? '',
          'alt',
        ) ?? '';
      const card = councilCards.find((item) => item.id === 'springNews');
      expect(card?.options).toHaveLength(3);
      expect(alt('jogo-carta')).toContain(`a carta “${card?.title}”`);
      // A lembrança mostrada é a de quem acolheu a estrangeira da carta que se responde antes dela.
      const story = stories.find((entry) => entry.id === 'oldWound');
      expect(alt('jogo-lembranca')).toContain(`a lembrança “${story?.title}”`);
      expect(html.indexOf('jogo-lembranca.webp')).toBeGreaterThan(html.indexOf('data-card'));
      // E a promessa de nunca cobrar vale para todas: há sempre uma resposta sem custo.
      for (const { readings } of stories) {
        for (const { options } of readings) {
          expect(options.some((option) => option.cost === undefined)).toBe(true);
        }
      }
      expect(alt('jogo-laco')).toContain(`a história “${bondMoments.sour.title}”`);
      // Uma pessoa de cada classe, com o nome da classe no gênero dela.
      const classes = [...html.matchAll(/<p class="sheet-class">([^<·]*)/g)].map((match) =>
        match[1]?.trim(),
      );
      expect(classes).toEqual([
        heroClasses.warrior.labelFeminine,
        heroClasses.archer.label,
        heroClasses.mage.labelFeminine,
        heroClasses.cleric.label,
      ]);
      expect(Object.keys(heroClasses)).toHaveLength(4);
      expect(postNames.suggestions.flat()).toContain('Vigia do Corvo');
      expect(alt('jogo-mapa')).toContain('Vigia do Corvo');
      for (const [season, label] of [
        ['primavera', 'primavera'],
        ['verao', 'verão'],
        ['outono', 'outono'],
        ['inverno', 'Cerco'],
      ] as const) {
        expect(alt(`jogo-panorama-${season}`)).toContain(label);
      }
      const rival = /estandarte vermelho de ([^,]+),/.exec(alt('jogo-estandarte'))?.[1] ?? '';
      const [name = '', ...epithet] = rival.split(' ');
      expect(warlords.names).toContain(name);
      expect(warlords.epithets).toContain(epithet.join(' '));
      expect(prose).toContain(`${rival} manda lembranças.`);
      expect(alt('jogo-quadros')).toContain('quatro quadros');
    });

    it('a Crônica citada não traz viradas de dia (ADR 0007)', () => {
      // Só nas citações da Crônica: a legenda do Cerco diz "Amanheceu." porque a cena é essa.
      for (const quote of html.match(/<blockquote[\s\S]*?<\/blockquote>/g) ?? []) {
        expect(text(quote)).not.toMatch(/Amanhece/);
      }
    });

    it('os edifícios citados existem no jogo, com o mesmo nome', () => {
      const labels = Object.values(buildings).map((building) => building.label);
      for (const name of ['Taverna', 'Mercado', 'Torre de Vigia', 'Ferreiro', 'Quartel']) {
        expect(labels).toContain(name);
        expect(prose).toContain(name);
      }
    });

    it('não promete duração de dia, estação ou ano: o ritmo é do servidor (ADR 0011)', () => {
      expect(prose).not.toMatch(/cada semana/i);
      expect(prose).not.toMatch(/semana[^.]*\bano\b/i);
      expect(prose).not.toMatch(/\b\d+\s*(horas?|h)\b[^.]*\b(dia|ano|estação) de jogo/i);
      expect(prose).not.toMatch(/\b(dura|leva|demora)\b[^.]*\b(horas?|dias? reais|semanas?)\b/i);
    });

    it('não fala em preço, em jogar com outras pessoas nem em entrar com o GitHub', () => {
      // A margem do caderno e a briga dos vizinhos falam em pagar botas e dívidas: são citações do
      // jogo, conferidas palavra por palavra acima. O resto da página não fala em pagar nada.
      const own = text(
        html.replace(/<article class="(leaf|court)" data-card>[\s\S]*?<\/article>/g, ' '),
      );
      expect(own).not.toBe(prose);
      expect(own).not.toMatch(/gr[áa]tis|gratuit|de graça|pag(ue|ar|amento)/i);
      expect(prose).not.toMatch(/multiplayer|multijogador|com amigos|aliança|ranking/i);
      expect(prose).not.toMatch(/github/i);
    });

    it('não usa pintura conceitual, dá os créditos e não promete o que não existe', () => {
      // A página mostra só o jogo. Uma pintura que volte precisa dizer "Arte conceitual, gerada por IA".
      expect(html).not.toMatch(/pedra-alta-estacoes/);
      expect(prose).toMatch(/As imagens desta página são capturas e desenhos do jogo/);
      // As capturas reproduzem os ícones do app, que pedem crédito (CC BY 4.0).
      expect(prose).toMatch(/Codicons \(licença CC BY 4\.0\)/);
      // A guerra e o Cerco saíram do horizonte com a v0.4; relíquias, Legado, mapa desenhado,
      // postos avançados e Temporadas, com a v0.5. Hoje não há nada prometido.
      expect(prose).toMatch(/O que esta página descreve já está lá, e já dá trabalho\./);
      expect(prose).not.toMatch(/No horizonte|ainda não se joga/i);
      expect(prose).toMatch(/não é afiliado a nenhum editor de código/);
    });
  });
});

describe('404.html', () => {
  it('não entra em buscadores e oferece o caminho de volta', () => {
    expect(notFoundHtml).toMatch(/<meta name="robots" content="noindex" \/>/);
    expect(notFoundHtml).toMatch(/<a class="cta" href="\/">Voltar ao começo<\/a>/);
  });

  it('só usa endereços absolutos da própria origem: a página é servida em qualquer caminho', () => {
    const urls = [...notFoundHtml.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((match) => match[1]);
    for (const url of urls) expect(url).toMatch(/^(\/|%GAME_URL%$)/);
  });
});
