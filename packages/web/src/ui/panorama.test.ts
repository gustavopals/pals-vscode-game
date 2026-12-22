import type { ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { goldenView, impoverishedView, initialView, siegeWaveView } from '../test-helpers';
import {
  panoramaDetails,
  panoramaHeadline,
  moonPhase,
  panoramaHour,
  panoramaProps,
  standingBuildings,
} from './panorama';

const props = (view: ViewState) => panoramaProps(view, 'day', 'full');
const upgrade = (view: ViewState, building: string) =>
  view.constructions.available.find((work) => work.building === building)!;

describe('da visão para o panorama', () => {
  it('o feudo do primeiro dia: só o que está de pé aparece', () => {
    expect(props(initialView).levels).toEqual({
      townHall: 1, farm: 1, lumberMill: 1, quarry: 1, goldMine: 1, housing: 1,
    }); // prettier-ignore
    expect(props(initialView)).toMatchObject({
      season: 'spring',
      mood: 'peace',
      works: [],
      outposts: [],
      garrison: false,
    });
    expect(props(goldenView).banner).toEqual({
      field: goldenView.settlement.crest!.colors.field,
      metal: goldenView.settlement.crest!.colors.figure,
    });
  });

  it('a obra em curso sai da lista das disponíveis: o edifício fica no nível de agora, com andaime', () => {
    const work = upgrade(initialView, 'housing');
    const view: ViewState = {
      ...initialView,
      constructions: {
        ...initialView.constructions,
        available: initialView.constructions.available.filter((row) => row !== work),
        queues: [
          {
            building: 'housing',
            label: work.label,
            targetLevel: 2,
            secondsRemaining: 60,
            totalSeconds: 100,
            progressPercent: 40,
            refund: [],
          },
        ],
      },
    };
    expect(props(view).levels.housing).toBe(1);
    expect(props(view).works).toEqual(['housing']);
    expect(panoramaDetails(view)).toContain(`Em obras: ${work.label}.`);
  });

  it('os níveis vêm do campo próprio da visão, até do edifício no teto', () => {
    const { buildings } = initialView.constructions;
    const view: ViewState = {
      ...initialView,
      constructions: {
        ...initialView.constructions,
        available: [],
        buildings: buildings!.map((row) => (row.id === 'granary' ? { ...row, level: 5 } : row)),
      },
    };
    expect(props(view).levels).toMatchObject({ granary: 5, housing: 1 });
    expect(props(view).levels).not.toHaveProperty('chapel');
    expect(panoramaDetails(view)).toContain('Nv5');
  });

  it('recibo antigo, sem o campo: um edifício fora de toda lista chegou ao teto: aparece no maior porte, sem nível inventado no texto', () => {
    const view: ViewState = {
      ...initialView,
      constructions: {
        ...initialView.constructions,
        buildings: undefined,
        available: initialView.constructions.available.filter((row) => row.building !== 'granary'),
      },
    };
    expect(standingBuildings(view)).toContainEqual({
      id: 'granary',
      level: null,
      label: view.resources.find((row) => row.storageBuilding === 'granary')!.storageLabel,
    });
    expect(props(view).levels.granary).toBeGreaterThan(10);
    expect(panoramaDetails(view)).not.toContain('99');
  });

  it('a fome e o Cerco mudam a situação; Cerco marcado e Cerco terminado ainda são paz', () => {
    expect(props(impoverishedView).mood).toBe('famine');
    expect(props(siegeWaveView).mood).toBe('siege');
    const siege = siegeWaveView.siege!;
    const at = (change: Partial<typeof siege>) =>
      props({ ...siegeWaveView, siege: { ...siege, ...change } }).mood;
    expect(at({ current: 0, scheduledInSeconds: 3600 })).toBe('peace');
    expect(at({ current: 0, scheduledInSeconds: 0 })).toBe('siege');
    expect(at({ current: 3, result: 'victory' })).toBe('peace');
    expect(panoramaHeadline(siegeWaveView)).toContain('a Horda acampa diante dos portões');
  });

  it('lê o dano de cada ala da frase da muralha, e uma frase desconhecida não vira estrago', () => {
    const { threat } = initialView;
    const walled = (left: string, center: string, right: string): ViewState => ({
      ...initialView,
      threat: {
        ...threat,
        defense: {
          ...threat.defense,
          palisadeLevel: 2,
          wall: { ...threat.defense.wall, hpText: { left, center, right } },
        },
      } as ViewState['threat'],
    });
    const view = walled(
      'Ala esquerda: 0 de 100 de vida.',
      'Centro: 40 de 100 de vida.',
      'Ala direita: 100 de 100 de vida.',
    );
    expect(props(view).wall).toEqual({ left: 'breached', center: 'cracked', right: 'whole' });
    expect(panoramaDetails(view)).toContain(
      'Muralha com dano. Ala esquerda: 0 de 100 de vida. Centro: 40 de 100 de vida.',
    );
    expect(props(walled('inteira', '', 'sem muralha')).wall).toEqual({
      left: 'whole',
      center: 'whole',
      right: 'whole',
    });
  });

  it('os postos vêm do mapa, com o estado em palavras; hexágono sem posto não conta', () => {
    const hex = (q: number, status: 'active' | 'damaged') => ({
      q, r: 0, terrain: 'forest' as const, terrainLabel: 'Floresta', fog: 'claimed' as const,
      site: null, label: 'Floresta', detail: '', actions: [],
      outpost: { id: `outpost-${q}`, status, readyInSeconds: null },
    }); // prettier-ignore
    const view: ViewState = {
      ...initialView,
      map: {
        ...initialView.map,
        hexes: [{ q: 0, r: 0 }, hex(1, 'active'), hex(2, 'damaged'), hex(3, 'active')],
      },
    };
    expect(props(view).outposts).toEqual(['active', 'damaged', 'active']);
    expect(panoramaDetails(view)).toContain('Postos avançados: 2 ativos, 1 danificado.');
  });

  it('nada que anda com o relógio entra na cena', () => {
    const later: ViewState = {
      ...initialView,
      calendar: {
        ...initialView.calendar,
        secondsToNextDay: initialView.calendar.secondsToNextDay - 30,
      },
      resources: initialView.resources.map((row) => ({ ...row, stock: row.stock + 5 })),
    };
    expect(props(later)).toEqual(props(initialView));
  });

  it('a luz segue o relógio de quem joga', () => {
    const at = (...hours: number[]) => hours.map(panoramaHour);
    expect(at(5, 7)).toEqual(['dawn', 'dawn']);
    expect(at(8, 16)).toEqual(['day', 'day']);
    expect(at(17, 19)).toEqual(['dusk', 'dusk']);
    expect(at(20, 23, 0, 4)).toEqual(['night', 'night', 'night', 'night']);
  });

  it('a fase da lua vem da data: novas, quartos e cheias conhecidos', () => {
    const on = (date: string) => moonPhase(Date.parse(date));
    expect(on('2024-04-08T18:21Z')).toBe(0); // o eclipse do Sol de abril de 2024
    expect(on('2024-04-15T19:13Z')).toBe(2);
    expect(on('2024-04-23T23:49Z')).toBe(4);
    expect(on('2024-05-01T11:27Z')).toBe(6);
    expect(on('2026-03-03T11:38Z')).toBe(4); // o eclipse da Lua de março de 2026
    expect(on('1999-12-22T17:31Z')).toBe(4);
  });

  it('as velas saem da frase do Rescaldo: mortos, prazo em curso, e nada inventado', () => {
    const mourning = (summary: string, endsInSeconds = 600) =>
      props({
        ...initialView,
        siege: {
          current: 3,
          result: 'victory',
          scheduledInSeconds: 0,
          aftermath: { summary, endsInSeconds },
        } as unknown as ViewState['siege'],
      }).mourning ?? false;
    const said = (dead: number) =>
      content.siegeTexts.aftermath.summary
        .replace('{ondas}', '3')
        .replace('{mortos}', String(dead));
    expect(mourning(said(2))).toBe(true);
    expect(mourning(said(0))).toBe(false);
    expect(mourning(said(2), 0)).toBe(false);
    expect(mourning('Outra frase, com 9 no meio.')).toBe(false);
    expect(props(initialView).mourning).toBeUndefined();
  });
});
