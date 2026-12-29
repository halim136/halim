/** كتاب القبطان الضخم. المغلق راقد: الأصل منتصف القاعدة، 340×130. المفتوح: الأصل منتصف القاعدة، 560×150. بلا نص. */
import type {FC} from 'react';
import {Fold, Part} from '../../characters/_rig/paint';
import {dockProps as P} from '../lake-dock/colors';
import {rr} from '../radio-studio/kit';
import type {PropDef} from '../types';

export const CaptainBook: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d={rr(-150, -106, 318, 88, 5)} c={P.page} w={4.4}>
      <Fold d="M -130 -84 H 168 M -130 -64 H 168 M -130 -44 H 168" c={P.page.shade} w={3} />
    </Part>
    <path d="M 92 -26 V 20 L 104 8 L 116 20 V -26 Z" fill={P.ribbon} stroke={P.book.line} strokeWidth={2.8} strokeLinejoin="round" />
    <Part d="M -140 -20 H 170 Q 176 -20 176 -10 Q 176 0 170 0 H -140 C -186 0 -190 -130 -140 -130 H 170 Q 176 -130 176 -118 Q 176 -106 170 -106 H -138 C -158 -100 -158 -26 -138 -20 Z" c={P.book} w={4.8} />
    <path d="M -168 -92 C -160 -86 -152 -88 -148 -92 M -168 -36 C -160 -42 -152 -40 -148 -36" fill="none" stroke={P.brass.base} strokeWidth={6} strokeLinecap="round" />
    <Part d="M 140 -130 H 170 Q 176 -130 176 -118 Q 176 -106 170 -106 H 150 Z" c={P.brass} w={3.6} />
    <Part d="M 140 0 H 170 Q 176 0 176 -10 Q 176 -20 170 -20 H 150 Z" c={P.brass} w={3.6} />
  </g>
);

export const CaptainBookOpen: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d="M -280 -112 C -190 -146 -70 -140 0 -104 C 70 -140 190 -146 280 -112 L 272 -8 C 180 -30 70 -26 0 0 C -70 -26 -180 -30 -272 -8 Z" c={P.book} w={4.8} />
    <Part d="M 0 -118 C -70 -156 -186 -160 -262 -128 L -256 -26 C -180 -48 -70 -44 0 -14 Z" c={P.page} w={4.4} shade="M 0 -118 C -30 -132 -50 -138 -70 -142 C -40 -110 -30 -60 -30 -20 L 0 -10 Z">
      <Fold d="M -232 -112 C -190 -126 -140 -128 -90 -118 M -230 -90 C -188 -104 -140 -106 -88 -96 M -228 -68 C -188 -82 -140 -84 -120 -80" c={P.ink} w={4.4} />
    </Part>
    <Part d="M 0 -118 C 70 -156 186 -160 262 -128 L 256 -26 C 180 -48 70 -44 0 -14 Z" c={P.page} w={4.4}>
      <Fold d="M 60 -122 C 90 -132 116 -136 138 -136 M 58 -100 C 90 -112 112 -114 132 -114 M 56 -78 C 86 -90 104 -92 124 -92" c={P.ink} w={4.4} />
      {/* رسم العبّارة وخطها */}
      <path d="M 158 -106 H 238 L 226 -66 H 172 Z" fill={P.leg.light} stroke={P.book.line} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 162 -92 H 234" stroke={P.ribbon} strokeWidth={5} />
      <path d="M 150 -76 q 12 -7 24 0 t 24 0 t 24 0 t 24 0" fill="none" stroke={P.book.light} strokeWidth={4.4} strokeLinecap="round" />
    </Part>
    <path d="M -10 -116 C -16 -80 -14 -50 -16 14 L -4 4 L 8 14 C 8 -50 6 -80 4 -116 Z" fill={P.ribbon} stroke={P.book.line} strokeWidth={2.8} strokeLinejoin="round" />
  </g>
);
export const captainBook: PropDef = {id: 'captain_book', Component: CaptainBook};
export const captainBookOpen: PropDef = {id: 'captain_book_open', Component: CaptainBookOpen};
