/** الجورب الثاني كعلم على عصا. الأصل عند مقبض العصا في اليد، والعلم يرفرف يميناً. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {propColors as P} from '../colors';
import type {PropDef} from '../types';

export const SockFlag: FC<{frame: number; secondary?: number}> = ({frame, secondary = 0}) => {
  const t = (frame / 24) * Math.PI * 2;
  const a = Math.sin(t / 0.9) * 4;
  const b = Math.sin(t / 0.9 - 1) * 6;
  const c = Math.sin(t / 0.9 - 2) * 8;
  const body = `M 2 -92 C 20 ${-94 + a} 34 ${-90 + a} 52 ${-92 + b} C 66 ${-94 + b} 76 ${-88 + b} 78 ${-74 + c} C 80 ${-60 + c} 82 ${-50 + c} 84 ${-38 + c} C 86 ${-22 + c} 64 ${-16 + c} 56 ${-30 + c} C 50 ${-42 + c} 50 ${-50 + b} 42 ${-54 + b} C 30 ${-58 + a} 18 ${-56 + a} 2 -58 Z`;
  return (
    <g transform={`rotate(${secondary})`}>
      <Fold d="M 0 8 L 0 -98" c={P.pole.line} w={8} />
      <Fold d="M 0 8 L 0 -98" c={P.pole.base} w={4} />
      <Part d={body} c={P.sock} w={4}>
        <g transform={`translate(0 ${a})`}>
          <circle cx={25} cy={-80} r={5} fill={P.dot} />
          <circle cx={38} cy={-66} r={5} fill={P.dot} />
          <circle cx={22} cy={-64} r={3} fill={P.dot} />
        </g>
        <circle cx={62} cy={-56 + c} r={5} fill={P.dot} />
        <circle cx={72} cy={-44 + c} r={3.4} fill={P.dot} />
        <path d={`M 54 ${-100 + b} C 54 ${-84 + b} 64 ${-74 + b} 84 ${-72 + c} L 92 ${-100 + b} Z`} fill={P.heel.base} />
        <Fold d={`M 54 ${-96 + b} C 54 ${-82 + b} 64 ${-73 + b} 82 ${-71 + c}`} c={P.heel.line} w={2.4} />
        <path d={`M 48 ${-38 + c} C 60 ${-40 + c} 76 ${-42 + c} 92 ${-46 + c} L 92 ${-10 + c} L 48 ${-10 + c} Z`} fill={P.heel.base} />
        <Fold d={`M 50 ${-37 + c} C 62 ${-40 + c} 74 ${-42 + c} 88 ${-45 + c}`} c={P.heel.line} w={2.4} />
      </Part>
      <Part d={`M -4 -96 C 2 -95 8 -95 14 ${-94 + a * 0.4} L 14 ${-56 + a * 0.4} C 8 -55 2 -55 -4 -54 Z`} c={P.heel} w={3.6}>
        <Fold d="M -4 -86 H 14 M -4 -76 H 14 M -4 -66 H 14" c={P.heel.line} w={1.8} o={0.5} />
      </Part>
    </g>
  );
};

export const sockFlag: PropDef = {id: 'sock_flag', Component: SockFlag};
