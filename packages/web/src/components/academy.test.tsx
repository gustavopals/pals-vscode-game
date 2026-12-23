import type { ViewState } from '@lotg/protocol';
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import {
  glassSource,
  hasLessonCard,
  lessonCard,
  LessonGlass,
  prepareTeacher,
  roomSource,
  TeacherFace,
} from '../art/AcademyArt';
import { roomScene } from '../art/academy/draw';
import { CardScene } from '../art/CardScene';
import { prepareScene } from '../art/lazyScene';
import { ArtMode } from '../art/mode';
import { intentsOf } from '../game/intent';
import { goldenView } from '../test-helpers';
import {
  type AcademyView,
  academyTreeLine,
  type ActiveLesson,
  galleryByYear,
  type LessonOption,
  lessonShare,
  litPane,
  roomOf,
} from '../ui/academy';
import { kingdomFeats } from '../ui/feats';
import { buildTree } from '../ui/treeModel';
import { AcademyPanel } from './AcademyPanel';
import { FeatSeals } from './FeatSeals';

const actions = { order() {}, run() {}, playNow() {} };
const NOBODY: ReadonlySet<string> = new Set();
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

const face = (id: string) => {
  const { season, label, teacher, effect, price, saying } = content.lessons.find((one) => one.id === id)!; // prettier-ignore
  return { id, season, label, teacher, effect, price, saying } as Pick<
    LessonOption,
    'id' | 'season' | 'label' | 'teacher' | 'effect' | 'price' | 'saying'
  >;
};
const option = (id: string, change: Partial<LessonOption> = {}): LessonOption => ({
  ...face(id),
  cost: [{ resource: 'gold', label: 'Ouro', amount: 500, missing: 0 }],
  durationSeconds: 86_400,
  known: false,
  replaces: null,
  notice: null,
  blockedCode: null,
  blockedReason: null,
  ...change,
});
const active = (id: string, change: Partial<ActiveLesson> = {}): ActiveLesson => ({
  ...face(id),
  endsInSeconds: 600,
  totalSeconds: 1_200,
  refundGold: 400,
  replaces: null,
  ...change,
});
const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
const academy = (
  change: Partial<AcademyView> = {},
  customs: Record<string, { id: string; tradition?: boolean }> = {},
): AcademyView => ({
  built: true,
  text: 'A frase do servidor.',
  lessonsLeft: 1,
  windows: SEASONS.map((season) => {
    const held = customs[season];
    return {
      season,
      label: `Janela ${season}`,
      text: held === undefined ? `Vazia em ${season}.` : 'Desde o Ano 2.',
      custom:
        held === undefined
          ? null
          : { ...face(held.id), sinceYear: 2, years: 5, tradition: held.tradition ?? false, notice: null },
    };
  }),
  active: null,
  options: [],
  gallery: [],
  reminder: null,
  ...change,
}); // prettier-ignore

const panel = (view: AcademyView, extra: object = {}) => (
  <AcademyPanel
    academy={view}
    season="autumn"
    elapsed={0}
    disabled={false}
    busy={NOBODY}
    motion
    actions={actions}
    {...extra}
  />
);

/* As da primavera e do verão (V7E) ficam com a reserva até a arte delas entrar. */
const PAINTED = content.lessons.slice(0, 5);
const PAINTED_ECHOES = content.academyEchoes.slice(0, 5);

beforeAll(async () => {
  for (const { id, season } of PAINTED) {
    await prepareScene(glassSource(litPane({ id, season })));
    await prepareTeacher(id);
  }
  await prepareTeacher('moonlight');
  for (const { id } of PAINTED_ECHOES) {
    await prepareScene(lessonCard(id, 'spring'));
  }
});

describe('a arte da Academia', () => {
  it('cada lição tem rosto, vitral e despedida próprios, e nenhum desenho sai quebrado', () => {
    const faces = PAINTED.map(({ id }) => renderToString(<TeacherFace lesson={id} />));
    const glass = PAINTED.map((lesson) => renderToString(<LessonGlass pane={litPane(lesson)} />));
    const cards = PAINTED_ECHOES.map(({ id }) =>
      renderToString(<CardScene theme="court" season="spring" scene={id} />),
    );
    for (const drawn of [faces, glass, cards]) {
      expect(drawn).toHaveLength(5);
      expect(new Set(drawn.map((html) => html.replace(/data-[\w-]+="[^"]*"/g, ''))).size).toBe(5);
      expect(drawn.filter((html) => !html.includes('<path'))).toEqual([]);
      expect(drawn.filter((html) => /NaN|undefined|Infinity|style=/.test(html))).toEqual([]);
    }
    expect(PAINTED_ECHOES.filter(({ id }) => !hasLessonCard(id))).toEqual([]);
  });

  it('o que esta versão não conhece fica com a reserva', async () => {
    expect(renderToString(<TeacherFace lesson="moonlight" />)).toContain('<path');
    const pane = litPane({ id: 'moonlight' as LessonOption['id'], season: 'spring' });
    await prepareScene(glassSource(pane));
    expect(renderToString(<LessonGlass pane={pane} />)).toContain('<path');
    expect(hasLessonCard('constructor')).toBe(false);
    expect(renderToString(<CardScene theme="court" season="spring" scene="moon" />)).toContain(
      'data-scene="court"',
    );
  });

  it('a sala cabe no orçamento e só muda de desenho em degraus', async () => {
    const lit = academy({ active: active('decoyFires') }, { winter: { id: 'evenings', tradition: true } });
    for (const [size, limit] of [['wide', 1_500], ['tall', 900]] as const) {
      const { body } = roomScene(roomOf(lit, 'autumn', 12, size, 0), new Map());
      expect(body).not.toMatch(/NaN|undefined|style=/);
      expect((body.match(/<(path|g|rect|circle|ellipse)\b/g) ?? []).length).toBeLessThan(limit);
    }
    const key = (elapsed: number) => roomSource(roomOf(lit, 'autumn', 12, 'wide', elapsed)).key;
    expect(key(1)).toBe(key(30));
    expect(key(599)).not.toBe(key(0));
    expect(roomOf(lit, 'autumn', 23, 'wide', 0).light).toBe('candle');
    const ids = new Set(Array.from({ length: 601 }, (_, second) => key(second)));
    expect(ids.size).toBeLessThanOrEqual(8);
  }); // prettier-ignore

  it('no modo discreto não há desenho nenhum, e as palavras são as mesmas', () => {
    const view = academy(
      { options: [option('ditches')], gallery: [{ id: 'cellars', season: 'autumn', label: 'Porões', teacher: 'Custódia', fromYear: 3, toYear: 5 }] as AcademyView['gallery'] },
      { winter: { id: 'commonPot' } },
    );
    const html = discreet(panel(view));
    expect(html).not.toMatch(/class="(art|[^"]* art)[" ]|portrait-box|lesson-glass|academy-frame/);
    const words = (text: string) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    expect(words(html)).toBe(words(renderToString(panel(view))));
  }); // prettier-ignore
});

describe('o painel da Academia', () => {
  it('sem a casa, há a frase e o caminho das obras, e nenhuma janela', () => {
    const html = renderToString(panel(academy({ built: false, text: 'Construa a Academia.' })));
    expect(html).toContain('Construa a Academia.');
    expect(html).toContain('Ver as obras do feudo');
    expect(html).not.toContain('academy-window');
  });

  it('mostra as quatro janelas com o estado em texto, e a frase da que ainda não tem lição', () => {
    const html = renderToString(
      panel(
        academy({}, { autumn: { id: 'ditches' }, winter: { id: 'evenings', tradition: true } }),
      ),
    );
    expect(html.match(/<li class="academy-window/g)).toHaveLength(4);
    expect(html).toContain('Vazia em spring.');
    expect(html).toMatch(/Costume<\/p>/);
    expect(html).toMatch(/Tradição<\/p>/);
    expect(html).toContain(face('ditches').price);
  });

  it('cada lição traz o que muda, o preço, o custo e o que sai da janela', () => {
    const html = renderToString(
      panel(academy({ options: [option('ditches', { replaces: 'Entra no lugar.', notice: 'Um aviso.' })] })),
    );
    for (const words of [face('ditches').effect, face('ditches').price, 'Entra no lugar.', 'Um aviso.', '500 ouro']) {
      expect(html).toContain(words);
    }
    expect(html).toContain('Aprender Valas e estrepes…');
  }); // prettier-ignore

  it('o motivo que trava todas aparece uma vez só; o de uma, no cartão dela', () => {
    const spent = { blockedCode: 'LESSONS_SPENT', blockedReason: 'Acabaram.' } as const;
    const all = renderToString(
      panel(academy({ lessonsLeft: 0, options: [option('ditches', spent), option('cellars', spent)] })),
    );
    expect(all.match(/Acabaram\./g)).toHaveLength(1);
    expect(all.match(/<button[^>]*disabled/g)).toHaveLength(2);
    const vow = { blockedCode: 'LESSON_VOW', blockedReason: 'O Voto não deixa.' } as const;
    const one = renderToString(
      panel(academy({ options: [option('ditches'), option('decoyFires', vow)] })),
    );
    expect(one).toContain('id="lesson-reason-decoyFires"');
    expect(one.match(/<button[^>]*disabled/g)).toHaveLength(1);
  }); // prettier-ignore

  it('a lição em curso diz quanto falta e o que volta, e trava com a ordem a caminho', () => {
    const view = academy({ active: active('evenings', { replaces: 'Aqui já é tradição.' }) });
    const html = renderToString(panel(view, { elapsed: 60 }));
    expect(html).toContain('Termina em 09:00');
    expect(html).toMatch(/Voltam 400 de ouro/);
    expect(html).toContain('Aqui já é tradição.');
    expect(html).not.toMatch(/<button[^>]*disabled/);
    expect(renderToString(panel(view, { busy: new Set(['lesson']) }))).toMatch(
      /<button[^>]*disabled/,
    );
    expect(lessonShare(view.active!, 60)).toBeCloseTo(0.55);
    expect(lessonShare(view.active!, 9_999)).toBe(1);
  });

  it('a galeria vai do ano mais novo ao mais velho', () => {
    const entry = (toYear: number) => ({ toYear, fromYear: 2 }) as AcademyView['gallery'][number];
    expect(galleryByYear([entry(3), entry(6), entry(3)]).map(({ year }) => year)).toEqual([6, 3]);
  });
});

describe('a Academia no resto do app', () => {
  const tree = (view: ViewState) =>
    JSON.stringify(
      buildTree({
        view,
        account: { kind: 'anonymous' },
        connection: { kind: 'online' },
        chronicle: [],
        unseen: 0,
        elapsedSeconds: 0,
      } as unknown as Parameters<typeof buildTree>[0]),
    );

  it('recibo antigo, sem `academy`, abre sem ela; com ela, a árvore diz a lição ou os costumes', () => {
    const old = { ...goldenView, academy: undefined } as ViewState;
    expect(tree(old)).not.toMatch(/academ/i);
    expect(tree({ ...old, academy: academy() } as ViewState)).toContain('nenhum costume');
    expect(academyTreeLine(academy({ built: false }), 0)).toBe('por construir');
    expect(academyTreeLine(academy({ active: active('evenings') }), 0)).toContain('Serões');
  });

  it('pedir e interromper disputam o mesmo banco', () => {
    const ids = [
      intentsOf('startLesson', { lessonId: 'ditches' }),
      intentsOf('cancelLesson', { lessonId: 'evenings' }),
    ];
    expect(ids[0]).toEqual(ids[1]);
  });

  it('o Feito longo ganho mostra a frase dele; o que falta, só o progresso', () => {
    const feat = (id: string, earned: boolean) => ({
      id,
      label: id,
      description: 'O que pede.',
      scoring: false,
      scope: 'house' as const,
      earned,
      ...(earned ? { phrase: 'Uma frase boa.' } : { progress: { current: 2, total: 5 } }),
    });
    const catalog = [feat('houseCustom', true), feat('lordsWord', false)];
    const html = renderToString(
      <FeatSeals name="f" title="Feitos" feats={kingdomFeats({ catalog } as never)} />,
    );
    expect(html.match(/feat-phrase/g)).toHaveLength(1);
    expect(html).toContain('Uma frase boa.');
    expect(html).toContain('2 de 5');
  });
});
