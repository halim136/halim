export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const mixN = (a: number, b: number, k: number): number => a + (b - a) * k;
