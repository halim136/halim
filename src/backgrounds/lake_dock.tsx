/** المرسى والعبّارة. الطبقات من الأبعد إلى الأقرب. */
import {CrowdLayer} from './lake-dock/crowd';
import {DockLayer, GATE, TABLE, TableLayer} from './lake-dock/dock';
import {CABIN, DECK, FerryBackLayer, FerryFrontLayer} from './lake-dock/ferry';
import {FrontLayer} from './lake-dock/front';
import {FERRY, LINE_ABOVE, WATER} from './lake-dock/geom';
import {LakeLayer} from './lake-dock/lake';
import {SkyLayer, TownLayer} from './lake-dock/view';
import {TABLE_TOP} from './props/test_table';
import type {BackgroundDef, BackgroundLayer, LayerProps} from './types';

/**
 * علم aboard يبدّل معنى plane='back':
 * - مطفأ (الافتراضي): العبّارة والرصيف والسور خلف الجميع، وback للواقفين خلف طاولة التجارب.
 * - مضاء: يصعد جدار المقصورة والبدن والرصيف إلى mid، وback لمن على العبّارة (cabin وdeck).
 * لا يتغير داخل اللقطة الواحدة.
 */
const twin = (l: Omit<BackgroundLayer, 'plane'>): {behind: BackgroundLayer; mid: BackgroundLayer} => {
  const only = (on: boolean) => {
    const Gated = (p: LayerProps) => (!!p.flags?.aboard === on ? <l.Component {...p} /> : null);
    return Gated;
  };
  return {behind: {...l, plane: 'behind', Component: only(false)}, mid: {...l, id: `${l.id}_mid`, plane: 'mid', Component: only(true)}};
};
const near = [
  {id: 'ferry_front', depth: 1, Component: FerryFrontLayer},
  {id: 'dock', depth: 1, Component: DockLayer},
  {id: 'crowd', depth: 1, Component: CrowdLayer},
].map(twin);

/** منتصف مدى الحمولة، فالخطأ الرأسي ±40 وحدة على الأكثر، والأقدام مخفية خلف البدن. */
const line = WATER.near - (LINE_ABOVE.empty + LINE_ABOVE.full) / 2;

/**
 * flags: aboard، test_table، crowd، crowd_asleep، crowd_look_away، crowd_hold_breath، crowd_wave، haddar_aboard، futat_aboard، onion_aboard، ferry_sash، horn_cargo (البوق على السطح مع أي حمولة، ولا يُجمع مع horn_aboard).
 * values: gate 0 مغلقة..1 مفتوحة (تنزلق يميناً خلف السور)، ferry_load 0..1، ferry_x 0..1، cargo 0..8 (الافتراضي يتبع ferry_load)، dock_cargo 0..8، horn_aboard 0 أو 1 (البوق الجديد على سطح العبّارة)، horn_cargo 0 أو 1 (كالعلم، ويتغير داخل اللقطة)، crowd_x بوحدات العالم.
 */
export const lakeDock: BackgroundDef = {
  id: 'lake_dock',
  nameAr: 'المرسى والعبّارة',
  floorY: 1480,
  layers: [
    {id: 'sky', depth: 0.6, plane: 'behind', Component: SkyLayer},
    {id: 'town', depth: 0.8, plane: 'behind', Component: TownLayer},
    {id: 'lake', depth: 0.88, plane: 'behind', Component: LakeLayer},
    {id: 'ferry_back', depth: 1, plane: 'behind', Component: FerryBackLayer},
    ...near.map((t) => t.behind),
    ...near.map((t) => t.mid),
    {id: 'table', depth: 1, plane: 'mid', Component: TableLayer},
    {id: 'front', depth: 1.15, plane: 'front', Component: FrontLayer},
  ],
  anchors: {
    left: {x: 420, y: 1480, plane: 'front'},
    mid_left: {x: 850, y: 1480, plane: 'front'},
    center: {x: 1290, y: 1480, plane: 'front'},
    mid_right: {x: 2100, y: 1480, plane: 'front'},
    right: {x: 2520, y: 1480, plane: 'front'},
    /** أمام البوابة، وبينه وبين الحافة 200 وحدة. */
    gate: {x: (GATE.x0 + GATE.x1) / 2, y: 1400, plane: 'front'},
    /** بَقْباق حتى 1500 ارتفاعاً و1400 عرضاً. اليمين يخفي العبّارة. */
    baqbaq_big: {x: 740, y: 1500, plane: 'front'},
    baqbaq_big_right: {x: 2120, y: 1500, plane: 'front'},
    /** أحمال على الرصيف. */
    sacks: {x: 2360, y: 1440, plane: 'front'},
    /** عربة الطحين الثانية في الخلفية بين الأهالي والبوابة، بحجم scale 0.64 (من x = 1046 إلى 1535). */
    flour_cart: {x: 1335, y: 1330, plane: 'front'},
    horn_new: {x: 2420, y: 1450, plane: 'front'},
    /** البوق عند إنزاله قرب البوابة، بحجم scale 0.62. */
    horn_unloaded: {x: 2080, y: 1318, plane: 'front'},
    /** كومة الصناديق بين البوابة وكومة الأحمال. */
    crate_stack: {x: 2030, y: 1310, plane: 'front'},
    /** طاولة التجارب: علم test_table يرسمها، والواقفون خلفها plane back. */
    test_table: {x: TABLE.x, y: TABLE.y, plane: 'front'},
    table_left: {x: TABLE.x - 330, y: 1450, plane: 'back'},
    table_center: {x: TABLE.x, y: 1450, plane: 'back'},
    table_right: {x: TABLE.x + 340, y: 1450, plane: 'back'},
    table_top: {x: TABLE.x, y: TABLE.y - TABLE_TOP + 2, plane: 'front'},
    /** على العبّارة الراسية، مع علم aboard. الحجم size: 0.56 للبالغ، و0.85 لفُتات. */
    cabin: {x: FERRY.x + CABIN.cx, y: line + CABIN.feet, plane: 'back'},
    deck: {x: FERRY.x + DECK.mid, y: line + DECK.y - 12, plane: 'back'},
  },
};

/** تأطيرات مجرّبة: مركز الإطار وارتفاعه h، وتصلح مباشرة لـ focus. */
export const LAKE_DOCK_SHOTS = {
  wide: {x: 1440, y: 810, h: 1620},
  ferry: {x: 1840, y: 640, h: 1080},
  deck: {x: 1630, y: 690, h: 420},
  cabin: {x: 2400, y: 480, h: 580},
  line: {x: 1700, y: 870, h: 400},
  trio: {x: 860, y: 900, h: 1130},
  gate: {x: 1800, y: 850, h: 1100},
  crowd: {x: 780, y: 1000, h: 860},
  table: {x: 1050, y: 920, h: 1250},
  far: {x: 1100, y: 560, h: 420},
} as const;
