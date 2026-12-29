/**
 * أنواع الخامات ودوالها. القيم الأساسية من bible/style.md.
 * كل خامة ثلاثة ألوان: base تعبئة، shade ظل مسطح واحد، line خط خارجي أغمق (لا أسود).
 */
export type Tone = {base: string; shade: string; line: string};

export const tone = (base: string, shade: string, line: string): Tone => ({base, shade, line});

/** خامة أغنى: لمعة رابعة يُبنى منها التدرج الهادئ (تالة). */
export type RichTone = Tone & {light: string};

export const rich = (base: string, shade: string, line: string, light: string): RichTone => ({base, shade, line, light});
