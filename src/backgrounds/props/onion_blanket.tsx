/**
 * البصلة نائمة على وسادتها تحت بطانية. الأصل منتصف القاعدة، نحو 230×170.
 * values.cover: 1 مغطاة ولا يظهر إلا طرف نبتتها (الافتراضي)، 0 الطرف مرفوع والبصلة ظاهرة. القيم الوسطى رفع متدرج.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {rich} from '../../characters/colors/tone';
import {clamp01, mixN} from '../lake-dock/math';
import type {PropDef} from '../types';
import {cushion} from './cushion';
import {Onion} from './onion';

const WOOL = rich('#6C9FB5', '#477A92', '#33252B', '#9AC3D3');
const HEM = rich('#F6E9CB', '#D9C59A', '#33252B', '#FFF8E6');
/** 13 نقطة: الطرف الأيسر، القمة، الأيمن، أسفل الأمام، ثم العودة إلى الطرف. */
const ON = [-98, -24, -84, -78, -58, -138, 2, -139, 60, -138, 84, -76, 100, -22, 76, -6, 44, -2, 6, -3, -30, -4, -72, -8, -98, -24];
const OFF = [-26, -146, -20, -166, 4, -160, 28, -143, 64, -126, 86, -74, 100, -22, 86, -6, 66, -2, 46, -4, 50, -62, 24, -112, -26, -146];
const n = (v: number): string => v.toFixed(1);
const curve = (p: number[], from: number, to: number): string => {
  let d = '';
  for (let i = from; i < to; i += 6) d += `C ${n(p[i])} ${n(p[i + 1])} ${n(p[i + 2])} ${n(p[i + 3])} ${n(p[i + 4])} ${n(p[i + 5])} `;
  return d;
};
const Cushion = cushion.Component;

export const OnionBlanket: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, secondary = 0, values}) => {
  const u = 1 - clamp01(values?.cover ?? 1);
  const p = ON.map((v, i) => mixN(v, OFF[i], u));
  const edge = `M ${n(p[12])} ${n(p[13])} ${curve(p, 14, 26)}`;
  return (
    <g>
      <Cushion frame={frame} secondary={secondary} />
      <g transform="translate(0 -44)"><Onion frame={frame} secondary={secondary} /></g>
      <Part d={`M ${n(p[0])} ${n(p[1])} ${curve(p, 2, 26)}Z`} c={WOOL} w={4.4}>
        <path d={edge} fill="none" stroke={HEM.line} strokeWidth={33} /><path d={edge} fill="none" stroke={HEM.base} strokeWidth={28} />
      </Part>
    </g>
  );
};
export const onionBlanket: PropDef = {id: 'onion_blanket', Component: OnionBlanket};
