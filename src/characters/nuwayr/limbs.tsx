/** أطراف نوير. كل طرف: الخطوط أولاً ثم التعبئة فوقها، فيلتحم المرفق والركبة بلا فجوة ولا خط. */
import type {FC, ReactNode} from 'react';
import {Clip, Joint} from '../_rig/core';
import {Fold, Ink, Part} from '../_rig/paint';
import {RichHand} from '../_rig/rich-hand';
import {palette} from '../palette';
import type {HandShape, View} from '../types';

const P = palette.nuwayr;
/** تعبئة المقطع تغطي نصف الخط الداخلي، فالمرسوم ضعف السماكة. */
const IW = 8.4;

/** الكتف ينحدر إلى الخارج (-x)، وقمته قرب الرقبة. */
const UPPER = 'M -20 6 C -24 32 -20 74 -15 110 A 15 15 0 0 0 15 110 C 18 76 20 38 20 4 C 20 -12 14 -20 4 -20 C -9 -18 -18 -8 -20 6 Z';
const LOWER = 'M -15 0 C -21 26 -20 58 -14 88 L 14 88 C 19 62 17 26 15 0 A 15 15 0 0 0 -15 0 Z';
const CUFF = 'M -16 82 C -6 87 6 87 16 82 C 18.5 88 18.5 95 16 101 C 6 106 -6 106 -16 101 C -18.5 95 -18.5 88 -16 82 Z';

export const ArmArt: FC<{a: [number, number, number]; len: [number, number]; shape?: HandShape; thumb: 1 | -1; /** يُخفي أعلى العضد حين يُرسم خلف الجذع */ over?: boolean; /** مرآة العضد للذراع التي على يمين الشاشة */ flip?: boolean; /** غرض في القبضة، خلف الأصابع */ held?: ReactNode}> = ({a, len, shape, thumb, over, flip, held}) => {
  const bend = Math.min(1, Math.abs(a[1]) / 60);
  const inn = a[1] < 0 ? 1 : -1;
  const upper = (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <Ink d={UPPER} c={P.shirt.line} w={IW} />
      <Part d={UPPER} c={P.shirt} g={false} w={0} shade={flip ? 'M -40 -30 L -13 -30 C -16 20 -14 70 -9 130 L -40 130 Z' : 'M 40 -30 L 13 -30 C 14 20 13 70 8 130 L 40 130 Z'}>
        <Fold d="M -13 14 C -8 22 -2 26 5 27 M -17 40 C -12 46 -6 49 0 49" c={P.shirt.shade} w={2.6} />
      </Part>
    </g>
  );
  return (
    <>
      <Joint x={0} y={len[0]} a={a[1]}>
        <Joint x={0} y={len[1]} a={a[2]}>{held}<RichHand c={P.skin} shape={shape} thumb={thumb} pass="line" /></Joint>
        <Joint x={0} y={len[1]} a={a[2]}><RichHand c={P.skin} shape={shape} thumb={thumb} pass="fill" /></Joint>
        <Ink d={LOWER} c={P.shirt.line} w={IW} />
      </Joint>
      {over ? <Clip d="M -200 38 L 200 38 L 200 500 L -200 500 Z">{upper}</Clip> : upper}
      <Joint x={0} y={len[0]} a={a[1]}>
        <Part d={LOWER} c={P.shirt} g={false} w={0} shade="M 40 -40 L 8 -40 L 8 0 C 10 30 11 60 6 100 L 40 100 Z">
          <Fold d="M -12 82 C -13 74 -11 68 -9 64 M -3 84 C -3 76 -1 71 1 67 M 7 83 C 8 76 9 72 11 69" c={P.shirt.line} w={2} o={0.55} />
        </Part>
        <Fold d={`M ${inn * 14} -3 C ${inn * 8} 2 ${inn * 1} 4 ${-inn * 5} 2 M ${inn * 14} 5 C ${inn * 9} 10 ${inn * 4} 12 ${-inn * 1} 11`} c={P.shirt.line} w={2.4} o={0.35 + 0.4 * bend} />
        <Part d={CUFF} c={P.shirt} g="right" w={4.2}>
          <Fold d="M -17 97 C -6 102 6 102 17 97" c={P.shirt.shade} w={1.8} dash="5 4" />
          <circle cx={-6} cy={92} r={2.6} fill={P.brass.base} stroke={P.brass.line} strokeWidth={1.4} />
        </Part>
      </Joint>
    </>
  );
};

/* ---------- الساق ---------- */

const THIGH = 'M -29 0 C -31 48 -26 112 -22 164 A 22 22 0 0 0 22 164 C 25 116 30 56 29 0 A 29 29 0 0 0 -29 0 Z';
const CALF: Record<'front' | 'turned', string> = {
  front: 'M -22 0 C -26 34 -24 66 -20 98 C -19 116 -22 130 -24 146 L 23 146 C 22 128 18 114 19 96 C 22 66 23 34 22 0 A 22 22 0 0 0 -22 0 Z',
  turned: 'M -22 0 C -29 32 -29 62 -22 96 C -20 114 -23 130 -25 146 L 23 146 C 22 128 17 114 18 96 C 20 66 22 34 22 0 A 22 22 0 0 0 -22 0 Z',
};
const HEM = 'M -26 136 C -10 142 10 142 25 136 C 28 144 28 152 26 160 C 10 167 -12 167 -28 160 C -29 152 -29 144 -26 136 Z';

const Lace: FC<{d: string}> = ({d}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={P.tape.line} strokeWidth={7} />
    <path d={d} stroke={P.tape.base} strokeWidth={4.2} />
  </g>
);

/** حذاء بأربطة ونعل. الأصل الكاحل والأرض عند +52. */
const Shoe: FC<{view: View}> = ({view}) =>
  view === 'front' ? (
    <g>
      <Part d="M -20 -22 L 20 -22 C 20 -4 27 10 31 24 C 33 32 33 38 31 42 C 10 47 -16 47 -36 42 C -39 30 -32 14 -25 2 C -22 -6 -20 -14 -20 -22 Z" c={P.shoe} g="right">
        <path d="M -12 -24 L 13 -24 C 13 -4 16 8 18 20 C 8 14 -8 14 -18 20 C -15 6 -12 -6 -12 -24 Z" fill={P.shoe.shade} />
        <Fold d="M -13 -24 C -12 -4 -15 8 -19 21 C -8 14 8 14 19 21 C 16 8 13 -4 14 -24" c={P.shoe.line} w={2.4} />
        <Fold d="M -36 32 C -20 24 14 24 32 32" c={P.shoe.light} w={1.8} o={0.8} dash="5 4" />
        <ellipse cx={-8} cy={31} rx={11} ry={3.4} fill={P.shoe.light} opacity={0.8} />
      </Part>
      <Part d="M -38 37 C -18 44 12 44 33 37 C 36 42 36 48 33 52 L -37 52 C -40 48 -40 42 -38 37 Z" c={P.sole} g={false} w={4}>
        <Fold d="M -40 46 L 40 46" c={P.sole.shade} w={2.4} />
      </Part>
      <Lace d="M -15 8 L 16 15 M 15 8 L -16 15" />
      <Lace d="M -18 22 L 18 22" />
    </g>
  ) : (
    <g transform={view === 'three_quarter' ? 'scale(0.86 1)' : undefined}>
      <Part d="M -25 -22 L 23 -22 C 23 -8 32 0 46 8 C 66 14 82 20 84 38 L 84 44 L -33 44 C -36 24 -27 10 -25 -22 Z" c={P.shoe} g="right">
        <path d="M 6 -24 L 30 -24 L 34 2 L 54 12 L 42 26 C 22 18 10 0 6 -24 Z" fill={P.shoe.shade} />
        <Fold d="M 5 -24 C 8 0 20 18 40 28 L 56 12 M 40 28 C 42 34 42 40 40 46" c={P.shoe.line} w={2.4} />
        <Fold d="M -31 18 C -18 18 -10 28 -10 44" c={P.shoe.line} w={2.4} />
        <Fold d="M 47 30 C 48 35 48 39 47 42" c={P.shoe.light} w={1.8} dash="4 4" />
        <ellipse cx={64} cy={23} rx={12} ry={3.6} fill={P.shoe.light} opacity={0.85} transform="rotate(18 64 23)" />
      </Part>
      <Part d="M -34 37 L 83 37 C 90 41 90 48 85 52 L 14 52 L 9 48 L -6 48 L -10 52 L -32 52 C -38 48 -38 42 -34 37 Z" c={P.sole} g={false} w={4}>
        <Fold d="M -40 45 L 92 45" c={P.sole.shade} w={2.4} />
      </Part>
      <Lace d="M 12 -7 L 29 -4 M 17 5 L 38 5 M 28 16 L 50 12" />
    </g>
  );

export const LegArt: FC<{a: [number, number]; len: [number, number]; view: View; m: 1 | -1}> = ({a, len, view, m}) => {
  const flip = view === 'front' && m < 0;
  const calf = CALF[view === 'front' ? 'front' : 'turned'];
  const mirror = flip ? 'scale(-1 1)' : undefined;
  // الظل دائماً على يمين الشاشة، فلا ينقلب مع الساق اليسرى.
  const bend = Math.min(1, Math.abs(a[0]) / 60);
  return (
    <>
      <Joint x={0} y={len[0]} a={a[0]}>
        <Joint x={0} y={len[1]} a={a[1]}><g transform={mirror}><Shoe view={view} /></g></Joint>
        <g transform={mirror}><Ink d={calf} c={P.pants.line} w={IW} /></g>
      </Joint>
      <Ink d={THIGH} c={P.pants.line} w={IW} />
      <Part d={THIGH} c={P.pants} g={false} w={0} shade="M 50 -40 L 15 -40 C 18 40 13 110 9 170 L 50 190 Z">
        <Fold d="M -24 10 C -26 60 -21 110 -18 150" c={P.pants.light} w={3} o={0.7} />
        <Fold d="M 26 20 C 18 30 8 34 -2 34" c={P.pants.line} w={2.4} o={0.45} />
      </Part>
      <Joint x={0} y={len[0]} a={a[0]}>
        <g transform={mirror}>
          <Part d={calf} c={P.pants} g={false} w={0} shade={flip ? 'M -50 -50 L -12.5 -50 L -9 0 C -12 50 -12 100 -8 170 L -50 170 Z' : 'M 50 -50 L 12.5 -50 L 9 0 C 10 50 10 100 6 170 L 50 170 Z'}>
            <Fold d="M -22 104 C -12 111 0 112 8 107 M 20 114 C 12 121 0 123 -8 120 M -23 124 C -14 131 -4 133 4 131" c={P.pants.line} w={2.4} o={0.7} />
          </Part>
          <Part d={HEM} c={P.pants} g="right" w={4.4}>
            <Fold d="M -28 154 C -10 161 12 161 27 154" c={P.pants.shade} w={2} dash="6 4" />
          </Part>
        </g>
        <Fold d="M -19 -14 C -12 -7 -3 -5 5 -8 M 19 -3 C 11 5 2 7 -7 5 M -20 10 C -14 16 -7 18 0 17" c={P.pants.line} w={2.4} o={0.45 + 0.35 * bend} />
      </Joint>
    </>
  );
};
