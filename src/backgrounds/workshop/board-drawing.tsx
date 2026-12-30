/**
 * رسم الطباشير على اللوح: ميزان، كفة للجسم وكفة للماء الذي أزاحه.
 * values.board: 0 فارغ، 1 الكرة أثقل من مائها فتنزل كفتها، 2 القارب وماؤه متساويان «50 غ» و«50 غ».
 * ما بين 0 و1 يظهر الرسم، وما بين 1 و2 تستوي الذراع ويتبدل الجسم.
 * نسبة الماء في الحالتين نحو 31 إلى 50: الكرة تزيح حجمها فقط، وكثافة الصلصال نحو 1.6.
 */
import type {FC, ReactNode} from 'react';
import {clamp01, mixN} from '../lake-dock/math';
import {el, FONT} from '../radio-studio/kit';
import {BOARD} from './geom';

const CLAY = '#F0A3B6';
const WATER = '#93D0E4';
const ARM = 168;
const DROP = 128;
const Label: FC<{chalk: string}> = ({chalk}) => (
  <text x={0} y={66} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={800} fontSize={54} fill={chalk}>50 غ</text>
);

export const BoardDrawing: FC<{state: number; chalk: string}> = ({state, chalk}) => {
  if (state <= 0) return null;
  const k = clamp01(state - 1);
  const tilt = mixN(-11, 0, k);
  const rad = (tilt * Math.PI) / 180;
  const line = {fill: 'none', stroke: chalk, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  const level = mixN(39, 63, k);
  /** كفة معلقة رأسياً بطرف الذراع. */
  const pan = (side: -1 | 1, load: ReactNode) => (
    <g transform={`translate(${side * ARM * Math.cos(rad)} ${side * ARM * Math.sin(rad)})`}>
      <path d={`M 0 0 L -72 ${DROP} M 0 0 L 72 ${DROP}`} strokeWidth={4.5} {...line} opacity={0.8} />
      <g transform={`translate(0 ${DROP})`}>
        {load}
        <path d="M -80 0 H 80 C 62 22 -62 22 -80 0 Z" strokeWidth={7} {...line} fill={chalk} fillOpacity={0.16} />
        {k > 0 ? <g opacity={k}><Label chalk={chalk} /></g> : null}
      </g>
    </g>
  );
  return (
    <g opacity={clamp01(state)} transform={`translate(${BOARD.x + BOARD.w / 2} ${BOARD.y + 92})`}>
      <path d="M 0 -6 V 296 M -78 306 C -40 292 40 292 78 306" strokeWidth={9} {...line} />
      <path d={`M ${-ARM * Math.cos(rad)} ${-ARM * Math.sin(rad)} L ${ARM * Math.cos(rad)} ${ARM * Math.sin(rad)}`} strokeWidth={9} {...line} />
      <circle r={11} fill={chalk} />
      {pan(-1, (
        <>
          {k < 1 ? <path d={el(0, -34, 31)} strokeWidth={6} {...line} fill={CLAY} fillOpacity={0.75} opacity={1 - k} /> : null}
          {k > 0 ? <path d="M -62 -50 C -54 -18 -42 -4 -24 -4 H 24 C 42 -4 54 -18 62 -50 C 36 -38 -36 -38 -62 -50 Z" strokeWidth={6} {...line} fill={CLAY} fillOpacity={0.75} opacity={k} /> : null}
        </>
      ))}
      {pan(1, (
        <>
          <path d={`M -42 ${-5 - level} q 10.5 -7 21 0 t 21 0 t 21 0 t 21 0 V -5 H -42 Z`} fill={WATER} opacity={0.8} />
          <path d={`M -42 ${-5 - level} q 10.5 -7 21 0 t 21 0 t 21 0 t 21 0`} strokeWidth={4.5} {...line} />
          <path d="M -46 -82 V -5 H 46 V -82" strokeWidth={6} {...line} />
        </>
      ))}
    </g>
  );
};
