import { useArt } from '../art/mode';
import { Seal } from '../art/Seal';
import type { YearFeat } from '../ui/feats';
import { Icon } from './shared';

/**
 * Os Feitos de um ano, com o que falta à vista. O texto é o mesmo nos dois modos: o selo só o
 * acompanha, e no modo discreto um ícone de lista toma o lugar dele.
 */
export function FeatSeals(props: { year: number; feats: readonly YearFeat[] }) {
  const art = useArt();
  if (props.feats.length === 0) {
    return null;
  }
  const title = `year-feats-${props.year}`;
  return (
    <div class="feats" data-testid="year-feats">
      <h3 id={title}>
        Feitos do Ano {props.year}: {props.feats.filter((feat) => feat.earned).length} de{' '}
        {props.feats.length}
      </h3>
      <ul class={art ? 'feat-seals' : 'feat-list'} aria-labelledby={title}>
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
              <span class="muted">{feat.description}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
