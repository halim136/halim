/**
 * نسخة محلية من أدوات _rig/paint.tsx بفارق واحد: إزاحة الخط تكبر مع سماكته،
 * لأن فتات يُرسم أكبر من حجمه أربع مرات (worldScale = 0.25).
 */
import type {FC, ReactNode} from 'react';
import {Clip, hashId} from '../_rig/core';
import type {RichTone} from '../palette';

/** الخط الخارجي: يقابل 4.1 وحدة في عالم السلسلة، وخط تالة 4.6. */
export const W = 16.5;

export const Ink: FC<{d: string; c: string; w?: number}> = ({d, c, w = W}) => (
  <g fill="none" stroke={c} strokeLinejoin="round" strokeLinecap="round">
    <path d={d} strokeWidth={w * 0.78} />
    <path d={d} strokeWidth={w * 0.66} transform={`translate(${w * 0.17} ${w * 0.26})`} />
  </g>
);

export const Slab: FC<{d: string; c: RichTone; g?: 'down' | 'right' | false; w?: number; lineD?: string; children?: ReactNode}> = ({
  d, c, g = 'down', w = W, lineD, children,
}) => {
  const id = hashId(`futat-${String(g)}-${c.light}${c.base}${c.shade}`);
  return (
    <g>
      {g ? (
        <linearGradient id={id} x1={0} y1={0} x2={g === 'right' ? 1 : 0.35} y2={g === 'right' ? 0.35 : 1}>
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.34" stopColor={c.base} />
          <stop offset="0.7" stopColor={c.base} />
          <stop offset="1" stopColor={c.shade} />
        </linearGradient>
      ) : null}
      <Clip d={d}>
        <path d={d} fill={g ? `url(#${id})` : c.base} />
        {children}
      </Clip>
      {w > 0 ? <Ink d={lineD ?? d} c={c.line} w={w} /> : null}
    </g>
  );
};

/** ثنية ورق: خط داكن وبجانبه خط ضوء. */
export const Crease: FC<{d: string; dark: string; light: string; w?: number}> = ({d, dark, light, w = 6}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={light} strokeWidth={w} transform="translate(-4 -4)" />
    <path d={d} stroke={dark} strokeWidth={w} />
  </g>
);
