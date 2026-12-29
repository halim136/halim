/** جذع نوير: قميص كريمي، وصدرية بأربعة جيوب ممتلئة بالأدوات. بإحداثيات الشخصية. */
import type {FC, ReactNode} from 'react';
import {Joint} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {View} from '../types';

const P = palette.nuwayr;

const NECK: Record<View, string> = {
  front: 'M -17 -680 L 17 -680 C 17 -640 18 -622 26 -606 L -26 -606 C -18 -622 -17 -640 -17 -680 Z',
  three_quarter: 'M -12 -680 L 23 -680 C 22 -640 24 -622 32 -606 L -20 -606 C -13 -622 -12 -640 -12 -680 Z',
  side: 'M -20 -680 L 18 -680 C 14 -642 18 -622 26 -606 L -30 -606 C -22 -626 -20 -640 -20 -680 Z',
};
export const Neck: FC<{view: View}> = ({view}) => (
  <Part d={NECK[view]} c={P.skin} g={false} shade="M -50 -690 L 60 -690 L 60 -626 C 30 -618 -10 -620 -50 -634 Z" />
);

const SHIRT: Record<View, string> = {
  front: 'M -22 -630 C -40 -625 -64 -617 -74 -598 C -76 -550 -70 -480 -68 -400 L 68 -400 C 70 -480 76 -550 74 -598 C 64 -617 40 -625 22 -630 Z',
  three_quarter: 'M -18 -630 C -38 -625 -58 -616 -66 -598 C -68 -540 -66 -470 -64 -400 L 66 -400 C 70 -470 72 -540 68 -600 C 60 -617 48 -625 34 -630 Z',
  side: 'M -22 -630 C -38 -624 -46 -608 -46 -590 L -46 -400 L 46 -400 L 44 -590 C 42 -610 34 -624 22 -630 Z',
};

type Vest = {near: string; far?: string; stitch: string; farStitch?: string; hem: string; folds: string};
const VEST: Record<View, Vest> = {
  front: {
    near: 'M -27 -632 C -42 -629 -53 -622 -57 -611 C -58 -590 -62 -568 -71 -550 C -72 -500 -76 -424 -82 -351 C -56 -340 -20 -338 4 -341 L 4 -540 C -8 -570 -18 -602 -27 -632 Z',
    far: 'M 27 -632 C 42 -629 53 -622 57 -611 C 58 -590 62 -568 71 -550 C 72 -500 76 -424 82 -351 C 56 -340 20 -338 -4 -341 L -4 -540 C 8 -570 18 -602 27 -632 Z',
    stitch: 'M -47 -622 C -49 -596 -54 -570 -64 -552 M -21 -620 C -12 -590 -4 -564 -5 -540 L -5 -344',
    farStitch: 'M 47 -622 C 49 -596 54 -570 64 -552 M 21 -620 C 14 -590 8 -564 3 -550',
    hem: 'M -80 -358 C -54 -348 -20 -346 4 -349 M 4 -349 C 24 -346 56 -348 80 -358',
    folds: 'M -70 -508 C -66 -498 -60 -493 -53 -491 M 70 -512 C 66 -500 61 -494 54 -492',
  },
  three_quarter: {
    near: 'M -24 -632 C -38 -629 -47 -622 -50 -611 C -51 -590 -55 -568 -64 -550 C -68 -500 -72 -424 -78 -350 C -50 -337 0 -335 38 -339 C 38 -410 36 -480 32 -540 C 12 -570 -8 -602 -24 -632 Z',
    far: 'M 39 -632 C 50 -629 57 -622 59 -611 C 59 -590 62 -570 70 -554 C 73 -500 76 -424 80 -353 C 66 -344 50 -340 32 -340 L 28 -540 C 34 -570 38 -602 39 -632 Z',
    stitch: 'M -40 -622 C -42 -596 -47 -570 -57 -552 M -17 -620 C -4 -590 14 -562 23 -540 C 27 -480 29 -410 29 -343',
    hem: 'M -76 -357 C -50 -345 0 -343 38 -347 M 40 -347 C 54 -348 68 -352 80 -360',
    folds: 'M -64 -508 C -60 -498 -54 -493 -46 -491',
  },
  side: {
    near: 'M -24 -634 C -42 -627 -50 -608 -51 -580 C -53 -500 -55 -424 -58 -351 C -32 -339 28 -339 55 -352 C 58 -424 57 -506 53 -572 C 50 -604 40 -625 24 -634 Z',
    stitch: 'M 43 -606 C 49 -530 50 -440 47 -350 M -30 -620 C -36 -584 -28 -552 -4 -548 C 20 -552 28 -584 22 -622',
    hem: 'M -58 -358 C -32 -347 28 -347 55 -359',
    folds: 'M -52 -506 C -46 -496 -40 -492 -32 -491 M -54 -460 C -48 -452 -42 -449 -34 -449',
  },
};

/** جيب منتفخ بغطاء وزر. الأصل أعلى المنتصف. */
const Pocket: FC<{x: number; y: number; w: number; h: number; k?: number; children?: ReactNode}> = ({x, y, w, h, k = 1, children}) => {
  const q = w / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${k} 1)`}>
      {children}
      <Part
        d={`M ${-q + 1} 0 C ${-q - 5} ${h * 0.45} ${-q - 5} ${h * 0.8} ${-q + 2} ${h - 2} C ${-q * 0.4} ${h + 5} ${q * 0.4} ${h + 5} ${q - 2} ${h - 2} C ${q + 5} ${h * 0.8} ${q + 5} ${h * 0.45} ${q - 1} 0 Z`}
        c={P.vest} w={3.8}
        shade={`M ${q - 7} 0 C ${q - 1} ${h * 0.5} ${q - 4} ${h - 8} ${-q} ${h - 6} L ${-q} ${h + 10} L ${q + 10} ${h + 10} L ${q + 10} 0 Z`}
      >
        <Fold d={`M ${-q + 4} ${h * 0.4} C ${-q + 1} ${h * 0.75} ${-q + 5} ${h - 6} ${-q * 0.3} ${h - 2} C ${q * 0.5} ${h - 1} ${q - 3} ${h - 6} ${q - 3} ${h * 0.4}`} c={P.vest.light} w={1.7} o={0.85} dash="5 4" />
      </Part>
      <Part d={`M ${-q - 1} -5 C ${-q * 0.4} -2 ${q * 0.4} -2 ${q + 1} -5 L ${q + 2} ${h * 0.24} C ${q * 0.5} ${h * 0.4} ${-q * 0.5} ${h * 0.4} ${-q - 2} ${h * 0.24} Z`} c={P.vest} w={3.8}>
        <Fold d={`M ${-q - 1} ${h * 0.24 - 5} C ${-q * 0.5} ${h * 0.4 - 6} ${q * 0.5} ${h * 0.4 - 6} ${q + 1} ${h * 0.24 - 5}`} c={P.vest.shade} w={1.7} dash="5 4" />
      </Part>
      <Stud x={0} y={h * 0.24} r={3.6} />
    </g>
  );
};

const Stud: FC<{x: number; y: number; r?: number}> = ({x, y, r = 4.2}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={P.brass.base} stroke={P.brass.line} strokeWidth={2.2} />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill={P.brass.light} />
  </g>
);

/* ---------- الأدوات: الأصل عند فم الجيب، وتمتد إلى أعلى ---------- */

const Pencil: FC = () => (
  <g>
    <Part d="M -6 16 L -6 -22 L 0 -38 L 6 -22 L 6 16 Z" c={P.pencil} g="right" w={3.4}>
      <path d="M -8 -21 L -3 -24 L 0 -21 L 3 -24 L 8 -21 L 0 -42 Z" fill={P.wood.base} />
      <path d="M -4 -30 L 4 -30 L 0 -42 Z" fill={P.hair.base} />
      <Fold d="M -2 -18 L -2 16" c={P.pencil.light} w={1.8} />
    </Part>
  </g>
);
const Ruler: FC = () => (
  <Part d="M -7 16 L -7 -26 L 7 -26 L 7 16 Z" c={P.wood} g="right" w={3.4}>
    <Fold d="M -8 -20 L -1 -20 M -8 -15 L -3 -15 M -8 -10 L -3 -10 M -8 -5 L -1 -5" c={P.wood.line} w={1.7} />
  </Part>
);
const Notebook: FC = () => (
  <g>
    <Part d="M -13 16 L -13 -21 C -13 -24 -11 -26 -8 -26 L 11 -26 C 13 -26 14 -24 14 -22 L 14 16 Z" c={P.paper} g={false} w={3.4}>
      <path d="M -14 -27 L 6 -27 L 6 18 L -14 18 Z" fill={P.pencil.base} />
      <Fold d="M 6 -27 L 6 18" c={P.pencil.line} w={2} />
      <Fold d="M -8 -17 L 1 -17" c={P.pencil.light} w={2.4} />
    </Part>
    <Fold d="M -8 -30 L -8 -23 M -2 -30 L -2 -23" c={P.metal.line} w={3} />
  </g>
);
const Magnifier: FC = () => (
  <g>
    <Part d="M -4 16 L -4 -13 L 4 -13 L 4 16 Z" c={P.shoe} g="right" w={3.4} />
    <circle cy={-28} r={12} fill={P.lens} stroke={P.metal.line} strokeWidth={8.4} />
    <circle cy={-28} r={12} fill="none" stroke={P.metal.base} strokeWidth={4.6} />
    <Fold d="M -6 -29 C -5 -33 -3 -35 0 -35" c={P.metal.light} w={2.6} />
  </g>
);
const Wrench: FC = () => (
  <Part d="M -5 16 L -5 -8 C -15 -13 -16 -28 -7 -35 L -5 -23 L 5 -23 L 7 -35 C 16 -28 15 -13 5 -8 L 5 16 Z" c={P.metal} g="right" w={3.6}>
    <Fold d="M 0 -4 L 0 16" c={P.metal.shade} w={2.4} />
  </Part>
);

const Pockets: FC<{view: View}> = ({view}) => {
  const up = (x: number, a: number, el: ReactNode): ReactNode => <Joint x={x} y={0} a={a}>{el}</Joint>;
  if (view === 'side') {
    return (
      <>
        <Pocket x={27} y={-520} w={30} h={38} k={0.94}>{up(-5, -5, <Pencil />)}{up(8, 5, <Ruler />)}</Pocket>
        <Pocket x={13} y={-436} w={52} h={58}>{up(-10, -8, <Wrench />)}{up(13, 8, <Magnifier />)}</Pocket>
      </>
    );
  }
  const front = view === 'front';
  return (
    <>
      <Pocket x={front ? -41 : -25} y={-522} w={38} h={38} k={front ? 1 : 0.96}>{up(1, -5, <Notebook />)}</Pocket>
      <Pocket x={front ? 41 : 54} y={-522} w={38} h={38} k={front ? 1 : 0.62}>{up(-8, -5, <Pencil />)}{up(9, 7, <Ruler />)}</Pocket>
      <Pocket x={front ? -44 : -24} y={-434} w={52} h={62} k={front ? 1 : 0.98}>{up(-2, 12, <Magnifier />)}</Pocket>
      <Pocket x={front ? 43 : 57} y={-434} w={52} h={62} k={front ? 1 : 0.56}>{up(-3, -8, <Wrench />)}</Pocket>
    </>
  );
};

const flat = {...P.vest, light: P.vest.base};
const SHADE: Record<View, string> = {
  front: 'M -90 -360 C -50 -350 0 -352 10 -354 L 10 -330 L -90 -330 Z',
  three_quarter: 'M -90 -360 C -50 -347 0 -348 42 -352 L 42 -330 L -90 -330 Z',
  side: 'M 70 -640 L 40 -600 C 44 -500 44 -420 34 -330 L 70 -330 Z M -70 -362 C -40 -350 20 -350 60 -362 L 60 -330 L -70 -330 Z',
};

/** patch يمحو خط القميص تحت الذراع المرفوعة. */
export const Torso: FC<{view: View; patch: ReactNode}> = ({view, patch}) => {
  const v = VEST[view];
  return (
    <g>
      <Part d={SHIRT[view]} c={P.shirt} g={false} shade={view === 'front' ? 'M 56 -620 L 80 -620 L 80 -400 L 50 -400 Z M -26 -612 C -14 -580 14 -580 28 -612 L 20 -570 L 0 -534 L -20 -572 Z' : undefined} />
      {patch}
      {v.far ? (
        <Part d={v.far} c={flat} shade={view === 'front' ? 'M 90 -560 L 64 -560 C 66 -480 68 -420 70 -330 L 90 -330 Z' : 'M 90 -560 L 66 -560 C 68 -480 70 -420 72 -330 L 90 -330 Z'} />
      ) : null}
      {v.farStitch ? <Fold d={v.farStitch} c={P.vest.light} w={1.8} dash="6 4" /> : null}
      <Part d={v.near} c={flat} shade={SHADE[view]} />
      <Fold d={v.stitch} c={P.vest.light} w={1.8} dash="6 4" />
      <Fold d={v.hem} c={P.vest.light} w={1.8} dash="6 4" />
      <Fold d={v.folds} c={P.vest.line} w={2.4} o={0.6} />
      {view === 'side' ? null : [-478, -442, -406, -370].map((y) => <Stud key={y} x={view === 'front' ? 0 : 33 + (y + 478) * 0.03} y={y} />)}
      <Pockets view={view} />
    </g>
  );
};
