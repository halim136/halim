import '@fontsource/baloo-bhaijaan-2/600.css';
import '@fontsource/baloo-bhaijaan-2/800.css';
import {useEffect, useState} from 'react';
import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, registerRoot, Still} from 'remotion';
import {CHARACTER_IDS, CHARACTERS, EMOTIONS, MOUTHS, palette, VIEWS} from '../characters';
import type {CharacterId, Emotion, Pose, PuppetProps, View} from '../characters';
import {SHEET_POSES} from './poses';

const S = palette.sheet;
/** الاسم ينتهي برقم، فلا يقبله CSS بلا علامتي اقتباس. */
const FONT = '"Baloo Bhaijaan 2"';
const W = 2560;
const H = 1800;

const VIEW_AR: Record<View, string> = {front: 'أمامي', three_quarter: 'ثلاثة أرباع', side: 'جانبي'};
const EMOTION_AR: Record<Emotion, string> = {
  neutral: 'هدوء', happy: 'فرح', sad: 'حزن', angry: 'غضب', surprised: 'دهشة', scared: 'خوف', thinking: 'تفكير', laughing: 'ضحك',
};
const TAG: Record<CharacterId, string> = {
  tala: 'البطلة، 11 سنة. الطول 3.5 رأس',
  nuwayr: 'الشريك، 10 سنوات. الطول 3.65 رأس',
  salwan: 'المذيعة، نحو 60 سنة. الطول 4.4 رأس',
  futat: 'الوهموش الصغير. الطول 0.55 رأس',
  baqbaq: 'وهموش الحلقة الأولى. من 0.5 إلى 6 رؤوس',
  haddar: 'قبطان العبّارة',
  sunbula: 'خبّازة السوق',
};

/** الزاوية الأوضح ظلاً لكل شخصية. */
const SHADOW_VIEW: Record<CharacterId, View> = {tala: 'front', nuwayr: 'three_quarter', salwan: 'front', futat: 'three_quarter', baqbaq: 'three_quarter', haddar: 'three_quarter', sunbula: 'three_quarter'};

/** توهج مصباح تالة شبه شفاف، فيُقطع كي يبقى ظلها مصمتاً. */
const SHADOW = (id: CharacterId): string => (id === 'tala' ? 'url(#solid-shadow)' : 'brightness(0)');
const ShadowFilter: FC = () => (
  <filter id="solid-shadow" x="-10%" y="-10%" width="120%" height="120%">
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3 -2" />
  </filter>
);

/** لا لقطة قبل تحميل الخط العربي فعلاً. */
const FontGate: FC<{children: ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('Baloo Bhaijaan 2'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sample = 'تالة نوير سلوان فتات ABCDEFGHX 0123456789';
    Promise.all([600, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`, sample)))
      .then((faces) => {
        if (faces.some((f) => f.length === 0)) throw new Error(`${FONT} did not load`);
        setReady(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  return ready ? <>{children}</> : null;
};

const Label: FC<{children: ReactNode; style?: CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 30, lineHeight: 1.3, color: S.ink, textAlign: 'center', direction: 'rtl', ...style}}>
    {children}
  </div>
);

const Card: FC<{x: number; y: number; w: number; h: number; color: string; children?: ReactNode}> = ({x, y, w, h, color, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: 26, overflow: 'hidden'}}>{children}</div>
);

const Sheet: FC<{id: CharacterId}> = ({id}) => {
  const def = CHARACTERS[id];
  const Puppet = def.Component;
  const M = 50;
  // صف الأجسام: كل الخلايا بالمقياس نفسه وعلى خط أرض واحد.
  const rowY = 160;
  const rowH = 880;
  const k = {tala: 0.72, nuwayr: 0.72, salwan: 0.6, futat: 0.63, baqbaq: 0.63, haddar: 0.66, sunbula: 0.68}[id];
  const ground = rowH - 78;
  const cells: {label: string; props: PuppetProps; dx?: number; w: number; black?: boolean; group: number}[] = [
    ...VIEWS.map((view) => ({label: VIEW_AR[view], props: {view}, w: 1, group: 0})),
    ...SHEET_POSES[id].map((p) => ({label: p.label, props: p.props, dx: p.dx, w: 1.22, group: 1})),
    {label: 'الظل', props: {view: SHADOW_VIEW[id]}, w: 1, black: true, group: 2},
  ];
  const gap = 24;
  const total = W - 2 * M - 2 * gap;
  const sum = cells.reduce((a, c) => a + c.w, 0);
  let x = W - M;
  const placed = cells.map((c, i) => {
    const w = (c.w / sum) * total;
    if (i > 0 && cells[i - 1].group !== c.group) x -= gap;
    x -= w;
    return {...c, x, px: w};
  });
  const groups = [0, 1, 2].map((g) => {
    const m = placed.filter((p) => p.group === g);
    const left = Math.min(...m.map((p) => p.x));
    return {g, left, w: Math.max(...m.map((p) => p.x + p.px)) - left};
  });
  const eW = (W - 2 * M - 7 * 16) / 8;
  const mW = (W - 2 * M - 8 * 16) / 9;
  const hf = def.headFrame;
  const mf = def.mouthFrame;
  const eY = rowY + rowH + 24;
  const mY = eY + 352 + 20;
  const mH = H - mY - 36;
  return (
    <AbsoluteFill style={{background: S.bg}}>
      <div style={{position: 'absolute', right: M + 6, top: 30, direction: 'rtl', display: 'flex', alignItems: 'baseline', gap: 36, fontFamily: FONT, color: S.ink}}>
        <span style={{fontWeight: 800, fontSize: 80, lineHeight: 1.45}}>{def.nameAr}</span>
        <span style={{fontWeight: 600, fontSize: 38, color: S.soft}}>{TAG[id]}</span>
      </div>
      {groups.map(({g, left, w}) => (
        <Card key={g} x={left} y={rowY} w={w} h={rowH} color={g === 1 ? S.cardAlt : S.card} />
      ))}
      <svg width={W} height={rowH} viewBox={`0 0 ${W} ${rowH}`} style={{position: 'absolute', left: 0, top: rowY}}>
        <ShadowFilter />
        {groups.map(({g, left, w}) => (
          <line key={g} x1={left + 24} x2={left + w - 24} y1={ground} y2={ground} stroke={S.rule} strokeWidth={4} strokeLinecap="round" />
        ))}
        {placed.map((c) => (
          <g key={c.label + c.x} transform={`translate(${c.x + c.px / 2 + (c.dx ?? (id === 'nuwayr' ? 18 : c.props.view === 'side' && id === 'tala' ? 22 : 0))} ${ground}) scale(${k})`} style={c.black ? {filter: SHADOW(id)} : undefined}>
            <Puppet {...c.props} />
          </g>
        ))}
      </svg>
      {placed.map((c) => (
        <Label key={c.label + c.x} style={{position: 'absolute', left: c.x, width: c.px, top: rowY + rowH - 58}}>{c.label}</Label>
      ))}
      {EMOTIONS.map((emotion, i) => (
        <Card key={emotion} x={W - M - eW * (i + 1) - 16 * i} y={eY} w={eW} h={352} color={S.card}>
          <svg width={eW} height={298} viewBox={`${hf.x - hf.r * (eW / 298)} ${hf.y - hf.r} ${2 * hf.r * (eW / 298)} ${2 * hf.r}`} style={{display: 'block'}}>
            <Puppet view={i % 2 ? 'three_quarter' : 'front'} emotion={emotion} />
          </svg>
          <Label style={{background: S.cardAlt, height: 54, lineHeight: '50px'}}>{EMOTION_AR[emotion]}</Label>
        </Card>
      ))}
      {MOUTHS.map((mouth, i) => (
        <Card key={mouth} x={W - M - mW * (i + 1) - 16 * i} y={mY} w={mW} h={mH} color={S.card}>
          <svg width={mW} height={mH - 54} viewBox={`${mf.x - mf.r * (mW / (mH - 54))} ${mf.y - mf.r} ${2 * mf.r * (mW / (mH - 54))} ${2 * mf.r}`} style={{display: 'block'}}>
            <Puppet mouth={mouth} />
          </svg>
          <Label style={{background: S.cardAlt, height: 54, lineHeight: '50px', direction: 'ltr', fontWeight: 800}}>{mouth}</Label>
        </Card>
      ))}
    </AbsoluteFill>
  );
};

/** الأطوال النسبية الصحيحة: كل شخصية بمقياس worldScale على خط أرض واحد، والظلال تحتها. */
const Lineup: FC = () => {
  const xs: Partial<Record<CharacterId, number>> = {salwan: 2190, nuwayr: 1690, tala: 1230, futat: 830};
  const order: CharacterId[] = ['salwan', 'nuwayr', 'tala', 'futat'];
  const G = 1220;
  const K = 0.9;
  const draw = (id: CharacterId, x: number, black: boolean, zoom = 1) => {
    const {Component, worldScale} = CHARACTERS[id];
    return (
      <g key={id} transform={`translate(${x} 0) scale(${worldScale * zoom})`} style={black ? {filter: SHADOW(id)} : undefined}>
        <Component view={black ? SHADOW_VIEW[id] : 'three_quarter'} />
      </g>
    );
  };
  const sx: Partial<Record<CharacterId, number>> = {salwan: 1980, nuwayr: 1540, tala: 1120, futat: 800};
  return (
    <AbsoluteFill style={{background: S.bg}}>
      <div style={{position: 'absolute', right: 60, top: 14, direction: 'rtl', display: 'flex', alignItems: 'baseline', gap: 36, fontFamily: FONT, color: S.ink}}>
        <span style={{fontWeight: 800, fontSize: 88, lineHeight: 1.4}}>وادي الوهاميش</span>
        <span style={{fontWeight: 600, fontSize: 38, color: S.soft}}>الأطوال النسبية بوحدة رأس تالة</span>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <ShadowFilter />
        {[1, 2, 3, 4].map((n) => (
          <line key={n} x1={150} x2={W - 60} y1={G - n * 250 * K} y2={G - n * 250 * K} stroke={S.rule} strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" />
        ))}
        <rect x={0} y={G} width={W} height={8} fill={S.rule} />
        <circle cx={400} cy={690} r={240} fill={S.card} stroke={S.rule} strokeWidth={8} />
        <g transform="translate(400 860)">{draw('futat', 0, false, 2.6)}</g>
        <g transform={`translate(0 ${G}) scale(${K})`}>{order.map((id) => draw(id, (xs[id] ?? 0) / K, false))}</g>
        <rect x={60} y={1330} width={W - 120} height={440} rx={26} fill={S.cardAlt} />
        <g transform="translate(0 1744)">
          {order.map((id) => (
            <g key={id} transform={`translate(${sx[id] ?? 0} 0) scale(0.35)`}>{draw(id, 0, true)}</g>
          ))}
          <g transform="translate(400 0)">{draw('futat', 0, true, 2.4)}</g>
        </g>
      </svg>
      {[1, 2, 3, 4].map((n) => (
        <Label key={n} style={{position: 'absolute', left: 60, width: 80, top: G - n * 250 * K - 22, color: S.soft, fontWeight: 800}}>{n}</Label>
      ))}
      {order.map((id) => (
        <Label key={id} style={{position: 'absolute', width: 360, left: (xs[id] ?? 0) - 180, top: G + 30, fontSize: 48, fontWeight: 800}}>{CHARACTERS[id].nameAr}</Label>
      ))}
      <Label style={{position: 'absolute', left: 220, width: 360, top: 940, color: S.soft}}>فُتات مكبّراً</Label>
      <Label style={{position: 'absolute', right: 100, top: 1350, color: S.soft}}>اختبار الظل</Label>
    </AbsoluteFill>
  );
};

const CharacterSheet: FC<{id: CharacterId}> = ({id}) => (
  <FontGate>
    <Sheet id={id} />
  </FontGate>
);
/** اختبارات الدمية: انعكاس، نظر، رمش، انضغاط وتمدد، وثني المفاصل إلى 110 درجات. */
const TW = 3200;
const TH = 2360;
const bend: Pose = {upperArmR: 70, lowerArmR: 110, upperArmL: -70, lowerArmL: -110, upperLegR: 40, lowerLegR: 110, upperLegL: -70, lowerLegL: 110};
const bendIn: Pose = {upperArmR: 0, lowerArmR: -110, upperArmL: 0, lowerArmL: 110};
const TESTS: {label: string; head?: boolean; props: PuppetProps}[] = [
  {label: 'flip', props: {view: 'three_quarter', flip: true}},
  {label: 'look ←', head: true, props: {lookAt: {x: -1, y: 0}}},
  {label: 'look →', head: true, props: {lookAt: {x: 1, y: 0}}},
  {label: 'look ↑', head: true, props: {lookAt: {x: 0, y: -1}}},
  {label: 'look ↓', head: true, props: {lookAt: {x: 0, y: 1}}},
  {label: 'blink 0', head: true, props: {view: 'three_quarter', blink: 0}},
  {label: 'blink 0.5', head: true, props: {view: 'three_quarter', blink: 0.5}},
  {label: 'blink 1', head: true, props: {view: 'three_quarter', blink: 1}},
  {label: 'squash 0.85', props: {pose: {squash: 0.85}}},
  {label: 'squash 1.15', props: {pose: {squash: 1.15}}},
  {label: 'bend 110 front', props: {pose: bendIn}},
  {label: 'bend 110 3/4', props: {view: 'three_quarter', pose: bend}},
  {label: 'bend 110 side', props: {view: 'side', emotion: 'scared', pose: {upperArmR: -40, lowerArmR: -90, upperArmL: 40, lowerArmL: -90, upperLegR: -80, lowerLegR: 110, upperLegL: 0, lowerLegL: 110}}},
];
const TestSheet: FC = () => {
  const heads = TESTS.filter((t) => t.head);
  const bodies = TESTS.filter((t) => !t.head);
  const rowH = TH / 4;
  const half = TW / 2;
  return (
    <FontGate>
      <AbsoluteFill style={{background: S.bg}}>
        {CHARACTER_IDS.map((id, r) => {
          const def = CHARACTERS[id];
          const Puppet = def.Component;
          const hf = def.headFrame;
          const cell = (t: (typeof TESTS)[number], x: number, y: number, w: number, h: number, vb: string) => (
            <Card key={t.label} x={x + 6} y={y + 6} w={w - 12} h={h - 12} color={S.card}>
              <svg width={w - 12} height={h - 56} viewBox={vb} style={{display: 'block'}}>
                <Puppet {...t.props} />
              </svg>
              <Label style={{direction: 'ltr', fontSize: 26}}>{t.label}</Label>
            </Card>
          );
          const hw = (half * 0.92) / 4;
          const bw = (TW - half * 0.92) / 6;
          return (
            <div key={id}>
              {heads.map((t, i) => cell(t, (i % 4) * hw, r * rowH + (Math.floor(i / 4) * rowH) / 2, hw, rowH / 2, `${hf.x - hf.r} ${hf.y - hf.r} ${2 * hf.r} ${2 * hf.r}`))}
              {bodies.map((t, i) => cell(t, half * 0.92 + i * bw, r * rowH, bw, rowH, `${-def.height * 0.42} ${-def.height * 1.2 - (def.overhead ?? 0)} ${def.height * 0.84} ${def.height * 1.25 + (def.overhead ?? 0)}`))}
            </div>
          );
        })}
      </AbsoluteFill>
    </FontGate>
  );
};
const LineupSheet: FC = () => (
  <FontGate>
    <Lineup />
  </FontGate>
);

const Root: FC = () => (
  <>
    {CHARACTER_IDS.map((id) => (
      <Still key={id} id={id} component={CharacterSheet} defaultProps={{id}} width={W} height={H} />
    ))}
    <Still id="tests" component={TestSheet} width={TW} height={TH} />
    <Still id="lineup" component={LineupSheet} width={W} height={H} />
  </>
);

registerRoot(Root);
