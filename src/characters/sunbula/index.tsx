/**
 * الخالة سُنبلة. الأصل (0,0) بين القدمين على الأرض، والطول 1025 وحدة = 4.1 رأس تالة إلى قمة غطاء الرأس، وفوقها الطاقية.
 * الزاويتان three_quarter وside تنظران يميناً. الأجزاء: head وbody وvest، والأطراف من haddar/limb.
 *
 * المفاصل: الكم العسلي مشمّر فوق المرفق فيغطيه لفّ الكم، والكم الأزرق الضيق يبلغ الرسغ،
 * والثوب يغطي الوركين، وزمّ السروال يغطي الكاحل. تبلغ الكفان معاً ما أمام البطن للعجن.
 */
import type {FC} from 'react';
import {ang, Attached, GRIP, Joint, Root, Turn} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {Arm, Leg, Seat} from '../haddar/limb';
import type {ArmSpec, LegSpec} from '../haddar/limb';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {BIB, BODY, Collar, Ties, Torso} from './body';
import {Head} from './head';
import {Vest} from './vest';

const P = palette.sunbula;
const bones = {upperArm: 146, lowerArm: 130, upperLeg: 124, lowerLeg: 124};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -300], neck: [0, -782], shoulderL: [114, -680], shoulderR: [-114, -680], hipL: [62, -300], hipR: [-62, -300], bones},
  three_quarter: {hips: [0, -300], neck: [6, -782], shoulderL: [124, -688], shoulderR: [-82, -686], hipL: [64, -300], hipR: [-52, -300], bones},
  side: {hips: [0, -300], neck: [2, -782], shoulderL: [24, -680], shoulderR: [-20, -680], hipL: [16, -300], hipR: [-14, -300], bones},
};

type Side = 'L' | 'R';
type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
export const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [28, -20], armL: [-28, 20], legR: [2, -2], legL: [-2, 2]},
  three_quarter: {torso: 0, head: 0, armR: [10, -16], armL: [-26, 8], legR: [2, -1], legL: [-2, 1]},
  side: {torso: 0, head: 0, armR: [6, -22], armL: [-18, -14], legR: [3, 0], legL: [-4, 3]},
};
/** مقدمة الحذاء عن الكاحل، والذقن بإحداثيات الجذع. تستعملهما الحركات. */
export const TOE = 62;
export const CHIN: Record<View, [number, number]> = {front: [0, -768], three_quarter: [42, -768], side: [58, -768]};

const HAND = 1.16;
const ARM: ArmSpec = {
  upper: {len: bones.upperArm, r0: 46, r1: 39, bl: 4, br: 1}, lower: {len: bones.lowerArm, r0: 39, r1: 23, bl: 5, br: 5},
  c: P.dress, c2: P.dress, skin: P.skin, hand: HAND,
};
/** الكم الأزرق الضيق تحت لفّ الكم العسلي. */
const SLEEVE = (
  <>
    <path d="M -90 30 L 90 30 L 90 190 L -90 190 Z" fill={P.scarf.base} />
    <path d="M 28 30 L 13 150 L 90 150 L 90 30 Z" fill={P.scarf.shade} />
  </>
);
const Rolled: FC = () => (
  <g>
    <Part d="M -44 12 C -16 22 16 22 44 12 C 51 24 51 36 45 48 C 16 58 -16 58 -45 48 C -51 36 -51 24 -44 12 Z" c={P.dress} g="right" />
    <Fold d="M -47 31 C -16 41 16 41 47 31" c={P.dress.line} w={3} />
  </g>
);

const LEG: LegSpec = {upper: {len: bones.upperLeg, r0: 60, r1: 52, bl: 3}, lower: {len: bones.lowerLeg, r0: 52, r1: 42, bl: 10, br: 10}, c: P.pants};
const Gather: FC = () => (
  <Part d="M -35 116 C -12 122 12 122 35 116 C 39 122 39 130 35 137 C 12 143 -12 143 -35 137 C -39 130 -39 122 -35 116 Z" c={P.dress} g={false} />
);

/** خف متين بلا كعب. الأصل الكاحل والأرض عند +52. */
const Shoe: FC<{view: View}> = ({view}) =>
  view === 'front' ? (
    <g>
      <Part d="M -28 -10 L 28 -10 C 32 4 40 14 42 28 C 43 36 42 40 40 44 L -45 44 C -48 34 -42 16 -34 4 Z" c={P.shoe} g="right">
        <Fold d="M -30 8 C -14 26 12 26 28 8" c={P.shoe.line} w={3.6} />
      </Part>
      <Part d="M -46 37 C -22 43 18 43 41 37 C 45 42 45 48 41 52 L -45 52 C -50 48 -50 42 -46 37 Z" c={P.sole} g={false} />
    </g>
  ) : (
    <g transform={view === 'three_quarter' ? 'scale(0.9 1)' : undefined}>
      <Part d="M -32 -10 L 30 -10 C 34 2 46 8 58 12 C 76 18 84 28 86 42 L 86 44 L -38 44 C -42 26 -36 8 -32 -10 Z" c={P.shoe} g="right">
        <Fold d="M 22 -10 C 24 10 38 20 58 12" c={P.shoe.line} w={3.6} />
      </Part>
      <Part d="M -39 37 L 85 37 C 92 42 92 48 87 52 L -37 52 C -44 48 -44 42 -39 37 Z" c={P.sole} g={false} />
    </g>
  );

const LegOf: FC<{side: Side; view: View; pose: Pose}> = ({side, view, pose}) => {
  const [r1, r2] = REST[view][`leg${side}`];
  const flip = view === 'front' && side === 'L';
  return (
    <Leg
      s={LEG} at={PIVOTS[view][`hip${side}`]} flip={flip}
      a={[r1 + ang(pose, `upperLeg${side}`), r2 + ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`) - r1 - r2]}
      shoe={<g transform={flip ? 'scale(-1 1)' : undefined}><Shoe view={view} /></g>}
      hem={<Gather />}
    />
  );
};

export const Sunbula: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false, attachments} = props;
  const pv = PIVOTS[view];
  const torso = REST[view].torso + ang(pose, 'torso');
  const sway = ang(pose, 'secondary');
  const front = view === 'front';
  const arm = (side: Side, over: boolean) => {
    const [r1, r2] = REST[view][`arm${side}`];
    const a: [number, number, number] = [r1 + ang(pose, `upperArm${side}`), r2 + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)];
    return (
      <Arm
        s={ARM} at={pv[`shoulder${side}`]} a={a} lean={torso} body={over && !vest ? BODY[view] : undefined} patch={BIB[view]}
        shape={pose[`handShape${side}`]} thumb={front && side === 'L' ? -1 : 1} flip={front && side === 'L'} inLower={SLEEVE} onLower={<Rolled />}
        held={side === 'R' ? <Attached items={attachments} slot="handR" at={[GRIP[0], GRIP[1] * HAND]} turn={torso + a[0] + a[1] + a[2]} /> : null}
      />
    );
  };
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <Ties view={view} sway={sway} />
        {front ? null : arm('L', false)}
      </Turn>
      <Seat hipL={pv.hipL} hipR={pv.hipR} aL={REST[view].legL[0] + ang(pose, 'upperLegL')} aR={REST[view].legR[0] + ang(pose, 'upperLegR')} c={P.pants} r={60} drop={100} />
      <LegOf side="L" view={view} pose={pose} />
      <LegOf side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <Torso view={view} />
        {vest ? <Vest view={view} /> : null}
        <Collar view={view} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={REST[view].head + ang(pose, 'head')}>
          <Head {...props} view={view} sway={sway} />
        </Joint>
        {front ? arm('L', true) : null}
        {arm('R', true)}
      </Turn>
    </Root>
  );
};

export const sunbula: CharacterDef = {
  id: 'sunbula',
  nameAr: 'الخالة سُنبلة',
  heads: 4.1,
  height: 1025,
  worldScale: 1,
  overhead: 122,
  viewBox: '-380 -1190 760 1230',
  headFrame: {x: 0, y: -932, r: 226},
  mouthFrame: {x: 0, y: -830, r: 104},
  pivots: PIVOTS,
  Component: Sunbula,
};
