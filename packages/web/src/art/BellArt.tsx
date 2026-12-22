import './panorama/panorama.css';
import './bell/bellArt.css';

import { Component } from 'preact';

import { drawLake, lakeKey } from './bell/lake';
import { drawOrder, type OrderPicture } from './bell/orders';
import { SKETCH_BOX, sketchOf } from './bell/sheets';
import type { LakeDrawing, LakeSceneProps, Picture } from './bell/types';

/** O que já foi desenhado nesta visita: voltar ao Reino não desenha nada de novo. */
const lakes = new Map<string, LakeDrawing>();
const pictures = new Map<OrderPicture, Picture>();

function lakeOf(props: LakeSceneProps): LakeDrawing {
  const key = lakeKey(props);
  const scene = lakes.get(key) ?? drawLake(props);
  lakes.set(key, scene);
  return scene;
}

/**
 * O lago do sino (v0.7, Fase A). Enfeite para quem lê com a tela: a legenda diz o que se vê. Só é
 * refeito quando muda o formato ou quando o final chega.
 */
export class LakeScene extends Component<LakeSceneProps> {
  override shouldComponentUpdate(next: LakeSceneProps): boolean {
    return lakeKey(next) !== lakeKey(this.props);
  }

  override render(props: LakeSceneProps) {
    const scene = lakeOf(props);
    const sheet = (name: string, body: string) =>
      body === '' ? null : (
        <svg
          class={`bell-sheet bell-${name}`}
          viewBox={scene.viewBox}
          preserveAspectRatio="xMidYMax slice"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      );
    return (
      <div class={`art pan bell-lake ${scene.look}`} aria-hidden="true">
        {sheet('back', scene.back)}
        {sheet('live', scene.live)}
        {sheet('front', scene.front)}
      </div>
    );
  }
}

/** A cena em arco da decisão: a mesa, ou uma das ordens. */
export class OrderScene extends Component<{ name: string }> {
  override shouldComponentUpdate(next: { name: string }): boolean {
    return next.name !== this.props.name;
  }

  override render({ name }: { name: string }) {
    const known: OrderPicture =
      name === 'works' || name === 'promise' || name === 'theft' ? name : 'table';
    const picture = pictures.get(known) ?? drawOrder(known);
    pictures.set(known, picture);
    return (
      <div class={`art pan ${picture.look}`} aria-hidden="true">
        <svg
          class="bell-sheet"
          viewBox="0 0 240 300"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: picture.body }}
        />
      </div>
    );
  }
}

/** O desenho a nanquim de uma folha. Só o número entra: o texto da folha não chega aqui. */
export function SheetSketch({ sheet }: { sheet: number }) {
  return (
    <svg
      class="art pan pan-summer pan-day bell-sketch"
      viewBox={SKETCH_BOX}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: sketchOf(sheet) }}
    />
  );
}
