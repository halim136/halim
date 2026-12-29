/**
 * المصدر الوحيد لألوان الشخصيات. القيم الأساسية من bible/style.md.
 * كل خامة ثلاثة ألوان: base تعبئة، shade ظل مسطح واحد، line خط خارجي أغمق (لا أسود).
 */
export type Tone = {base: string; shade: string; line: string};

const tone = (base: string, shade: string, line: string): Tone => ({base, shade, line});

export const palette = {
  common: {
    eyeWhite: '#FFFDF6',
    pupil: '#33211F',
    shine: '#FFFFFF',
    mouthInside: '#7A2B33',
    tongue: '#E5777A',
    teeth: '#FFFBF0',
    sweat: tone('#BFE6F2', '#93CBDD', '#4B8FA8'),
    sole: tone('#FBF1DC', '#E3D2B2', '#9A7F5C'),
  },
  tala: {
    skin: tone('#E3A877', '#CC8A5C', '#8A4F35'),
    blush: '#E98B6B',
    lip: '#B4574A',
    hair: tone('#4A2C24', '#351D19', '#22110F'),
    hairLight: '#6E4535',
    band: tone('#F6C445', '#DDA02B', '#9A6714'),
    jacket: tone('#1FA6A2', '#178481', '#0D5557'),
    jacketTrim: tone('#F4EBD6', '#D9CBAE', '#0D5557'),
    skirt: tone('#27406B', '#1B2F53', '#101D38'),
    pants: tone('#7F98B8', '#647D9F', '#3B5072'),
    shoe: tone('#F0705A', '#D15443', '#8C2F28'),
    recorder: tone('#F28C28', '#CF6E17', '#863F0B'),
    recorderDark: '#4B2A1C',
    strap: tone('#8A5636', '#6E4128', '#4A2919'),
  },
  nuwayr: {
    skin: tone('#A9693F', '#8D5230', '#54301F'),
    blush: '#BC6B45',
    lip: '#74372A',
    hair: tone('#2B2426', '#1D1719', '#120D0F'),
    hairLight: '#4A3F42',
    vest: tone('#C4623F', '#A24A2D', '#672818'),
    shirt: tone('#F6EAD2', '#DCCAA8', '#8F7751'),
    pants: tone('#77804A', '#5E6638', '#393F20'),
    shoe: tone('#7B4B30', '#5F3722', '#361D12'),
    tape: tone('#F4CE3E', '#D8A926', '#8B6510'),
    tapeInk: '#5B3F10',
    metal: tone('#C9CDD0', '#A3A9AE', '#5E666C'),
    pencil: tone('#4E9DB5', '#3A7F95', '#20505F'),
  },
  salwan: {
    skin: tone('#EDBB8F', '#D99B6E', '#99603F'),
    blush: '#EC9A7C',
    lip: '#B0525A',
    brow: '#75594D',
    abaya: tone('#7A3B69', '#602C52', '#3B1833'),
    abayaTrim: '#C98A3C',
    hijab: tone('#F3E3C8', '#DDC6A0', '#94764F'),
    hijabTrim: '#7A3B69',
    copper: tone('#C98A3C', '#A66B28', '#653C12'),
    cushion: tone('#5A3A33', '#452A25', '#2B1714'),
    shoe: tone('#5A3A33', '#452A25', '#2B1714'),
    cup: tone('#FFF9EC', '#E2D5BC', '#8D7552'),
    cupTrim: '#4E9DB5',
    tea: '#A4501F',
  },
  futat: {
    body: tone('#8F86A8', '#766C92', '#463E5E'),
    belly: tone('#C9C2D9', '#B2A9C8', '#7F759B'),
    horn: tone('#5E5678', '#494262', '#2D2742'),
    speck: '#7B7196',
    speckLight: '#A79FBE',
    paper: tone('#F5EAD0', '#DCCBA5', '#927B52'),
    paperFold: '#C9B68D',
    paperInk: '#B9A27A',
    blush: '#B07FA4',
    lip: '#6A5F8B',
  },
  /** ألوان أوراق العرض فقط، لا تُستعمل في الحلقات. */
  sheet: {
    bg: '#F7EFE0',
    card: '#E4EFEE',
    cardAlt: '#EFE3CB',
    ink: '#3B2F2C',
    soft: '#8A7768',
    rule: '#CDBB9E',
  },
} as const;
