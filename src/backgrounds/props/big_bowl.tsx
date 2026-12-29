/**
 * نموذج العبّارة من الصلصال وصناديقه، والوعاء الكبير الشفاف. الأصل منتصف القاعدة. 1 سم = 13 وحدة.
 *
 * الأرقام من research.md: صندوق مستطيل 20×10×8 سم وزنه 400 غ، وكل صندوق حمولة 100 غ، فالغاطس بالسم = 2 + العدد ÷ 2.
 * ارتفاع السطح محسوب من الماء المُزاح: وزن النموذج وهو طافٍ، وحجم مادته وحدها (الكثافة 1.7) بعد الغرق. فينخفض السطح عند الغرق بلا تدخل.
 */
import type {FC} from 'react';
import {Ink, Part} from '../../characters/_rig/paint';
import {el, rr, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {labColors as P} from '../workshop/colors';

const U = 13;
export const MODEL = {w: 260, h: 104, zf: 14} as const;
export const BIG = {hw: 208, h: 232, floor: 12, water: 156, ry: 29} as const;
const AREA = Math.PI * 16 * 10;
const DENSITY = 1.7;
const clamp = (v: number): number => Math.max(0, Math.min(1, v));

export const draftOf = (boxes: number): number => (2 + Math.min(12, Math.max(0, boxes)) / 2) * U;
/** ارتفاع السطح وأسفل النموذج فوق القاع، بالوحدات. */
export const modelState = (boxes: number, sunk: number, water: number = BIG.water): {surface: number; bottom: number} => {
  const grams = 400 + 100 * boxes;
  const up = (grams / AREA) * U;
  const down = (grams / DENSITY / AREA) * U;
  const start = Math.max(0, water + up - draftOf(boxes));
  return {surface: water + up + (down - up) * clamp(sunk / 0.4), bottom: start * (1 - Math.pow(clamp(sunk), 1.3))};
};

/** ترتيب متوازن: كل صندوقين متقابلان حول الوسط. [العمود، خلفي؟] */
const SLOTS: [number, boolean][] = [[0, true], [5, false], [2, true], [3, false], [4, true], [1, false], [0, false], [5, true], [2, false], [3, true], [4, false], [1, true]];

const Box: FC<{alt: boolean}> = ({alt}) => {
  const c = alt ? P.boxB : P.boxA;
  return (
    <g>
      <Part d={rr(-18, -36, 36, 36, 3)} c={c} w={3.2} g={false}><path d="M -18 -20 H 18" stroke={c.shade} strokeWidth={5} /></Part>
      <Part d="M -18 -36 L -14 -43 H 14 L 18 -36 Z" c={{...c, base: c.light}} g={false} w={3} />
    </g>
  );
};
export const ClayBox: FC<{frame: number; secondary?: number}> = () => <Box alt={false} />;
/** كومة الصناديق الباقية على الطاولة. */
export const ClayBoxes: FC<{count?: number}> = ({count = 12}) => (
  <g>{Array.from({length: Math.round(count)}, (_, i) => {
    const row = i < 5 ? 0 : i < 9 ? 1 : 2;
    const k = i - [0, 5, 9][row];
    return <g key={i} transform={`translate(${(k - (4 - row) / 2) * 40} ${-row * 37})`}><Box alt={i % 2 === 1} /></g>;
  })}</g>
);

export type ClayModelProps = {frame: number; /** 0..12، والكسر صندوق في طريقه إلى مكانه. */ boxes?: number; /** الخط الأحمر: 0..1 مقدار ما رُسم منه. */ line?: number | boolean; /** داخله ماء. */ flooded?: number};
export const ClayModel: FC<ClayModelProps> = ({boxes = 0, line = 0, flooded = 0}) => {
  const {w, h, zf} = MODEL;
  const x = w / 2;
  const drawn = clamp(Number(line));
  const full = Math.floor(boxes + 1e-6);
  const frac = boxes - full;
  const items = SLOTS.slice(0, Math.min(12, full + (frac > 0.001 ? 1 : 0))).map(([col, back], i) => ({
    col, back, i, lift: i === full ? 70 * Math.pow(1 - clamp(frac / 0.4), 2) : 0,
  }));
  const place = (b: (typeof items)[number]) => (
    <g key={b.i} transform={`translate(${(b.col - 2.5) * 40} ${-h + (b.back ? -17 : 5) + 4 - b.lift})`}><Box alt={(b.col + (b.back ? 1 : 0)) % 2 === 1} /></g>
  );
  // الحافة السفلى للخط عند غاطس 5 سم: مع ستة صناديق يلامسه الماء من أسفله.
  const ly = zf - 5 * U - 3.2;
  return (
    <g>
      <Part d={`M ${-x + 8} ${-h - zf} H ${x - 8} L ${x} ${-h + zf} H ${-x} Z`} c={P.model} w={4.4} g={false} />
      <Part d={`M ${-x + 18} ${-h - zf + 6} H ${x - 18} L ${x - 12} ${-h + zf} H ${-x + 12} Z`} c={P.modelIn} w={3.4} g={false}>
        {flooded > 0 ? <rect x={-x} y={-h - zf} width={w} height={40} fill={P.water} opacity={0.8 * flooded} /> : null}
      </Part>
      {items.filter((b) => b.back).map(place)}
      {items.filter((b) => !b.back).map(place)}
      <Part d={`M ${-x} ${-h + zf} H ${x} V ${zf - 10} Q ${x} ${zf} ${x - 10} ${zf} H ${-x + 10} Q ${-x} ${zf} ${-x} ${zf - 10} Z`} c={P.model} w={4.6}>
        {/* علامة كل سنتيمتر */}
        {[1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={`M ${x - 26} ${zf - k * U} h 16`} stroke={P.modelIn.base} strokeWidth={2.4} strokeLinecap="round" />)}
        {drawn > 0 ? <path d={`M ${-x + 4} ${ly} H ${-x + 4 + (w - 40) * drawn}`} stroke={P.red} strokeWidth={6.4} strokeLinecap={drawn < 1 ? 'round' : 'butt'} /> : null}
      </Part>
      <Part d={rr(-x - 3, -h + zf - 5, w + 6, 11, 5)} c={P.model} w={4} g={false} />
    </g>
  );
};

export type BigBowlProps = {frame: number; boxes?: number; /** 0 طافٍ، 1 مستقر في القاع. */ sunk?: number; line?: number | boolean; /** النموذج في الوعاء. */ model?: boolean; /** ارتفاع الماء وحده. 0 = فارغ. */ water?: number; ripple?: number};
export const BigBowl: FC<BigBowlProps> = ({frame, boxes = 0, sunk = 0, line = 0, model = true, water = BIG.water, ripple = 0}) => {
  const {hw, h: H, floor, ry} = BIG;
  const {zf, h: mh, w} = MODEL;
  const st = model ? modelState(boxes, sunk, water) : {surface: water, bottom: 0};
  const wet = water > 1;
  const y = -floor - st.surface;
  const bob = model && sunk === 0 && boxes < 11.5 ? wave(frame, 3.6) * 0.7 : 0;
  const under = !model || sunk > 0.03;
  const x = w / 2 + 2;
  const inner = `M ${-hw + 3} ${y} V ${-floor - 12} Q ${-hw + 3} ${-floor + 20} ${-hw + 50} ${-floor + 24} Q 0 ${-floor + 36} ${hw - 50} ${-floor + 24} Q ${hw - 3} ${-floor + 20} ${hw - 3} ${-floor - 12} V ${y}`;
  const hole = under ? 'Z' : `H ${x} V ${y + zf} H ${-x} V ${y} Z`;
  const side = `M ${-hw} ${-H} V -24 Q ${-hw} 10 ${-hw + 50} 16 Q 0 30 ${hw - 50} 16 Q ${hw} 10 ${hw} -24 V ${-H}`;
  const pour = sunk > 0 && sunk < 0.4 ? Math.sin((sunk / 0.4) * Math.PI) : 0;
  return (
    <g>
      <ellipse cx={0} cy={8} rx={hw + 8} ry={24} fill="#33252B" opacity={0.14} />
      <path d={`${side} Z`} fill={P.plastic} opacity={0.42} />
      <path d={el(0, -H, hw, ry)} fill={P.plastic} opacity={0.4} />
      <path d={`M ${-hw} ${-H} A ${hw} ${ry} 0 0 1 ${hw} ${-H}`} fill="none" stroke={P.rim} strokeWidth={3} />
      {wet ? <path d={`${inner} Z`} fill={P.water} opacity={0.42} /> : null}
      {wet ? <ellipse cx={0} cy={y} rx={hw - 3} ry={ry} fill={P.waterTop} opacity={0.95} /> : null}
      {wet && ripple > 0 ? [0, 0.33, 0.66].map((ph) => {
        const k = (frame / 24 / 1.6 + ph) % 1;
        return <ellipse key={ph} cx={0} cy={y} rx={130 + (hw - 136) * k} ry={16 + (ry - 17) * k} fill="none" stroke={P.waterLine} strokeWidth={3} opacity={ripple * (1 - k)} />;
      }) : null}
      {model ? <g transform={`translate(0 ${-floor - st.bottom + bob})`}><ClayModel frame={frame} boxes={boxes} line={line} flooded={clamp(sunk / 0.3)} /></g> : null}
      {wet ? <path d={`${inner} ${hole}`} fill={P.water} opacity={0.36} /> : null}
      {wet && !under ? <path d={`M ${-x} ${y + zf} H ${x}`} stroke={P.waterLine} strokeWidth={3} strokeLinecap="round" /> : null}
      {pour > 0 ? [-0.55, 0.1, 0.6].map((k) => <path key={k} d={`M ${k * 130 - 30} ${-floor - st.bottom - mh + zf + 8} q 26 ${-30 * pour} 52 -6 q 6 10 -4 20 h -40 Z`} fill={P.waterTop} opacity={pour} />) : null}
      {/* فقاعات أثناء الغرق */}
      {sunk > 0.1 && sunk < 1 ? Array.from({length: 7}, (_, i) => {
        const k = (frame / 24 / 1.1 + i / 7) % 1;
        const from = -floor - st.bottom - mh;
        return from > y ? <circle key={i} cx={-96 + i * 32} cy={from + (y - from) * k} r={4 + (i % 3) * 2} fill={P.waterLine} opacity={0.8} /> : null;
      }) : null}
      {wet ? <path d={`M ${-hw + 3} ${y} A ${hw - 3} ${ry} 0 0 0 ${hw - 3} ${y}`} fill="none" stroke={P.waterLine} strokeWidth={3} opacity={0.8} /> : null}
      <path d={`M ${hw - 20} ${-H + 44} V -60`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      <Ink d={side} c={P.rim} w={5} />
      <Ink d={el(0, -H, hw + 4, ry + 1)} c={P.rim} w={6} />
    </g>
  );
};

const Bowl: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values: v = {}}) => (
  <BigBowl frame={frame} boxes={v.boxes} sunk={v.sunk} line={v.line} model={(v.model ?? 1) > 0.5} water={v.water} ripple={v.ripple} />
);
const Model: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values: v = {}}) => <ClayModel frame={frame} boxes={v.boxes} line={v.line} />;
const Boxes: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({values: v = {}}) => <ClayBoxes count={v.count} />;
export const bigBowl: PropDef = {id: 'big_bowl', Component: Bowl};
export const clayModel: PropDef = {id: 'clay_model', Component: Model};
export const clayBoxes: PropDef = {id: 'clay_boxes', Component: Boxes};
export const clayBox: PropDef = {id: 'clay_box', Component: ClayBox};
