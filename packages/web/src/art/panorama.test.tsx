import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { Panorama, sceneOf } from './Panorama';
import { DRAWN_BUILDINGS, drawScene, panoramaKey } from './panorama/scene';
import type { PanoramaProps } from './panorama/types';

const sheets = import.meta.glob<string>('../{art/panorama,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const css = sheets['../art/panorama/panorama.css'] ?? sheets['./panorama/panorama.css'] ?? '';
const themes = sheets['../theme/themes.css'] ?? '';

const levels = (level: number) =>
  Object.fromEntries(DRAWN_BUILDINGS.map((building) => [building, level]));
const base: PanoramaProps = {
  season: 'spring',
  hour: 'day',
  mood: 'peace',
  levels: levels(3),
  works: [],
  wall: { left: 'whole', center: 'whole', right: 'whole' },
  outposts: ['active'],
  garrison: true,
  banner: { field: 'azure', metal: 'gold' },
  size: 'full',
};
const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
const HOURS = ['dawn', 'day', 'dusk', 'night'] as const;
const MOODS = ['peace', 'famine', 'siege'] as const;
const every: PanoramaProps[] = SEASONS.flatMap((season) =>
  HOURS.flatMap((hour) =>
    MOODS.flatMap((mood) =>
      [1, 4, 99].map((level) => ({
        ...base,
        season,
        hour,
        mood,
        levels: levels(level),
        wall: { left: 'cracked', center: 'whole', right: 'breached' } as const,
        works: level === 4 ? [...DRAWN_BUILDINGS] : [],
        outposts: ['active', 'building', 'damaged'] as const,
      })),
    ),
  ),
);
const markup = (props: PanoramaProps) => renderToString(<Panorama {...props} />);

describe('a cena do panorama', () => {
  it('desenha toda estação, hora, situação e porte sem número inválido, cor nem estilo no SVG', () => {
    for (const props of every) {
      const html = markup(props);
      expect(html).not.toMatch(/NaN|undefined|Infinity/);
      expect(html).not.toMatch(/\sstyle=|<style|<script|#[0-9a-f]{3,8}["';]|rgb/i);
    }
  });

  it('toda tinta usada tem regra na folha, e toda variável dela existe nos temas', () => {
    const used = new Set(
      every.flatMap((props) =>
        [...markup(props).matchAll(/class="([^"]+)"/g)].flatMap((match) => match[1]!.split(' ')),
      ),
    );
    const paints = [...used].filter((name) => /^(p|st)-/.test(name));
    expect(paints.length).toBeGreaterThan(50);
    for (const field of Object.keys(content.crestFields)) {
      expect(drawScene({ ...base, banner: { field, metal: 'gold' } }).live).toContain(`p-${field}`);
      paints.push(`p-${field}`);
    }
    expect(paints.filter((name) => !css.includes(`.${name} {`))).toEqual([]);
    const variables = [...css.matchAll(/var\((--vscode-[\w-]+)/g)].map((match) => match[1]!);
    expect(variables.filter((name) => !themes.includes(`${name}:`))).toEqual([]);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgb/i);
  });

  it('é enfeite para o leitor de tela', () => {
    expect(markup(base)).toMatch(/^<div [^>]*aria-hidden="true"/);
  });

  it('conhece todo edifício do conteúdo, e cada um deles muda a cena', () => {
    // O desenho da Academia vem com a tela dela (V7D-T3): até lá, o app a mostra sem figura.
    expect([...DRAWN_BUILDINGS].sort()).toEqual(
      content.BUILDING_IDS.filter((id) => id !== 'academy').sort(),
    );
    const drawing = (props: PanoramaProps) => JSON.stringify(drawScene(props));
    for (const building of DRAWN_BUILDINGS) {
      const at = (level: number) =>
        drawing({ ...base, levels: { ...base.levels, [building]: level } });
      const top = content.buildings[building].maxLevel;
      // O Salão existe desde a fundação: sem o nível dele, a cena mostra o menor.
      if (building !== 'townHall') {
        expect(at(0), `${building} de pé`).not.toBe(at(1));
      }
      expect(at(1), `${building} crescido`).not.toBe(at(top));
      expect(drawing({ ...base, works: [building] }), `${building} em obra`).not.toBe(
        drawing(base),
      );
    }
  });

  it('mostra o dano de cada ala e o estado de cada posto', () => {
    const land = (props: Partial<PanoramaProps>) => drawScene({ ...base, ...props }).land;
    for (const palisade of [1, 3, 6]) {
      const tall = { levels: { ...base.levels, palisade } };
      for (const wing of ['left', 'center', 'right'] as const) {
        const states = (['whole', 'cracked', 'breached'] as const).map((state) =>
          land({ ...tall, wall: { ...base.wall, [wing]: state } }),
        );
        expect(new Set(states).size, `${wing}, nível ${palisade}`).toBe(3);
      }
    }
    const posts = (['active', 'building', 'damaged'] as const).map((state) =>
      land({ outposts: [state] }),
    );
    expect(new Set([...posts, land({ outposts: [] })]).size).toBe(4);
  });

  it('a mesma situação dá sempre a mesma cena', () => {
    expect(drawScene(base)).toEqual(drawScene({ ...base }));
  });
});

describe('quando a cena é refeita', () => {
  const component = new Panorama(base, undefined);
  component.props = base;
  const copy = (): PanoramaProps => JSON.parse(JSON.stringify(base)) as PanoramaProps;

  it('nunca no tique do relógio: props novas com o mesmo conteúdo não a refazem', () => {
    expect(component.shouldComponentUpdate(copy())).toBe(false);
    expect(sceneOf(copy())).toBe(sceneOf(base));
    // A ordem das filas também não é novidade.
    expect(panoramaKey({ ...base, works: ['farm', 'quarry'] })).toBe(
      panoramaKey({ ...base, works: ['quarry', 'farm'] }),
    );
  });

  it.each([
    ['a estação', { season: 'winter' }],
    ['a hora', { hour: 'night' }],
    ['a situação', { mood: 'siege' }],
    ['um nível', { levels: { ...base.levels, farm: 4 } }],
    ['uma obra', { works: ['farm'] }],
    ['a muralha', { wall: { ...base.wall, left: 'cracked' } }],
    ['um posto', { outposts: ['damaged'] }],
    ['a guarnição', { garrison: false }],
    ['a bandeira', { banner: { field: 'gules', metal: 'gold' } }],
    ['o tamanho', { size: 'low' }],
    ['o ano com nome', { year: { id: 'wolf' } }],
  ] as const)('sim quando muda %s', (_what, change) => {
    expect(component.shouldComponentUpdate({ ...base, ...change })).toBe(true);
  });
});

describe('os encantos', () => {
  const land = (props: Partial<PanoramaProps>) => drawScene({ ...base, ...props }).land;
  const sky = (moon: number) => drawScene({ ...base, hour: 'night', moon }).sky;
  /** Onde cada encanto é posto na cena. */
  const SNOWMAN = 'translate(652 350)';
  const STORK = 'translate(429.5 322)';
  const FOX = 'translate(916 327)';
  const WOLF = 'translate(1036 243)';

  it('o boneco de neve só no inverno em paz, e a cegonha só na primavera em paz', () => {
    for (const season of SEASONS) {
      for (const mood of MOODS) {
        const scene = land({ season, mood });
        expect(scene.includes(SNOWMAN)).toBe(season === 'winter' && mood === 'peace');
        expect(scene.includes(STORK)).toBe(season === 'spring' && mood === 'peace');
      }
    }
    // Sem casa não há chaminé para o ninho.
    expect(land({ levels: { ...base.levels, housing: 0 } })).not.toContain(STORK);
  });

  it('a raposa só de noite e sem a Horda à porta; o lobo uiva só na lua cheia', () => {
    for (const hour of HOURS) {
      expect(land({ hour }).includes(FOX)).toBe(hour === 'night');
    }
    expect(land({ hour: 'night', mood: 'siege' })).not.toContain(FOX);
    for (let moon = 0; moon < 8; moon++) {
      expect(land({ hour: 'night', moon }).includes(WOLF)).toBe(moon === 4);
    }
  });

  it('cada fase da lua tem o seu desenho, e só de noite ela refaz a cena', () => {
    expect(new Set(Array.from({ length: 8 }, (_, moon) => sky(moon))).size).toBe(8);
    expect(drawScene({ ...base, hour: 'night' }).sky).toBe(sky(4));
    const key = (hour: PanoramaProps['hour'], moon: number) => panoramaKey({ ...base, hour, moon });
    expect(key('day', 1)).toBe(key('day', 5));
    expect(key('night', 1)).not.toBe(key('night', 5));
  });

  it('as velas ardem diante da Capela só no luto, e só com ela de pé', () => {
    const flames = (props: Partial<PanoramaProps>) =>
      drawScene({ ...base, ...props }).live.match(/pan-flame/g)?.length ?? 0;
    expect(flames({ mourning: true })).toBe(flames({}) + 6);
    const bare = { ...base.levels, chapel: 0 };
    expect(flames({ mourning: true, levels: bare })).toBe(flames({ levels: bare }));
    expect(panoramaKey({ ...base, mourning: true })).not.toBe(panoramaKey(base));
  });
});
