/** رفوف العلب تحت الدرج، وخزانة الأدوات الحادة المقفلة عالياً، ولوح الطباشير الفارغ، وصندوق الأوراق، والمقعد. */
import type {FC} from 'react';
import {Clip} from '../../characters/_rig/core';
import {Fold, Ink, Part, Ribbon} from '../../characters/_rig/paint';
import {LIGHT} from '../colors';
import {el, Glow, rr} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {BoardDrawing} from './board-drawing';
import {workshopColors} from './colors';
import type {WorkshopColors} from './colors';
import {BENCH, BOARD, CABINET} from './geom';

type W = {W: WorkshopColors};
/** مرطبان بلاستيكي بغطاء: kind يحدد ما فيه. */
const Jar: FC<W & {x: number; y: number; w: number; h: number; k: number; kind: 'screws' | 'nuts' | 'tin'}> = ({W, x, y, w, h, k, kind}) => {
  const fill = W.jars[k % W.jars.length];
  const body = rr(x, y - h, w, h, 10);
  const lid = {...W.S.brass, base: k % 2 ? W.S.brass.base : W.S.metal.base, light: W.S.metal.light};
  return (
    <g>
      <Part d={body} c={kind === 'tin' ? {...W.jarGlass, light: fill, base: fill, shade: fill, line: W.stair.line} : W.jarGlass} w={3.8}>
        {kind === 'tin' ? <rect x={x} y={y - h * 0.62} width={w} height={h * 0.32} fill={W.S.cream.base} /> : null}
        {kind !== 'tin' ? <rect x={x} y={y - h * 0.6} width={w} height={h * 0.6} fill={fill} opacity={0.55} /> : null}
        {kind === 'screws' ? [0.18, 0.4, 0.62, 0.8].map((f, i) => <path key={f} d={`M ${x + w * f} ${y - 8} l ${i % 2 ? 8 : -6} ${-h * 0.42} m -7 0 h 14`} stroke={W.S.metal.line} strokeWidth={3.4} fill="none" />) : null}
        {kind === 'nuts' ? [[0.25, 14], [0.6, 16], [0.42, 38], [0.78, 40]].map(([f, d]) => <circle key={f} cx={x + w * f} cy={y - d} r={9} fill="none" stroke={W.S.metal.line} strokeWidth={4} />) : null}
      </Part>
      <Part d={rr(x + 3, y - h - 14, w - 6, 18, 5)} c={lid} w={3.6} />
    </g>
  );
};
const Plank: FC<W & {x0: number; x1: number; y: number}> = ({W, x0, x1, y}) => (
  <g>
    {[x0 + 50, x1 - 64].map((x) => <Part key={x} d={`M ${x} ${y + 14} h 14 v 46 q -2 8 -14 0 Z`} c={W.stairDark} w={3.6} />)}
    <rect x={x0} y={y + 20} width={x1 - x0} height={16} fill={W.plaster.line} opacity={0.16} />
    <Part d={rr(x0, y, x1 - x0, 22, 6)} c={W.frame} w={4.4} />
  </g>
);

const Cabinet: FC<W> = ({W}) => {
  const {x, y, w, h} = CABINET;
  const inner = rr(x + 26, y + 26, w - 52, h - 52, 6);
  return (
    <g>
      <rect x={x + 8} y={y + h - 4} width={w - 10} height={20} rx={8} fill={W.plaster.line} opacity={0.18} />
      <Part d={rr(x, y, w, h, 12)} c={W.frame} w={5} />
      <Part d={inner} c={W.inside} g={false} w={4}>
        {/* منشار ومطرقة وإزميل ومفك: معلّقة خلف الشبك */}
        <Part d={`M ${x + 62} ${y + 88} L ${x + 226} ${y + 120} V ${y + 146} L ${x + 62} ${y + 160} Z`} c={W.blade} w={3.4} />
        <Part d={rr(x + 44, y + 78, 40, 92, 14)} c={W.stair} w={3.6} />
        <Part d={rr(x + 326, y + 96, 14, 150, 5)} c={W.stair} w={3.4} />
        <Part d={rr(x + 297, y + 78, 72, 34, 7)} c={W.blade} w={3.6} />
        {[402, 452, 502].map((dx, i) => (
          <g key={dx}>
            <Part d={rr(x + dx - 11, y + 72, 22, 74, 9)} c={i === 1 ? W.S.sign : W.stair} w={3.4} />
            <Part d={i === 0 ? `M ${x + dx - 9} ${y + 146} h 18 v 74 l -18 14 Z` : `M ${x + dx - 4} ${y + 146} h 8 v ${i === 1 ? 88 : 66} h -8 Z`} c={W.blade} w={3} />
          </g>
        ))}
        <Clip d={inner}>
          {Array.from({length: 32}, (_, i) => {
            const a = x - 260 + i * 27;
            return <path key={i} d={`M ${a} ${y} l ${h} ${h} M ${a + h} ${y} l ${-h} ${h}`} stroke={W.mesh.light} strokeWidth={2.6} opacity={0.75} />;
          })}
        </Clip>
      </Part>
      <Part d={rr(x + w / 2 - 9, y + 22, 18, h - 44, 4)} c={W.frame} w={3.8} />
      {/* قفل مغلق */}
      <Ribbon d={`M ${x + w / 2 - 15} ${y + 196} v -16 a 15 17 0 0 1 30 0 v 16`} c={W.S.metal} w={8} />
      <Part d={rr(x + w / 2 - 27, y + 192, 54, 46, 9)} c={W.S.brass} w={4.2} />
      <path d={`M ${x + w / 2} ${y + 210} v 12`} stroke={W.S.brass.line} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

export const FurnitureLayer: FC<LayerProps> = ({time}) => {
  const C = workshopColors(time);
  const lit = time === 'evening';
  return (
    <g>
      <Plank W={C} x0={300} x1={690} y={560} />
      <Jar W={C} x={350} y={560} w={76} h={96} k={0} kind="tin" />
      <Jar W={C} x={446} y={560} w={84} h={120} k={2} kind="screws" />
      <Jar W={C} x={552} y={560} w={90} h={84} k={3} kind="nuts" />
      <Plank W={C} x0={-60} x1={690} y={760} />
      <Jar W={C} x={-10} y={760} w={88} h={92} k={4} kind="tin" />
      <Jar W={C} x={98} y={760} w={80} h={104} k={1} kind="nuts" />
      <Jar W={C} x={202} y={760} w={96} h={84} k={5} kind="tin" />
      <Jar W={C} x={330} y={760} w={82} h={110} k={3} kind="screws" />
      <Jar W={C} x={436} y={760} w={92} h={92} k={2} kind="tin" />
      {/* شريط قياس */}
      <Part d={el(602, 721, 38)} c={C.S.brass} w={4}><path d={el(602, 721, 17)} fill={C.S.cream.base} /></Part>
      <Part d={rr(634, 742, 44, 14, 3)} c={C.S.cream} w={3} />
      {/* مسطرة وزاوية قائمة */}
      <Part d={rr(1132, 420, 34, 300, 5)} c={C.S.brass} w={3.8}>
        {Array.from({length: 13}, (_, i) => <path key={i} d={`M 1132 ${440 + i * 21} h ${i % 2 ? 9 : 16}`} stroke={C.S.brass.line} strokeWidth={3} />)}
      </Part>
      <Cabinet W={C} />
      {/* مصباح معلّق */}
      <path d="M 1862 -260 V 96" stroke={C.stair.line} strokeWidth={6} />
      {lit ? <Glow id="ws-lamp" x={1862} y={210} r={640} ry={560} c={LIGHT.warm} o={0.5} /> : null}
      <path d={el(1862, 184, 25, 21)} fill={lit ? LIGHT.core : C.S.cream.base} stroke={C.S.brass.line} strokeWidth={3} />
      <Part d="M 1796 178 C 1800 128 1832 98 1862 94 C 1892 98 1924 128 1928 178 C 1890 188 1834 188 1796 178 Z" c={C.S.leafGlass} w={4.6} />
      {/* صندوق الأوراق الملفوفة */}
      {[[2150, -7], [2204, 3], [2262, 9]].map(([x, a]) => (
        <g key={x} transform={`rotate(${a} ${x} 1180)`}><Part d={rr(x - 21, 985, 42, 220, 8)} c={C.S.cream} w={3.8} /><Ink d={el(x, 992, 20, 8)} c={C.S.cream.line} w={3.6} /></g>
      ))}
      <Part d={rr(2092, 1130, 236, 226, 10)} c={C.frame} w={4.8}>
        <Fold d="M 2092 1204 H 2328 M 2092 1280 H 2328" c={C.frame.line} w={3.6} />
      </Part>
    </g>
  );
};

/** اللوح على عمق 1 كي تنطبق عليه رسوم الشرح التي تُضاف فوقه. */
export const BoardLayer: FC<LayerProps> = ({time, values = {}}) => {
  const C = workshopColors(time);
  const {x, y, w, h} = BOARD;
  return (
    <g>
      <rect x={x - 20} y={y + h + 20} width={w + 48} height={24} rx={8} fill={C.plaster.line} opacity={0.18} />
      <Part d={rr(x - 26, y - 26, w + 52, h + 52, 10)} c={C.boardFrame} w={5} />
      <Part d={rr(x, y, w, h, 5)} c={C.board} w={4}>
        <path d={`M ${x + 60} ${y + h - 70} C ${x + 200} ${y + h - 110} ${x + 330} ${y + h - 30} ${x + 500} ${y + h - 80}`} stroke={C.board.light} strokeWidth={34} strokeLinecap="round" fill="none" opacity={0.25} />
      </Part>
      <BoardDrawing state={values.board ?? 0} chalk={C.chalk} />
      <Part d={rr(x + 40, y + h + 14, w - 80, 24, 6)} c={C.boardFrame} w={4.4} />
      <Part d={rr(x + 80, y + h + 3, 44, 12, 5)} c={{...C.S.cream, base: C.chalk, light: C.chalk}} w={3} />
      <Part d={rr(x + 134, y + h + 3, 30, 12, 5)} c={C.S.stoneRose} w={3} />
      <Part d={rr(x + w - 160, y + h - 12, 84, 27, 6)} c={C.S.felt} w={3.6} />
    </g>
  );
};

export const BenchLayer: FC<LayerProps> = ({time}) => {
  const C = workshopColors(time);
  const {x0, x1, back, front} = BENCH;
  return (
    <g>
      {[x0 + 56, x1 - 100].map((x) => <Part key={x} d={`M ${x} ${front} h 44 l 8 176 h -60 Z`} c={C.bench} w={4.6} />)}
      <Part d={rr(x0 + 80, 1338, x1 - x0 - 160, 26, 6)} c={C.bench} w={4.2} />
      <Part d={`M ${x0 + 24} ${back} H ${x1 - 24} L ${x1} ${front} H ${x0} Z`} c={C.tableTop} w={4.8} />
      <Part d={rr(x0 - 3, front, x1 - x0 + 6, 30, 7)} c={C.bench} w={4.8} />
    </g>
  );
};
