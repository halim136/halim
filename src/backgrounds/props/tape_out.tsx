/** شريط قياس نوير ممدوداً أمام الكف. الأصل القبضة على العلبة، والشريط إلى +x بطول 330. للأعلى استعمل tilt نحو -80 في attachments. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {rich} from '../../characters/colors/tone';
import {el, rr} from '../radio-studio/kit';
import type {PropDef} from '../types';

const TAPE = rich('#FFD75A', '#DBA62A', '#33252B', '#FFEBA6');
const CASE = rich('#D9553A', '#A83A26', '#33252B', '#EE8468');
export const TapeOut: FC<{frame: number; secondary?: number}> = ({secondary = 0}) => (
  <g>
    <g transform={`rotate(${secondary * 0.2} 24 0)`}>
      <Part d="M 24 -10 H 326 V 12 H 24 Z" c={TAPE} w={3.8}>
        <path d={Array.from({length: 19}, (_, i) => `M ${48 + i * 15} -10 v ${i % 4 === 3 ? 14 : 8}`).join(' ')} stroke={TAPE.line} strokeWidth={2.6} />
      </Part>
      <Part d={rr(320, -13, 10, 36, 3)} c={P.leg} w={3.4} />
    </g>
    <Part d={rr(-34, -36, 72, 68, 16)} c={CASE} w={4.4} /><Part d={el(2, -2, 17)} c={P.brass} w={3.4} />
  </g>
);
export const tapeOut: PropDef = {id: 'tape_out', Component: TapeOut};
