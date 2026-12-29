import {rich} from './tone';

export const nuwayr = {
  skin: rich('#A9693F', '#894E2C', '#4A2616', '#C68657'),
  lidShade: '#925732',
  blush: '#C4623F',
  lip: '#7E3A2C',
  hair: rich('#2B2426', '#1A1416', '#0E090B', '#453A3E'),
  hairLight: '#6A5A5F',
  /** أسفل التدريج عند الصدغ والقفا، بين الشعر والبشرة. */
  fade: '#6A412D',
  iris: {...rich('#A8652A', '#66370F', '#371B08', '#E8AC55'), pupil: '#1C1010'},
  vest: rich('#AD4A2D', '#7E301A', '#491A0D', '#C96844'),
  shirt: rich('#F6EAD2', '#DCC8A2', '#74592F', '#FFF9EA'),
  pants: rich('#77804A', '#586038', '#31381B', '#959C61'),
  shoe: rich('#7B4B30', '#573220', '#2E170D', '#A97250'),
  sole: rich('#F3E2BE', '#D3B988', '#5C4226', '#FFF4DA'),
  tape: rich('#F4CE3E', '#D49F20', '#6E4C0B', '#FFE98C'),
  tapeInk: '#4E350C',
  tapeMark: '#B3362A',
  metal: rich('#BCC2C6', '#868E95', '#3F464C', '#EEF1F2'),
  brass: rich('#E0AE45', '#A97822', '#4F330B', '#FFE09A'),
  pencil: rich('#4E9DB5', '#317389', '#173F4C', '#86C8DA'),
  wood: rich('#EBCB95', '#C79C5E', '#5F4120', '#FBE6BF'),
  paper: rich('#FBF3DF', '#DCCBA6', '#6B532F', '#FFFFFF'),
  lens: '#CFE9EC',
} as const;
