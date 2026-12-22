import { useEffect, useId, useMemo, useState } from 'preact/hooks';

import type { Scene } from './scenes/draw';

/** Os desenhos prontos: uma cena é feita uma vez por visita, nunca no tique do relógio. */
const drawn = new Map<string, Scene | null>();

export type SceneSource<T extends Scene> = {
  key: string;
  /** Baixa o que falta e desenha; `null` quando não há o que desenhar. */
  load(): Promise<T | null>;
};

export async function prepareScene<T extends Scene>({ key, load }: SceneSource<T>): Promise<void> {
  if (!drawn.has(key)) {
    drawn.set(key, await load());
  }
}

/** A cena, quando já baixou. Sem ligação, a moldura fica sem ela, e a próxima montagem tenta. */
export function useScene<T extends Scene>(source: SceneSource<T>): T | null {
  const [, redraw] = useState(0);
  const { key } = source;
  useEffect(() => {
    if (drawn.has(key)) {
      return;
    }
    let gone = false;
    prepareScene(source).then(
      () => gone || redraw((count) => count + 1),
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, [key]);
  return (drawn.get(key) ?? null) as T | null;
}

/**
 * O desenho com ids só desta instância. O guardado é um por tema, mas a página pode mostrar o mesmo
 * tema duas vezes, e um id repetido levaria as cores de um desenho ao outro.
 */
export function useSceneBody(scene: Scene | null): string {
  const uid = useId();
  const body = scene?.body ?? '';
  return useMemo(() => body.replace(/(id="|url\(#)scene-/g, `$1${uid}-scene-`), [body, uid]);
}
