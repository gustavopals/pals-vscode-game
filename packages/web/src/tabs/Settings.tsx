import { useState } from 'preact/hooks';

import { formatNewGameHash } from '../app/router';
import { Icon } from '../components/shared';
import type { NotificationLevel } from '../notifications/policy';
import { type Preferences, THEMES, type ThemeId } from '../services/preferences';
import { THEME_LABELS } from '../theme/theme';

const LEVELS: Array<{ value: NotificationLevel; label: string; hint: string }> = [
  { value: 'silent', label: 'Silencioso', hint: 'nenhum aviso' },
  {
    value: 'essential',
    label: 'Essenciais',
    hint: 'só o que pede ação, como a fome, o frio e a gente que vai embora',
  },
  { value: 'all', label: 'Todos', hint: 'também obras, aldeões e objetivos concluídos' },
];

/** A dificuldade, o ritmo e a semente do feudo aberto, com os textos que vieram do servidor. */
export type GameSettings = {
  difficultyLabel: string;
  paceLabel: string;
  /** O que a dificuldade muda, em uma frase; `null` se o servidor ainda não a mandou. */
  difficultyAbout: string | null;
  /** Semente da partida pessoal (D-19); ausente em visões antigas. */
  seed?: string | undefined;
  vigil?: { hourLocal: number; timezone: string; text: string; warning: string | null };
  siegeText?: string | null;
};

/**
 * Preferências deste navegador (a Vigília também vai para o feudo aberto) e, no fim, a dificuldade e o
 * ritmo do feudo aberto, só para leitura: foram escolhidos ao fundá-lo.
 */
/** O texto digitado fica aqui até sair do campo: a tela se redesenha a cada segundo e o apagaria. */
function TimezoneField(props: {
  value: string;
  current: string | undefined;
  onChange: (timezone: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      name="vigilTimezone"
      type="text"
      value={draft ?? props.value}
      placeholder="America/Sao_Paulo"
      onInput={(event) => setDraft((event.target as HTMLInputElement).value)}
      onBlur={(event) => {
        const timezone = (event.target as HTMLInputElement).value.trim();
        setDraft(null);
        if (timezone.length > 0 && timezone !== props.current) props.onChange(timezone);
      }}
    />
  );
}

export function SettingsTab(props: {
  preferences: Preferences;
  /** O tema em uso (a escolha ou o do sistema). */
  theme: ThemeId;
  /** O navegador tem a Notification API. */
  browserNotificationsSupported: boolean;
  /** `null` sem feudo aberto. */
  game: GameSettings | null;
  /**
   * A saída do ranking de ouro (ADR 0021), que é da conta e não do navegador; `null` sem conta.
   * `listed` é `null` enquanto não foi lido do servidor.
   */
  ranking?: { listed: boolean | null; saving: boolean } | null;
  onRanking?: (listed: boolean) => void;
  onChange: (patch: Partial<Preferences>) => void;
  onBrowserNotifications: (enabled: boolean) => void;
  /** "Nova partida…": é onde se escolhe outra dificuldade ou outro ritmo. */
  onNewGame: () => void;
  /** "Nova partida com esta semente": abre a criação já com a semente atual. */
  onNewGameWithSeed?: (seed: string) => void;
}) {
  const { preferences } = props;
  return (
    <form class="settings" onSubmit={(event) => event.preventDefault()}>
      <h1>Preferências</h1>
      <p class="lead">
        Tema e avisos valem neste navegador. A Vigília também fica no feudo aberto.
      </p>

      <fieldset>
        <legend>Tema</legend>
        {THEMES.map((theme) => (
          <label key={theme}>
            <input
              type="radio"
              name="theme"
              value={theme}
              checked={props.theme === theme}
              onChange={() => props.onChange({ theme })}
            />
            {THEME_LABELS[theme]}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Notificações</legend>
        {LEVELS.map((level) => (
          <label key={level.value}>
            <input
              type="radio"
              name="notifications"
              value={level.value}
              checked={preferences.notifications === level.value}
              onChange={() => props.onChange({ notifications: level.value })}
            />
            {level.label} <span class="muted">({level.hint})</span>
          </label>
        ))}
        <p class="muted hint">No máximo três avisos por hora; o que passar disso vira contador.</p>
        <label>
          <input
            type="checkbox"
            name="browserNotifications"
            checked={preferences.browserNotifications}
            disabled={!props.browserNotificationsSupported}
            onChange={(event) =>
              props.onBrowserNotifications((event.target as HTMLInputElement).checked)
            }
          />
          Avisar também pelo navegador, com a aba em segundo plano
        </label>
        <p class="muted hint">
          {props.browserNotificationsSupported
            ? 'O navegador pede a sua permissão ao ligar. Com a aba fechada, nada é enviado.'
            : 'Este navegador não tem notificações.'}
        </p>
      </fieldset>

      <fieldset>
        <legend>Modo discreto</legend>
        <label>
          <input
            type="checkbox"
            name="discreetMode"
            checked={preferences.discreetMode}
            onChange={(event) =>
              props.onChange({ discreetMode: (event.target as HTMLInputElement).checked })
            }
          />
          Mostrar só um contador na barra de status e no título da aba, sem avisos e sem desenhos
          nas abas
        </label>
      </fieldset>

      <fieldset>
        <legend>Panorama do feudo</legend>
        <label>
          <input
            type="checkbox"
            name="panorama"
            checked={preferences.panorama}
            onChange={(event) =>
              props.onChange({ panorama: (event.target as HTMLInputElement).checked })
            }
          />
          Mostrar o panorama nas abas Hoje e Feudo
        </label>
        <label>
          <input
            type="checkbox"
            name="panoramaMotion"
            checked={preferences.panoramaMotion}
            onChange={(event) =>
              props.onChange({ panoramaMotion: (event.target as HTMLInputElement).checked })
            }
          />
          Movimento leve: bandeiras, fumaça, água e neve no panorama e no Cerco, e os acenos curtos
          de resposta
        </label>
        <p class="muted hint">
          A luz segue o relógio deste aparelho, só como enfeite. O modo discreto esconde os
          desenhos.
        </p>
      </fieldset>

      {props.ranking === null || props.ranking === undefined ? null : (
        <fieldset class="settings-ranking">
          <legend>Ranking do reino</legend>
          <label>
            <input
              type="checkbox"
              name="rankingListed"
              checked={props.ranking.listed ?? false}
              disabled={props.ranking.listed === null || props.ranking.saving}
              onChange={(event) => props.onRanking?.((event.target as HTMLInputElement).checked)}
            />
            Mostrar meu feudo no ranking
          </label>
          <p class="muted hint">
            {props.ranking.listed === null
              ? 'Consultando o reino…'
              : 'O ranking de ouro mostra o nome do seu feudo e o ouro dele. O da Temporada publica a pontuação, o Cerco e os Feitos. Quem disputou a mesma semana pode ler a Crônica anual dos feudos listados. Esta escolha vale para todos os seus feudos.'}
          </p>
        </fieldset>
      )}

      <fieldset>
        <legend>Hora da Vigília</legend>
        <label>
          Hora local em que você costuma jogar
          <select
            name="vigilHour"
            value={String(props.game?.vigil?.hourLocal ?? preferences.vigilHour)}
            onChange={(event) =>
              props.onChange({ vigilHour: Number((event.target as HTMLSelectElement).value) })
            }
          >
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={String(hour)}>
                {String(hour).padStart(2, '0')}:00
              </option>
            ))}
          </select>
        </label>
        <label>
          Fuso horário IANA
          <TimezoneField
            value={preferences.vigilTimezone ?? props.game?.vigil?.timezone ?? ''}
            current={props.game?.vigil?.timezone}
            onChange={(vigilTimezone) => props.onChange({ vigilTimezone })}
          />
        </label>
        {props.game?.vigil === undefined ? null : (
          <>
            <p class="muted hint">{props.game.vigil.text}</p>
            <p>Fuso do feudo: {props.game.vigil.timezone}</p>
            {props.game.siegeText == null ? null : (
              <p>
                <Icon name="shield" /> {props.game.siegeText}
              </p>
            )}
            {props.game.vigil.warning === null ? null : (
              <p role="status">{props.game.vigil.warning}</p>
            )}
          </>
        )}
      </fieldset>

      {props.game === null ? null : (
        <fieldset class="settings-game">
          <legend>Esta partida</legend>
          <p>
            Dificuldade: {props.game.difficultyLabel} · Ritmo: {props.game.paceLabel}{' '}
            <span class="muted">(não mudam durante o ano)</span>
          </p>
          {props.game.difficultyAbout === null ? null : (
            <p class="muted hint">{props.game.difficultyAbout}</p>
          )}
          {props.game.seed === undefined ? null : (
            <p class="settings-seed">
              Semente: <code>{props.game.seed}</code> ·{' '}
              <a href={formatNewGameHash(props.game.seed)}>Link desta semente</a>
            </p>
          )}
          <p class="muted hint">
            Ficam gravados no feudo, em qualquer navegador. Para jogar em outro ritmo ou em outra
            dificuldade, comece uma nova partida: o feudo atual é arquivado.
          </p>
          <div class="row settings-game-actions">
            <button type="button" class="secondary" onClick={props.onNewGame}>
              Nova partida…
            </button>
            {props.game.seed === undefined ? null : (
              <button
                type="button"
                class="secondary"
                onClick={() => props.onNewGameWithSeed?.(props.game!.seed!)}
              >
                Nova partida com esta semente
              </button>
            )}
          </div>
        </fieldset>
      )}
    </form>
  );
}
