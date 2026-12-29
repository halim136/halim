/** السماء وجبل رجّاع والبلدة المدرّجة. الأشكال نفسها التي تُرى من نافذة الاستوديو. */
import type {FC} from 'react';
import {random} from 'remotion';
import {Part} from '../../characters/_rig/paint';
import {studioColors} from '../colors';
import {Glow} from '../radio-studio/kit';
import {Bush, Cloud, Cypress, House, MOUNT} from '../radio-studio/view';
import type {LayerProps} from '../types';
import {WATER} from './geom';

const Y = WATER.shore;

export const SkyLayer: FC<LayerProps> = ({frame, time}) => {
  const C = studioColors(time);
  const lit = time === 'evening';
  const drift = frame * 0.1;
  return (
    <g>
      <linearGradient id={`dock-sky-${time}`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor={C.skyTop} /><stop offset="0.55" stopColor={C.skyMid} /><stop offset="1" stopColor={C.skyLow} />
      </linearGradient>
      <rect x={-320} y={-320} width={3520} height={1100} fill={`url(#dock-sky-${time})`} />
      <Glow id={`dock-disc-${time}`} x={1010} y={300} r={460} c={C.disc} o={lit ? 0.8 : 0.4} />
      {lit ? <circle cx={1010} cy={330} r={104} fill={C.disc} opacity={0.95} /> : null}
      <Cloud C={C} x={420 + drift} y={250} s={1.7} o={0.85} />
      <Cloud C={C} x={1130 + drift * 0.6} y={150} s={1.1} o={0.7} />
      <Cloud C={C} x={2080 + drift} y={190} s={1.9} o={0.85} />
      <Cloud C={C} x={2720 + drift * 0.8} y={330} s={1.2} o={0.75} />
      <path d={`M -320 ${Y + 20} V 470 C -80 400 120 470 330 430 C 560 390 760 500 1000 470 C 1300 440 1700 480 1900 420 C 2150 350 2350 430 2560 390 C 2800 350 3000 410 3200 390 V ${Y + 20} Z`} fill={C.range} />
    </g>
  );
};

export const TownLayer: FC<LayerProps> = ({time}) => {
  const C = studioColors(time);
  const lit = time === 'evening';
  /** صف بيوت على مصطبة: من x0 عدد n، والميل rise لكل بيت. */
  const row = (x0: number, y: number, n: number, seed: string, rise = 0) => {
    let x = 0;
    return (
      <g key={seed}>
        {Array.from({length: n}, (_, i) => {
          const w = 40 + random(`${seed}w${i}`) * 24;
          const h = 40 + random(`${seed}h${i}`) * 26;
          const hx = x;
          x += w + 4 + random(`${seed}g${i}`) * 13;
          return <g key={i} transform={`translate(${x0 + hx * 1.35} ${y + rise * i}) scale(1.35)`}><House C={C} x={0} y={0} w={w} h={h} k={i * 3 + seed.length + Math.round(Math.abs(x0))} dome={random(`${seed}d${i}`) > 0.78} lit={lit} /></g>;
        })}
      </g>
    );
  };
  return (
    <g>
      <g transform="translate(615 -386) scale(1.35)"><Part d={MOUNT} c={C.mount} g="right" w={3.4}>
        <path d="M 764 470 C 744 476 722 484 712 504 C 700 530 712 556 742 572 C 782 592 804 598 842 632 C 890 676 960 700 1090 760 L 700 760 C 716 706 690 660 672 622 C 652 580 668 552 662 524 C 656 494 684 478 764 470 Z" fill={C.mount.shade} opacity={0.72} />
        <path d="M 716 500 C 690 530 694 566 730 588 C 760 606 796 612 826 636 C 780 640 716 622 690 588 C 668 556 676 514 716 500 Z" fill={C.mount.line} opacity={0.3} />
        <path d="M 606 446 C 584 470 560 520 536 548 C 510 580 480 640 420 700 C 460 610 500 540 606 446 Z" fill={C.mount.light} opacity={0.75} />
      </Part></g>
      {/* مصاطب اليسار */}
      <Part d={`M -320 ${Y + 30} V 330 C -120 330 120 360 330 420 C 560 480 800 560 1010 ${Y} V ${Y + 30} Z`} c={C.hillFar} w={2.6} />
      {row(-40, 392, 5, 'da', 12)}
      <Cypress C={C} x={420} y={476} h={74} />
      <Part d={`M -320 ${Y + 30} V 440 C 0 430 260 460 480 510 C 720 560 900 600 1080 ${Y + 8} V ${Y + 30} Z`} c={C.hill} w={2.4} />
      {row(-90, 492, 8, 'dbb', 10)}
      <Cypress C={C} x={742} y={590} h={82} />
      <Bush C={C} x={810} y={604} r={19} />
      {row(-150, 582, 9, 'dcc3', 5)}
      <Bush C={C} x={905} y={634} r={17} />
      {row(-60, Y + 6, 11, 'dd', 0)}
      {/* مصاطب اليمين */}
      <Part d={`M 1700 ${Y + 30} V ${Y} C 1900 600 2060 520 2280 460 C 2500 400 2800 340 3200 320 V ${Y + 30} Z`} c={C.hillFar} w={2.6} />
      {row(2360, 452, 6, 'ea', -14)}
      <Cypress C={C} x={2300} y={486} h={80} />
      <Part d={`M 1590 ${Y + 30} V ${Y + 6} C 1800 610 2050 580 2260 540 C 2560 490 2880 450 3200 440 V ${Y + 30} Z`} c={C.hill} w={2.4} />
      {row(2190, 566, 8, 'ebb', -8)}
      <Cypress C={C} x={2130} y={604} h={86} />
      <Bush C={C} x={2050} y={612} r={19} />
      {row(1860, Y + 6, 13, 'ec3', 0)}
    </g>
  );
};
