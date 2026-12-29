/** ساحة البلدة ومخبز سُنبلة. الطبقات من الأبعد إلى الأقرب. */
import {SkyLayer, TownLayer} from './lake-dock/view';
import {FolkLayer} from './town-square/folk';
import {COUNTER, FOUNTAIN, POLE, SIGN} from './town-square/geom';
import {GroundLayer} from './town-square/ground';
import {CounterLayer, FrontLayer, ShopLayer} from './town-square/shop';
import {BubblesLayer, UpperTownLayer} from './town-square/upper';
import type {BackgroundDef} from './types';

/**
 * flags: crowd، crowd_queue، crowd_turn، horn_new.
 * values: birds 0..5 (الافتراضي 5 للقديم و0 للجديد)، lamp 0..1، sign 0..3 (0 و3 «خبز اليوم»، 1 «خبز قريباً»، 2 «كان عندنا خبز!»)،
 * bread 0..1 (الافتراضي 1)، crowd_whisper 0..1، bubbles 0..1، crowd_sniff 0..8، crowd_x بوحدات العالم.
 */
export const townSquare: BackgroundDef = {
  id: 'town_square',
  nameAr: 'ساحة البلدة',
  floorY: 1480,
  layers: [
    {id: 'sky', depth: 0.6, plane: 'behind', Component: SkyLayer},
    {id: 'town', depth: 0.8, plane: 'behind', Component: TownLayer},
    {id: 'upper', depth: 0.86, plane: 'behind', Component: UpperTownLayer},
    {id: 'ground', depth: 1, plane: 'behind', Component: GroundLayer},
    {id: 'shop', depth: 1, plane: 'behind', Component: ShopLayer},
    {id: 'folk', depth: 1, plane: 'behind', Component: FolkLayer},
    {id: 'bubbles', depth: 1, plane: 'behind', Component: BubblesLayer},
    {id: 'counter', depth: 1, plane: 'mid', Component: CounterLayer},
    {id: 'front', depth: 1.15, plane: 'front', Component: FrontLayer},
  ],
  anchors: {
    left: {x: 250, y: 1480, plane: 'front'},
    /** زبون أمام الطاولة من يمينها. */
    bakery_front: {x: 1240, y: 1480, plane: 'front'},
    /** نوير يحمل كومة تنمو: هو عند bakery_front_back، والغرض bread_stack عند bread_arms مع values.count (6 تكشف عينيه، و8 تخفيهما). */
    bakery_front_back: {x: 1240, y: 1480, plane: 'back'},
    bread_arms: {x: 1218, y: 1070, plane: 'front'},
    center: {x: 1640, y: 1480, plane: 'front'},
    mid_right: {x: 2100, y: 1480, plane: 'front'},
    right: {x: 2540, y: 1480, plane: 'front'},
    /** سُنبلة خلف الطاولة، واللافتة على يسارها. */
    bakery_counter: {x: 740, y: 1440, plane: 'back'},
    /** أقرب إلى اللافتة، لقلبها باليد. */
    bakery_sign: {x: 620, y: 1440, plane: 'back'},
    /** سطح الطاولة: مكان الوسادة أو فُتات. */
    counter_top: {x: 950, y: COUNTER.top + 14, plane: 'front'},
    counter_left: {x: 560, y: COUNTER.top + 14, plane: 'front'},
    stairs: {x: 1560, y: 1400, plane: 'front'},
    fountain: {x: FOUNTAIN.x, y: 1450, plane: 'front'},
    horn_pole: {x: POLE.x, y: 1460, plane: 'front'},
    /** للنظر فقط (lookAt). */
    sign: {x: SIGN.x, y: SIGN.y, plane: 'back'},
  },
};

/** تأطيرات مجرّبة: مركز الإطار وارتفاعه h، وتصلح مباشرة لـ focus. */
export const TOWN_SQUARE_SHOTS = {
  wide: {x: 1440, y: 810, h: 1620},
  bakery: {x: 900, y: 860, h: 1010},
  counter: {x: 900, y: 860, h: 640},
  sign: {x: 330, y: 600, h: 360},
  whisper: {x: 1500, y: 960, h: 820},
  bubbles: {x: 1560, y: 560, h: 900},
  queue: {x: 1700, y: 960, h: 980},
  horn: {x: 2250, y: 430, h: 620},
  granny: {x: 2560, y: 252, h: 340},
  town: {x: 2150, y: 420, h: 780},
  fountain: {x: 1960, y: 1000, h: 1080},
} as const;
