/** المصدر الوحيد لألوان الشخصيات. ألوان كل شخصية في ملفها داخل colors/. */
import {futat} from './colors/futat';
import {baqbaq} from './colors/baqbaq';
import {haddar} from './colors/haddar';
import {nuwayr} from './colors/nuwayr';
import {salwan} from './colors/salwan';
import {sunbula} from './colors/sunbula';
import {tala} from './colors/tala';
import {rich, tone} from './colors/tone';

export type {RichTone, Tone} from './colors/tone';

const vest = {body: rich('#F47B20', '#D4600F', '#33252B', '#FFA257'), strap: '#3A4A5A', buckle: '#F4F1E6', band: '#F6E27A'} as const;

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
  baqbaq,
  haddar,
  sunbula,
  /** سترات النجاة: لون واحد للجميع كي تُقرأ علامة سلامة. */
  vest,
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
