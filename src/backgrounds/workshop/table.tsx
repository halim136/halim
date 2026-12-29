/** طاولة العمل: سطح واسع خالٍ، وأرجل مفتوحة تظهر خلفها سيقان الشخصيات. */
import type {FC} from 'react';
import {Fold, Part, Ribbon} from '../../characters/_rig/paint';
import {el, rr} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {workshopColors} from './colors';
import {TABLE} from './geom';

const {x0, x1, back, front} = TABLE;

export const TableLayer: FC<LayerProps> = ({time}) => {
  const C = workshopColors(time);
  return (
    <g>
      {[x0 + 62, x1 - 122].map((x) => <Part key={x} d={`M ${x} ${front + 30} h 60 l -5 334 h -50 Z`} c={C.table} g="right" w={5} />)}
      <Part d={rr(x0 + 110, 1384, x1 - x0 - 220, 32, 6)} c={C.table} w={4.6} />
      <Part d={rr(x0 + 40, front + 24, x1 - x0 - 80, 92, 6)} c={C.table} w={4.8} />
      {/* درج صغير */}
      <Part d={rr(1360, front + 46, 220, 56, 6)} c={{...C.table, base: C.table.light}} w={3.8} />
      <Part d={el(1470, front + 74, 11)} c={C.S.brass} w={3.4} />
      <Part d={`M ${x0 + 50} ${back} H ${x1 - 50} L ${x1} ${front} H ${x0} Z`} c={C.tableTop} g={false} w={5}>
        <Fold d={`M ${x0 + 70} 1026 H 1240 M 1360 1026 H ${x1 - 40} M ${x0 + 30} 1064 H 1700`} c={C.tableTop.shade} w={3} />
      </Part>
      <Part d={rr(x0 - 4, front, x1 - x0 + 8, 34, 8)} c={C.table} w={5} />
    </g>
  );
};

/** لفة حبل وملقط في الزاوية العليا اليمنى. لا تمس الوجوه ولا الترجمة. */
export const FrontLayer: FC<LayerProps> = ({time}) => {
  const C = workshopColors(time);
  return (
    <g transform="translate(2790 0)">
      <Part d={rr(-150, -280, 520, 320, 8)} c={C.stair} w={5} />
      <Fold d="M -150 -14 H 370" c={C.stair.line} w={3.6} />
      <Part d={rr(-46, 24, 20, 44, 6)} c={C.S.metal} w={4} />
      {[0, 14, 28].map((d) => <Ribbon key={d} d={`M -36 ${60} C ${-104 + d} ${100 + d} ${-96 + d} ${238 - d} -36 ${244 - d} C ${24 - d} ${238 - d} ${32 - d} ${100 + d} -36 60`} c={C.S.cloth} w={11} />)}
    </g>
  );
};
