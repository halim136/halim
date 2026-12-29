/** طاولة التجارب القابلة للطي. الأصل منتصف الأرض بين الأرجل. السطح عند y = -400، وعرضه 900. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {el, rr} from '../radio-studio/kit';
import type {PropDef} from '../types';

export const TABLE_TOP = 400;
const Leg: FC<{x0: number; x1: number}> = ({x0, x1}) => (
  <Part d={`M ${x0 - 13} -372 L ${x0 + 13} -372 L ${x1 + 13} -4 Q ${x1} 6 ${x1 - 13} -4 Z`} c={P.leg} w={4.4} g="right" />
);
export const TestTable: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <ellipse cx={0} cy={0} rx={440} ry={26} fill="#3A2230" opacity={0.14} />
    {[-1, 1].map((s) => (
      <g key={s}>
        <Leg x0={s * 210} x1={s * 400} />
        <Leg x0={s * 400} x1={s * 210} />
        <Part d={el(s * 305, -190, 12)} c={P.brass} w={3.6} />
      </g>
    ))}
    <Part d={rr(-450, -400, 900, 40, 12)} c={P.table} w={5}>
      <Fold d="M 0 -400 V -360" c={P.table.line} w={3.4} />
    </Part>
    {[-34, 34].map((x) => <circle key={x} cx={x} cy={-380} r={4.4} fill={P.table.line} />)}
  </g>
);
export const testTable: PropDef = {id: 'test_table', Component: TestTable};
