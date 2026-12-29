import type {FC, ReactNode} from 'react';

export const VIEWS = ['front', 'three_quarter', 'side'] as const;
export type View = (typeof VIEWS)[number];

export const EMOTIONS = [
  'neutral', 'happy', 'sad', 'angry', 'surprised', 'scared', 'thinking', 'laughing',
] as const;
export type Emotion = (typeof EMOTIONS)[number];

/** أشكال Rhubarb: A مغلق، B أسنان متقاربة، C مفتوح، D واسع، E مدوّر، F زمّ، G أسنان على الشفة، H لسان مرفوع، X راحة. */
export const MOUTHS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'] as const;
export type Mouth = (typeof MOUTHS)[number];

/** شكل الكف. رسم بديل وليس زاوية. */
export type HandShape = 'relaxed' | 'open' | 'point' | 'fist';

/**
 * زوايا المفاصل بالدرجات، وهي إزاحة عن وضع الراحة: صفر = راحة.
 * الموجب = مع عقارب الساعة على الشاشة (قبل flip). فالذراع المتدلية بزاوية موجبة تتجه يسار الشاشة.
 * R/L يمين الشخصية ويسارها: R على يسار الشاشة في الأمامي، وهو الطرف القريب في الزاويتين الأخريين.
 * الزاويتان three_quarter وside تنظران إلى يمين الشاشة.
 */
export type Pose = {
  torso?: number;
  head?: number;
  upperArmL?: number;
  upperArmR?: number;
  lowerArmL?: number;
  lowerArmR?: number;
  handL?: number;
  handR?: number;
  upperLegL?: number;
  upperLegR?: number;
  lowerLegL?: number;
  lowerLegR?: number;
  footL?: number;
  footR?: number;
  /** حركة ثانوية: هوائي تالة وكعكتاها، طرفا شريط نوير، ذيل حجاب سلوان، رداء فتات. */
  secondary?: number;
  /** إزاحة الجذر بوحدات رسم الشخصية. y السالبة إلى أعلى. */
  rootX?: number;
  rootY?: number;
  /** 1 = طبيعي، أقل = انضغاط، أكثر = تمدد. يحفظ المساحة تقريباً ومركزه الأرض. */
  squash?: number;
  handShapeL?: HandShape;
  handShapeR?: HandShape;
};

/** نقطة تعليق: قرن فتات، أو الكف اليمنى لبقية الشخصيات. */
export type AttachSlot = 'horn' | 'handR';
export type Attachment = {
  slot: AttachSlot;
  /** يُرسم بوحدات رسم الشخصية، والأصل (0,0) عند نقطة التعليق. */
  node: ReactNode;
  /** يلغي دوران الأجزاء الأم فيبقى المعلَّق رأسياً (قبل flip). */
  upright?: boolean;
};

export type PuppetProps = {
  view?: View;
  emotion?: Emotion;
  mouth?: Mouth;
  pose?: Pose;
  /** 0 مفتوحة، 1 مغلقة. */
  blink?: number;
  /** من -1 إلى 1. x الموجب يمين الشاشة قبل flip، وy الموجب إلى أسفل. */
  lookAt?: {x: number; y: number};
  flip?: boolean;
  /** إظهار الغرض الملازم (فنجان سلوان). الافتراضي true. */
  prop?: boolean;
  /** سترة نجاة مقفلة. لازمة على المرسى والعبّارة. الافتراضي false. */
  vest?: boolean;
  /** أغراض معلّقة بنقاط ثابتة على الدمية. */
  attachments?: Attachment[];
};

export type Pt = readonly [number, number];

/** نقاط المفاصل بوحدات رسم الشخصية، والأصل (0,0) بين القدمين على الأرض. */
export type Pivots = {
  hips: Pt;
  neck: Pt;
  shoulderL: Pt;
  shoulderR: Pt;
  hipL: Pt;
  hipR: Pt;
  /** أطوال العظام: عضد، ساعد، فخذ، ساق. */
  bones: {upperArm: number; lowerArm: number; upperLeg: number; lowerLeg: number};
};

export type CharacterId = 'tala' | 'nuwayr' | 'salwan' | 'futat' | 'baqbaq' | 'haddar' | 'sunbula';

/** الوهاميش: جسم حجري رأسه جسمه، وأطراف قصيرة. تختار الحركات لها سعات أصغر. */
export const isWahmoush = (id: CharacterId): boolean => id === 'futat' || id === 'baqbaq';

export type CharacterDef = {
  id: CharacterId;
  nameAr: string;
  /** الطول بوحدة رأس تالة. */
  heads: number;
  /** الطول بوحدات الرسم، من الأرض إلى أعلى نقطة. */
  height: number;
  /** معامل التحويل من وحدات الرسم إلى عالم السلسلة، حيث رأس تالة = 250 وحدة. */
  worldScale: number;
  /** ما يعلو قمة الجمجمة (هوائي تالة) بوحدات الرسم، لتوسيع الإطارات. */
  overhead?: number;
  viewBox: string;
  /** مركز الرأس ونصف قطر الإطار، للقطات القريبة. */
  headFrame: {x: number; y: number; r: number};
  /** مركز الفم ونصف قطر الإطار، لورقة أشكال الفم. */
  mouthFrame: {x: number; y: number; r: number};
  pivots: Record<View, Pivots>;
  Component: FC<PuppetProps>;
};
