/** هندسة المرسى المشتركة بين الطبقات والـ anchors. وحدات العالم. */
import {clamp01, mixN} from './math';

/** أفق النظر، وسطح الماء عند العبّارة الراسية، وعند رصيف السوق في الضفة الأخرى. السطح ثابت لا يتغير مع أي حمولة. */
export const HORIZON = 540;
export const WATER = {near: 922, far: 668, shore: 640} as const;
/** حافة الرصيف. سوره أخفض من سطح الماء على الشاشة، فلا يغطي الخط الأحمر في أي حمولة. ما تحتها أرض الشخصيات. */
export const EDGE = 1200;
export const FERRY = {x: 1850, farX: 1090} as const;
/** حجم الأشخاص على العبّارة والأهالي نسبةً إلى الشخصيات الأمامية. */
export const ABOARD = 0.56;

/**
 * المسافة من سطح الماء إلى الخط الأحمر بوحدات رسم العبّارة. موجبة دائماً: الخط لا يُغمر أبداً.
 * الفارغة أعلى، وكل زيادة في الحمولة تُنزلها بالقدر نفسه.
 */
export const LINE_ABOVE = {empty: 136, full: 56} as const;
export const lineAbove = (load: number): number => mixN(LINE_ABOVE.empty, LINE_ABOVE.full, clamp01(load));

/** موضع العبّارة على الماء. الحجم من المنظور: يتناسب مع بُعد خط الماء عن الأفق. */
export const ferryAt = (t: number): {x: number; water: number; s: number} => {
  const u = clamp01(t);
  const sFar = (WATER.far - HORIZON) / (WATER.near - HORIZON);
  // سرعة ثابتة في العالم: مقلوب الحجم يتغير خطياً.
  const s = 1 / mixN(1, 1 / sFar, u);
  return {x: mixN(FERRY.x, FERRY.farX, u), water: HORIZON + (WATER.near - HORIZON) * s, s};
};

/** عدد الأحمال المرسومة: cargo إن ضُبط، وإلا يتبع load. */
export const cargoOf = (load: number, cargo?: number): number => Math.round(Math.max(0, Math.min(8, cargo ?? clamp01(load) * 8)));
