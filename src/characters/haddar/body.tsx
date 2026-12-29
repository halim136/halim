/** جذع هدّار: برميل عريض الصدر في معطف بحري أخضر بأزرار خشب، وكنزة كريمية بياقة ملفوفة. بإحداثيات الشخصية. */
import type {FC} from 'react';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import {flatten} from '../salwan/geom';
import type {View} from '../types';
import type {P2} from './limb';

const P = palette.haddar;

const COAT: Record<View, string> = {
  front: 'M -58 -860 C -104 -854 -148 -842 -170 -804 C -204 -744 -222 -650 -216 -556 C -210 -460 -176 -390 -148 -318 C -96 -302 96 -302 148 -318 C 176 -390 210 -460 216 -556 C 222 -650 204 -744 170 -804 C 148 -842 104 -854 58 -860 Z',
  three_quarter: 'M -46 -860 C -92 -852 -132 -838 -150 -800 C -184 -740 -200 -650 -194 -556 C -188 -460 -162 -390 -138 -318 C -88 -302 96 -302 144 -320 C 172 -392 214 -470 220 -570 C 224 -660 200 -754 166 -806 C 146 -838 110 -854 72 -860 Z',
  side: 'M -44 -858 C -88 -848 -116 -810 -134 -750 C -152 -670 -152 -560 -140 -470 C -132 -410 -122 -370 -112 -320 C -60 -302 76 -302 124 -322 C 152 -396 192 -480 192 -576 C 190 -674 148 -762 108 -812 C 90 -840 70 -854 44 -858 Z',
};
export const BODY: Record<View, P2[]> = {
  front: flatten(COAT.front, 14), three_quarter: flatten(COAT.three_quarter, 14), side: flatten(COAT.side, 14),
};

type Art = {
  shade: string; knit: string; ribs: string; lapels: string[]; seam: string; buttons: P2[]; pockets: string[]; roll: string; rollRibs: string;
};
const ART: Record<View, Art> = {
  front: {
    shade: 'M 230 -860 L 172 -800 C 176 -640 168 -460 146 -300 L 230 -300 Z',
    knit: 'M -60 -870 L 60 -870 L 6 -676 L -6 -676 Z',
    ribs: 'M -26 -812 L -14 -742 M 0 -808 L 0 -706 M 26 -812 L 14 -742',
    lapels: [
      'M 56 -868 C 92 -846 104 -820 98 -790 L 74 -780 L 88 -758 C 68 -716 38 -690 4 -668 C 20 -730 44 -790 40 -850 Z',
      'M -56 -868 C -92 -846 -104 -820 -98 -790 L -74 -780 L -88 -758 C -68 -716 -38 -690 -4 -668 C -20 -730 -44 -790 -40 -850 Z',
    ],
    seam: 'M 2 -670 C 4 -560 4 -440 2 -314',
    buttons: [[-26, -628], [-27, -540], [-26, -452]],
    pockets: ['M -150 -446 L -80 -432 L -82 -404 L -146 -418 Z', 'M 150 -446 L 80 -432 L 82 -404 L 146 -418 Z'],
    roll: 'M -66 -894 C -78 -870 -78 -846 -68 -826 C -34 -806 34 -806 68 -826 C 78 -846 78 -870 66 -894 Z',
    rollRibs: 'M -44 -850 L -40 -822 M -15 -844 L -14 -816 M 15 -844 L 14 -816 M 44 -850 L 40 -822',
  },
  three_quarter: {
    shade: 'M 230 -860 L 172 -800 C 188 -640 180 -460 150 -300 L 230 -300 Z',
    knit: 'M -20 -870 L 90 -870 L 88 -676 L 76 -676 Z',
    ribs: 'M 34 -812 L 58 -742 M 60 -808 L 74 -716',
    lapels: [
      'M 78 -868 C 116 -850 132 -826 130 -796 L 112 -784 L 126 -762 C 116 -720 102 -690 82 -668 C 88 -730 92 -790 78 -850 Z',
      'M -30 -868 C -50 -846 -48 -820 -38 -796 L -14 -786 L -22 -762 C 6 -718 40 -690 78 -668 C 52 -730 20 -790 -2 -850 Z',
    ],
    seam: 'M 80 -670 C 90 -560 86 -440 70 -314',
    buttons: [[54, -628], [59, -540], [54, -452]],
    pockets: ['M -136 -448 L -46 -432 L -48 -404 L -134 -420 Z', 'M 176 -446 L 126 -430 L 126 -404 L 168 -418 Z'],
    roll: 'M -48 -894 C -62 -870 -62 -846 -52 -828 C -16 -804 52 -804 82 -826 C 92 -846 90 -870 78 -894 Z',
    rollRibs: 'M -28 -848 L -24 -820 M 4 -842 L 8 -814 M 36 -842 L 36 -814 M 62 -848 L 60 -820',
  },
  side: {
    shade: 'M 210 -860 L 126 -800 C 160 -640 156 -460 124 -300 L 210 -300 Z',
    knit: 'M 30 -870 L 90 -870 L 150 -740 L 120 -740 Z',
    ribs: '',
    lapels: ['M 24 -868 C 14 -846 20 -816 34 -790 L 58 -786 L 56 -762 C 84 -724 116 -702 160 -692 C 136 -750 98 -800 60 -850 Z'],
    seam: 'M 160 -692 C 182 -600 170 -460 114 -308',
    buttons: [[150, -640], [153, -550], [138, -462]],
    pockets: ['M 10 -442 L 98 -432 L 96 -404 L 10 -414 Z'],
    roll: 'M -48 -892 C -62 -868 -62 -844 -52 -828 C -18 -806 40 -806 68 -828 C 78 -846 74 -870 60 -892 Z',
    rollRibs: 'M -28 -848 L -24 -820 M 4 -842 L 6 -814 M 36 -844 L 36 -816',
  },
};

const Button: FC<{at: P2}> = ({at: [x, y]}) => (
  <g>
    <ellipse cx={x} cy={y} rx={12} ry={12.5} fill={P.wood.base} stroke={P.wood.line} strokeWidth={3} />
    <circle cx={x - 3.4} cy={y} r={1.9} fill={P.wood.line} />
    <circle cx={x + 3.4} cy={y} r={1.9} fill={P.wood.line} />
  </g>
);

/** أزرار المعطف تختفي تحت السترة. */
export const Torso: FC<{view: View; vest: boolean}> = ({view, vest}) => {
  const a = ART[view];
  return (
    <Part d={COAT[view]} c={P.coat} g={false} shade={a.shade}>
      <Part d={a.knit} c={P.cream} g={false} />
      <Fold d={a.ribs} c={P.cream.shade} w={4} />
      <Fold d={a.seam} c={P.coat.line} w={4} />
      {a.lapels.map((d) => <Part key={d} d={d} c={P.coatDark} g={false} />)}
      {a.pockets.map((d) => <Part key={d} d={d} c={P.coatDark} g={false} />)}
      {vest ? null : a.buttons.map((b) => <Button key={b[1]} at={b} />)}
    </Part>
  );
};

/** الياقة الملفوفة فوق السترة وتحت الذقن، فلا يظهر حد الرقبة عند دوران الرأس. */
export const Roll: FC<{view: View}> = ({view}) => (
  <Part d={ART[view].roll} c={P.cream} g={false}>
    <Fold d={ART[view].rollRibs} c={P.cream.line} w={3} />
  </Part>
);
