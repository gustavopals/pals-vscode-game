import './panorama/panorama.css';
import './siege/siegeArt.css';

import { Component } from 'preact';

import { CrestBody, type CrestPieces } from './Crest';
import { drawMedal, type MedalDrawing, type WaveNumber } from './siege/medal';
import { drawSiege, siegeKey } from './siege/scene';
import { CREST_SEAT, type SiegeDrawing, type SiegeSceneProps, type Standard } from './siege/types';

/** As últimas cenas desenhadas: ir à Crônica e voltar não desenha nada de novo. */
const drawn = new Map<string, SiegeDrawing>();
const KEPT = 4;

export function siegeDrawing(props: SiegeSceneProps): SiegeDrawing {
  const key = siegeKey(props);
  const kept = drawn.get(key);
  if (kept !== undefined) {
    return kept;
  }
  const scene = drawSiege(props);
  drawn.set(key, scene);
  if (drawn.size > KEPT) {
    drawn.delete(drawn.keys().next().value!);
  }
  return scene;
}

const crestKey = (crest: CrestPieces | null) =>
  crest === null
    ? ''
    : `${crest.partition} ${crest.figure} ${Object.values(crest.colors).join(' ')}`;

/** O estandarte com o brasão do rival, que é o do jogo, sem mudar nada. */
function StandardBody(props: { standard: Standard; crest: CrestPieces | null }) {
  const { standard, crest } = props;
  const cloth = (
    <>
      <g dangerouslySetInnerHTML={{ __html: standard.cloth }} />
      {crest === null ? null : (
        <g class="art" transform={CREST_SEAT}>
          <CrestBody crest={crest} />
        </g>
      )}
    </>
  );
  return (
    <>
      <g transform={standard.at}>
        <g dangerouslySetInnerHTML={{ __html: standard.pole }} />
        {standard.fallen ? (
          cloth
        ) : (
          // O pano se prende na travessa: é dali que o vento o puxa.
          <g transform="translate(0 -138)">
            <g class="siege-cloth">
              <g transform="translate(0 138)">{cloth}</g>
            </g>
          </g>
        )}
      </g>
      {standard.cover === '' ? null : <g dangerouslySetInnerHTML={{ __html: standard.cover }} />}
    </>
  );
}

type SceneProps = SiegeSceneProps & { crest: CrestPieces | null };

/**
 * A cena do Cerco (v0.7, D2 e D3). Enfeite para quem lê com a tela: a legenda, as alas e as ondas
 * dizem tudo em texto. Só é refeita quando a chave muda, nunca no tique do relógio.
 */
export class SiegeScene extends Component<SceneProps> {
  override shouldComponentUpdate(next: SceneProps): boolean {
    return siegeKey(next) !== siegeKey(this.props) || crestKey(next.crest) !== crestKey(this.props.crest); // prettier-ignore
  }

  override render(props: SceneProps) {
    const scene = siegeDrawing(props);
    const sheet = (name: string, body: string) =>
      body === '' ? null : (
        <svg
          class={`siege-sheet siege-${name}`}
          viewBox={scene.viewBox}
          preserveAspectRatio="xMidYMax slice"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      );
    const [, , width, height] = scene.viewBox.split(' ');
    return (
      <div class={`art pan siege-art ${scene.look}`} data-moment={props.moment} aria-hidden="true">
        {sheet('back', scene.back)}
        {sheet('live', scene.backLive)}
        {sheet('front', scene.front)}
        {sheet('live', scene.frontLive)}
        <svg
          class="siege-sheet siege-live"
          viewBox={scene.viewBox}
          preserveAspectRatio="xMidYMax slice"
          focusable="false"
        >
          <StandardBody standard={scene.standard} crest={props.crest} />
        </svg>
        {scene.fall === '' ? null : (
          <svg
            class="siege-sheet siege-fall"
            viewBox={`0 0 ${width} ${2 * Number(height)}`}
            // O que cai estica com a folha: a emenda entre as metades não pode aparecer.
            preserveAspectRatio="none"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: scene.fall }}
          />
        )}
      </div>
    );
  }
}

const medals = new Map<WaveNumber, MedalDrawing>();

type MedalProps = { wave: WaveNumber; crest: CrestPieces | null };

/** A estampa de uma onda, parada. */
export class WaveMedal extends Component<MedalProps> {
  override shouldComponentUpdate(next: MedalProps): boolean {
    return next.wave !== this.props.wave || crestKey(next.crest) !== crestKey(this.props.crest);
  }

  override render({ wave, crest }: MedalProps) {
    const medal = medals.get(wave) ?? drawMedal(wave);
    medals.set(wave, medal);
    return (
      <div class={`art pan ${medal.look}`} aria-hidden="true">
        <svg class="siege-sheet" viewBox="0 0 240 300" focusable="false">
          <g dangerouslySetInnerHTML={{ __html: medal.body }} />
          {medal.standard === null ? null : (
            <StandardBody standard={medal.standard} crest={crest} />
          )}
          <g dangerouslySetInnerHTML={{ __html: medal.fall }} />
        </svg>
      </div>
    );
  }
}
