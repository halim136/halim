import {futat} from './futat';
import {nuwayr} from './nuwayr';
import {salwan} from './salwan';
import {tala} from './tala';
import type {CharacterDef, CharacterId} from './types';

/** سجل الشخصيات. مرتب بترتيب صف الأطوال. */
export const CHARACTERS: Record<CharacterId, CharacterDef> = {tala, nuwayr, salwan, futat};
export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[];

export * from './types';
export {palette} from './palette';
