/** حلقة أو مشهد منها، من timeline.json. */
import type {FC} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {AudioTracks} from './AudioTracks';
import {Captions} from './Captions';
import {FontGate} from './font';
import {backgroundOf, Scene} from './Scene';
import {FPS, HEIGHT, lipsyncSchema, parseWith, timelineSchema, WIDTH} from './schema';
import type {Lipsync, Timeline, TimelineShot} from './schema';
import {Titles} from './Titles';

export type EpisodeProps = {
  episode: string;
  /** رقم مشهد واحد، أو null للحلقة كلها. */
  scene: number | null;
  captions: boolean;
  names: boolean;
  /** يفشل التصدير إن نقص ملف Rhubarb. false في المعاينة: فم مغلق وتحذير. */
  strictLipsync: boolean;
  /** يُملآن في calculateMetadata. */
  timeline?: Timeline;
  lipsync?: Record<string, Lipsync>;
};

type Ctx = {keys: () => string[]; (id: string): unknown};
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface Require {
      context(dir: string, deep: boolean, filter: RegExp): Ctx;
    }
  }
}
const files = require.context('../../episodes', true, /timeline\.json$/);
/** كل حلقة لها timeline.json تظهر تركيبةً تلقائياً. */
export const EPISODES: string[] = files.keys().map((k) => k.split('/')[1]);
const load = (episode: string): unknown => {
  const k = files.keys().find((x) => x.split('/')[1] === episode);
  if (!k) throw new Error(`لا يوجد episodes/${episode}/timeline.json. شغّل: npm run timeline -- --episode ${episode}`);
  return files(k);
};

const pick = (tl: Timeline, scene: number | null): TimelineShot[] => (scene === null ? tl.shots : tl.shots.filter((s) => s.scene === scene));

export const episodeMetadata: CalculateMetadataFunction<EpisodeProps> = async ({props, abortSignal}) => {
  const timeline = parseWith(timelineSchema, props.timeline ?? load(props.episode), `timeline ${props.episode}`);
  const shots = pick(timeline, props.scene);
  if (!shots.length) throw new Error(`لا مشهد ${props.scene} في ${timeline.episode}`);
  const lipsync: Record<string, Lipsync> = {};
  await Promise.all(shots.flatMap((s) => s.lines).map(async (l) => {
    const r = await fetch(staticFile(l.lipsync), {signal: abortSignal}).catch(() => null);
    const text = r?.ok ? await r.text() : '';
    if (!text.startsWith('{')) {
      const msg = `لا ملف Rhubarb للجملة ${l.id}: audio/${l.lipsync}. شغّل: npm run lipsync -- --episode ${timeline.episode}`;
      if (props.strictLipsync) throw new Error(msg);
      console.warn(msg);
      return;
    }
    lipsync[l.id] = parseWith(lipsyncSchema, JSON.parse(text), l.lipsync);
  }));
  for (const s of shots) backgroundOf(s.background);
  const last = shots[shots.length - 1];
  return {durationInFrames: last.from + last.durationInFrames - shots[0].from, fps: FPS, width: WIDTH, height: HEIGHT, props: {...props, timeline, lipsync}};
};

const Shot: FC<{shot: TimelineShot; prev?: TimelineShot; f: number; sceneFrom: number; lipsync: Record<string, Lipsync>}> = ({shot, prev, f, sceneFrom, lipsync}) => {
  const n = shot.transitionFrames;
  const t = f / n;
  const out = shot.fadeOut ? Math.min(1, Math.max(0, (f - (shot.durationInFrames - shot.fadeOut) + 1) / shot.fadeOut)) : 0;
  const black = Math.max(out, shot.transition === 'fade' && f < n ? 1 - t : 0);
  return (
    <>
      <Scene shot={shot} frame={f} sceneFrame={shot.from + f - sceneFrom} lipsync={lipsync} />
      {shot.transition === 'dissolve' && prev && prev.scene === shot.scene && f < n ? (
        // آخر إطار من اللقطة السابقة يذوب فوق الجديدة.
        <AbsoluteFill style={{opacity: 1 - (f + 1) / (n + 1)}}>
          <Scene shot={prev} frame={prev.durationInFrames - 1} sceneFrame={shot.from + f - sceneFrom} lipsync={lipsync} />
        </AbsoluteFill>
      ) : null}
      {black > 0 ? <AbsoluteFill style={{background: '#000', opacity: black}} /> : null}
    </>
  );
};

export const Episode: FC<EpisodeProps> = ({timeline, lipsync = {}, scene, captions, names}) => {
  const frame = useCurrentFrame();
  if (!timeline) return null;
  const shots = pick(timeline, scene);
  const offset = shots[0].from;
  const abs = frame + offset;
  const i = Math.max(0, shots.findIndex((s) => abs >= s.from && abs < s.from + s.durationInFrames));
  const shot = shots[i];
  const sceneFrom = timeline.scenes.find((s) => s.scene === shot.scene)!.from;
  return (
    <FontGate>
      <AbsoluteFill style={{background: '#000'}}>
        <Shot shot={shot} prev={shots[i - 1]} f={abs - shot.from} sceneFrom={sceneFrom} lipsync={lipsync} />
        <Titles shot={shot} frame={abs - shot.from} />
        {captions ? <Captions shot={shot} frame={abs - shot.from} showNames={names} /> : null}
        <AudioTracks shots={shots} offset={offset} />
      </AbsoluteFill>
    </FontGate>
  );
};
