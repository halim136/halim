/** ألوان الورشة. الخامات المشتركة من ألوان الاستوديو، والمساء مشتق من النهار. */
import {rich, soft} from '../../characters/colors/tone';
import {deep, dusk, studioColors} from '../colors';
import type {LayerProps} from '../types';

const day = {
  plaster: soft('#E8D3AC', '#D3B98E', '#8A6E4E', '#F3E5C8'),
  plasterMark: '#D9C39C',
  panel: soft('#A9B79C', '#8C9C83', '#5C6D58', '#BECAB1'),
  stair: soft('#B08560', '#8E6748', '#5A3E28', '#CBA27A'),
  stairDark: soft('#8A6447', '#6B4B34', '#422C1C', '#A67E5D'),
  frame: soft('#C0976B', '#9D7650', '#5E4128', '#D8B48A'),
  board: soft('#4F6F64', '#3C574E', '#2A3F38', '#64867A'),
  boardFrame: soft('#B68A5E', '#946C46', '#573A22', '#D0A87C'),
  chalk: '#F4F0E2',
  tableTop: soft('#CFA678', '#AF865A', '#64452A', '#E4C49B'),
  table: soft('#AE8159', '#8B633F', '#553822', '#C89D74'),
  bench: soft('#B98A62', '#966A46', '#5A3D26', '#D2A67E'),
  floor: soft('#C4A07C', '#A98461', '#7B5B40', '#D4B593'),
  mesh: soft('#8D9696', '#6C7678', '#454F52', '#B4BCBA'),
  inside: soft('#8B7462', '#6D5949', '#48382D', '#A48C78'),
  blade: soft('#B9C0BF', '#939C9C', '#596264', '#DADFDC'),
  jars: ['#B9A27F', '#A88F76', '#93A596', '#B98F74', '#8FA0A4', '#C2AA78'],
  jarGlass: soft('#CFDAD2', '#AFC0B8', '#6F857F', '#E8EFE8'),
};
const evening: typeof day = deep(day, dusk);

export type WorkshopColors = typeof day & {S: ReturnType<typeof studioColors>};
export const workshopColors = (time: LayerProps['time']): WorkshopColors => ({...(time === 'day' ? day : evening), S: studioColors(time)});

/** ألوان أدوات التجربة. */
export const labColors = {
  clay: rich('#E45C7E', '#B53C60', '#33252B', '#F693A9'),
  clayIn: rich('#B9446A', '#8E2E51', '#33252B', '#CC5C80'),
  water: '#5FB4D3',
  waterTop: '#A9DCEA',
  waterLine: '#F2FCFF',
  rim: '#5E8A9B',
  plastic: '#EAF6F8',
  tape: '#FFF6DF',
  tapeIcon: '#33252B',
  model: rich('#EDE5D2', '#CBBFA4', '#33252B', '#FBF7EC'),
  modelIn: rich('#A99C85', '#8B7E69', '#33252B', '#BBAE98'),
  boxA: rich('#C98A4B', '#9C6530', '#33252B', '#E3B17C'),
  boxB: rich('#A9683E', '#824A28', '#33252B', '#C68A60'),
  red: '#D92E26',
  brass: rich('#E5A83B', '#B4741C', '#33252B', '#FFDD85'),
  steel: rich('#C3CED0', '#93A2A6', '#33252B', '#EDF2F1'),
  scale: rich('#4F938C', '#33706A', '#33252B', '#86BDB5'),
  dial: rich('#FBF3DE', '#E2D3AE', '#33252B', '#FFFFFF'),
  pot: rich('#B9704A', '#8C4E31', '#33252B', '#D99A74'),
  soil: '#5B3F33',
  leaf: rich('#7FA85A', '#5C8240', '#33252B', '#A9CB82'),
  petals: ['#F2B33D', '#E8708E', '#F6EBD0', '#9A7BC0', '#EE8A4A'],
} as const;
