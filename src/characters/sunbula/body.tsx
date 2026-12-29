/** جذع سُنبلة: ثوب عسلي مستدير كرغيف، ومئزر كبير بصدرية وجيب وحزام أزرق معقود خلف الظهر. بإحداثيات الشخصية. */
import type {FC} from 'react';
import {Turn} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import {flatten} from '../salwan/geom';
import type {View} from '../types';
import type {P2} from '../haddar/limb';

const P = palette.sunbula;

const DRESS: Record<View, string> = {
  front: 'M -50 -770 C -94 -764 -130 -750 -148 -714 C -190 -650 -216 -556 -214 -464 C -212 -370 -190 -284 -164 -222 C -106 -202 106 -202 164 -222 C 190 -284 212 -370 214 -464 C 216 -556 190 -650 148 -714 C 130 -750 94 -764 50 -770 Z',
  three_quarter: 'M -36 -770 C -82 -762 -112 -746 -128 -708 C -170 -646 -196 -550 -194 -458 C -192 -364 -174 -282 -150 -222 C -94 -202 106 -202 160 -224 C 188 -286 216 -366 218 -460 C 218 -556 192 -652 152 -714 C 134 -746 102 -764 62 -770 Z',
  side: 'M -36 -768 C -76 -760 -98 -730 -114 -684 C -142 -614 -156 -534 -154 -454 C -152 -370 -140 -284 -126 -222 C -74 -202 84 -202 136 -224 C 164 -290 194 -370 192 -462 C 190 -560 152 -662 108 -724 C 92 -750 70 -764 40 -768 Z',
};
export const BODY: Record<View, P2[]> = {
  front: flatten(DRESS.front, 14), three_quarter: flatten(DRESS.three_quarter, 14), side: flatten(DRESS.side, 14),
};

type Art = {shade: string; straps: string; bib: string; bibShade: string; belt: string; pocket: string; pocketLine: string; collar: string};
const ART: Record<View, Art> = {
  front: {
    shade: 'M 240 -760 L 156 -716 C 190 -600 196 -400 146 -200 L 240 -200 Z',
    straps: 'M -50 -698 C -54 -726 -50 -756 -42 -776 M 50 -698 C 54 -726 50 -756 42 -776',
    bib: 'M -72 -702 C -30 -692 30 -692 72 -702 C 78 -640 106 -590 178 -548 C 196 -470 188 -370 150 -270 C 100 -248 -100 -248 -150 -270 C -188 -370 -196 -470 -178 -548 C -106 -590 -78 -640 -72 -702 Z',
    bibShade: 'M 210 -560 L 158 -548 C 168 -470 160 -370 122 -240 L 210 -240 Z',
    belt: 'M -240 -546 Q 0 -510 240 -546',
    pocket: 'M -72 -448 C -30 -440 30 -440 72 -448 C 76 -410 72 -372 60 -346 C 24 -336 -24 -336 -60 -346 C -72 -372 -76 -410 -72 -448 Z',
    pocketLine: 'M -72 -430 C -30 -422 30 -422 72 -430',
    collar: 'M -58 -786 C -64 -770 -62 -756 -52 -746 C -26 -732 26 -732 52 -746 C 62 -756 64 -770 58 -786 Z',
  },
  three_quarter: {
    shade: 'M 250 -760 L 158 -716 C 196 -600 200 -400 146 -200 L 250 -200 Z',
    straps: 'M -8 -700 C -12 -728 -12 -756 -8 -776 M 122 -704 C 118 -728 100 -756 76 -776',
    bib: 'M -30 -704 C 16 -690 80 -688 136 -702 C 140 -640 160 -590 208 -552 C 216 -470 204 -370 164 -272 C 120 -250 -46 -248 -100 -268 C -132 -370 -138 -470 -124 -544 C -64 -590 -36 -640 -30 -704 Z',
    bibShade: 'M 240 -560 L 182 -550 C 190 -470 178 -370 134 -240 L 240 -240 Z',
    belt: 'M -230 -552 Q 40 -504 250 -550',
    pocket: 'M -20 -446 C 24 -438 82 -438 122 -448 C 126 -410 120 -372 108 -346 C 74 -336 26 -336 -10 -344 C -20 -372 -24 -410 -20 -446 Z',
    pocketLine: 'M -20 -428 C 24 -420 82 -420 122 -430',
    collar: 'M -44 -786 C -52 -770 -50 -756 -40 -746 C -14 -732 40 -732 64 -746 C 74 -756 74 -770 68 -786 Z',
  },
  side: {
    shade: 'M 220 -760 L 112 -716 C 164 -600 172 -400 112 -200 L 220 -200 Z',
    straps: 'M 66 -704 C 50 -724 30 -750 20 -774',
    bib: 'M 52 -706 C 76 -698 100 -696 130 -700 L 230 -560 L 230 -272 C 160 -250 60 -250 8 -266 C -16 -370 -16 -470 4 -540 C 36 -590 50 -640 52 -706 Z',
    bibShade: 'M 230 -640 L 158 -600 C 170 -470 156 -370 108 -240 L 230 -240 Z',
    belt: 'M -180 -548 Q 20 -508 220 -550',
    pocket: 'M 52 -444 C 84 -438 116 -438 146 -446 C 148 -410 140 -372 128 -346 C 104 -338 76 -338 56 -344 C 50 -372 48 -410 52 -444 Z',
    pocketLine: 'M 52 -426 C 84 -420 116 -420 146 -428',
    collar: 'M -48 -784 C -56 -768 -54 -754 -44 -744 C -16 -732 24 -732 50 -746 C 58 -756 58 -770 52 -784 Z',
  },
};

/** حد المئزر: فوقه يظهر خط الكم كاملاً. */
export const BIB: Record<View, P2[]> = {
  front: flatten(ART.front.bib, 10), three_quarter: flatten(ART.three_quarter.bib, 10), side: flatten(ART.side.bib, 10),
};

/** عقدة المئزر خلف الظهر: أذنان وطرفان يتأرجحان مع secondary. تُرسم خلف الجذع. */
const TIE: Record<View, {at: P2; k: number}> = {front: {at: [-196, -540], k: 0}, three_quarter: {at: [-182, -546], k: 0.8}, side: {at: [-146, -544], k: 1}};
const TAIL = 'M -12 -6 C -34 26 -52 62 -50 112 L -24 122 C -20 76 -4 40 12 6 Z';
export const Ties: FC<{view: View; sway: number}> = ({view, sway}) => {
  const {at, k} = TIE[view];
  if (view === 'front') {
    return (
      <>
        {([-1, 1] as const).map((m) => (
          <g key={m} transform={`translate(${m * 192} -534) scale(${-m} 1)`}>
            <Turn at={[0, 0]} a={-m * sway * 1.4 - 6}><Part d={TAIL} c={P.scarf} g={false} /></Turn>
          </g>
        ))}
      </>
    );
  }
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${k} 1)`}>
      <Turn at={[0, 0]} a={sway * 1.6 + 8}><Part d={TAIL} c={P.scarf} g={false} /></Turn>
      <Turn at={[0, 0]} a={sway * 1.2 - 18}><Part d={TAIL} c={P.scarf} g={false} /></Turn>
      <Turn at={[0, 0]} a={sway * 0.8}>
        <Part d="M 8 -8 C -16 -44 -58 -52 -66 -30 C -70 -8 -36 6 8 8 Z" c={P.scarf} g={false}><Fold d="M 0 -4 C -20 -20 -34 -24 -46 -24" c={P.scarf.line} w={3} /></Part>
      </Turn>
    </g>
  );
};

export const Torso: FC<{view: View}> = ({view}) => {
  const a = ART[view];
  return (
    <Part d={DRESS[view]} c={P.dress} g={false} shade={a.shade}>
      <g fill="none" strokeLinecap="butt">
        <path d={a.straps} stroke={P.apron.line} strokeWidth={30} />
        <path d={a.straps} stroke={P.apron.base} strokeWidth={24} />
      </g>
      <Part d={a.bib} c={P.apron} g={false} shade={a.bibShade} />
      <g fill="none">
        <path d={a.belt} stroke={P.scarf.line} strokeWidth={29} />
        <path d={a.belt} stroke={P.scarf.base} strokeWidth={23} />
      </g>
      <Part d={a.pocket} c={P.apron} g={false} />
      <Fold d={a.pocketLine} c={P.scarf.base} w={7} />
    </Part>
  );
};

/** أسفل غطاء الرأس حول الرقبة، فلا يظهر حد عند دوران الرأس. */
export const Collar: FC<{view: View}> = ({view}) => <Part d={ART[view].collar} c={P.scarf} g={false} />;
