/**
 * بَقْباق. الأصل (0,0) بين القدمين على الأرض. يُرسم بارتفاع 550 وحدة وworldScale = 1،
 * والمحرك يغير حجمه من size في اللقطة. رأسه هو جسمه: مفصل head يميل الوجه والقرنين فقط، وsecondary يحرك الطحلب.
 * الملفات: body (الجسم والقرنان والطحلب والسترة)، face (العينان والحاجبان)، hand (الكف).
 */
import type {FC} from 'react';
import {ang, Attached, Clip, Limb, reach, Root, Turn} from '../_rig/core';
import {Fold} from '../_rig/paint';
import {Vest} from '../_rig/vest';
import {palette} from '../palette';
import type {CharacterDef, Pivots, Pose, PuppetProps, View} from '../types';
import {Algae, BODY, Horns, Rock, VEST, W} from './body';
import {BaqbaqFace} from './face';
import {StubHand} from './hand';

const P = palette.baqbaq;
/** خط الأطراف: Limb يُظهر 0.85 منه خارج الشكل، فيطابق خط الجسم. */
const LW = 6.5;
const R0 = 34;
const bones = {upperArm: 74, lowerArm: 68, upperLeg: 40, lowerLeg: 34};

const PIVOTS: Record<View, Pivots> = {
  front: {hips: [0, -106], neck: [0, -270], shoulderL: [178, -222], shoulderR: [-180, -222], hipL: [94, -102], hipR: [-94, -102], bones},
  three_quarter: {hips: [0, -106], neck: [6, -270], shoulderL: [172, -222], shoulderR: [-122, -214], hipL: [98, -102], hipR: [-74, -102], bones},
  side: {hips: [0, -106], neck: [6, -270], shoulderL: [92, -210], shoulderR: [-30, -210], hipL: [58, -102], hipR: [-50, -102], bones},
};

export const REST: Record<View, {armR: [number, number]; armL: [number, number]}> = {
  front: {armR: [22, -16], armL: [-22, 16]},
  three_quarter: {armR: [14, -20], armL: [-30, 6]},
  side: {armR: [8, -26], armL: [-40, -12]},
};
/** مقدمة الحذاء عن الكاحل، والذقن بإحداثيات الجذع. تستعملهما الحركات. */
export const TOE = 62;
export const CHIN: Record<View, [number, number]> = {front: [0, -206], three_quarter: [46, -206], side: [148, -206]};

/** طرف القرن القريب، حيث يُعلَّق شيء. */
const HORN_TIP: Record<View, [number, number]> = {front: [96, -530], three_quarter: [116, -530], side: [84, -530]};

/** قدم عريضة مفلطحة بثلاث أصابع. */
const FOOT = {
  front: {d: 'M -34 -14 C -52 -6 -76 4 -76 17 C -75 28 -60 28 -14 28 C 30 28 56 28 56 16 C 56 4 42 -6 34 -14 Z', toes: [[-56, 14, 20], [-18, 15, 21], [22, 15, 20]], gap: 'M -37 27 L -36 14 M 2 27 L 2 15'},
  side: {d: 'M -36 -14 C -46 -4 -50 8 -47 18 C -42 28 -28 28 12 28 C 56 28 80 28 80 16 C 78 0 54 -8 34 -14 Z', toes: [[24, 15, 18], [58, 15, 21]], gap: 'M 41 27 L 40 15'},
} as const;

const Foot: FC<{view: View; m: 1 | -1; pass: 'line' | 'fill'}> = ({view, m, pass}) => {
  const a = FOOT[view === 'front' ? 'front' : 'side'];
  return (
    <g transform={`scale(${m} 1)`}>
      {pass === 'line' ? (
        <g fill={P.body.line} stroke={P.body.line} strokeWidth={LW * 1.7} strokeLinejoin="round">
          <path d={a.d} />
          {a.toes.map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r - 7} />)}
        </g>
      ) : (
        <>
          <path d={a.d} fill={P.body.base} />
          {a.toes.map(([x, y, r]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx={r} ry={r - 7} fill={P.body.base} />
              <ellipse cx={x} cy={y - 1} rx={r * 0.52} ry={r * 0.32} fill={P.toe} />
            </g>
          ))}
          <Fold d={a.gap} c={P.body.line} w={6} />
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
      r={[46, 40, 34]}
      c={P.body}
      sw={LW}
      shade={12}
      tip={{line: <Foot view={view} m={m} pass="line" />, fill: <Foot view={view} m={m} pass="fill" />}}
    />
  );
};

const armAngles = (side: 'L' | 'R', view: View, pose: Pose): [number, number, number] => {
  const rest = side === 'R' ? REST[view].armR : REST[view].armL;
  return [rest[0] + ang(pose, `upperArm${side}`), rest[1] + ang(pose, `lowerArm${side}`), ang(pose, `hand${side}`)];
};

const Arm: FC<{side: 'L' | 'R'; view: View; pose: Pose; /** ملتحمة بالجسم؛ مع السترة تخرج من فتحة الذراع بخط كامل. */ merge: boolean}> = ({side, view, pose, merge}) => {
  const isR = side === 'R';
  const at = isR ? PIVOTS[view].shoulderR : PIVOTS[view].shoulderL;
  const hand = (pass: 'line' | 'fill') => (
    <StubHand c={P.body} shape={isR ? pose.handShapeR : pose.handShapeL} thumb={view === 'front' && !isR ? -1 : 1} scale={1} ink={LW * 0.85} pass={pass} />
  );
  return (
    <g>
      <Limb
        at={at}
        a={armAngles(side, view, pose)}
        len={[bones.upperArm, bones.lowerArm]}
        r={[R0, 26, 19]}
        c={P.body}
        sw={LW}
        shade={8}
        tip={{line: hand('line'), fill: hand('fill')}}
      />
      {merge ? <Clip d={BODY[view]}><circle cx={at[0]} cy={at[1]} r={R0 + LW} fill={P.body.base} /></Clip> : null}
    </g>
  );
};

export const Baqbaq: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, vest = false} = props;
  const pv = PIVOTS[view];
  const torso = ang(pose, 'torso');
  const head = ang(pose, 'head');
  // الذراع البعيدة خلف الجسم، إلا في ثلاثة الأرباع حين تمتد أمامه لتبلغ الفم أو الصدر.
  const [a1, a2] = armAngles('L', view, pose);
  const crosses = view === 'three_quarter' && reach(pv.shoulderL, [bones.upperArm, bones.lowerArm], a1, a2)[0] < 142;
  const lFront = view === 'front' || crosses;
  return (
    <Root pose={pose} flip={flip}>
      <Turn at={pv.hips} a={torso}>
        {lFront ? null : <Arm side="L" view={view} pose={pose} merge={false} />}
      </Turn>
      <Leg side="L" view={view} pose={pose} />
      <Leg side="R" view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        <Turn at={pv.neck} a={head}>
          <Horns view={view} />
          <Attached items={props.attachments} slot="horn" at={HORN_TIP[view]} turn={torso + head} />
        </Turn>
        <Rock view={view} />
        {vest ? <Vest a={VEST[view]} u={16} b={25} w={W} /> : null}
        <Turn at={pv.neck} a={head}>
          <Algae view={view} sway={ang(pose, 'secondary')} />
          <BaqbaqFace {...props} view={view} />
        </Turn>
        {lFront ? <Arm side="L" view={view} pose={pose} merge={!vest} /> : null}
        <Arm side="R" view={view} pose={pose} merge={!vest} />
      </Turn>
    </Root>
  );
};

export const baqbaq: CharacterDef = {
  id: 'baqbaq',
  nameAr: 'بَقْباق',
  heads: 2.2,
  height: 550,
  worldScale: 1,
  viewBox: '-340 -590 680 630',
  headFrame: {x: 0, y: -318, r: 250},
  mouthFrame: {x: 0, y: -270, r: 160},
  pivots: PIVOTS,
  Component: Baqbaq,
};
