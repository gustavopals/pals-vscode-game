import './welcome.css';

import { DisplayNameSchema, GameSeedSchema } from '@lotg/protocol';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

import { BuildingMiniature } from '../art/BuildingMiniature';
import { GameIcon } from '../art/GameIcon';
import { useArt } from '../art/mode';
import {
  applyLink,
  type DifficultyOption,
  difficultyLine,
  type FoundingField,
  isRecommended,
  isScenarioLocked,
  type NewGameChoice,
  type NewGameOptions,
  paceLine,
  type PaceOption,
  resolveChoice,
  scenarioLine,
  type ScenarioOption,
  scenarioLockedText,
} from '../game/newGame';
import type { Actions } from './actions';
import { GateScene } from './GateScene';
import { Icon } from './shared';

const NAME_RULE = 'De 2 a 24 caracteres.';
// A regra do nome é a do protocolo: o app não repete os limites.
const validName = (value: string) => DisplayNameSchema.safeParse(value).success;

/** O que falta em um nome, para ficar embaixo do campo; `null` quando ele vale. */
export function nameProblem(value: string, whose: string): string | null {
  if (validName(value)) {
    return null;
  }
  return value.trim() === '' ? `Falta o nome ${whose}.` : 'Este nome não serve. ' + NAME_RULE;
}

/** O que ilustra cada opção: o porte do Salão, o passo de quem viaja, a terra em volta. */
const HALL_OF: Readonly<Partial<Record<DifficultyOption['id'], number>>> = {
  peasant: 1,
  lord: 4,
  ironKing: 7,
};
const LAND_OF: Readonly<Partial<Record<ScenarioOption['id'], string>>> = {
  standard: 'farm',
  ironRidge: 'quarry',
};
/** O ritmo mais rápido vai a cavalo, o mais lento descansa ao fogo e os do meio vão de carroça. */
function paceIcon(paces: readonly PaceOption[], pace: PaceOption): string {
  const scales = paces.map((entry) => entry.timeScale);
  if (pace.timeScale === Math.max(...scales)) {
    return 'knight';
  }
  return pace.timeScale === Math.min(...scales) ? 'hearth' : 'caravan';
}

/**
 * Um grupo de opções em que uma só vale (dificuldade, ritmo). Botões de rádio nativos: o `Tab`
 * para uma vez no grupo e as setas trocam a escolha. O nome de cada opção é a linha curta; a
 * frase que a explica fica como descrição, à vista de todos e lida depois do nome.
 */
function ChoiceGroup<T extends string | number>(props: {
  name: string;
  legend: string;
  options: Array<{
    value: T;
    line: string;
    about: string;
    art: ComponentChildren;
    disabled?: boolean;
    locked?: string | null;
  }>;
  selected: T;
  disabled: boolean;
  onSelect: (value: T) => void;
}) {
  const { name } = props;
  return (
    <fieldset
      class={`terms-group terms-${name}`}
      role="radiogroup"
      aria-labelledby={`${name}-legend`}
      disabled={props.disabled}
    >
      <legend id={`${name}-legend`}>{props.legend}</legend>
      <div class="terms-cards">
        {props.options.map((option, index) => {
          const optionDisabled = option.disabled === true;
          const locked = option.locked ?? null;
          const describedBy =
            locked === null
              ? `${name}-${index}-about`
              : `${name}-${index}-about ${name}-${index}-locked`;
          return (
            <label
              key={String(option.value)}
              class={optionDisabled ? 'terms-card terms-card-locked' : 'terms-card'}
            >
              {option.art}
              <input
                type="radio"
                name={name}
                value={String(option.value)}
                checked={option.value === props.selected}
                disabled={optionDisabled}
                aria-labelledby={`${name}-${index}-line`}
                aria-describedby={describedBy}
                onChange={() => {
                  if (!optionDisabled) {
                    props.onSelect(option.value);
                  }
                }}
              />
              <span id={`${name}-${index}-line`} class="terms-line">
                {option.line}
              </span>
              <span id={`${name}-${index}-about`} class="terms-about">
                {option.about}
              </span>
              {locked === null ? null : (
                <span id={`${name}-${index}-locked`} class="terms-about terms-lock">
                  <Icon name="lock" /> {locked}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Um campo de texto com o rótulo em cima e, embaixo, o que falta nele. */
function Field(props: {
  name: 'displayName' | 'settlementName' | 'seed';
  label: string;
  value: string;
  maxLength: number;
  autocomplete: 'nickname' | 'off';
  describedBy: string;
  problem: string | undefined;
  autoFocus?: boolean;
  onInput: (value: string) => void;
}) {
  const { name, problem } = props;
  return (
    <div class="gate-field">
      <label>
        {props.label}
        <input
          type="text"
          name={name}
          value={props.value}
          maxLength={props.maxLength}
          autoFocus={props.autoFocus === true}
          autocomplete={props.autocomplete}
          aria-invalid={problem !== undefined}
          aria-describedby={
            problem === undefined ? props.describedBy : `${name}-problem ${props.describedBy}`
          }
          onInput={(event) => props.onInput((event.target as HTMLInputElement).value)}
        />
      </label>
      {problem === undefined ? null : (
        <p id={`${name}-problem`} class="gate-problem">
          {problem}
        </p>
      )}
    </div>
  );
}

/**
 * Primeira abertura (GDD §13.9): dois campos e um clique. Sem e-mail e sem cadastro; nome e senha só
 * servem para voltar, e quem quiser os cria depois.
 * Quem já tem conta mas ainda não tem feudo só precisa do nome do feudo. A dificuldade, o ritmo e o
 * cenário já vêm marcados com o padrão do servidor e resumidos em uma linha: abrir para trocar é
 * opcional, e "Começar" não espera.
 */
export function Welcome(props: {
  /** Quem já governa neste navegador, mas ainda sem feudo. */
  account: { displayName: string } | null;
  busy: boolean;
  online: boolean;
  /** O servidor tem o vínculo com o GitHub ligado. */
  githubAvailable: boolean;
  /**
   * As opções de nova partida, vindas do servidor. `null` enquanto não chegam (ou se o servidor
   * não as tem): a tela fica como na v0.1 e o feudo nasce com os padrões do servidor.
   */
  options: NewGameOptions | null;
  /** As opções estão a caminho: o lugar delas fica guardado, e o botão não pula quando chegam. */
  optionsPending?: boolean;
  /** A chave de movimento das Preferências; sem ela, a cena se mexe. */
  motion?: boolean;
  /** Legado acumulado da conta, vindo de `GET /v1/stats`; `0` sem conta, `null` enquanto carrega. */
  legacy?: number | null;
  /** Semente preenchida pelo endereço (`#/nova?seed=…`); `null` sem pedido. */
  initialSeed?: string | null;
  /** O que o mesmo link trouxe além da semente: a prova inteira, para conferir e confirmar. */
  initialLink?: {
    pace: number | null;
    difficulty: string | null;
    scenario: string | null;
    warnings: string[];
  } | null;
  /** Abre o campo de semente já na primeira exibição (ex.: ao chegar por `#/nova`). */
  openSeed?: boolean;
  actions: Actions;
}) {
  const { account, busy, online, actions, options } = props;
  const art = useArt();
  const form = useRef<HTMLFormElement>(null);
  /** Foi o jogador que abriu as escolhas, e não um link ou uma recusa. */
  const asked = useRef(false);
  const [displayName, setDisplayName] = useState('');
  const [settlementName, setSettlementName] = useState('Pedra Alta');
  const [picked, setPicked] = useState<Partial<NewGameChoice>>({});
  const [problems, setProblems] = useState<Partial<Record<FoundingField, string>>>({});
  const askedForSeed =
    props.openSeed === true || (props.initialSeed !== undefined && props.initialSeed !== null);
  const [seedOpen, setSeedOpen] = useState(askedForSeed);
  // Quem chega por um link vem conferir uma prova: as escolhas já abrem.
  const [termsOpen, setTermsOpen] = useState(askedForSeed || props.initialLink != null);
  const [seed, setSeed] = useState(() => props.initialSeed ?? '');

  useEffect(() => {
    if (props.initialSeed !== undefined && props.initialSeed !== null) {
      setSeed(props.initialSeed);
    }
    if (askedForSeed) {
      setSeedOpen(true);
    }
    if (askedForSeed || props.initialLink != null) {
      setTermsOpen(true);
    }
  }, [props.initialSeed, props.openSeed, props.initialLink]);

  // O campo com problema recebe o foco assim que a frase dele está na tela.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [problems]);

  const ruler = account?.displayName ?? displayName;
  const trimmedSeed = seed.trim();
  // O link pediu uma prova e as opções ainda não chegaram: fundar agora abriria outra, em silêncio.
  const link = props.initialLink ?? null;
  const proofPending =
    options === null &&
    link !== null &&
    (link.pace !== null || link.difficulty !== null || link.scenario !== null);
  const legacy = props.legacy === undefined ? (account === null ? 0 : null) : props.legacy;
  // O link vale até o jogador escolher outra coisa; o que ele pediu e não vale vira nota.
  const linked =
    options === null || props.initialLink == null
      ? { picked: {} as Partial<NewGameChoice>, notes: [] as string[] }
      : applyLink(options, props.initialLink, legacy);
  const choice =
    options === null ? undefined : resolveChoice(options, { ...linked.picked, ...picked }, legacy);
  const linkNotes = [...(props.initialLink?.warnings ?? []), ...linked.notes];
  const scenarios = options?.scenarios;
  const hasScenarios = scenarios !== undefined && scenarios.length > 0;

  /** Quem corrige um campo não precisa mais ler o que faltava nele. */
  const settle = (field: FoundingField) => {
    if (problems[field] !== undefined || problems.form !== undefined) {
      const { [field]: _fixed, form: _form, ...rest } = problems;
      void _fixed;
      void _form;
      setProblems(rest);
    }
  };

  const submit = async (event: Event) => {
    event.preventDefault();
    if (busy || !online || proofPending) {
      return;
    }
    const missing: Partial<Record<FoundingField, string>> = {};
    const rulerProblem = account === null ? nameProblem(ruler, 'de quem governa') : null;
    const fiefProblem = nameProblem(settlementName, 'do feudo');
    if (rulerProblem !== null) {
      missing.displayName = rulerProblem;
    }
    if (fiefProblem !== null) {
      missing.settlementName = fiefProblem;
    }
    if (trimmedSeed !== '' && !GameSeedSchema.safeParse(trimmedSeed).success) {
      missing.seed = 'Esta semente não serve. Use letras, números, ponto, hífen ou sublinhado.';
      setTermsOpen(true);
    }
    setProblems(missing);
    if (Object.keys(missing).length > 0) {
      return;
    }
    const refusal = await actions.playNow(
      ruler.trim(),
      settlementName.trim(),
      choice,
      trimmedSeed === '' ? undefined : trimmedSeed,
    );
    if (refusal) {
      if (refusal.field === 'choices' || refusal.field === 'seed') {
        setTermsOpen(true);
      }
      setSeedOpen((open) => open || refusal.field === 'seed');
      setProblems({ [refusal.field]: refusal.message });
    }
  };

  const seedPart = seedOpen ? (
    <div class="gate-seed">
      <Field
        name="seed"
        label="Semente (opcional)"
        value={seed}
        maxLength={64}
        autocomplete="off"
        describedBy="seed-rule"
        problem={problems.seed}
        onInput={(value) => {
          setSeed(value);
          settle('seed');
        }}
      />
      <p id="seed-rule" class="gate-hint">
        Deixe em branco para sortear uma nova. Mesma semente e ritmo geram a mesma jornada.
      </p>
    </div>
  ) : (
    <button
      type="button"
      class="link gate-seed-open"
      disabled={busy}
      onClick={() => setSeedOpen(true)}
    >
      Escolher semente…
    </button>
  );

  const terms = () => {
    if (options === null || choice === undefined) {
      return props.optionsPending === true ? <div class="terms-pending" /> : seedPart;
    }
    const pick = (change: Partial<NewGameChoice>) => {
      setPicked({ ...picked, ...change });
      settle('choices');
    };
    const drawn = art && termsOpen;
    const difficulty = options.difficulties.find((entry) => entry.id === choice.difficulty);
    const pace = options.paces.find((entry) => entry.timeScale === choice.timeScale);
    const scenario = scenarios?.find((entry) => entry.id === choice.scenario);
    const summary = [
      ['Dificuldade', difficulty?.label],
      ['Ritmo', pace === undefined ? undefined : `${pace.label}: ${pace.description}`],
      ['Cenário', scenario?.label],
    ].filter(([, value]) => value !== undefined);
    return (
      <>
        <details
          class="terms"
          open={termsOpen}
          onToggle={(event) => {
            const box = event.currentTarget as HTMLDetailsElement;
            setTermsOpen(box.open);
            // Quem abriu quer comparar: as escolhas sobem para o alto da aba.
            if (box.open && asked.current) {
              box.scrollIntoView({ block: 'start' });
            }
            asked.current = false;
          }}
        >
          <summary
            onClick={() => {
              asked.current = true;
            }}
          >
            <span class="terms-title">
              {isRecommended(options, choice) ? 'Começo recomendado' : 'Seu começo'}
            </span>
            <span class="terms-list">
              {summary.map(([label, value]) => (
                <span key={label} class="terms-item">
                  <span class="terms-key">{label}</span> <span class="terms-value">{value}</span>
                  <span class="sr-only">. </span>
                </span>
              ))}
            </span>
            <span class="terms-toggle">
              {termsOpen ? 'Fechar' : 'Mudar'}{' '}
              <Icon name={termsOpen ? 'chevron-up' : 'chevron-down'} />
            </span>
          </summary>
          <div class="terms-body">
            <ChoiceGroup
              name="difficulty"
              legend="Dificuldade"
              options={options.difficulties.map((option) => ({
                value: option.id,
                line: difficultyLine(option),
                about: option.description,
                art:
                  drawn && HALL_OF[option.id] !== undefined ? (
                    <BuildingMiniature building="townHall" level={HALL_OF[option.id]!} />
                  ) : null,
              }))}
              selected={choice.difficulty}
              disabled={busy}
              onSelect={(value) => pick({ difficulty: value })}
            />
            <ChoiceGroup
              name="pace"
              legend="Ritmo"
              options={options.paces.map((option) => ({
                value: option.timeScale,
                line: paceLine(option),
                about: option.hint,
                art: drawn ? <GameIcon id={paceIcon(options.paces, option)} /> : null,
              }))}
              selected={choice.timeScale}
              disabled={busy}
              onSelect={(timeScale) => pick({ timeScale })}
            />
            {hasScenarios && choice.scenario !== undefined ? (
              <ChoiceGroup
                name="scenario"
                legend="Cenário"
                options={scenarios.map((option) => ({
                  value: option.id,
                  line: scenarioLine(option),
                  about: option.description,
                  art:
                    drawn && LAND_OF[option.id] !== undefined ? (
                      <BuildingMiniature building={LAND_OF[option.id]!} />
                    ) : null,
                  disabled: isScenarioLocked(option, legacy),
                  locked: scenarioLockedText(option, legacy),
                }))}
                selected={choice.scenario}
                disabled={busy}
                onSelect={(value) => pick({ scenario: value })}
              />
            ) : null}
            {seedPart}
          </div>
        </details>
        {problems.choices === undefined ? null : (
          <p class="gate-problem" role="alert">
            {problems.choices}
          </p>
        )}
        <p class="gate-hint">
          {hasScenarios
            ? 'Os três não mudam depois de fundado o feudo.'
            : 'Os dois não mudam depois de fundado o feudo.'}
        </p>
      </>
    );
  };

  return (
    <main class="welcome">
      <div class="gate-bar">
        <span class="gate-brand">Lords of the Guild</span>
        {account === null ? (
          <p>
            Já tem um feudo?{' '}
            <button
              type="button"
              class="link"
              disabled={busy}
              onClick={() => actions.run('lords.signIn')}
            >
              Entrar
            </button>
          </p>
        ) : null}
      </div>
      <GateScene size="full" motion={props.motion !== false}>
        {/* A faixa do portão leva o nome do feudo enquanto ele é escrito. */}
        <span class="gate-name">{settlementName.trim() || '…'}</span>
      </GateScene>
      <div class="gate-sheet">
        <h1>Seu feudo espera por você</h1>
        <p class="gate-lead">
          Dê as ordens numa pausa do café: as obras terminam e o mundo continua andando com a aba
          fechada.
        </p>
        <form ref={form} noValidate onSubmit={(event) => void submit(event)}>
          {props.initialLink == null ? null : (
            <div class="welcome-link" role="status" data-testid="welcome-link">
              <p>
                <Icon name="link" /> Você chegou por um link do resultado de um feudo.{' '}
                {proofPending
                  ? 'Esperando as opções da prova. Se demorar, recarregue a página.'
                  : 'Confira a prova abaixo e confirme.'}
              </p>
              {linkNotes.length === 0 ? null : (
                <ul class="welcome-link-notes">
                  {linkNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {account === null ? null : (
            <p>
              Bem-vindo de volta, <strong>{account.displayName}</strong>. Falta fundar o seu feudo.
            </p>
          )}
          <div class="gate-fields">
            {account === null ? (
              <Field
                name="displayName"
                label="Como devemos chamar quem governa?"
                value={displayName}
                maxLength={24}
                autocomplete="nickname"
                autoFocus
                describedBy="name-rule"
                problem={problems.displayName}
                onInput={(value) => {
                  setDisplayName(value);
                  settle('displayName');
                }}
              />
            ) : null}
            <Field
              name="settlementName"
              label="Nome do feudo"
              value={settlementName}
              maxLength={24}
              autocomplete="off"
              describedBy="name-rule"
              problem={problems.settlementName}
              onInput={(value) => {
                setSettlementName(value);
                settle('settlementName');
              }}
            />
          </div>
          <p id="name-rule" class="gate-hint">
            {NAME_RULE}
          </p>
          {terms()}
          <div class={termsOpen ? 'gate-go gate-go-held' : 'gate-go'}>
            {problems.form === undefined ? null : (
              <p class="gate-problem" role="alert">
                {problems.form}
              </p>
            )}
            <button type="submit" class="primary" disabled={busy || !online || proofPending}>
              {busy ? 'Abrindo os portões…' : account === null ? 'Começar' : 'Fundar o feudo'}
            </button>
            {account === null ? (
              <span class="gate-hint">Sem cadastro e sem instalar nada.</span>
            ) : null}
          </div>
          {online ? null : (
            <p class="blocked" role="status">
              Sem ligação com o reino. Tente de novo em instantes.
            </p>
          )}
        </form>
      </div>
      {account === null ? (
        <div class="gate-elsewhere">
          <p>Já governa um feudo em outro navegador?</p>
          <div class="row">
            {props.githubAvailable ? (
              <button
                type="button"
                class="secondary"
                disabled={busy}
                onClick={() => actions.run('lords.signInGithub')}
              >
                Entrar com GitHub
              </button>
            ) : null}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onClick={() => actions.run('lords.signIn')}
            >
              Entrar com nome e senha
            </button>
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onClick={() => actions.run('lords.signInRecoveryCode')}
            >
              Usar Código do Reino
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
