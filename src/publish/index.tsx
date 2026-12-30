/** تركيبات مواد النشر: thumb-<ep>-<n> وshort-<ep>-<n>. يصدّرها scripts/publish-media.mjs. */
import type {FC} from 'react';
import {Composition, Still} from 'remotion';
import timeline from '../../episodes/ep01/timeline.json';
import {FPS, parseWith, timelineSchema} from '../engine/schema';
import * as ep01 from './ep01';
import {SHORT, Short, shortFrames, shortMetadata} from './Short';
import {THUMB, Thumbnail} from './Thumbnail';

const EPISODES = {ep01: {...ep01, timeline: parseWith(timelineSchema, timeline as unknown, 'timeline ep01')}};

export const PublishCompositions: FC = () => (
  <>
    {Object.entries(EPISODES).flatMap(([ep, m]) => [
      ...m.thumbs.map((spec, i) => <Still key={`t${ep}${i}`} id={`thumb-${ep}-${i + 1}`} component={Thumbnail} {...THUMB} defaultProps={{spec}} />),
      ...m.shorts.map((spec, i) => (
        <Composition key={`s${ep}${i}`} id={`short-${ep}-${i + 1}`} component={Short} {...SHORT} fps={FPS} durationInFrames={shortFrames(spec)} calculateMetadata={shortMetadata} defaultProps={{spec, timeline: m.timeline}} />
      )),
    ])}
  </>
);
