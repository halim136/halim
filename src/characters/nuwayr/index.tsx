/**
 * نُوَيْر. الأصل (0,0) بين القدمين على الأرض، والطول 912 وحدة = 3.65 رأس تالة.
 * الزاويتان three_quarter وside تنظران يميناً. الأجزاء: head وeyes وtape وbody وlimbs.
 *
 * المفاصل: الكم يدور حول الكتف ويلتحم عند المرفق، والبنطال يلتحم عند الركبة،
 * وثنية البنطال تغطي أعلى الحذاء، وطرف الكم يغطي الرسغ، والشريط يغطي أسفل الرقبة.
 */
import type {FC} from 'react';
import {ang, Attached, GRIP, isRaised, Joint, reach, Root, Turn} from '../_rig/core';
import {Fold} from '../_rig/paint';
import {Vest} from '../_rig/vest';
import {palette} from '../palette';
import type {Attachment, CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {Neck, Torso} from './body';
import {Head} from './head';
import {ArmArt, LegArt} from './limbs';
import {TapeBack, TapeFly, TapeScarf} from './tape';
import {VEST} from './vest';

const P = palette.nuwayr;
const bones = {upperArm: 110, lowerArm: 98, upperLeg: 164, lowerLeg: 155};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -371], neck: [0, -650], shoulderL: [59, -600], shoulderR: [-59, -600], hipL: [32, -371], hipR: [-32, -371], bones},
  three_quarter: {hips: [0, -371], neck: [4, -650], shoulderL: [53, -600], shoulderR: [-50, -599], hipL: [31, -371], hipR: [-28, -371], bones},
  side: {hips: [0, -371], neck: [0, -650], shoulderL: [8, -598], shoulderR: [-6, -598], hipL: [6, -371], hipR: [-8, -371], bones},
};

type Side = 'L' | 'R';
type Rest = {torso: number; head: number; armR: [number, number]; armL: [number, number]; legR: [number, number]; legL: [number, number]};
export const REST: Record<View, Rest> = {
  front: {torso: 0, head: 0, armR: [20, -17], armL: [-20, 17], legR: [3, -3], legL: [-3, 3]},
  three_quarter: {torso: 0, head: 1, armR: [6, -10], armL: [-9, -4], legR: [3, -2], legL: [-3, 1]},
  side: {torso: 1, head: 2, armR: [5, -16], armL: [-10, -14], legR: [3, 1], legL: [-5, 4]},
};

const raised = (side: Side, view: View, pose: Pose): boolean =>
  view !== 'side' && isRaised(REST[view][`arm${side}`][0] + ang(pose, `upperArm${side}`), side === 'L' ? 1 : -1);

const Arm: FC<{side: Side; view: View; pose: Pose; over?: boolean; items?: Attachment[]}> = ({side, view, pose, over, items}) => {
  const at = PIVOTS[view][`shoulder${side}`];
  const rest = REST[view][`arm${side}`];
  return (
    <Joint x={at[0]} y={at[1]} a={rest[0] + ang(pose, `upperArm${side}`)}>
      <ArmArt
        a={[0, rest[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)]}
        len={[bones.upperArm, bones.lowerArm]}
        shape={pose[`handShape${side}`]}
        thumb={view === 'front' && side === 'L' ? -1 : 1}
        over={over}
        held={side === 'R' && items ? <Attached items={items} slot="handR" at={GRIP} turn={REST[view].torso + ang(pose, 'torso') + rest[0] + ang(pose, 'upperArmR') + rest[1] + ang(pose, 'lowerArmR') + ang(pose, 'handR')} /> : null}
        flip={view !== 'side' && side === 'L'}
      />
    </Joint>
  );
};

const Leg: FC<{side: Side; view: View; pose: Pose}> = ({side, view, pose}) => {
  const at = PIVOTS[view][`hip${side}`];
  const rest = REST[view][`leg${side}`];
  return (
    <Joint x={at[0]} y={at[1]} a={rest[0] + ang(pose, `upperLeg${side}`)}>
      <LegArt
        a={[rest[1] + ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`) - rest[0] - rest[1]]}
        len={[bones.upperLeg, bones.lowerLeg]}
        view={view}
        m={side === 'L' ? -1 : 1}
      />
    </Joint>
  );
};

/** الحوض: قطعة بنطال تصل باطن الفخذين بقوس يتبع زاويتي الفخذين. */
const Pelvis: FC<{view: View; pose: Pose}> = ({view, pose}) => {
  const {hipL, hipR} = PIVOTS[view];
  const l = reach(hipL, [92, 0], REST[view].legL[0] + ang(pose, 'upperLegL'), 0);
  const r = reach(hipR, [92, 0], REST[view].legR[0] + ang(pose, 'upperLegR'), 0);
  const arch = `C ${(r[0] * 2 + hipR[0]) / 3 + 12} ${hipR[1] + 44} ${(l[0] * 2 + hipL[0]) / 3 - 12} ${hipL[1] + 44} ${l[0]} ${l[1]}`;
  return (
    <g>
      <path d={`M ${hipR[0]} ${hipR[1]} L ${r[0]} ${r[1]} ${arch} L ${hipL[0]} ${hipL[1]} Z`} fill={P.pants.shade} />
      <Fold d={`M ${r[0]} ${r[1]} ${arch}`} c={P.pants.line} w={4} />
    </g>
  );
};

export const Nuwayr: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false} = props;
  const pv = PIVOTS[view];
  const torso = REST[view].torso + ang(pose, 'torso');
  const head = REST[view].head + ang(pose, 'head');
  const sway = ang(pose, 'secondary');
  const front = view === 'front';
  const upL = raised('L', view, pose);
  const upR = raised('R', view, pose);
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <TapeFly sway={sway} />
        {!front || upL ? <Arm side="L" view={view} pose={pose} /> : null}
        {upR ? <Arm side="R" view={view} pose={pose} items={props.attachments} /> : null}
      </Turn>
      <Pelvis view={view} pose={pose} />
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <TapeBack view={view} />
        <Neck view={view} />
        <Torso
          view={view}
          patch={
            <>
              {upL ? <circle cx={pv.shoulderL[0]} cy={pv.shoulderL[1]} r={19} fill={P.shirt.base} /> : null}
              {upR ? <circle cx={pv.shoulderR[0]} cy={pv.shoulderR[1]} r={19} fill={P.shirt.base} /> : null}
            </>
          }
        />
        {vest ? <Vest a={VEST[view]} u={15} /> : null}
        <TapeScarf view={view} sway={sway} short={vest} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <Head {...props} view={view} />
        </Joint>
        {front ? <Arm side="L" view={view} pose={pose} over={upL} /> : null}
        <Arm side="R" view={view} pose={pose} over={upR} items={props.attachments} />
      </Turn>
    </Root>
  );
};

export const nuwayr: CharacterDef = {
  id: 'nuwayr',
  nameAr: 'نُوَيْر',
  heads: 3.65,
  height: 912,
  worldScale: 1,
  viewBox: '-320 -960 640 1000',
  headFrame: {x: 0, y: -770, r: 180},
  mouthFrame: {x: 0, y: -704, r: 112},
  pivots: PIVOTS,
  Component: Nuwayr,
};
