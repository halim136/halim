/** صورة مصغّرة 1280×720: لقطة ثابتة من المحرّك نفسه وفوقها كلمات قليلة كبيرة. */
import type {FC} from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, FontGate} from '../engine/font';
import {Scene} from '../engine/Scene';
import {HEIGHT, shotSchema, WIDTH} from '../engine/schema';
import type {TimelineShot} from '../engine/schema';
import type {z} from 'zod';

export const THUMB = {width: 1280, height: 720};

export type ThumbSpec = {
  shot: z.input<typeof shotSchema>;
  /** إطار من اللقطة تكون فيه الوضعية مستقرة. */
  frame: number;
  /** سطر أو سطران، و4 كلمات على الأكثر. */
  lines: string[];
  size: number;
  /** منتصف النص أفقياً، وخط أساس السطر الأول. أسفل اليمين ممنوع: مكان مدة الفيديو. */
  x: number;
  y: number;
  colors?: string[];
};

const still = (s: ThumbSpec): TimelineShot => {
  const shot = shotSchema.parse(s.shot);
  return {...shot, lines: [], from: 0, durationInFrames: 240};
};

export const Thumbnail: FC<{spec: ThumbSpec}> = ({spec}) => {
  const words = spec.lines.join(' ').split(/\s+/).length;
  if (words > 4) throw new Error(`الصورة المصغّرة: ${words} كلمات، والحد 4`);
  return (
    <FontGate>
      <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, transform: `scale(${THUMB.width / WIDTH})`, transformOrigin: '0 0'}}>
          <Scene shot={still(spec)} frame={spec.frame} sceneFrame={spec.frame} lipsync={{}} />
        </div>
        {/* نص SVG لا HTML: حد الحروف في HTML يترك رؤوساً حادة تحت الحروف العربية. */}
        <svg width={THUMB.width} height={THUMB.height} style={{position: 'absolute', inset: 0}}>
          {spec.lines.map((t, i) => (
            <text
              key={i} x={spec.x} y={spec.y + i * spec.size * 1.18} textAnchor="middle" direction="rtl" xmlLang="ar"
              fontFamily={FONT} fontWeight={800} fontSize={spec.size} fill={spec.colors?.[i] ?? '#FFFBF0'}
              stroke="#33252B" strokeWidth={spec.size * 0.18} strokeLinejoin="round" strokeLinecap="round" paintOrder="stroke fill"
            >{t}</text>
          ))}
        </svg>
      </AbsoluteFill>
    </FontGate>
  );
};
