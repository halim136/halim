/** رغيف سلوان وعليه بصمات أصابع ملونة. الأصل منتصف القاعدة، 190×64، بحجم `bread` نفسه. */
import type {FC} from 'react';
import type {PropDef} from '../types';
import {Bread} from './bread';
import {FingerPrint} from './hand_prints';

export const BreadPrints: FC<{frame: number; secondary?: number}> = ({frame}) => (
  <g>
    <Bread frame={frame} />
    {/* أربع أصابع وإبهام بلون، ثم ثلاث بلون آخر */}
    <FingerPrint x={-66} y={-36} a={-34} k={1.12} c="pink" />
    <FingerPrint x={-41} y={-46} a={-14} k={1.2} c="pink" />
    <FingerPrint x={-14} y={-47} a={4} k={1.2} c="pink" />
    <FingerPrint x={11} y={-39} a={22} k={1.1} c="pink" />
    <FingerPrint x={-32} y={-15} a={62} k={1.2} c="pink" />
    <FingerPrint x={38} y={-22} a={-16} k={1.15} c="teal" />
    <FingerPrint x={59} y={-36} a={6} k={1.15} c="teal" />
    <FingerPrint x={78} y={-22} a={24} k={1.05} c="teal" />
  </g>
);
export const breadPrints: PropDef = {id: 'bread_prints', Component: BreadPrints};
