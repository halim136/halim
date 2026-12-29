import type {FC, ReactNode} from 'react';
import {palette} from '../palette';
import type {RichTone, Tone} from '../palette';
import type {Emotion, Mouth, PuppetProps} from '../types';
import {Clip, Line, Shape} from './core';

const {eyeWhite, pupil: PUPIL, shine, mouthInside, tongue: TONGUE, teeth: TEETH, sweat} = palette.common;

export type EyeSpec = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** جهة العين من مركز الوجه على الشاشة: -1 يسار، 1 يمين. الداخل نحو الأنف. */
  s: -1 | 1;
};

export type FaceLayout = {
  eyes: EyeSpec[];
  /** ارتفاع الحاجب فوق مركز العين وطوله وسماكته. */
  brow: {up: number; len: number; w: number; /** ميل ثابت يعبر عن الطبع: موجب = قلق أو لطف، سالب = غرور. */ tilt?: number; /** تقوّس إضافي */ arch?: number; /** معامل ارتفاع الحاجب، كي لا يختفي في الغرّة */ rise?: number};
  /** معامل سماكة خطوط العين للشخصيات المرسومة بمقياس مختلف. */
  lw?: number;
  /** معامل اتساع العين في الدهشة والخوف، كي تبقى داخل النظارة. */
  widen?: number;
  mouth: {x: number; y: number; hw: number; sx: number; rot?: number; profile?: boolean; /** معامل فتح الفم، كي يبقى داخل الذقن */ open?: number; /** فراغ بين السنّين الأماميتين */ gap?: boolean};
};

export type FaceColors = {skin: Tone; brow: string; lip: string; lash: string; lid?: Tone; /** قزحية ملوّنة بحدقة سوداء ولمعتين وأهداب إضافية. الافتراضي بؤبؤ داكن واحد. */ iris?: RichTone & {pupil: string}};

type EyeMood = {
  top: number; tilt: number; bot: number; scale: number; pupil: number; px: number; py: number; arc?: boolean;
};
type BrowMood = {up: number; inner: number; outer: number; arch: number};

/** top/bot مقدار إغلاق الجفنين (0..1)، وtilt موجب = الطرف الداخلي أخفض. */
const EYE: Record<Emotion, EyeMood> = {
  neutral: {top: 0.13, tilt: 0, bot: 0, scale: 1, pupil: 1, px: 0, py: 0},
  happy: {top: 0.02, tilt: 0, bot: 0.27, scale: 1.02, pupil: 1.06, px: 0, py: -0.05},
  sad: {top: 0.3, tilt: -0.34, bot: 0.02, scale: 1, pupil: 1.04, px: 0, py: 0.42},
  angry: {top: 0.3, tilt: 0.46, bot: 0.16, scale: 1, pupil: 0.88, px: 0, py: 0.05},
  surprised: {top: -0.1, tilt: 0, bot: 0, scale: 1.2, pupil: 0.74, px: 0, py: 0},
  scared: {top: -0.05, tilt: -0.12, bot: 0.1, scale: 1.14, pupil: 0.48, px: 0, py: 0.05},
  thinking: {top: 0.12, tilt: 0, bot: 0.04, scale: 1, pupil: 0.95, px: 0.7, py: -0.62},
  laughing: {top: 0, tilt: 0, bot: 0, scale: 1, pupil: 1, px: 0, py: 0, arc: true},
};

/** بوحدة ry للعين. up موجب = أعلى، وinner/outer رفع الطرفين. */
const BROW: Record<Emotion, BrowMood> = {
  neutral: {up: 0, inner: 0, outer: 0, arch: 0.28},
  happy: {up: 0.24, inner: 0, outer: -0.08, arch: 0.42},
  sad: {up: 0.08, inner: 0.42, outer: -0.3, arch: 0.02},
  angry: {up: -0.34, inner: -0.42, outer: 0.3, arch: 0.08},
  surprised: {up: 0.5, inner: 0.02, outer: -0.04, arch: 0.55},
  scared: {up: 0.3, inner: 0.36, outer: -0.24, arch: -0.12},
  thinking: {up: 0.1, inner: 0, outer: 0, arch: 0.3},
  laughing: {up: 0.3, inner: 0.06, outer: -0.12, arch: 0.55},
};

const f = (n: number): string => n.toFixed(1);
const poly = (p: [number, number][]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ');

/** هدب يثخن نحو الخارج وينتهي بجناح، والطرف الداخلي خط رفيع. */
const IrisLashes: FC<{upper: [number, number][]; open: boolean; s: -1 | 1; c: FaceColors; lw: number}> = ({upper, open, s, c, lw}) => {
  const p = s < 0 ? upper : [...upper].reverse();
  const i = open ? 7 : 3;
  const [ox, oy] = p[i];
  const [mx, my] = p[i + 4];
  return (
    <g>
      <Line d={poly(p)} stroke={c.skin.line} w={2.6 * lw} />
      <Line d={poly(p.slice(i, 25))} stroke={c.lash} w={4.4 * lw} />
      <Line d={poly(p.slice(i, 17))} stroke={c.lash} w={6.6 * lw} />
      <path
        d={`M ${f(ox - s * 5)} ${f(oy + 3)} Q ${f(ox + s * 5)} ${f(oy + 1)} ${f(ox + s * 12)} ${f(oy - 7)} Q ${f(ox + s * 5)} ${f(oy - 5)} ${f(ox + s * 1)} ${f(oy - 6)} L ${f(mx + s * 7)} ${f(my - 10)} L ${f(mx - s * 2)} ${f(my - 2)} Z`}
        fill={c.lash}
        stroke={c.lash}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </g>
  );
};

const Eye: FC<{e: EyeSpec; m: EyeMood; blink: number; look: {x: number; y: number}; c: FaceColors; flick: boolean; lw: number}> = ({
  e, m, blink, look, c, flick, lw,
}) => {
  const rx = e.rx * (1 + (m.scale - 1) * 0.6);
  const ry = e.ry * m.scale;
  const lid = c.lid ?? c.skin;
  if (m.arc) {
    return (
      <g transform={`translate(${e.x} ${e.y})`}>
        <Line d={`M ${f(-rx)} ${f(ry * 0.3)} C ${f(-rx * 0.62)} ${f(-ry * 0.62)} ${f(rx * 0.62)} ${f(-ry * 0.62)} ${f(rx)} ${f(ry * 0.3)}`} stroke={c.lash} w={8 * lw} />
        <Line d={`M ${f(-rx * 0.6)} ${f(ry * 0.56)} Q 0 ${f(ry * 0.34)} ${f(rx * 0.6)} ${f(ry * 0.56)}`} stroke={c.skin.line} w={3 * lw} o={0.55} />
      </g>
    );
  }
  const b = Math.min(1, Math.max(0, blink));
  // عند الرمش يلتقي الجفنان أسفل منتصف العين.
  const meet = 0.66;
  const top = m.top + (meet - m.top) * b;
  const bot = m.bot + (1 - meet - m.bot) * b;
  const upper: [number, number][] = [];
  const lower: [number, number][] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const u = -Math.cos((Math.PI * i) / n);
    const h = Math.sqrt(Math.max(0, 1 - u * u));
    const bow = 0.42 * (1 - 1.7 * b);
    const yT = -1 + 2 * top + bow * u * u + m.tilt * (1 - b) * -e.s * u;
    const yB = 1 - 2 * bot + (m.bot > 0.2 ? 0.3 * (1 - b) - 0.4 * b : -0.45) * u * u;
    let t = Math.max(-h, yT);
    let l = Math.min(h, yB);
    if (t > l) {
      t = b > 0.9 ? Math.min(h, yT) : (t + l) / 2;
      l = t;
    }
    upper.push([u * rx, t * ry]);
    lower.push([u * rx, l * ry]);
  }
  const vis = `${poly(upper)} ${poly([...lower].reverse()).replace('M', 'L')} Z`;
  const ball = `M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(-rx)} 0 Z`;
  const clampL = (v: number): number => Math.max(-1, Math.min(1, v));
  const pr = Math.min(rx * 0.66, ry * 0.56) * m.pupil;
  const px = clampL(look.x + m.px) * (rx - pr * 0.72) * 0.72 + -e.s * rx * 0.07;
  const py = clampL(look.y + m.py) * (ry - pr) * 0.72;
  const pry = pr * 1.16;
  // القزحية الملوّنة تتقلص أقل من الحدقة، فيبقى اللون مقروءاً في الخوف والدهشة.
  const ir = Math.min(rx * 0.66, ry * 0.6) * (0.5 + 0.5 * m.pupil);
  const ix = clampL(look.x + m.px) * (rx - ir * 0.72) * 0.72 + -e.s * rx * 0.2 * (1 - 0.6 * Math.min(1, Math.abs(look.x + m.px)));
  const iy = clampL(look.y + m.py) * (ry - ir) * 0.72;
  const outer = e.s < 0 ? upper[2] : upper[n - 2];
  const o = e.s * 1;
  return (
    <g transform={`translate(${e.x} ${e.y})`}>
      <path d={`M ${f(-rx)} 0 A ${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0 ${poly([...upper].reverse()).replace('M', 'L')} Z`} fill={lid.shade} />
      {b < 0.97 ? (
        <Clip d={vis}>
          <path d={ball} fill={eyeWhite} />
          {c.iris ? (
            <g transform={`translate(${f(ix)} ${f(iy)})`}>
              <ellipse rx={f(ir)} ry={f(ir * 1.08)} fill={c.iris.shade} />
              <ellipse cy={f(ir * 0.16)} rx={f(ir * 0.86)} ry={f(ir * 0.9)} fill={c.iris.base} />
              <ellipse cy={f(ir * 0.56)} rx={f(ir * 0.56)} ry={f(ir * 0.4)} fill={c.iris.light} opacity={0.6} />
              <ellipse rx={f(ir * 0.56 * m.pupil)} ry={f(ir * 0.6 * m.pupil)} fill={c.iris.pupil} />
              <ellipse rx={f(ir)} ry={f(ir * 1.08)} fill="none" stroke={c.iris.line} strokeWidth={1.6} />
              <circle cx={f(-ir * 0.42)} cy={f(-ir * 0.44)} r={f(ir * 0.29)} fill={shine} />
              <circle cx={f(ir * 0.46)} cy={f(-ir * 0.42)} r={f(ir * 0.16)} fill={shine} />
            </g>
          ) : (
            <>
              <ellipse cx={f(px)} cy={f(py)} rx={f(pr)} ry={f(pry)} fill={PUPIL} />
              <circle cx={f(px - pr * 0.32)} cy={f(py - pry * 0.38)} r={f(Math.max(3.2, pr * 0.32))} fill={shine} />
            </>
          )}
        </Clip>
      ) : null}
      <Line d={poly(lower)} stroke={c.skin.line} w={3 * lw} />
      {c.iris ? <IrisLashes upper={upper} open={m.top < 0} s={e.s} c={c} lw={lw} /> : <Line d={poly(upper)} stroke={c.lash} w={6.5 * lw} />}
      {flick && !c.iris ? (
        <Line d={`M ${f(outer[0])} ${f(outer[1])} q ${f(o * 6)} ${f(-2)} ${f(o * 11)} ${f(-8)}`} stroke={c.lash} w={5} />
      ) : null}
    </g>
  );
};

const Brow: FC<{e: EyeSpec; m: BrowMood; emotion: Emotion; spec: FaceLayout['brow']; color: string; k: number; profile: boolean}> = ({
  e, m: mood, emotion, spec, color, k, profile,
}) => {
  const u = e.ry;
  // الخوف في الجانبي: حاجب عالٍ ينثني طرفه الأمامي إلى أعلى.
  const m = profile && emotion === 'scared' ? {up: 0.24, inner: 0.5, outer: -0.12, arch: -0.24} : mood;
  // التفكير: حاجب مرفوع وآخر منخفض.
  const asym = emotion === 'thinking' ? (e.s < 0 ? {up: -0.12, inner: -0.1} : {up: 0.32, inner: 0.05}) : {up: 0, inner: 0};
  const y = e.y - spec.up - (m.up + asym.up) * (m.up + asym.up > 0 ? (spec.rise ?? 1) : 1) * u;
  const L = spec.len * k;
  const xi = e.x - e.s * L * 0.46;
  const xo = e.x + e.s * L * 0.54;
  const yi = y - (m.inner + asym.inner + (spec.tilt ?? 0)) * u;
  const yo = y - m.outer * u;
  const cx = e.x + e.s * L * 0.08;
  const cy = (yi + yo) / 2 - (m.arch + (spec.arch ?? 0)) * u * 1.5;
  const w = spec.w;
  return (
    <path
      d={`M ${f(xi)} ${f(yi - w / 2)} Q ${f(cx)} ${f(cy - w / 2)} ${f(xo)} ${f(yo)} Q ${f(cx)} ${f(cy + w * 0.62)} ${f(xi)} ${f(yi + w / 2)} Z`}
      fill={color}
      stroke={color}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  );
};

/** زوايا الفم حسب التعبير: lift يرفع الزاويتين، wide للعرض، open للفتح. */
const MOOD: Record<Emotion, {lift: number; wide: number; open: number}> = {
  neutral: {lift: 4, wide: 1, open: 1},
  happy: {lift: 13, wide: 1.12, open: 1.06},
  sad: {lift: -12, wide: 0.9, open: 0.88},
  angry: {lift: -10, wide: 1.06, open: 1},
  surprised: {lift: 0, wide: 0.84, open: 1.2},
  scared: {lift: -7, wide: 1.04, open: 0.96},
  thinking: {lift: 1, wide: 0.84, open: 0.9},
  laughing: {lift: 14, wide: 1.18, open: 1.06},
};

type MouthArt = {
  hw: number;
  /** فتحة الفم الكلية بالوحدات؛ صفر = خط. */
  open: number;
  /** استدارة: 1 شكل عادي، 1.35 بيضوي. */
  round: number;
  lift: number;
  teethTop?: number;
  teethBot?: number;
  clench?: boolean;
  tongue?: 'low' | 'up' | 'big';
  lips?: boolean;
  bite?: boolean;
  press?: boolean;
  wobble?: boolean;
  slant?: number;
};

const VISEME: Record<Exclude<Mouth, 'X'>, Omit<MouthArt, 'lift'>> = {
  A: {hw: 0.56, open: 0, round: 1, press: true},
  B: {hw: 0.98, open: 17, round: 1, clench: true},
  C: {hw: 0.94, open: 28, round: 1, teethTop: 9, tongue: 'low'},
  D: {hw: 1.04, open: 47, round: 1.12, teethTop: 12, tongue: 'big'},
  E: {hw: 0.62, open: 36, round: 1.35, tongue: 'low', lips: true},
  F: {hw: 0.32, open: 15, round: 1.35, lips: true},
  G: {hw: 0.84, open: 21, round: 1, bite: true},
  H: {hw: 0.92, open: 36, round: 1.05, teethTop: 9, tongue: 'up'},
};

const REST: Record<Emotion, MouthArt> = {
  neutral: {hw: 0.72, open: 0, round: 1, lift: 8},
  happy: {hw: 1.08, open: 27, round: 1, lift: 17, teethTop: 13},
  sad: {hw: 0.66, open: 0, round: 1, lift: -15},
  angry: {hw: 0.86, open: 20, round: 1, lift: -12, clench: true},
  surprised: {hw: 0.42, open: 40, round: 1.35, lift: 0, tongue: 'low'},
  scared: {hw: 0.98, open: 19, round: 1, lift: -7, clench: true, wobble: true},
  thinking: {hw: 0.5, open: 0, round: 1, lift: -3, slant: 7},
  laughing: {hw: 1.28, open: 48, round: 1.02, lift: 14, teethTop: 14, tongue: 'big'},
};

/** في الجانبي تُقرأ الأسنان المطبقة غضباً، فالخوف فم مفتوح مائل إلى أسفل. */
const SCARED_PROFILE: MouthArt = {hw: 0.8, open: 30, round: 1, lift: -12, tongue: 'low'};

const MouthShape: FC<{emotion: Emotion; mouth: Mouth; spec: FaceLayout['mouth']; c: FaceColors}> = ({emotion, mouth, spec, c}) => {
  const mood = MOOD[emotion];
  const art: MouthArt =
    mouth === 'X'
      ? spec.profile && emotion === 'scared'
        ? SCARED_PROFILE
        : REST[emotion]
      : {
          ...VISEME[mouth],
          hw: VISEME[mouth].hw * (mouth === 'F' ? 1 : mood.wide),
          open: VISEME[mouth].open * mood.open,
          lift: mood.lift * (mouth === 'F' ? 0.25 : mouth === 'E' ? 0.4 : mouth === 'A' ? 0.55 : 1),
        };
  const u = spec.hw / 38;
  const hw = art.hw * spec.hw;
  const yc = -art.lift * u;
  const open = art.open * u * (spec.profile ? 0.82 : 1) * (spec.open ?? 1);
  const slant = (art.slant ?? 0) * u;
  // الفم الواسع يهبط بالفك ولا يصعد نحو الأنف.
  const share = art.open > 40 ? 0.13 : 0.24;
  const up = open > 0 ? -open * share : 0;
  const dn = open > 0 ? open * (1 - share) : 0;
  const ovalY = art.round > 1.2 ? yc * 0.3 + (up + dn) / 2 : yc;
  const ctl = (mid: number): number => (mid - 0.25 * ovalY) / 0.75;
  const hx = hw * (art.round > 1.2 ? 1 : 0.6 * art.round);
  const L = -hw;
  const R = hw;
  const yl = ovalY + slant;
  const yr = ovalY - slant;
  const profile = spec.profile === true;
  const topY = ctl(up);
  const botY = ctl(dn);
  const w1 = art.wobble ? 5 * u : 0;
  const upper = art.wobble
    ? `C ${f(-hx)} ${f(topY - w1)} ${f(-hx * 0.6)} ${f(up - w1 * 1.4)} ${f(-hw * 0.3)} ${f(up + w1 * 0.5)} S ${f(hw * 0.1)} ${f(up - w1 * 1.6)} ${f(hw * 0.4)} ${f(up)} S ${f(hx * 1.2)} ${f(topY)} ${f(R)} ${f(yr)}`
    : `C ${f(-hx)} ${f(topY)} ${f(hx)} ${f(topY)} ${f(R)} ${f(yr)}`;
  const lowerBack = art.wobble
    ? `C ${f(hx)} ${f(botY + w1)} ${f(hx * 0.6)} ${f(dn + w1)} ${f(hw * 0.3)} ${f(dn - w1 * 0.6)} S ${f(-hw * 0.1)} ${f(dn + w1 * 1.4)} ${f(-hw * 0.4)} ${f(dn)} S ${f(-hx * 1.2)} ${f(botY)} ${f(L)} ${f(yl)}`
    : `C ${f(hx)} ${f(botY)} ${f(-hx)} ${f(botY)} ${f(L)} ${f(yl)}`;
  const d = `M ${f(L)} ${f(yl)} ${upper} ${lowerBack} Z`;
  const lineCol = c.skin.line;
  const mid = (up + dn) / 2;

  // سنّان أماميتان كبيرتان بينهما فراغ يظهر منه جوف الفم.
  const lipY = (x: number): number => up + (yc - up) * (x / hw) ** 2;
  const gapTeeth = (h: number, end: number): ReactNode =>
    ([-1, 1] as const).map((s) => {
      const g = 1.9 * u;
      const e1 = Math.max(hw * end, 12 * u);
      return (
        <path
          key={s}
          d={`M ${f(s * g * 0.7)} ${f(up - 26 * u)} L ${f(s * e1)} ${f(lipY(e1) - 26 * u)} L ${f(s * e1)} ${f(lipY(e1) + h * 0.1)} Q ${f(s * e1 * 0.92)} ${f(lipY(e1 * 0.8) + h)} ${f(s * e1 * 0.62)} ${f(lipY(e1 * 0.6) + h * 1.04)} L ${f(s * g * 2.6)} ${f(up + h * 1.18)} Q ${f(s * g * 1.3)} ${f(up + h * 1.18)} ${f(s * g * 1.15)} ${f(up + h * 0.85)} Z`}
          fill={TEETH}
        />
      );
    });

  let body;
  if (open <= 0) {
    body = (
      <g>
        {art.press ? <Line d={`M ${f(L * 0.86)} ${f(yl)} ${upper}`} stroke={c.lip} w={14 * u} /> : null}
        <Line d={`M ${f(L)} ${f(yl)} ${upper}`} stroke={lineCol} w={(art.press ? 5 : 6) * u} />
        {art.press ? null : <Line d={`M ${f(-hw * 0.3)} ${f(13 * u)} Q 0 ${f(17 * u)} ${f(hw * 0.3)} ${f(13 * u)}`} stroke={c.lip} w={4 * u} o={0.55} />}
      </g>
    );
  } else {
    body = (
      <g>
        <Clip d={d}>
          <path d={d} fill={art.clench ? TEETH : mouthInside} />
          {art.clench ? (
            <g>
              <Line d={`M ${f(-hw)} ${f(mid + (yc - mid) * 0.8)} Q 0 ${f(mid - (yc - mid) * 0.35)} ${f(hw)} ${f(mid + (yc - mid) * 0.8)}`} stroke={lineCol} w={3 * u} />
              {emotion === 'angry' || emotion === 'scared'
                ? [-0.55, -0.2, 0.18, 0.55].map((k) => (
                    <Line key={k} d={`M ${f(k * hw)} ${f(up - 14 * u)} L ${f(k * hw)} ${f(dn + 14 * u)}`} stroke={lineCol} w={2 * u} o={0.45} />
                  ))
                : null}
            </g>
          ) : null}
          {art.tongue === 'low' ? <ellipse cx={0} cy={f(dn + 3 * u)} rx={f(hw * 0.62)} ry={f(open * 0.34)} fill={TONGUE} /> : null}
          {art.tongue === 'big' ? <ellipse cx={f(hw * 0.04)} cy={f(dn + 2 * u)} rx={f(hw * 0.66)} ry={f(open * 0.42)} fill={TONGUE} /> : null}
          {art.teethTop && spec.gap && !profile ? gapTeeth(art.teethTop * u * 1.15, 0.7) : null}
          {art.clench && spec.gap && !profile ? <path d={`M ${f(-2.2 * u)} ${f(up - 9 * u)} L ${f(2.2 * u)} ${f(up - 9 * u)} L ${f(1.6 * u)} ${f(mid)} L ${f(-1.6 * u)} ${f(mid)} Z`} fill={mouthInside} /> : null}
          {art.teethTop && !(spec.gap && !profile) ? (
            <path
              d={`M ${f(L)} ${f(yl - 30 * u)} L ${f(R)} ${f(yr - 30 * u)} L ${f(R)} ${f(yr + 2 * u)} C ${f(hx)} ${f(topY + art.teethTop * u * 1.25)} ${f(-hx)} ${f(topY + art.teethTop * u * 1.25)} ${f(L)} ${f(yl + 2 * u)} Z`}
              fill={TEETH}
            />
          ) : null}
          {art.tongue === 'up' ? (
            <path
              d={`M ${f(-hw * 0.5)} ${f(dn + 10 * u)} C ${f(-hw * 0.5)} ${f(up + 12 * u)} ${f(-hw * 0.26)} ${f(up + 5 * u)} 0 ${f(up + 5 * u)} C ${f(hw * 0.26)} ${f(up + 5 * u)} ${f(hw * 0.5)} ${f(up + 12 * u)} ${f(hw * 0.5)} ${f(dn + 10 * u)} Z`}
              fill={TONGUE}
              stroke={mouthInside}
              strokeWidth={3 * u}
            />
          ) : null}
          {art.bite && spec.gap && !profile ? gapTeeth(12 * u, 0.6) : null}
          {art.bite && !(spec.gap && !profile) ? (
            <path
              d={`M ${f(-hw * 0.62)} ${f(-40 * u)} L ${f(hw * 0.62)} ${f(-40 * u)} L ${f(hw * 0.56)} ${f(up + 11 * u)} Q 0 ${f(up + 17 * u)} ${f(-hw * 0.56)} ${f(up + 11 * u)} Z`}
              fill={TEETH}
            />
          ) : null}
        </Clip>
        <path d={d} fill="none" stroke={art.lips ? c.lip : lineCol} strokeWidth={(art.lips ? 6.5 : 5) * u} strokeLinejoin="round" />
        {art.bite ? (
          <path
            d={`M ${f(-hw * 0.72)} ${f(up + 13 * u)} C ${f(-hw * 0.4)} ${f(up + 17 * u)} ${f(hw * 0.4)} ${f(up + 17 * u)} ${f(hw * 0.72)} ${f(up + 13 * u)} C ${f(hw * 0.5)} ${f(dn + 12 * u)} ${f(-hw * 0.5)} ${f(dn + 12 * u)} ${f(-hw * 0.72)} ${f(up + 13 * u)} Z`}
            fill={c.lip}
            stroke={lineCol}
            strokeWidth={3 * u}
            strokeLinejoin="round"
          />
        ) : null}
      </g>
    );
  }
  // الجانبي: يُقص النصف الأمامي، فتقع فتحة الفم على حافة الوجه تماماً.
  return (
    <g transform={`translate(${spec.x} ${spec.y}) rotate(${spec.rot ?? 0}) scale(${spec.sx} 1)`}>
      {profile ? <Clip d="M -150 -120 L 3 -120 L 4 -8 C 4 4 -4 20 -9 40 L -12 120 L -150 120 Z">{body}</Clip> : body}
    </g>
  );
};

export const Face: FC<{layout: FaceLayout; c: FaceColors; flick?: boolean; sweatAt?: [number, number]; /** يُرسم فوق العينين وتحت الحاجبين. */ glasses?: ReactNode} & PuppetProps> = ({
  layout, c, flick = false, sweatAt, glasses, emotion = 'neutral', mouth = 'X', blink = 0, lookAt = {x: 0, y: 0},
}) => (
  <g>
    <MouthShape emotion={emotion} mouth={mouth} spec={layout.mouth} c={c} />
    {layout.eyes.map((e) => (
      <Eye key={e.x} e={e} m={layout.widen === undefined ? EYE[emotion] : {...EYE[emotion], scale: 1 + (EYE[emotion].scale - 1) * layout.widen}} blink={blink} look={lookAt} c={c} flick={flick} lw={layout.lw ?? 1} />
    ))}
    {glasses}
    {layout.eyes.map((e) => (
      <Brow key={e.x} e={e} m={BROW[emotion]} emotion={emotion} spec={layout.brow} color={c.brow} k={e.rx / layout.eyes[0].rx} profile={layout.mouth.profile === true} />
    ))}
    {emotion === 'scared' && sweatAt ? (
      <g transform={`translate(${sweatAt[0]} ${sweatAt[1]})`}>
        <Shape d="M 0 -20 C 8 -6 13 2 13 11 C 13 20 7 25 0 25 C -7 25 -13 20 -13 11 C -13 2 -8 -6 0 -20 Z" c={sweat} sx={-4} sy={-3} sw={4} />
      </g>
    ) : null}
  </g>
);
