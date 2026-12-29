/** صور فحص الساحة والطريق الجبلي وأدواتهما. تُسجَّل في preview.tsx. */
import {useEffect, useState} from 'react';
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, cancelRender, Composition, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {CHARACTERS} from '../characters';
import type {CharacterId, PuppetProps} from '../characters';
import {BACKGROUNDS, MOUNTAIN_PATH_SHOTS, PROPS, TOWN_SQUARE_SHOTS} from './index';
import type {BackgroundLayer} from './index';
import {Wash} from './Wash';

type Cam = {x: number; y: number; h: number};
type Cast = {id: CharacterId; anchor: string; size?: number; dy?: number; hold?: string; props?: PuppetProps};
type Item = {id: string; anchor: string; dx?: number; k?: number; values?: Record<string, number>};
type Props = {bg: 'town_square' | 'mountain_path'; time: 'day' | 'evening'; cam: Cam; flags?: Record<string, boolean>; values?: Record<string, number>; cast?: Cast[]; items?: Item[]; guide?: boolean; pan?: {x: number; y: number}};

const Gate: FC<{children: ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('Baloo Bhaijaan 2'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.fonts.load('800 40px "Baloo Bhaijaan 2"', 'خبز اليوم قريباً كان عندنا')
      .then((f) => { if (f.length === 0) throw new Error('Baloo Bhaijaan 2 did not load'); setReady(true); continueRender(handle); })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  return ready ? <>{children}</> : null;
};

const View: FC<Props> = ({bg: id, time, cam, flags = {}, values = {}, cast = [], items = [], guide, pan = {x: 0, y: 0}}) => {
  const frame = useCurrentFrame();
  const bg = BACKGROUNDS[id];
  const layers = (plane: BackgroundLayer['plane']) => bg.layers.filter((l) => l.plane === plane).map((l) => (
    <g key={l.id} transform={`translate(${(1 - l.depth) * pan.x} ${(1 - l.depth) * pan.y})`}><l.Component frame={frame} time={time} flags={flags} values={values} /></g>
  ));
  const people = (plane: 'back' | 'front') => (
    <g>
      {items.filter((i) => bg.anchors[i.anchor].plane === plane).map((i) => {
        const P = PROPS[i.id].Component;
        const a = bg.anchors[i.anchor];
        return <g key={i.id} transform={`translate(${a.x + (i.dx ?? 0)} ${a.y}) scale(${i.k ?? 1})`}><P frame={frame} values={i.values} /></g>;
      })}
      {cast.filter((c) => bg.anchors[c.anchor].plane === plane).map((c) => {
        const {Component, worldScale} = CHARACTERS[c.id];
        const a = bg.anchors[c.anchor];
        const s = worldScale * (c.size ?? 1);
        const H = c.hold ? PROPS[c.hold].Component : null;
        return <g key={c.id} transform={`translate(${a.x} ${a.y + (c.dy ?? 0)}) scale(${s})`}><Component view="three_quarter" {...c.props} attachments={H ? [{slot: 'handR', upright: true, node: <g transform={`scale(${1 / s})`}><H frame={frame} /></g>}] : undefined} /></g>;
      })}
    </g>
  );
  return (
    <Gate><AbsoluteFill style={{background: '#FF00FF'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`translate(960 540) scale(${1080 / cam.h}) translate(${-cam.x} ${-cam.y})`}>
          {layers('behind')}<Wash time={time} />{people('back')}{layers('mid')}{people('front')}{layers('front')}
        </g>
        {guide ? <rect x={0} y={886} width={1920} height={194} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="12 10" /> : null}
      </svg>
    </AbsoluteFill></Gate>
  );
};

const T = TOWN_SQUARE_SHOTS;
const M = MOUNTAIN_PATH_SHOTS;
const SUN: Cast = {id: 'sunbula', anchor: 'bakery_counter', props: {emotion: 'happy'}};
const sit: PuppetProps = {pose: {rootY: 60, upperLegL: -78, upperLegR: -72, lowerLegL: 78, lowerLegR: 72}};
const S = {bg: 'town_square', time: 'day'} as const;
const P = {bg: 'mountain_path', time: 'day'} as const;
const bq = (h: number): number => h / (CHARACTERS.baqbaq.height * CHARACTERS.baqbaq.worldScale);
const CORNERS: [string, Cam, {x: number; y: number}][] = [
  ['tl', {x: 480, y: 270, h: 540}, {x: -480, y: -300}], ['tr', {x: 2400, y: 270, h: 540}, {x: 480, y: -300}],
  ['bl', {x: 480, y: 1350, h: 540}, {x: -480, y: 300}], ['br', {x: 2400, y: 1350, h: 540}, {x: 480, y: 300}],
];
const SHOTS: Record<string, Props> = {
  'square-day': {...S, cam: T.wide, flags: {crowd: true}},
  'square-evening': {...S, time: 'evening', cam: T.wide, flags: {crowd: true, horn_new: true}, values: {lamp: 1, birds: 5}},
  'square-bare': {...S, cam: T.wide, values: {bread: 0, sign: 1, birds: 0}},
  'square-cast': {...S, cam: T.wide, flags: {crowd: true, crowd_turn: true}, cast: [SUN, {id: 'nuwayr', anchor: 'bakery_front', props: {flip: true}, hold: 'bread_stack_3'}, {id: 'tala', anchor: 'mid_right', props: {flip: true}}], guide: true},
  'square-bakery': {...S, cam: T.bakery, flags: {crowd: true}, cast: [SUN, {id: 'nuwayr', anchor: 'bakery_front_back', props: {flip: true}}], items: [{id: 'bread_stack', anchor: 'bread_arms', values: {count: 6}}], guide: true},
  'square-whisper': {...S, cam: T.whisper, flags: {crowd: true}, values: {crowd_whisper: 0.3}, guide: true},
  'square-bubbles': {...S, cam: T.wide, flags: {crowd: true}, values: {crowd_whisper: 1, bubbles: 0.42}},
  'square-bubbles-early': {...S, cam: T.bubbles, flags: {crowd: true}, values: {crowd_whisper: 1, bubbles: 0.3}},
  'square-queue': {...S, cam: T.wide, flags: {crowd_queue: true}, values: {bread: 0, sign: 2, crowd_sniff: 1.5}, cast: [{...SUN, anchor: 'bakery_sign'}], items: [{id: 'cushion', anchor: 'counter_top', values: {onion: 1}}], guide: true},
  'square-sign-0': {...S, cam: T.sign},
  'square-sign-1': {...S, cam: T.sign, values: {sign: 1}},
  'square-sign-turn': {...S, cam: T.sign, values: {sign: 1.3}},
  'square-sign-2': {...S, cam: T.sign, values: {sign: 2}},
  'square-horn-old': {...S, cam: T.horn, values: {birds: 3.4}},
  'square-horn-new': {...S, time: 'evening', cam: T.horn, flags: {horn_new: true}, values: {birds: 5}},
  'square-granny-off': {...S, time: 'evening', cam: T.granny},
  'square-granny-on': {...S, time: 'evening', cam: T.granny, values: {lamp: 1}},
  'square-fountain': {...S, cam: T.fountain, cast: [{id: 'tala', anchor: 'stairs'}, {id: 'nuwayr', anchor: 'mid_right', props: {flip: true}}], guide: true},
  'path-day': {...P, cam: M.wide, values: {ferry_load: 1}},
  'path-late': {...P, cam: M.wide, flags: {late: true}, values: {dock_cargo: 8}},
  'path-evening': {...P, time: 'evening', cam: M.wide},
  'path-sit': {...P, cam: M.sit, flags: {late: true}, values: {dock_cargo: 8}, cast: [{id: 'tala', anchor: 'sit_left', props: sit}, {id: 'nuwayr', anchor: 'sit_right', props: {...sit, flip: true}}, {id: 'futat', anchor: 'rock_top'}], guide: true},
  'path-ferry': {...P, cam: M.ferry, flags: {late: true}, values: {dock_cargo: 8}},
  'path-pebbles-a': {...P, cam: M.wide, values: {pebbles: 0.35}},
  'path-pebbles-b': {...P, cam: M.birth, values: {pebbles: 1}, cast: [{id: 'futat', anchor: 'futat_birth'}], guide: true},
  'path-pebbles-c': {...P, cam: M.birth, values: {pebbles: 1.5}, cast: [{id: 'futat', anchor: 'futat_birth'}]},
  'path-birth': {...P, cam: M.birth, cast: [{id: 'futat', anchor: 'futat_birth'}, {id: 'baqbaq', anchor: 'birth', size: bq(125), props: {emotion: 'sad', flip: true}}], guide: true},
  'path-grown': {...P, cam: M.wide, cast: [{id: 'futat', anchor: 'futat_birth'}, {id: 'baqbaq', anchor: 'birth', size: bq(900), props: {emotion: 'sad', flip: true}}], guide: true},
  ...Object.fromEntries(CORNERS.flatMap(([k, cam, pan]): [string, Props][] => [[`square-corner-${k}`, {...S, cam, pan}], [`path-corner-${k}`, {...P, cam, pan}]])),
};

const Sheet: FC = () => {
  const frame = useCurrentFrame();
  const cells: [string, number, number, number, Record<string, number>?][] = [
    ['bread', 200, 260, 1.5], ['bread_stack', 560, 520, 1, {count: 8}], ['bread_stack', 830, 520, 1, {count: 3.5}], ['bread_stack_2', 1080, 520, 1], ['cushion', 230, 520, 1.3],
    ['cushion', 230, 860, 1.5, {onion: 1}], ['horn_old', 1560, 480, 1.25, {birds: 5}], ['horn_old', 1560, 1000, 1.25, {birds: 1.6}], ['cushion_onion', 620, 860, 1.2], ['bread_stack_5', 980, 900, 1],
  ];
  return (
    <AbsoluteFill style={{background: '#DCD3C0'}}><svg width={1920} height={1080}>
      {cells.map(([id, x, y, k, values], i) => { const C = PROPS[id].Component; return <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><C frame={frame} values={values} /></g>; })}
    </svg></AbsoluteFill>
  );
};

export const PlacesPreviews: FC = () => (
  <>
    {Object.entries(SHOTS).map(([id, props]) => <Composition key={id} id={id} component={View} defaultProps={props} width={1920} height={1080} fps={24} durationInFrames={240} />)}
    <Composition id="square-path-props" component={Sheet} width={1920} height={1080} fps={24} durationInFrames={240} />
  </>
);
