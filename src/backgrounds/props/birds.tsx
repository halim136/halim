/** خمسة عصافير تطل من فوهة بوق مفتوحة إلى اليسار. الأصل مركز الفوهة. n من 0 إلى 5، والكسر يُطلّ العصفور التالي تدريجياً. */
import type {FC} from 'react';
import {mix, rich} from '../../characters/colors/tone';
import {Part} from '../../characters/_rig/paint';
import {el, wave} from '../radio-studio/kit';
import {squareProps as P} from '../town-square/colors';

const Bird: FC<{c: string; frame: number; i: number}> = ({c, frame, i}) => {
  const tone = rich(c, mix(c, '#33252B', 0.4), '', mix(c, '#FFFFFF', 0.4));
  const blink = (frame + i * 31) % 90 < 4;
  return (
    <g transform={`rotate(${wave(frame, 3.4, i * 0.23) * 7})`}>
      <Part d="M 34 34 C 4 42 -28 30 -32 2 C -36 -28 -12 -40 6 -38 C 32 -36 44 -8 44 20 Z" c={tone} w={4}>
        <path d="M -40 8 C -20 -6 4 6 10 44 H -40 Z" fill={P.birdBelly} />
      </Part>
      <path d="M 4 -38 C 0 -50 6 -54 12 -56 M 10 -38 C 12 -48 18 -50 24 -50" stroke={tone.line} strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <path d="M -31 -10 L -54 -1 L -31 7 Z" fill={P.beak} stroke={tone.line} strokeWidth={2.8} strokeLinejoin="round" />
      {blink ? <path d="M -20 -12 q 7 6 14 0" stroke={tone.line} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : <g><circle cx={-13} cy={-13} r={6.4} fill={tone.line} /><circle cx={-15} cy={-15.5} r={2.2} fill="#FFFFFF" /></g>}
    </g>
  );
};

/** ترتيب الظهور: من الوسط إلى الطرفين. */
const SLOTS: [number, number][] = [[-0.3, 0.02], [0.05, -0.36], [0.1, 0.4], [-0.02, -0.72], [0.02, 0.74]];
export const Birds: FC<{id: string; n: number; frame: number; rx: number; ry: number; tilt?: number; s?: number}> = ({id, n, frame, rx, ry, tilt = 0, s = 1}) => {
  const count = Math.max(0, Math.min(5, n));
  if (count <= 0) return null;
  return (
    <g transform={`rotate(${tilt})`}>
      <clipPath id={id}><path d={el(0, 0, rx, ry)} /><path d={`M 0 ${-ry * 1.4} H -400 V ${ry * 1.4} H 0 Z`} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {SLOTS.slice(0, Math.ceil(count)).map(([x, y], i) => {
          const k = Math.min(1, count - i);
          const e = k * k * (3 - 2 * k);
          return <g key={i} transform={`translate(${x * rx - 16 * s + (1 - e) * (rx + 70 * s)} ${y * ry}) rotate(${-tilt}) scale(${s})`}><Bird c={P.birds[i]} frame={frame} i={i} /></g>;
        })}
      </g>
    </g>
  );
};
