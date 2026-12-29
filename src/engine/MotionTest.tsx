/** عرض الحركات للفحص: كل حركة للشخصيات الأربع معاً، بأقصى حجم متاح لكل واحدة. */
import {isWahmoush} from '../characters/types';
import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {CHARACTER_IDS, CHARACTERS, palette} from '../characters';
import type {CharacterId, Emotion, View} from '../characters';
import {gazeAt, MOTION_NAMES, MOTIONS, PROFILE} from '../motions';
import type {MotionName} from '../motions';
import {FONT, FontGate} from './font';
import {FPS, HEIGHT, WIDTH} from './schema';
import {onTwos} from './track';

export type MotionTestProps = {motions: MotionName[]; view: View; characters: CharacterId[]; each: number};
export const MOTION_TEST_DEFAULTS: MotionTestProps = {motions: [...MOTION_NAMES], view: 'three_quarter', characters: [...CHARACTER_IDS], each: 48};

const MOOD: Partial<Record<MotionName, Emotion>> = {
  jump: 'happy', wave: 'happy', think: 'thinking', laugh: 'laughing', scared: 'scared', fall: 'surprised', proud_speech: 'angry',
  gasp: 'surprised', sad_slump: 'sad', count_fingers: 'thinking', run: 'happy',
};

export const motionTestMetadata: CalculateMetadataFunction<MotionTestProps> = ({props}) => ({durationInFrames: props.motions.length * props.each, fps: FPS, width: WIDTH, height: HEIGHT});

export const MotionTest: FC<MotionTestProps> = ({motions, view, characters, each}) => {
  const frame = useCurrentFrame();
  const name = motions[Math.min(motions.length - 1, Math.floor(frame / each))];
  const f = onTwos(frame % each);
  const w = WIDTH / characters.length;
  const G = 960;
  const S = palette.sheet;
  const travel = (name === 'walk' || name === 'run') && view !== 'front';
  return (
    <FontGate>
      <AbsoluteFill style={{background: S.bg}}>
        <svg width={WIDTH} height={HEIGHT}>
          <rect x={0} y={G} width={WIDTH} height={HEIGHT - G} fill={S.cardAlt} />
          {characters.map((id, i) => {
            const def = CHARACTERS[id];
            const Puppet = def.Component;
            const k = Math.min(720 / (def.height + (def.overhead ?? 0)), w / (def.height * (isWahmoush(id) ? 1.5 : 0.72)));
            // المشي ينتقل فعلاً بين علامات الأرض، فيظهر أي انزلاق.
            const [len, cyc] = PROFILE[id][name === 'run' ? 'run' : 'walk'];
            const speed = travel ? len / cyc : 0;
            const local = w / k;
            const d = speed * f;
            const x = travel ? ((d + local * 0.2) % local) - local / 2 : 0;
            const pose = MOTIONS[name](f, FPS, `mt/${id}`, {character: id, view, ...(travel ? {distance: d} : {})});
            return (
              <g key={id} transform={`translate(${w * (i + 0.5)} ${G}) scale(${k})`}>
                {[-0.4, -0.2, 0, 0.2, 0.4].map((t) => <line key={t} x1={t * local} x2={t * local} y1={4} y2={34} stroke={S.rule} strokeWidth={5} />)}
                <g transform={`translate(${x} 0)`}><Puppet view={view} pose={pose} emotion={MOOD[name] ?? 'neutral'} lookAt={gazeAt(name, f)} /></g>
              </g>
            );
          })}
        </svg>
        <div style={{position: 'absolute', left: 40, top: 20, fontFamily: FONT, fontWeight: 800, fontSize: 56, color: S.ink}}>{name} <span style={{color: S.soft}}>{f}</span></div>
      </AbsoluteFill>
    </FontGate>
  );
};
