import type { ViewState } from '@lotg/protocol';
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { CardScene } from '../art/CardScene';
import { hasHouseCard, houseCard, NeighborFace, prepareFace } from '../art/HouseArt';
import { art as ford } from '../art/houses/ford';
import { art as halfWall } from '../art/houses/halfWall';
import { art as silence } from '../art/houses/silence';
import { art as steps } from '../art/houses/steps';
import { prepareScene } from '../art/lazyScene';
import { ArtMode } from '../art/mode';
import { drawScene, panoramaKey } from '../art/panorama/scene';
import type { PanoramaProps } from '../art/panorama/types';
import type { AccountState } from '../account/accountService';
import type { Connection } from '../game/connection';
import { goldenView } from '../test-helpers';
import { isLetter, type Story } from '../ui/memory';
import { panoramaDetails } from '../ui/panorama';
import { buildTree } from '../ui/treeModel';
import { CouncilCard } from './CouncilCard';
import { type Neighbor, NeighborsPanel } from './Neighbors';

const ART = { ford, steps, silence, halfWall };
const CARDS = [
  ...content.houses.flatMap(({ intro, need, succession }) => [
    intro.id,
    need.warm.id,
    need.cold.id,
    succession.warm.id,
    succession.cold.id,
  ]),
  ...content.meetings.map(({ letter }) => letter.id),
];
const FACES = content.houses.flatMap(({ id }) => [id, `${id}-aged`, `${id}-heir`]);
const actions = { order() {}, run() {}, playNow() {} };
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

const house = (id: string, change: Partial<Neighbor> = {}): Neighbor => {
  const def = content.houses.find((one) => one.id === id)!;
  return {
    id,
    name: def.name,
    crest: {
      ...goldenView.settlement.crest!,
      colors: { ...goldenView.settlement.crest!.colors, field: def.crest.field },
    },
    person: `Quem fala por ${id}`,
    about: 'Uma frase do servidor.',
    face: id,
    regard: 'Escreve sem rodeio.',
    last: { title: 'Uma carta', year: 4 },
    ...change,
  };
};

const letter = (houses: string[], scene?: string): Story => ({
  instanceId: 'story-9',
  title: 'A carta do teste',
  theme: 'court',
  origin: 'Carta de quem escreve.',
  houses,
  ...(scene === undefined ? {} : { scene }),
  text: 'O texto da carta.',
  options: ['a', 'b'].map((id, i) => ({
    ...goldenOption,
    id,
    label: `Opção ${id}`,
    effectsText: ['Nada muda', ...houses.map((name) => `${name} ${i === 0 ? 'gosta' : 'reclama'}`)].join('; '),
    regard: houses.map((name) => ({ house: name, pleased: i === 0, text: `${name} ${i === 0 ? 'gosta' : 'reclama'}` })),
  })),
}); // prettier-ignore
const goldenOption: Story['options'][number] = {
  id: 'a',
  label: 'a',
  cost: [],
  effectsText: '',
  hint: 'Uma pista.',
  available: true,
  affordable: true,
  shortfall: [],
  lockedReason: null,
} as unknown as Story['options'][number];

const card = (story: Story, houses: Neighbor[]) => (
  <CouncilCard
    card={story}
    neighbors={{ houses }}
    elapsed={0}
    readOnly={false}
    answering={false}
    actions={actions}
    season="spring"
  />
);

beforeAll(async () => {
  for (const scene of CARDS) {
    await prepareScene(houseCard(scene, 'spring'));
  }
  await Promise.all(FACES.map(prepareFace));
});

describe('a arte dos vizinhos', () => {
  const base: PanoramaProps = {
    season: 'spring',
    hour: 'day',
    mood: 'peace',
    levels: { townHall: 3, farm: 3, market: 3 },
    works: [],
    wall: { left: 'whole', center: 'whole', right: 'whole' },
    outposts: ['active'],
    garrison: true,
    banner: { field: 'azure', metal: 'gold' },
    size: 'full',
  };

  it('as 26 cartas têm pintura própria, todas diferentes e bem desenhadas', () => {
    expect(CARDS).toHaveLength(26);
    expect(CARDS.filter((scene) => !hasHouseCard(scene))).toEqual([]);
    const drawn = CARDS.map((scene) =>
      renderToString(<CardScene theme="court" season="spring" scene={scene} />),
    );
    expect(new Set(drawn).size).toBe(26);
    expect(drawn.filter((html) => !html.includes('<path'))).toEqual([]);
    expect(drawn.filter((html) => /NaN|undefined|Infinity|style=/.test(html))).toEqual([]);
  });

  it('carta desconhecida cai na pintura do tema', () => {
    const html = renderToString(<CardScene theme="court" season="spring" scene="fordMoon" />);
    expect(html).toContain('data-scene="court"');
    expect(hasHouseCard('constructor')).toBe(false);
  });

  it('cada casa tem três rostos diferentes; o desconhecido não deixa nem a caixa', () => {
    const faces = FACES.map((id) => renderToString(<NeighborFace face={id} />));
    expect(new Set(faces.map((html) => html.replace(/data-face="[^"]*"/, ''))).size).toBe(12);
    expect(faces.filter((html) => !html.includes('<path'))).toEqual([]);
    expect(faces.filter((html) => /NaN|undefined|style=/.test(html))).toEqual([]);
    for (const id of [undefined, 'moon', 'ford-', 'ford-young', 'ford-aged-x', 'constructor']) {
      expect(renderToString(<NeighborFace face={id} />), id).toBe('');
    }
    expect(discreet(<NeighborFace face="ford" />)).toBe('');
  });

  it('cada casa conhecida só acrescenta o seu sinal ao panorama, e entra na chave', () => {
    const plain = drawScene(base);
    const keys = new Set([panoramaKey(base)]);
    for (const [id, { sign }] of Object.entries(ART)) {
      expect(sign.id).toBe(id);
      const props = { ...base, neighbors: [sign] };
      const scene = drawScene(props);
      keys.add(panoramaKey(props));
      expect(scene.land.length, id).toBeGreaterThan(plain.land.length);
      expect({ ...scene, land: '' }, id).toEqual({ ...plain, land: '' });
      // O resto do chão continua no mesmo lugar: o sinal não gasta o acaso da cena.
      expect(scene.land.endsWith(plain.land.slice(-2_000)), id).toBe(true);
    }
    expect(keys.size).toBe(5);
  });
});

describe('os vizinhos no Reino', () => {
  it('sem vizinho conhecido não há seção', () => {
    expect(renderToString(<NeighborsPanel neighbors={undefined} />)).toBe('');
    expect(renderToString(<NeighborsPanel neighbors={{ houses: [] }} />)).toBe('');
  });

  it('mostra só a casa da visão, sem classe, marca nem lugar para as outras', () => {
    const html = renderToString(<NeighborsPanel neighbors={{ houses: [house('ford')] }} />);
    for (const text of ['Casa do Vau', 'Quem fala por ford', 'Uma frase do servidor.', 'Escreve sem rodeio.']) {
      expect(html).toContain(text);
    }
    expect(html).toContain('data-face="ford"');
    expect(html).not.toMatch(/steps|silence|halfWall|Antes, quem/);
    expect(html.match(/<li/g)).toHaveLength(1);
  }); // prettier-ignore

  it('envelhece, troca de rosto e guarda quem escrevia antes', () => {
    const aged = house('steps', { face: 'steps-aged' });
    const heir = house('steps', {
      face: 'steps-heir',
      person: 'Quem herdou',
      before: { person: 'Quem se foi', face: 'steps-aged' },
    });
    expect(renderToString(<NeighborsPanel neighbors={{ houses: [aged] }} />)).toContain(
      'data-face="steps-aged"',
    );
    const html = renderToString(<NeighborsPanel neighbors={{ houses: [heir] }} />);
    expect(html).toContain('data-face="steps-heir"');
    expect(html).toContain('data-face="steps-aged"');
    expect(html).toContain('Antes, quem escrevia: Quem se foi.');
  });

  it('no modo discreto fica tudo em texto; rosto desconhecido deixa o brasão', () => {
    const quiet = discreet(<NeighborsPanel neighbors={{ houses: [house('ford')] }} />);
    expect(quiet).not.toContain('<svg');
    expect(quiet).toContain('Quem fala por ford');
    const odd = renderToString(
      <NeighborsPanel neighbors={{ houses: [house('ford', { face: 'moon' })] }} />,
    );
    expect(odd).not.toContain('portrait-box');
    expect(odd).toContain('crest');
  });

  it('o panorama diz as casas em texto', () => {
    const view: ViewState = { ...goldenView, neighbors: { houses: [house('ford')] } };
    expect(panoramaDetails(view)).toContain('Nas colinas, ao longe: Casa do Vau.');
    expect(panoramaDetails(goldenView)).not.toContain('Nas colinas');
  });
});

describe('a carta de vizinho', () => {
  it('traz o remetente e nenhum dizer de lembrança', () => {
    const html = renderToString(card(letter(['ford'], 'fordToll'), [house('ford'), house('steps')]));
    expect(html).toContain('letter-azure');
    expect(html).toContain('Quem fala por ford');
    expect(html).not.toContain('Quem fala por steps');
    expect(html).toContain('data-scene="fordToll"');
    expect(html).toContain('Sem pressa: a carta espera a sua resposta.');
    expect(html).not.toMatch(/lembrança|council-story|card-ribbon|card-corner/);
  }); // prettier-ignore

  it('na briga, os dois lados; e cada opção diz com ícone e frase quem gosta e quem não', () => {
    const html = renderToString(
      card(letter(['ford', 'steps'], 'meetFordSteps'), [house('steps'), house('ford')]),
    );
    expect(html).toContain('letter-from-two');
    // A ordem é a da carta, e não a de quem se apresentou primeiro.
    expect(html.indexOf('Quem fala por ford')).toBeLessThan(html.indexOf('Quem fala por steps'));
    expect(html.match(/codicon-thumbsup/g)).toHaveLength(2);
    expect(html.match(/codicon-thumbsdown/g)).toHaveLength(2);
    expect(html).toContain('<p class="card-effects">Nada muda</p>');
    expect(html).toContain('Ford gosta.');
    expect(html).toContain('Steps reclama.');
  });

  it('sem os campos novos, a frase do servidor continua inteira', () => {
    const old = letter(['ford']);
    old.options.forEach((option) => delete option.regard);
    const html = renderToString(card(old, []));
    expect(html).toContain('Nada muda; ford gosta');
    expect(html).toContain('Carta de quem escreve.');
    expect(html).toContain('data-scene="court"');
  });

  it('a lembrança de sempre continua lembrança, e a árvore distingue as duas', () => {
    const memory = letter(['ford']);
    delete memory.houses;
    expect(isLetter(memory)).toBe(false);
    expect(renderToString(card(memory, []))).toContain('Uma lembrança não tem pressa');
    const view = { ...goldenView, council: { ...goldenView.council, stories: [letter(['ford'])] } };
    const tree = JSON.stringify(
      buildTree({
        view,
        account: { kind: 'anonymous' } as AccountState,
        connection: { state: 'online' } as unknown as Connection,
        chronicle: [],
        unseen: 0,
        elapsedSeconds: 0,
      }),
    );
    expect(tree).toContain('carta de vizinho');
    expect(tree).not.toContain('"lembrança"');
  }); // prettier-ignore
});
