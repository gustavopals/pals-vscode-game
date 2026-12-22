import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

// Só os testes leem o conteúdo, e por caminho relativo: o app não depende de `@lotg/content`.
import {
  BELL_TRUTHS,
  bellDecision,
  bellEndings,
  bellMistakes,
  bellOpinions,
  bellSheets,
  type BellTruth,
  bellTexts,
} from '../../../content/src/index';
import type { ViewState } from '@lotg/protocol';

import { ArtMode } from '../art/mode';
import { goldenView } from '../test-helpers';
import { type BellView, lakeSigns, lakeText } from '../ui/bell';
import { homeLake } from '../ui/mapArt';
import { todayRequests } from '../ui/memory';
import { panoramaDetails, panoramaProps } from '../ui/panorama';
import type { Actions } from './actions';
import { BellPanel } from './BellPanel';
import { Today } from './Today';

const actions: Actions = { order: () => {}, run: () => {}, playNow: () => {} } as never;

type Case = {
  count: number;
  reading?: 0 | 1;
  noted?: boolean;
  order?: BellTruth;
  truth?: BellTruth;
};

/** O caderno como `engine/bellView.ts` o monta. */
function bellOf({ count, reading = 0, noted = true, order, truth }: Case): BellView {
  const ending = truth === undefined ? undefined : bellEndings[truth];
  const right = order === truth;
  return {
    title: bellTexts.notebook,
    sheets: bellSheets.slice(0, count).map((sheet) => {
      const open = !noted && sheet.number === count;
      return {
        number: sheet.number,
        title: sheet.title,
        from: sheet.from,
        theme: sheet.theme,
        text: (sheet.readings[reading] ?? sheet.readings[0]!).text,
        year: 1 + sheet.number,
        margin: open ? null : sheet.notes[0]!.margin,
        ...(open ? { notes: sheet.notes.map(({ id, label }) => ({ id, label })) } : {}),
      };
    }),
    opinions:
      count < 3
        ? []
        : BELL_TRUTHS.map((id) => ({ id, ...bellOpinions[id], guessed: id === 'works' })),
    blank: order === undefined && count < bellSheets.length ? bellTexts.blank : null,
    ...(count >= 7 && noted && order === undefined
      ? {
          decision: {
            title: bellDecision.title,
            text: bellDecision.text,
            options: BELL_TRUTHS.map((id) => ({ id, ...bellDecision.options[id] })),
            wait: bellDecision.wait,
          },
        }
      : {}),
    ...(order === undefined
      ? {}
      : {
          order: {
            choice: order,
            label: bellDecision.options[order].label,
            text: ending === undefined ? bellTexts.ordered : null,
          },
        }),
    ...(ending === undefined || order === undefined
      ? {}
      : {
          ending: {
            title: ending.title,
            text: ending.body,
            year: 5,
            honor: right ? ending.honor : bellMistakes[order].honor,
            place: ending.place,
            keeper: ending.keeper,
            marks: right ? [ending.mark] : [ending.mark, bellMistakes[order].mark],
            note: null,
            scenes: ending.scenes.map(({ title, text }) => ({ title, text })),
          },
        }),
    reminder: !noted
      ? bellTexts.reminder
      : count >= 7 && order === undefined
        ? bellTexts.ready
        : null,
  };
}

const withBell = (bell: BellView | undefined): ViewState => ({ ...goldenView, bell }) as ViewState;
const panel = (bell: BellView | undefined, art = true, extra: object = {}) =>
  renderToString(
    <ArtMode.Provider value={art}>
      <BellPanel bell={bell} actions={actions} {...extra} />
    </ArtMode.Provider>,
  );
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** A página sem o texto das folhas: o que sobra não pode depender da leitura. */
const shape = (html: string) =>
  bellSheets
    .flatMap((sheet) => sheet.readings.map((reading) => reading.text))
    .reduce((page, words) => page.replaceAll(words.replaceAll('"', '&quot;'), '…'), html);

const strings = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(strings);

/** Só o que o app escreve, sem nada do que veio do conteúdo. */
const own = (html: string) =>
  strings([bellSheets, bellOpinions, bellDecision, bellTexts])
    .filter((words) => words.includes(' '))
    .sort((one, two) => two.length - one.length)
    .reduce((page, words) => page.replaceAll(words.replaceAll('"', '&quot;'), ''), html);

describe('o caderno do sino', () => {
  it('não existe antes da primeira folha, em lugar nenhum', () => {
    expect(panel(undefined)).toBe('');
    expect(lakeSigns(undefined)).toBeUndefined();
    expect(homeLake(withBell(undefined))).toBeUndefined();
    expect(panoramaProps(goldenView, 'day', 'full')).not.toHaveProperty('lake');
    expect(todayRequests(goldenView, 0).bell).toBe(false);
  });

  it('a página é a mesma com qualquer leitura, em cada folha, com arte e sem ela', () => {
    for (const art of [true, false]) {
      for (let count = 1; count <= bellSheets.length; count += 1) {
        for (const noted of [true, false]) {
          const [one, two] = ([0, 1] as const).map((reading) => {
            const bell = bellOf({ count, reading, noted });
            const view = withBell(bell);
            return [
              shape(panel(bell, art)),
              JSON.stringify([
                panoramaProps(view, 'night', 'full').lake,
                panoramaDetails(view),
                homeLake(view),
              ]),
            ];
          });
          expect(two, `folha ${count}`).toEqual(one);
          expect(one![0]).toContain('…');
        }
      }
    }
  });

  it('não conta folhas, não risca opinião e não julga a ordem', () => {
    for (const art of [true, false]) {
      for (const bell of [
        ...Array.from({ length: 10 }, (_, index) => bellOf({ count: index + 1 })),
        ...BELL_TRUTHS.map((order) => bellOf({ count: 7, order })),
      ]) {
        const html = own(panel(bell, art));
        expect(html).not.toMatch(
          /faltam|de 10|dez folhas|progress|verdad|certa|errad|firme|fals[ao]/i,
        );
        expect(html).not.toMatch(/<(del|s|strike)[ >]|data-(truth|reading|sheet)/);
      }
    }
  });

  it('dada a ordem, a página só difere no nome da ordem até o final chegar', () => {
    const pages = BELL_TRUTHS.map((order) => {
      const { label } = bellDecision.options[order];
      return panel(bellOf({ count: 7, order }), false).replaceAll(label, '…');
    });
    expect(new Set(pages).size).toBe(1);
    expect(pages[0]).toContain('A ordem foi dada.');
    const lakes = BELL_TRUTHS.map((order) => lakeSigns(bellOf({ count: 7, order })));
    expect(lakes).toEqual(lakes.map(() => ({ rings: true, islet: true, boat: true, marks: [] })));
  });

  it('a folha aberta oferece as notas; a anotada mostra a letra do senhor', () => {
    const open = panel(bellOf({ count: 1, noted: false }));
    expect(text(open)).toContain('Abrir um caderno');
    expect(text(open)).toContain('Dizer que foi um sapo');
    expect(open).toContain('role="group" aria-label="O que anotar na margem"');
    expect(open).not.toContain('<nav');
    const noted = panel(bellOf({ count: 2 }));
    expect(text(noted)).toContain('Nota do senhor na margem: A porta vai acabar antes do sino.');
    expect(noted).toContain('aria-label="As folhas do caderno"');
    // Sem ligação, ou com a nota a caminho, dá para ler e não para escrever.
    const bell = bellOf({ count: 1, noted: false });
    expect(panel(bell, true, { disabled: true }).match(/<button[^>]* disabled/g)).toHaveLength(2);
    expect(
      panel(bell, true, { busy: new Set(['noteBellSheet:1']) }).match(/<button[^>]* disabled/g),
    ).toHaveLength(2);
  });

  it('as três ordens têm o mesmo peso, e esperar está sempre à mão', () => {
    const html = panel(bellOf({ count: 7 }));
    const orders = html.match(/<ul class="bell-orders".*?<\/ul>/s)![0];
    const buttons = [...orders.matchAll(/<button([^>]*)>/g)].map((match) =>
      match[1]!.replace(/bell-hint-\w+/, ''),
    );
    expect(buttons).toHaveLength(3);
    expect(new Set(buttons).size).toBe(1);
    expect(text(html)).toContain('Esperar mais uma noite');
    expect(text(html)).toContain('não volta atrás');
    const waiting = text(panel(bellOf({ count: 7 }), true, { waiting: true }));
    expect(waiting).not.toContain('chamar o dono');
    expect(waiting).toContain('O que se faz com o sino');
  });

  it('o final traz o nome, o título e as cenas, e o caderno continua à mão', () => {
    for (const truth of BELL_TRUTHS) {
      for (const order of BELL_TRUTHS) {
        const bell = bellOf({ count: 7, order, truth });
        for (const art of [true, false]) {
          const words = text(panel(bell, art));
          for (const phrase of [
            bellEndings[truth].title,
            bellEndings[truth].place,
            bell.ending!.honor,
            bellEndings[truth].scenes[1]!.title,
            'Reler o caderno',
          ]) {
            expect(words).toContain(phrase);
          }
        }
        expect(lakeSigns(bell)!.marks).toHaveLength(truth === order ? 1 : 2);
        expect(lakeText(bell, false)).toContain(bellEndings[truth].place);
        expect(homeLake(withBell(bell))).toBe(bellEndings[truth].mark);
      }
    }
  });

  it('no modo discreto é uma lista de folhas, sem moldura nem desenho', () => {
    const html = panel(bellOf({ count: 7 }), false);
    expect(html.match(/<ol class="bell-list">.*?<\/ol>/s)![0].match(/<li/g)).toHaveLength(7);
    expect(html).not.toMatch(/<svg|<figure|bell-frame|bell-arch|bell-drawing/);
    expect(text(html)).toContain('o palpite do senhor');
  });

  it('Hoje tem uma linha só com novidade, no lugar que sobrar, e se cala para quem espera', () => {
    const today = (bell: BellView, waiting = false) =>
      renderToString(
        <Today report={null} view={withBell(bell)} actions={actions} bellWaiting={waiting} />,
      );
    expect(today(bellOf({ count: 2, noted: false }))).toContain('data-testid="bell-line"');
    expect(text(today(bellOf({ count: 2, noted: false })))).toContain('Abrir o caderno');
    expect(today(bellOf({ count: 2 }))).not.toContain('bell-line');
    expect(today(bellOf({ count: 7 }))).toContain('bell-line');
    expect(today(bellOf({ count: 7 }), true)).not.toContain('bell-line');
    expect(today(bellOf({ count: 7, order: 'works' }))).not.toContain('bell-line');
  });
});
