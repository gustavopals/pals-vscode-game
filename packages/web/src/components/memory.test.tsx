import type { ViewState } from '@lotg/protocol';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import { ArtMode } from '../art/mode';
import { initialView, mealCard } from '../test-helpers';
import { CouncilCard } from './CouncilCard';
import { PromisePanel } from './PromisePanel';
import { WarlordPanel } from './WarlordPanel';

const actions = { order() {}, run() {}, playNow() {} };
const show = (node: preact.ComponentChild, art = true) =>
  renderToString(<ArtMode.Provider value={art}>{node}</ArtMode.Provider>);

describe('a lembrança do Conselho', () => {
  const story = {
    instanceId: 'story-1',
    title: 'A estrangeira voltou',
    theme: 'road' as const,
    origin: 'Uma lembrança do Ano 1.',
    text: 'Ela parou diante do Salão.',
    options: mealCard.options,
  };
  const sheet = (card: typeof story | typeof mealCard, art = true) =>
    show(
      <CouncilCard card={card} elapsed={0} readOnly={false} answering={false} actions={actions} />,
      art,
    );

  it('é a mesma folha com outra fita, sem prazo e sem a opção do conselho', () => {
    const html = sheet(story);
    expect(html).toContain('council-story');
    expect(html).toContain('card-ribbon');
    expect(html).toContain(story.origin);
    expect(html).not.toMatch(/card-deadline|Carta do Conselho|Sem resposta/);
    expect(sheet(mealCard)).not.toMatch(/council-story|card-ribbon/);
    expect(sheet(story, false)).not.toContain('<svg');
  });

  it('a opção lembrada leva a frase da visão, e as outras nada', () => {
    const [first, ...rest] = mealCard.options;
    const remembered = 'O povo guarda esta.';
    const html = sheet({ ...mealCard, options: [{ ...first!, remembered }, ...rest] });
    expect(html.split(remembered)).toHaveLength(2);
    // As opções que o Conselho não lembra não levam o aviso (o conteúdo de hoje lembra a maioria).
    const plain = {
      ...mealCard,
      options: mealCard.options.map((option) => {
        const copy: Record<string, unknown> = { ...option };
        delete copy.remembered;
        return copy as typeof option;
      }),
    };
    expect(sheet(plain)).not.toContain('card-remembered');
  });
});

describe('o rival', () => {
  const warlord = (slain: boolean): ViewState['warlord'] => ({
    name: 'Ygra Três Cicatrizes',
    slain,
    crest: initialView.settlement.crest ?? {
      partition: 'chief',
      figure: 'wolf',
      colors: { field: 'gules', second: 'sable', figure: 'silver' },
      description: 'campo vermelho, com lobo de prata',
    },
    text: 'Ygra conduz a Horda.',
  });

  it('o estandarte tomba com ele; no modo discreto fica o texto; sem o campo, nada', () => {
    expect(show(<WarlordPanel warlord={warlord(false)} />)).not.toContain('war-banner-fallen');
    expect(show(<WarlordPanel warlord={warlord(true)} />)).toContain('war-banner-fallen');
    const discreet = show(<WarlordPanel warlord={warlord(true)} />, false);
    expect(discreet).not.toContain('<svg');
    expect(discreet).toContain('Estandarte tombado');
    expect(show(<WarlordPanel warlord={undefined} />)).toBe('');
  });
});

describe('a promessa do ano', () => {
  const made = {
    id: 'openRoads',
    label: 'Abrir as estradas',
    goal: 'Enviar 8 expedições.',
    title: 'Senhor das Estradas',
    fulfilled: false,
  };
  const panel = (promise: ViewState['promise']) =>
    show(<PromisePanel promise={promise} disabled={false} actions={actions} />);
  const base = { year: 2, text: 'Texto da visão.', options: [], reminder: null };

  it('mostra a barra só quando há o que contar, e o lacre só quando se cumpre', () => {
    expect(panel(undefined)).toBe('');
    expect(panel({ ...base, made })).not.toMatch(/<progress|card-seal|<button/);
    const counted = panel({ ...base, made: { ...made, progress: { current: 3, total: 8 } } });
    expect(counted).toContain('3 de 8');
    expect(counted).toContain('<progress');
    const kept = panel({ ...base, made: { ...made, fulfilled: true } });
    expect(kept).toContain('card-seal');
    expect(kept).toContain('Texto da visão.');
    expect(panel({ ...base, made: null })).toContain('<button');
  });
});
