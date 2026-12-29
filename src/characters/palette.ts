/** المصدر الوحيد لألوان الشخصيات. ألوان كل شخصية في ملفها داخل colors/. */
import {futat} from './colors/futat';
import {nuwayr} from './colors/nuwayr';
import {salwan} from './colors/salwan';
import {tala} from './colors/tala';
import {tone} from './colors/tone';

export type {RichTone, Tone} from './colors/tone';

export const palette = {
  common: {
    eyeWhite: '#FFFDF6',
    pupil: '#33211F',
    shine: '#FFFFFF',
    mouthInside: '#7A2B33',
    tongue: '#E5777A',
    teeth: '#FFFBF0',
    sweat: tone('#BFE6F2', '#93CBDD', '#4B8FA8'),
    sole: tone('#FBF1DC', '#E3D2B2', '#9A7F5C'),
  },
  tala,
  nuwayr,
  salwan,
  futat,
  /** ألوان أوراق العرض فقط، لا تُستعمل في الحلقات. */
  sheet: {
    bg: '#F7EFE0',
    card: '#E4EFEE',
    cardAlt: '#EFE3CB',
    ink: '#3B2F2C',
    soft: '#8A7768',
    rule: '#CDBB9E',
  },
} as const;
