/**
 * العمّة سَلْوان. الأصل (0,0) بين القدمين على الأرض، والطول 1100 وحدة = 4.4 رأس تالة.
 * الزاويتان three_quarter وside تنظران يميناً.
 *
 * المفاصل: الكم الواسع يدور عند الكتف والمرفق، والكف عند الرسغ داخل كم كريمي ضيق.
 * الساقان تحت العباءة دائماً ولا يُرسم إلا الحذاء، وحافتها تتبع القدمين وتبقى على الأرض.
 */
import type {FC} from 'react';
import {ang, Joint, reach, Root, Turn} from '../_rig/core';
import type {CharacterDef, PuppetProps} from '../types';
import {Arm} from './arm';
import {armAngles, bones, PIVOTS, REST} from './geom';
import {Head} from './head';
import {Abaya, AbayaVest, Drape, Feet} from './robe';

export const Salwan: FC<PuppetProps> = (props) => {
  const {view = 'front', pose = {}, flip, prop = true, vest = false} = props;
  const pv = PIVOTS[view];
  const torso = REST[view].torso + ang(pose, 'torso');
  const head = REST[view].head + ang(pose, 'head');
  const front = view === 'front';
  // الذراع تحت الحجاب، ويُعاد رسم ساعدها فوقه حين ترتفع اليد إلى مستواه.
  const high = (s: 'L' | 'R'): boolean => {
    const [a1, a2] = armAngles(s, view, pose);
    return reach(s === 'L' ? pv.shoulderL : pv.shoulderR, [bones.upperArm, bones.lowerArm], a1, a2)[1] < -690;
  };
  const arm = (s: 'L' | 'R', foreOnly = false) => <Arm side={s} view={view} pose={pose} torso={torso} cup={s === 'R' && prop} foreOnly={foreOnly} items={props.attachments} closed={vest} />;
  return (
    <Root pose={pose} flip={flip}>
      <Feet view={view} pose={pose} />
      <Turn at={pv.hips} a={torso}>
        {front ? null : arm('L')}
        <Abaya view={view} pose={pose} torso={torso} />
        {vest ? <AbayaVest view={view} pose={pose} torso={torso} /> : null}
        {front ? arm('L') : null}
        {arm('R')}
        <Drape view={view} sway={ang(pose, 'secondary')} />
        <Joint x={pv.neck[0]} y={pv.neck[1]} a={head}>
          <Head {...props} view={view} />
        </Joint>
        {front && high('L') ? arm('L', true) : null}
        {high('R') ? arm('R', true) : null}
      </Turn>
    </Root>
  );
};

export const salwan: CharacterDef = {
  id: 'salwan',
  nameAr: 'العمّة سَلْوان',
  heads: 4.4,
  height: 1100,
  worldScale: 1,
  viewBox: '-360 -1140 720 1180',
  headFrame: {x: 0, y: -930, r: 180},
  mouthFrame: {x: 0, y: -892, r: 96},
  pivots: PIVOTS,
  Component: Salwan,
};
