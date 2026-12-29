/** أسماء الحركات. ملف بلا React كي يستورده المخطط والسكربتات. */
export const MOTION_NAMES = [
  'idle', 'walk', 'run', 'jump', 'wave', 'think', 'laugh', 'scared', 'pick_up', 'sit', 'look_around', 'fall',
  'talk', 'point', 'explain', 'proud_speech', 'shrug', 'gasp', 'lean_in', 'count_fingers', 'sip_tea', 'sad_slump',
  'cover_mouth', 'knead', 'carry',
] as const;
export type MotionName = (typeof MOTION_NAMES)[number];

/** حركات انتقال: طورها يتبع المسافة فلا تنزلق القدم. */
export const TRAVEL_MOTIONS = ['walk', 'run', 'jump'] as const;
export type TravelMotion = (typeof TRAVEL_MOTIONS)[number];

/** معاملات اختيارية مشتركة. كل حركة تأخذ ما يخصها (انظر src/engine/README.md). */
export type MotionParams = {
  /** سعة الحركة. 1 = طبيعي، 0.5 هادئ، 1.4 مبالغ. */
  intensity?: number;
  /** سرعة الإيقاع. */
  tempo?: number;
  /** اليد الفاعلة. سلوان تحمل الفنجان باليمنى فتتحول إلى L. */
  hand?: 'L' | 'R';
  /** زاوية الإشارة: 0 أفقي، موجب إلى أعلى (point). */
  aim?: number;
  /** ارتفاع القفزة بنسبة من طول الشخصية (jump). */
  height?: number;
  /** ارتفاع المقعد بنسبة من طول الشخصية (sit). */
  seat?: number;
  /** عدد الأصابع أو القفزات (count_fingers, jump). */
  count?: number;
  /** تكرار الحركة ذات المرة الواحدة كل عدد من الإطارات. */
  every?: number;
};
