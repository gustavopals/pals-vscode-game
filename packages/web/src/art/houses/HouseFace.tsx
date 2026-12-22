import '../portraitArt.css';
import './houses.css';

import { hairBack, hairFront, faceMarks, type Mark } from '../portraitFace';
import { Marks } from '../PortraitArt';
import { FRAME, SHOULDERS, SHOULDERS_DARK } from '../portraitWear';
import { disc } from '../shapes';
import type { HouseFace } from './types';

/** O busto de quem fala por uma casa, no mesmo arco e com as mesmas tintas dos heróis. */
export function HouseBust(props: { face: HouseFace; crop: boolean }) {
  const { face, crop } = props;
  const { pieces, stoop = 0 } = face;
  const layer = (marks: readonly Mark[] | undefined) => <Marks marks={marks ?? []} />;
  return (
    <svg
      viewBox={crop ? '12 10 96 96' : '0 0 120 150'}
      class={`art portrait house-${face.tint} skin-${pieces.skin} hair-${pieces.hairColor}`}
      aria-hidden="true"
      focusable="false"
    >
      <path class="pt pt-field" d="M0 0H120V150H0Z" />
      <path class="pt pt-cloth" d={face.motif} />
      <path class="pt pt-halo" d={disc(56, 56, 43)} />
      {layer(face.behind)}
      <path class="pt pt-robe" d={SHOULDERS} />
      <path class="pt pt-shade" d={SHOULDERS_DARK} />
      <g transform={`translate(${-stoop / 2} ${stoop})`}>
        {layer(hairBack(pieces))}
        <path class="pt pt-skin-2" d="M50 74H70V101Q60 112 50 101Z" />
        <path class="pt pt-shade" d="M50 86Q60 98 70 86V101Q60 112 50 101Z" />
      </g>
      {layer(face.clothes)}
      <g transform={`translate(${-stoop / 2} ${stoop})`}>
        {layer(faceMarks(pieces, face.mood, false))}
        {layer(face.over)}
        {layer(hairFront(pieces))}
        {layer(face.cover)}
      </g>
      {layer(face.front)}
      {crop ? null : (
        <>
          <path class="pt-frame" d={FRAME} />
          <path class="pt-frame pt-frame-inner" d="M5.5 144.5V60A54.5 54.5 0 0 1 114.5 60V144.5Z" />
        </>
      )}
    </svg>
  );
}
