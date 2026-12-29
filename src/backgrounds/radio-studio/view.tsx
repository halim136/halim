/** المنظر خارج النافذة: جبل رجّاع والبلدة المدرّجة والبحيرة. يُرى من فتحة الجدار فقط. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Fold, Part} from '../../characters/_rig/paint';
import {LIGHT, studioColors} from '../colors';
import type {StudioColors} from '../colors';
import {SockFlag} from '../props/sock_flag';
import type {LayerProps} from '../types';
import {Glow, rr, wave} from './kit';

/** قمة الجبل، حيث يقف صاحب العلم. */
export const SUMMIT = {x: 655, y: 446} as const;

export const MOUNT =
  'M 190 760 C 270 712 318 700 372 648 C 412 610 430 600 462 560 C 492 524 520 520 548 488 C 566 466 584 452 606 446 ' +
  'C 640 440 676 440 706 444 C 736 446 758 456 764 470 C 744 476 722 484 712 504 C 700 530 712 556 742 572 ' +
  'C 782 592 804 598 842 632 C 890 676 960 700 1090 760 Z';

export const House: FC<{C: StudioColors; x: number; y: number; w: number; h: number; k: number; dome?: boolean; lit: boolean}> = ({C, x, y, w, h, k, dome, lit}) => {
  const fill = C.houses[k % C.houses.length];
  const win = (wx: number, wy: number, on: boolean) => (
    <path d={`M ${wx} ${wy + 13} v -8 a 4.5 5 0 0 1 9 0 v 8 z`} fill={on || !lit ? C.pane : C.houseLine} />
  );
  return (
    <g>
      {dome ? <path d={`M ${x + w * 0.16} ${y - h} a ${w * 0.34} ${w * 0.34} 0 0 1 ${w * 0.68} 0 z`} fill={C.roof} stroke={C.houseLine} strokeWidth={2.2} /> : null}
      <path d={`M ${x} ${y} V ${y - h} H ${x + w} V ${y} Z`} fill={fill} />
      <path d={`M ${x + w * 0.72} ${y} V ${y - h} H ${x + w} V ${y} Z`} fill={C.houseShade} opacity={0.6} />
      <path d={`M ${x} ${y} V ${y - h} H ${x + w} V ${y} Z`} fill="none" stroke={C.houseLine} strokeWidth={2.2} strokeLinejoin="round" />
      {dome ? null : <path d={`M ${x - 3} ${y - h} h ${w + 6} v -6 h ${-w - 6} z`} fill={fill} stroke={C.houseLine} strokeWidth={2} strokeLinejoin="round" />}
      {win(x + w * 0.18, y - h + 10, k % 3 !== 1)}
      {w > 36 ? win(x + w * 0.56, y - h + 10, k % 2 === 0) : null}
      {h > 42 ? win(x + w * 0.36, y - 19, k % 2 === 1) : null}
    </g>
  );
};

export const Cypress: FC<{C: StudioColors; x: number; y: number; h: number}> = ({C, x, y, h}) => (
  <Part d={`M ${x} ${y - h} C ${x + h * 0.2} ${y - h * 0.6} ${x + h * 0.2} ${y - h * 0.1} ${x} ${y} C ${x - h * 0.2} ${y - h * 0.1} ${x - h * 0.2} ${y - h * 0.6} ${x} ${y - h} Z`} c={C.tree} g="right" w={2.4} />
);
export const Bush: FC<{C: StudioColors; x: number; y: number; r: number}> = ({C, x, y, r}) => (
  <Part d={`M ${x - r * 1.4} ${y} C ${x - r * 1.7} ${y - r} ${x - r * 0.8} ${y - r * 1.5} ${x - r * 0.4} ${y - r * 1.2} C ${x} ${y - r * 2} ${x + r} ${y - r * 1.5} ${x + r * 0.8} ${y - r} C ${x + r * 1.7} ${y - r * 0.9} ${x + r * 1.6} ${y} ${x + r * 1.3} ${y} Z`} c={C.tree} w={2.2} />
);

export const Cloud: FC<{C: StudioColors; x: number; y: number; s: number; o?: number}> = ({C, x, y, s, o = 0.9}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={C.cloud}
    d="M -110 0 C -128 -26 -92 -44 -70 -34 C -62 -70 -14 -78 4 -48 C 26 -66 64 -52 62 -26 C 94 -34 122 -14 106 0 C 80 16 20 6 0 12 C -30 18 -90 14 -110 0 Z" />
);

/** ظل صغير بقرنين يلوّح بالجورب الثاني. */
const Flagger: FC<{C: StudioColors; frame: number}> = ({C, frame}) => {
  const a = 8 + wave(frame, 1.3) * 17;
  const hop = -Math.abs(wave(frame, 1.3)) * 4;
  return (
    <g transform={`translate(${SUMMIT.x - 12} ${SUMMIT.y + hop})`}>
      <g transform={`translate(18 -38) rotate(${a})`}>
        <path d="M -3 4 L 0 -40" stroke={C.shadowFigure} strokeWidth={9} strokeLinecap="round" />
        <g transform="translate(0 -30) scale(0.78)"><SockFlag frame={frame} secondary={wave(frame, 1.3, 0.2) * 9} /></g>
        <circle cx={0} cy={-38} r={7} fill={C.shadowFigure} />
      </g>
      <path fill={C.shadowFigure} d="M -17 2 L -18 -8 C -34 -20 -33 -52 -17 -62 C -30 -66 -40 -78 -35 -90 C -32 -99 -20 -101 -16 -93 C -22 -93 -25 -88 -22 -83 C -19 -78 -12 -77 -5 -77 C -2 -78 4 -78 7 -77 C 14 -77 21 -78 24 -83 C 27 -88 24 -93 18 -93 C 22 -101 34 -99 37 -90 C 42 -78 32 -66 19 -62 C 34 -50 35 -20 19 -8 L 18 2 L 5 2 L 4 -5 L -3 -5 L -4 2 Z" />
      <path d="M -24 -40 Q -36 -40 -43 -50" fill="none" stroke={C.shadowFigure} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={-6} cy={-48} rx={4.4} ry={5.4} fill={LIGHT.warm} />
      <ellipse cx={11} cy={-48} rx={4.4} ry={5.4} fill={LIGHT.warm} />
    </g>
  );
};

export const ViewLayer: FC<LayerProps> = ({frame, time, flags}) => {
  const C = studioColors(time);
  const lit = time === 'evening';
  const drift = frame * 0.12;
  const row = (x0: number, y: number, n: number, seed: string) => {
    let x = x0;
    return Array.from({length: n}, (_, i) => {
      const w = 34 + random(`${seed}w${i}`) * 24;
      const h = 36 + random(`${seed}h${i}`) * 24;
      const hx = x;
      x += w + 3 + random(`${seed}g${i}`) * 12;
      return <House key={seed + i} C={C} x={hx} y={y + (i % 2) * 4} w={w} h={h} k={Math.abs(i * 3 + seed.length + Math.round(x0))} dome={random(`${seed}d${i}`) > 0.78} lit={lit} />;
    });
  };
  return (
    <g>
      <linearGradient id={`sky-${time}`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor={C.skyTop} />
        <stop offset="0.5" stopColor={C.skyMid} />
        <stop offset="1" stopColor={C.skyLow} />
      </linearGradient>
      <rect x={-500} y={-300} width={2300} height={1080} fill={`url(#sky-${time})`} />
      <Glow id={`disc-${time}`} x={690} y={360} r={330} c={C.disc} o={lit ? 0.75 : 0.4} />
      {lit ? <circle cx={690} cy={362} r={138} fill={C.disc} opacity={0.95} /> : <Cloud C={C} x={668 + drift * 0.3} y={430} s={1.75} o={0.85} />}
      <Cloud C={C} x={330 + drift} y={330} s={0.8} o={0.8} />
      <Cloud C={C} x={1010 + drift} y={280} s={1} o={0.8} />
      <Cloud C={C} x={60 + drift} y={210} s={0.9} o={0.7} />
      <path d="M -500 760 V 640 C -360 590 -260 600 -160 560 C -40 520 30 570 120 548 C 240 520 300 590 420 600 C 640 640 760 560 900 548 C 1010 520 1080 480 1180 500 C 1320 520 1420 560 1800 540 V 760 Z" fill={C.range} />
      <path d="M -500 760 V 690 C -300 640 -140 660 40 632 C 200 610 330 670 480 690 H 850 C 960 640 1070 610 1200 620 C 1400 640 1500 620 1800 640 V 760 Z" fill={C.rangeNear} />
      <Part d={MOUNT} c={C.mount} g="right" w={4.2}>
        {/* وجه الظل والتجويف الذي يردّ الصدى */}
        <path d="M 764 470 C 744 476 722 484 712 504 C 700 530 712 556 742 572 C 782 592 804 598 842 632 C 890 676 960 700 1090 760 L 700 760 C 716 706 690 660 672 622 C 652 580 668 552 662 524 C 656 494 684 478 764 470 Z" fill={C.mount.shade} opacity={0.72} />
        <path d="M 716 500 C 690 530 694 566 730 588 C 760 606 796 612 826 636 C 780 640 716 622 690 588 C 668 556 676 514 716 500 Z" fill={C.mount.line} opacity={0.42} />
        <path d="M 606 446 C 584 470 560 520 536 548 C 510 580 480 640 420 700 C 460 610 500 540 606 446 Z" fill={C.mount.light} opacity={0.75} />
        <Fold d="M 622 462 C 612 500 626 530 606 570 C 594 600 602 640 580 690" c={C.mount.line} o={0.45} />
        <Fold d="M 566 520 C 556 548 540 566 534 600" c={C.mount.line} o={0.4} />
        <Fold d="M 470 600 C 456 624 452 640 430 662" c={C.mount.line} o={0.35} />
        <Fold d="M 650 640 C 640 664 648 690 636 716 M 780 640 C 800 660 806 680 830 700" c={C.mount.line} o={0.35} />
        <path d="M 180 770 C 330 690 420 700 520 690 C 640 678 760 700 850 690 C 960 700 1040 730 1100 770 Z" fill={C.hillFar.base} opacity={0.75} />
      </Part>
      {flags?.mountain_flag ? <Flagger C={C} frame={frame} /> : null}

      <Part d="M -500 780 V 610 C -300 560 -60 540 120 570 C 260 590 380 640 470 690 C 510 712 540 728 580 740 V 780 Z" c={C.hillFar} w={3} />
      <Part d="M 760 780 V 738 C 830 716 860 676 940 640 C 1040 596 1200 560 1800 540 V 780 Z" c={C.hillFar} w={3} />
      {row(170, 622, 4, 'a')}
      <Bush C={C} x={150} y={618} r={15} />
      <Cypress C={C} x={392} y={650} h={52} />
      {row(960, 646, 6, 'bb')}
      <Cypress C={C} x={944} y={664} h={60} />
      <Part d="M -500 790 V 650 C -200 620 60 620 220 642 C 330 656 420 700 520 734 V 790 Z" c={C.hill} w={2.6} />
      <Part d="M 800 790 V 744 C 880 720 900 690 980 676 C 1100 654 1300 640 1800 630 V 790 Z" c={C.hill} w={2.6} />
      {row(90, 690, 6, 'cc1')}
      <Cypress C={C} x={438} y={716} h={62} />
      <Bush C={C} x={478} y={728} r={13} />
      {row(884, 716, 8, 'dd2')}
      <Bush C={C} x={860} y={738} r={15} />
      {row(-40, 740, 9, 'e')}
      {row(930, 748, 7, 'ff')}

      <linearGradient id={`lake-${time}`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor={C.lakeTop} />
        <stop offset="0.55" stopColor={C.lakeLow} />
      </linearGradient>
      <rect x={-500} y={744} width={2300} height={620} fill={`url(#lake-${time})`} />
      <path d="M 330 746 C 440 762 520 800 580 840 C 604 856 700 860 716 838 C 712 818 730 806 770 796 C 850 780 930 764 1010 746 Z" fill={C.lakeDark} opacity={0.38} />
      <path d="M -500 750 C -100 740 300 756 560 744 C 800 752 1100 738 1800 750" fill="none" stroke={C.lakeLine} strokeWidth={5} opacity={0.75} />
      {Array.from({length: 34}, (_, i) => {
        const x = -60 + random(`lx${i}`) * 1380;
        const k = random(`ly${i}`);
        const y = 768 + k * 250;
        const len = 18 + k * 46;
        const g = wave(frame, 3.2 + (i % 5) * 0.5, i * 0.17);
        return <path key={i} d={`M ${x + g * 7} ${y} q ${len / 2} ${-4 - k * 3} ${len} 0`} stroke={C.lakeLine} strokeWidth={2.4 + k * 2} strokeLinecap="round" fill="none" opacity={0.35 + g * 0.25} />;
      })}
      {/* قارب صغير */}
      <g transform={`translate(${800 + wave(frame, 16) * 14} ${836 + wave(frame, 4) * 2}) rotate(${wave(frame, 4, 0.2) * 1.6})`}>
        <path d="M 2 -62 C 30 -46 38 -26 36 -10 H 2 Z" fill={C.sail} stroke={C.houseLine} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M -4 -52 C -20 -36 -24 -22 -24 -10 H -4 Z" fill={C.sail} stroke={C.houseLine} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M -42 -6 H 46 C 40 12 30 16 0 16 C -28 16 -38 10 -42 -6 Z" fill={C.boat} stroke={C.houseLine} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -34 22 h 70" stroke={C.lakeLine} strokeWidth={3} opacity={0.6} strokeLinecap="round" />
      </g>
      {/* المرسى */}
      <path d={rr(330, 778, 130, 9, 3)} fill={C.wood.base} stroke={C.wood.line} strokeWidth={2.4} />
      <path d="M 350 788 v 16 M 396 788 v 18 M 442 788 v 18" stroke={C.wood.line} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
