import type { ViewState } from '@lotg/protocol';
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { ArtMode } from './mode';
import { HeroPortrait, loadPortraits, Portrait, type PortraitProps } from './Portrait';
import { PortraitArt } from './PortraitArt';

type Look = NonNullable<PortraitProps['look']>;

const sheets = import.meta.glob<string>('../{art,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const sheet = (name: string) =>
  Object.entries(sheets).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';

const parts = content.heroLookParts;
const ids = (part: keyof typeof parts) => Object.keys(parts[part]);
const look: Look = {
  skin: 'tan',
  face: 'oval',
  hair: 'short',
  hairColor: 'brown',
  brow: 'thin',
  beard: 'none',
  description: 'pele morena, rosto oval.',
  hash: '0badcafe',
};
const draw = (props: PortraitProps) => renderToString(<PortraitArt {...props} />);
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

describe('retrato', () => {
  it('desenha toda mistura de rosto, cabelo, barba e sobrancelha, sem número quebrado', () => {
    const seen = new Set<string>();
    for (const face of ids('face')) {
      for (const hair of ids('hair')) {
        for (const beard of ids('beard')) {
          for (const brow of ids('brow')) {
            const svg = draw({ classId: 'mage', look: { ...look, face, hair, beard, brow } });
            expect(svg).not.toMatch(/NaN|undefined|Infinity/);
            seen.add(svg);
          }
        }
      }
    }
    // Nenhuma combinação cai no desenho de outra: cada peça do conteúdo tem o seu.
    expect(seen.size).toBe(4 * 6 * 5 * 3);
  });

  it('tem tinta para cada pele, cabelo e classe, e toda tinta existe no tema', () => {
    const css = sheet('portraitArt.css');
    const themes = sheet('themes.css');
    for (const id of ids('skin')) expect(css).toContain(`.skin-${id}`);
    for (const id of ids('hairColor')) expect(css).toContain(`.hair-${id}`);
    for (const id of Object.keys(content.heroClasses)) {
      expect(css).toContain(`.portrait-${id}`);
      expect(draw({ classId: id })).toContain(`portrait-${id}`);
    }
    const used = [...css.matchAll(/var\((--vscode-[\w-]+)\)/g)].map((match) => match[1]!);
    expect(used.length).toBeGreaterThan(40);
    expect(used.filter((name) => !themes.includes(`${name}:`))).toEqual([]);
    const painted = Object.keys(content.heroClasses)
      .flatMap((classId) => [
        draw({ classId, look, injured: true, traitIds: Object.keys(content.heroTraits) }),
        draw({ classId }),
      ])
      .concat(ids('beard').map((beard) => draw({ look: { ...look, beard, hair: 'braided' } })))
      .join('');
    const paints = new Set([...painted.matchAll(/\bpt-(?!line\b|frame)[\w-]+/g)].map((m) => m[0]));
    expect([...paints].filter((paint) => !new RegExp(`\\.${paint}\\b(?!-)`).test(css))).toEqual([]);
  });

  it('marca cada traço e o ferimento, e o mesmo herói sai sempre igual', () => {
    const plain = draw({ classId: 'warrior', look });
    expect(draw({ classId: 'warrior', look })).toBe(plain);
    const variants = Object.keys(content.heroTraits).map((id) =>
      draw({ classId: 'warrior', look, traitIds: [id] }),
    );
    expect(new Set([plain, ...variants]).size).toBe(variants.length + 1);
    expect(draw({ classId: 'warrior', look, injured: true })).toContain('pt-blood');
    expect(plain).not.toContain('pt-blood');
  });

  it('peça, traço ou classe desconhecida cai na reserva; sem aparência, a silhueta da classe', () => {
    const odd = Object.fromEntries(Object.keys(look).map((key) => [key, 'zzz'])) as Look;
    const reserve = draw({ classId: 'bard', traitIds: ['zzz'], look: odd });
    expect(reserve).toContain('portrait-reserve');
    expect(reserve).toContain('pt-skin');
    expect(reserve).not.toMatch(/NaN|undefined/);
    const shapes = Object.keys(content.heroClasses).map((classId) => draw({ classId }));
    expect(new Set(shapes).size).toBe(shapes.length);
    expect(shapes.join('')).not.toMatch(/pt-skin|pt-lip|undefined/);
    expect(draw({})).toContain('portrait-reserve');
  });
});

describe('Portrait', () => {
  const hero = {
    classId: 'cleric',
    traitIds: ['devout'],
    look,
    injury: null,
  } as unknown as ViewState['guild']['heroes'][number];

  it('reserva a caixa até o desenho chegar', () => {
    const waiting = renderToString(<HeroPortrait hero={hero} />);
    expect(waiting).toContain('portrait-box');
    expect(waiting).not.toContain('<svg');
  });

  describe('com o desenho baixado', () => {
    beforeAll(loadPortraits);

    it('é decorativo, sem estilo embutido', () => {
      const markup = renderToString(<HeroPortrait hero={hero} />);
      expect(markup).toContain('<svg');
      expect(markup).toContain('aria-hidden="true"');
      expect(markup).not.toMatch(/style=|<style|<script/);
    });

    it('some no modo discreto, até a caixa', () => {
      expect(discreet(<HeroPortrait hero={hero} />)).toBe('');
      expect(discreet(<Portrait classId="mage" />)).toBe('');
    });
  });
});
