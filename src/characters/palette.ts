/**
 * المصدر الوحيد لألوان الشخصيات. القيم الأساسية من bible/style.md.
 * كل خامة ثلاثة ألوان: base تعبئة، shade ظل مسطح واحد، line خط خارجي أغمق (لا أسود).
 */
export type Tone = {base: string; shade: string; line: string};

const tone = (base: string, shade: string, line: string): Tone => ({base, shade, line});

/** خامة أغنى: لمعة رابعة يُبنى منها التدرج الهادئ (تالة). */
export type RichTone = Tone & {light: string};

const rich = (base: string, shade: string, line: string, light: string): RichTone => ({base, shade, line, light});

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
    skin: rich('#F5A867', '#DC8049', '#6B3320', '#FFBE80'),
    lidShade: '#E8965A',
    blush: '#EE7F55',
    freckle: '#B5602F',
    lip: '#C4573F',
    hair: rich('#5B2A42', '#3E1A2F', '#250E1D', '#7A3D55'),
    hairLight: '#96566B',
    brow: '#43193A',
    mint: rich('#7FE3AE', '#4DB98A', '#23674D', '#BDF6D3'),
    copper: rich('#D0692F', '#9E4520', '#5A2413', '#F2A262'),
    lampCase: rich('#D98E2C', '#A8611A', '#643409', '#F7C35A'),
    glow: '#FFE566',
    glowCore: '#FFFDE8',
    star: rich('#FFCB3E', '#E9A021', '#75420F', '#FFE17A'),
    metal: rich('#B9BABD', '#83858C', '#45434A', '#ECEDEE'),
    iris: {...rich('#1FB866', '#0D7F45', '#0A4A2C', '#5EE08F'), pupil: '#0F1A17'},
    glasses: rich('#D9352E', '#A81F20', '#6E1114', '#FF7A66'),
    lens: '#FFF4E6',
    jacket: rich('#FC6A3B', '#D8451F', '#6B1F10', '#FF8A58'),
    jacketInside: '#A93116',
    shirt: rich('#FBE7B8', '#E5C587', '#7A4F22', '#FFF3D2'),
    rib: rich('#E0A136', '#BD7C1E', '#74430F', '#F0BA55'),
    gear: '#E39A2A',
    shorts: rich('#F8B02C', '#DC8915', '#70400C', '#FFC552'),
    belt: rich('#1F5A3A', '#123C27', '#0A2116', '#358057'),
    leather: rich('#7A4526', '#552C17', '#2C150A', '#A0673E'),
    pack: rich('#3F97B8', '#276E90', '#12384C', '#6DBCD4'),
    packDark: rich('#2B5F7C', '#1E425C', '#10283A', '#3F7D9B'),
    strap: rich('#2F7088', '#1F5068', '#0F2D3C', '#5597AC'),
    clasp: rich('#FFC02E', '#D98E15', '#704207', '#FFE07A'),
    sockTeal: '#3E958F',
    sock: rich('#F1F5EE', '#CFDDD8', '#24413F', '#FFFFFF'),
    boot: rich('#8A2136', '#631325', '#360912', '#BE4A5C'),
    lace: rich('#FFBA32', '#DD8D18', '#6E3E0A', '#FFD26A'),
    sole: rich('#F6DCA6', '#D9B474', '#63391A', '#FFEFCB'),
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
