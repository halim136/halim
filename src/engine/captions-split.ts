/** تقسيم نص الجملة إلى بطاقات من سطرين، كل سطر 42 حرفاً على الأكثر. بلا React. */
export const MAX_CHARS = 42;
export const MAX_LINES = 2;

const isMark = (ch: string): boolean => /\p{M}/u.test(ch);
/** الطول الظاهر: التشكيل لا يأخذ عرضاً. */
export const visibleLength = (s: string): number => [...s].filter((c) => !isMark(c)).length;

/** يوزع الكلمات على أقل عدد أسطر، متوازنة الطول، ويفضّل الكسر بعد علامة ترقيم. */
const balance = (words: string[], n: number): string[] => {
  let best: {cost: number; lines: string[]} = {cost: Infinity, lines: [words.join(' ')]};
  const walk = (from: number, left: number, lines: string[]): void => {
    if (left === 1) {
      const all = [...lines, words.slice(from).join(' ')];
      const len = all.map(visibleLength);
      const over = len.reduce((a, l) => a + Math.max(0, l - MAX_CHARS) * 100, 0);
      const cost = over + Math.max(...len) - Math.min(...len) - all.slice(0, -1).filter((l) => /[.!؟،:…]$/.test(l)).length * 7;
      if (cost < best.cost) best = {cost, lines: all};
      return;
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) walk(i, left - 1, [...lines, words.slice(from, i).join(' ')]);
  };
  walk(0, n, []);
  return best.lines;
};

export type Card = {lines: string[]; /** بداية البطاقة ونهايتها كنسبة من زمن الجملة */ from: number; to: number};
export const splitCaption = (text: string): Card[] => {
  const words = text.trim().split(/\s+/);
  const total = visibleLength(text);
  let n = Math.min(words.length, Math.ceil(total / MAX_CHARS));
  // الكسر على حدود الكلمات قد يحتاج سطراً إضافياً.
  let lines: string[] = [];
  const greedy: string[] = [];
  for (const w of words) {
    const last = greedy[greedy.length - 1];
    if (last !== undefined && visibleLength(`${last} ${w}`) <= MAX_CHARS) greedy[greedy.length - 1] = `${last} ${w}`;
    else greedy.push(w);
  }
  n = Math.max(n, greedy.length);
  lines = n <= 3 ? balance(words, n) : greedy;
  const cards: string[][] = [];
  for (let i = 0; i < lines.length; i += MAX_LINES) cards.push(lines.slice(i, i + MAX_LINES));
  const size = cards.map((c) => c.reduce((a, l) => a + visibleLength(l), 0));
  const sum = size.reduce((a, b) => a + b, 0);
  let t = 0;
  return cards.map((c, i) => {
    const from = t / sum;
    t += size[i];
    return {lines: c, from, to: i === cards.length - 1 ? 1 : t / sum};
  });
};

/** بطاقات بتوقيت يدوي: كل فاصل يبدأ بطاقة عند كلمة وإطار محددين. */
export const cardsAt = (text: string, breaks: readonly (readonly [number, number])[] | undefined, frames: number): Card[] => {
  if (!breaks?.length) return splitCaption(text);
  const words = text.trim().split(/\s+/);
  const starts = [[0, 0], ...breaks] as const;
  return starts.flatMap(([w, f], i) => {
    const [w1, f1] = starts[i + 1] ?? [words.length, frames];
    const [a, b] = [Math.min(1, f / frames), i === starts.length - 1 ? 1 : Math.min(1, f1 / frames)];
    return splitCaption(words.slice(w, w1).join(' ')).map((c) => ({lines: c.lines, from: a + (b - a) * c.from, to: a + (b - a) * c.to}));
  });
};
