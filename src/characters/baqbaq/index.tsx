/** بَقْباق. هيكل مؤقت من futat حتى يُرسم التصميم. */
import {futat, REST as BASE_REST} from '../futat';
import type {CharacterDef, View} from '../types';

export const REST = BASE_REST;
/** مقدمة الحذاء عن الكاحل، والذقن بإحداثيات الجذع. تستعملهما الحركات. */
export const TOE = 40;
export const CHIN: Record<View, [number, number]> = {front: [0, -190], three_quarter: [60, -190], side: [150, -190]};

export const baqbaq: CharacterDef = {...futat, id: 'baqbaq', nameAr: 'بَقْباق', heads: 2.2, worldScale: 1};
