/**
 * العبّارة. الأصل منتصفها على الخط الأحمر، فكل ما يتغير مع الحمولة هو بُعد الأصل عن سطح الماء.
 * فيزياء لا تُكسر: أكثر حمولة = أخفض، والسطح ثابت، والعبّارة مستوية، والخط فوق الماء دائماً.
 */
import type {FC, ReactNode} from 'react';
import {CHARACTERS} from '../../characters';
import {Part} from '../../characters/_rig/paint';
import {mix} from '../../characters/colors/tone';
import {el, rr, wave} from '../radio-studio/kit';
import {Crate} from '../props/crate';
import {FlourSack} from '../props/flour_sack';
import {HornNew} from '../props/horn_new';
import {OnionVest} from '../props/onion_vest';
import type {LayerProps} from '../types';
import {dockColors, LOAD_LINE} from './colors';
import type {DockColors} from './colors';
import {ABOARD, cargoOf, ferryAt, lineAbove, WATER} from './geom';

/** بوحدات رسم العبّارة. */
export const DECK = {y: -130, back: -168, x0: -700, x1: 350, mid: -250} as const;
export const CABIN = {x0: 360, x1: 776, top: -590, cx: 566, sill: -192, head: -548, feet: 146} as const;

const HULL = 'M -866 -196 C -720 -178 -640 -130 -500 -130 H 806 C 836 -130 842 -112 836 -84 C 822 30 800 132 742 196 L -580 196 C -700 190 -812 30 -866 -196 Z';

export type FerryProps = {
  frame: number;
  time: LayerProps['time'];
  /** 0 فارغة، 1 أقصى حمولة مسموحة. */
  load?: number;
  /** عدد الأحمال المرسومة 0..8. الافتراضي يتبع load. */
  cargo?: number;
  /** 0 راسية، 1 عند الضفة الأخرى. */
  crossing?: number;
  captain?: boolean;
  futat?: boolean;
  onion?: boolean;
  sash?: boolean;
  /** البوق الجديد على السطح. */
  horn?: boolean;
  /** البوق ضمن الحمولة: موضع ثابت بين الأحمال والمقصورة مهما كان عددها، ويهبط مع العبّارة. */
  hornCargo?: boolean;
  /** أي نصف يُرسم: الخلفي (السطح والمقصورة من الداخل والحمولة) أو الأمامي (البدن والسور والجدار). */
  part?: 'back' | 'front' | 'all';
};

/** ترتيب التحميل من الوسط إلى الطرفين، فيبقى الوزن موزعاً. */
const ORDER = [3, 4, 2, 5, 1, 6, 0, 7];
const Cargo: FC<{n: number; frame: number}> = ({n, frame}) => {
  const on = ORDER.slice(0, n);
  return (
    <g>
      {[1, 0].flatMap((row) => on.filter((i) => i % 2 === row).sort((a, b) => a - b).map((i) => {
        const Item = i === 0 || i === 3 || i === 4 || i === 7 ? FlourSack : Crate;
        return <g key={i} transform={`translate(${DECK.mid + (i - 3.5) * 112} ${row ? -154 : -138}) scale(0.64)`}><Item frame={frame} /></g>;
      }))}
    </g>
  );
};

const Rail: FC<{C: DockColors; y: number; h: number; x0: number; x1: number; step: number; /** ارتفاع القضيب الأوسط نسبةً إلى السور */ low?: number}> = ({C, y, h, x0, x1, step, low = 0.52}) => {
  const n = Math.round((x1 - x0) / step);
  const posts = Array.from({length: n + 1}, (_, i) => x0 + ((x1 - x0) * i) / n);
  const d = `${posts.map((x) => `M ${x} ${y} V ${y - h}`).join(' ')} M ${x0} ${y - h * low} H ${x1}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={C.rail.line} strokeWidth={9} /><path d={d} stroke={C.rail.base} strokeWidth={5} />
      <path d={`M ${x0} ${y - h} H ${x1}`} stroke={C.rail.line} strokeWidth={15} /><path d={`M ${x0} ${y - h} H ${x1}`} stroke={C.rail.light} strokeWidth={10} />
    </g>
  );
};

const Back: FC<FerryProps & {C: DockColors; n: number}> = ({C, n, frame, time, captain, futat, onion, horn, hornCargo}) => {
  const Haddar = CHARACTERS.haddar;
  const Futat = CHARACTERS.futat;
  const blink = (frame + 40) % 86 < 4 ? 1 : 0;
  return (
    <g>
      <Rail C={C} y={DECK.back} h={94} x0={-680} x1={360} step={208} />
      <Part d="M -600 -168 H 790 L 812 -122 H -560 C -620 -124 -660 -138 -716 -150 Z" c={C.deck} w={3.2} />
      {/* المقصورة من الداخل */}
      <Part d={rr(CABIN.x0 + 10, CABIN.top + 10, CABIN.x1 - CABIN.x0 - 20, 450, 16)} c={C.cabinIn} w={3.2}>
        <path d={rr(CABIN.x0 + 96, -500, 224, 210, 14)} fill={time === 'day' ? C.S.skyMid : C.S.skyLow} opacity={0.75} />
      </Part>
      {captain ? (
        <g transform={`translate(${CABIN.cx} ${CABIN.feet}) scale(${Haddar.worldScale * ABOARD})`}>
          <Haddar.Component view="three_quarter" flip emotion="happy" vest blink={blink} prop={false} pose={{head: wave(frame, 5) * 2}} />
        </g>
      ) : null}
      <Cargo n={n} frame={frame} />
      {horn ? <g transform={`translate(${n === 0 ? -30 : 236} -150) scale(${n === 0 ? 0.46 : 0.4})`}><HornNew frame={frame} /></g> : null}
      {hornCargo ? <g transform="translate(236 -140) scale(0.54)"><HornNew frame={frame} /></g> : null}
      {onion ? <g transform={`translate(${n === 0 ? DECK.mid : 324} -142) scale(${n === 0 ? 0.9 : 0.8})`}><OnionVest frame={frame} /></g> : null}
      {futat ? (
        <g transform={`translate(${n === 0 ? 120 : 250} -140) scale(${Futat.worldScale * 0.85})`}>
          <Futat.Component view="three_quarter" flip emotion="happy" vest blink={blink} />
        </g>
      ) : null}
    </g>
  );
};

const CABIN_WALL =
  `${rr(CABIN.x0, CABIN.top, CABIN.x1 - CABIN.x0, -CABIN.top - 128, 26)} ` +
  // فتحة النافذة بعكس اتجاه الجدار
  `M ${CABIN.x0 + 50} ${CABIN.head + 24} V ${CABIN.sill - 24} Q ${CABIN.x0 + 50} ${CABIN.sill} ${CABIN.x0 + 74} ${CABIN.sill} H ${CABIN.x1 - 74} Q ${CABIN.x1 - 50} ${CABIN.sill} ${CABIN.x1 - 50} ${CABIN.sill - 24} V ${CABIN.head + 24} Q ${CABIN.x1 - 50} ${CABIN.head} ${CABIN.x1 - 74} ${CABIN.head} H ${CABIN.x0 + 74} Q ${CABIN.x0 + 50} ${CABIN.head} ${CABIN.x0 + 50} ${CABIN.head + 24} Z`;
const WINDOW = rr(CABIN.x0 + 50, CABIN.head, CABIN.x1 - CABIN.x0 - 100, CABIN.sill - CABIN.head, 24);

const Front: FC<FerryProps & {C: DockColors; gap: number; water: number}> = ({C, gap, water, frame, time, sash}) => {
  const seams = [-560, -290, -20, 250, 520];
  const lit = time === 'evening';
  return (
    <g>
      {/* المقصورة */}
      <Part d={CABIN_WALL} c={C.cabin} w={4} shade={`M ${CABIN.x1 - 34} -600 H 800 V -120 H ${CABIN.x1 - 34} Z`} />
      <path d={WINDOW} fill="none" stroke={C.cabin.line} strokeWidth={13} /><path d={WINDOW} fill="none" stroke={C.S.brass.base} strokeWidth={8} />
      <path d={`M ${CABIN.x0 + 72} ${CABIN.head + 90} L ${CABIN.x0 + 128} ${CABIN.head + 14} M ${CABIN.x0 + 72} ${CABIN.head + 124} L ${CABIN.x0 + 152} ${CABIN.head + 14}`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.35} />
      <Part d={`M ${CABIN.x0 - 40} ${CABIN.top + 16} C ${CABIN.x0 - 20} ${CABIN.top - 30} ${CABIN.x0 + 60} ${CABIN.top - 52} ${CABIN.cx} ${CABIN.top - 54} C ${CABIN.x1 - 60} ${CABIN.top - 52} ${CABIN.x1 + 20} ${CABIN.top - 30} ${CABIN.x1 + 40} ${CABIN.top + 16} Z`} c={C.roof} w={4} />
      {/* المدخنة والجرس */}
      <g transform={`translate(${CABIN.x1 - 74} ${CABIN.top - 40})`}>
        <Part d="M -30 6 L -25 -92 H 25 L 30 6 Z" c={C.hull} w={3.8} g="right"><rect x={-40} y={-76} width={80} height={24} fill={C.roof.base} /></Part>
        <Part d={rr(-33, -106, 66, 18, 7)} c={C.hullLow} w={3.6} />
      </g>
      <g transform={`translate(${CABIN.x0 - 14} ${CABIN.top + 20})`}>
        <path d="M 0 0 V 16" stroke={C.S.brass.line} strokeWidth={5} />
        <g transform={`rotate(${wave(frame, 4) * 3} 0 14)`}><Part d="M -7 16 C -20 24 -16 46 -26 58 H 26 C 16 46 20 24 7 16 Z" c={C.S.brass} w={3.4} /><circle cx={0} cy={63} r={6} fill={C.S.brass.line} /></g>
      </g>
      {lit ? <circle cx={CABIN.x0 + 24} cy={-560} r={9} fill={C.lamp} /> : null}
      {/* الجزء المغمور باهت بلون الماء ومعتم، فلا تظهر خلفه ساقا من في المقصورة. والظاهر مقصوص عند سطح الماء */}
      <clipPath id={`ferry-under-${Math.round(gap * 100)}`}><rect x={-1000} y={gap} width={2000} height={400} /></clipPath>
      <path d={HULL} fill={mix(mix(C.S.lakeTop, C.S.lakeLow, Math.min(1, (water + 60 - WATER.shore) / 525)), C.under, 0.36)} clipPath={`url(#ferry-under-${Math.round(gap * 100)})`} />
      {(() => {
        const id = `ferry-dry-${Math.round(gap * 100)}`;
        return (
          <g>
            <clipPath id={id}><rect x={-1000} y={-900} width={2000} height={900 + gap} /></clipPath>
            <g clipPath={`url(#${id})`}>
              <Part d={HULL} c={C.hull} w={4.6} gloss="M -790 -160 C -660 -136 -600 -104 -480 -104 H 800 V -92 H -490 C -620 -92 -700 -120 -790 -150 Z">
                <rect x={-900} y={0} width={1800} height={240} fill={C.hullLow.base} />
                <g stroke={C.hull.line} strokeWidth={2.6} opacity={0.32} fill="none">
                  {seams.map((x) => <path key={x} d={`M ${x} -92 V -14 M ${x} 14 V 200`} />)}
                </g>
                <g fill={C.hull.line} opacity={0.4}>
                  {seams.flatMap((x) => [-76, -52, -28].flatMap((y) => [<circle key={`${x}${y}a`} cx={x - 11} cy={y} r={3} />, <circle key={`${x}${y}b`} cx={x + 11} cy={y} r={3} />]))}
                </g>
                {/* رقعة معدنية بمسامير: أثر عناية لا عيب */}
                <g transform="rotate(-4 118 -54)">
                  <path d={rr(78, -84, 84, 56, 8)} fill={C.hull.light} stroke={C.hull.line} strokeWidth={2.6} />
                  {[90, 150].flatMap((x) => [-74, -38].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.2} fill={C.hull.line} />))}
                </g>
                {/* خط حد الحمولة */}
                <rect x={-900} y={-15} width={1800} height={30} fill={LOAD_LINE.edge} />
                <rect x={-900} y={-9.5} width={1800} height={19} fill={LOAD_LINE.red} />
              </Part>
              <path d="M -866 -196 C -720 -178 -640 -130 -500 -130 H 806" fill="none" stroke={C.rail.line} strokeWidth={17} strokeLinecap="round" />
              <path d="M -866 -196 C -720 -178 -640 -130 -500 -130 H 806" fill="none" stroke={C.rail.light} strokeWidth={11} strokeLinecap="round" />
            </g>
          </g>
        );
      })()}
      {sash ? (
        <g>
          <Part d="M -470 -124 C -300 -50 -150 -50 20 -124 L 20 -92 C -150 -12 -300 -12 -470 -92 Z" c={C.sash} w={3.6} />
          {[-470, 20].map((x) => (
            <g key={x} transform={`translate(${x} -112)`}>
              <Part d="M -4 0 L -30 64 L -12 56 L -2 72 L 4 6 L 16 70 L 26 54 L 40 60 L 8 -4 Z" c={C.sash} w={3.2} />
              <Part d="M 0 0 C -20 -34 -50 -26 -46 0 C -50 26 -20 30 0 0 C 20 30 50 26 46 0 C 50 -26 20 -34 0 0 Z" c={C.sash} w={3.4} /><Part d={el(0, 0, 12)} c={C.sash} w={3.2} />
            </g>
          ))}
        </g>
      ) : null}
      <Rail C={C} y={DECK.y - 2} h={100} low={0.2} x0={-560} x1={350} step={182} />
    </g>
  );
};

/** خط الماء حول البدن: ثابت في مكانه، ولا يتبع حركة العبّارة الرأسية. */
const Waterline: FC<{C: DockColors; frame: number; moving: boolean}> = ({C, frame, moving}) => {
  const g = wave(frame, 3.4);
  const line = (y: number, x0: number, x1: number, w: number, o: number): ReactNode => {
    const n = Math.round((x1 - x0) / 80);
    const step = (x1 - x0) / n / 2;
    return <path d={`M ${x0} ${y} q ${step} ${-7 - g * 2} ${step * 2} 0 ${Array.from({length: n - 1}, () => `t ${step * 2} 0`).join(' ')}`} fill="none" stroke={C.S.lakeLine} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  };
  return (
    <g>
      {line(3, -816, 832, 9, 0.95)}
      <g transform={`translate(${g * 8} 0)`}>{line(28, -740, -260, 5, 0.6)}{line(32, 130, 700, 5, 0.6)}</g>
      {moving ? [0, 1, 2].map((i) => <path key={i} d={`M ${850 + i * 90 + g * 10} ${4 + i * 9} q 50 -10 ${120 + i * 20} 0`} fill="none" stroke={C.S.lakeLine} strokeWidth={8} strokeLinecap="round" opacity={0.8 - i * 0.2} />) : null}
    </g>
  );
};

export const Ferry: FC<FerryProps> = (p) => {
  const {frame, time, load = 0, cargo, crossing = 0, part = 'all'} = p;
  const C = dockColors(time);
  const at = ferryAt(crossing);
  // تموّج رأسي ضئيل بلا ميلان، أصغر من نزول حمل واحد بكثير.
  const gap = lineAbove(load) + wave(frame, 5) * 1.2;
  return (
    <g transform={`translate(${at.x.toFixed(2)} ${at.water.toFixed(2)}) scale(${at.s.toFixed(5)})`}>
      <g transform={`translate(0 ${(-gap).toFixed(2)})`}>
        {part !== 'front' ? <Back {...p} C={C} n={cargoOf(load, cargo)} /> : null}
        {part !== 'back' ? <Front {...p} C={C} gap={gap} water={at.water} /> : null}
      </g>
      {part !== 'back' ? <Waterline C={C} frame={frame} moving={crossing > 0.01 && crossing < 0.99} /> : null}
    </g>
  );
};

const fromLayer = ({frame, time, flags = {}, values = {}}: LayerProps): FerryProps => ({
  frame, time, load: values.ferry_load ?? 0, cargo: values.cargo, crossing: values.ferry_x ?? 0,
  captain: flags.haddar_aboard, futat: flags.futat_aboard, onion: flags.onion_aboard, sash: flags.ferry_sash, horn: (values.horn_aboard ?? 0) > 0.5,
  hornCargo: flags.horn_cargo || (values.horn_cargo ?? 0) > 0.5,
});
export const FerryBackLayer: FC<LayerProps> = (p) => <Ferry {...fromLayer(p)} part="back" />;
export const FerryFrontLayer: FC<LayerProps> = (p) => <Ferry {...fromLayer(p)} part="front" />;
