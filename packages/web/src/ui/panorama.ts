import type { ViewState, YearPortrait } from '@lotg/protocol';

import type {
  OutpostState,
  PanoramaHour,
  PanoramaMood,
  PanoramaProps,
  WingState,
} from '../art/panorama/types';

/**
 * Da visão do servidor para o panorama (V6B-T2): escolhe o que a cena mostra, sem regra nenhuma.
 * Tudo aqui já está à vista em alguma aba; o que a visão não diz, a cena não insinua.
 */

type StandingBuilding = {
  id: string;
  /** `null` quando a visão diz que o edifício existe mas não diz o nível (obras no teto). */
  level: number | null;
  /** O nome, nas palavras do servidor; `null` quando a visão não o traz. */
  label: string | null;
};

/** Os edifícios sem painel próprio com o nível: só a lista de obras fala deles. */
const ONLY_IN_WORKS = ['housing', 'granary', 'warehouse', 'chapel'] as const;

/** O porte desenhado quando a obra chegou ao teto: maior do que qualquer faixa do desenho. */
const LARGEST = 99;

/**
 * Os edifícios de pé, com o nível: a visão os traz num campo só (V6B-T1). O recibo gravado antes
 * dele não o tem, e aí o nível é juntado de onde aparece: as obras disponíveis, as em curso (o
 * edifício ainda está no nível anterior) e os painéis de cada ofício. Um edifício que não está em
 * lugar nenhum chegou ao teto, porque só então ele sai da lista de obras.
 */
export function standingBuildings(view: ViewState): StandingBuilding[] {
  if (view.constructions.buildings !== undefined) {
    return view.constructions.buildings.filter(({ level }) => level > 0);
  }
  const found = new Map<string, StandingBuilding>();
  const add = (id: string, level: number, label: string | null = null) =>
    found.set(id, { id, level, label: label ?? found.get(id)?.label ?? null });

  view.constructions.available.forEach((work) => add(work.building, work.fromLevel, work.label));
  view.constructions.queues.forEach((work) => {
    if (work !== null) {
      add(work.building, work.targetLevel - 1, work.label);
    }
  });
  add('townHall', view.settlement.townHallLevel);
  view.workers.forEach((row) => add(row.building, row.level, row.label));
  [view.guild, view.smithy, view.army, view.market].forEach((panel) =>
    add(panel.building, panel.level),
  );
  add('tavern', view.tavern.level);
  add(view.threat.watchtower.building, view.threat.watchtower.level);
  add(view.threat.defense.building, view.threat.defense.palisadeLevel);
  for (const id of ONLY_IN_WORKS) {
    if (!found.has(id)) {
      const label = view.resources.find((row) => row.storageBuilding === id)?.storageLabel ?? null;
      found.set(id, { id, level: null, label });
    }
  }
  return [...found.values()].filter(({ level }) => level !== 0);
}

/** A luz da cena, pela hora do relógio de quem joga: enfeite, sem relação com o dia do feudo. */
export function panoramaHour(hour: number): PanoramaHour {
  if (hour >= 5 && hour < 8) {
    return 'dawn';
  }
  if (hour >= 8 && hour < 17) {
    return 'day';
  }
  return hour >= 17 && hour < 20 ? 'dusk' : 'night';
}

/** O Cerco começou (a primeira onda já veio ou está vindo) e ainda não teve desfecho. */
function besieged({ siege }: ViewState): boolean {
  return (
    siege !== null && siege.result === null && (siege.current > 0 || siege.scheduledInSeconds <= 0)
  );
}

/** Uma lua nova conhecida (6 de janeiro de 2000, 18h14 UTC) e o mês das fases, em dias. */
const NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
const MOON_DAYS = 29.530588853;
const DAY_MS = 86_400_000;

/**
 * A fase da lua no céu de quem joga, em oitavos: 0 nova, 2 quarto crescente, 4 cheia, 6 quarto
 * minguante. Enfeite do relógio do aparelho, como a luz: o jogo não sabe da lua.
 */
export function moonPhase(now: number): number {
  const turns = (now - NEW_MOON_MS) / DAY_MS / MOON_DAYS;
  return Math.round((turns - Math.floor(turns)) * 8) % 8;
}

/**
 * O Rescaldo de um Cerco com mortos, lido da frase do servidor ("Mortos no feudo: 3."). Uma frase
 * de outra forma não acende vela nenhuma.
 */
function mourning({ siege }: ViewState): boolean {
  const aftermath = siege?.aftermath ?? null;
  return (
    aftermath !== null &&
    aftermath.endsInSeconds > 0 &&
    Number(/Mortos[^:]*: (\d+)/.exec(aftermath.summary)?.[1] ?? 0) > 0
  );
}

function panoramaMood(view: ViewState): PanoramaMood {
  if (besieged(view)) {
    return 'siege';
  }
  return view.famine === null ? 'peace' : 'famine';
}

const WINGS = ['left', 'center', 'right'] as const;

/**
 * O estado de uma ala, lido da frase da muralha ("Ala esquerda: 40 de 120 de vida."). Uma frase de
 * outra forma vale como muralha inteira: a cena nunca inventa um estrago.
 */
function wingState(text: string): WingState {
  const [, hp, full] = /(\d+) de (\d+)/.exec(text) ?? [];
  if (hp === undefined || full === undefined || Number(hp) >= Number(full)) {
    return 'whole';
  }
  return Number(hp) === 0 ? 'breached' : 'cracked';
}

function outposts(view: ViewState): OutpostState[] {
  return view.map.hexes.flatMap((hex) =>
    'outpost' in hex && hex.outpost !== undefined ? [hex.outpost.status] : [],
  );
}

export function panoramaProps(
  view: ViewState,
  hour: PanoramaHour,
  size: PanoramaProps['size'],
  moon?: number,
): PanoramaProps {
  const { wall } = view.threat.defense;
  return {
    size,
    hour,
    season: view.calendar.season,
    mood: panoramaMood(view),
    ...(moon === undefined ? {} : { moon }),
    ...(mourning(view) ? { mourning: true } : {}),
    levels: Object.fromEntries(
      standingBuildings(view).map(({ id, level }) => [id, level ?? LARGEST]),
    ),
    works: [
      ...view.constructions.queues.flatMap((work) => (work === null ? [] : [work.building])),
      ...(wall.repairOffer.repairingInSeconds === null ? [] : [view.threat.defense.building]),
    ],
    wall: {
      left: wingState(wall.hpText.left),
      center: wingState(wall.hpText.center),
      right: wingState(wall.hpText.right),
    },
    outposts: outposts(view),
    garrison: view.army.total > 0,
    banner: {
      field: view.settlement.crest?.colors.field ?? '',
      metal: view.settlement.crest?.colors.figure ?? '',
    },
  };
}

/** O feudo no fim de uma estação passada: à luz do dia, sem obra nem dano, que o registro não traz. */
export function portraitScene(
  portrait: YearPortrait,
  crest: ViewState['settlement']['crest'],
): PanoramaProps {
  const { season, levels, famine, outposts, garrison } = portrait;
  return {
    size: 'low',
    hour: 'day',
    season,
    mood: famine ? 'famine' : 'peace',
    levels,
    works: [],
    wall: { left: 'whole', center: 'whole', right: 'whole' },
    outposts,
    garrison,
    banner: { field: crest?.colors.field ?? '', metal: crest?.colors.figure ?? '' },
  };
}

const MOODS: Record<PanoramaMood, string> = {
  peace: 'O feudo está em paz.',
  famine: 'Falta comida: as lavouras secaram e há fila diante do Salão.',
  siege: 'Cerco: a Horda acampa diante dos portões.',
};

const OUTPOST_WORDS: Record<OutpostState, readonly [string, string]> = {
  active: ['ativo', 'ativos'],
  building: ['em obra', 'em obra'],
  damaged: ['danificado', 'danificados'],
};

/** A situação em uma linha: o que a cena diz de relance. */
export const panoramaHeadline = (view: ViewState): string =>
  `${view.calendar.seasonLabel}. ${MOODS[panoramaMood(view)]}`;

/** O resto do que a cena mostra, em frases: os edifícios, as obras, a muralha e os postos. */
export function panoramaDetails(view: ViewState): string {
  const buildings = standingBuildings(view).flatMap(({ level, label }) =>
    label === null ? [] : [level === null ? label : `${label} Nv${level}`],
  );
  const works = view.constructions.queues.flatMap((work) => (work === null ? [] : [work.label]));
  const { wall } = view.threat.defense;
  const damage = WINGS.map((wing) => wall.hpText[wing]).filter(
    (text) => wingState(text) !== 'whole',
  );
  const posts = outposts(view);
  const postText = (['active', 'building', 'damaged'] as const).flatMap((state) => {
    const count = posts.filter((post) => post === state).length;
    return count === 0 ? [] : [`${count} ${OUTPOST_WORDS[state][count === 1 ? 0 : 1]}`];
  });
  return [
    buildings.length === 0 ? '' : `De pé: ${buildings.join(', ')}.`,
    works.length === 0 ? '' : `Em obras: ${works.join(', ')}.`,
    damage.length === 0 ? '' : `Muralha com dano. ${damage.join(' ')}`,
    postText.length === 0 ? '' : `Postos avançados: ${postText.join(', ')}.`,
  ]
    .filter((sentence) => sentence !== '')
    .join(' ');
}
