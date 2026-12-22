import type { ComponentChildren } from 'preact';

const ARCH = 'M5 147V60A55 55 0 0 1 115 60V147Z';

/** Losangos do tecido do fundo, dentro do arco. */
const CLOTH = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: 5 }, (_, column) => {
    const x = 12 + column * 24 + (row % 2) * 12;
    const y = 16 + row * 20;
    // Fora do arco nada é desenhado: acima da linha do arranque, só o que cabe na curva.
    const outside = x < 14 || x > 106 || (y < 60 && Math.hypot(x - 60, y - 60) > 44);
    return outside ? '' : `M${x} ${y - 5}l4 5l-4 5l-4 -5Z`;
  }).join(''),
).join('');

/**
 * O molde do arco, a assinatura visual do jogo (roadmap da v0.6, §5.4): fundo de tecido, luz do
 * alto à esquerda e filete duplo. O conteúdo usa a caixa de 120 × 150.
 */
export function Arch(props: { class?: string; children: ComponentChildren }) {
  return (
    <svg
      viewBox="0 0 120 150"
      class={`art arch ${props.class ?? ''}`}
      aria-hidden="true"
      focusable="false"
    >
      <path class="arch-back" d={ARCH} />
      <path class="arch-cloth" d={CLOTH} />
      <path class="arch-dark" d="M60 5A55 55 0 0 1 115 60V147H84Q104 70 60 5Z" />
      {props.children}
      <path class="arch-frame" d={ARCH} />
      <path class="arch-frame-inner" d="M9 143V60A51 51 0 0 1 111 60V143Z" />
    </svg>
  );
}
