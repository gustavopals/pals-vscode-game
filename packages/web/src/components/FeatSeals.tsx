import { useArt } from '../art/mode';
import { Seal } from '../art/Seal';
import type { SealFeat } from '../ui/feats';
import { Icon } from './shared';

/**
 * Um grupo de Feitos, com o que falta à vista. O texto é o mesmo nos dois modos: o selo só o
 * acompanha, e no modo discreto um ícone de lista toma o lugar dele.
 */
export function FeatSeals(props: { name: string; title: string; feats: readonly SealFeat[] }) {
  const art = useArt();
  if (props.feats.length === 0) {
    return null;
  }
  const titleId = `${props.name}-title`;
  return (
    <div class="feats" data-testid={props.name}>
      <h3 id={titleId}>{props.title}</h3>
      <ul class={art ? 'feat-seals' : 'feat-list'} aria-labelledby={titleId}>
        {props.feats.map((feat) => (
          <li key={feat.id} data-feat={feat.id}>
            {art ? (
              <Seal id={feat.id} earned={feat.earned} />
            ) : (
              <Icon name={feat.earned ? 'check' : 'circle-large-outline'} />
            )}
            <div>
              <strong>{feat.label}</strong>
              <span class="feat-state">{feat.earned ? 'Conquistado' : 'Por conquistar'}</span>
              {feat.note === undefined ? null : <span class="muted">{feat.note}</span>}
              <span class="muted">{feat.description}</span>
              {feat.phrase === undefined ? null : <q class="feat-phrase">{feat.phrase}</q>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
