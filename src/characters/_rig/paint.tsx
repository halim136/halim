/** أدوات الرسم المشتركة: قطعة شبه مسطحة وخط خارجي رفيع. */
import type {FC, ReactNode} from 'react';
import {Clip, hashId} from './core';
import type {RichTone} from '../palette';

type Dir = 'down' | 'right';

/** التعريف المكرر متطابق حرفياً مع معرّفه، فلا تصادم بين نسخ الشخصية. */
const gradId = (c: RichTone, dir: Dir): string => hashId(`tala-${dir}-${c.light}${c.base}${c.shade}`);

const Grad: FC<{c: RichTone; dir: Dir}> = ({c, dir}) => (
  <linearGradient id={gradId(c, dir)} x1={0} y1={0} x2={dir === 'right' ? 1 : 0.35} y2={dir === 'right' ? 0.35 : 1}>
    <stop offset="0" stopColor={c.light} />
    <stop offset="0.3" stopColor={c.base} />
    <stop offset="0.72" stopColor={c.base} />
    <stop offset="1" stopColor={c.shade} />
  </linearGradient>
);

export const Ink: FC<{d: string; c: string; w?: number}> = ({d, c, w = 4.6}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w * 0.62} strokeLinejoin="round" strokeLinecap="round" />
);

export const Part: FC<{
  d: string; c: RichTone; /** تدرج؛ false = لون الأساس */ g?: Dir | false; shade?: string; gloss?: string; w?: number; lineD?: string; children?: ReactNode;
}> = ({d, c, g = 'down', shade, gloss, w = 4.6, lineD, children}) => (
  <g>
    {g ? <Grad c={c} dir={g} /> : null}
    <Clip d={d}>
      <path d={d} fill={g ? `url(#${gradId(c, g)})` : c.base} />
      {shade ? <path d={shade} fill={c.shade} opacity={0.75} /> : null}
      {gloss ? <path d={gloss} fill={c.light} opacity={0.7} /> : null}
      {children}
    </Clip>
    {w > 0 ? <Ink d={lineD ?? d} c={c.line} w={w} /> : null}
  </g>
);

/**
 * خط تفصيلي رفيع: ثنية قماش أو خصلة. الأسلوب المبسط يحذف الخط الباهت (o أقل من 0.85) والدرزات،
 * إلا ما وُسم keep لأنه يحمل ملمح الشخصية.
 */
export const Fold: FC<{d: string; c: string; w?: number; o?: number; dash?: string; keep?: boolean}> = ({d, c, w = 2.4, o = 1, dash, keep}) =>
  !keep && (o < 0.85 || dash) ? null : (
    <path d={d} fill="none" stroke={c} strokeWidth={w * 0.72} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={dash} />
  );

/** شريط بعرض ثابت على مسار، بحافتين داكنتين. */
export const Ribbon: FC<{d: string; c: RichTone; w: number}> = ({d, c, w}) => (
  <g fill="none" strokeLinejoin="round">
    <path d={d} stroke={c.line} strokeWidth={w + 6.5} />
    <path d={d} stroke={c.shade} strokeWidth={w} />
    <path d={d} stroke={c.base} strokeWidth={w - 5} />
    <path d={d} stroke={c.light} strokeWidth={1.6} opacity={0.7} transform={`translate(${-w * 0.24} 0)`} />
  </g>
);
