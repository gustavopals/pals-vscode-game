import { LoginNameSchema, PasswordSchema } from '@lotg/protocol';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { ArtMode } from '../art/mode';
import { GateScene } from '../components/GateScene';
import { QuickPick } from '../palette/CommandPalette';
import { type DialogService, type DialogState, nextFocusIndex } from './dialogs';

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]';

type Resolve = (value: unknown) => void;

function InputBody(props: { state: Extract<DialogState, { kind: 'input' }>; resolve: Resolve }) {
  const { state } = props;
  const [value, setValue] = useState(state.value ?? '');
  const validation = state.validate?.(value) ?? null;
  const invalid = validation?.severity === 'error';
  const submit = (event: Event) => {
    event.preventDefault();
    if (!invalid) {
      props.resolve(value);
    }
  };
  return (
    <form onSubmit={submit}>
      <h2 id="dialog-title">{state.title}</h2>
      {state.prompt ? <p id="dialog-prompt">{state.prompt}</p> : null}
      <input
        type="text"
        data-autofocus
        aria-labelledby="dialog-title"
        aria-describedby="dialog-prompt dialog-validation"
        aria-invalid={invalid}
        placeholder={state.placeholder}
        autocomplete="off"
        spellcheck={false}
        value={value}
        onInput={(event) => setValue((event.target as HTMLInputElement).value)}
      />
      {/* A validação é lida a cada tecla por leitores de tela, sem tirar o foco do campo. */}
      <div id="dialog-validation" aria-live="polite">
        {validation === null ? null : (
          <p class={invalid ? 'validation validation-error' : 'validation'}>{validation.message}</p>
        )}
      </div>
      <div class="dialog-actions">
        <button type="button" class="secondary" onClick={() => props.resolve(undefined)}>
          Cancelar
        </button>
        <button type="submit" disabled={invalid}>
          {state.confirmLabel ?? 'Confirmar'}
        </button>
      </div>
    </form>
  );
}

/** Nome e senha em um formulário de verdade, que o gerenciador de senhas do aparelho reconhece. */
function LoginBody(props: {
  state: Extract<DialogState, { kind: 'login' }>;
  resolve: Resolve;
  art: boolean;
  motion: boolean;
}) {
  const { state } = props;
  const create = state.mode === 'create';
  const [loginName, setLoginName] = useState(state.loginName ?? '');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const submit = async (event: Event) => {
    event.preventDefault();
    if (sending) {
      return;
    }
    // As regras são as do protocolo; o servidor confere outra vez.
    const invalid = !create
      ? null
      : !LoginNameSchema.safeParse(loginName).success
        ? 'O nome tem de 3 a 24 letras ou números. Também valem ponto, hífen e sublinhado.'
        : !PasswordSchema.safeParse(password).success
          ? 'A senha precisa de pelo menos 8 caracteres.'
          : null;
    if (invalid !== null) {
      setProblem(invalid);
      return;
    }
    setProblem(null);
    setSending(true);
    const refused = await state.submit({ loginName, password });
    setSending(false);
    if (refused === null) {
      props.resolve(true);
    } else {
      setProblem(refused);
    }
  };
  return (
    <form
      class={create ? 'login-form' : 'login-form login-gate'}
      onSubmit={(event) => void submit(event)}
    >
      {create ? null : (
        <ArtMode.Provider value={props.art}>
          <GateScene size="low" motion={props.motion} />
        </ArtMode.Provider>
      )}
      <h2 id="dialog-title">{state.title}</h2>
      <div id="dialog-detail">
        {state.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <label>
        Nome de entrada
        <input
          type="text"
          name="username"
          data-autofocus
          autocomplete="username"
          autocapitalize="off"
          spellcheck={false}
          maxLength={100}
          value={loginName}
          aria-invalid={problem !== null}
          aria-describedby="dialog-validation"
          onInput={(event) => setLoginName((event.target as HTMLInputElement).value)}
        />
      </label>
      <label>
        Senha
        <input
          // À vista, o celular trataria a senha como frase e poria a primeira letra em maiúscula.
          {...(shown
            ? { type: 'text' as const, autocapitalize: 'none' as const }
            : { type: 'password' as const })}
          name="password"
          autocomplete={create ? 'new-password' : 'current-password'}
          spellcheck={false}
          maxLength={128}
          value={password}
          aria-invalid={problem !== null}
          aria-describedby="dialog-validation"
          onInput={(event) => setPassword((event.target as HTMLInputElement).value)}
        />
      </label>
      <label class="login-show">
        <input type="checkbox" checked={shown} onChange={() => setShown(!shown)} />
        Mostrar a senha
      </label>
      <div id="dialog-validation" aria-live="polite">
        {problem === null ? null : <p class="validation validation-error">{problem}</p>}
      </div>
      <div class="dialog-actions">
        <button type="button" class="secondary" onClick={() => props.resolve(undefined)}>
          Cancelar
        </button>
        <button type="submit" disabled={sending || loginName.trim() === '' || password === ''}>
          {sending ? 'Um instante…' : state.confirmLabel}
        </button>
      </div>
    </form>
  );
}

function InfoBody(props: {
  state: Extract<DialogState, { kind: 'info' }>;
  resolve: Resolve;
  copy: (text: string) => Promise<void>;
}) {
  const { state } = props;
  const [copied, setCopied] = useState(false);
  return (
    <>
      <h2 id="dialog-title">{state.title}</h2>
      <div id="dialog-detail">
        {state.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {state.code === undefined ? null : (
        <div class="dialog-code">
          <code>{state.code}</code>
          <button
            type="button"
            class="secondary"
            data-autofocus
            onClick={() => {
              void props.copy(state.code ?? '').then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
          >
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      )}
      {state.selectableText === undefined ? null : (
        <textarea
          class="dialog-text"
          readOnly
          rows={9}
          data-autofocus
          aria-label={state.selectableText.label}
          value={state.selectableText.value}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
      {state.link === undefined ? null : (
        <p>
          <a href={state.link.href} target="_blank" rel="noopener noreferrer">
            {state.link.label}
          </a>{' '}
          <span class="muted">(abre em outra aba)</span>
        </p>
      )}
      <p class="muted" role="status">
        {state.status ?? ''}
      </p>
      <div class="dialog-actions">
        <button
          type="button"
          data-autofocus={
            state.code === undefined && state.selectableText === undefined ? true : undefined
          }
          onClick={() => props.resolve(undefined)}
        >
          {state.closeLabel ?? 'Fechar'}
        </button>
      </div>
    </>
  );
}

function ConfirmBody(props: {
  state: Extract<DialogState, { kind: 'confirm' }>;
  resolve: Resolve;
}) {
  const { state } = props;
  return (
    <>
      <h2 id="dialog-title">{state.title}</h2>
      <div id="dialog-detail">
        {(state.detail ?? []).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <div class="dialog-actions">
        {/* O foco começa em "Cancelar": Enter sem ler não confirma nada destrutivo. */}
        <button type="button" class="secondary" data-autofocus onClick={() => props.resolve(false)}>
          {state.cancelLabel ?? 'Cancelar'}
        </button>
        <button type="button" onClick={() => props.resolve(true)}>
          {state.confirmLabel}
        </button>
      </div>
    </>
  );
}

/**
 * Desenha o diálogo à vista. Acessível: `role="dialog"` modal, foco preso dentro dele, `Esc`
 * fecha, e o foco volta a quem o tinha antes.
 */
export function DialogHost(props: {
  dialogs: DialogService;
  /** Fora do modo discreto, a entrada de quem volta abre com o feudo ao fundo. */
  art: boolean;
  motion: boolean;
  copy: (text: string) => Promise<void>;
}) {
  const { dialogs } = props;
  const [, redraw] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const returnTo = useRef<Element | null>(null);
  const current = dialogs.current;

  // Ouve os diálogos desde o primeiro desenho (`useLayoutEffect`): com `useEffect` a assinatura
  // só existiria um quadro depois, e uma paleta aberta nesse intervalo (F1 logo ao carregar a
  // página) ficaria na fila sem aparecer, com o texto digitado caindo no campo que tem o foco.
  useLayoutEffect(() => dialogs.onChange(() => redraw((count) => count + 1)), [dialogs]);

  // Logo depois de desenhar (e não no próximo quadro): quem digita rápido, ou um leitor de
  // tela, já encontra o foco dentro do diálogo.
  useLayoutEffect(() => {
    if (current === null) {
      return;
    }
    // Guarda quem tinha o foco só quando o primeiro diálogo de uma sequência abre.
    returnTo.current ??= document.activeElement;
    const target =
      box.current?.querySelector<HTMLElement>('[data-autofocus]') ??
      box.current?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      target.select();
    }

    // No documento, e não no diálogo: `Esc` e `Tab` valem mesmo se o foco escapou dele.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        dialogs.cancel();
        return;
      }
      if (event.key !== 'Tab' || box.current === null) {
        return;
      }
      // Foco preso: Tab no último elemento volta ao primeiro, e vice-versa.
      const focusable = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const next = focusable[nextFocusIndex(focusable.length, index, event.shiftKey)];
      event.preventDefault();
      next?.focus();
    };
    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      if (dialogs.current === null) {
        const previous = returnTo.current;
        returnTo.current = null;
        if (previous instanceof HTMLElement && previous.isConnected) {
          previous.focus();
        }
      }
    };
  }, [current?.id]);

  if (current === null) {
    return null;
  }
  const { id, state } = current;
  const resolve: Resolve = (value) => dialogs.resolve(id, value);

  const pick = state.kind === 'pick';
  return (
    <div
      class={pick ? 'backdrop backdrop-top' : 'backdrop'}
      onMouseDown={(event) => {
        // Um código que só aparece uma vez não se perde por um clique fora do diálogo.
        const oneTime = state.kind === 'info' && state.code !== undefined;
        // Nem o que se digitou em um formulário.
        if (event.target === event.currentTarget && !oneTime && state.kind !== 'login') {
          dialogs.cancel();
        }
      }}
    >
      <div
        // Um diálogo novo é um componente novo: o campo não herda o texto do anterior.
        key={id}
        ref={box}
        class={
          pick
            ? 'dialog quickpick'
            : state.kind === 'login' && state.mode === 'enter'
              ? 'dialog dialog-gate'
              : 'dialog'
        }
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        // O foco cai em um botão: sem isto, o leitor de tela pularia o texto que explica a
        // consequência (sair sem código, prazos da exclusão).
        aria-describedby={
          state.kind === 'confirm' ||
          state.kind === 'info' ||
          state.kind === 'login' ||
          (state.kind === 'pick' && state.detail !== undefined)
            ? 'dialog-detail'
            : undefined
        }
      >
        {state.kind === 'confirm' ? <ConfirmBody state={state} resolve={resolve} /> : null}
        {state.kind === 'input' ? <InputBody state={state} resolve={resolve} /> : null}
        {state.kind === 'login' ? (
          <LoginBody state={state} resolve={resolve} art={props.art} motion={props.motion} />
        ) : null}
        {state.kind === 'info' ? (
          <InfoBody state={state} resolve={resolve} copy={props.copy} />
        ) : null}
        {state.kind === 'pick' ? (
          <QuickPick
            title={state.title}
            placeholder={state.placeholder}
            detail={state.detail}
            items={state.items}
            selected={state.selected}
            onPick={resolve}
          />
        ) : null}
      </div>
    </div>
  );
}
