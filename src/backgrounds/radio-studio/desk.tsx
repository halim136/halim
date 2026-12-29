/** طاولة البث: أمام شخصيات back. واجهتها هادئة لأن الترجمة تقع فوقها. */
import type {FC} from 'react';
import {Fold, Part, Ribbon} from '../../characters/_rig/paint';
import {LIGHT, studioColors} from '../colors';
import type {StudioColors} from '../colors';
import type {LayerProps} from '../types';
import {DESK, el, Glow, Grain, Knob, Meter, rr, wave} from './kit';

const {x0, x1, back, front} = DESK;
const TOP = `M ${x0 + 52} ${back} H ${x1 - 52} L ${x1} ${front} H ${x0} Z`;

/** ميكروفون بث قديم: كبسولة معدنية بأضلاع أفقية وحزام نحاسي على شوكة. */
const Mic: FC<{C: StudioColors; x: number; y: number; on: boolean; frame: number}> = ({C, x, y, on, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={8} cy={2} rx={76} ry={13} fill={C.wood.line} opacity={0.35} />
    <Fold d="M 40 -6 C 92 2 110 16 150 6 C 190 -4 210 -20 250 -22" c={C.dark.line} w={9} />
    <Fold d="M 40 -7 C 92 1 110 15 150 5 C 190 -5 210 -21 250 -23" c={C.dark.light} w={3} />
    <Part d="M -62 0 C -60 -20 -34 -26 0 -26 C 34 -26 60 -20 62 0 C 30 9 -30 9 -62 0 Z" c={C.brass} w={4.6} />
    <Part d="M -10 -22 L -8 -62 H 8 L 10 -22 Z" c={C.brass} g="right" w={4} />
    <Part d={rr(-17, -46, 34, 13, 5)} c={C.copper} w={3.4} />
    {/* شوكة الحمل */}
    <Ribbon d="M -62 -142 V -106 C -62 -76 -40 -66 0 -66 C 40 -66 62 -76 62 -106 V -142" c={C.brass} w={12} />
    {/* الرأس: كبسولة بأضلاع أفقية عريضة وعمود أوسط */}
    <g transform="rotate(-7 0 -142)">
      <Part d="M -50 -160 C -50 -206 -30 -226 0 -226 C 30 -226 50 -206 50 -160 V -130 C 50 -102 34 -86 0 -86 C -34 -86 -50 -102 -50 -130 Z" c={C.dark} g="right" w={5.4}>
        {[-214, -198, -182, -166].map((yy) => <path key={yy} d={`M -54 ${yy + 6} Q 0 ${yy - 5} 54 ${yy + 6}`} stroke={C.metal.base} strokeWidth={9} fill="none" />)}
        {[-214, -198, -182, -166].map((yy) => <path key={yy} d={`M -36 ${yy + 1} Q -20 ${yy - 3} -14 ${yy - 3}`} stroke={C.metal.light} strokeWidth={4} fill="none" strokeLinecap="round" />)}
        {[-120, -106, -93].map((yy) => <path key={yy} d={`M -54 ${yy - 4} Q 0 ${yy + 6} 54 ${yy - 4}`} stroke={C.metal.shade} strokeWidth={8} fill="none" />)}
        <path d="M -10 -232 L -12 -80 H 12 L 10 -232 Z" fill={C.metal.base} stroke={C.metal.line} strokeWidth={3} />
        <path d="M -5 -222 V -164" stroke={C.metal.light} strokeWidth={4} strokeLinecap="round" />
        <path d="M -56 -156 Q 0 -148 56 -156 V -130 Q 0 -120 -56 -130 Z" fill={C.brass.base} stroke={C.brass.line} strokeWidth={3.6} />
        <path d="M -46 -149 Q -20 -145 -14 -145" stroke={C.brass.light} strokeWidth={4} fill="none" strokeLinecap="round" />
      </Part>
    </g>
    <Knob x={-62} y={-142} r={11} c={C.brass} />
    <Knob x={62} y={-142} r={11} c={C.brass} />
    {on ? <Glow id="mic-lamp" x={0} y={-139} r={30} c={LIGHT.red} o={0.7 + wave(frame, 4) * 0.12} /> : null}
    <circle cx={0} cy={-139} r={6.5} fill={on ? LIGHT.red : C.sign.shade} stroke={C.brass.line} strokeWidth={2.6} />
  </g>
);

const Mixer: FC<{C: StudioColors; x: number; y: number; frame: number}> = ({C, x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={4} cy={2} rx={112} ry={9} fill={C.wood.line} opacity={0.35} />
    <Part d="M -104 0 L -94 -84 Q -92 -92 -84 -92 H 84 Q 92 -92 94 -84 L 104 0 Z" c={C.woodDark} w={5} />
    <Part d="M -90 -10 L -82 -80 H 82 L 90 -10 Z" c={C.felt} w={3.6} />
    <Meter x={-72} y={-74} w={62} h={38} c={C.cream} needle={C.sign.base} a={wave(frame, 1.7) * 13 + wave(frame, 0.6, 0.3) * 8 - 6} />
    <Meter x={10} y={-74} w={62} h={38} c={C.cream} needle={C.sign.base} a={wave(frame, 2.1, 0.4) * 12 + wave(frame, 0.8, 0.1) * 8 - 12} />
    {[-60, -20, 20, 60].map((k, i) => <Knob key={k} x={k} y={-22} r={10} c={i % 2 ? C.cream : C.brass} a={-40 + i * 30} />)}
  </g>
);

/** إبريق شاي سلوان. */
const Teapot: FC<{C: StudioColors; x: number; y: number}> = ({C, x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part d="M -96 -4 C -60 -16 60 -16 100 -4 C 66 10 -62 10 -96 -4 Z" c={C.brass} w={4} />
    <path d="M 40 -78 C 88 -92 92 -30 44 -26" fill="none" stroke={C.copper.line} strokeWidth={17} strokeLinecap="round" />
    <path d="M 40 -78 C 88 -92 92 -30 44 -26" fill="none" stroke={C.copper.base} strokeWidth={9} strokeLinecap="round" />
    <Part d="M -38 -46 C -62 -48 -66 -78 -88 -92 L -72 -104 C -52 -92 -46 -72 -30 -70 Z" c={C.copper} w={4.4} />
    <Part d="M -30 -100 C -26 -90 -52 -70 -50 -40 C -48 -14 -30 -6 0 -6 C 30 -6 50 -14 50 -40 C 52 -70 26 -90 30 -100 Z" c={C.copper} g="right" w={5} gloss="M -28 -72 C -40 -56 -40 -36 -34 -26 C -30 -40 -28 -56 -18 -74 Z">
      <path d="M -60 -46 L -45 -58 L -30 -46 L -15 -58 L 0 -46 L 15 -58 L 30 -46 L 45 -58 L 60 -46" fill="none" stroke={C.brass.light} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -60 -36 H 60" stroke={C.brass.light} strokeWidth={3} />
    </Part>
    <Part d="M -34 -98 C -26 -122 26 -122 34 -98 C 16 -93 -16 -93 -34 -98 Z" c={C.copper} w={4.4} />
    <Part d={el(0, -122, 8, 9)} c={C.brass} w={3.4} />
  </g>
);

const Lamp: FC<{C: StudioColors; x: number; y: number; lit: boolean}> = ({C, x, y, lit}) => (
  <g transform={`translate(${x} ${y})`}>
    <Part d="M -40 0 C -36 -14 36 -14 40 0 C 20 6 -20 6 -40 0 Z" c={C.brass} w={4} />
    <Ribbon d="M 0 -8 C 6 -70 -30 -100 -12 -150" c={C.brass} w={9} />
    {lit ? <Glow id="desk-lamp" x={-26} y={-116} r={210} c={LIGHT.warm} o={0.55} /> : null}
    <Part d="M -72 -126 C -66 -168 -40 -182 -10 -180 C 18 -176 34 -156 36 -124 C 4 -114 -44 -114 -72 -126 Z" c={C.leafGlass} w={4.6} gloss="M -56 -138 C -50 -160 -34 -170 -16 -171 C -34 -160 -42 -150 -46 -136 Z" />
    <path d="M -62 -122 C -30 -114 0 -114 28 -121 C 10 -110 -44 -110 -62 -122 Z" fill={lit ? LIGHT.core : C.cream.base} />
  </g>
);

export const DeskLayer: FC<LayerProps> = ({frame, time, flags}) => {
  const C = studioColors(time);
  const lit = time === 'evening';
  const bx = x0 + 34;
  const bw = x1 - x0 - 68;
  const n = 5;
  const pw = (bw - 60) / n;
  return (
    <g>
      {/* الواجهة */}
      <Part d={rr(bx, front + 20, bw, 346, 8)} c={C.wood} w={5}>
        <rect x={bx} y={front + 20} width={bw} height={42} fill={C.wood.line} opacity={0.35} />
      </Part>
      {Array.from({length: n}, (_, i) => {
        const px = bx + 30 + i * pw;
        const mx = px + pw / 2;
        const my = front + 218;
        return (
          <Part key={i} d={rr(px + 12, front + 86, pw - 24, 250, 10)} c={{...C.wood, light: C.wood.base, line: C.wood.shade}} w={4.6}>
            <Fold d={`M ${mx - 84} ${my} L ${mx} ${my - 84} L ${mx + 84} ${my} L ${mx} ${my + 84} Z M ${mx - 54} ${my} L ${mx} ${my - 54} L ${mx + 54} ${my} L ${mx} ${my + 54} Z`} c={C.wood.shade} w={5} o={0.7} />
          </Part>
        );
      })}
      <Part d={rr(bx - 12, 1450, bw + 24, 34, 7)} c={C.woodDark} w={4.6} />
      {/* السطح */}
      <Part d={TOP} c={C.woodTop} w={5}>
        <Grain x={x0 + 40} y={back} w={x1 - x0 - 80} h={front - back} c={C.woodTop.line} n={8} o={0.26} />
        <path d={`M ${x0 + 40} ${back + 8} H ${x1 - 40}`} stroke={C.woodTop.light} strokeWidth={6} opacity={0.7} />
      </Part>
      <Part d={rr(x0 - 4, front, x1 - x0 + 8, 34, 8)} c={C.woodDark} w={5} gloss={`M ${x0} ${front + 4} H ${x1} v 5 H ${x0} Z`} />
      <Mixer C={C} x={1012} y={1086} frame={frame} />
      <Mic C={C} x={1748} y={1084} on={flags?.on_air !== false} frame={frame} />
      <Teapot C={C} x={2104} y={1062} />
      <Lamp C={C} x={2222} y={1086} lit={lit} />
    </g>
  );
};
