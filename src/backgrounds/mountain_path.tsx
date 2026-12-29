/** الطريق إلى جبل رَجّاع، فوق البلدة والبحيرة. */
import {BIRTH, PathFrontLayer, PathGroundLayer, PebblesLayer, ROCK, RockLayer} from './mountain-path/ground';
import {PathSkyLayer, SMALL_FERRY, ValleyLayer} from './mountain-path/view';
import type {BackgroundDef} from './types';

/**
 * flags: late (العصر، مثل values.late = 1).
 * values: late 0..1، pebbles 0..2 (1 متلامسة، وحتى 2 تذوب في غبار)، ferry_load 0..1 (الافتراضي 0)، dock_cargo 0..8 على الرصيف البعيد.
 */
export const mountainPath: BackgroundDef = {
  id: 'mountain_path',
  nameAr: 'الطريق إلى الجبل',
  floorY: 1480,
  layers: [
    {id: 'sky', depth: 0.6, plane: 'behind', Component: PathSkyLayer},
    {id: 'valley', depth: 0.8, plane: 'behind', Component: ValleyLayer},
    {id: 'ground', depth: 1, plane: 'behind', Component: PathGroundLayer},
    {id: 'pebbles', depth: 1, plane: 'behind', Component: PebblesLayer},
    {id: 'rock', depth: 1, plane: 'mid', Component: RockLayer},
    {id: 'front', depth: 1.15, plane: 'front', Component: PathFrontLayer},
  ],
  anchors: {
    left: {x: 330, y: 1480, plane: 'front'},
    /** الجلوس على الصخرة بحركة sit والمقعد الافتراضي. */
    sit_left: {x: ROCK.x - 235, y: 1480, plane: 'front'},
    sit_right: {x: ROCK.x + 235, y: 1480, plane: 'front'},
    /** لفُتات: مخفي تماماً خلف الصخرة، ثم فوقها بين الجالسَين. */
    behind_rock: {x: ROCK.x + 10, y: 1440, plane: 'back'},
    rock_top: {x: ROCK.x + 10, y: ROCK.top - 24, plane: 'front'},
    center: {x: 1440, y: 1480, plane: 'front'},
    /** ملتقى الحصيات. يتسع لبَقْباق حتى 900 وحدة دون أن يبلغ futat_birth. */
    birth: {x: BIRTH.x, y: BIRTH.y, plane: 'front'},
    futat_birth: {x: 1270, y: 1490, plane: 'front'},
    /** الصخرة الصغيرة التي يربت عليها. */
    pat_rock: {x: 2024, y: 1366, plane: 'front'},
    right: {x: 2420, y: 1480, plane: 'front'},
    /** للنظر فقط (lookAt). */
    ferry: {x: SMALL_FERRY.x, y: SMALL_FERRY.y, plane: 'back'},
  },
};

/** تأطيرات مجرّبة: مركز الإطار وارتفاعه h، وتصلح مباشرة لـ focus. */
export const MOUNTAIN_PATH_SHOTS = {
  wide: {x: 1440, y: 810, h: 1620},
  sit: {x: 960, y: 960, h: 1090},
  ferry: {x: 1130, y: 810, h: 460},
  valley: {x: 1200, y: 780, h: 900},
  slope: {x: 2200, y: 910, h: 1360},
  birth: {x: 1650, y: 1290, h: 560},
  grown: {x: 1740, y: 1010, h: 1200},
} as const;
