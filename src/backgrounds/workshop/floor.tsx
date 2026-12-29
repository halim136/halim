/** أرض خشبية هادئة: الترجمة تقع فوقها. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {BOX} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {workshopColors} from './colors';
import {BENCH, TABLE, WALL_BASE} from './geom';

const ROWS = [WALL_BASE, 1364, 1406, 1458, 1522, 1600, 1694, 1900];
const VX = 1440;

export const FloorLayer: FC<LayerProps> = ({time}) => {
  const W = workshopColors(time);
  return (
    <g>
      <rect x={BOX.x} y={WALL_BASE} width={BOX.w} height={620} fill={W.floor.base} />
      {ROWS.slice(0, -1).map((y0, r) => (
        <g key={y0}>
          <rect x={BOX.x} y={y0} width={BOX.w} height={ROWS[r + 1] - y0} fill={r % 2 ? W.floor.light : W.floor.base} opacity={0.6} />
          <path d={`M ${BOX.x} ${y0} H ${BOX.x + BOX.w}`} stroke={W.floor.shade} strokeWidth={3 + r * 0.4} />
          {Array.from({length: 6}, (_, i) => {
            const x = BOX.x + (i + random(`wf${r}-${i}`)) * 580;
            const k = (x - VX) * 0.0008;
            const h = ROWS[r + 1] - y0;
            return <path key={i} d={`M ${x} ${y0} l ${k * h} ${h}`} stroke={W.floor.shade} strokeWidth={3 + r * 0.4} />;
          })}
        </g>
      ))}
      <rect x={BOX.x} y={WALL_BASE} width={BOX.w} height={20} fill={W.floor.line} opacity={0.22} />
      <Part d={`M ${BOX.x} ${WALL_BASE - 34} H 2562 V ${WALL_BASE + 4} H ${BOX.x} Z`} c={W.frame} w={4} />
      <ellipse cx={(TABLE.x0 + TABLE.x1) / 2} cy={1470} rx={640} ry={40} fill={W.floor.line} opacity={0.2} />
      <ellipse cx={(BENCH.x0 + BENCH.x1) / 2} cy={1432} rx={400} ry={26} fill={W.floor.line} opacity={0.2} />
    </g>
  );
};
