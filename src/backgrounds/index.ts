import {captainBook, captainBookOpen} from './props/captain_book';
import {crate} from './props/crate';
import {flourSack} from './props/flour_sack';
import {hornNew} from './props/horn_new';
import {onion} from './props/onion';
import {onionVest} from './props/onion_vest';
import {papers} from './props/papers';
import {sock} from './props/sock';
import {sockFlag} from './props/sock_flag';
import {teaGlass} from './props/tea_glass';
import {testTable} from './props/test_table';
import {lakeDock} from './lake_dock';
import {radioStudio} from './radio_studio';
import type {BackgroundDef, PropDef} from './types';

export const BACKGROUNDS: Record<string, BackgroundDef> = {[radioStudio.id]: radioStudio, [lakeDock.id]: lakeDock};
export const PROPS: Record<string, PropDef> = Object.fromEntries([
  sock, sockFlag, papers, teaGlass, flourSack, crate, hornNew, onion, onionVest, captainBook, captainBookOpen, testTable,
].map((p) => [p.id, p]));

export {LAKE_DOCK_SHOTS} from './lake_dock';
export {RADIO_STUDIO_SHOTS} from './radio_studio';
export * from './types';
