import {arrowUp} from './props/arrow_up';
import {bigBowl, clayBox, clayBoxes, clayModel} from './props/big_bowl';
import {bread, breadStack, breadStacks} from './props/bread';
import {breadPrints} from './props/bread_prints';
import {cakeTray, cakeTrayTable} from './props/cake_tray';
import {captainBook, captainBookOpen} from './props/captain_book';
import {chairBlanket} from './props/chair_blanket';
import {brassKey, clayBall, clayBallSmall, clayBallTiny, clayBoat, clayHelmet} from './props/clay';
import {crate} from './props/crate';
import {crateStack} from './props/crate_stack';
import {cushion, cushionOnion} from './props/cushion';
import {donkeyStuck} from './props/donkey_stuck';
import {dropsGlasses} from './props/drops_glasses';
import {flourCart} from './props/flour_cart';
import {flourSack} from './props/flour_sack';
import {flowerPot} from './props/flower_pot';
import {handPrints} from './props/hand_prints';
import {hornNew} from './props/horn_new';
import {hornOld} from './props/horn_old';
import {micPortable} from './props/mic_portable';
import {onion} from './props/onion';
import {onionBlanket} from './props/onion_blanket';
import {onionVest} from './props/onion_vest';
import {paperHat} from './props/paper_hat';
import {papers} from './props/papers';
import {pebbleBoat, pebbleBoatHeld} from './props/pebble_boat';
import {sock} from './props/sock';
import {sockFlag} from './props/sock_flag';
import {tapeOut} from './props/tape_out';
import {teaGlass} from './props/tea_glass';
import {testTable} from './props/test_table';
import {waterBowl} from './props/water_bowl';
import {workshopScale} from './props/workshop_scale';
import {lakeDock} from './lake_dock';
import {mountainPath} from './mountain_path';
import {radioStudio} from './radio_studio';
import {townSquare} from './town_square';
import {workshop} from './workshop';
import type {BackgroundDef, PropDef} from './types';

export const BACKGROUNDS: Record<string, BackgroundDef> = {[radioStudio.id]: radioStudio, [lakeDock.id]: lakeDock, [townSquare.id]: townSquare, [mountainPath.id]: mountainPath, [workshop.id]: workshop};
export const PROPS: Record<string, PropDef> = Object.fromEntries([
  sock, sockFlag, papers, teaGlass, flourSack, crate, hornNew, onion, onionVest, captainBook, captainBookOpen, testTable,
  bread, breadStack, ...breadStacks, cushion, cushionOnion, hornOld,
  flourCart, cakeTray, cakeTrayTable,
  breadPrints, handPrints, chairBlanket, crateStack, dropsGlasses, donkeyStuck,
  onionBlanket, arrowUp, pebbleBoat, pebbleBoatHeld, paperHat, micPortable, tapeOut,
  waterBowl, bigBowl, clayModel, clayBoxes, clayBox, clayBall, clayBallSmall, clayBallTiny, clayHelmet, clayBoat, brassKey, workshopScale, flowerPot,
].map((p) => [p.id, p]));

export {LAKE_DOCK_SHOTS} from './lake_dock';
export {MOUNTAIN_PATH_SHOTS} from './mountain_path';
export {RADIO_STUDIO_SHOTS} from './radio_studio';
export {TOWN_SQUARE_SHOTS} from './town_square';
export {WORKSHOP_SHOTS} from './workshop';
export * from './types';
