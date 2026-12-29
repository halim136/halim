/**
 * فُتات. الأصل (0,0) بين القدمين على الأرض.
 * يُرسم بارتفاع 550 وحدة لتبقى خطوطه واضحة، وworldScale = 0.25 يعطيه 0.55 رأس تالة.
 * رأسه هو جسمه: مفصل head يميل الوجه والقرن فقط، وsecondary يحرك الرداء الخلفي.
 * الملفات: body (الحصاة والقرن والورق)، face (العينان والحاجبان)، hand (الكف)، paint (الخط بمقياسه).
 */
import type {FC} from 'react';
import {ang, Attached, Joint, Limb, Root, Turn} from '../_rig/core';
import {Fold} from '../_rig/paint';
import {Vest} from '../_rig/vest';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {BellyShine, CapeBack, Epaulette, Horn, Pebble, Wrap} from './body';
import {FutatFace} from './face';
import {StubHand} from './hand';
import {VEST} from './vest';

const P = palette.futat;
/** خط الأطراف: Limb يُظهر 0.85 منه خارج الشكل. */
const LW = 14;
const bones = {upperArm: 38, lowerArm: 36, upperLeg: 34, lowerLeg: 30};

/** طرف القرن المعقوف حيث يُعلَّق شيء. المعلَّق أمام القرن وخلف الجسم، فلا يغطي الوجه. */
const HORN_TIP: Record<View, [number, number]> = {front: [172, -470], three_quarter: [182, -470], side: [164, -470]};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -96], neck: [0, -250], shoulderL: [150, -196], shoulderR: [-148, -196], hipL: [66, -92], hipR: [-62, -92], bones},
  three_quarter: {hips: [0, -96], neck: [0, -250], shoulderL: [146, -196], shoulderR: [-104, -190], hipL: [70, -92], hipR: [-48, -92], bones},
  side: {hips: [0, -96], neck: [0, -250], shoulderL: [54, -188], shoulderR: [-30, -186], hipL: [36, -92], hipR: [-34, -92], bones},
};

export const REST: Record<View, {armR: [number, number]; armL: [number, number]}> = {
  front: {armR: [38, -20], armL: [-38, 20]},
  three_quarter: {armR: [22, -24], armL: [-44, 12]},
  side: {armR: [10, -34], armL: [-50, -14]},
};

/** قدم ممتلئة بثلاث أصابع مدورة وأظفار حجرية مصقولة. */
const FOOT = {
  front: {d: 'M -26 -12 C -42 -4 -56 6 -54 18 C -52 28 -40 28 -10 28 C 20 28 36 28 36 16 C 36 4 30 -6 25 -12 Z', toes: [[-40, 15, 15], [-13, 17, 16], [15, 16, 15]], gap: 'M -27 28 L -26 17 M 1 28 L 1 18'},
  side: {d: 'M -26 -12 C -34 -2 -38 10 -34 19 C -30 28 -20 28 10 28 C 44 28 60 28 60 16 C 58 2 40 -6 25 -12 Z', toes: [[24, 17, 14], [47, 16, 14]], gap: 'M 14 28 L 13 18 M 36 28 L 35 18'},
} as const;

const Foot: FC<{view: View; m: 1 | -1; pass: 'line' | 'fill'}> = ({view, m, pass}) => {
  const a = FOOT[view === 'front' ? 'front' : 'side'];
  return (
    <g transform={`scale(${m} 1)`}>
      {pass === 'line' ? (
        <g fill={P.body.line} stroke={P.body.line} strokeWidth={LW * 1.7} strokeLinejoin="round">
          <path d={a.d} />
          {a.toes.map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r - 3} />)}
        </g>
      ) : (
        <>
          <path d={a.d} fill={P.body.shade} />
          <path d={a.d} fill={P.body.base} transform="translate(-1 -5)" />
          {a.toes.map(([x, y, r]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx={r} ry={r - 3} fill={P.body.base} />
              <ellipse cx={x + 1} cy={y - 1} rx={r * 0.5} ry={r * 0.36} fill={P.belly.base} />
            </g>
          ))}
          <Fold d={a.gap} c={P.body.line} w={6.5} />
        </>
      )}
    </g>
  );
};

const Leg: FC<{side: 'L' | 'R'; view: View; pose: Pose}> = ({side, view, pose}) => {
  const pv = PIVOTS[view];
  const m = view === 'front' && side === 'L' ? -1 : 1;
  return (
    <Limb
      at={side === 'L' ? pv.hipL : pv.hipR}
      a={[ang(pose, `upperLeg${side}`), ang(pose, `lowerLeg${side}`), ang(pose, `foot${side}`)]}
      len={[bones.upperLeg, bones.lowerLeg]}
      r={[35, 30, 26]}
      c={P.body}
      sw={LW}
      shade={12}
      tip={{line: <Foot view={view} m={m} pass="line" />, fill: <Foot view={view} m={m} pass="fill" />}}
    />
  );
};

/** ذراع قصيرة تستدق نحو كف مكتنزة. الكتفية الورقية تغطي المفصل. */
const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; /** بالسترة تخرج الذراع من فتحتها بلا كتفية ورقية. */ vest: boolean}> = ({side, view, pose, vest}) => {
  const pv = PIVOTS[view];
  const isR = side === 'R';
  const rest = isR ? REST[view].armR : REST[view].armL;
  const at = isR ? pv.shoulderR : pv.shoulderL;
  const a1 = rest[0] + ang(pose, `upperArm${side}`);
  const hand = (pass: 'line' | 'fill') => (
    <StubHand c={P.body} shape={isR ? pose.handShapeR : pose.handShapeL} thumb={view === 'front' && !isR ? -1 : 1} scale={0.86} ink={LW * 0.8} pass={pass} />
  );
  return (
    <g>
      <Limb
        at={at}
        a={[a1, rest[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)]}
        len={[bones.upperArm, bones.lowerArm]}
        r={[24, 19, 15]}
        c={P.body}
        sw={LW}
        shade={9}
        tip={{line: hand('line'), fill: hand('fill')}}
      />
      {vest ? null : <Joint x={at[0]} y={at[1]} a={(a1 - rest[0]) * 0.3}><Epaulette m={isR ? 1 : -1} open={view !== 'front'} /></Joint>}
    </g>
  );
};

export const Futat: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false} = props;
  const pv = PIVOTS[view];
  const torso = ang(pose, 'torso');
  const head = ang(pose, 'head');
  const front = view === 'front';
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        <Turn at={[0, -280]} a={ang(pose, 'secondary')}><CapeBack view={view} /></Turn>
        {front ? null : <Arm side="L" view={view} pose={pose} vest={vest} />}
      </Turn>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <Turn at={pv.neck} a={head}>
          <Horn view={view} />
          <Attached items={props.attachments} slot="horn" at={HORN_TIP[view]} turn={torso + head} />
        </Turn>
        <Pebble view={view} />
        <BellyShine view={view} />
        {vest ? <Vest a={VEST[view]} u={13} b={21} w={16.5} /> : <Wrap view={view} />}
        <Turn at={pv.neck} a={head}>
          <FutatFace {...props} view={view} />
        </Turn>
        {front ? <Arm side="L" view={view} pose={pose} vest={vest} /> : null}
        <Arm side="R" view={view} pose={pose} vest={vest} />
      </Turn>
    </Root>
  );
};

export const futat: CharacterDef = {
  id: 'futat',
  nameAr: 'فُتات',
  heads: 0.55,
  height: 550,
  worldScale: 0.25,
  viewBox: '-340 -590 680 630',
  headFrame: {x: 0, y: -300, r: 262},
  mouthFrame: {x: 0, y: -224, r: 175},
  pivots: PIVOTS,
  Component: Futat,
};
