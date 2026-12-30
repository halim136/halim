/** يرسم شخصية من CharacterFrame محسوبة، مع ظل ملامسة وأغراض معلّقة. */
import type {FC} from 'react';
import {PROPS} from '../backgrounds';
import {CHARACTERS} from '../characters';
import type {Attachment, CharacterId} from '../characters';
import type {AttachmentRef} from './schema';
import type {CharacterFrame} from './track';

const SHADOW: Record<CharacterId, number> = {tala: 150, nuwayr: 140, salwan: 250, futat: 170, baqbaq: 200, haddar: 190, sunbula: 190};

export const propOf = (id: string) => {
  const p = PROPS[id];
  if (!p) throw new Error(`لا أداة باسم "${id}". المتاح: ${Object.keys(PROPS).join('، ')}`);
  return p;
};

export const Character: FC<{c: CharacterFrame; frame: number; shadow?: boolean}> = ({c, frame, shadow = true}) => {
  const {Component} = CHARACTERS[c.id];
  const worldScale = CHARACTERS[c.id].worldScale * c.size;
  const refs: AttachmentRef[] = [...c.attachments, ...(c.hold ? [{slot: 'handR' as const, prop: c.hold}] : [])];
  const attachments: Attachment[] = refs.map((r) => {
    const {Component: P, readable} = propOf(r.prop);
    const s = (r.scale ?? 1) / worldScale;
    return {
      slot: r.slot, upright: r.upright ?? true,
      node: <g transform={`rotate(${r.tilt ?? (r.slot === 'horn' ? -16 : 0)}) scale(${readable && c.flip ? -s : s} ${s})`}><P frame={frame} secondary={Math.max(-28, Math.min(28, c.sway * 2.4 * (r.slot === 'horn' ? 1 : 0.5)))} /></g>,
    };
  });
  const air = Math.max(0, -(c.pose.rootY ?? 0)) / CHARACTERS[c.id].height;
  const r = SHADOW[c.id] * (1 - Math.min(0.6, air * 2));
  return (
    <g transform={`translate(${c.place.x.toFixed(2)} ${c.place.y.toFixed(2)}) scale(${worldScale})`}>
      {shadow ? <ellipse cx={((c.pose.rootX ?? 0) + 14) * (c.flip ? -1 : 1)} cy={0} rx={r} ry={r * 0.12} fill="#3A2230" opacity={0.2 * (1 - Math.min(0.6, air * 2))} /> : null}
      <Component
        view={c.view} flip={c.flip} emotion={c.emotion} mouth={c.mouth} pose={c.pose} blink={c.blink} lookAt={c.lookAt}
        prop={c.cup} vest={c.vest} attachments={attachments.length ? attachments : undefined}
      />
    </g>
  );
};
