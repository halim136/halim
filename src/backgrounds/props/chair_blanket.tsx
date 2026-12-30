/**
 * كرسي خشبي بظهر مقوّس وأعواد، «نائم» تحت بطانية من قماش بطانية البصلة وعلى رأسه طاقية نوم. الأصل منتصف القاعدة على الأرض، نحو 230×690.
 * ثابت لا يتنفس، فالكرسي لا ينام فعلاً. كرة الطاقية وحدها تهتز. ما فوق y = -400 يكفي لفهمه خلف الطاولة.
 */
import type {FC} from 'react';
import {Part, Ribbon} from '../../characters/_rig/paint';
import {rich} from '../../characters/colors/tone';
import {el, rr, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';

const WOOD = rich('#B97F49', '#8A5A30', '#33252B', '#D9A670');
const WOOL = rich('#6C9FB5', '#477A92', '#33252B', '#9AC3D3');
const HEM = rich('#F6E9CB', '#D9C59A', '#33252B', '#FFF8E6');
const CAP = rich('#7C68B4', '#594787', '#33252B', '#A293D0');

export const ChairBlanket: FC<{frame: number; secondary?: number}> = ({frame, secondary = 0}) => (
  <g>
    <ellipse cx={0} cy={0} rx={122} ry={12} fill="#33252B" opacity={0.16} />
    {[-76, 76].map((x) => <Part key={x} d={rr(x - 12, -250, 24, 248, 6)} c={WOOD} g="right" w={4.2} />)}
    {/* الظهر: أعواد داخل قوس */}
    {[-48, -16, 16, 48].map((x) => <Part key={x} d={rr(x - 6, -622 + Math.abs(x) * 0.7, 12, 340, 4)} c={WOOD} g="right" w={3.6} />)}
    <Ribbon d="M -84 -280 V -520 C -84 -592 -56 -626 0 -626 C 56 -626 84 -592 84 -520 V -280" c={WOOD} w={24} />
    {/* البطانية: على الظهر ثم المقعد ثم تتدلى */}
    <Part d="M -102 -462 C -50 -478 50 -478 102 -462 C 108 -400 100 -350 106 -300 C 114 -230 114 -160 110 -96 C 88 -78 70 -104 48 -88 C 26 -74 8 -100 -14 -86 C -38 -74 -56 -102 -76 -86 C -90 -78 -100 -84 -110 -98 C -114 -160 -114 -230 -106 -300 C -100 -350 -108 -400 -102 -462 Z" c={WOOL} w={4.6}
      shade="M -120 -286 C -50 -262 50 -262 120 -286 V -262 C 50 -240 -50 -240 -120 -262 Z">
      <path d="M -120 -128 C -50 -112 50 -112 120 -128" fill="none" stroke={HEM.base} strokeWidth={13} />
    </Part>
    <Part d="M -108 -474 C -50 -494 50 -494 108 -474 C 114 -458 112 -442 106 -430 C 50 -450 -50 -450 -106 -430 C -112 -442 -114 -458 -108 -474 Z" c={HEM} w={4.4} />
    {/* طاقية النوم على قمة القوس، وطرفها يميل يساراً */}
    <g transform="translate(-4 -628) rotate(-7)">
      <Part d="M 56 4 C 52 -46 24 -76 -18 -72 C -62 -68 -88 -34 -96 14 L -78 18 C -72 -4 -64 -14 -54 -14 C -57 -8 -57 -2 -56 4 Z" c={CAP} w={4.4} />
      <Part d={rr(-64, -4, 128, 28, 13)} c={HEM} w={4.2} />
      <g transform={`rotate(${wave(frame, 4) * 3 + secondary * 0.4} -86 12)`}><Part d={el(-88, 30, 17)} c={HEM} w={4} /></g>
    </g>
  </g>
);
export const chairBlanket: PropDef = {id: 'chair_blanket', Component: ChairBlanket};
