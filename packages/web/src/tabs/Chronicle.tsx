import type { GameEvent, ViewState, YearPortrait } from '@lotg/protocol';

import type { Loadable } from '../app/controller';
import type { CrestPieces } from '../art/Crest';
import type { Actions } from '../components/actions';
import { Icon } from '../components/shared';
import { YearChronicle } from '../components/YearChronicle';
import { chronicleAnchor, type ChronicleLine, parseChronicle } from './markdown';

/**
 * Leva à linha da escolha anterior: rola até ela e põe o foco nela, para quem usa o teclado ou um
 * leitor de tela continuar a leitura dali. Não é um link de endereço: o `#` da página é das abas.
 */
function goToLine(n: number): void {
  const line = document.getElementById(chronicleAnchor(n));
  line?.scrollIntoView({ block: 'center' });
  line?.focus();
}

/** Só o negrito editorial do Markdown; HTML continua sendo escapado pelo Preact. */
function ChronicleText(props: { text: string }) {
  return (
    <>
      {props.text
        .split(/(\*\*[^*]+\*\*)/)
        .map((part, index) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={index}>{part.slice(2, -2)}</strong>
          ) : (
            part
          ),
        )}
    </>
  );
}

/**
 * Uma linha da Crônica. A de uma carta que continua outra traz, logo abaixo, "Sua escolha
 * voltou" e a frase da escolha (roadmap da v0.2, V2D-T4.3): lê-se ali mesmo de onde a história
 * vem, e o botão leva à linha da escolha, sem reler dezenas de entradas. A de uma expedição com
 * relatório guardado traz "Ver o relatório", que abre a folha dela na aba Guilda.
 */
function Line(props: { line: ChronicleLine; report: string | undefined; actions: Actions }) {
  const { n, text, echo } = props.line;
  const { report } = props;
  return (
    // O foco só chega aqui pelo botão de uma continuação: a linha não entra na ordem do Tab.
    <li id={chronicleAnchor(n)} tabIndex={-1}>
      <ChronicleText text={text} />
      {report === undefined ? null : (
        <>
          {' '}
          <button
            type="button"
            class="link"
            onClick={() => props.actions.run('lords.openReport', report)}
          >
            Ver o relatório
          </button>
        </>
      )}
      {echo === undefined ? null : (
        <span class="chronicle-echo">
          <Icon name="history" />{' '}
          {echo.target === null ? (
            echo.label
          ) : (
            <button
              type="button"
              class="link"
              title="Ir à linha dessa escolha"
              onClick={() => goToLine(echo.target ?? n)}
            >
              {echo.label}
            </button>
          )}
          : “{echo.quote}”
        </span>
      )}
    </li>
  );
}

/**
 * A Crônica inteira do feudo, como texto formatado, com o download em Markdown.
 *
 * A linha de uma expedição liga ao relatório dela **enquanto ele estiver guardado**: o
 * documento traz, em cada linha de expedição, o identificador dela (`ChronicleLine.expeditionId`,
 * a marca de `?links=1`), e `reports` são os relatórios que a visão guarda (`keptReports`). A
 * ligação é pelo identificador, nunca pela frase: duas jornadas com a mesma linha levam cada uma
 * ao seu relatório. Quando ele sai da lista dos guardados, a linha continua legível sozinha.
 */
export function ChronicleTab(props: {
  document: Loadable<string>;
  yearDocument?: Loadable<string>;
  selectedYear?: number | null;
  completedYears?: readonly number[] | undefined;
  /** As expedições que têm relatório guardado na visão. */
  reports?: ReadonlySet<string>;
  events?: readonly GameEvent[] | undefined;
  vows?: ViewState['vows'] | undefined;
  vowLabels?: ReadonlyMap<string, string> | undefined;
  crest?: CrestPieces | undefined;
  feats?: ViewState['feats'];
  /** Os quatro quadros de cada ano encerrado (`controller.yearPortraits`). */
  portraits?: ReadonlyMap<number, readonly YearPortrait[]>;
  /** Os anos com nome, da visão. */
  years?: ViewState['years'];
  actions: Actions;
}) {
  const { actions } = props;
  const year = props.selectedYear ?? null;
  const annual = year !== null;
  const chronicle = annual ? (props.yearDocument ?? { status: 'idle' as const }) : props.document;
  return (
    <div class="document">
      {props.completedYears === undefined ? null : (
        <YearChronicle
          completedYears={props.completedYears}
          selected={year}
          loading={annual && chronicle.status === 'loading'}
          events={props.events}
          vows={props.vows}
          vowLabels={props.vowLabels}
          crest={props.crest}
          feats={props.feats}
          portraits={props.portraits?.get(year ?? props.completedYears.at(-1) ?? 0)}
          years={props.years}
          actions={actions}
        />
      )}
      <ChronicleDocument
        {...props}
        document={chronicle}
        retry={() =>
          actions.run(
            annual ? 'lords.selectChronicleYear' : 'lords.openChronicle',
            annual ? year : undefined,
          )
        }
        annual={annual}
      />
    </div>
  );
}

export function ChronicleDocument(props: {
  document: Loadable<string>;
  reports?: ReadonlySet<string>;
  actions: Actions;
  retry: () => void;
  annual: boolean;
  embedded?: boolean;
}) {
  const { document: chronicle, actions } = props;
  if (chronicle.status === 'error') {
    return (
      <div>
        <p class="warning" role="alert">
          {chronicle.message}
        </p>
        <button type="button" onClick={props.retry}>
          Tentar de novo
        </button>
      </div>
    );
  }
  if (chronicle.status !== 'ready') {
    return (
      <p class="muted loading" role="status">
        Abrindo a Crônica…
      </p>
    );
  }
  return (
    <article aria-busy="false">
      {props.annual ? null : (
        <div class="row">
          <button
            type="button"
            class="secondary"
            onClick={() => actions.run('lords.downloadChronicle')}
          >
            Baixar Crônica (Markdown)
          </button>
        </div>
      )}
      {parseChronicle(chronicle.value).map((block, index) => {
        switch (block.kind) {
          case 'table':
            return (
              <div class="chronicle-table" key={index}>
                <table>
                  <thead>
                    <tr>
                      {block.header.map((cell, n) => (
                        <th key={n} scope="col">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, n) => (
                      <tr key={n}>
                        {row.map((cell, c) => (
                          <td key={c}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'title':
            return props.embedded ? (
              <h4 key={index}>{block.text}</h4>
            ) : (
              <h1 key={index}>{block.text}</h1>
            );
          case 'heading':
            return props.embedded ? (
              <h5 key={index}>{block.text}</h5>
            ) : (
              <h2 key={index}>{block.text}</h2>
            );
          case 'list':
            return (
              <ul key={index}>
                {block.items.map((line) => (
                  <Line
                    key={line.n}
                    line={line}
                    report={
                      line.expeditionId !== undefined && props.reports?.has(line.expeditionId)
                        ? line.expeditionId
                        : undefined
                    }
                    actions={actions}
                  />
                ))}
              </ul>
            );
          case 'note':
            return (
              <p key={index} class="muted">
                {block.text}
              </p>
            );
          case 'paragraph':
            return <p key={index}>{block.text}</p>;
        }
      })}
    </article>
  );
}
