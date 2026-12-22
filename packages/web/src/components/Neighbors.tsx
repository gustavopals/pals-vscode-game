import type { ViewState } from '@lotg/protocol';

import { CardSeal } from '../art/CardScene';
import { Crest } from '../art/Crest';
import { NeighborFace } from '../art/HouseArt';
import { useArt } from '../art/mode';
import { WithoutArt } from '../art/Portrait';
import type { CouncilOption } from '../ui/council';
import { capitalize } from '../ui/format';
import { LETTER_ICON, type Story } from '../ui/memory';
import { Icon } from './shared';

/**
 * As casas vizinhas (v0.7, Fase C), como a visão as conta: só as que já escreveram, com a frase de
 * quem escreve e a estima em palavras. Quem ainda não escreveu não aparece nem como lugar vazio.
 */
export type Neighbor = NonNullable<ViewState['neighbors']>['houses'][number];

export const NEIGHBORS_SECTION = 'kingdom-neighbors';

/** O brasão, que some no modo discreto como todo desenho. */
function HouseCrest(props: { house: Neighbor }) {
  return useArt() ? <Crest crest={props.house.crest} /> : null;
}

function NeighborRow(props: { house: Neighbor }) {
  const { house } = props;
  const { before } = house;
  return (
    <li class="neighbor" data-house={house.id}>
      <div class="neighbor-face">
        <NeighborFace face={house.face} />
        <HouseCrest house={house} />
      </div>
      <div class="neighbor-words">
        <h3>{house.name}</h3>
        <p class="neighbor-person">{house.person}</p>
        <p>{house.about}</p>
        <p class="neighbor-regard">
          <Icon name="quote" /> {house.regard}
        </p>
        <p class="muted neighbor-last">
          <Icon name={LETTER_ICON} /> Última carta: “{house.last.title}”, no Ano {house.last.year}.
        </p>
        {before === undefined ? null : (
          <p class="muted neighbor-before">
            <NeighborFace face={before.face} crop /> <span>Antes, quem escrevia: {before.person}.</span>
          </p>
        )}
      </div>
    </li>
  );
} // prettier-ignore

/** No Reino, a vizinhança que já se apresentou. Antes da primeira carta não há seção. */
export function NeighborsPanel(props: { neighbors: ViewState['neighbors'] }) {
  const houses = props.neighbors?.houses ?? [];
  return houses.length === 0 ? null : (
    <section
      class="neighbors-panel"
      id={NEIGHBORS_SECTION}
      aria-labelledby="kingdom-neighbors-title"
    >
      <h2 id="kingdom-neighbors-title">Os vizinhos</h2>
      <ul class="neighbors">
        {houses.map((house) => (
          <NeighborRow key={house.id} house={house} />
        ))}
      </ul>
    </section>
  );
}

/** Quem mandou a carta, na ordem da visão. A casa que a visão não traz fica só na frase de origem. */
export const sendersOf = (card: Story, neighbors: ViewState['neighbors']): readonly Neighbor[] =>
  (card.houses ?? []).flatMap((id) => neighbors?.houses.find((house) => house.id === id) ?? []);

/** O alto da carta: o rosto, o brasão e o nome de quem escreve; na briga, um lado diante do outro. */
export function LetterSender(props: { origin: string; senders: readonly Neighbor[] }) {
  const { senders } = props;
  return (
    <header class={senders.length > 1 ? 'letter-from letter-from-two' : 'letter-from'}>
      <p class="letter-origin">
        <WithoutArt>
          <Icon name={LETTER_ICON} />{' '}
        </WithoutArt>
        {props.origin}
      </p>
      {senders.length === 0 ? null : (
        <ul class="letter-sides" aria-label="Quem escreve">
          {senders.map((house) => (
            <li key={house.id} class="letter-side">
              <span class="letter-face">
                <NeighborFace face={house.face} crop />
                <HouseCrest house={house} />
              </span>
              <span class="letter-name">
                <strong>{house.person}</strong>
                <span>{house.name}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <CardSeal />
    </header>
  );
}

/** O que cada casa acha da escolha: ícone, brasão e a frase do servidor, nunca só a cor. */
export function RegardList(props: {
  regard: CouncilOption['regard'];
  senders: readonly Neighbor[];
}) {
  const { regard = [], senders } = props;
  return regard.length === 0 ? null : (
    <ul class="card-regard">
      {regard.map(({ house, pleased, text }) => {
        const sender = senders.find(({ id }) => id === house);
        return (
          <li key={house} class={pleased ? 'regard-pleased' : 'regard-offended'}>
            <Icon name={pleased ? 'thumbsup' : 'thumbsdown'} />
            {sender === undefined ? null : <HouseCrest house={sender} />}
            <span>{capitalize(text)}.</span>
          </li>
        );
      })}
    </ul>
  );
}
