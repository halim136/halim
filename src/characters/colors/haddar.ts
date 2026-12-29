import {rich} from './tone';

export const haddar = {
  skin: rich('#C98757', '#A9683E', '#33252B', '#E2A877'),
  lidShade: '#B47446',
  blush: '#D4603F',
  lip: '#8E4238',
  lash: '#2E2527',
  iris: {...rich('#5B7F8C', '#38565F', '#1E2F35', '#A9CBD2'), pupil: '#1C1010'},
  /** شيب خفيف: الشارب والحاجبان والفودان. */
  hair: rich('#8B8587', '#6A6467', '#33252B', '#B9B3B2'),
  brow: '#7E7679',
  coat: rich('#1F6B62', '#124A45', '#33252B', '#3C9184'),
  coatDark: rich('#17524C', '#0E3734', '#33252B', '#2B736A'),
  cream: rich('#F5E8CB', '#D9C49A', '#33252B', '#FFF8E6'),
  cord: rich('#C9A878', '#9C7A4C', '#33252B', '#E6CFA6'),
  wood: rich('#B9783F', '#8A5328', '#33252B', '#DDA66C'),
  pants: rich('#D8C39A', '#B39A6C', '#33252B', '#EEDFBE'),
  boot: rich('#6A4433', '#492C20', '#33252B', '#94664F'),
  sole: rich('#EBD9B4', '#C7AE80', '#33252B', '#FBF0D6'),
} as const;
