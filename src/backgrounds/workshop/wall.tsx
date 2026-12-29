/** جدار الورشة: جص دافئ وكسوة خشبية خضراء هادئة خلف الأجسام، وبطن الدرج يقطع السقف. */
import type {FC} from 'react';
import {Fold, Ink, Part} from '../../characters/_rig/paint';
import {archD, BOX, rr} from '../radio-studio/kit';
import type {LayerProps} from '../types';
import {workshopColors} from './colors';
import type {WorkshopColors} from './colors';
import {DOOR, PANEL_TOP, STEP, WALL_BASE, WINDOW} from './geom';

const DOOR_D = `M ${DOOR.x0} ${BOX.y + BOX.h} V ${DOOR.top + 60} Q ${DOOR.x0} ${DOOR.top} ${DOOR.x0 + 60} ${DOOR.top} H ${DOOR.x1 - 60} Q ${DOOR.x1} ${DOOR.top} ${DOOR.x1} ${DOOR.top + 60} V ${BOX.y + BOX.h} Z`;
const WIN_D = archD(WINDOW.x0, WINDOW.x1, WINDOW.spring, WINDOW.ry, WINDOW.bottom);
const SOLID = `M ${BOX.x} ${BOX.y} H ${BOX.x + BOX.w} V ${BOX.y + BOX.h} H ${BOX.x} Z`;

const Stairs: FC<{W: WorkshopColors}> = ({W}) => {
  const p = Array.from({length: STEP.n}, (_, i) => [STEP.x + i * STEP.run, STEP.y - i * STEP.rise] as const);
  const under = p.map(([x, y]) => `L ${x} ${y} L ${x + STEP.run} ${y}`).join(' ');
  return (
    <g>
      <path d={`M ${STEP.x} ${BOX.y} ${p.map(([x, y]) => `L ${x} ${y + 34} L ${x + STEP.run} ${y + 34}`).join(' ')} L ${STEP.x + STEP.n * STEP.run} ${BOX.y} Z`} fill={W.plaster.line} opacity={0.16} />
      <Part d={`M ${STEP.x} ${BOX.y} ${under} L ${STEP.x + STEP.n * STEP.run} ${BOX.y} Z`} c={W.stairDark} g={false} w={5} />
      {p.map(([x, y]) => (
        <g key={x}>
          <Part d={rr(x + 2, y - STEP.rise - 2, 18, STEP.rise + 2, 3)} c={W.stair} w={3.6} />
          <Part d={rr(x - 14, y - 20, STEP.run + 28, 22, 5)} c={W.stair} w={4.4} />
        </g>
      ))}
      {/* جسر الدرج المائل */}
      <Part d={`M ${STEP.x} ${STEP.y - 190} L ${STEP.x + 1500} ${STEP.y - 970} V ${STEP.y - 1040} L ${STEP.x} ${STEP.y - 260} Z`} c={W.stair} w={4.6} />
    </g>
  );
};

export const WallLayer: FC<LayerProps> = ({time}) => {
  const W = workshopColors(time);
  const {x0, x1, bottom} = WINDOW;
  const boards = Array.from({length: 24}, (_, i) => BOX.x + i * 145);
  return (
    <g>
      <path d={`${SOLID} ${WIN_D} ${DOOR_D}`} fillRule="evenodd" fill={W.plaster.base} />
      {[[1150, 560], [1120, 250], [2540, 230], [1890, 820], [700, 300], [620, 850]].map(([x, y], i) => (
        <path key={x} d={`M ${x} ${y} h ${58 + i * 6} M ${x + 22} ${y + 22} h ${36 + i * 5}`} stroke={W.plasterMark} strokeWidth={7} strokeLinecap="round" />
      ))}
      {/* الكسوة */}
      <Part d={`M ${BOX.x} ${PANEL_TOP} H ${DOOR.x0 - 34} V ${WALL_BASE + 40} H ${BOX.x} Z`} c={W.panel} g={false} w={4} />
      {boards.filter((x) => x < DOOR.x0 - 60).map((x) => <path key={x} d={`M ${x} ${PANEL_TOP + 12} V ${WALL_BASE}`} stroke={W.panel.shade} strokeWidth={4} />)}
      <Part d={rr(BOX.x, PANEL_TOP - 14, DOOR.x0 - 26 - BOX.x, 28, 6)} c={W.panel} w={4.2} />
      {/* النافذة */}
      <path d={`M ${(x0 + x1) / 2} ${WINDOW.spring - WINDOW.ry} V ${bottom} M ${x0} 545 H ${x1}`} stroke={W.frame.line} strokeWidth={19} />
      <path d={`M ${(x0 + x1) / 2} ${WINDOW.spring - WINDOW.ry} V ${bottom} M ${x0} 545 H ${x1}`} stroke={W.frame.base} strokeWidth={14} />
      <path d={`${archD(x0 - 30, x1 + 30, WINDOW.spring, WINDOW.ry + 30, bottom)} ${WIN_D}`} fillRule="evenodd" fill={W.frame.base} />
      <Ink d={archD(x0 - 30, x1 + 30, WINDOW.spring, WINDOW.ry + 30, bottom)} c={W.frame.line} /><Ink d={WIN_D} c={W.frame.line} />
      <Part d={rr(x0 - 48, bottom - 4, x1 - x0 + 96, 30, 7)} c={W.frame} w={4.6} />
      {/* الباب المفتوح */}
      <path d={`M ${DOOR.x0 - 38} ${WALL_BASE + 60} V ${DOOR.top + 40} Q ${DOOR.x0 - 38} ${DOOR.top - 38} ${DOOR.x0 + 40} ${DOOR.top - 38} H ${DOOR.x1 + 100} V ${BOX.y + BOX.h} H ${DOOR.x0 - 38} Z ${DOOR_D}`} fillRule="evenodd" fill={W.frame.base} />
      <Ink d={DOOR_D} c={W.frame.line} w={5} />
      <Ink d={`M ${DOOR.x0 - 38} ${WALL_BASE + 60} V ${DOOR.top + 40} Q ${DOOR.x0 - 38} ${DOOR.top - 38} ${DOOR.x0 + 40} ${DOOR.top - 38} H ${DOOR.x1 + 100}`} c={W.frame.line} w={5} />
      <Stairs W={W} />
      <Fold d={`M ${BOX.x} ${WALL_BASE - 2} H ${DOOR.x0 - 38}`} c={W.panel.line} w={3} />
    </g>
  );
};
