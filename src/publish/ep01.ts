/** مواد نشر الحلقة 1: ثلاث صور مصغّرة وثلاثة مقاطع عمودية. الإطارات من episodes/ep01/timeline.json. */
import type {ShortSpec} from './Short';
import type {ThumbSpec} from './Thumbnail';

const YELLOW = '#FFD93B';
const WHITE = '#FFFBF0';

export const thumbs: ThumbSpec[] = [
  {
    shot: {
      id: 'thumb_1', scene: 1, background: 'lake_dock', values: {ferry_load: 0.6},
      camera: {from: 'medium', focus: {x: 1490, y: 640, h: 720}},
      characters: [{id: 'tala', x: 0.375, plane: 'front', view: 'three_quarter', emotion: 'surprised', motion: 'idle', vest: true, size: 1.35, lookAt: {x: 0.7, y: 0.1}}],
      padFrames: 240,
    },
    frame: 70, lines: ['هل تغرق', 'العبّارة؟'], size: 160, x: 930, y: 170, colors: [WHITE, YELLOW],
  },
  {
    shot: {
      id: 'thumb_2', scene: 1, background: 'workshop',
      camera: {from: 'medium', focus: {x: 1290, y: 880, h: 560}},
      characters: [
        {id: 'nuwayr', anchor: 'nuwayr_low', emotion: 'surprised', motion: 'idle', lookAt: 'water_bowl'},
        {id: 'tala', anchor: 'tala_low', flip: true, emotion: 'surprised', motion: 'idle', lookAt: 'water_bowl'},
      ],
      props: [{id: 'water_bowl', values: {content: 3, drop: 1}}, {id: 'clay_ball'}],
      padFrames: 240,
    },
    frame: 40, lines: ['تغرق أم تطفو؟'], size: 144, x: 640, y: 162, colors: [YELLOW],
  },
  {
    shot: {
      id: 'thumb_3', scene: 1, background: 'mountain_path', values: {ferry_load: 1},
      camera: {from: 'medium', focus: {x: 1590, y: 1190, h: 720}},
      characters: [
        {id: 'futat', anchor: 'futat_birth', emotion: 'scared', motion: 'scared', lookAt: 'baqbaq'},
        {id: 'baqbaq', anchor: 'birth', flip: true, emotion: 'scared', motion: 'idle', size: 0.95, lookAt: 'futat'},
      ],
      padFrames: 240,
    },
    frame: 40, lines: ['كل ثقيل', 'يغرق؟'], size: 160, x: 320, y: 170, colors: [WHITE, YELLOW],
  },
];

export const shorts: ShortSpec[] = [
  {
    // المشهد 12: الخوذة تطفو، ثم الكرة تغرق والقارب يطفو من القطعة نفسها.
    hook: ['القطعة نفسها:', 'تغرق أم تطفو؟'],
    segments: [[12137, 13224]],
    crops: {
      ep01_s12_sh01: [980, 1060], ep01_s12_sh02: [900], ep01_s12_sh03: [1080, 960], ep01_s12_sh04: [960], ep01_s12_sh05: [1290], ep01_s12_sh06: [1060],
      ep01_s12_sh07: [760], ep01_s12_sh08: [1280, 960, 1280], ep01_s12_sh09: [960, 900, 960, 960], ep01_s12_sh10: [1100],
    },
    // من السكتات المقيسة في الصوت، فلا تسبق الترجمة النتيجة.
    breaks: {ep01_s12_l009: [[3, 53]], ep01_s12_l010: [[3, 46], [4, 77], [7, 143]], ep01_s12_l011: [[4, 77]]},
  },
  {
    // المشهد 4: يولد بَقْباق صغيراً، ثم يكبر حين يصدّقه شخص جديد.
    hook: ['وُلد الآن...', 'وهو قلق جداً!'],
    segments: [[2492, 3204]],
    crops: {
      ep01_s04_sh02: [860, 1000], ep01_s04_sh03: [1150], ep01_s04_sh04: [[{at: 0, crop: 634}, {at: 24, crop: 1286}], 960], ep01_s04_sh05: [900, 1080],
      ep01_s04_sh06: [634], ep01_s04_sh07: [800, 1240],
    },
  },
  {
    // سؤال الدرس من المشهد 21، وجوابه من آخر المشهد 13.
    hook: ['لماذا طفا القارب؟'],
    segments: [[25479, 25582], [14681, 15134]],
    crops: {ep01_s21_sh09: [1000], ep01_s13_sh12: [1130, 1080], ep01_s13_sh13: [[860, 760], 1040, 960]},
    breaks: {ep01_s13_l013: [[5, 70]], ep01_s13_l014: [[4, 83], [10, 180]]},
    notes: {ep01_s13_sh13: 'كبّرنا فرق الماء لتراه بوضوح'},
  },
];
