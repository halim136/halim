/**
 * قطعة الصلصال نفسها بأشكالها. الأصل منتصف القاعدة. اللون واحد والحجم متقارب:
 * الكرة نصف قطرها 26، والخوذة والقارب قشرة رقيقة. الصغيرتان بنسبة الوزن: 10 غ و1 غ من 50 غ (الجذر التكعيبي).
 */
import type {FC} from 'react';
import {Fold, Ink, Part} from '../../characters/_rig/paint';
import {el} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {labColors as P} from '../workshop/colors';

type P0 = {frame: number; secondary?: number};
export const BALL_R = {ball: 26, small_ball: 26 * Math.cbrt(10 / 50), tiny_ball: 26 * Math.cbrt(1 / 50)} as const;

export const ClayBall: FC<{r?: number}> = ({r = BALL_R.ball}) => (
  <Part d={el(0, -r, r)} c={P.clay} w={r > 20 ? 4 : r > 10 ? 3.4 : 2.6} gloss={el(-r * 0.34, -r * 1.42, r * 0.26, r * 0.17)}>
    {r > 20 ? <Fold d={`M ${r * 0.1} ${-r * 0.7} q ${r * 0.3} ${r * 0.14} ${r * 0.5} ${-r * 0.1}`} c={P.clay.line} w={2.4} /> : null}
  </Part>
);

export const HELMET = {w: 104, h: 56} as const;
const DOME = 'M -46 -7 C -46 -40 -27 -56 0 -56 C 27 -56 46 -40 46 -7 Z';
/** الخوذة كما تُلبس: القبة إلى أعلى. */
export const ClayHelmet: FC<P0> = () => (
  <g>
    <Part d={DOME} c={P.clay} w={4} gloss="M -34 -20 C -34 -36 -24 -46 -12 -49 C -22 -40 -26 -30 -26 -20 Z">
      <Fold d="M 8 -36 q 9 -2 12 5 M -8 -26 q 8 -3 12 3" c={P.clay.line} w={2.4} />
    </Part>
    <Part d="M -52 -6 C -50 -14 50 -14 52 -6 C 50 2 -50 2 -52 -6 Z" c={P.clay} w={4} />
  </g>
);
/** الخوذة مقلوبة: فتحتها إلى أعلى وداخلها فارغ. */
export const ClayHelmetUp: FC = () => (
  <g>
    <Part d="M -46 -48 C -46 -16 -27 0 0 0 C 27 0 46 -16 46 -48 Z" c={P.clay} w={4} gloss="M -34 -34 C -32 -20 -24 -11 -14 -7 C -20 -16 -24 -24 -25 -34 Z">
      <Fold d="M 8 -18 q 9 2 12 -5" c={P.clay.line} w={2.4} />
    </Part>
    <Part d={el(0, -48, 52, 11)} c={P.clay} w={4} />
    <Part d={el(0, -48, 43, 7.4)} c={P.clayIn} w={3} g={false} />
  </g>
);

export const BOAT = {w: 136, h: 62} as const;
/** قارب مجوّف بجوانب عالية وطرفين مرفوعين. */
export const ClayBoat: FC<P0> = () => (
  <g>
    <Part d="M -66 -60 C -58 -22 -46 0 -26 0 H 26 C 46 0 58 -22 66 -60 C 40 -40 -40 -40 -66 -60 Z" c={P.clay} w={4} gloss="M -50 -36 C -45 -18 -38 -9 -29 -6 C -34 -16 -37 -26 -38 -33 Z">
      <Fold d="M 6 -16 q 10 2 14 -5" c={P.clay.line} w={2.4} />
    </Part>
    <Part d="M -68 -62 C -40 -60 40 -60 68 -62 C 44 -36 -44 -36 -68 -62 Z" c={P.clay} w={4} />
    <Part d="M -50 -55 C -30 -54 30 -54 50 -55 C 32 -43 -32 -43 -50 -55 Z" c={P.clayIn} w={3} g={false} />
  </g>
);

/** مفتاح نحاسي راقد. 120×40. */
export const BrassKey: FC<P0> = () => {
  const ring = `${el(-40, -20, 20)} ${el(-40, -20, 9)}`;
  return (
    <g>
      <Part d="M -22 -26 H 56 Q 61 -26 61 -20 V 0 H 50 V -9 H 43 V -3 H 32 V -14 H -22 Z" c={P.brass} w={4} />
      <path d={ring} fillRule="evenodd" fill={P.brass.base} />
      <Ink d={ring} c={P.brass.line} w={4} />
      <path d="M -53 -27 A 15 15 0 0 1 -42 -35" stroke={P.brass.light} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <Part d="M -24 -29 h 8 v 18 h -8 Z" c={P.brass} w={3.4} />
    </g>
  );
};

const Ball: FC<P0> = () => <ClayBall />;
const Small: FC<P0> = () => <ClayBall r={BALL_R.small_ball} />;
const Tiny: FC<P0> = () => <ClayBall r={BALL_R.tiny_ball} />;
export const clayBall: PropDef = {id: 'clay_ball', Component: Ball};
export const clayBallSmall: PropDef = {id: 'clay_ball_small', Component: Small};
export const clayBallTiny: PropDef = {id: 'clay_ball_tiny', Component: Tiny};
export const clayHelmet: PropDef = {id: 'clay_helmet', Component: ClayHelmet};
export const clayBoat: PropDef = {id: 'clay_boat', Component: ClayBoat};
export const brassKey: PropDef = {id: 'brass_key', Component: BrassKey};
