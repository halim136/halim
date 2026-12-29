/**
 * أنواع الخامات ودوالها. الأسلوب المعتمد (2026-12-29): لون شبه مسطح وخط داكن واحد.
 * ملفات الألوان تحفظ الدرجات الأصلية كاملة، والتبسيط كله هنا.
 */
export type Tone = {base: string; shade: string; line: string};
/** لمعة رابعة خفيفة. */
export type RichTone = Tone & {light: string};

/** خط الشخصيات والأدوات. */
export const INK = '#33252B';
/** لون الورق الذي تُخفف به ألوان الخلفية. */
const PAPER = '#FBF4E6';

/** يمزج لونين: k = 0 الأول، و1 الثاني. */
export const mix = (a: string, b: string, k: number): string => {
  const p = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const y = p(b);
  return `#${p(a).map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

/** خامة الشخصيات: الظل واللمعة قريبان من الأساس. line الأصلي محفوظ في الملفات ولا يُستعمل. */
export const tone = (base: string, shade: string, _line: string): Tone => ({base, shade: mix(base, shade, 0.25), line: INK});
export const rich = (base: string, shade: string, _line: string, light: string): RichTone => ({
  base: mix(base, light, 0.1), shade: mix(base, shade, 0.2), line: INK, light: mix(base, light, 0.25),
});

/** خامة الخلفية: ألوان مخففة وخط قريب من لون السطح، فتبرز الشخصيات أمامها. */
export const soft = (base: string, shade: string, line: string, light: string): RichTone => {
  const w = (h: string): string => mix(h, PAPER, 0.24);
  return {base: w(mix(base, light, 0.2)), shade: w(mix(base, shade, 0.55)), line: w(mix(base, line, 0.62)), light: w(mix(base, light, 0.8))};
};
