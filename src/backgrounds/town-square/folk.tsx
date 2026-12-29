/**
 * أهالي رَجْع في الساحة، بلا سترات نجاة. الوجوه والملابس هي وجوه المرسى نفسها (lake-dock/crowd.tsx لا يصدّرها فنُسخت).
 * الأعلام: crowd مجموعة، وcrowd_queue طابور أمام المخبز (يغني عن crowd)، وcrowd_turn يدير الجميع نحو المخبز.
 * القيم: crowd_whisper 0..1 ينقل الهمس عبر ستة أشخاص، وcrowd_sniff 0..8 يمر بالشم على الطابور، وcrowd_x إزاحة.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {mix as mixHex, soft} from '../../characters/colors/tone';
import type {RichTone} from '../../characters/palette';
import {deep, dusk} from '../colors';
import {el, rr, wave} from '../radio-studio/kit';
import type {LayerProps} from '../types';

type Hair = 'scarf' | 'turban' | 'cap' | 'short' | 'curly' | 'bun' | 'grey' | 'braids';
type Who = {id: number; x: number; y: number; k: number; w: number; skin: string; cloth: string; trim: string; hair: Hair; hairC: string; robe: boolean; beard?: string; dir: 1 | -1; ph: number; q: [number, number]};

/** بترتيب سلسلة الهمس من اليسار. q موضعه في الطابور. */
const FOLK: Who[] = [
  {id: 0, x: 1170, y: 1296, k: 0.68, w: 1.06, skin: '#D9A074', cloth: '#7F8F6C', trim: '#C9B68A', hair: 'turban', hairC: '#E8DCC0', robe: true, beard: '#D8D2C6', dir: 1, ph: 0, q: [1220, 1372]},
  {id: 1, x: 1326, y: 1272, k: 0.66, w: 1, skin: '#E3B288', cloth: '#8C7391', trim: '#A9BFC0', hair: 'scarf', hairC: '#A9BFC0', robe: true, dir: 1, ph: 0.2, q: [1430, 1356]},
  {id: 2, x: 1466, y: 1322, k: 0.46, w: 1.05, skin: '#B57E54', cloth: '#6D8B92', trim: '#D8C08A', hair: 'curly', hairC: '#3B2C2A', robe: false, dir: 1, ph: 0.45, q: [1610, 1376]},
  {id: 3, x: 1610, y: 1276, k: 0.71, w: 0.96, skin: '#A56F49', cloth: '#B08A5A', trim: '#6E6A5C', hair: 'cap', hairC: '#6E6A5C', robe: false, beard: '#3B2C2A', dir: -1, ph: 0.6, q: [1800, 1354]},
  {id: 4, x: 1762, y: 1314, k: 0.62, w: 1.12, skin: '#E9BE98', cloth: '#A9736A', trim: '#E6D3B4', hair: 'grey', hairC: '#CFCBC4', robe: true, dir: -1, ph: 0.8, q: [2020, 1372]},
  {id: 5, x: 1914, y: 1290, k: 0.67, w: 0.94, skin: '#C48A5E', cloth: '#5F7F86', trim: '#CFA777', hair: 'bun', hairC: '#54382F', robe: true, dir: -1, ph: 0.33, q: [2235, 1356]},
  {id: 6, x: 2476, y: 1300, k: 0.7, w: 1.02, skin: '#DDA77C', cloth: '#7A7F93', trim: '#4F5568', hair: 'short', hairC: '#4A3630', robe: false, beard: '#4A3630', dir: -1, ph: 0.5, q: [2450, 1370]},
  {id: 7, x: 2620, y: 1336, k: 0.48, w: 1, skin: '#E5B48C', cloth: '#C2A060', trim: '#A9645A', hair: 'braids', hairC: '#6B4430', robe: true, dir: -1, ph: 0.1, q: [2640, 1384]},
];
const CHAIN = 6;

const INK = '#5A4642';
const quiet = (hex: string): RichTone => soft(hex, hex, '#3A2E2E', '#FFF6E4');

/** talk وbrow وhush وlean من 0 إلى 1. hush: يد عند الفم. */
type State = {shut: boolean; talk: number; brow: number; hush: number; lean: number};

const Head: FC<{p: Who; dir: number; s: State; T: <V>(v: V) => V}> = ({p, dir, s, T}) => {
  const skin = T(quiet(p.skin));
  const hair = T(quiet(p.hairC));
  const d = dir;
  /** انزياح الملامح نحو جهة النظر. عند إدارة الوجه يكاد يصير جانبياً. */
  const f = 26 * d;
  const cover = p.hair === 'scarf' || p.hair === 'turban';
  const eyes: number[] = [f - 38, f + 38];
  return (
    <g>
      {p.hair === 'scarf' ? <Part d="M -128 -120 C -140 -250 -70 -300 0 -300 C 70 -300 140 -250 128 -120 C 124 -40 150 10 120 40 C 60 70 -60 70 -120 40 C -150 10 -124 -40 -128 -120 Z" c={hair} w={5} /> : null}
      {p.hair === 'bun' ? <Part d={el(-d * 66, -286, 52, 46)} c={hair} w={5} /> : null}
      {p.hair === 'braids' ? [-1, 1].map((k) => <Part key={k} d={`M ${k * 96} -150 C ${k * 150} -120 ${k * 140} -40 ${k * 122} 20 C ${k * 104} 24 ${k * 96} 0 ${k * 92} -60 Z`} c={hair} w={5} />) : null}
      {cover ? null : <Part d={el(-d * 106, -128, 24, 30)} c={skin} w={5} />}
      <Part d="M -108 -160 C -108 -240 -60 -274 0 -274 C 60 -274 108 -240 108 -160 C 110 -70 66 -20 0 -20 C -66 -20 -110 -70 -108 -160 Z" c={skin} w={5} />
      {p.beard ? <Part d={`M -106 -120 C -84 -96 ${f - 50} -104 ${f} -104 C ${f + 50} -104 84 -96 106 -120 C 108 -30 60 22 ${f * 0.6} 24 C -60 22 -108 -30 -106 -120 Z`} c={T(quiet(p.beard))} w={5} /> : null}
      {/* شعر أو غطاء */}
      {p.hair === 'scarf' ? <path d={`M ${f * 0.5} -262 C ${f * 0.5 + 120} -262 ${f * 0.5 + 122} -20 ${f * 0.5} -16 C ${f * 0.5 - 122} -20 ${f * 0.5 - 120} -262 ${f * 0.5} -262 Z M -136 -320 V 80 H 136 V -320 Z`} fillRule="evenodd" fill={hair.base} clipPath="url(#folk-scarf)" /> : null}
      {p.hair === 'turban' ? <Part d="M -124 -188 C -150 -290 -70 -330 0 -326 C 80 -330 150 -290 124 -188 C 60 -224 -60 -224 -124 -188 Z" c={hair} w={5} /> : null}
      {p.hair === 'cap' ? <g><Part d="M -114 -196 C -116 -290 -50 -306 0 -306 C 50 -306 116 -290 114 -196 Z" c={hair} w={5} /><Part d={rr(d > 0 ? -40 : -170, -210, 210, 26, 12)} c={hair} w={5} /></g> : null}
      {p.hair === 'short' ? <Part d="M -116 -150 C -128 -270 -60 -304 10 -300 C 90 -300 126 -250 114 -150 C 98 -200 60 -216 0 -216 C -60 -216 -98 -200 -116 -150 Z" c={hair} w={5} /> : null}
      {p.hair === 'curly' ? <Part d="M -118 -160 C -156 -190 -140 -240 -112 -246 C -114 -290 -60 -310 -34 -292 C -10 -322 50 -316 58 -288 C 100 -296 132 -258 116 -230 C 146 -210 138 -170 116 -160 C 96 -200 60 -214 0 -214 C -60 -214 -98 -200 -118 -160 Z" c={hair} w={5} /> : null}
      {p.hair === 'bun' || p.hair === 'grey' || p.hair === 'braids' ? <Part d="M -116 -130 C -130 -260 -60 -298 0 -296 C 70 -298 130 -250 116 -130 C 100 -180 70 -216 6 -222 C -50 -210 -96 -190 -116 -130 Z" c={hair} w={5} /> : null}
      {/* الملامح */}
      <g stroke={T(INK)} strokeWidth={9} strokeLinecap="round" fill="none">
        {eyes.map((x) => s.shut
          ? <path key={x} d={`M ${x - 17} -142 q 17 15 34 0`} />
          : <ellipse key={x} cx={x} cy={-146} rx={7} ry={11} fill={T(INK)} strokeWidth={4} />)}
        {eyes.map((x) => <path key={`b${x}`} d={`M ${x - 19} ${-186 - s.brow * 16} q 19 ${-11 - s.brow * 6} 38 0`} strokeWidth={p.hair === 'grey' ? 7 : 9} />)}
        <path d={`M ${f + 8 * d} -128 q ${12 * d} 15 ${-6 * d} 22`} strokeWidth={6} />
        {s.talk > 0.3 ? <ellipse cx={f} cy={-70} rx={13} ry={6 + s.talk * 9} fill={T('#8A4A48')} strokeWidth={4} /> : <path d={`M ${f - 24} -78 q 24 15 48 0`} />}
      </g>
    </g>
  );
};

/** ذراع مثنية إلى جانب الفم. */
const HushArm: FC<{d: number; cloth: RichTone; skin: RichTone; k: number}> = ({d, cloth, skin, k}) => {
  const [hx, hy] = [d * (150 - 30 * k), -430 - 300 * k];
  const arm = `M ${d * 108} -604 Q ${d * 210} ${-430 - 70 * k} ${hx} ${hy + 40}`;
  return (
    <g>
      <g fill="none" strokeLinecap="round"><path d={arm} stroke={cloth.line} strokeWidth={66} /><path d={arm} stroke={cloth.base} strokeWidth={60} /></g>
      <Part d={el(hx, hy, 26, 38)} c={skin} w={5} />
    </g>
  );
};

const Person: FC<{p: Who; at: [number, number]; dir: 1 | -1; s: State; frame: number; T: <V>(v: V) => V}> = ({p, at, dir, s, frame, T}) => {
  const cloth = T(quiet(p.cloth));
  const skin = T(quiet(p.skin));
  const trim = T(quiet(p.trim));
  const breathe = wave(frame, 3.6, p.ph) * 3;
  const hushing = s.hush > 0.03;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${p.k})`}>
      <ellipse cx={0} cy={0} rx={150} ry={17} fill="#3A2230" opacity={0.15} />
      <g transform={`rotate(${dir * s.lean * 7})`}>
        <g transform={`scale(${p.w} 1)`}>
          {p.robe ? null : <g>{[-1, 1].map((k) => <Part key={k} d={`M ${k * 6} -400 H ${k * 104} L ${k * 92} -20 H ${k * 18} Z`} c={T(quiet('#7B7467'))} w={5} g="right" />)}</g>}
          {[-1, 1].map((k) => <Part key={k} d={`M ${k * 14} -26 C ${k * 60} -44 ${k * 112} -34 ${k * 116} 0 H ${k * 12} Z`} c={T(quiet('#6A5548'))} w={5} />)}
          <Part d={rr(-36, -700, 72, 80, 20)} c={skin} w={5} />
          {p.robe
            ? <Part d="M -112 -640 C -84 -664 -56 -670 -40 -670 C -24 -640 24 -640 40 -670 C 56 -670 84 -664 112 -640 C 122 -420 140 -160 150 -24 C 60 -8 -60 -8 -150 -24 C -140 -160 -122 -420 -112 -640 Z" c={cloth} w={5}>
                <path d="M -126 -430 C -50 -412 50 -412 126 -430 V -388 C 50 -370 -50 -370 -126 -388 Z" fill={trim.base} />
                <path d="M -170 -62 C -60 -44 60 -44 170 -62" fill="none" stroke={trim.base} strokeWidth={13} />
              </Part>
            : <Part d="M -112 -640 C -84 -664 -56 -670 -40 -670 C -24 -640 24 -640 40 -670 C 56 -670 84 -664 112 -640 C 122 -540 124 -440 122 -330 C 60 -316 -60 -316 -122 -330 C -124 -440 -122 -540 -112 -640 Z" c={cloth} w={5}>
                <path d="M -52 -690 L -40 -310 H -140 V -690 Z M 52 -690 L 40 -310 H 140 V -690 Z" fill={trim.base} />
              </Part>}
          {[-1, 1].map((k) => (hushing && k === dir ? null : (
            <g key={k} transform={`translate(${k * 116} ${-620 + breathe}) rotate(${k * -7})`}>
              <Part d={el(0, 268, 28, 32)} c={skin} w={5} />
              <Part d="M -34 0 C -40 90 -36 180 -30 254 H 30 C 38 180 42 90 34 0 C 24 -28 -24 -28 -34 0 Z" c={cloth} w={5} g="right" />
            </g>
          )))}
        </g>
        <g transform={`translate(0 ${-660 + breathe}) rotate(${wave(frame, 7, p.ph) * 1.2 + dir * s.lean * 9}) scale(${p.k < 0.5 ? 1.22 : 1})`}><Head p={p} dir={dir} s={s} T={T} /></g>
        {hushing ? <HushArm d={dir} cloth={cloth} skin={skin} k={s.hush} /> : null}
      </g>
    </g>
  );
};

const bump = (v: number): number => { const k = Math.max(0, 1 - Math.abs(v)); return k * k * (3 - 2 * k); };

export const FolkLayer: FC<LayerProps> = ({frame, time, flags = {}, values = {}}) => {
  const queue = !!flags.crowd_queue;
  if (!queue && !flags.crowd) return null;
  const T = <V,>(v: V): V => (time === 'day' ? v : deep(v, (h) => mixHex(h, dusk(h), 0.62)));
  const whisper = Math.max(0, Math.min(1, values.crowd_whisper ?? 0));
  /** حلقة الهمس الحالية: الشخص i يهمس إلى i+1 حول t = i + 0.5. */
  const t = whisper * (CHAIN - 1);
  /** الهامس يُرسم أمام جيرانه كي لا تختفي يده، إلا قبل الطفل (id 2) فيغطيه. */
  const rank = (p: Who): number => p.y + (whisper > 0 && whisper < 1 && p.id !== 1 && p.id === Math.min(CHAIN - 2, Math.floor(t)) ? 1000 : 0);
  const sniff = values.crowd_sniff ?? 0;
  return (
    <g transform={values.crowd_x ? `translate(${values.crowd_x} 0)` : undefined}>
      <clipPath id="folk-scarf"><path d="M -128 -120 C -140 -250 -70 -300 0 -300 C 70 -300 140 -250 128 -120 C 124 -40 150 10 120 40 C 60 70 -60 70 -120 40 C -150 10 -124 -40 -128 -120 Z" /></clipPath>
      {[...FOLK].sort((a, b) => (queue ? a.q[1] - b.q[1] : rank(a) - rank(b))).map((p) => {
        const live = !queue && whisper > 0 && whisper < 1;
        const tell = live && p.id < CHAIN - 1 ? bump((t - p.id - 0.5) * 1.7) : 0;
        const hear = live && p.id > 0 && p.id < CHAIN ? bump((t - p.id + 0.5) * 1.7) : 0;
        const smell = queue ? bump((sniff - p.id - 0.5) * 1.5) : 0;
        const knows = !queue && whisper > 0 && (p.id < CHAIN ? t > p.id - 0.4 : whisper >= 1);
        const dir: 1 | -1 = queue || flags.crowd_turn ? -1 : tell > 0.05 ? 1 : hear > 0.05 ? -1 : p.dir;
        const s: State = {
          shut: smell > 0.45 || (frame + 20 + p.id * 13) % 110 < 4, hush: tell, brow: Math.max(hear, knows ? 0.7 : 0),
          talk: tell > 0.4 ? 0.5 + 0.5 * wave(frame, 0.42) : hear > 0.6 ? 0.6 : 0, lean: Math.max(tell, hear * 0.4, smell * 0.8),
        };
        return <Person key={p.id} p={p} at={queue ? p.q : [p.x, p.y]} dir={dir} s={s} frame={frame} T={T} />;
      })}
    </g>
  );
};
