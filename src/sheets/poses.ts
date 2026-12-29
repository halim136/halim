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
  baqbaq: [],
  haddar: [],
  sunbula: [],
};
