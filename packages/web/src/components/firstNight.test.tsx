import type { ViewState } from '@lotg/protocol';
import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { prepareScene } from '../art/lazyScene';
import { ArtMode } from '../art/mode';
import { hasNightCard, nightCard, prepareBrigida } from '../art/NightArt';
import { nightSign, type NightState } from '../art/night/signs';
import { drawScene, panoramaKey } from '../art/panorama/scene';
import { intentsOf } from '../game/intent';
import { isRaidOutcome } from '../notifications/policy';
import { goldenView } from '../test-helpers';
import {
  nightEchoArt,
  nightHeld,
  type NightScene,
  nightSceneArt,
  nightSigns,
  openNightScene,
  toldNight,
} from '../ui/night';
import { gateScene, panoramaDetails } from '../ui/panorama';
import { GatesBanner, GatesNote } from './Banners';
import { ArmyTab } from '../tabs/Army';
import { FiefTab } from '../tabs/Fief';
import { FirstNight } from './FirstNight';

type Night = NonNullable<ViewState['firstNight']>;
const actions = { order() {}, run() {}, playNow() {} };

const sceneFace = (id: NightScene['id'], chosen: string | null = null): NightScene => ({
  id,
  title: `Título ${id}`,
  theme: 'works',
  text: `Texto ${id}.`,
  reducedText: `Linha ${id}.`,
  chosen: chosen === null ? null : { id: chosen, label: `Fez ${chosen}` },
  options: chosen === null ? [{ id: 'a', label: 'Resposta A', hint: 'Dica A.' }] : [],
});
const withNight = (scenes: NightScene[], change: Partial<Night['panorama']> = {}): ViewState => ({
  ...goldenView,
  firstNight: {
    scenes,
    waiting: null,
    panorama: { stake: null, visitor: null, light: null, night: false, texts: [], ...change },
  },
});
const card = (view: ViewState, change: object = {}) => (
  <FirstNight
    view={view}
    open
    told={null}
    answering={false}
    online
    introduced={false}
    actions={actions}
    {...change}
  />
);

/** Todas as pinturas que a visão pode pedir, pelas opções do conteúdo. */
const places = { well: content.firstNight.visitor.well, road: content.firstNight.visitor.road };
const asked = [
  ...(['stake', 'light', 'answer'] as const).flatMap((id) => [
    `night.${id}`,
    ...content.firstNight[id].options.map((option) => `night.${id}.${option.id}`),
  ]),
  'night.line',
  ...places.well.options.map(({ id }) => `night.line.${id}`),
  'night.mule',
  ...places.road.options.map(({ id }) => `night.mule.${id}`),
];
const echoes = content.firstNightEchoes.flatMap(({ readings }) => readings);

beforeAll(async () => {
  await prepareBrigida();
  await Promise.all(asked.map((scene) => prepareScene(nightCard(scene, 'spring'))));
});

describe('as pinturas da primeira noite', () => {
  it('cada cena, cada resposta e cada Eco têm a sua, em todas as estações', async () => {
    const all = [...asked, ...echoes.map(({ options }) => nightEchoArt(options)!)];
    expect(all.filter((scene) => !hasNightCard(scene))).toEqual([]);
    expect(new Set(all).size).toBe(all.length);
    for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
      for (const scene of all) {
        const drawn = await nightCard(scene, season).load();
        expect(drawn!.body, scene).not.toMatch(/NaN|undefined|style=/);
      }
    }
  });

  it('o par de respostas de um Eco não é o de história nenhuma do resto do jogo', () => {
    const own = new Set(content.firstNightEchoes.map(({ id }) => id));
    const ids = [...content.academyEchoes, ...content.stories]
      .filter(({ id }) => !own.has(id))
      .flatMap(({ readings }) => readings)
      .map(({ options }) => nightEchoArt(options));
    expect(ids.length).toBeGreaterThan(10);
    expect(ids.filter(Boolean)).toEqual([]);
  });
});

describe('o cartão da primeira noite', () => {
  it('mostra uma cena por vez, com as dicas ligadas aos botões', () => {
    const view = withNight([sceneFace('stake', 'road'), sceneFace('visitor'), sceneFace('light')], {
      stake: 'road',
    });
    const html = renderToString(card(view));
    expect(openNightScene(view)?.id).toBe('visitor');
    expect(html).toContain('Texto visitor.');
    expect(html).not.toContain('Texto light.');
    expect(html).toContain('data-scene="night.mule"');
    expect(html).toContain('aria-describedby="night-a"');
    expect(nightSceneArt(view, sceneFace('visitor', 'pennant'))).toBe('night.mule.pennant');
  });

  it('reduzida, é uma linha com o caminho de volta', () => {
    const html = renderToString(card(withNight([sceneFace('stake')]), { open: false }));
    expect(html).toContain('Linha stake.');
    expect(html).toContain('Ver a cena');
    expect(html).not.toContain('Texto stake.');
  });

  it('o desfecho tem a vez até a cena que chega depois', () => {
    const told = { scene: 'stake', text: 'Foi para a Crônica.', next: null } as const;
    const done = withNight([sceneFace('stake', 'well')]);
    expect(renderToString(card(done, { told }))).toContain('Foi para a Crônica.');
    const later = withNight([sceneFace('stake', 'well'), sceneFace('visitor')]);
    expect(toldNight(later, told)).toBeNull();
    const known = { ...told, next: 'visitor' } as const;
    expect(renderToString(card(later, { told: known }))).toContain('Ver a cena seguinte');
  });

  it('Brígida tem retrato, e o modo discreto não tem desenho nenhum', () => {
    const view = withNight([sceneFace('answer')]);
    expect(renderToString(card(view))).toMatch(/data-face="brigida"[^>]*><svg/);
    const html = renderToString(<ArtMode.Provider value={false}>{card(view)}</ArtMode.Provider>);
    expect(html).not.toMatch(/<svg|card-scene|portrait-box/);
    expect(html).toContain('Texto answer.');
  });

  it('duas respostas à mesma cena disputam a mesma ordem; a cenas diferentes, não', () => {
    const intent = (scene: NightScene['id'], optionId: string) =>
      intentsOf('answerFirstNight', { scene, optionId });
    expect(intent('stake', 'well')).toEqual(intent('stake', 'road'));
    expect(intent('stake', 'well')).not.toEqual(intent('light', 'send'));
  });
});

const closed: NonNullable<ViewState['gates']> = {
  closed: true,
  closedSince: null,
  turnedAway: 0,
  text: 'Fecharam agora.',
  returnText: 'Já estavam fechados.',
  explanation: 'A regra do Ano 1.',
  siegeWarning: null,
  noSiegeText: null,
  report: [],
};

describe('o panorama', () => {
  it('a noite dura enquanto a cena da luz está aberta; reduzida ou na fila, vale o relógio', () => {
    const lit = { light: 'unknown', night: true } as const;
    const light = withNight([sceneFace('stake', 'well'), sceneFace('light')], lit);
    expect(nightHeld(light, true)).toBe(true);
    expect(nightHeld(light, false)).toBe(false);
    expect(nightHeld(withNight([sceneFace('stake'), sceneFace('light')], lit), true)).toBe(false);
    expect(nightHeld(withNight([sceneFace('light', 'send')]), true)).toBe(false);
    expect(nightHeld(goldenView, true)).toBe(false);
    // Reduzida, a luz continua no mato.
    expect(nightSigns(light)?.light).toBe('unknown');
  });

  it('tudo o que se vê está em texto', () => {
    const view: ViewState = {
      ...withNight([], { light: 'unknown', night: true, texts: ['Há uma luz no mato.'] }),
      gates: closed,
    };
    expect(panoramaDetails(view)).toContain('Há uma luz no mato. Fecharam agora.');
    expect(nightSigns(view)).toEqual({
      stake: null,
      visitor: null,
      light: 'unknown',
      closed: true,
    });
    expect(nightSigns(goldenView)).toBeNull();
  });

  it('cada estado tem a sua chave e o seu desenho, sem gastar o acaso da cena', () => {
    const base: NightState = { stake: null, visitor: null, light: null, closed: false };
    const states: NightState[] = [
      { ...base, stake: 'well' },
      { ...base, stake: 'well', visitor: 'bench' },
      { ...base, stake: 'well', visitor: 'queue' },
      { ...base, stake: 'road' },
      { ...base, stake: 'road', visitor: 'pennant' },
      { ...base, stake: 'road', visitor: 'mule' },
      { ...base, light: 'unknown' },
      { ...base, light: 'brigida' },
      { ...base, closed: true },
    ];
    const plain = gateScene('dusk', 'full');
    const scenes = states.map((state) => ({ ...plain, night: nightSign(state) }));
    expect(new Set(scenes.map(panoramaKey)).size).toBe(states.length);
    const lands = scenes.map((props) => drawScene(props));
    expect(new Set(lands.map(({ land }) => land)).size).toBe(states.length);
    const bare = drawScene(plain);
    for (const scene of lands) {
      expect(scene.land).not.toMatch(/NaN|undefined/);
      // Tirado o sinal, sobra a cena de sempre: o fim dela não mudou.
      expect(scene.land.slice(-2_000)).toBe(bare.land.slice(-2_000));
      expect(scene.fall).toBe(bare.fall);
    }
  });
});

describe('os portões', () => {
  const banner = (change: Partial<typeof closed>, shutHere = false) =>
    renderToString(<GatesBanner gates={{ ...closed, ...change }} shutHere={shutHere} />);

  it('quem volta e quem estava aqui leem frases diferentes, com a regra ao lado', () => {
    expect(banner({})).toContain('Já estavam fechados.');
    expect(banner({}, true)).toContain('Fecharam agora.');
    expect(banner({})).toContain('A regra do Ano 1.');
    expect(banner({})).not.toContain('banner-warning');
    expect(banner({ closed: false })).toBe('');
  });

  it('com o Cerco marcado, o aviso diz o que a primeira ordem traz', () => {
    const html = banner({ siegeWarning: 'A Horda vem.' });
    expect(html).toContain('A Horda vem.');
    expect(html).toContain('banner-warning');
  });

  it('no Feudo e no Exército ele vem compacto, e só com o Cerco marcado, antes de qualquer ordem', () => {
    const note = (change: Partial<typeof closed>) =>
      renderToString(<GatesNote gates={{ ...closed, ...change }} shutHere={false} />);
    expect(note({})).toBe('');
    expect(note({ closed: false, siegeWarning: 'A Horda vem.' })).toBe('');
    const view = { ...goldenView, gates: { ...closed, siegeWarning: 'A Horda vem.' } };
    const props = { view, elapsed: 0, online: true, retryInSeconds: null, actions };
    for (const html of [
      renderToString(<FiefTab {...props} chronicle={[]} />),
      renderToString(<ArmyTab {...props} busy={new Set()} />),
    ]) {
      expect(html).toContain('Já estavam fechados.');
      expect(html).not.toContain('A regra do Ano 1.');
      const orders = html.search(/class="(fief|column|siege)/);
      expect(orders).toBeGreaterThan(-1);
      expect(html.indexOf('A Horda vem.')).toBeLessThan(orders);
    }
  });

  it('o ataque que deu meia-volta encerra o alarme', () => {
    const event = { type: 'raidTurnedAway' } as Parameters<typeof isRaidOutcome>[0];
    expect(isRaidOutcome(event)).toBe(true);
  });
});
