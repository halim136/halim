import type {CharacterId, PuppetProps} from '../characters';

/** dx إزاحة أفقية داخل الخلية لتوسيط الوضعية. */
export type SheetPose = {label: string; dx?: number; props: PuppetProps};

/** ثلاث وضعيات لكل شخصية لاختبار المفاصل عند زوايا واسعة. */
export const SHEET_POSES: Record<CharacterId, SheetPose[]> = {
  tala: [
    {label: 'إشارة', props: {emotion: 'happy', mouth: 'D', pose: {upperArmL: -108, lowerArmL: -48, handShapeL: 'open', torso: -3, head: 5, secondary: 3, upperArmR: 20, lowerArmR: -70, handShapeR: 'fist'}}},
    {label: 'مشي', dx: 40, props: {view: 'side', emotion: 'happy', pose: {torso: 2, upperLegR: -30, lowerLegR: 8, footR: -4, upperLegL: 34, lowerLegL: 24, footL: 18, upperArmR: 36, lowerArmR: -26, upperArmL: -24, lowerArmL: -34, rootY: 15, secondary: 4}}},
    {label: 'قفز', dx: 40, props: {view: 'three_quarter', emotion: 'laughing', pose: {upperLegR: 14, lowerLegR: 70, upperLegL: -46, lowerLegL: 78, footL: 10, upperArmR: 118, lowerArmR: 14, upperArmL: -106, lowerArmL: -16, rootY: -70, handShapeL: 'open', handShapeR: 'open', secondary: -9}}},
  ],
  nuwayr: [
    {label: 'تفكير', props: {emotion: 'thinking', pose: {upperArmR: -14, lowerArmR: -138, handR: -4, handShapeR: 'point', upperArmL: 14, lowerArmL: 78, head: -5}}},
    {label: 'مشي', dx: 10, props: {view: 'side', pose: {upperLegR: -26, lowerLegR: 8, footR: -4, upperLegL: 30, lowerLegL: 24, footL: 18, upperArmR: 30, lowerArmR: -24, upperArmL: -20, lowerArmL: -30, rootY: 15, secondary: 9}}},
    {label: 'قفز خوف', dx: 56, props: {view: 'three_quarter', emotion: 'scared', pose: {upperArmR: 62, lowerArmR: -160, upperArmL: -44, lowerArmL: -92, handShapeR: 'open', handShapeL: 'open', upperLegR: 34, lowerLegR: 34, upperLegL: -44, lowerLegL: 74, footL: 12, torso: -5, rootY: -60, secondary: -10}}},
  ],
  salwan: [
    {label: 'ترحيب', dx: -50, props: {emotion: 'happy', mouth: 'C', pose: {upperArmL: -44, lowerArmL: -88, handShapeL: 'open', head: 3}}},
    {label: 'مشي', props: {view: 'side', emotion: 'neutral', pose: {upperLegR: -18, lowerLegR: 6, upperLegL: 18, lowerLegL: 18, footL: 10, rootY: 10, upperArmL: -18, secondary: 4}}},
    {label: 'إصغاء', props: {view: 'three_quarter', emotion: 'thinking', prop: false, pose: {torso: -3, head: -5, upperArmR: 112, lowerArmR: 204, handR: 6, handShapeR: 'relaxed', upperArmL: 4}}},
  ],
  futat: [
    {label: 'خطبة', props: {emotion: 'angry', mouth: 'D', pose: {upperArmR: 34, upperArmL: -86, lowerArmL: -60, handShapeL: 'point', handShapeR: 'fist', head: -4, torso: -3, secondary: -3}}},
    {label: 'مشي', props: {view: 'side', emotion: 'happy', pose: {upperLegR: 30, footR: -20, upperLegL: -34, footL: 20, upperArmR: -26, upperArmL: -10, secondary: 9, torso: 4}}},
    {label: 'قفز خوف', props: {view: 'three_quarter', emotion: 'scared', pose: {rootY: -44, squash: 1.06, upperArmR: 88, upperArmL: -74, lowerArmL: -30, upperLegR: 24, upperLegL: -26, handShapeL: 'open', handShapeR: 'open', secondary: 10}}},
  ],
  baqbaq: [
    {label: 'يغلق فمه', props: {emotion: 'scared', pose: {upperArmR: -93, lowerArmR: -43, handR: 30, upperArmL: 92, lowerArmL: 46, handL: -32, secondary: 5}}},
    {label: 'مشي', props: {view: 'side', emotion: 'sad', pose: {upperLegR: 26, footR: -16, upperLegL: -30, footL: 18, upperArmR: -30, upperArmL: -8, torso: 4, head: 4, secondary: 8}}},
    {label: 'ذعر', props: {view: 'three_quarter', emotion: 'scared', pose: {rootY: -34, squash: 1.05, upperArmR: 84, lowerArmR: 30, upperArmL: -76, lowerArmL: -40, upperLegR: 20, upperLegL: -24, handShapeL: 'open', handShapeR: 'open', secondary: -8}}},
  ],
  haddar: [
    {label: 'ترحيب', dx: 24, props: {emotion: 'happy', mouth: 'D', pose: {upperArmR: 78, lowerArmR: 78, handShapeR: 'open', upperArmL: -26, lowerArmL: 112, handL: -30, handShapeL: 'fist', torso: 2, head: -4, secondary: 6}}},
    {label: 'مشي', props: {view: 'side', pose: {torso: 2, upperLegR: -26, lowerLegR: 8, footR: -4, upperLegL: 30, lowerLegL: 24, footL: 18, upperArmR: 30, lowerArmR: -14, upperArmL: -24, lowerArmL: -26, rootY: 14, secondary: -4}}},
    {label: 'تنبيه بجد', props: {view: 'three_quarter', emotion: 'angry', mouth: 'C', pose: {upperArmL: -40, lowerArmL: -120, handShapeL: 'point', upperArmR: 32, lowerArmR: -88, handR: 20, handShapeR: 'fist', head: 3}}},
  ],
  sunbula: [
    {label: 'عجن', dx: -20, props: {view: 'three_quarter', emotion: 'happy', pose: {torso: 6, head: 4, upperArmR: -47, lowerArmR: -18, handShapeR: 'fist', upperArmL: 38, lowerArmL: -96, handShapeL: 'fist', secondary: 5}}},
    {label: 'مشي', props: {view: 'side', emotion: 'neutral', pose: {torso: 2, upperLegR: -26, lowerLegR: 8, footR: -4, upperLegL: 30, lowerLegL: 24, footL: 18, upperArmR: 28, lowerArmR: -10, upperArmL: -24, lowerArmL: -30, rootY: 12, secondary: 8}}},
    {label: 'حماسة', props: {emotion: 'laughing', mouth: 'D', pose: {upperArmR: 70, lowerArmR: 84, upperArmL: -70, lowerArmL: -84, handShapeR: 'open', handShapeL: 'open', head: 4, torso: -2, secondary: -7}}},
  ],
};
