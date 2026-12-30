/**
 * وعاء بلاستيكي شفاف ضيق مدرّج. الأصل منتصف القاعدة، 184×216.
 *
 * ارتفاع السطح = level + ما يزيحه المحتوى، ويُحسب هنا فلا يمكن كسر الترتيب:
 * الماء وحده < الكرة الغارقة (+21) < القارب أو الخوذة الطافيان (+34).
 * النسبة 34 ÷ 21 ≈ 1.6 (كثافة الصلصال)، والفرق كله مكبّر للوضوح.
 */
import type {FC, ReactNode} from 'react';
import {Ink, Part} from '../../characters/_rig/paint';
import {el, wave} from '../radio-studio/kit';
import type {PropDef} from '../types';
import {labColors as P} from '../workshop/colors';
import {BALL_R, BrassKey, ClayBall, ClayBoat, ClayHelmetUp} from './clay';

export type BowlContent = 'none' | 'key' | 'ball' | 'boat' | 'helmet' | 'small_ball' | 'tiny_ball';
export type WaterBowlProps = {
  frame: number;
  /** ارتفاع الماء وحده فوق القاع. 0 = فارغ. */
  level?: number;
  /** عدد العلامات الظاهرة 0..3، والكسر يُظهر التالية تدريجياً. أماكنها ثابتة عند المستويات الثلاثة. */
  marks?: number;
  content?: BowlContent;
  /** موضع المحتوى: 0 فوق الوعاء، 1 مستقر (في القاع أو طافياً). */
  drop?: number;
  /** إزاحة أفقية للمحتوى. */
  contentX?: number;
  /** قطع نقدية في القارب 0..5، والكسر يُسقط التالية من أعلى. الحافة تبقى فوق الماء حتى مع الخمس. */
  coins?: number;
  /** دوائر على السطح 0..1. */
  ripple?: number;
};

export const BOWL = {hw: 86, h: 216, floor: 10, level: 118} as const;
export const RISE: Record<BowlContent, number> = {none: 0, key: 6, ball: 21, boat: 34, helmet: 34, small_ball: 21 / 5, tiny_ball: 21 / 50};
/** غاطس القارب والخوذة. ارتفاع الجانب 48 إلى 62 فيبقى فوق الماء 13 على الأقل. */
const DRAFT = 35;
/** ما تزيده كل قطعة: القارب يغطس أكثر مما يرتفع السطح، فيُرى نازلاً. */
const COIN = {draft: 2, rise: 0.6, max: 5} as const;
const {hw, h: H, floor} = BOWL;
const ry = 10;
const SHAPES: Record<Exclude<BowlContent, 'none'>, {h: number; wl: number; node: ReactNode}> = {
  key: {h: 40, wl: 0, node: <BrassKey frame={0} />},
  ball: {h: 52, wl: 0, node: <ClayBall />},
  small_ball: {h: BALL_R.small_ball * 2, wl: 0, node: <ClayBall r={BALL_R.small_ball} />},
  tiny_ball: {h: BALL_R.tiny_ball * 2, wl: 0, node: <ClayBall r={BALL_R.tiny_ball} />},
  boat: {h: 62, wl: 55, node: <ClayBoat frame={0} />},
  helmet: {h: 56, wl: 44, node: <ClayHelmetUp />},
};
const clamp = (v: number): number => Math.max(0, Math.min(1, v));

/** ارتفاع السطح فوق القاع، وأسفل المحتوى فوق القاع. */
export const bowlState = (level: number, content: BowlContent, drop: number, coins = 0): {surface: number; bottom: number} => {
  if (content === 'none') return {surface: level, bottom: 0};
  const start = H + 24;
  const floats = content === 'boat' || content === 'helmet';
  const R = RISE[content] + coins * COIN.rise;
  const draft = DRAFT + coins * COIN.draft;
  if (floats) {
    const rest = Math.max(0, level + R - draft);
    const bottom = start + (rest - start) * drop;
    // قرب التلامس يرتفع السطح مع نزول الجسم. إن قلّ الماء جلس القارب على القاع.
    const full = R * clamp(level / Math.max(1, draft - 1));
    return {bottom, surface: level + full * clamp((rest + 14 - bottom) / 14)};
  }
  const bottom = start * (1 - drop);
  const h = SHAPES[content].h;
  let rise = 0;
  for (let i = 0; i < 8; i++) rise = R * clamp((level + rise - bottom) / h);
  return {bottom, surface: level + rise};
};

/** علامة شريط لاصق برمز: قطرة، كرة، قارب. */
const Mark: FC<{i: number; o: number}> = ({i, o}) => {
  const y = -floor - BOWL.level - [0, RISE.ball, RISE.boat][i];
  const tx = i === 1 ? hw + 50 : hw + 12;
  return (
    <g opacity={o} transform={`translate(${(1 - o) * 26} 0)`}>
      <path d={`M ${hw - 34} ${y} H ${tx + 4}`} stroke={P.tapeIcon} strokeWidth={6.6} />
      <path d={`M ${hw - 33} ${y} H ${tx + 4}`} stroke={P.tape} strokeWidth={3.8} />
      <Part d={`M ${tx} ${y} l 8 -13 h 26 v 26 h -26 Z`} c={{base: P.tape, light: P.tape, shade: P.tape, line: P.tapeIcon}} g={false} w={2.8} />
      <g transform={`translate(${tx + 20} ${y})`}>
        {i === 0 ? <path d="M 0 -9 C 4 -3 6 0 6 3 A 6 6 0 0 1 -6 3 C -6 0 -4 -3 0 -9 Z" fill={P.water} stroke={P.tapeIcon} strokeWidth={1.6} /> : null}
        {i === 1 ? <circle r={6.6} fill={P.clay.base} stroke={P.tapeIcon} strokeWidth={1.6} /> : null}
        {i === 2 ? <path d="M -10 -5 H 10 C 8 3 5 6 2 6 H -2 C -5 6 -8 3 -10 -5 Z" fill={P.clay.base} stroke={P.tapeIcon} strokeWidth={1.6} strokeLinejoin="round" /> : null}
      </g>
    </g>
  );
};

/** موزعة بالتساوي حول الوسط: ثلاث في القاع واثنتان فوقها. */
const SPOTS: [number, number][] = [[0, -49], [-23, -50], [23, -50], [-12, -55], [12, -55]];
const Coins: FC<{n: number}> = ({n}) => (
  <g>
    {SPOTS.slice(0, Math.ceil(n)).map(([x, y], i) => {
      const k = clamp((n - i) / 0.7);
      return (
        <g key={i} transform={`translate(${x} ${y - (1 - k * k) * 96})`} opacity={clamp(k * 5)}>
          <Part d="M -12 -3 V 1 C -12 6 12 6 12 1 V -3 Z" c={P.brass} g={false} w={2.8} />
          <Part d={el(0, -3, 12, 4.4)} c={{...P.brass, base: P.brass.light}} g={false} w={2.8} />
        </g>
      );
    })}
  </g>
);

export const WaterBowl: FC<WaterBowlProps> = ({frame, level = BOWL.level, marks = 0, content = 'none', drop = 1, contentX = 0, ripple = 0, coins = 0}) => {
  const paid = content === 'boat' ? Math.max(0, Math.min(COIN.max, coins)) : 0;
  // القطعة تسقط في 70% من الخطوة، ثم ينزل القارب تحتها.
  const weight = Math.floor(paid) + clamp((paid % 1 - 0.7) / 0.3);
  const {surface, bottom} = bowlState(level, content, drop, weight);
  const wet = surface > 1;
  const y = -floor - surface;
  const shape = content === 'none' ? null : SHAPES[content];
  const floating = !!shape?.wl && wet && bottom < surface && surface - bottom < shape.h;
  const bob = floating ? wave(frame, 3.2) * 0.8 : 0;
  const wl = floating && shape ? shape.wl + weight * 0.7 : 0;
  const inner = `M ${-hw + 3} ${y} V ${-floor - 16} Q ${-hw + 3} ${-floor + 6} ${-hw + 26} ${-floor + 6} H ${hw - 26} Q ${hw - 3} ${-floor + 6} ${hw - 3} ${-floor - 16} V ${y}`;
  const hole = wl ? `L ${wl + contentX} ${y} Q ${contentX} ${y + 13} ${contentX - wl} ${y} L ${-hw + 3} ${y} Z` : 'Z';
  const body = `M ${-hw} ${-H} V ${-24} Q ${-hw} 0 ${-hw + 26} 0 H ${hw - 26} Q ${hw} 0 ${hw} -24 V ${-H} Z`;
  const thing = shape ? <g transform={`translate(${contentX} ${-floor - bottom + bob})`}>{shape.node}{paid > 0 ? <Coins n={paid} /> : null}</g> : null;
  const above = bottom > H - 12;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={hw + 6} ry={9} fill="#33252B" opacity={0.14} />
      <path d={body} fill={P.plastic} opacity={0.42} />
      <path d={el(0, -H, hw, ry)} fill={P.plastic} opacity={0.4} />
      {wet ? <path d={`${inner} Z`} fill={P.water} opacity={0.42} /> : null}
      {wet ? <ellipse cx={0} cy={y} rx={hw - 3} ry={ry} fill={P.waterTop} opacity={0.95} /> : null}
      {wet && ripple > 0 ? [0, 0.33, 0.66].map((ph) => {
        const k = (frame / 24 / 1.4 + ph) % 1;
        return <ellipse key={ph} cx={contentX} cy={y} rx={(hw - 8) * k} ry={ry * 0.92 * k} fill="none" stroke={P.waterLine} strokeWidth={2.4} opacity={ripple * (1 - k)} />;
      }) : null}
      {above ? null : thing}
      {wet ? <path d={`${inner} ${hole}`} fill={P.water} opacity={0.36} /> : null}
      {wl ? <path d={`M ${contentX - wl} ${y} Q ${contentX} ${y + 13} ${contentX + wl} ${y}`} fill="none" stroke={P.waterLine} strokeWidth={2.6} strokeLinecap="round" /> : null}
      {wet ? <path d={`M ${-hw + 3} ${y} A ${hw - 3} ${ry} 0 0 0 ${hw - 3} ${y}`} fill="none" stroke={P.waterLine} strokeWidth={3} opacity={0.95} /> : null}
      {/* تدريج بلا أرقام */}
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-hw + 9} ${-floor - 20 - i * 20} h ${i % 2 ? 20 : 12}`} stroke={P.rim} strokeWidth={2.4} strokeLinecap="round" />)}
      <path d={`M ${hw - 14} ${-H + 26} V -44`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      <Ink d={`M ${-hw} ${-H} V -24 Q ${-hw} 0 ${-hw + 26} 0 H ${hw - 26} Q ${hw} 0 ${hw} -24 V ${-H}`} c={P.rim} w={5} />
      <Ink d={el(0, -H, hw + 4, ry + 1)} c={P.rim} w={6} />
      {[0, 1, 2].map((i) => (marks > i ? <Mark key={i} i={i} o={clamp(marks - i)} /> : null))}
      {above ? thing : null}
    </g>
  );
};

/** values.content: 0 لا شيء، 1 مفتاح، 2 كرة، 3 قارب، 4 كرة صغيرة، 5 كرة بحجم حمّصة، 6 خوذة. */
const CONTENT: NonNullable<WaterBowlProps['content']>[] = ['none', 'key', 'ball', 'boat', 'small_ball', 'tiny_ball', 'helmet'];
const Default: FC<{frame: number; secondary?: number; values?: Record<string, number>}> = ({frame, values: v = {}}) => (
  <WaterBowl frame={frame} level={v.level} marks={v.marks} content={CONTENT[Math.round(v.content ?? 0)] ?? 'none'} drop={v.drop} contentX={v.content_x} ripple={v.ripple} coins={v.coins} />
);
export const waterBowl: PropDef = {id: 'water_bowl', Component: Default};
