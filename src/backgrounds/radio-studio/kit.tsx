/** أدوات صغيرة مشتركة لطبقات الاستوديو. */
import type {FC} from 'react';
import type {RichTone} from '../../characters/palette';
import {Fold, Part} from '../../characters/_rig/paint';

/** ثوابت التخطيط بوحدات العالم. */
export const WIN = {x0: 190, x1: 870, cx: 530, spring: 470, ry: 300, bottom: 900} as const;
export const ARCH = {cx: 1580, cy: 640, rx: 560, ry: 500, t: 88} as const;
export const WALL_BASE = 1330;
export const DESK = {x0: 880, x1: 2280, back: 1012, front: 1118} as const;
/** هامش الرسم خارج العالم، ومعه زيادة لحركة الطبقات. */
export const BOX = {x: -260, y: -260, w: 3400, h: 2140} as const;

export const FONT = '"Baloo Bhaijaan 2"';

export const rr = (x: number, y: number, w: number, h: number, r: number): string =>
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

export const el = (cx: number, cy: number, rx: number, ry: number = rx): string =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy} Z`;

/** فتحة مقوّسة: x0..x1، والقوس يبدأ عند spring. */
export const archD = (x0: number, x1: number, spring: number, ry: number, bottom: number): string =>
  `M ${x0} ${bottom} V ${spring} A ${(x1 - x0) / 2} ${ry} 0 0 1 ${x1} ${spring} V ${bottom} Z`;

/** تذبذب هادئ من الإطار فقط. */
export const wave = (frame: number, seconds: number, phase = 0): number =>
  Math.sin(((frame / 24 / seconds) + phase) * Math.PI * 2);

/** توهج بتدرج شعاعي، بلا blur. */
export const Glow: FC<{id: string; x: number; y: number; r: number; ry?: number; c: string; o: number}> = ({id, x, y, r, ry = r, c, o}) => (
  <g>
    <radialGradient id={id}>
      <stop offset="0" stopColor={c} stopOpacity={o} />
      <stop offset="0.45" stopColor={c} stopOpacity={o * 0.42} />
      <stop offset="1" stopColor={c} stopOpacity={0} />
    </radialGradient>
    <ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id})`} />
  </g>
);

/** مقبض دائري بمؤشر. */
export const Knob: FC<{x: number; y: number; r: number; c: RichTone; a?: number}> = ({x, y, r, c, a = 0}) => (
  <g>
    <Part d={el(x, y, r)} c={c} w={3.4} gloss={el(x - r * 0.3, y - r * 0.4, r * 0.38, r * 0.24)} />
    <line x1={x} y1={y - r * 0.25} x2={x} y2={y - r * 0.8} stroke={c.line} strokeWidth={3} strokeLinecap="round" transform={`rotate(${a} ${x} ${y})`} />
  </g>
);

/** عدّاد بإبرة تتحرك. */
export const Meter: FC<{x: number; y: number; w: number; h: number; c: RichTone; needle: string; a: number}> = ({x, y, w, h, c, needle, a}) => {
  const px = x + w / 2;
  const py = y + h * 0.95;
  const R = h * 0.72;
  return (
    <Part d={rr(x, y, w, h, 8)} c={c} w={3.4}>
      {[-50, -30, -10, 10, 30, 50].map((t) => (
        <line key={t} x1={px} y1={py - R} x2={px} y2={py - R + (t === 50 ? 12 : 8)} stroke={t >= 30 ? needle : c.line} strokeWidth={2.6} transform={`rotate(${t} ${px} ${py})`} />
      ))}
      <line x1={px} y1={py} x2={px} y2={py - R * 0.94} stroke={needle} strokeWidth={3} strokeLinecap="round" transform={`rotate(${a} ${px} ${py})`} />
      <circle cx={px} cy={py} r={6} fill={c.line} />
    </Part>
  );
};

/** ألياف خشب أفقية خفيفة داخل مستطيل. */
export const Grain: FC<{x: number; y: number; w: number; h: number; c: string; n?: number; o?: number}> = ({x, y, w, h, c, n = 4, o = 0.35}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const gy = y + ((i + 0.6) / n) * h;
      const a = x + ((i * 0.37) % 0.4) * w;
      const len = w * (0.3 + ((i * 0.23) % 0.3));
      return <Fold key={i} d={`M ${a} ${gy} q ${len * 0.3} ${i % 2 ? 5 : -5} ${len * 0.55} 0 t ${len * 0.45} 1`} c={c} w={2.2} o={o} />;
    })}
  </g>
);
