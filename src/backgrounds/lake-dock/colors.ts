/** ألوان المرسى والعبّارة. الخامات المشتركة من ألوان الاستوديو، فتبقى البلدة واحدة في كل المواقع. */
import {rich, soft} from '../../characters/colors/tone';
import {deep, dusk, studioColors} from '../colors';
import type {LayerProps} from '../types';

const day = {
  // العبّارة
  hull: soft('#C2D0D0', '#93A6A9', '#48565B', '#F2F4EE'),
  hullLow: soft('#93A3A6', '#71858B', '#3C4B52', '#AFBDBD'),
  rail: soft('#8FA0A4', '#6C7F86', '#3C4B52', '#C4CFCE'),
  deck: soft('#A9B1AB', '#8A9590', '#4B5654', '#C3C9C1'),
  cabin: soft('#F1DFB6', '#D9BE88', '#75593A', '#FBF1D8'),
  cabinIn: soft('#B49A74', '#93795A', '#5C4630', '#C9B28C'),
  roof: soft('#4F8C86', '#38706C', '#1F4543', '#7DB3AB'),
  sash: soft('#C9516A', '#A33A54', '#5E1D30', '#E58A9C'),
  under: '#3D7F95',
  // المرسى
  pave: ['#E2D1B1', '#DCCAA8', '#E6D7BA', '#D8C5A2'],
  joint: '#C6B28E',
  gateRail: soft('#5F7C7A', '#47625F', '#24383A', '#86A19C'),
  lamp: '#F6E6B4',
};
const evening: typeof day = {...deep(day, dusk), under: '#4A527F', lamp: '#FFE3A0'};

export type DockColors = typeof day & {S: ReturnType<typeof studioColors>};
export const dockColors = (time: LayerProps['time']): DockColors => ({...(time === 'day' ? day : evening), S: studioColors(time)});

/** خط حد الحمولة: علامة سلامة، فلا يخفت مساءً. */
export const LOAD_LINE = {red: '#D92E26', edge: '#FFF3DF'} as const;

export const dockProps = {
  sack: rich('#EFE2C4', '#CBB68C', '#33252B', '#FFF8E6'),
  tie: '#B5653C',
  wheat: '#D79B3A',
  crate: rich('#C48F55', '#94673A', '#33252B', '#E0B47C'),
  crateIn: rich('#A87643', '#7C5330', '#33252B', '#C0915E'),
  brass: rich('#E5A83B', '#B4741C', '#33252B', '#FFDD85'),
  copper: rich('#C9713F', '#96492A', '#33252B', '#EBA173'),
  bellIn: rich('#8A5320', '#5E3612', '#33252B', '#A86C30'),
  tag: rich('#FBF3DE', '#DCCBA2', '#33252B', '#FFFFFF'),
  tagRed: '#D9352E',
  onion: rich('#D98A4E', '#A95A35', '#33252B', '#F4BC84'),
  sprout: rich('#8DB65A', '#5F8A3A', '#33252B', '#B7D886'),
  root: '#F1E3C2',
  book: rich('#2F5D74', '#1D4055', '#33252B', '#4F869E'),
  page: rich('#FAF1DB', '#DDCBA3', '#33252B', '#FFFBF0'),
  ink: '#8C7C74',
  ribbon: '#D9352E',
  table: rich('#D7B27C', '#A97F4C', '#33252B', '#EDD0A0'),
  cart: rich('#B98350', '#875A33', '#33252B', '#D6A673'),
  cartFar: rich('#8A6040', '#67452C', '#33252B', '#A3774F'),
  tin: rich('#C3D0D2', '#93A6AB', '#33252B', '#EEF4F2'),
  tinIn: rich('#DCE5E4', '#B4C3C5', '#33252B', '#F6FAF8'),
  cake: rich('#D8924A', '#A9652B', '#33252B', '#F0BD78'),
  glaze: rich('#F3A7B4', '#D27C90', '#33252B', '#FFD3D9'),
  leg: rich('#7E98A0', '#5A737C', '#33252B', '#A5BAC0'),
} as const;
