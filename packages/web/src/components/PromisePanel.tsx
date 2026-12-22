import { CardSeal } from '../art/CardScene';
import { PROMISE_ICON, type PromiseView } from '../ui/memory';
import type { Actions } from './actions';
import { formatNumber } from './format';
import { Icon } from './shared';

/**
 * A promessa do ano no Reino (V6C-T4), ao lado do Renome: a palavra dada ao povo, entre aspas e em
 * pergaminho, para não se confundir com Voto (desafio que se marca) nem com Feito (selo que se
 * ganha). Cumprida, a folha recebe o lacre e mostra o título.
 */
export function PromisePanel(props: {
  promise: PromiseView | undefined;
  disabled: boolean;
  actions: Actions;
}) {
  const { promise } = props;
  if (promise === undefined) {
    return null;
  }
  const { made } = promise;
  return (
    <section
      class={made?.fulfilled ? 'promise promise-kept' : 'promise'}
      aria-labelledby="promise-title"
      data-testid="promise"
    >
      {made?.fulfilled ? <CardSeal /> : null}
      <div>
        <h2 id="promise-title">A promessa do Ano {promise.year}</h2>
        {made === null ? (
          <>
            <p>{promise.text}</p>
            <button
              type="button"
              disabled={props.disabled}
              onClick={() => props.actions.run('lords.makePromise')}
            >
              <Icon name={PROMISE_ICON} /> Ouvir as promessas…
            </button>
          </>
        ) : (
          <>
            <p class="promise-words">“{made.label}”</p>
            {made.fulfilled ? (
              <p>{promise.text}</p>
            ) : (
              <>
                <p>
                  {made.goal}
                  {made.progress === undefined ? null : (
                    <strong class="promise-count">
                      {' '}
                      {formatNumber(made.progress.current)} de {formatNumber(made.progress.total)}
                    </strong>
                  )}
                </p>
                {made.progress === undefined ? null : (
                  <progress
                    max={made.progress.total}
                    value={made.progress.current}
                    aria-labelledby="promise-title"
                  />
                )}
                <p class="muted">Título de quem cumpre: {made.title}.</p>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
