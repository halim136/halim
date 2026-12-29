/**
 * أهالي رَجْع على الرصيف: ثمانية ساكنون تقريباً، وكلهم بسترات نجاة مقفلة.
 * الأعلام: crowd يظهرهم، وcrowd_asleep وcrowd_look_away وcrowd_hold_breath وcrowd_wave تغيّر حالهم.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {mix as mixHex, soft} from '../../characters/colors/tone';
import {palette} from '../../characters/palette';
import type {RichTone} from '../../characters/palette';
import {deep, dusk} from '../colors';
import {el, rr, wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';

type Hair = 'scarf' | 'turban' | 'cap' | 'short' | 'curly' | 'bun' | 'grey' | 'braids';
type Who = {x: number; y: number; k: number; /** عرض الجسم */ w: number; skin: string; cloth: string; hair: Hair; hairC: string; robe: boolean; beard?: string; dir: 1 | -1; ph: number};

const FOLK: Who[] = [
  {x: 130, y: 1316, k: 0.68, w: 1.06, skin: '#D9A074', cloth: '#7F8F6C', hair: 'turban', hairC: '#E8DCC0', robe: true, beard: '#D8D2C6', dir: 1, ph: 0},
  {x: 296, y: 1282, k: 0.66, w: 1, skin: '#E3B288', cloth: '#8C7391', hair: 'scarf', hairC: '#A9BFC0', robe: true, dir: 1, ph: 0.2},
  {x: 432, y: 1338, k: 0.46, w: 1.05, skin: '#B57E54', cloth: '#6D8B92', hair: 'curly', hairC: '#3B2C2A', robe: false, dir: 1, ph: 0.45},
  {x: 566, y: 1286, k: 0.71, w: 0.96, skin: '#A56F49', cloth: '#B08A5A', hair: 'cap', hairC: '#6E6A5C', robe: false, beard: '#3B2C2A', dir: 1, ph: 0.6},
  {x: 716, y: 1330, k: 0.62, w: 1.12, skin: '#E9BE98', cloth: '#A9736A', hair: 'grey', hairC: '#CFCBC4', robe: true, dir: 1, ph: 0.8},
  {x: 858, y: 1290, k: 0.67, w: 0.94, skin: '#C48A5E', cloth: '#5F7F86', hair: 'bun', hairC: '#54382F', robe: true, dir: 1, ph: 0.33},
  {x: 2660, y: 1290, k: 0.7, w: 1.02, skin: '#DDA77C', cloth: '#7A7F93', hair: 'short', hairC: '#4A3630', robe: false, beard: '#4A3630', dir: -1, ph: 0.5},
  {x: 2776, y: 1342, k: 0.48, w: 1, skin: '#E5B48C', cloth: '#C2A060', hair: 'braids', hairC: '#6B4430', robe: true, dir: -1, ph: 0.1},
];

const INK = '#5A4642';
const quiet = (hex: string): RichTone => soft(hex, hex, '#3A2E2E', '#FFF6E4');

type State = {asleep: boolean; away: boolean; breath: boolean; waving: boolean};

const Head: FC<{p: Who; s: State; T: <V>(v: V) => V}> = ({p, s, T}) => {
  const skin = T(quiet(p.skin));
  const hair = T(quiet(p.hairC));
  const d = s.away ? -p.dir : p.dir;
  /** انزياح الملامح نحو جهة النظر. عند إدارة الوجه يكاد يصير جانبياً. */
  const f = (s.away ? 62 : 26) * d;
  const cover = p.hair === 'scarf' || p.hair === 'turban';
  const eyes: number[] = s.away ? [f + 4 * d] : [f - 38, f + 38];
  return (
    <g>
      {p.hair === 'scarf' ? <Part d="M -128 -120 C -140 -250 -70 -300 0 -300 C 70 -300 140 -250 128 -120 C 124 -40 150 10 120 40 C 60 70 -60 70 -120 40 C -150 10 -124 -40 -128 -120 Z" c={hair} w={5} /> : null}
      {p.hair === 'bun' ? <Part d={el(-d * 66, -286, 52, 46)} c={hair} w={5} /> : null}
      {p.hair === 'braids' ? [-1, 1].map((k) => <Part key={k} d={`M ${k * 96} -150 C ${k * 150} -120 ${k * 140} -40 ${k * 122} 20 C ${k * 104} 24 ${k * 96} 0 ${k * 92} -60 Z`} c={hair} w={5} />) : null}
      {cover ? null : <Part d={el(-d * (s.away ? 40 : 106), -128, 24, 30)} c={skin} w={5} />}
      <Part d="M -108 -160 C -108 -240 -60 -274 0 -274 C 60 -274 108 -240 108 -160 C 110 -70 66 -20 0 -20 C -66 -20 -110 -70 -108 -160 Z" c={skin} w={5} />
      {p.beard ? <Part d={`M -106 -120 C -84 -96 ${f - 50} -104 ${f} -104 C ${f + 50} -104 84 -96 106 -120 C 108 -30 60 22 ${f * 0.6} 24 C -60 22 -108 -30 -106 -120 Z`} c={T(quiet(p.beard))} w={5} /> : null}
      {s.breath ? [-1, 1].map((k) => <Part key={k} d={el(f * 0.8 + k * 62, -84, 40, 36)} c={T({...skin, base: mixHex(p.skin, '#F0A890', 0.55), light: mixHex(p.skin, '#FFC9B0', 0.6)})} w={4} />) : null}
      {/* شعر أو غطاء */}
      {p.hair === 'scarf' ? <path d={`M ${f * 0.5} -262 C ${f * 0.5 + 120} -262 ${f * 0.5 + 122} -20 ${f * 0.5} -16 C ${f * 0.5 - 122} -20 ${f * 0.5 - 120} -262 ${f * 0.5} -262 Z M -136 -320 V 80 H 136 V -320 Z`} fillRule="evenodd" fill={hair.base} clipPath="url(#crowd-scarf)" /> : null}
      {p.hair === 'turban' ? <Part d="M -124 -188 C -150 -290 -70 -330 0 -326 C 80 -330 150 -290 124 -188 C 60 -224 -60 -224 -124 -188 Z" c={hair} w={5} /> : null}
      {p.hair === 'cap' ? <g><Part d="M -114 -196 C -116 -290 -50 -306 0 -306 C 50 -306 116 -290 114 -196 Z" c={hair} w={5} /><Part d={rr(d > 0 ? -40 : -170, -210, 210, 26, 12)} c={hair} w={5} /></g> : null}
      {p.hair === 'short' ? <Part d="M -116 -150 C -128 -270 -60 -304 10 -300 C 90 -300 126 -250 114 -150 C 98 -200 60 -216 0 -216 C -60 -216 -98 -200 -116 -150 Z" c={hair} w={5} /> : null}
      {p.hair === 'curly' ? <Part d="M -118 -160 C -156 -190 -140 -240 -112 -246 C -114 -290 -60 -310 -34 -292 C -10 -322 50 -316 58 -288 C 100 -296 132 -258 116 -230 C 146 -210 138 -170 116 -160 C 96 -200 60 -214 0 -214 C -60 -214 -98 -200 -118 -160 Z" c={hair} w={5} /> : null}
      {p.hair === 'bun' || p.hair === 'grey' || p.hair === 'braids' ? <Part d="M -116 -130 C -130 -260 -60 -298 0 -296 C 70 -298 130 -250 116 -130 C 100 -180 70 -216 6 -222 C -50 -210 -96 -190 -116 -130 Z" c={hair} w={5} /> : null}
      {/* الملامح */}
      <g stroke={T(INK)} strokeWidth={9} strokeLinecap="round" fill="none">
        {eyes.map((x) => s.asleep
          ? <path key={x} d={`M ${x - 17} -142 q 17 15 34 0`} />
          : <ellipse key={x} cx={x} cy={-146} rx={7} ry={11} fill={T(INK)} strokeWidth={4} />)}
        {eyes.map((x) => <path key={`b${x}`} d={`M ${x - 19} ${s.asleep ? -176 : -186} q 19 ${s.breath ? -20 : -11} 38 0`} strokeWidth={p.hair === 'grey' ? 7 : 9} />)}
        <path d={`M ${f + 8 * d} -128 q ${12 * d} 15 ${-6 * d} 22`} strokeWidth={6} />
        {s.asleep ? <ellipse cx={f} cy={-72} rx={11} ry={13} fill={T('#8A4A48')} strokeWidth={4} />
          : s.breath ? <path d={`M ${f * 0.8 - 12} -80 h 24`} />
          : <path d={`M ${f - 24} -78 q 24 ${s.away ? 2 : 15} 48 0`} />}
      </g>
    </g>
  );
};

const Person: FC<{p: Who; s: State; frame: number; T: <V>(v: V) => V}> = ({p, s, frame, T}) => {
  const cloth = T(quiet(p.cloth));
  const skin = T(quiet(p.skin));
  const V = palette.vest;
  const calm = (h: string): string => mixHex(h, '#F3E3CC', 0.2);
  const body = T({...deep(V.body, calm), line: INK});
  const breathe = wave(frame, s.asleep ? 4.5 : 3.6, p.ph) * 3;
  const nod = s.asleep ? 16 * p.dir + wave(frame, 4.5, p.ph) * 1.6 : wave(frame, 7, p.ph) * 1.2;
  const lift = s.waving && p.k > 0.5;
  const swing = lift ? wave(frame, 1.5, p.ph) * 11 : 0;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.k})`}>
      <ellipse cx={0} cy={0} rx={150} ry={17} fill="#3A2230" opacity={0.15} />
      <g transform={`scale(${p.w} 1)`}>
        {p.robe ? null : <g>{[-1, 1].map((k) => <Part key={k} d={`M ${k * 6} -400 H ${k * 104} L ${k * 92} -20 H ${k * 18} Z`} c={T(quiet('#7B7467'))} w={5} g="right" />)}</g>}
        {[-1, 1].map((k) => <Part key={k} d={`M ${k * 14} -26 C ${k * 60} -44 ${k * 112} -34 ${k * 116} 0 H ${k * 12} Z`} c={T(quiet('#6A5548'))} w={5} />)}
        {p.robe ? <Part d="M -112 -640 C -120 -420 -140 -160 -150 -24 C -60 -8 60 -8 150 -24 C 140 -160 120 -420 112 -640 Z" c={cloth} w={5} /> : <Part d="M -112 -640 L -118 -360 H 118 L 112 -640 Z" c={cloth} w={5} />}
        {/* الذراعان */}
        {[-1, 1].map((k) => {
          const up = lift && k === p.dir;
          return (
            <g key={k} transform={`translate(${k * 116} ${-620 + breathe}) rotate(${up ? k * -(152 + swing) : k * -7})`}>
              <Part d={el(0, 268, 28, 32)} c={skin} w={5} />
              {up ? <Part d="M -10 280 C -50 300 -60 350 -44 384 C -20 366 10 372 30 390 C 44 350 34 310 10 280 Z" c={T(quiet('#FBF6EA'))} w={4.4} /> : null}
              <Part d="M -34 0 C -40 90 -36 180 -30 254 H 30 C 38 180 42 90 34 0 C 24 -28 -24 -28 -34 0 Z" c={cloth} w={5} g="right" />
            </g>
          );
        })}
        <Part d={rr(-36, -700, 72, 80, 20)} c={skin} w={5} />
        {/* سترة النجاة مقفلة */}
        <g transform={`translate(0 ${breathe * 0.6})`}>
          <Part d="M -108 -650 C -84 -672 -56 -676 -44 -676 C -36 -622 -14 -606 0 -604 C 14 -606 36 -622 44 -676 C 56 -676 84 -672 108 -650 C 134 -570 136 -450 126 -372 C 60 -356 -60 -356 -126 -372 C -136 -450 -134 -570 -108 -650 Z" c={body} w={5.4} />
          <path d="M 0 -604 V -362" stroke={T(INK)} strokeWidth={4} opacity={0.75} />
          <path d="M -128 -404 C -60 -390 60 -390 128 -404" fill="none" stroke={T(calm(V.band))} strokeWidth={15} />
          {[-540, -458].map((y) => (
            <g key={y}>
              <path d={`M -130 ${y} C -60 ${y + 12} 60 ${y + 12} 130 ${y}`} fill="none" stroke={T(calm(V.strap))} strokeWidth={17} />
              <path d={rr(-27, y - 9, 54, 36, 8)} fill={T(V.buckle)} stroke={T(INK)} strokeWidth={3.6} />
              <path d={`M 0 ${y - 3} v 24`} stroke={T(calm(V.strap))} strokeWidth={5} />
            </g>
          ))}
        </g>
      </g>
      <g transform={`translate(0 ${-660 + breathe + (s.asleep ? 16 : 0)}) rotate(${nod}) scale(${p.k < 0.5 ? 1.22 : 1})`}><Head p={p} s={s} T={T} /></g>
    </g>
  );
};

export const CrowdLayer: FC<LayerProps> = ({frame, time, flags = {}, values = {}}) => {
  if (!flags.crowd) return null;
  // المساء على الناس أخف من الحجر، فتبقى السترات واضحة.
  const T = <V,>(v: V): V => (time === 'day' ? v : deep(v, (h) => mixHex(h, dusk(h), 0.62)));
  const s: State = {asleep: !!flags.crowd_asleep, away: !!flags.crowd_look_away, breath: !!flags.crowd_hold_breath, waving: !!flags.crowd_wave};
  const dx = values.crowd_x ?? 0;
  return (
    <g transform={dx ? `translate(${dx} 0)` : undefined}>
      <clipPath id="crowd-scarf"><path d="M -128 -120 C -140 -250 -70 -300 0 -300 C 70 -300 140 -250 128 -120 C 124 -40 150 10 120 40 C 60 70 -60 70 -120 40 C -150 10 -124 -40 -128 -120 Z" /></clipPath>
      {[...FOLK].sort((a, b) => a.y - b.y).map((p) => <Person key={p.x} p={p} s={s} frame={frame} T={T} />)}
    </g>
  );
};
