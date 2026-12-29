/**
 * سترة النجاة الموحدة: صدرية ممتلئة مقفلة بحزامين ومشبكين كريميين وشريطين أصفرين.
 * كل شخصية تعطي مساراتها لكل زاوية، والألوان من palette.vest وحدها.
 */
import type {FC} from 'react';
import {Clip} from './core';
import {Ink, Part} from './paint';
import {palette} from '../palette';

const P = palette.vest;

export type VestArt = {
  /** حد السترة، وفيه فتحة الرقبة. */
  d: string;
  /** خط التقاء النصفين. الجانبي بلا خط. */
  seam?: string;
  /** حزام الصدر ثم الخصر. يمتدان خارج الحد ويُقصان عليه. */
  belts: string[];
  /** الشريطان الأصفران. */
  bands: string[];
  /** المشابك: الموضع، والميل، والعرض النسبي (أقل من 1 حين تميل السترة عن الكاميرا). */
  buckles: [number, number, number, number][];
  /** جهة الظل. */
  shade?: string;
};

/** مشبك بنصفين متداخلين: الأسنان داخل الغمد، فيُقرأ مغلقاً. الأصل وسطه. */
const Buckle: FC<{u: number; w: number}> = ({u, w}) => {
  const [x, y, r] = [u * 1.15, u * 0.78, u * 0.26];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={-x} y={-y} width={2 * x} height={2 * y} rx={r} fill={P.buckle} stroke={P.body.line} strokeWidth={w} />
      <path d={`M ${x * 0.3} ${-y} L ${x * 0.3} ${y} M ${-x * 0.45} ${-y * 0.36} L ${x * 0.3} ${-y * 0.36} M ${-x * 0.45} ${y * 0.36} L ${x * 0.3} ${y * 0.36}`} fill="none" stroke={P.strap} strokeWidth={w * 0.72} />
    </g>
  );
};

/** u عرض الحزام، وb وحدة المشبك (الافتراضي u)، وw سماكة الخط كما في Part. */
export const Vest: FC<{a: VestArt; u: number; b?: number; w?: number}> = ({a, u, b = u, w = 4.6}) => {
  const ink = w * 0.62;
  // خط المشبك لا يأكل لونه الكريمي حين يكون خط الشخصية سميكاً.
  const thin = Math.min(ink, b * 0.24);
  const strip = (d: string, color: string, k: number) => (
    <g key={d} fill="none">
      <path d={d} stroke={P.body.line} strokeWidth={k + ink * 2} />
      <path d={d} stroke={color} strokeWidth={k} />
    </g>
  );
  return (
    <g>
      <Part d={a.d} c={P.body} g={false} w={0} shade={a.shade}>
        {a.bands.map((d) => strip(d, P.band, Math.max(u, b * 0.8) * 0.85))}
        {a.seam ? <Ink d={a.seam} c={P.body.line} w={w} /> : null}
        {a.belts.map((d) => strip(d, P.strap, u))}
      </Part>
      <Ink d={a.d} c={P.body.line} w={w} />
      <Clip d={a.d}>
        {a.buckles.map(([x, y, r, k]) => (k < 1 ? <g key={y} transform={`translate(${x} ${y}) rotate(${r}) scale(${k} 1)`}><Buckle u={b} w={thin} /></g> : null))}
      </Clip>
      {a.buckles.map(([x, y, r, k]) => (k < 1 ? null : <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}><Buckle u={b} w={thin} /></g>))}
    </g>
  );
};
