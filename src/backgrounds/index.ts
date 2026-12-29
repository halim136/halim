import {papers} from './props/papers';
import {sock} from './props/sock';
import {sockFlag} from './props/sock_flag';
import {teaGlass} from './props/tea_glass';
import {radioStudio} from './radio_studio';
import type {BackgroundDef, PropDef} from './types';

export const BACKGROUNDS: Record<string, BackgroundDef> = {[radioStudio.id]: radioStudio};
export const PROPS: Record<string, PropDef> = Object.fromEntries([sock, sockFlag, papers, teaGlass].map((p) => [p.id, p]));

export {RADIO_STUDIO_SHOTS} from './radio_studio';
export * from './types';
