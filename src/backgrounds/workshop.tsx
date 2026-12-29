/** ورشة نوير تحت درج بيته. الطبقات من الأبعد إلى الأقرب. */
import type {BackgroundDef} from './types';
import {FloorLayer} from './workshop/floor';
import {BenchLayer, BoardLayer, FurnitureLayer} from './workshop/furniture';
import {BENCH, BOARD} from './workshop/geom';
import {FrontLayer, TableLayer} from './workshop/table';
import {ViewLayer} from './workshop/view';
import {WallLayer} from './workshop/wall';

const T = 1086;

export const workshop: BackgroundDef = {
  id: 'workshop',
  nameAr: 'ورشة نوير',
  floorY: 1480,
  layers: [
    {id: 'view', depth: 0.7, plane: 'behind', Component: ViewLayer},
    {id: 'wall', depth: 0.96, plane: 'behind', Component: WallLayer},
    {id: 'floor', depth: 1, plane: 'behind', Component: FloorLayer},
    {id: 'furniture', depth: 0.97, plane: 'behind', Component: FurnitureLayer},
    {id: 'board', depth: 1, plane: 'behind', Component: BoardLayer},
    {id: 'bench', depth: 1, plane: 'behind', Component: BenchLayer},
    {id: 'table', depth: 1, plane: 'mid', Component: TableLayer},
    {id: 'front', depth: 1.15, plane: 'front', Component: FrontLayer},
  ],
  anchors: {
    // خلف الطاولة
    nuwayr_table: {x: 1090, y: 1420, plane: 'back'},
    tala_table: {x: 1480, y: 1420, plane: 'back'},
    salwan_table: {x: 1850, y: 1420, plane: 'back'},
    haddar_table: {x: 2230, y: 1450, plane: 'front'},
    /** وجهان خلف الوعاء. للقطات bowl وbowl_close فقط: القدمان تحت الأرض لو ظهرت الأرجل. */
    nuwayr_low: {x: 1120, y: 1660, plane: 'back'},
    tala_low: {x: 1455, y: 1640, plane: 'back'},
    // على سطح الطاولة
    futat_table: {x: 1080, y: T + 6, plane: 'front'},
    futat_right: {x: 1560, y: T + 6, plane: 'front'},
    water_bowl: {x: 1290, y: T, plane: 'front'},
    big_bowl: {x: 1290, y: T - 4, plane: 'front'},
    clay_model: {x: 1290, y: T, plane: 'front'},
    clay_boxes: {x: 1610, y: T + 6, plane: 'front'},
    workshop_scale: {x: 1690, y: T, plane: 'front'},
    clay_ball: {x: 1490, y: T + 8, plane: 'front'},
    clay_ball_small: {x: 1448, y: T + 12, plane: 'front'},
    clay_ball_tiny: {x: 1420, y: T + 14, plane: 'front'},
    clay_helmet: {x: 1490, y: T + 8, plane: 'front'},
    clay_boat: {x: 1490, y: T + 8, plane: 'front'},
    brass_key: {x: 1500, y: T + 8, plane: 'front'},
    flower_pot: {x: 1970, y: T, plane: 'front'},
    captain_book_table: {x: 1640, y: T + 8, plane: 'front'},
    // المقعد: seat لتالة ونوير بالقدمين على الأرض مع motion sit
    bench_left: {x: 250, y: 1480, plane: 'front'},
    bench_right: {x: 690, y: 1480, plane: 'front'},
    futat_bench: {x: 480, y: BENCH.seat, plane: 'front'},
    captain_book_bench: {x: 480, y: BENCH.seat, plane: 'front'},
    /** فوق الكتاب المغلق بمقياس 0.6 على المقعد. */
    futat_book: {x: 480, y: BENCH.seat - 76, plane: 'front'},
    // اللوح والغرفة
    board: {x: BOARD.x + BOARD.w / 2, y: BOARD.y + BOARD.h / 2, plane: 'back'},
    board_left: {x: 1800, y: 1500, plane: 'front'},
    board_right: {x: 2600, y: 1480, plane: 'front'},
    center: {x: 1440, y: 1540, plane: 'front'},
    door: {x: 2700, y: 1450, plane: 'front'},
  },
};

/** تأطيرات مجرّبة: مركز الإطار وارتفاعه h بوحدات العالم. */
export const WORKSHOP_SHOTS = {
  wide: {x: 1440, y: 810, h: 1620},
  table: {x: 1480, y: 830, h: 1130},
  bowl: {x: 1290, y: 960, h: 480},
  bowl_close: {x: 1290, y: 1000, h: 280},
  big_bowl: {x: 1290, y: 975, h: 400},
  scale: {x: 1690, y: 1020, h: 330},
  bench: {x: 700, y: 1100, h: 780},
  board: {x: 2215, y: 600, h: 720},
  door: {x: 1874, y: 830, h: 1130},
  window: {x: 915, y: 560, h: 560},
} as const;
