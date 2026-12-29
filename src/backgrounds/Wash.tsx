/** بقع ألوان مائية هادئة فوق طبقات الخلفية. ثابتة في إحداثيات العالم فلا ترتجف، وبتدرجات لا فلاتر فلا تبطئ التصدير. */
import type {FC} from 'react';
import {random} from 'remotion';
import type {LayerProps} from './types';
import {WORLD} from './types';

const N = 22;
const r = (k: string): number => random(`wash/${k}`);
const BLOTS = Array.from({length: N}, (_, i) => ({
  x: r(`x${i}`) * WORLD.width, y: r(`y${i}`) * WORLD.height, rx: 260 + r(`w${i}`) * 420, ry: 150 + r(`h${i}`) * 260,
  a: r(`a${i}`) * 60 - 30, o: 0.35 + r(`o${i}`) * 0.65, dark: i % 3 === 2,
}));

export const Wash: FC<{time: LayerProps['time']}> = ({time}) => (
  <g>
    {(['light', 'dark'] as const).map((k) => (
      <radialGradient key={k} id={`wash-${k}`}>
        <stop offset="0" stopColor={k === 'light' ? '#FFFBEF' : '#6E6470'} stopOpacity={k === 'light' ? (time === 'day' ? 0.26 : 0.1) : 0.09} />
        <stop offset="0.62" stopColor={k === 'light' ? '#FFFBEF' : '#6E6470'} stopOpacity={k === 'light' ? (time === 'day' ? 0.17 : 0.06) : 0.07} />
        <stop offset="1" stopColor={k === 'light' ? '#FFFBEF' : '#6E6470'} stopOpacity={0} />
      </radialGradient>
    ))}
    {BLOTS.map((b, i) => (
      <ellipse key={i} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} opacity={b.o} fill={`url(#wash-${b.dark ? 'dark' : 'light'})`} transform={`rotate(${b.a} ${b.x} ${b.y})`} />
    ))}
  </g>
);
