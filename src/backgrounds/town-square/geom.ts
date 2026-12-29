/** هندسة الساحة المشتركة. وحدات العالم. */
export const HORIZON = 540;
/** أعلى الجدار الحجري وأسفله. */
export const WALL = {top: 640, base: 1200} as const;
export const STAIR = {cx: 1560, x0: 1320, x1: 1800, tx0: 1430, tx1: 1690, bottom: 1236, top: 668, n: 11} as const;
export const FOUNTAIN = {x: 2050, y: 1340} as const;
export const POLE = {x: 2300, top: 640, base: 1290} as const;
export const GRANNY = {x: 2560, base: 330, w: 128, h: 132} as const;
export const SHOP = {x1: 1120, in0: 430, in1: 1070, inTop: 300, roof: 44} as const;
export const COUNTER = {x0: 360, x1: 1080, top: 1040, base: 1452} as const;
export const SIGN = {x: 238, y: 600, w: 326, h: 196} as const;
/** تجويف الجبل الذي يبتلع الفقاعات. */
export const HOLLOW = {x: 1640, y: 350} as const;
