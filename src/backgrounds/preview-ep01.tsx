/** لوحة فحص أصول الحلقة 1: كل حالة رقمية بجانب أختها. */
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {CHARACTERS} from '../characters';
import type {CharacterId, PuppetProps} from '../characters';
import {FontGate} from '../engine/font';
import {MOTIONS} from '../motions';
import type {MotionName} from '../motions';
import {BACKGROUNDS, PROPS} from './index';
import {Wash} from './Wash';

type V = Record<string, number>;
const Item: FC<{id: string; x: number; y: number; k?: number; values?: V}> = ({id, x, y, k = 1, values}) => {
  const C = PROPS[id].Component;
  return <g transform={`translate(${x} ${y}) scale(${k})`}><C frame={useCurrentFrame()} values={values} /></g>;
};
const Who: FC<{id: CharacterId; x: number; y: number; k?: number; hold?: string; slot?: 'horn' | 'handR'; tilt?: number; motion?: MotionName; props?: PuppetProps}> = ({id, x, y, k = 1, hold, slot = 'handR', tilt = 0, motion = 'idle', props}) => {
  const {Component, worldScale} = CHARACTERS[id];
  const P = hold ? PROPS[hold].Component : null;
  const pose = MOTIONS[motion](30, 24, `pv/${id}`, {character: id, view: 'three_quarter'});
  return (
    <g transform={`translate(${x} ${y}) scale(${k * worldScale})`}>
      <Component view="three_quarter" emotion="happy" pose={{...pose, handShapeR: hold && slot === 'handR' ? 'fist' : pose.handShapeR}} {...props}
        attachments={P ? [{slot, upright: true, node: <g transform={`rotate(${slot === 'horn' ? -16 : tilt}) scale(${1 / worldScale})`}><P frame={0} /></g>}] : undefined} />
    </g>
  );
};
/** نافذة على خلفية كاملة. */
const Scene: FC<{at: [number, number, number, number]; bg: string; cam: [number, number, number]; time?: 'day' | 'evening'; values?: V; flags?: Record<string, boolean>; children?: ReactNode}> = ({at: [x, y, w, h], bg, cam: [cx, cy, ch], time = 'day', values, flags, children}) => {
  const frame = useCurrentFrame();
  const L = (p: string) => BACKGROUNDS[bg].layers.filter((l) => l.plane === p).map((l) => <l.Component key={l.id} frame={frame} time={time} flags={flags} values={values} />);
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${cx - (ch * w) / h / 2} ${cy - ch / 2} ${(ch * w) / h} ${ch}`}>
      {L('behind')}<Wash time={time} />{L('mid')}{children}{L('front')}
    </svg>
  );
};
const Page: FC<{children: ReactNode}> = ({children}) => <FontGate><AbsoluteFill style={{background: '#DCD3C0'}}><svg width={1920} height={1080}>{children}</svg></AbsoluteFill></FontGate>;

const Science: FC = () => (
  <Page>
    {[0, 1, 2].map((board, i) => <Scene key={board} at={[i * 422, 0, 416, 390]} bg="workshop" cam={[2215, 555, 520]} values={{board}} />)}
    <Scene at={[1266, 0, 654, 390]} bg="workshop" cam={[2215, 600, 720]} values={{board: 1}}><Who id="nuwayr" x={2600} y={1480} motion="point" props={{flip: true}} /></Scene>
    {[undefined, 0, 1, 2.45, 3, 5].map((coins, i) => <Item key={i} id="water_bowl" x={165 + i * 318} y={720} k={1.3} values={{content: 3, ...(coins === undefined ? {} : {coins})}} />)}
    <Item id="water_bowl" x={150} y={1060} k={1.25} values={{content: 3}} /><Item id="arrow_up" x={150} y={904} k={0.56} />
    <Scene at={[330, 770, 1000, 305]} bg="lake_dock" time="evening" cam={[1850, 830, 640]} values={{ferry_load: 0.96}}><Item id="arrow_up" x={2010} y={1040} k={0.6} /></Scene>
    {[1, 0.4].map((show, i) => <Item key={show} id="arrow_up" x={1430 + i * 150} y={800} k={1} values={{show}} />)}
    <Item id="pebble_boat" x={1760} y={1030} k={2.6} />
  </Page>
);
const Things: FC = () => (
  <Page>
    {[1, 0.7, 0.35, 0].map((cover, i) => <Item key={cover} id="onion_blanket" x={180 + i * 330} y={300} k={1.35} values={{cover}} />)}
    <Scene at={[1330, 0, 590, 390]} bg="radio_studio" time="evening" cam={[2440, 600, 568]}><Item id="pebble_boat" x={2494} y={738} /></Scene>
    <Who id="nuwayr" x={190} y={1060} k={0.68} hold="pebble_boat_held" motion="explain" />
    <Who id="nuwayr" x={520} y={1060} k={0.68} hold="tape_out" motion="point" />
    <Who id="tala" x={920} y={1060} k={0.72} hold="mic_portable" motion="explain" />
    <Who id="futat" x={1200} y={1040} k={2.2} hold="paper_hat" slot="horn" />
    <Scene at={[1380, 400, 540, 325]} bg="lake_dock" time="evening" cam={[1850, 640, 860]} values={{ferry_load: 0.35, cargo: 0, horn_aboard: 1, ferry_x: 0.25}} flags={{haddar_aboard: true}} />
    <Item id="paper_hat" x={1480} y={960} k={3} /><Item id="mic_portable" x={1640} y={960} k={1.6} /><Item id="tape_out" x={1740} y={1020} k={0.5} />
  </Page>
);
export const Ep01Previews: FC = () => (
  <>
    <Composition id="ep01-science" component={Science} width={1920} height={1080} fps={24} durationInFrames={240} />
    <Composition id="ep01-things" component={Things} width={1920} height={1080} fps={24} durationInFrames={240} />
  </>
);
