import type {FC, ReactNode} from 'react';
import type {Tone} from '../palette';
import type {Attachment, AttachSlot, Pose, Pt} from '../types';

/** سماكة الخط الخارجي عند ارتفاع 900 وحدة. */
export const SW = 6;

/** معرّف ثابت مشتق من المسار: التعريفات المكررة متطابقة فلا تتعارض بين النسخ. */
export const hashId = (s: string): string => {
  let h = 5381;
  let k = 52711;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h = (h * 33) ^ c;
    k = (k * 31) ^ c;
  }
  return `w${(h >>> 0).toString(36)}${(k >>> 0).toString(36)}`;
};

/** يدور حول محور at، والمحتوى بإحداثيات الشخصية نفسها. */
export const Turn: FC<{at: Pt; a?: number; children?: ReactNode}> = ({at, a = 0, children}) => (
  <g transform={a ? `rotate(${a} ${at[0]} ${at[1]})` : undefined}>{children}</g>
);

/** مفصل متداخل: أصل المحتوى هو نقطة المفصل. */
export const Joint: FC<{x: number; y: number; a?: number; children?: ReactNode}> = ({x, y, a = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>{children}</g>
);

export const Clip: FC<{d: string; children?: ReactNode}> = ({d, children}) => {
  const id = hashId(d);
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

type ShapeProps = {
  d: string;
  c: Tone;
  /** إزاحة منطقة الضوء عن الشكل: ما يبقى مكشوفاً هو الظل. */
  sx?: number;
  sy?: number;
  sw?: number;
  /** مسار ظل مرسوم يدوياً بدل الإزاحة. */
  shadeD?: string;
  /** مسار خط خارجي بديل (مفتوح مثلاً). */
  lineD?: string;
  /** تفاصيل داخلية مقصوصة على حدود الشكل. */
  children?: ReactNode;
};

/** قطعة ورق: تعبئة + ظل مسطح واحد + خط خارجي. */
export const Shape: FC<ShapeProps> = ({d, c, sx = -10, sy = -6, sw = SW, shadeD, lineD, children}) => (
  <g>
    <Clip d={d}>
      <path d={d} fill={shadeD ? c.base : c.shade} />
      {shadeD ? <path d={shadeD} fill={c.shade} /> : <path d={d} fill={c.base} transform={`translate(${sx} ${sy})`} />}
      {children}
    </Clip>
    {sw > 0 ? (
      <path d={lineD ?? d} fill="none" stroke={c.line} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    ) : null}
  </g>
);

export const Line: FC<{d: string; stroke: string; w?: number; o?: number}> = ({d, stroke, w = 4, o}) => (
  <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

type SegOpts = {flat?: boolean; bl?: number; br?: number};

/** مقطع طرف مستدق من (0,0) إلى (0,len) بنهايات دائرية هي دوائر التداخل عند المفاصل. */
export const segPath = (len: number, r0: number, r1: number, {flat, bl = 0, br = 0}: SegOpts = {}): string => {
  const end = flat
    ? `C ${-r1 * 0.5} ${len + r1 * 0.28} ${r1 * 0.5} ${len + r1 * 0.28} ${r1} ${len}`
    : `A ${r1} ${r1} 0 0 0 ${r1} ${len}`;
  return (
    `M ${-r0} 0 C ${-r0 - bl} ${len * 0.35} ${-r1 - bl} ${len * 0.65} ${-r1} ${len} ${end} ` +
    `C ${r1 + br} ${len * 0.65} ${r0 + br} ${len * 0.35} ${r0} 0 A ${r0} ${r0} 0 0 0 ${-r0} 0 Z`
  );
};

/**
 * ظل المقطع: شريط على الحافة البعيدة عن الضوء (الضوء من أعلى اليسار).
 * عرضه يتبع زاوية الطرف على الشاشة، فينتقل بسلاسة من حافة إلى أخرى حين يدور الطرف.
 */
const segShade = (len: number, r0: number, r1: number, w: number, a: number, {bl = 0, br = 0}: SegOpts = {}): string => {
  const q = (a * Math.PI) / 180;
  const k = Math.max(-1, Math.min(1, (Math.cos(q) * 0.5 + Math.sin(q) * 0.86) * 2));
  const s = k >= 0 ? 1 : -1;
  const v = w * Math.abs(k);
  const g = s > 0 ? br : bl;
  return `M ${s * (r0 - v)} ${-r0 * 2} L ${s * (r0 - v)} 0 C ${s * (r0 + g - v)} ${len * 0.35} ${s * (r1 + g - v)} ${len * 0.65} ${s * (r1 - v)} ${len} L ${s * (r1 - v)} ${len + r1 * 2} L ${s * 200} ${len + r1 * 2} L ${s * 200} ${-r0 * 2} Z`;
};

/** الخط الخارجي للمقطع الأول مع فتحة عند الكتف، كي يلتحم الكم بالجذع. */
const openSeg = (len: number, r0: number, r1: number, inner: 1 | -1 | 0, {bl = 0, br = 0}: SegOpts): string => {
  const left = `C ${-r0 - bl} ${len * 0.35} ${-r1 - bl} ${len * 0.65} ${-r1} ${len}`;
  const right = `C ${r0 + br} ${len * 0.35} ${r1 + br} ${len * 0.65} ${r1} ${len}`;
  const k = Math.SQRT1_2 * r0;
  if (inner === 1) return `M ${k * 0.6} ${-k * 1.28} A ${r0} ${r0} 0 0 0 ${-r0} 0 ${left} M ${r0} ${r0 * 0.5} ${right}`;
  if (inner === -1) return `M ${-k * 0.6} ${-k * 1.28} A ${r0} ${r0} 0 0 1 ${r0} 0 ${right} M ${-r0} ${r0 * 0.5} ${left}`;
  return `M ${-r0} 0 ${left} M ${r0} 0 ${right}`;
};

const Below: FC<{y: number; children?: ReactNode}> = ({y, children}) =>
  y > 0 ? <Clip d={`M -200 ${y} L 200 ${y} L 200 500 L -200 500 Z`}>{children}</Clip> : <>{children}</>;

/**
 * ذراع مرفوعة إلى الخارج: تُرسم خلف الجذع، ثم تمحو رقعة الكتف خط الجذع عند الالتحام.
 * side موجب للذراع التي على يمين الشاشة.
 */
export const isRaised = (angle: number, side: 1 | -1): boolean => -side * angle > 52 && -side * angle < 200;

export const ShoulderPatch: FC<{at: Pt; r: number; c: Tone}> = ({at, r, c}) => (
  <circle cx={at[0]} cy={at[1]} r={r - 2} fill={c.base} />
);

export type LimbProps = {
  at: Pt;
  a: [number, number, number];
  len: [number, number];
  /** أنصاف الأقطار: الكتف/الورك، المرفق/الركبة، الرسغ/الكاحل. */
  r: [number, number, number];
  c: Tone;
  c2?: Tone;
  bulge?: [SegOpts, SegOpts];
  /** جهة الجذع عند الكتف؛ undefined = خط كامل. */
  inner?: 1 | -1 | 0;
  /** ما يُرسم تحت الكم (كف أو حذاء) في إطار الرسغ/الكاحل. */
  under?: ReactNode;
  /** ما يُرسم فوقه في إطار نهاية الساعد. */
  cuff?: ReactNode;
  /** تفاصيل في إطار المقطع الأول. */
  onUpper?: ReactNode;
  sw?: number;
  /**
   * طرف ملتحم (كف أو قدم من خامة الطرف نفسها): line يُرسم مع الخطوط وfill مع التعبئة،
   * فلا يظهر حد عند الرسغ أو الكاحل.
   */
  tip?: {line: ReactNode; fill: ReactNode};
  /** إخفاء أول المقطع العلوي حتى هذه المسافة، حين يكون مرسوماً خلف الجذع. */
  skipTop?: number;
  /** عرض شريط الظل. */
  shade?: number;
};

/**
 * طرف بمقطعين. يُرسم الخط الخارجي للمقطعين أولاً ثم التعبئة فوقهما،
 * فتمحو دائرة التداخل أي خط أو فجوة عند المرفق والركبة.
 */
export const Limb: FC<LimbProps> = ({
  at, a, len, r, c, c2 = c, bulge = [{}, {}], inner, under, cuff, onUpper, sw = SW, tip, skipTop = 0, shade = 9,
}) => {
  const d1 = segPath(len[0], r[0], r[1], bulge[0]);
  const d2 = segPath(len[1], r[1], r[2], {flat: tip === undefined, ...bulge[1]});
  const line1 = inner === undefined ? d1 : openSeg(len[0], r[0], r[1], inner, bulge[0]);
  const lineProps = {fill: 'none', strokeWidth: sw * 1.7, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
  return (
    <Joint x={at[0]} y={at[1]} a={a[0]}>
      <Joint x={0} y={len[0]} a={a[1]}>
        <Joint x={0} y={len[1]} a={a[2]}>
          {under}
        </Joint>
        <path d={d2} stroke={c2.line} {...lineProps} />
        {tip ? <Joint x={0} y={len[1]} a={a[2]}>{tip.line}</Joint> : null}
      </Joint>
      <Below y={skipTop}>
        <path d={line1} stroke={c.line} {...lineProps} />
        <Shape d={d1} c={c} sw={0} shadeD={segShade(len[0], r[0], r[1], shade, a[0], bulge[0])} />
      </Below>
      {onUpper}
      <Joint x={0} y={len[0]} a={a[1]}>
        <Shape d={d2} c={c2} sw={0} shadeD={segShade(len[1], r[1], r[2], shade, a[0] + a[1], bulge[1])} />
        {tip ? <Joint x={0} y={len[1]} a={a[2]}>{tip.fill}</Joint> : null}
        <Joint x={0} y={len[1]}>{cuff}</Joint>
      </Joint>
    </Joint>
  );
};

/** نهاية سلسلة عظمتين، لتتبع القدم أو الرسغ. */
export const reach = (at: Pt, len: readonly [number, number], a1: number, a2: number): Pt => {
  const q = Math.PI / 180;
  const s = (a: number, l: number): Pt => [-Math.sin(a * q) * l, Math.cos(a * q) * l];
  const p = s(a1, len[0]);
  const t = s(a1 + a2, len[1]);
  return [at[0] + p[0] + t[0], at[1] + p[1] + t[1]];
};

/** أغراض نقطة تعليق واحدة. turn مجموع دوران الأجزاء الأم، ويُلغى للمعلَّق الرأسي. */
export const Attached: FC<{items?: Attachment[]; slot: AttachSlot; at: Pt; turn: number}> = ({items, slot, at, turn}) => (
  <>
    {items?.map((t, i) => (t.slot === slot ? <Joint key={i} x={at[0]} y={at[1]} a={t.upright ? -turn : 0}>{t.node}</Joint> : null))}
  </>
);
/** مركز القبضة في إطار الرسغ. */
export const GRIP: Pt = [0, 34];

/** الجذر: إزاحة وانضغاط وانعكاس. */
export const Root: FC<{pose: Pose; flip?: boolean; children?: ReactNode}> = ({pose, flip, children}) => {
  const {rootX = 0, rootY = 0, squash = 1} = pose;
  const sx = 1 / Math.sqrt(Math.max(0.2, squash));
  return (
    <g transform={`translate(${rootX} ${rootY}) scale(${(flip ? -1 : 1) * sx} ${squash})`}>{children}</g>
  );
};

export const ang = (pose: Pose, k: Exclude<keyof Pose, 'handShapeL' | 'handShapeR'>): number => pose[k] ?? 0;
