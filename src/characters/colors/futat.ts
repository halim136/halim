import {rich} from './tone';

export const futat = {
  body: rich('#8F86A8', '#6A608A', '#3B3254', '#B1A8C8'),
  lid: rich('#7D7399', '#62587F', '#2D2542', '#A79DC1'),
  gloss: '#E4DEF1',
  belly: rich('#C9C2D9', '#A79DC2', '#6A608A', '#E9E4F3'),
  horn: rich('#5E5678', '#3E3658', '#251F3A', '#8A80A8'),
  speck: '#6F6590',
  speckLight: '#BBB2D1',
  /** قزحية عنبرية مضيئة. */
  iris: {...rich('#FFAE1F', '#D8690C', '#5C2A0B', '#FFEB7A'), pupil: '#22142E'},
  glow: '#FFD84F',
  brow: '#3A3155',
  paper: rich('#F5EAD0', '#DAC59B', '#765C3A', '#FFF9E9'),
  paperBack: rich('#E4D2AA', '#C6AD7B', '#765C3A', '#F3E5C4'),
  paperFold: '#BFA572',
  paperInk: '#A99069',
  stain: '#D9B77C',
  clip: rich('#C5C9D8', '#8E93A9', '#2F2A42', '#FFFFFF'),
  lip: '#6A5F8B',
} as const;
