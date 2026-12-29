/** لقطة واحدة: طبقات الخلفية بـ parallax، والشخصيات والأدوات بينها. */
import {useMemo} from 'react';
import type {FC, ReactNode} from 'react';
import {BACKGROUNDS} from '../backgrounds';
import {Wash} from '../backgrounds/Wash';
import type {BackgroundDef, BackgroundLayer} from '../backgrounds/types';
import {cameraAt, edgesFor, layerFraming} from './camera';
import type {Framing} from './camera';
import {Character, propOf} from './Character';
import {HEIGHT, WIDTH} from './schema';
import type {Lipsync, TimelineShot} from './schema';
import {resolveAt} from './timeline';
import {valuesAt} from './values';
import {buildTrack, characterAt, onTwos, placeOf} from './track';
import type {Track} from './track';

export const backgroundOf = (id: string): BackgroundDef => {
  const bg = BACKGROUNDS[id];
  if (!bg) throw new Error(`لا خلفية باسم "${id}". المتاح: ${Object.keys(BACKGROUNDS).join('، ')}`);
  return bg;
};

/** يبني مسارات اللقطة. الدخول والخروج من حافة إطار الكاميرا، فتُحسب بمسار ثابت أولاً. */
export const buildTracks = (shot: TimelineShot, bg: BackgroundDef): Track[] => {
  const still = shot.characters.map((c) => buildTrack(shot, {...c, enter: undefined}, bg));
  return shot.characters.map((c) => {
    if (!c.enter && !c.exit) return buildTrack(shot, c, bg);
    const a = edgesFor(shot, bg, still, 0);
    const b = edgesFor(shot, bg, still, shot.durationInFrames - 1);
    return buildTrack(shot, c, bg, {left: Math.min(a.left, b.left), right: Math.max(a.right, b.right)});
  });
};

const Cam: FC<{f: Framing; children: ReactNode}> = ({f, children}) => {
  const z = HEIGHT / f.h;
  return <g transform={`translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${z.toFixed(5)}) translate(${(-f.cx).toFixed(3)} ${(-f.cy).toFixed(3)})`}>{children}</g>;
};

export const Scene: FC<{shot: TimelineShot; /** إطار اللقطة */ frame: number; /** إطار المشهد، لحركة الخلفية المتصلة عبر القطع */ sceneFrame: number; lipsync: Record<string, Lipsync>}> = ({shot, frame, sceneFrame, lipsync}) => {
  const bg = backgroundOf(shot.background);
  const tracks = useMemo(() => buildTracks(shot, bg), [shot, bg]);
  const cam = cameraAt(shot, frame, tracks, bg);
  const cast = tracks.map((t) => characterAt(t, frame, tracks, bg, lipsync, {x: cam.view.cx, y: cam.view.cy}));
  const values = valuesAt(shot.values, frame, shot);
  const layer = (l: BackgroundLayer): ReactNode => (
    <Cam key={l.id} f={layerFraming(cam, l.depth)}><l.Component frame={sceneFrame} time={shot.time} flags={shot.flags} values={values} /></Cam>
  );
  const props = shot.props.map((q) => {
    const named = q.anchor === undefined && q.x === undefined;
    const place = placeOf(bg, named ? {anchor: bg.anchors[q.id] ? q.id : `${q.id}_desk`, dx: q.dx, plane: q.plane} : q);
    return {q, place: {...place, y: (q.y ?? place.y) + (q.dy ?? 0)}};
  }).filter(({q}) => (q.from === undefined || frame >= resolveAt(q.from, shot)) && (q.until === undefined || frame < resolveAt(q.until, shot)));
  const plane = (name: 'back' | 'front'): ReactNode => (
    <Cam f={cam.view}>
      {props.filter((p) => p.place.plane === name).map(({q, place}, i) => {
        const P = propOf(q.id).Component;
        return <g key={`${q.id}${i}`} transform={`translate(${place.x} ${place.y}) scale(${(q.scale ?? 1) * (q.flip ? -1 : 1)} ${q.scale ?? 1})`}><P frame={onTwos(sceneFrame)} values={q.values ? valuesAt(q.values, frame, shot) : undefined} /></g>;
      })}
      {cast.filter((c) => c.place.plane === name).sort((a, b) => a.place.y - b.place.y).map((c) => <Character key={c.id} c={c} frame={onTwos(sceneFrame)} />)}
    </Cam>
  );
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0}}>
      {bg.layers.filter((l) => l.plane === 'behind').map(layer)}
      <Cam f={layerFraming(cam, 0.98)}><Wash time={shot.time} /></Cam>
      {plane('back')}
      {bg.layers.filter((l) => l.plane === 'mid').map(layer)}
      {plane('front')}
      {bg.layers.filter((l) => l.plane === 'front').map(layer)}
    </svg>
  );
};
