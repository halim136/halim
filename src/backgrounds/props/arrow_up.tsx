/**
 * سهم دفع الماء إلى أعلى. الأصل رأس السهم، فضعه عند أسفل القارب. الجسم تحته: 130×210.
 * values.show من 0 إلى 1: يصعد السهم من أسفل ويظهر (الافتراضي 1).
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {rich} from '../../characters/colors/tone';
import {clamp01} from '../lake-dock/math';
import {wave} from '../radio-studio/kit';
import type {PropDef} from '../types';

const GOLD = rich('#FFC93C', '#E09A1E', '#33252B', '#FFE595');
const D = 'M 0 4 L 62 78 Q 66 88 54 88 H 27 V 198 Q 27 208 17 208 H -17 Q -27 208 -27 198 V 88 H -54 Q -66 88 -62 78 Z';

export const ArrowUp: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values}) => {
  const k = clamp01(values?.show ?? 1);
  if (k === 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - k) * 90 + 5 + wave(frame, 1.6) * 5})`}>
      <path d={D} fill="none" stroke="#FFF9EA" strokeWidth={19} strokeLinejoin="round" />
      <Part d={D} c={GOLD} w={7.5} />
    </g>
  );
};
export const arrowUp: PropDef = {id: 'arrow_up', Component: ArrowUp};
