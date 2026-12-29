/** الترجمة: لوحة داكنة أسفل الشاشة، rtl، سطران على الأكثر، داخل الهامش الآمن 5%. */
import type {FC} from 'react';
import {CHARACTERS} from '../characters';
import type {CharacterId} from '../characters';
import {cardsAt} from './captions-split';
import {FONT} from './font';
import {HEIGHT, WIDTH} from './schema';
import type {TimelineShot} from './schema';

/** ألوان الأسماء: نسخة فاتحة من لون كل شخصية، مقروءة فوق اللوحة الداكنة. */
export const NAME_COLOR: Record<CharacterId, string> = {tala: '#FF9A6E', nuwayr: '#FFD257', salwan: '#EBAEDB', futat: '#C9BDF0'};
const SIZE = 56;
const HOLD = 6;

export const Captions: FC<{shot: TimelineShot; frame: number; showNames: boolean}> = ({shot, frame, showNames}) => {
  const i = shot.lines.findIndex((l, k) => {
    const f0 = l.from - shot.from;
    const next = shot.lines[k + 1] ? shot.lines[k + 1].from - shot.from : shot.durationInFrames;
    return frame >= f0 && frame < Math.min(next, f0 + l.durationInFrames + HOLD);
  });
  if (i < 0) return null;
  const line = shot.lines[i];
  const cards = cardsAt(line.text, shot.captionBreaks[line.id], line.durationInFrames);
  const u = Math.min(0.9999, (frame - (line.from - shot.from)) / line.durationInFrames);
  const k = Math.max(0, cards.findIndex((c) => u >= c.from && u < c.to));
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{position: 'absolute', left: WIDTH * 0.05, right: WIDTH * 0.05, bottom: HEIGHT * 0.05, display: 'flex', justifyContent: 'center', direction: 'rtl', pointerEvents: 'none'}}
    >
      <div style={{background: 'rgba(36, 24, 30, 0.8)', borderRadius: 24, padding: '8px 40px 12px', fontFamily: FONT, fontWeight: 600, fontSize: SIZE, lineHeight: 1.4, letterSpacing: 0, color: '#FFFBF0', textAlign: 'center', whiteSpace: 'nowrap'}}>
        {cards[k].lines.map((t, n) => (
          <div key={n}>
            {showNames && k === 0 && n === 0 ? <span style={{fontWeight: 800, color: NAME_COLOR[line.character]}}>{CHARACTERS[line.character].nameAr}: </span> : null}
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};
