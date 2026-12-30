/**
 * حصاة بَقْباق: قارب وتحته سهم إلى أعلى. الأصل منتصف القاعدة، 92×80، بحجم حصى رف البراهين.
 * pebble_boat_held للكف: مرفوعة فوق القبضة كي لا تغطي الأصابع السهم.
 */
import type {FC} from 'react';
import {Part} from '../../characters/_rig/paint';
import {palette} from '../../characters/palette';
import type {PropDef} from '../types';

const MARK = '#F4F1E4';
export const PebbleBoat: FC<{frame: number; secondary?: number}> = () => (
  <g>
    <Part d="M -46 -34 C -48 -62 -24 -80 4 -79 C 32 -78 48 -58 46 -32 C 44 -8 26 0 0 0 C -26 0 -44 -8 -46 -34 Z" c={palette.baqbaq.body} w={4}
      gloss="M -36 -46 C -33 -62 -20 -70 -6 -71 C -18 -64 -26 -54 -28 -44 Z" />
    <path d="M -25 -55 C -21 -42 -16 -37 -9 -37 H 9 C 16 -37 21 -42 25 -55 C 14 -50 -14 -50 -25 -55 Z" fill={MARK} />
    <path d="M 0 -9 V -26 M -9 -20 L 0 -29 L 9 -20" fill="none" stroke={MARK} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Held: FC<{frame: number}> = ({frame}) => <g transform="translate(0 -24)"><PebbleBoat frame={frame} /></g>;
export const pebbleBoat: PropDef = {id: 'pebble_boat', Component: PebbleBoat};
export const pebbleBoatHeld: PropDef = {id: 'pebble_boat_held', Component: Held};
