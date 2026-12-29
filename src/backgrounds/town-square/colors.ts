/** ألوان الساحة والطريق الجبلي. الخامات المشتركة من ألوان الاستوديو والمرسى. */
import {rich, soft} from '../../characters/colors/tone';
import {deep, dusk} from '../colors';
import {dockColors} from '../lake-dock/colors';
import type {DockColors} from '../lake-dock/colors';
import type {LayerProps} from '../types';

const day = {
  wall: soft('#DCC7A0', '#C5AD84', '#8A6E4E', '#EAD9B8'),
  wallMark: '#CDB88F',
  bake: soft('#EBD3A6', '#D3B27E', '#7F6040', '#F8E8C8'),
  bakeIn: soft('#8C6748', '#6F4E35', '#4B3323', '#A47D5B'),
  shelf: soft('#B98A5C', '#956A42', '#51361F', '#D0A67A'),
  awn: soft('#C9694F', '#A95240', '#6B2F26', '#DD8A70'),
  awnAlt: soft('#F2E2C2', '#DBC79F', '#7D6646', '#FBF3E0'),
  teal: soft('#5F9A93', '#457D77', '#24494A', '#8ABAB3'),
  water: soft('#8CC8D4', '#66A9BA', '#3E7486', '#C4E6EA'),
  fire: '#F0A24C',
  fruit: ['#D98B45', '#C9604B', '#A8B05A', '#DDB450'],
  flower: ['#C9667F', '#D98AA0', '#E0A6B4'],
  rock: soft('#B3A595', '#978A80', '#5B5058', '#D0C3B0'),
  rockDark: soft('#9C8F86', '#81757A', '#51474F', '#B9AC9F'),
  path: '#E3D2AF', pathShade: '#D2BE97', pathLight: '#EEE1C5',
  grass: soft('#A5B77C', '#8AA163', '#566640', '#C1CF99'),
};
const evening: typeof day = {...deep(day, dusk), fire: '#FFB45E'};
export type SquareColors = DockColors & {Q: typeof day};
export const squareColors = (time: LayerProps['time']): SquareColors => ({...dockColors(time), Q: time === 'day' ? day : evening});

/** ألوان الأدوات والعصافير. */
export const squareProps = {
  crust: rich('#D8924A', '#A9652B', '#33252B', '#F0BD78'),
  crumb: '#F7DFAE',
  cushion: rich('#B5476A', '#8A2F4F', '#33252B', '#D77C98'),
  gold: rich('#E9B44C', '#B9822A', '#33252B', '#FFDD8F'),
  oldHorn: rich('#A5946F', '#7D6E50', '#33252B', '#C6B68F'),
  oldIn: rich('#57493F', '#3D322C', '#33252B', '#6D5D50'),
  rust: '#A5623F',
  straw: '#DDB868',
  birds: ['#B98258', '#A9714C', '#C79266', '#9C7A62', '#B5764F'],
  birdBelly: '#F6E7CB',
  beak: '#F0A02F',
  pebbles: [rich('#7F93A8', '#5F7389', '#33252B', '#A3B4C4'), rich('#8E9AA6', '#6B7883', '#33252B', '#B0BAC3'), rich('#6F87A0', '#526A83', '#33252B', '#94A9BE')],
} as const;
