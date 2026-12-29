import {futat} from './futat';
import {baqbaq} from './baqbaq';
import {haddar} from './haddar';
import {nuwayr} from './nuwayr';
import {salwan} from './salwan';
import {sunbula} from './sunbula';
import {tala} from './tala';
import type {CharacterDef, CharacterId} from './types';

/** سجل الشخصيات. مرتب بترتيب صف الأطوال. */
export const CHARACTERS: Record<CharacterId, CharacterDef> = {tala, nuwayr, salwan, futat, baqbaq, haddar, sunbula};
export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[];

export * from './types';
export {palette} from './palette';
