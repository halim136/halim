import type {FC} from 'react';
import {Composition} from 'remotion';
import {Episode, episodeMetadata, EPISODES} from './engine/Episode';
import {MOTION_TEST_DEFAULTS, MotionTest, motionTestMetadata} from './engine/MotionTest';
import {FPS, HEIGHT, WIDTH} from './engine/schema';
import {PublishCompositions} from './publish';

const common = {width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 1};

export const Root: FC = () => (
  <>
    {/* تركيبة عامة يستعملها render.mjs، ثم واحدة لكل حلقة في Studio. */}
    <Composition id="Episode" component={Episode} calculateMetadata={episodeMetadata} {...common} defaultProps={{episode: EPISODES[0] ?? 'pilot', scene: null, captions: true, names: true, strictLipsync: false}} />
    {EPISODES.map((e) => (
      <Composition key={e} id={`episode-${e.replace(/_/g, '-')}`} component={Episode} calculateMetadata={episodeMetadata} {...common} defaultProps={{episode: e, scene: null, captions: true, names: true, strictLipsync: false}} />
    ))}
    <Composition id="MotionTest" component={MotionTest} calculateMetadata={motionTestMetadata} {...common} defaultProps={MOTION_TEST_DEFAULTS} />
    <PublishCompositions />
  </>
);
