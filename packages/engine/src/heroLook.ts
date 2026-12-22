import { heroLookParts, type HeroLookPartId } from '@lotg/content';

import { scramble } from './crest';
import { hashText } from './hash';
import type { GameState, HeroLookView } from './types';

/**
 * A aparência fixa de um herói (roadmap da v0.6, V6B-T1), calculada na visão: função pura da
 * fundação do feudo e do identificador do herói. Sem o gerador do estado, sem sorteio, sem estado
 * novo e sem mudar nada da partida: o mesmo herói tem o mesmo rosto em qualquer navegador e a
 * cada leitura.
 *
 * **A semente não entra na conta**, como no brasão (`crest.ts`): a da Temporada é secreta até o
 * fecho (D-27), e um rosto calculado dela deixaria recuperá-la. O instante da fundação
 * (`settings.realOriginMs`) é próprio de cada feudo, nunca muda e já é público pelo brasão.
 *
 * Cada peça é escolhida por conta própria, sem depender das outras e sem ler nome, classe ou
 * forma de tratamento: nenhuma peça é gênero, e o nome não deduz nada.
 */

const PART_IDS = Object.keys(heroLookParts) as HeroLookPartId[];

function pick(origin: number, heroId: string, part: HeroLookPartId): string {
  const options = Object.keys(heroLookParts[part]);
  return options[scramble(hashText(`rosto:${origin}:${heroId}:${part}`)) % options.length]!;
}

/** Os oito dígitos que identificam o rosto: dependem só das peças, nunca da fundação. */
function lookHash(pieces: Record<HeroLookPartId, string>): string {
  const text = PART_IDS.map((part) => `${part}=${pieces[part]}`).join(';');
  return scramble(hashText(`rosto-peças:${text}`))
    .toString(16)
    .padStart(8, '0');
}

function describe(pieces: Record<HeroLookPartId, string>): string {
  const label = <P extends HeroLookPartId>(part: P) =>
    (heroLookParts[part] as Record<string, string>)[pieces[part]]!;
  const hair = pieces.hair === 'bald' ? label('hair') : `${label('hair')} ${label('hairColor')}`;
  return `${[label('skin'), label('face'), hair, label('brow'), label('beard')].join(', ')}.`;
}

export function heroLookView(state: GameState, heroId: string): HeroLookView {
  const origin = state.settings.realOriginMs;
  const pieces = Object.fromEntries(
    PART_IDS.map((part) => [part, pick(origin, heroId, part)]),
  ) as Record<HeroLookPartId, string>;
  return { ...pieces, description: describe(pieces), hash: lookHash(pieces) };
}
