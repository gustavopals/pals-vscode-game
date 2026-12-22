import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { GameIcon } from '../art/GameIcon';
import { Icon } from '../components/shared';
import type { TreeNode } from '../ui/treeModel';
import { flattenTree, type TreeRow, treeKey } from './treeNav';

type RowAction = {
  label: string;
  text: string;
  command: string;
  key?: string;
  /** O argumento do comando no botão que a própria linha traz (`TreeNode.action`). */
  arg?: string;
};

/** A dica do botão: o nome dele e, quando a linha informa, o que a ordem custa ou rende. */
export function actionTitle(node: TreeNode, action: Pick<RowAction, 'label' | 'command'>): string {
  const hint = node.actionHints?.[action.command];
  return hint === undefined ? action.label : `${action.label} (${hint})`;
}

/**
 * O que o comando de um botão recebe: em regra a linha, de onde o comando tira o edifício ou a
 * carta; no botão que a própria linha traz (o de um objetivo), o argumento que ele declara.
 */
function actionArg(node: TreeNode, action: RowAction): unknown {
  return node.action === undefined ? node : action.arg;
}

/** As ordens de um item saem destes botões, nunca do clique na linha. */
export function rowActions(node: TreeNode): RowAction[] {
  if (node.action !== undefined) {
    // A linha de um objetivo traz o próprio botão: o comando que leva a cumpri-lo.
    return [node.action];
  }
  switch (node.contextValue) {
    case 'lords.worker':
      return [
        {
          label: `Tirar um trabalhador de ${node.label}`,
          text: '−',
          command: 'lords.workersDecrease',
          key: '-',
        },
        {
          label: `Pôr mais um trabalhador em ${node.label}`,
          text: '+',
          command: 'lords.workersIncrease',
          key: '+',
        },
      ];
    case 'lords.upgrade':
      return [{ label: `Melhorar: ${node.label}`, text: 'Melhorar', command: 'lords.build' }];
    case 'lords.newBuilding':
      // O edifício ainda não existe: a linha já se chama "Construir: Celeiro".
      return [{ label: node.label, text: 'Construir', command: 'lords.build' }];
    case 'lords.threatBuild':
    case 'lords.threatUpgrade': {
      // A linha "Ameaça" ordena a obra que responde a ela: sem a Torre de Vigia, a Torre; com
      // ela, a Paliçada. O nome do botão é o da obra, que a linha traz pronto ("Construir:
      // Torre de Vigia", "Melhorar: Paliçada Nv1 → Nv2").
      const text = node.contextValue === 'lords.threatBuild' ? 'Construir' : 'Melhorar';
      return [
        {
          label: node.actionLabels?.['lords.build'] ?? `${text} a defesa`,
          text,
          command: 'lords.build',
        },
      ];
    }
    case 'lords.activeConstruction':
      return [
        {
          label: `Cancelar a obra: ${node.label}`,
          text: 'Cancelar',
          command: 'lords.cancelConstruction',
        },
      ];
    case 'lords.plannedManual':
      // A marca "iniciar quando houver recursos" a um clique: o botão diz o que ele faz.
      return [
        {
          label: `Iniciar quando houver recursos: ${node.label}`,
          text: 'Iniciar sozinha',
          command: 'lords.toggleAutoStart',
        },
      ];
    case 'lords.plannedAuto':
      return [
        {
          label: `Esperar a sua ordem: ${node.label}`,
          text: 'Esperar ordem',
          command: 'lords.toggleAutoStart',
        },
      ];
    case 'lords.card':
      // A carta se lê na aba do Conselho (o clique na linha); o botão abre a lista das opções.
      return [{ label: `Decidir: ${node.label}`, text: 'Decidir', command: 'lords.answerCard' }];
    case 'lords.hero':
      // A dispensa pede confirmação no comando: o botão da linha não dispensa sozinho.
      return [
        { label: `Dispensar ${node.label}`, text: 'Dispensar', command: 'lords.dismissHero' },
      ];
    case 'lords.offer':
      // O preço e o soldo do candidato estão na linha e na dica do botão.
      return [{ label: `Contratar ${node.label}`, text: 'Contratar', command: 'lords.hireHero' }];
    case 'lords.relicAvailable':
      return [
        {
          label: `Colocar ${node.label} na Capela`,
          text: 'Colocar',
          command: 'lords.placeRelic',
        },
      ];
    case 'lords.relicPlaced':
      return [
        {
          label: `Retirar ${node.label} da Capela`,
          text: 'Retirar',
          command: 'lords.removeRelic',
        },
      ];
    case 'lords.crossroads':
      // A encruzilhada se lê na aba Guilda (o clique na linha); o botão abre a lista dos caminhos.
      return [
        {
          label: `Escolher caminho: ${node.label}`,
          text: 'Escolher',
          command: 'lords.chooseExpeditionPath',
        },
      ];
    case 'lords.guild':
      // "Enviar" pergunta o destino, a equipe e a Postura: nada parte no primeiro clique.
      return [{ label: 'Enviar expedição', text: 'Enviar', command: 'lords.sendExpedition' }];
    case 'lords.market':
      // "Negociar" pergunta o recurso, o sentido e a quantidade, e confirma com o total.
      return [{ label: 'Comprar ou vender no Mercado', text: 'Negociar', command: 'lords.trade' }];
    case 'lords.marketCaravan':
      return [
        { label: 'Comprar ou vender no Mercado', text: 'Negociar', command: 'lords.trade' },
        { label: 'Mandar uma caravana', text: 'Caravana', command: 'lords.sendCaravan' },
      ];
    case 'lords.smithy':
      // "Forjar" pergunta o tamanho do lote e confirma com o custo e o prazo.
      return [{ label: 'Forjar armas', text: 'Forjar', command: 'lords.forgeWeapons' }];
    case 'lords.smithyWorn':
      // Forjar e, com item gasto ou riscado, Reparar (a lista diz qual item e por que não).
      return [
        { label: 'Forjar armas', text: 'Forjar', command: 'lords.forgeWeapons' },
        { label: 'Reparar um item', text: 'Reparar', command: 'lords.repairItem' },
      ];
    case 'lords.smithyForging':
      return [{ label: 'Cancelar a forja', text: 'Cancelar', command: 'lords.cancelForge' }];
    case 'lords.army':
    case 'lords.armySoldiers':
      // "Treinar" pergunta a unidade e o lote e confirma com o custo e o prazo.
      return [
        { label: 'Treinar soldados', text: 'Treinar', command: 'lords.trainSoldiers' },
        ...(node.contextValue === 'lords.armySoldiers'
          ? [{ label: 'Dispensar soldados', text: 'Dispensar', command: 'lords.disbandSoldiers' }]
          : []),
      ];
    case 'lords.armyTraining':
    case 'lords.armyTrainingSoldiers':
      return [
        { label: 'Cancelar o treino', text: 'Cancelar', command: 'lords.cancelTraining' },
        ...(node.contextValue === 'lords.armyTrainingSoldiers'
          ? [{ label: 'Dispensar soldados', text: 'Dispensar', command: 'lords.disbandSoldiers' }]
          : []),
      ];
    case 'lords.master':
      // "Mover" lista os edifícios com o que cada um renderia; nada muda no primeiro clique.
      return [{ label: `Mover ${node.label}`, text: 'Mover', command: 'lords.assignMaster' }];
    case 'lords.tavern':
      return [
        { label: 'Dar um festival na Taverna', text: 'Festival', command: 'lords.holdFestival' },
      ];
    default:
      return [];
  }
}

/**
 * A árvore lateral (GDD §13.2), desenhada a partir de `buildTree`. Clicar em uma linha só
 * navega; as ordens saem dos botões de cada linha.
 */
export function Tree(props: {
  nodes: TreeNode[];
  label: string;
  /** Sem ligação, os botões de ordem ficam desabilitados: nada vai para uma fila. */
  readOnly: boolean;
  onCommand: (id: string, arg?: unknown) => void;
}) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const moveFocus = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const rows = flattenTree(props.nodes, overrides);
  // O foco cai sempre em uma linha que existe: a primeira, se a anterior sumiu.
  const current = rows.find((row) => row.node.id === focusedId) ?? rows[0];

  // Logo depois de desenhar: quem segura a seta não espera o próximo quadro pelo foco.
  useLayoutEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      container.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }
  });

  const toggle = (id: string, expanded: boolean) =>
    setOverrides((previous) => ({ ...previous, [id]: expanded }));

  const activate = (row: TreeRow) => {
    const { command } = row.node;
    if (command !== undefined) {
      props.onCommand(command.id, command.args?.[0]);
    } else if (row.expandable) {
      toggle(row.node.id, !row.expanded);
    }
  };

  const onKeyDown = (row: TreeRow) => (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) {
      // Tecla em um botão da linha: o botão cuida dela.
      return;
    }
    const action = props.readOnly
      ? undefined
      : rowActions(row.node).find(
          (candidate) =>
            candidate.key === event.key || (candidate.key === '+' && event.key === '='),
        );
    if (action !== undefined) {
      event.preventDefault();
      props.onCommand(action.command, actionArg(row.node, action));
      return;
    }
    const result = treeKey(rows, row.node.id, event.key);
    if (result === null) {
      return;
    }
    event.preventDefault();
    if (result.focus !== undefined) {
      moveFocus.current = true;
      setFocusedId(result.focus);
    }
    if (result.expand !== undefined) {
      toggle(result.expand, true);
    }
    if (result.collapse !== undefined) {
      toggle(result.collapse, false);
    }
    if (result.activate !== undefined) {
      activate(row);
    }
  };

  return (
    <div class="tree" role="tree" aria-label={props.label} ref={container}>
      {rows.map((row) => {
        const { node } = row;
        const focused = current?.node.id === node.id;
        return (
          <div
            key={node.id}
            role="treeitem"
            class={`tree-row tree-depth-${Math.min(row.depth, 3)}`}
            aria-level={row.depth + 1}
            aria-posinset={row.position}
            aria-setsize={row.setSize}
            aria-expanded={row.expandable ? row.expanded : undefined}
            aria-selected={focused}
            tabIndex={focused ? 0 : -1}
            title={node.tooltip}
            data-node={node.id}
            onClick={() => {
              setFocusedId(node.id);
              if (row.expandable && node.command === undefined) {
                toggle(node.id, !row.expanded);
              } else {
                activate(row);
              }
            }}
            onFocus={() => setFocusedId(node.id)}
            onKeyDown={onKeyDown(row)}
          >
            <span
              class="tree-twistie"
              onClick={(event) => {
                if (row.expandable) {
                  event.stopPropagation();
                  toggle(node.id, !row.expanded);
                }
              }}
            >
              {row.expandable ? (
                <Icon name={row.expanded ? 'chevron-down' : 'chevron-right'} />
              ) : node.mark === undefined ? null : (
                <GameIcon id={node.mark} />
              )}
            </span>
            {node.art !== undefined ? (
              <GameIcon id={node.art} codicon={node.icon} />
            ) : node.icon === undefined ? null : (
              <Icon name={node.icon} />
            )}
            {/* O nome e a descrição dividem uma caixa que quebra a linha: a barra lateral é
                estreita, e o prazo de uma carta ou "incursão a caminho" desce para a linha de
                baixo em vez de sumir nas reticências. */}
            <span class="tree-text">
              <span class="tree-label">
                {node.label}
                {node.badge ? (
                  <>
                    {' '}
                    <span class="chip">{node.badge}</span>
                  </>
                ) : null}
              </span>
              {node.description ? <span class="tree-description">{node.description}</span> : null}
            </span>
            <span class="tree-actions">
              {rowActions(node).map((action) => (
                <button
                  key={action.command}
                  type="button"
                  aria-label={action.label}
                  // A dica traz o que a ordem custa ou rende, quando a linha o informa.
                  title={actionTitle(node, action)}
                  disabled={props.readOnly}
                  // Só a linha em foco põe os seus botões na ordem do Tab.
                  tabIndex={focused ? 0 : -1}
                  onClick={(event) => {
                    event.stopPropagation();
                    props.onCommand(action.command, actionArg(node, action));
                  }}
                >
                  {action.text}
                </button>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}
