import type {FC} from 'react';

/**
 * مساحة العالم 2880×1620. إطار 1920×1080 يعرضها كاملة بتكبير 0.667 (لقطة واسعة).
 * الشخصيات تُرسم بوحدات worldScale دون تكبير إضافي: تالة نحو 900 وحدة، وفتات نحو 137.
 */
export const WORLD = {width: 2880, height: 1620} as const;

export type LayerProps = {
  /** إطار المشهد، لحركة محيطة خفيفة محسوبة منه فقط. */
  frame: number;
  time: 'day' | 'evening';
  /** مفاتيح حالة المشهد، مثل {mountain_flag: true}. */
  flags?: Record<string, boolean>;
  /** قيم متصلة لحالة المشهد، مثل {ferry_load: 0.5}. كل طبقة تقرؤها بقيمة افتراضية. */
  values?: Record<string, number>;
};

export type BackgroundLayer = {
  id: string;
  /** 1 = يتحرك مع الشخصيات. أقل = أبعد وأبطأ. أكثر = مقدمة أسرع. */
  depth: number;
  /** behind: خلف كل الشخصيات. mid: بين شخصيات back وfront. front: أمام الجميع. */
  plane: 'behind' | 'mid' | 'front';
  Component: FC<LayerProps>;
};

/** نقطة وقوف بوحدات العالم. القدمان عند (x, y). */
export type Anchor = {x: number; y: number; plane: 'back' | 'front'};

export type BackgroundDef = {
  id: string;
  nameAr: string;
  layers: BackgroundLayer[];
  /** y الأرض لشخصيات plane='front'. */
  floorY: number;
  anchors: Record<string, Anchor>;
};

export type PropDef = {
  id: string;
  /** يُرسم والأصل (0,0) عند نقطة الارتكاز أو التعليق، بوحدات العالم. */
  Component: FC<{frame: number; secondary?: number; values?: Record<string, number>}>;
  /** فيه كتابة أو أرقام: لا يُعكس حين تمسكه شخصية معكوسة. */
  readable?: boolean;
};
