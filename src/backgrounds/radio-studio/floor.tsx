/** الأرض والسجادة. النقش مبتكر: موجات صدى مدرّجة تنطلق من معيّن. تباين منخفض لأن الترجمة فوقها. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {studioColors} from '../colors';
import type {LayerProps} from '../types';
import {BOX, WALL_BASE} from './kit';

const VP = {x: 1580, y: 300};
/** نقطة على الأرض: u أفقي عند y=1620، وy ارتفاع الشاشة. */
const at = (u: number, y: number): [number, number] => [VP.x + ((u - VP.x) * (y - VP.y)) / (1620 - VP.y), y];
const quad = (u0: number, u1: number, y0: number, y1: number): string => {
  const p = [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)];
  return `M ${p.map(([x, y]) => `${x.toFixed(1)} ${y}`).join(' L ')} Z`;
};
const ROWS = [WALL_BASE, 1378, 1438, 1512, 1606, 1722, 1900];

export const FloorLayer: FC<LayerProps> = ({time}) => {
  const C = studioColors(time);
  const R = {u0: 700, u1: 2460, y0: 1376, y1: 1592};
  const mid = (R.y0 + R.y1) / 2 + 6;
  return (
    <g>
      <rect x={BOX.x} y={WALL_BASE} width={BOX.w} height={700} fill={C.floor.shade} />
      {ROWS.slice(0, -1).map((y0, r) =>
        Array.from({length: 24}, (_, i) => {
          const u0 = -1100 + i * 230 + (r % 2) * 115;
          const k = random(`f${r}-${i}`);
          return <path key={`${r}-${i}`} d={quad(u0 + 4, u0 + 226, y0 + 2, ROWS[r + 1] - 2)} fill={k > 0.6 ? C.floor.light : C.floor.base} opacity={k > 0.6 ? 0.55 : 0.6 + k * 0.6} />;
        }),
      )}
      {/* إزار الجدار وظله */}
      <Part d={`M ${BOX.x} ${WALL_BASE - 30} H ${BOX.x + BOX.w} V ${WALL_BASE + 4} H ${BOX.x} Z`} c={C.stoneRose} w={4} />
      <rect x={BOX.x} y={WALL_BASE + 6} width={BOX.w} height={26} fill={C.floor.line} opacity={0.22} />
      {/* السجادة */}
      <path d={quad(R.u0 - 14, R.u1 + 18, R.y0 + 8, R.y1 + 12)} fill={C.floor.line} opacity={0.3} />
      {[0, 1].map((s) =>
        Array.from({length: 15}, (_, i) => {
          const y = R.y0 + 6 + (i / 14) * (R.y1 - R.y0 - 10);
          const [x] = at(s ? R.u1 : R.u0, y);
          return <path key={`${s}${i}`} d={`M ${x} ${y} l ${s ? 26 : -26} 4`} stroke={C.cream.shade} strokeWidth={5} strokeLinecap="round" />;
        }),
      )}
      <Part d={quad(R.u0, R.u1, R.y0, R.y1)} c={C.rug} w={4.4}>
        <path d={quad(R.u0 + 34, R.u1 - 34, R.y0 + 12, R.y1 - 18)} fill="none" stroke={C.rugAlt} strokeWidth={7} opacity={0.75} />
        <path d={quad(R.u0 + 66, R.u1 - 66, R.y0 + 24, R.y1 - 34)} fill={C.rug.shade} opacity={0.6} />
        {Array.from({length: 11}, (_, i) => {
          const u = R.u0 + 150 + i * 146;
          const dia = (k: number, h: number) => {
            const a = at(u - k, mid); const b = at(u, mid - h); const c = at(u + k, mid); const d = at(u, mid + h * 1.15);
            return `M ${a} L ${b} L ${c} L ${d} Z`;
          };
          return (
            <g key={i} opacity={0.6}>
              <path d={dia(64, 62)} fill="none" stroke={C.rugAlt} strokeWidth={6} />
              <path d={dia(42, 40)} fill={i % 2 ? C.rugBlue : C.rug.light} />
              <path d={dia(18, 17)} fill={C.rugAlt} />
            </g>
          );
        })}
      </Part>
      {/* ظل الطاولة */}
      <path d={quad(790, 2380, 1418, 1494)} fill={C.floor.line} opacity={0.24} />
    </g>
  );
};
