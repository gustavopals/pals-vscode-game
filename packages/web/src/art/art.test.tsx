import type { ViewState } from '@lotg/protocol';
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { FeatSeals } from '../components/FeatSeals';
import { Header } from '../components/Header';
import { YearChronicle } from '../components/YearChronicle';
import { THEMES } from '../services/preferences';
import { gameEvent, goldenView } from '../test-helpers';
import { lastEndedYear, yearFeats } from '../ui/feats';
import { Crest, CrestNiche, type CrestPieces } from './Crest';
import { CREST_FIGURES } from './crestFigures';
import { FEAT_ART } from './featShapes';
import { ArtMode } from './mode';
import { rimPath, Seal } from './Seal';

const sheets = import.meta.glob<string>('../{art,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const artCss = sheets['../art/art.css'] ?? sheets['./art.css'] ?? '';
const themesCss = sheets['../theme/themes.css'] ?? '';

const crest = goldenView.settlement.crest!;
const actions = { run: () => {}, order: () => {}, playNow: () => {} };
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

const ended = (year: number, feats: string) => ({
  ...gameEvent(year, 'yearEnded', `Encerra-se o ano ${year}.`),
  data: { year, feats, score: 100, legacy: 10 },
});

describe('brasão no app', () => {
  it('tem desenho e cor para cada peça que o motor manda', () => {
    expect(Object.keys(CREST_FIGURES).sort()).toEqual(Object.keys(content.crestFigures).sort());
    for (const id of Object.keys(content.crestFields)) {
      expect(artCss).toContain(`.crest-field-${id}`);
      expect(artCss).toContain(`.crest-second-${id}`);
    }
    for (const id of Object.keys(content.crestMetals)) {
      expect(artCss).toContain(`.crest-second-${id}`);
      expect(artCss).toContain(`.art-${id} `);
    }
    for (const partition of Object.keys(content.crestPartitions)) {
      expect(renderToString(<Crest crest={{ ...crest, partition }} />)).toContain('crest-second"');
    }
  });

  it('peça que o app ainda não conhece vira o desenho de reserva, sem quebrar', () => {
    const future: CrestPieces = {
      partition: 'nova',
      figure: 'nova',
      colors: { field: 'nova', second: 'nova', figure: 'nova' },
      description: 'Campo novo.',
    };
    expect(renderToString(<Crest crest={future} />)).toContain('art-fill-1');
  });
});

describe('selos dos Feitos', () => {
  it('todo Feito do conteúdo tem selo próprio, e um desconhecido usa o de reserva', () => {
    // Os selos dos Feitos longos vêm com a tela da Academia (V7D-T3): até lá, usam o de reserva.
    const long = new Set<string>(content.longFeats.map((feat) => feat.id));
    for (const { id } of content.feats.filter((feat) => !long.has(feat.id))) {
      expect(Object.keys(FEAT_ART), id).toContain(id);
    }
    expect(Object.keys(FEAT_ART)).toHaveLength(14);
    expect(renderToString(<Seal id="aindaNaoExiste" earned />)).toContain('seal-rim');
  });

  it('ganho é metal com fita; por ganhar é só o contorno', () => {
    const earned = renderToString(<Seal id="firstWinter" earned />);
    const missing = renderToString(<Seal id="firstWinter" earned={false} />);
    expect(earned).toContain('art-ice');
    expect(earned).toContain('seal-ribbon');
    expect(missing).toContain('seal-dry');
    expect(missing).not.toContain('seal-ribbon');
    expect(missing).not.toContain('art-ice');
  });

  it('dois selos na mesma página não dividem o identificador do brilho', () => {
    const html = renderToString(
      <div>
        <Seal id="feint" earned />
        <Seal id="rescue" earned />
      </div>,
    );
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });

  it('a borda é irregular, estável por Feito e sem número inválido', () => {
    expect(rimPath('feint')).toBe(rimPath('feint'));
    expect(rimPath('feint')).not.toBe(rimPath('rescue'));
    expect(rimPath('feint')).not.toContain('NaN');
  });
});

describe('o que a política de conteúdo e os temas pedem', () => {
  const drawings = [
    <Crest crest={crest} />,
    <CrestNiche crest={crest} />,
    ...[...Object.keys(FEAT_ART), 'outro'].flatMap((id) => [
      <Seal id={id} earned />,
      <Seal id={id} earned={false} />,
    ]),
  ].map((node) => renderToString(node));

  it('nenhum desenho leva estilo embutido nem cor fixa, e todos são só enfeite', () => {
    for (const html of drawings) {
      expect(html).not.toMatch(/\sstyle=|<style|#[0-9a-f]{3,8}\b(?!\))/i);
      expect(html).not.toMatch(/NaN|undefined/);
      expect(html).toMatch(/^<svg[^>]*aria-hidden="true"/);
    }
  });

  it('art.css não tem cor, e cada variável que usa existe nos três temas', () => {
    const css = artCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    const used = [...new Set([...css.matchAll(/--vscode-[\w-]+/g)].map((match) => match[0]))];
    expect(used.length).toBeGreaterThan(20);
    for (const name of used) {
      expect(themesCss.split(`${name}:`).length - 1, name).toBe(THEMES.length);
    }
  });
});

describe('modo discreto: nenhuma arte, a mesma informação', () => {
  const header = <Header view={goldenView} elapsed={0} />;
  const feats = yearFeats(1, [ended(1, 'firstWinter,rescue')], goldenView.feats);

  it('o cabeçalho troca o desenho pela descrição à vista', () => {
    const normal = renderToString(header);
    expect(normal).toContain('<svg');
    expect(normal).toContain(`<p class="sr-only">Brasão: ${crest.description}`);
    const quiet = discreet(header);
    expect(quiet).not.toContain('<svg');
    expect(quiet).toContain(`<p class="season muted">Brasão: ${crest.description}`);
  });

  it('uma visão antiga, sem brasão, não mostra nem promete um', () => {
    const { crest: _none, ...settlement } = goldenView.settlement;
    void _none;
    const old: ViewState = { ...goldenView, settlement };
    expect(renderToString(<Header view={old} elapsed={0} />)).not.toContain('Brasão');
  });

  it('os Feitos viram lista com os mesmos nomes, regras e situação', () => {
    const text = (html: string) => html.replace(/<[^>]+>/g, '');
    const list = <FeatSeals name="teste" title="Feitos do Ano 1: 2 de 6" feats={feats} />;
    expect(discreet(list)).not.toContain('<svg');
    expect(text(discreet(list))).toBe(text(renderToString(list)));
    expect(text(discreet(list))).toContain('Feitos do Ano 1: 2 de 6');
  });

  it('a Crônica do Ano mostra os Feitos do ano escolhido ou do último encerrado', () => {
    const events = [ended(1, 'firstWinter'), ended(2, 'saboteur,intactWall')];
    const page = (selected: number | null) => (
      <YearChronicle
        completedYears={[1, 2]}
        selected={selected}
        loading={false}
        events={events}
        crest={crest}
        feats={goldenView.feats}
        actions={actions}
      />
    );
    expect(renderToString(page(null))).toContain('Feitos do Ano 2: 2 de');
    expect(renderToString(page(1))).toContain('Feitos do Ano 1: 1 de');
    expect(renderToString(page(1))).toContain('<svg');
    expect(discreet(page(1))).not.toContain('<svg');
    expect(discreet(page(1))).toContain(crest.description);
  });
});

describe('yearFeats', () => {
  it('marca só o que o evento diz, na ordem da visão', () => {
    const feats = yearFeats(1, [ended(1, 'rescue')], goldenView.feats);
    expect(feats.map((feat) => feat.id)).toEqual(content.scoringFeats.map((feat) => feat.id));
    expect(feats.filter((feat) => feat.earned).map((feat) => feat.id)).toEqual(['rescue']);
  });

  it('sem o evento do ano ou sem a lista da visão, não afirma nada', () => {
    expect(yearFeats(2, [ended(1, 'rescue')], goldenView.feats)).toEqual([]);
    expect(yearFeats(1, [ended(1, 'rescue')], undefined)).toEqual([]);
    expect(lastEndedYear([])).toBeNull();
  });

  it('um Feito ganho que a visão não conhece aparece, sem nome inventado', () => {
    const last = yearFeats(1, [ended(1, 'futuro')], goldenView.feats).at(-1);
    expect(last).toMatchObject({ id: 'futuro', earned: true });
  });
});
