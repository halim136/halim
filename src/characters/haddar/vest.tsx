/**
 * سترة النجاة. VestArt رسم مشترك مع سُنبلة: نصفان ممتلئان يلتقيان بخط، حزامان بمشبكين مغلقين، وشريط أصفر على كل صدر.
 * تُرسم فوق الجذع وتحت الرأس والذراعين، بإحداثيات الجذع.
 */
import type {FC} from 'react';
import {Clip} from '../_rig/core';
import {Fold, Ink, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {RichTone} from '../palette';
import type {View} from '../types';

const V = palette.vest;
const solid = (base: string): RichTone => ({base, shade: base, light: base, line: V.body.line});
const STRAP = solid(V.strap);
const BUCKLE = solid(V.buckle);
const PUFF: RichTone = {...V.body, light: V.body.base};

export type VestData = {
  /** نصفا السترة، وfar غائب في الجانبي. */
  near: string; far?: string;
  /** منطقة ظل على الحافة البعيدة عن الضوء. */
  shade: string;
  /** خطا الحزامين: يُقصان على حدود السترة. */
  belts: [string, string];
  /** مركز المشبك وميله ومعامل عرضه. */
  buckles: [number, number, number, number][];
  /** الشريط الأصفر على الصدرين، تحت فتحة الرقبة. */
  band: string;
  /** طيات انتفاخ قصيرة. */
  puffs: string;
};

/** مشبك مغلق: لوحان متداخلان بينهما خط، وزرّا الضغط ظاهران. */
const Buckle: FC<{at: [number, number, number, number]}> = ({at: [x, y, a, k]}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k} 1)`}>
    <Part d="M -30 -21 L 30 -21 C 35 -21 37 -19 37 -14 L 37 14 C 37 19 35 21 30 21 L -30 21 C -35 21 -37 19 -37 14 L -37 -14 C -37 -19 -35 -21 -30 -21 Z" c={BUCKLE} g={false} />
    <Fold d="M 6 -20 L 6 -9 L -8 -9 L -8 9 L 6 9 L 6 20" c={V.body.line} w={4} />
    <Fold d="M 21 -9 L 21 9 M -23 -9 L -23 9" c={V.body.line} w={4} />
  </g>
);

export const VestArt: FC<{v: VestData}> = ({v}) => {
  const all = `${v.near} ${v.far ?? ''}`;
  return (
    <g>
      {v.far ? <Part d={v.far} c={PUFF} g={false} shade={v.shade} /> : null}
      <Part d={v.near} c={PUFF} g={false} shade={v.far ? undefined : v.shade} />
      <Fold d={v.puffs} c={V.body.line} w={3.4} />
      <Clip d={all}>
        <g fill="none">
          <path d={v.band} stroke={V.body.line} strokeWidth={29} />
          <path d={v.band} stroke={V.band} strokeWidth={23} />
        </g>
        {v.belts.map((d) => (
          <g key={d} fill="none">
            <path d={d} stroke={V.body.line} strokeWidth={35} />
            <path d={d} stroke={STRAP.base} strokeWidth={29} />
          </g>
        ))}
      </Clip>
      <Ink d={all} c={V.body.line} />
      {v.buckles.map((b) => <Buckle key={b[1]} at={b} />)}
    </g>
  );
};

const mirror = (d: string): string => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${-Number(x)} ${y}`);
const HALF = 'M -62 -872 C -92 -868 -112 -860 -122 -846 C -126 -806 -148 -776 -184 -756 C -218 -720 -232 -590 -210 -474 C -140 -450 -50 -448 0 -452 L 0 -768 C -26 -800 -46 -834 -62 -872 Z';

const DATA: Record<View, VestData> = {
  front: {
    near: HALF, far: mirror(HALF),
    shade: 'M 250 -780 L 192 -760 C 206 -680 202 -560 174 -440 L 250 -440 Z',
    belts: ['M -250 -664 Q 0 -632 250 -664', 'M -250 -524 Q 0 -488 250 -524'],
    buckles: [[0, -648, 0, 1], [0, -506, 0, 1]],
    band: 'M -250 -738 Q 0 -716 250 -738',
    puffs: 'M -216 -592 C -192 -582 -170 -580 -148 -581 M 216 -592 C 192 -582 170 -580 148 -581',
  },
  three_quarter: {
    near: 'M -46 -872 C -72 -868 -92 -858 -100 -844 C -106 -806 -126 -778 -162 -758 C -192 -738 -214 -580 -190 -474 C -130 -450 0 -446 74 -452 C 80 -560 80 -680 72 -770 C 26 -800 -20 -834 -46 -872 Z',
    far: 'M 76 -872 C 98 -870 114 -862 122 -848 C 130 -820 150 -790 186 -772 C 220 -700 238 -600 212 -474 C 170 -456 120 -450 72 -452 C 80 -560 80 -680 72 -770 C 82 -800 82 -834 76 -872 Z',
    shade: 'M 250 -800 L 184 -770 C 208 -680 208 -560 180 -440 L 250 -440 Z',
    belts: ['M -230 -674 Q 60 -628 250 -664', 'M -230 -530 Q 60 -484 250 -524'],
    buckles: [[78, -648, 0, 0.88], [77, -505, 0, 0.88]],
    band: 'M -230 -748 Q 60 -712 250 -738',
    puffs: 'M -198 -594 C -170 -586 -146 -583 -126 -584',
  },
  side: {
    near: 'M -44 -868 C -80 -860 -106 -834 -124 -792 C -152 -720 -166 -620 -146 -474 C -90 -450 90 -448 172 -478 C 200 -540 206 -620 182 -690 C 152 -748 126 -796 96 -830 C 82 -846 66 -860 44 -868 Z',
    shade: 'M 220 -760 L 140 -770 C 168 -680 170 -560 142 -440 L 220 -440 Z',
    belts: ['M -190 -670 Q 20 -626 220 -668', 'M -190 -526 Q 20 -482 220 -526'],
    buckles: [[172, -655, -10, 0.66], [172, -513, -10, 0.66]],
    band: 'M -190 -742 Q 20 -712 220 -740',
    puffs: 'M -156 -590 C -134 -582 -114 -580 -96 -581',
  },
};

export const Vest: FC<{view: View}> = ({view}) => <VestArt v={DATA[view]} />;
