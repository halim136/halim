/** ألوان الخلفيات. أقل تشبعاً من ألوان الشخصيات، ونسخة المساء مشتقة من النهار. */
import {rich, soft} from '../characters/colors/tone';
import type {RichTone} from '../characters/palette';
import type {LayerProps} from './types';

const day = {
  // داخل الاستوديو
  mortar: '#CDB794',
  blocks: ['#DFCBA8', '#DAC5A1', '#E4D1B0', '#D6C09D', '#E0C8A6'],
  blockLight: '#EFE0C4',
  blockShade: '#C2AA86',
  stone: soft('#E3CDA6', '#C8AD85', '#8A6E4E', '#F1E1C2'),
  stoneRose: soft('#D6B397', '#B99278', '#7F5B48', '#E6CBB3'),
  felt: soft('#A9BBAE', '#94A89C', '#64786F', '#B9C9BD'),
  feltDeep: soft('#7F9A92', '#67827B', '#3F5853', '#9AB1A9'),
  wood: soft('#A87B54', '#86603F', '#51361F', '#C39A70'),
  woodDark: soft('#7D573B', '#61412B', '#3A2416', '#9A7150'),
  woodTop: soft('#C09467', '#A2774E', '#5A3B22', '#D8B287'),
  brass: soft('#C99A4B', '#9F7230', '#5F411A', '#EBCB85'),
  copper: soft('#B9714A', '#8F5032', '#552C1A', '#DFA27A'),
  cream: soft('#EFE2C6', '#D8C6A2', '#7D6646', '#FBF3E0'),
  dark: soft('#4B4540', '#35302D', '#221D1B', '#6A625B'),
  metal: soft('#A9AFAE', '#7E8685', '#454B4C', '#D9DEDC'),
  sign: soft('#B8493C', '#93352C', '#571E19', '#D06A5A'),
  floor: soft('#C7A683', '#AE8C69', '#7E6045', '#D6B997'),
  rug: soft('#A9645A', '#8F5049', '#64352F', '#BB7A6F'),
  rugAlt: '#C9A277',
  rugBlue: '#6D8B92',
  clay: soft('#BD7F5C', '#9A6143', '#623A26', '#D69E7C'),
  leaf: soft('#7E9A5E', '#637E49', '#3D5230', '#9DB67B'),
  leafGlass: soft('#6F9384', '#567869', '#2E463C', '#A3C2B3'),
  cloth: soft('#C08F6B', '#A17352', '#694530', '#D5AA88'),
  sleevesTone: soft('#6D8B92', '#556F76', '#2F4348', '#8FA9AF'),
  sleeves: ['#A9645A', '#6D8B92', '#C9A35F', '#7F9A74', '#8D7391', '#CBB48E', '#5F7F86', '#B07A55'],
  // خارج النافذة
  skyTop: '#9CCEDD', skyMid: '#BFE3EA', skyLow: '#F3EBD6',
  disc: '#FFF6DC',
  cloud: '#F8FAF4',
  range: '#B5CBD0', rangeNear: '#A3BABA',
  mount: soft('#A99A92', '#857A7C', '#5B5058', '#C7B7A6'),
  hill: soft('#9FB574', '#84995F', '#566640', '#B9CB90'),
  hillFar: soft('#AEBC8B', '#94A376', '#66734F', '#C5D0A5'),
  tree: soft('#6F8C5A', '#577147', '#384A30', '#8CA673'),
  houses: ['#F0DFC0', '#E8CBAA', '#E6D6BE', '#DDB99C', '#F3E6CD'],
  houseShade: '#CBB08C', houseLine: '#87694E', roof: '#C58062', pane: '#7C8F93',
  lakeTone: soft('#A9CBD0', '#7FA9B2', '#3E5F68', '#D5E9EA'),
  lakeTop: '#8FC4CF', lakeLow: '#4E9DB5', lakeLine: '#D8EFEF', lakeDark: '#6FAABA',
  boat: '#A9645A', sail: '#F6EBD6',
  shadowFigure: '#3D3350',
};

export type StudioColors = typeof day;

const mapHex = (hex: string, f: (r: number, g: number, b: number) => [number, number, number]): string => {
  const n = parseInt(hex.slice(1), 16);
  return `#${f(n >> 16, (n >> 8) & 255, n & 255)
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')}`;
};
/** يطبّق دالة على كل لون في بنية متداخلة. */
export const deep = <T,>(v: T, f: (h: string) => string): T => {
  if (typeof v === 'string') return f(v) as T;
  if (Array.isArray(v)) return v.map((x) => deep(x, f)) as T;
  return Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, deep(x, f)])) as T;
};
export const dusk = (h: string): string => mapHex(h, (r, g, b) => [r * 0.75 + 2, g * 0.675 + 4, b * 0.68 + 10]);

const evening: StudioColors = {
  ...deep(day, dusk),
  skyTop: '#5B5F92', skyMid: '#B58AA4', skyLow: '#F3BE90',
  disc: '#FFE9BE', cloud: '#D9A5A8', range: '#9A83A4', rangeNear: '#83719A',
  lakeTop: '#D29C95', lakeLow: '#566A98', lakeLine: '#FFDDB5', lakeDark: '#7E6A93',
  pane: '#FFD27A',
  shadowFigure: '#2C2340',
};

const SETS: Record<LayerProps['time'], StudioColors> = {day, evening};
export const studioColors = (time: LayerProps['time']): StudioColors => SETS[time];

/** ضوء المصابيح واللافتة: لا يخفت مساءً. */
export const LIGHT = {warm: '#FFD98A', core: '#FFF6D8', signText: '#FFF3D6', sun: '#FFF1C4', red: '#E2574A'} as const;

/** ألوان الأدوات. */
export const propColors = {
  sock: rich('#DE3B30', '#AE2526', '#651316', '#F56A56'),
  dot: '#FFCB3E',
  heel: rich('#F0A92E', '#CB7F1A', '#6E3F0B', '#FFCB62'),
  patch: rich('#4FA39B', '#37807A', '#1D4643', '#7CC4BB'),
  stitch: '#FFF1CF',
  inside: '#8E1D20',
  pole: rich('#8D6A4C', '#6C4D34', '#3E2A1B', '#AF8B69'),
  paper: rich('#FAF1DB', '#E1D0AC', '#8A7048', '#FFFBF0'),
  paperBlue: rich('#DCE8E4', '#BCCEC9', '#64807C', '#F0F7F3'),
  ink: '#8C7C74',
  inkRed: '#C8553F',
  clip: rich('#C99A4B', '#9F7230', '#5F411A', '#EBCB85'),
  glass: rich('#E3F0EE', '#B9D2D1', '#5F8386', '#FFFFFF'),
  tea: rich('#C4652A', '#97431A', '#5E260E', '#E8954C'),
  saucer: rich('#F6EFDF', '#D9CBB0', '#7F6A4E', '#FFFFFF'),
  saucerRim: '#4F86A0',
  steam: '#FFFFFF',
} satisfies Record<string, string | RichTone>;
