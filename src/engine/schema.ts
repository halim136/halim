/** مخططات كل ملفات JSON. بلا React: تستعملها السكربتات والاختبارات أيضاً. */
import {z} from 'zod';
import {EMOTIONS, VIEWS} from '../characters/types';
import {MOTION_NAMES} from '../motions/names';

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const CHARACTER_ID = z.enum(['tala', 'nuwayr', 'salwan', 'futat', 'baqbaq', 'haddar', 'sunbula']);
/** من يتكلم في السيناريو. الشخصية الجديدة تُضاف هنا أولاً، ثم إلى CHARACTER_ID حين تُرسم دميتها. */
export const SPEAKER_ID = CHARACTER_ID;
export type SpeakerId = z.infer<typeof SPEAKER_ID>;
const id = z.string().regex(/^[A-Za-z0-9_-]+$/, 'معرّف بحروف لاتينية وأرقام و_ و- فقط');
export const episodeId = id;
const frames = z.number().int().min(0);
const emotion = z.enum(EMOTIONS);
const view = z.enum(VIEWS);
const motion = z.enum(MOTION_NAMES);

/* ---------- script.json ---------- */

export const scriptLine = z.strictObject({
  id,
  scene: z.number().int().positive(),
  character: SPEAKER_ID,
  text: z.string().trim().min(1),
  text_tts: z.string().trim().min(1),
  emotion,
  delivery: z.string(),
  learning_point: z.string().nullable(),
  /** ضبط توليد الصوت لهذه الجملة (scripts/tts.py). لا أثر له في المحرّك. */
  tts_seed: z.number().int().optional(),
  tts_style: z.string().optional(),
  /** ديسيبل يضيفه المازج لهذه الجملة وحدها حين يكون تسجيلها خافتاً. */
  gain: z.number().min(-12).max(8).optional(),
});
export type ScriptLine = z.infer<typeof scriptLine>;
export const scriptSchema = z.array(scriptLine).min(1);

/* ---------- shots.json ---------- */

/** لحظة داخل اللقطة: رقم إطار من أولها، أو بداية جملة (أو نهايتها) مع إزاحة. */
export const atSchema = z.union([
  frames,
  z.strictObject({line: id, edge: z.enum(['start', 'end']).default('start'), offset: z.number().int().default(0)}),
]);
export type At = z.infer<typeof atSchema>;

/** هدف النظر: اتجاه (-1..1 على الشاشة)، أو معرّف شخصية، أو anchor، أو camera، أو auto (ينظر إلى المتكلم). */
export const lookAtSchema = z.union([
  z.strictObject({x: z.number().min(-1).max(1), y: z.number().min(-1).max(1)}),
  z.string().min(1),
]);
export type LookAt = z.infer<typeof lookAtSchema>;

/** upright (الافتراضي): يبقى الغرض رأسياً مهما دارت اليد. false يثبته على زاوية الكف. */
const attachment = z.strictObject({slot: z.enum(['horn', 'handR']), prop: id, upright: z.boolean().optional(), /** تكبير الغرض عن حجمه في العالم. */ scale: z.number().positive().max(3).optional(), /** ميل ثابت بالدرجات. السالب يدفع الطرف السفلي إلى الأمام. */ tilt: z.number().min(-90).max(90).optional()});
export type AttachmentRef = z.infer<typeof attachment>;

const params = z.strictObject({
  intensity: z.number().min(0.2).max(1.8), tempo: z.number().min(0.4).max(2), hand: z.enum(['L', 'R']),
  aim: z.number().min(-60).max(70), height: z.number().min(0.02).max(0.8), seat: z.number().min(0).max(0.6),
  count: z.number().int().min(1).max(10), every: z.number().int().min(6),
}).partial();

const state = {
  motion: motion.optional(),
  emotion: emotion.optional(),
  view: view.optional(),
  flip: z.boolean().optional(),
  lookAt: lookAtSchema.optional(),
  params: params.optional(),
  /** غرض في الكف اليمنى. null يُفرغها. */
  hold: id.nullable().optional(),
  attachments: z.array(attachment).optional(),
  /** إظهار فنجان سلوان. */
  cup: z.boolean().optional(),
  /** سترة نجاة مقفلة. */
  vest: z.boolean().optional(),
  /** عينان مغمضتان: نوم أو تمنٍّ. */
  asleep: z.boolean().optional(),
  /** حجم الوهموش نسبةً إلى حجمه المرجعي. تغييره في beat ينمو أو يتقلص بنعومة. */
  size: z.number().min(0.1).max(8).optional(),
};

const place = {
  /** نسبة من عرض العالم 0..1 (مركز القدمين). */
  x: z.number().min(-0.3).max(1.3).optional(),
  anchor: id.optional(),
  /** إزاحة عن anchor أو x بوحدات العالم. */
  dx: z.number().min(-2880).max(2880).optional(),
};

export const beatSchema = z.strictObject({
  at: atSchema,
  ...state,
  ...place,
  /** حركة ما بعد الوصول إذا غيّر beat الموضع. الافتراضي idle. */
  then: motion.optional(),
  /** إطارات الانتقال إلى الموضع الجديد. الافتراضي من سرعة المشي الطبيعية. */
  frames: z.number().int().min(6).optional(),
});
export type Beat = z.infer<typeof beatSchema>;

const travel = z.strictObject({
  /** حافة إطار الكاميرا، أو نسبة من عرض العالم. */
  side: z.union([z.enum(['left', 'right']), z.number().min(-0.3).max(1.3)]),
  motion: z.enum(['walk', 'run', 'jump']).default('walk'),
  /** بداية الدخول، أو بداية الخروج (الافتراضي: كي يكتمل الخروج مع نهاية اللقطة). */
  at: atSchema.optional(),
  frames: z.number().int().min(6).optional(),
});

export const shotCharacter = z.strictObject({
  id: CHARACTER_ID,
  ...state,
  ...place,
  motion: motion.default('idle'),
  /** إن غاب التعبير تبع جمل الشخصية نفسها، وإلا neutral. */
  emotion: emotion.optional(),
  view: view.default('three_quarter'),
  /** طبقة الوقوف. الافتراضي من anchor، وإلا front. */
  plane: z.enum(['back', 'front']).optional(),
  /** إطارات تسبق أول اللقطة، فتبدأ الحركة الأولى وهي مستقرة لا من وضع الوقوف. */
  warm: frames.optional(),
  enter: travel.optional(),
  exit: travel.optional(),
  beats: z.array(beatSchema).default([]),
}).refine((c) => c.x !== undefined || c.anchor !== undefined, {message: 'حدد x أو anchor'});
export type ShotCharacter = z.infer<typeof shotCharacter>;

export const CAMERA_SIZES = ['wide', 'medium', 'close', 'extreme_close', 'two_shot'] as const;
export const CAMERA_MOVES = ['static', 'push_in', 'pull_out', 'pan', 'follow', 'shake'] as const;
const size = z.enum(CAMERA_SIZES);
/** شخصية أو anchor، أو قائمة منها (two_shot)، أو نقطة في العالم مع ارتفاع إطار اختياري. */
const focus = z.union([id, z.array(id).min(1).max(4), z.strictObject({x: z.number(), y: z.number(), h: z.number().min(90).max(1620).optional()})]);
export type Focus = z.infer<typeof focus>;

export const cameraSchema = z.strictObject({
  from: size,
  to: size.optional(),
  move: z.enum(CAMERA_MOVES).default('static'),
  focus: focus.optional(),
  /** هدف نهاية الحركة. لازم مع pan. */
  toFocus: focus.optional(),
  /** تأخير بداية الحركة وعدد إطاراتها. الافتراضي طوال اللقطة. */
  delay: frames.optional(),
  frames: z.number().int().min(4).optional(),
  /** إزاحة التأطير بوحدات العالم. */
  dx: z.number().optional(),
  dy: z.number().optional(),
}).refine((c) => c.move !== 'pan' || c.toFocus !== undefined, {message: 'pan يحتاج toFocus'})
  .refine((c) => (c.move !== 'push_in' && c.move !== 'pull_out') || c.to !== undefined, {message: 'push_in وpull_out يحتاجان to'});
export type Camera = z.infer<typeof cameraSchema>;

/**
 * قيم رقمية تتغير داخل اللقطة (حمولة العبّارة، مستوى الماء). رقم ثابت، أو مفاتيح:
 * أول مفتاح قيمة البداية، وكل مفتاح بعده ينتقل إلى قيمته بنعومة خلال frames من لحظته.
 */
const valueKey = z.strictObject({at: atSchema.default(0), to: z.number(), frames: z.number().int().min(0).default(24)});
export const valuesSchema = z.record(z.string(), z.union([z.number(), z.array(valueKey).min(1)]));
export type Values = z.infer<typeof valuesSchema>;

const propObject = z.strictObject({
  id, ...place, y: z.number().optional(), dy: z.number().optional(),
  plane: z.enum(['back', 'front']).optional(), scale: z.number().positive().optional(), flip: z.boolean().optional(),
  /** ظهور الغرض واختفاؤه داخل اللقطة (حين تلتقطه شخصية مثلاً). */
  from: atSchema.optional(), until: atSchema.optional(),
  values: valuesSchema.optional(),
});
export type ShotProp = z.infer<typeof propObject>;
/** اسم وحده: يوضع عند anchor بالاسم نفسه أو `<id>_desk`. */
export const shotProp = z.union([id.transform((v): ShotProp => ({id: v})), propObject]);
export const shotSfx = z.union([
  id.transform((v) => ({id: v, at: 0 as At, gain: 0})),
  z.strictObject({id, at: atSchema.default(0), /** ديسيبل */ gain: z.number().min(-40).max(12).default(0)}),
]);

/** كتابة على الشاشة. أرقام غربية. لا تكشف جواباً قبل نطقه. */
const shotTitle = z.strictObject({
  kind: z.enum(['title', 'note', 'step', 'summary']),
  text: z.string().trim().min(1).max(90),
  /** سطر ثانٍ لبطاقة العنوان. */
  sub: z.string().optional(),
  /** رقم الخطوة، ويحدد موضعها. */
  n: z.number().int().min(1).max(5).optional(),
  at: atSchema.default(0),
  until: atSchema.optional(),
  /** ظاهرة من اللقطة السابقة، فلا تُعاد حركة دخولها. */
  held: z.boolean().default(false),
}).refine((t) => t.kind !== 'step' || t.n !== undefined, {message: 'الخطوة تحتاج n'});
export type ShotTitle = z.infer<typeof shotTitle>;

export const shotSchema = z.strictObject({
  id,
  scene: z.number().int().positive(),
  background: id,
  time: z.enum(['day', 'evening']).default('day'),
  flags: z.record(z.string(), z.boolean()).default({}),
  values: valuesSchema.default({}),
  camera: cameraSchema,
  /** قطع الكاميرا داخل اللقطة الواحدة، بلا قطع في التمثيل. */
  cuts: z.array(z.strictObject({at: atSchema, camera: cameraSchema})).default([]),
  /** الانتقال من اللقطة السابقة. */
  transition: z.enum(['cut', 'fade', 'dissolve']).default('cut'),
  transitionFrames: z.number().int().min(4).max(48).default(12),
  /** تلاشٍ إلى الأسود في آخر اللقطة. */
  fadeOut: frames.default(0),
  characters: z.array(shotCharacter).default([]),
  props: z.array(shotProp).default([]),
  lines: z.array(id).default([]),
  sfx: z.array(shotSfx).default([]),
  titles: z.array(shotTitle).default([]),
  /** معرّف ملف في audio/music. اللقطات المتجاورة بالمعرّف نفسه تتصل. */
  music: id.nullable().default(null),
  /** صمت الصورة قبل الجملة الأولى، وبين الجمل، وبعد الأخيرة. */
  leadFrames: frames.default(0),
  gapFrames: frames.default(5),
  padFrames: frames.default(10),
  /** صمت أو سواد مقصود، فلا يعدّه qa خطأ. */
  allowSilence: z.boolean().default(false),
  allowBlack: z.boolean().default(false),
  /** بطاقات الترجمة يدوياً: لكل جملة [رقم أول كلمة في البطاقة، إطار ظهورها من أول الجملة]. تمنع كشف النكتة قبل نطقها. */
  captionBreaks: z.record(id, z.array(z.tuple([z.number().int().min(1), z.number().int().min(1)])).min(1)).default({}),
  note: z.string().optional(),
}).superRefine((s, ctx) => {
  const seen = new Set<string>();
  for (const c of s.characters) {
    if (seen.has(c.id)) ctx.addIssue({code: 'custom', message: `الشخصية ${c.id} مكررة في اللقطة`, path: ['characters']});
    seen.add(c.id);
  }
  for (const [line, breaks] of Object.entries(s.captionBreaks)) {
    if (!s.lines.includes(line)) ctx.addIssue({code: 'custom', message: `captionBreaks: الجملة ${line} ليست في اللقطة`, path: ['captionBreaks']});
    if (breaks.some((b, i) => i > 0 && (b[0] <= breaks[i - 1][0] || b[1] <= breaks[i - 1][1]))) ctx.addIssue({code: 'custom', message: `captionBreaks ${line}: الكلمات والإطارات تتصاعد`, path: ['captionBreaks']});
  }
  if (s.lines.length === 0 && s.leadFrames + s.padFrames < 12) ctx.addIssue({code: 'custom', message: 'لقطة بلا جمل: اجعل leadFrames + padFrames ‏12 إطاراً على الأقل', path: ['padFrames']});
});
export type Shot = z.infer<typeof shotSchema>;
export const shotsSchema = z.array(shotSchema).min(1);

/* ---------- Rhubarb ---------- */

export const lipsyncSchema = z.object({
  metadata: z.object({soundFile: z.string(), duration: z.number().nonnegative()}),
  mouthCues: z.array(z.object({start: z.number().nonnegative(), end: z.number().nonnegative(), value: z.enum(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'])})).min(1),
});
export type Lipsync = z.infer<typeof lipsyncSchema>;

/* ---------- timeline.json ---------- */

/** كل from مطلق من أول الحلقة، بالإطارات. */
const span = {from: frames, durationInFrames: z.number().int().positive()};
export const timelineLine = z.strictObject({
  id, ...span, character: SPEAKER_ID, text: z.string(), emotion,
  seconds: z.number().positive(),
  /** نسبة إلى المجلد العام audio/. */
  audio: z.string(), lipsync: z.string(),
});
export type TimelineLine = z.infer<typeof timelineLine>;
export const timelineShot = z.strictObject({...shotSchema.shape, ...span, lines: z.array(timelineLine)});
export type TimelineShot = z.infer<typeof timelineShot>;
export const timelineSchema = z.strictObject({
  version: z.literal(1),
  episode: id,
  fps: z.literal(FPS), width: z.literal(WIDTH), height: z.literal(HEIGHT),
  durationInFrames: z.number().int().positive(),
  scenes: z.array(z.strictObject({scene: z.number().int().positive(), ...span})).min(1),
  shots: z.array(timelineShot).min(1),
});
export type Timeline = z.infer<typeof timelineSchema>;

/** يتحقق ويرمي رسالة تذكر الملف والحقل. */
export const parseWith = <T>(schema: z.ZodType<T>, data: unknown, label: string): T => {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const list = r.error.issues.slice(0, 12).map((i) => {
    const el = Array.isArray(data) && typeof i.path[0] === 'number' ? (data[i.path[0]] as {id?: string} | undefined)?.id : undefined;
    return `  - ${el ? `${el}: ` : ''}${i.path.join('.') || '(الجذر)'}: ${i.message}`;
  });
  throw new Error(`${label} غير صالح:\n${list.join('\n')}`);
};
