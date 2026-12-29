/** تخطيط الورشة بوحدات العالم. */
import {BOX} from '../radio-studio/kit';

export const WALL_BASE = 1330;
export const PANEL_TOP = 900;
export const WINDOW = {x0: 770, x1: 1060, spring: 440, ry: 130, bottom: 720} as const;
/** سطح اللوح الفارغ. الرسوم توضع داخله على عمق 1. */
export const BOARD = {x: 1930, y: 330, w: 570, h: 440} as const;
export const CABINET = {x: 1230, y: 70, w: 560, h: 320} as const;
export const DOOR = {x0: 2600, x1: 3000, top: 270} as const;
export const TABLE = {x0: 880, x1: 2060, back: 996, front: 1110} as const;
/** seat: خط جلوس الأطفال. الأقدام عند y = 1480 و motion sit بمعامل seat نحو 0.27. */
export const BENCH = {x0: 100, x1: 850, back: 1212, front: 1252, seat: 1236} as const;

/** بطن الدرج: كل درجة 150 عرضاً و78 ارتفاعاً، يهبط إلى اليسار. */
export const STEP = {run: 150, rise: 78, x: BOX.x, y: 640, n: 12} as const;
export const stairY = (x: number): number => STEP.y - ((x - STEP.x) / STEP.run) * STEP.rise;
