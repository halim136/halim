import {rich} from './tone';

export const sunbula = {
  skin: rich('#DB9A66', '#BA7646', '#33252B', '#EFBC8E'),
  lidShade: '#C68452',
  blush: '#E0654A',
  lip: '#A8463F',
  brow: '#4A2F28',
  lash: '#33211F',
  iris: {...rich('#7A5230', '#4E311A', '#2C1A0D', '#C79358'), pupil: '#1C100C'},
  /** القمح والعسل. */
  dress: rich('#E3A336', '#B97A1C', '#33252B', '#F6C871'),
  apron: rich('#FAEFD6', '#DCC8A0', '#33252B', '#FFFBF0'),
  pants: rich('#2F5A98', '#21437A', '#33252B', '#4F7DBD'),
  hat: rich('#FFF8E8', '#E2D2B0', '#33252B', '#FFFFFF'),
  /** اللون المغاير الوحيد. */
  scarf: rich('#3C6DB3', '#294F88', '#33252B', '#6A97D4'),
  scarfFold: '#33619F',
  shoe: rich('#7A4630', '#54301F', '#33252B', '#A56D50'),
  sole: rich('#F1DFBA', '#CDB385', '#33252B', '#FFF4DA'),
  flour: '#FFFDF6',
} as const;
