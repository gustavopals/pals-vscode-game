import type { ViewState } from '@lotg/protocol';

import { CardCorners, CardRibbon, CardScene, CardSeal } from '../art/CardScene';
import { BondPair } from '../art/Bond';
import { WithoutArt } from '../art/Portrait';
import type { PanoramaSeason } from '../art/panorama/types';
import type { Actions } from './actions';
import { LetterSender, type Neighbor, RegardList, sendersOf } from './Neighbors';
import { Icon } from './shared';
import {
  cardDeadline,
  cardOverdue,
  type CouncilCard as Card,
  type CouncilOption,
  expiresSoon,
  isDefaultOption,
  optionBlock,
} from '../ui/council';
import { capitalize } from '../ui/format';
import { nightEchoArt } from '../ui/night';
import { type BondStory, isLetter, type Story, STORY_ICON } from '../ui/memory';

/** Quem leva a resposta de cada folha. */
const commandOf = (card: Card | Story | BondStory) =>
  'heroes' in card
    ? 'lords.answerBond'
    : 'origin' in card
      ? 'lords.answerStory'
      : 'lords.answerCard';

/** Um id de elemento a partir do `instanceId` da carta, para ligar rótulos e descrições. */
const elementId = (instanceId: string, suffix: string) =>
  `card-${instanceId.replace(/[^A-Za-z0-9_-]/g, '-')}-${suffix}`;

/** A visão fecha `effectsText` com o que cada casa acha; a carta de vizinho diz isso em linhas próprias. */
const effectsWithoutRegard = ({ effectsText, regard = [] }: CouncilOption): string => {
  const tail = regard.map(({ text }) => `; ${text}`).join('');
  return tail !== '' && effectsText.endsWith(tail)
    ? effectsText.slice(0, -tail.length)
    : effectsText;
};

/**
 * Uma opção da carta: o botão com o verbo e, logo abaixo, o que ele custa e a consequência
 * conhecida (na frase do servidor), a pista do que pode vir depois e, se houver, o que impede a
 * escolha: o requisito que a tranca ou o que falta para pagá-la. A opção que o conselho aplica
 * sozinho, sem resposta, é dita por extenso. Nada é dito só por cor: cada estado tem ícone e
 * frase. O botão aponta para tudo isso (`aria-describedby`): quem chega a ele pelo teclado ouve
 * o preço antes de apertar `Enter`.
 */
function Option(props: {
  card: Card | Story | BondStory;
  option: CouncilOption;
  disabled: boolean;
  senders: readonly Neighbor[];
  actions: Actions;
}) {
  const { card, option } = props;
  const block = optionBlock(option);
  const about = elementId(card.instanceId, `option-${option.id}`);
  return (
    <li class={block === null ? 'card-option' : 'card-option card-option-blocked'}>
      <button
        type="button"
        class="card-choice"
        disabled={props.disabled || block !== null}
        aria-describedby={about}
        onClick={() =>
          props.actions.run(commandOf(card), {
            instanceId: card.instanceId,
            optionId: option.id,
          })
        }
      >
        {option.label}
      </button>
      <div id={about} class="card-option-about">
        <p class="card-effects">{effectsWithoutRegard(option)}</p>
        <RegardList regard={option.regard} senders={props.senders} />
        {block === null ? null : (
          <p class="card-block warning">
            <Icon name={block.kind === 'locked' ? 'lock' : 'warning'} /> {block.text}
          </p>
        )}
        <p class="card-hint">
          <Icon name="quote" /> {option.hint}
        </p>
        {option.year === undefined ? null : (
          <p class="card-year">
            <Icon name="calendar" /> {option.year}
          </p>
        )}
        {option.remembered === undefined ? null : (
          <p class="card-remembered">
            <Icon name="bookmark" /> {option.remembered}
          </p>
        )}
        {'defaultOptionId' in card && isDefaultOption(card, option) ? (
          <p class="card-auto muted">
            <Icon name="watch" /> Sem resposta, é isto que o conselho faz.
          </p>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Uma carta do Conselho (GDD §7): o momento narrativo do jogo, para ler antes de decidir. O
 * título, de onde a história vem (quando é a continuação de outra carta), a situação, as opções
 * lado a lado e, ao pé, o prazo em tempo real e o que o conselho faz se ele acabar. Tudo o que é
 * regra vem pronto do servidor; aqui só se desenha.
 *
 * Cada botão manda a resposta pelo comando `lords.answerCard`, o mesmo da árvore e da paleta.
 * Enquanto a resposta não volta (`answering`), sem ligação (`readOnly`) e depois que o prazo
 * acabou no relógio desta página, os botões ficam desabilitados, e a carta diz por quê.
 *
 * Uma história (V6C-T3) é a mesma folha com outra cera, outro papel e a fita de marcar página: diz de
 * que ano é a lembrança, não tem prazo e responde por `lords.answerStory`.
 *
 * A carta de vizinho (V7C-T3) chega pelo mesmo caminho das histórias, mas é uma carta: abre com quem a
 * mandou, em papel dobrado, e cada opção diz que casa se agrada e que casa se ofende.
 *
 * A história entre dois heróis (V6D-T1) é outra dessas, com os dois retratos no lugar da cena; mora na
 * aba Guilda e responde por `lords.answerBond`.
 *
 * A moldura, o lacre e a cena do tema (V6B-T5) são enfeite e somem no modo discreto; as opções
 * ficam sempre fora deles, na largura toda da folha.
 */
export function CouncilCard(props: {
  card: Card | Story | BondStory;
  elapsed: number;
  /** Sem ligação com o servidor: a carta se lê, mas não se responde. */
  readOnly: boolean;
  /** A resposta desta carta está a caminho do servidor. */
  answering: boolean;
  actions: Actions;
  /** As casas conhecidas, de onde sai o remetente de uma carta de vizinho. */
  neighbors?: ViewState['neighbors'];
  /** A estação do feudo, que a cena da carta acompanha. */
  season?: PanoramaSeason;
}) {
  const { card, elapsed } = props;
  const story = 'origin' in card;
  const bond = 'heroes' in card;
  const letter = story && !bond && isLetter(card);
  const senders = letter ? sendersOf(card, props.neighbors) : [];
  const overdue = !story && cardOverdue(card, elapsed);
  const soon = !story && !overdue && expiresSoon(card, elapsed);
  const title = elementId(card.instanceId, 'title');
  return (
    <article
      class={
        letter
          ? `council-card council-letter letter-${senders.length === 1 ? senders[0]!.crest.colors.field : 'many'}`
          : story
            ? 'council-card council-story'
            : 'council-card'
      }
      aria-labelledby={title}
      aria-busy={props.answering}
    >
      {letter ? null : <CardCorners />}
      {story && !letter ? <CardRibbon /> : null}
      {letter ? <LetterSender origin={card.origin} senders={senders} /> : null}
      <div class="card-lead">
        {bond ? (
          <BondPair heroes={card.heroes} theme={card.theme} />
        ) : (
          <CardScene
            theme={card.theme}
            season={props.season}
            scene={
              ('scene' in card ? card.scene : undefined) ??
              (story ? nightEchoArt(card.options) : undefined)
            }
          />
        )}
        <div class="card-words">
          {letter ? null : (
            <p class="card-kicker">
              <CardSeal />
              <span>
                <WithoutArt>
                  <Icon name={story ? STORY_ICON : 'mail'} />{' '}
                </WithoutArt>
                {story ? card.origin : 'Carta do Conselho'}
              </span>
              {story ? null : (
                <span class={soon || overdue ? 'card-deadline warning' : 'card-deadline'}>
                  <Icon name={soon || overdue ? 'warning' : 'watch'} />{' '}
                  {capitalize(cardDeadline(card, elapsed))}
                </span>
              )}
            </p>
          )}
          <h3 id={title} class="card-title">
            {card.title}
          </h3>
          {story || card.followsFrom === null ? null : (
            <p class="card-follows muted">
              <Icon name="history" /> {card.followsFrom.text}
            </p>
          )}
          <p class="card-text">{card.text}</p>
        </div>
      </div>
      <ul class="card-options" aria-label={`Opções de ${card.title}`}>
        {card.options.map((option) => (
          <Option
            key={option.id}
            card={card}
            option={option}
            senders={senders}
            disabled={props.readOnly || props.answering || overdue}
            actions={props.actions}
          />
        ))}
      </ul>
      {props.answering ? (
        <p class="card-foot" role="status">
          <Icon name="sync" /> Levando a sua decisão {bond ? 'à Guilda' : 'ao conselho'}…
        </p>
      ) : overdue ? (
        <p class="card-foot warning" role="status">
          <Icon name="warning" /> O prazo acabou: o conselho está decidindo sozinho, e a Crônica
          conta o que ele fizer.
        </p>
      ) : (
        <p class="card-foot muted">
          {bond
            ? `Sem pressa: a história espera a sua palavra. ${card.note}`
            : letter
              ? 'Sem pressa: a carta espera a sua resposta.'
              : story
                ? 'Uma lembrança não tem pressa: espera a sua resposta.'
                : card.expiryNote}
        </p>
      )}
    </article>
  );
}
