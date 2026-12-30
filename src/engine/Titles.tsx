/** كتابة على الشاشة: بطاقة عنوان، وتنبيه قصير، وخطوات مرقمة، وجملة تلخيص. أعلى الشاشة، فالترجمة تبقى أسفلها. */
import type {CSSProperties, FC, ReactNode} from 'react';
import {FONT} from './font';
import {HEIGHT, WIDTH} from './schema';
import type {ShotTitle, TimelineShot} from './schema';
import {resolveAt} from './timeline';

const INK = '#33252B';
const PAPER = '#FFF6DF';
const ACCENT = '#FC6A3B';
const IN = 10;
const OUT = 6;

/** دخول مرن بلا ارتداد زائد: 0 ثم 1، مع تجاوز 6%. */
const pop = (u: number): number => {
  const k = Math.min(1, Math.max(0, u));
  return 1 - Math.pow(1 - k, 3) * Math.cos(k * 4.2);
};

const board: CSSProperties = {background: PAPER, border: `6px solid ${INK}`, color: INK, fontFamily: FONT, letterSpacing: 0, textAlign: 'center', whiteSpace: 'pre-line'};

const Card: FC<{t: ShotTitle}> = ({t}) => {
  if (t.kind === 'title') return (
    <div style={{...board, borderRadius: 48, padding: '14px 90px 30px', borderWidth: 9}}>
      <div style={{fontWeight: 800, fontSize: 150, lineHeight: 1.25, color: ACCENT}}>{t.text}</div>
      {t.sub ? <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.3}}>{t.sub}</div> : null}
    </div>
  );
  if (t.kind === 'summary') return <div style={{...board, borderRadius: 36, padding: '14px 56px 20px', fontWeight: 800, fontSize: 68, lineHeight: 1.4}}>{t.text}</div>;
  if (t.kind === 'step') return (
    <div style={{...board, borderRadius: 60, padding: '4px 12px 4px 40px', fontWeight: 800, fontSize: 58, lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: 22}}>
      <span style={{background: ACCENT, color: '#FFFBF0', borderRadius: 60, width: 80, height: 80, lineHeight: '84px', flexShrink: 0}}>{t.n}</span>
      <span>{t.text}</span>
    </div>
  );
  return <div style={{...board, borderRadius: 60, padding: '4px 44px 8px', fontWeight: 600, fontSize: 54, lineHeight: 1.4}}>{t.text}</div>;
};

/** موضع كل نوع. الخطوات تتراص يميناً بحسب رقمها، فلا تتحرك خطوة حين تظهر التالية. */
const placeOf = (t: ShotTitle): CSSProperties => {
  if (t.kind === 'step') return {right: WIDTH * 0.05, top: HEIGHT * 0.05 + ((t.n ?? 1) - 1) * 112, transformOrigin: 'right center'};
  return {left: 0, right: 0, top: t.kind === 'title' ? HEIGHT * 0.3 : HEIGHT * 0.05, display: 'flex', justifyContent: 'center'};
};

export const Titles: FC<{shot: TimelineShot; frame: number}> = ({shot, frame}) => {
  const items: ReactNode[] = shot.titles.map((t, i) => {
    const f0 = resolveAt(t.at, shot);
    const f1 = t.until === undefined ? null : resolveAt(t.until, shot);
    if (frame < f0 || (f1 !== null && frame >= f1)) return null;
    const show = t.held ? 1 : (frame - f0 + 1) / IN;
    const hide = f1 === null ? 1 : Math.min(1, (f1 - frame) / OUT);
    return (
      <div key={i} style={{position: 'absolute', ...placeOf(t), opacity: Math.min(1, show * 2, hide), transform: `scale(${(0.7 + 0.3 * pop(show)).toFixed(4)})`}}>
        <Card t={t} />
      </div>
    );
  });
  return <div dir="rtl" lang="ar" style={{position: 'absolute', inset: 0, direction: 'rtl', pointerEvents: 'none'}}>{items}</div>;
};
