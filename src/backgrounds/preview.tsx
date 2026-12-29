/** صور فحص الخلفيات والأدوات. ليست جزءاً من الحلقة. */
import '@fontsource/baloo-bhaijaan-2/800.css';
import {useEffect, useState} from 'react';
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, cancelRender, Composition, continueRender, delayRender, registerRoot, useCurrentFrame} from 'remotion';
import {CHARACTERS} from '../characters';
import type {CharacterId, PuppetProps} from '../characters';
import {BACKGROUNDS, PROPS, RADIO_STUDIO_SHOTS} from './index';
import type {BackgroundLayer} from './index';

type Cam = {x: number; y: number; h: number};
type ShotProps = {time: 'day' | 'evening'; cam: Cam; chars: boolean; flag?: boolean; guide?: boolean; standing?: boolean; /** إزاحة الكاميرا عن مرجع parallax، لفحص الحواف. */ pan?: Pan};
type Pan = {x: number; y: number};
const bg = BACKGROUNDS.radio_studio;

const FontGate: FC<{children: ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('Baloo Bhaijaan 2'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.fonts.load('800 40px "Baloo Bhaijaan 2"', 'على الهواء رف البراهين')
      .then((f) => {
        if (f.length === 0) throw new Error('Baloo Bhaijaan 2 did not load');
        setReady(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  return ready ? <>{children}</> : null;
};

const POSES: Record<CharacterId, PuppetProps> = {
  tala: {view: 'three_quarter', emotion: 'surprised', mouth: 'D', pose: {upperArmL: -100, lowerArmL: -46, handShapeL: 'open'}},
  nuwayr: {view: 'three_quarter', emotion: 'thinking', pose: {}},
  salwan: {view: 'three_quarter', flip: true, emotion: 'happy', pose: {}},
  futat: {view: 'three_quarter', emotion: 'angry', mouth: 'C', pose: {}},
  baqbaq: {view: 'three_quarter', emotion: 'sad'},
  haddar: {view: 'three_quarter', emotion: 'happy'},
  sunbula: {view: 'three_quarter', emotion: 'happy'},
};

const Shot: FC<ShotProps> = ({time, cam, chars, flag, guide, standing, pan = {x: 0, y: 0}}) => {
  const frame = useCurrentFrame();
  const W = 1920;
  const H = 1080;
  const Prop: FC<{id: string; x: number; y: number; k?: number}> = ({id, x, y, k = 1}) => {
    const C = PROPS[id].Component;
    return <g transform={`translate(${x} ${y}) scale(${k})`}><C frame={frame} /></g>;
  };
  const layer = (l: BackgroundLayer) => {
    const dx = (1 - l.depth) * pan.x;
    const dy = (1 - l.depth) * pan.y;
    return <g key={l.id} transform={`translate(${dx} ${dy})`}><l.Component frame={frame} time={time} flags={{mountain_flag: !!flag}} /></g>;
  };
  const who = (id: CharacterId, anchor: string) => {
    const a = bg.anchors[anchor];
    const {Component, worldScale} = CHARACTERS[id];
    return <g key={id} transform={`translate(${a.x} ${a.y}) scale(${worldScale})`}><Component {...POSES[id]} /></g>;
  };
  const A = bg.anchors;
  return (
    <FontGate>
      <AbsoluteFill style={{background: '#FF00FF'}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${H / cam.h}) translate(${-cam.x} ${-cam.y})`}>
            {bg.layers.filter((l) => l.plane === 'behind').map(layer)}
            {chars && !standing ? [who('nuwayr', 'nuwayr_desk'), who('tala', 'tala_mic'), who('salwan', 'salwan_desk')] : null}
            {bg.layers.filter((l) => l.plane === 'mid').map(layer)}
            {chars ? (
              <g>
                <Prop id="papers" x={A.papers_desk.x} y={A.papers_desk.y} />
                <Prop id="tea_glass" x={A.tea_glass_desk.x} y={A.tea_glass_desk.y} />
                <g transform={`translate(${A.futat_desk.x + 44} ${A.futat_desk.y - 118}) rotate(-24)`}><Prop id="sock" x={0} y={0} /></g>
                {who('futat', 'futat_desk')}
              </g>
            ) : null}
            {standing ? [who('tala', 'window'), who('nuwayr', 'center'), who('salwan', 'shelf')] : null}
            {bg.layers.filter((l) => l.plane === 'front').map(layer)}
          </g>
          {guide ? <rect x={0} y={H * 0.82} width={W} height={H * 0.18} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="12 10" /> : null}
        </svg>
      </AbsoluteFill>
    </FontGate>
  );
};

const PropSheet: FC = () => {
  const frame = useCurrentFrame();
  const cells: [string, number, number, number][] = [['sock', 260, 160, 3.6], ['sock_flag', 760, 720, 5], ['papers', 1420, 480, 2.6], ['tea_glass', 1420, 960, 3.2]];
  return (
    <AbsoluteFill style={{background: '#DCD3C0'}}>
      <svg width={1920} height={1080}>
        {cells.map(([id, x, y, k]) => {
          const C = PROPS[id].Component;
          return <g key={id} transform={`translate(${x} ${y}) scale(${k})`}><C frame={frame} /></g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const S = RADIO_STUDIO_SHOTS;
const SHOTS: Record<string, ShotProps> = {
  'studio-day': {time: 'day', cam: S.wide, chars: false},
  'studio-evening': {time: 'evening', cam: S.wide, chars: false},
  'studio-day-cast': {time: 'day', cam: S.wide, chars: true, guide: true},
  'studio-evening-cast': {time: 'evening', cam: S.wide, chars: true},
  'studio-standing': {time: 'day', cam: S.wide, chars: true, standing: true},
  'studio-trio': {time: 'day', cam: S.trio, chars: true, guide: true},
  'studio-nuwayr': {time: 'day', cam: S.nuwayr, chars: true, guide: true},
  'studio-tala': {time: 'day', cam: S.tala, chars: true, guide: true},
  'studio-salwan': {time: 'day', cam: S.salwan, chars: true, guide: true},
  'studio-futat': {time: 'day', cam: S.futat, chars: true, guide: true},
  'studio-window': {time: 'day', cam: S.window, chars: false, flag: true},
  'studio-window-evening': {time: 'evening', cam: S.window, chars: false, flag: true},
  'studio-peak': {time: 'day', cam: S.peak, chars: false, flag: true},
  'studio-shelf': {time: 'day', cam: S.shelf, chars: false},
  'studio-shelf-evening': {time: 'evening', cam: S.shelf, chars: false},
  'studio-window-pan': {time: 'day', cam: S.window, pan: {x: -480, y: -200}, chars: false, flag: true},
  /** أقصى زوايا الكاميرا: أي لون ماجنتا يعني فراغاً مكشوفاً. */
  'studio-corner-tl': {time: 'day', cam: {x: 480, y: 270, h: 540}, pan: {x: -480, y: -300}, chars: false},
  'studio-corner-br': {time: 'day', cam: {x: 2400, y: 1350, h: 540}, pan: {x: 480, y: 300}, chars: false},
};

const Root: FC = () => (
  <>
    {Object.entries(SHOTS).map(([id, props]) => (
      <Composition key={id} id={id} component={Shot} defaultProps={props} width={1920} height={1080} fps={24} durationInFrames={240} />
    ))}
    <Composition id="props" component={PropSheet} width={1920} height={1080} fps={24} durationInFrames={240} />
  </>
);

registerRoot(Root);
