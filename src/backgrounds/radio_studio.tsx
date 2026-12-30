/** إذاعة رَجْع: الاستوديو. الطبقات من الأبعد إلى الأقرب. */
import {DeskLayer} from './radio-studio/desk';
import {FloorLayer} from './radio-studio/floor';
import {FrontLayer} from './radio-studio/front';
import {FurnitureLayer} from './radio-studio/furniture';
import {ViewLayer} from './radio-studio/view';
import {WallLayer} from './radio-studio/wall';
import type {BackgroundDef} from './types';

/** أعلام المشهد: mountain_flag (الافتراضي مطفأ)، on_air (الافتراضي مضاء). */
export const radioStudio: BackgroundDef = {
  id: 'radio_studio',
  nameAr: 'إذاعة رَجْع',
  floorY: 1480,
  layers: [
    {id: 'view', depth: 0.65, plane: 'behind', Component: ViewLayer},
    {id: 'wall', depth: 0.96, plane: 'behind', Component: WallLayer},
    {id: 'floor', depth: 1, plane: 'behind', Component: FloorLayer},
    {id: 'furniture', depth: 0.98, plane: 'behind', Component: FurnitureLayer},
    {id: 'desk', depth: 1, plane: 'mid', Component: DeskLayer},
    {id: 'front', depth: 1.15, plane: 'front', Component: FrontLayer},
  ],
  anchors: {
    nuwayr_desk: {x: 1200, y: 1420, plane: 'back'},
    tala_mic: {x: 1560, y: 1420, plane: 'back'},
    salwan_desk: {x: 1945, y: 1420, plane: 'back'},
    /** على سطح الطاولة بين نوير وتالة. */
    futat_desk: {x: 1384, y: 1092, plane: 'front'},
    futat_mic: {x: 1660, y: 1100, plane: 'front'},
    papers_desk: {x: 1560, y: 1104, plane: 'front'},
    tea_glass_desk: {x: 1960, y: 1098, plane: 'front'},
    center: {x: 1440, y: 1480, plane: 'front'},
    /** الكرسي النائم: خلف الطاولة بين نوير وعمود القوس. */
    chair_blanket: {x: 992, y: 1420, plane: 'back'},
    window: {x: 560, y: 1480, plane: 'front'},
    shelf: {x: 2080, y: 1480, plane: 'front'},
    door: {x: 2700, y: 1480, plane: 'front'},
  },
};

/**
 * تأطيرات مجرّبة بوحدات العالم: مركز الإطار وارتفاعه h، وتصلح مباشرة لـ focus في محرك الكاميرا.
 * في المتوسطة يقع أسفل 18% من الإطار (الترجمة) على واجهة الطاولة.
 */
export const RADIO_STUDIO_SHOTS = {
  wide: {x: 1440, y: 810, h: 1620},
  trio: {x: 1570, y: 770, h: 1227},
  nuwayr: {x: 1230, y: 862, h: 800},
  tala: {x: 1590, y: 842, h: 864},
  salwan: {x: 1910, y: 786, h: 1038},
  futat: {x: 1390, y: 1010, h: 318},
  window: {x: 530, y: 545, h: 745},
  peak: {x: 640, y: 400, h: 430},
  shelf: {x: 2440, y: 600, h: 568},
} as const;
