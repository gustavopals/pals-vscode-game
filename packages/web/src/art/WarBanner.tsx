import { Arch } from './Arch';
import { CrestBody, type CrestPieces } from './Crest';

/**
 * O estandarte de quem conduz a Horda, com o brasão dele. De pé, ou caído na neve, com a haste
 * partida e o pano rasgado. Decorativo: o texto ao lado diz o nome e o que houve.
 */
export function WarBanner(props: { crest: CrestPieces; fallen: boolean }) {
  const { crest, fallen } = props;
  return (
    <Arch class={fallen ? 'war-banner war-banner-fallen' : 'war-banner'}>
      {fallen ? <path class="banner-snow" d="M9 143V104Q36 94 62 101T111 97V143Z" /> : null}
      <g
        transform={fallen ? 'translate(60 90) rotate(62) scale(.64) translate(-60 -76)' : undefined}
      >
        <path
          class="banner-pole"
          d={fallen ? 'M57 22H63V128L60 121L57 132Z' : 'M57 22H63V143H57Z'}
        />
        <path class="banner-tip" d="M60 8L65 19L60 26L55 19Z" />
        <path
          class="banner-cloth"
          d={
            fallen
              ? 'M26 34H94V96L86 88L80 112L71 92L62 104L52 90L44 116L36 98L26 106Z'
              : 'M26 34H94V112L83 105L77 125L68 112L60 130L51 111L43 124L36 106L26 113Z'
          }
        />
        <path class="banner-fold" d="M80 34H94V98L88 94L82 104Q86 66 80 34Z" />
        <path class="banner-pole" d="M20 28H100V34H20Z" />
        <g transform="translate(35 39) scale(.5)">
          <CrestBody crest={crest} />
        </g>
        {fallen ? (
          <path class="banner-rip" d="M78 96L70 84L74 80L64 66L70 82L65 85L71 96L68 112Z" />
        ) : null}
      </g>
      {fallen ? <path class="banner-snow" d="M9 143V127Q30 119 56 125T111 119V143Z" /> : null}
    </Arch>
  );
}
