/** صور فحص الخلفيات والأدوات. ليست جزءاً من الحلقة. */
import '@fontsource/baloo-bhaijaan-2/800.css';
import {useEffect, useState} from 'react';
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, cancelRender, Composition, continueRender, delayRender, registerRoot, useCurrentFrame} from 'remotion';
import {CHARACTERS} from '../characters';
import type {CharacterId, PuppetProps} from '../characters';
import {BACKGROUNDS, LAKE_DOCK_SHOTS, PROPS, RADIO_STUDIO_SHOTS} from './index';
import type {BackgroundLayer} from './index';
import {Ep01Previews} from './preview-ep01';
import {PlacesPreviews} from './preview-places';
import {Wash} from './Wash';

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

/* ---------- المرسى ---------- */

type Cast = {id: CharacterId; anchor: string; size?: number; dx?: number; flip?: boolean};
type DockProps = {time: 'day' | 'evening'; cam: Cam; flags?: Record<string, boolean>; values?: Record<string, number>; cast?: Cast[]; props?: [string, string, number?][]; guide?: boolean; pan?: Pan};
const dock = BACKGROUNDS.lake_dock;

const DockView: FC<DockProps & {w?: number; h?: number}> = ({time, cam, flags = {}, values = {}, cast = [], props = [], guide, pan = {x: 0, y: 0}, w = 1920, h = 1080}) => {
  const frame = useCurrentFrame();
  const layers = (plane: BackgroundLayer['plane']) => dock.layers.filter((l) => l.plane === plane).map((l) => (
    <g key={l.id} transform={`translate(${(1 - l.depth) * pan.x} ${(1 - l.depth) * pan.y})`}><l.Component frame={frame} time={time} flags={flags} values={values} /></g>
  ));
  const people = (plane: 'back' | 'front') => (
    <g>
      {props.filter(([, a]) => dock.anchors[a].plane === plane).map(([id, a, k = 1]) => {
        const P = PROPS[id].Component;
        return <g key={id} transform={`translate(${dock.anchors[a].x} ${dock.anchors[a].y}) scale(${k})`}><P frame={frame} /></g>;
      })}
      {cast.filter((c) => dock.anchors[c.anchor].plane === plane).map((c) => {
        const {Component, worldScale} = CHARACTERS[c.id];
        const a = dock.anchors[c.anchor];
        return <g key={c.id} transform={`translate(${a.x + (c.dx ?? 0)} ${a.y}) scale(${worldScale * (c.size ?? 1)})`}><Component {...POSES[c.id]} vest flip={c.flip} /></g>;
      })}
    </g>
  );
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <g transform={`translate(${w / 2} ${h / 2}) scale(${h / cam.h}) translate(${-cam.x} ${-cam.y})`}>
        {layers('behind')}<Wash time={time} />{people('back')}{layers('mid')}{people('front')}{layers('front')}
      </g>
      {guide ? <rect x={0} y={h * 0.82} width={w} height={h * 0.18} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="12 10" /> : null}
    </svg>
  );
};
const DockShot: FC<DockProps> = (p) => <FontGate><AbsoluteFill style={{background: '#FF00FF'}}><DockView {...p} /></AbsoluteFill></FontGate>;

const D = LAKE_DOCK_SHOTS;
/** مقارنة الكاميرا نفسها: فارغة فوق، وبأقصى حمولة تحت. */
const DockCompare: FC = () => (
  <AbsoluteFill style={{background: '#FFFFFF'}}>
    {[0, 1].map((v) => <div key={v} style={{position: 'absolute', top: v * 544, left: 0}}><DockView time="day" cam={{x: 1440, y: 650, h: 804}} values={{ferry_load: v}} w={1920} h={536} /></div>)}
  </AbsoluteFill>
);
const DockPropSheet: FC = () => {
  const frame = useCurrentFrame();
  const cells: [string, number, number, number][] = [
    ['flour_sack', 200, 420, 1.3], ['crate', 520, 420, 1.3], ['horn_new', 930, 560, 0.95], ['onion', 1300, 400, 2.4], ['onion_vest', 1600, 400, 2.4],
    ['captain_book', 260, 760, 1], ['captain_book_open', 330, 1010, 1], ['test_table', 1300, 1030, 1],
  ];
  return (
    <AbsoluteFill style={{background: '#DCD3C0'}}><svg width={1920} height={1080}>
      {cells.map(([id, x, y, k]) => { const C = PROPS[id].Component; return <g key={id} transform={`translate(${x} ${y}) scale(${k})`}><C frame={frame} /></g>; })}
    </svg></AbsoluteFill>
  );
};
const KIDS: Cast[] = [{id: 'tala', anchor: 'mid_left'}, {id: 'nuwayr', anchor: 'left'}, {id: 'salwan', anchor: 'center', flip: true}];
const DOCK_SHOTS: Record<string, DockProps> = {
  'dock-day': {time: 'day', cam: D.wide, flags: {crowd: true, haddar_aboard: true}, values: {ferry_load: 1}},
  'dock-evening': {time: 'evening', cam: D.wide, flags: {crowd: true, haddar_aboard: true}, values: {ferry_load: 0.5}},
  'dock-bare': {time: 'day', cam: D.wide},
  'dock-cast': {time: 'day', cam: D.wide, flags: {crowd: true}, values: {ferry_load: 0.25, dock_cargo: 6}, cast: [...KIDS, {id: 'haddar', anchor: 'mid_right', flip: true}, {id: 'sunbula', anchor: 'right', flip: true}], guide: true},
  'dock-baqbaq': {time: 'evening', cam: D.wide, flags: {crowd: true, ferry_sash: true}, cast: [{id: 'baqbaq', anchor: 'baqbaq_big', size: 1500 / (CHARACTERS.baqbaq.height * CHARACTERS.baqbaq.worldScale)}, {id: 'tala', anchor: 'mid_right', flip: true}, {id: 'nuwayr', anchor: 'right', flip: true}], guide: true},
  'dock-table': {time: 'evening', cam: D.table, flags: {crowd: true, test_table: true}, values: {crowd_x: -260}, cast: [{id: 'tala', anchor: 'table_center'}, {id: 'nuwayr', anchor: 'table_left'}, {id: 'salwan', anchor: 'table_right', flip: true}], props: [['captain_book', 'table_top', 0.8]], guide: true},
  'dock-ferry': {time: 'day', cam: D.ferry, flags: {haddar_aboard: true}, values: {ferry_load: 0.5}, guide: true},
  'dock-line': {time: 'evening', cam: D.line, values: {ferry_load: 1}},
  'dock-cabin': {time: 'day', cam: D.cabin, flags: {aboard: true}, cast: [{id: 'haddar', anchor: 'cabin', size: 0.56, flip: true}]},
  'dock-aboard-wide': {time: 'evening', cam: D.wide, flags: {aboard: true, crowd: true, onion_aboard: true}, values: {ferry_load: 1, crowd_x: 0}, cast: [{id: 'haddar', anchor: 'cabin', size: 0.56, flip: true}, {id: 'tala', anchor: 'mid_left'}, {id: 'nuwayr', anchor: 'left'}, {id: 'salwan', anchor: 'center', flip: true}]},
  'dock-pile': {time: 'day', cam: {x: 2350, y: 1080, h: 596}, values: {dock_cargo: 8}},
  'dock-deck': {time: 'day', cam: D.deck, flags: {onion_aboard: true}},
  'dock-crossing': {time: 'day', cam: D.wide, flags: {crowd: true, crowd_wave: true, haddar_aboard: true, onion_aboard: true}, values: {ferry_x: 0.3}},
  'dock-arrived': {time: 'evening', cam: D.wide, flags: {haddar_aboard: true, futat_aboard: true, onion_aboard: true}, values: {ferry_x: 1, ferry_load: 1}},
  'dock-far': {time: 'evening', cam: D.far, flags: {haddar_aboard: true, futat_aboard: true, onion_aboard: true}, values: {ferry_x: 1, ferry_load: 1}},
  'dock-aboard-evening': {time: 'evening', cam: D.ferry, flags: {haddar_aboard: true, futat_aboard: true, onion_aboard: true}, values: {ferry_load: 1}},
  'dock-crowd': {time: 'day', cam: D.crowd, flags: {crowd: true}},
  'dock-crowd-asleep': {time: 'day', cam: D.crowd, flags: {crowd: true, crowd_asleep: true}},
  'dock-crowd-away': {time: 'day', cam: D.crowd, flags: {crowd: true, crowd_look_away: true}},
  'dock-crowd-breath': {time: 'evening', cam: D.crowd, flags: {crowd: true, crowd_hold_breath: true}},
  'dock-corner-tl': {time: 'day', cam: {x: 480, y: 270, h: 540}, pan: {x: -480, y: -300}},
  'dock-corner-tr': {time: 'day', cam: {x: 2400, y: 270, h: 540}, pan: {x: 480, y: -300}},
  'dock-corner-bl': {time: 'day', cam: {x: 480, y: 1350, h: 540}, pan: {x: -480, y: 300}},
  'dock-corner-br': {time: 'day', cam: {x: 2400, y: 1350, h: 540}, pan: {x: 480, y: 300}},
};

const Root: FC = () => (
  <>
    {Object.entries(SHOTS).map(([id, props]) => (
      <Composition key={id} id={id} component={Shot} defaultProps={props} width={1920} height={1080} fps={24} durationInFrames={240} />
    ))}
    {Object.entries(DOCK_SHOTS).map(([id, props]) => (
      <Composition key={id} id={id} component={DockShot} defaultProps={props} width={1920} height={1080} fps={24} durationInFrames={240} />
    ))}
    <Composition id="dock-empty-vs-loaded" component={DockCompare} width={1920} height={1080} fps={24} durationInFrames={240} />
    <Composition id="dock-props" component={DockPropSheet} width={1920} height={1080} fps={24} durationInFrames={240} />
    <Composition id="props" component={PropSheet} width={1920} height={1080} fps={24} durationInFrames={240} />
    <PlacesPreviews />
    <Ep01Previews />
  </>
);

registerRoot(Root);
