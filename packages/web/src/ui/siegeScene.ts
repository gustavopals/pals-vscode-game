import type { ViewState } from '@lotg/protocol';

import type { SiegeMoment, SiegeSceneProps } from '../art/siege/types';
import type { PanoramaHour, WingState } from '../art/panorama/types';
import { remainingNow } from './format';
import { WINGS, wingLife, wingState, wingStates } from './panorama';
import { waveDecision } from './siege';

/**
 * O Cerco como cena e como tabela (v0.7, D3 e D4): o que a visão diz vira o momento, a legenda e
 * o estado de cada ala. Nada daqui olha para presságio nem para a Horda: a legenda e o desenho são
 * os mesmos com qualquer composição e com qualquer Torre.
 */

/** Com menos de uma hora no relógio, a primeira onda aparece no campo. É enfeite, não regra. */
const IN_SIGHT_SECONDS = 3600;

export function siegeMoment(view: ViewState, elapsed: number): SiegeMoment | null {
  const { siege } = view;
  if (siege === null) {
    return null;
  }
  if (siege.result !== null) {
    if (siege.result === 'fall') {
      return 'fall';
    }
    return view.warlord?.slain === true ? 'slain' : 'victory';
  }
  const fought = (waveDecision(view)?.wave ?? siege.current + 1) - 1;
  if (fought === 0) {
    return remainingNow(siege.scheduledInSeconds, elapsed) < IN_SIGHT_SECONDS
      ? 'sighted'
      : 'before';
  }
  return fought === 1 ? 'beasts' : 'longNight';
}

/** Os dois desfechos têm hora própria; no resto, a luz é a do relógio de quem joga. */
const FIXED_HOUR: Partial<Record<SiegeMoment, PanoramaHour>> = {
  victory: 'dawn',
  slain: 'dawn',
  fall: 'night',
};

/** O nível em que a Paliçada vira pedra, como no panorama: faixa do desenho. */
const STONE = 3;

export function siegeSceneProps(
  view: ViewState,
  moment: SiegeMoment,
  hour: PanoramaHour,
  size: SiegeSceneProps['size'],
): SiegeSceneProps {
  const { palisadeLevel, wall } = view.threat.defense;
  return {
    size,
    moment,
    hour: FIXED_HOUR[moment] ?? hour,
    season: view.calendar.season,
    wall: palisadeLevel === 0 ? 'none' : palisadeLevel < STONE ? 'wood' : 'stone',
    wings: wingStates(wall),
    hall: view.settlement.townHallLevel,
    garrison: view.army.total > 0,
    banner: {
      field: view.settlement.crest?.colors.field ?? '',
      metal: view.settlement.crest?.colors.figure ?? '',
    },
  };
}

export type WingRow = {
  wing: (typeof WINGS)[number];
  label: string;
  state: WingState;
  hp: number;
  maxHp: number;
  /** "128 de 200 de vida", na palavra do servidor. */
  text: string;
};

/** As três alas, para a tabela embaixo da cena; vazia sem muralha. */
export function wingRows(view: ViewState): WingRow[] {
  const { palisadeLevel, wall } = view.threat.defense;
  if (palisadeLevel === 0) {
    return [];
  }
  return WINGS.flatMap((wing) => {
    const life = wingLife(wall, wing);
    if (life === null) {
      return [];
    }
    const [label = '', ...rest] = wall.hpText[wing].split(': ');
    const text = rest.join(': ').replace(/\.$/, '');
    return [{ wing, label, state: wingState(wall, wing), hp: life[0], maxHp: life[1], text }];
  });
}

export const WING_WORDS: Record<WingState, { word: string; icon: string }> = {
  whole: { word: 'De pé', icon: 'check' },
  cracked: { word: 'Rachada', icon: 'warning' },
  breached: { word: 'Brecha', icon: 'error' },
};

const place = ({ wing, label }: WingRow) =>
  wing === 'center' ? `no ${label.toLowerCase()}` : `na ${label.toLowerCase()}`;

const list = (parts: readonly string[]) =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} e ${parts.at(-1)}`;

/** O que se vê da muralha depois de uma onda, em uma frase. */
function wallSentence(view: ViewState): string {
  const rows = wingRows(view);
  if (rows.length === 0) {
    return 'As carroças viradas ainda fecham as ruas.';
  }
  const breaches = rows.filter(({ state }) => state === 'breached').map(place);
  const cracks = rows.filter(({ state }) => state === 'cracked').map(place);
  if (breaches.length > 0) {
    return `Há ${breaches.length === 1 ? 'uma brecha' : 'brechas'} ${list(breaches)}.`;
  }
  return cracks.length > 0
    ? `A muralha está rachada ${list(cracks)}.`
    : 'A muralha continua de pé.';
}

/** A legenda da cena: diz a todos, em texto, o que a imagem mostra. */
export function siegeCaption(view: ViewState, moment: SiegeMoment, hour: PanoramaHour): string {
  const walled = view.threat.defense.palisadeLevel > 0;
  const snow = view.calendar.season === 'winter';
  const rival =
    view.warlord === undefined ? 'O estandarte da Horda' : `O estandarte de ${view.warlord.name}`;
  const folk = `a gente de ${view.settlement.name}`;
  const lying = snow ? 'na neve' : 'no chão';
  switch (moment) {
    case 'before':
      return walled
        ? `O campo está vazio. No caminho do norte já há um estandarte fincado ${lying}, e a última carroça de lenha entra pelo portão.`
        : `O campo está vazio, e não há muralha: carroças viradas e estrepes fecham as ruas. No caminho do norte já há um estandarte fincado ${lying}.`;
    case 'sighted':
      return `A primeira onda está à vista ${walled ? 'da muralha' : 'do feudo'}. As tochas acendem uma a uma, longe do alcance dos arcos.`;
    case 'beasts':
      return `A primeira onda recuou. ${wallSentence(view)} Entre os pinheiros há olhos que não são de gente.`;
    case 'longNight':
      return `${snow ? 'A nevasca esconde' : 'As nuvens escondem'} ${hour === 'night' ? 'a lua' : 'o sol'}, e a última onda se junta. ${wallSentence(view)} Há mais tochas no campo do que dá para contar.`;
    case 'slain':
      return `Amanheceu. ${rival} está caído ${lying}, e ${folk} sai para ver se é verdade.`;
    case 'victory':
      return `Amanheceu. ${rival} se afasta pela estrada do norte, e ${folk} sai ao campo, ainda em silêncio.`;
    case 'fall': {
      const gate = wingRows(view).some(
        ({ wing, state }) => wing === 'center' && state === 'breached',
      );
      return `${gate ? 'O portão cedeu' : 'A defesa cedeu'}. ${rival} está fincado diante das casas. Com uma lanterna na frente, ${folk} volta para o que ficou de pé.`;
    }
  }
}

type Report = ViewState['army']['reports'][number];

/** O relatório da última onda, se a visão o aponta e ainda o guarda. */
export function lastWaveReport(view: ViewState): Report | undefined {
  const id = view.siege?.lastReportId;
  return id === undefined ? undefined : view.army.reports.find((report) => report.id === id);
}

/** O que importa do relato, nas frases dele: a muralha, a Companhia, quem comandou e as torres. */
export function waveAftermath(report: Report): { icon: string; text: string }[] {
  return [
    ...report.wall
      .filter(({ start, end }) => start !== end)
      .map(({ text }) => ({ icon: 'shield', text })),
    ...(report.companyText === undefined
      ? []
      : [{ icon: 'organization', text: report.companyText }]),
    ...report.commanders.map(({ text }) => ({ icon: 'account', text })),
    ...report.factors
      .filter(({ factor, owner }) => factor === 'tower' && owner === 'player')
      .map(({ text }) => ({ icon: 'eye', text })),
  ];
}
