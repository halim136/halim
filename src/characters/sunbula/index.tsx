/** الخالة سُنبلة. هيكل مؤقت من nuwayr حتى يُرسم التصميم. */
import {nuwayr, REST as BASE_REST} from '../nuwayr';
import type {CharacterDef, View} from '../types';

export const REST = BASE_REST;
/** مقدمة الحذاء عن الكاحل، والذقن بإحداثيات الجذع. تستعملهما الحركات. */
export const TOE = 60;
export const CHIN: Record<View, [number, number]> = {front: [0, -668], three_quarter: [26, -668], side: [48, -668]};

export const sunbula: CharacterDef = {...nuwayr, id: 'sunbula', nameAr: 'الخالة سُنبلة'};
