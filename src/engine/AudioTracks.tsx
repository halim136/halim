/** حوار المعاينة. المزج النهائي بالموسيقى والمؤثرات في scripts/mix.mjs. */
import type {FC} from 'react';
import {Html5Audio, Sequence, staticFile} from 'remotion';
import type {TimelineShot} from './schema';

export const AudioTracks: FC<{shots: TimelineShot[]; offset: number}> = ({shots, offset}) => (
  <>
    {shots.flatMap((s) => s.lines.map((l) => (
      <Sequence key={l.id} from={l.from - offset} durationInFrames={l.durationInFrames} layout="none" name={l.id}>
        <Html5Audio src={staticFile(l.audio)} />
      </Sequence>
    )))}
  </>
);
