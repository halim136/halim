/**
 * القبطان هَدّار. الأصل (0,0) بين القدمين على الأرض، والطول 1125 وحدة = 4.5 رأس تالة إلى قمة الجمجمة، وفوقها القبعة.
 * الزاويتان three_quarter وside تنظران يميناً. الأجزاء: head وeyes وbody وvest وlimb.
 *
 * المفاصل: الكم يدور حول الكتف ويلتحم بالمعطف، والياقة الملفوفة تغطي الرقبة، وحافة المعطف تغطي الوركين،
 * وطرف البنطال يغطي أعلى الحذاء.
 */
import type {FC} from 'react';
import {ang, Attached, GRIP, Joint, Root, Turn} from '../_rig/core';
import {Fold, Part} from '../_rig/paint';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {BODY, Roll, Torso} from './body';
import {Head} from './head';
import {Arm, Leg, Seat} from './limb';
import type {ArmSpec, LegSpec} from './limb';
import {Vest} from './vest';

const P = palette.haddar;
const bones = {upperArm: 150, lowerArm: 132, upperLeg: 152, lowerLeg: 146};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -350], neck: [0, -872], shoulderL: [136, -768], shoulderR: [-136, -768], hipL: [59, -350], hipR: [-59, -350], bones},
  three_quarter: {hips: [0, -350], neck: [4, -872], shoulderL: [142, -770], shoulderR: [-106, -768], hipL: [64, -350], hipR: [-54, -350], bones},
  side: {hips: [0, -350], neck: [4, -872], shoulderL: [22, -762], shoulderR: [-28, -760], hipL: [14, -350], hipR: [-14, -350], bones},
};

type Side = 'L' | 'R';
type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
export const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [24, -15], armL: [-24, 15], legR: [2, -2], legL: [-2, 2]},
  three_quarter: {torso: 0, head: 0, armR: [9, -13], armL: [-22, 8], legR: [2, -1], legL: [-2, 1]},
  side: {torso: 0, head: 0, armR: [6, -20], armL: [-16, -12], legR: [3, 0], legL: [-4, 3]},
};
/** مقدمة الحذاء عن الكاحل، والذقن بإحداثيات الجذع. تستعملهما الحركات. */
export const TOE = 74;
export const CHIN: Record<View, [number, number]> = {front: [0, -854], three_quarter: [40, -854], side: [60, -854]};

const HAND = 1.24;
const ARM: ArmSpec = {
  upper: {len: bones.upperArm, r0: 47, r1: 36, bl: 5, br: 1}, lower: {len: bones.lowerArm, r0: 36, r1: 26, bl: 3, br: 3},
  c: P.coat, c2: P.coat, skin: P.skin, hand: HAND,
};
/** ثنية الكم الكريمية تغطي الرسغ. */
const Cuff: FC = () => (
  <g>
    <Part d="M -29 104 C -10 110 10 110 29 104 C 32 114 32 126 29 136 C 10 143 -10 143 -29 136 C -32 126 -32 114 -29 104 Z" c={P.cream} g="right" />
    <Fold d="M -12 116 L -12 131 M 10 116 L 10 131" c={P.cream.line} w={3} />
  </g>
);

const LEG: LegSpec = {upper: {len: bones.upperLeg, r0: 58, r1: 46, bl: 2}, lower: {len: bones.lowerLeg, r0: 46, r1: 40, bl: 3, br: 2}, c: P.pants};
const Hem: FC = () => (
  <Part d="M -43 122 C -16 130 16 130 43 122 C 46 132 46 142 44 152 C 16 160 -16 160 -44 152 C -46 142 -46 132 -43 122 Z" c={P.pants} g="right" />
);

/** حذاء متين. الأصل الكاحل والأرض عند +52. */
const Boot: FC<{view: View}> = ({view}) =>
  view === 'front' ? (
    <g>
      <Part d="M -34 -26 L 34 -26 C 34 -4 42 10 45 24 C 47 34 46 40 44 44 L -50 44 C -54 32 -48 14 -40 2 C -36 -6 -34 -14 -34 -26 Z" c={P.boot} g="right">
        <Fold d="M -46 24 C -24 8 20 8 42 24" c={P.boot.line} w={3.6} />
      </Part>
      <Part d="M -51 36 C -24 43 20 43 45 36 C 49 41 49 48 45 52 L -50 52 C -55 48 -55 41 -51 36 Z" c={P.sole} g={false} />
    </g>
  ) : (
    <g transform={view === 'three_quarter' ? 'scale(0.9 1)' : undefined}>
      <Part d="M -38 -26 L 36 -26 C 36 -10 46 0 60 6 C 84 12 98 20 100 40 L 100 44 L -44 44 C -48 24 -40 8 -38 -26 Z" c={P.boot} g="right">
        <Fold d="M 58 6 C 48 16 46 30 48 44" c={P.boot.line} w={3.6} />
      </Part>
      <Part d="M -45 36 L 99 36 C 106 41 106 48 101 52 L -43 52 C -50 48 -50 41 -45 36 Z" c={P.sole} g={false} />
    </g>
  );

const LegOf: FC<{side: Side; view: View; pose: Pose}> = ({side, view, pose}) => {
  const [r1, r2] = REST[view][`leg${side}`];
  const flip = view === 'front' && side === 'L';
  return (
    <Leg
      s={LEG} at={PIVOTS[view][`hip${side}`]} flip={flip}
      a={[r1 + ang(pose, `upperLeg${side}`), r2 + ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`) - r1 - r2]}
      shoe={<g transform={flip ? 'scale(-1 1)' : undefined}><Boot view={view} /></g>}
      hem={<Hem />}
    />
  );
};

export const Haddar: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false, attachments} = props;
  const pv = PIVOTS[view];
  const torso = REST[view].torso + ang(pose, 'torso');
  const front = view === 'front';
  const arm = (side: Side, over: boolean) => {
    const [r1, r2] = REST[view][`arm${side}`];
    const a: [number, number, number] = [r1 + ang(pose, `upperArm${side}`), r2 + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)];
    return (
      <Arm
        s={ARM} at={pv[`shoulder${side}`]} a={a} lean={torso} body={over && !vest ? BODY[view] : undefined}
        shape={pose[`handShape${side}`]} thumb={front && side === 'L' ? -1 : 1} flip={front && side === 'L'} onLower={<Cuff />}
        held={side === 'R' ? <Attached items={attachments} slot="handR" at={[GRIP[0], GRIP[1] * HAND]} turn={torso + a[0] + a[1] + a[2]} /> : null}
      />
    );
  };
  return (
    <Root pose={pose} flip={flip}>
      {front ? null : <Turn at={pv.hips} a={torso}>{arm('L', false)}</Turn>}
      <Seat hipL={pv.hipL} hipR={pv.hipR} aL={REST[view].legL[0] + ang(pose, 'upperLegL')} aR={REST[view].legR[0] + ang(pose, 'upperLegR')} c={P.pants} r={40} drop={96} />
      <LegOf side="L" view={view} pose={pose} />
      <LegOf side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <Torso view={view} vest={vest} />
        {vest ? <Vest view={view} /> : null}
        <Roll view={view} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={REST[view].head + ang(pose, 'head')}>
          <Head {...props} view={view} sway={ang(pose, 'secondary')} />
        </Joint>
        {front ? arm('L', true) : null}
        {arm('R', true)}
      </Turn>
    </Root>
  );
};

export const haddar: CharacterDef = {
  id: 'haddar',
  nameAr: 'القبطان هَدّار',
  heads: 4.5,
  height: 1125,
  worldScale: 1,
  overhead: 84,
  viewBox: '-380 -1240 760 1280',
  headFrame: {x: 0, y: -1016, r: 208},
  mouthFrame: {x: 0, y: -916, r: 110},
  pivots: PIVOTS,
  Component: Haddar,
};
