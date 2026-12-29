/** كأس شاي على صحن. الأصل منتصف قاعدة الصحن. الارتفاع نحو 80 وحدة والبخار فوقه. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {propColors as P} from '../colors';
import type {PropDef} from '../types';

const GLASS = 'M -24 -78 C -23 -62 -15 -52 -16 -42 C -17 -30 -24 -26 -20 -12 C -10 -8 10 -8 20 -12 C 24 -26 17 -30 16 -42 C 15 -52 23 -62 24 -78 C 10 -73 -10 -73 -24 -78 Z';

export const TeaGlass: FC<{frame: number; secondary?: number}> = ({frame, secondary = 0}) => {
  const steam = (x: number, ph: number) => {
    const k = (frame / 24 / 3 + ph) % 1;
    const s = Math.sin((frame / 24 / 2 + ph) * Math.PI * 2) * 5 + secondary;
    return <Fold key={ph} d={`M ${x} ${-88 - k * 16} q ${-9 + s} -13 0 -24 t 0 -22`} c={P.steam} w={4.4} o={0.65 * Math.sin(k * Math.PI)} />;
  };
  return (
    <g>
      <Part d="M -48 -13 C -44 -3 -24 0 0 0 C 24 0 44 -3 48 -13 C 30 -22 -30 -22 -48 -13 Z" c={P.saucer} w={3.6}>
        <Fold d="M -44 -8 C -30 0 30 0 44 -8" c={P.saucerRim} w={3.4} />
      </Part>
      <Part d={GLASS} c={P.glass} w={3.6}>
        <path d="M -30 -64 C -10 -59 10 -59 30 -64 L 30 -13 C 10 -9 -10 -9 -30 -13 Z" fill={P.tea.base} />
        <path d="M 6 -61 L 30 -64 V -10 H 10 C 16 -28 6 -36 6 -61 Z" fill={P.tea.shade} opacity={0.65} />
        <path d="M -22 -64 C -10 -68 10 -68 22 -64 C 10 -59 -10 -59 -22 -64 Z" fill={P.tea.light} />
        <Fold d="M -15 -60 C -14 -52 -10 -48 -10 -40 M -14 -26 C -16 -22 -16 -20 -15 -18" c={P.glass.light} w={4} o={0.8} />
      </Part>
      {[steam(-7, 0), steam(9, 0.5)]}
    </g>
  );
};

export const teaGlass: PropDef = {id: 'tea_glass', Component: TeaGlass};
