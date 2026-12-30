/** بوق الإذاعة الجديد: نحاسي كبير على قاعدة، وعليه بطاقة هدية. الأصل منتصف القاعدة. نحو 520×600 وحدة. values.tag: 1 بطاقة أكبر مكتوب عليها «إلى تالة»، والافتراضي قلب فقط. */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {el, FONT, rr, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';

export const HornNew: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, secondary = 0, values}) => (
  <g>
    <Part d={rr(-150, -34, 260, 34, 9)} c={P.crate} w={4.8} />
    <Part d="M -96 -34 C -90 -64 -66 -76 -48 -80 H 8 C 26 -76 50 -64 56 -34 Z" c={P.copper} w={4.8} />
    {/* العنق ثم الجرس */}
    <Part d="M -44 -76 C -52 -130 -118 -136 -150 -186 C -186 -244 -160 -306 -104 -318 L -84 -278 C -112 -270 -122 -238 -100 -210 C -74 -176 4 -160 4 -76 Z" c={P.brass} w={4.8} />
    <g transform="rotate(-20 -90 -300)">
      <Part d="M -120 -330 C -30 -340 60 -400 128 -508 C 164 -420 172 -230 140 -112 C 66 -218 -30 -262 -120 -268 C -138 -272 -138 -326 -120 -330 Z" c={P.brass} w={4.8}
        shade="M -130 -280 C -20 -276 70 -230 150 -100 L 170 -160 C 90 -250 0 -290 -130 -300 Z" gloss="M -60 -326 C 10 -344 70 -392 112 -456 C 90 -380 20 -324 -56 -308 Z" />
      <Part d={el(142, -310, 54, 200)} c={P.brass} w={4.8} />
      <Part d={el(148, -310, 38, 174)} c={P.bellIn} w={4} g="right" />
      <path d="M 134 -250 C 112 -290 112 -330 134 -370" fill="none" stroke={P.brass.shade} strokeWidth={9} strokeLinecap="round" />
      <Part d={rr(-140, -338, 30, 78, 9)} c={P.copper} w={4.4} />
      <Part d={rr(-46, -352, 24, 106, 9)} c={P.copper} w={4.4} />
    </g>
    {/* البطاقة */}
    <g transform={`translate(-6 -262) rotate(${wave(frame, 4) * 2.4 + secondary * 0.5})`}>
      <path d="M 0 -40 C 4 -20 -4 -6 0 16" fill="none" stroke={P.tagRed} strokeWidth={5} strokeLinecap="round" />
      {(values?.tag ?? 0) > 0.5 ? (
        <Part d="M -24 10 L 0 -6 L 24 10 L 92 10 V 112 H -92 V 10 Z" c={P.tag} w={4.4}>
          <text x={0} y={70} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={800} fontSize={52} fill={P.tag.line}>إلى تالة</text>
          <path d="M 0 106 C -16 95 -17 83 -8 82 C -3 82 -1 85 0 88 C 1 85 3 82 8 82 C 17 83 16 95 0 106 Z" fill={P.tagRed} />
        </Part>
      ) : <Part d="M -20 10 L 0 -4 L 20 10 L 52 10 V 92 H -52 V 10 Z" c={P.tag} w={4.4}>
        <path d="M 0 80 C -30 60 -32 36 -14 34 C -6 34 -2 40 0 46 C 2 40 6 34 14 34 C 32 36 30 60 0 80 Z" fill={P.tagRed} />
      </Part>}
      <circle cx={0} cy={12} r={5} fill={P.tag.line} />
    </g>
  </g>
);
export const hornNew: PropDef = {id: 'horn_new', Component: HornNew};
