import React from 'react';
import {Composition} from 'remotion';
import {StoryVideo} from './compositions/StoryVideo';
import {episode002Upf} from './data/episode002Upf';
import {episode003Jogja} from './data/episode003Jogja';
import {sampleEpisode} from './data/sampleEpisode';

const totalDurationInFrames = sampleEpisode.scenes.reduce(
  (sum, scene) => sum + Math.round(scene.durationSec * sampleEpisode.fps),
  0,
);

const upfDurationInFrames = episode002Upf.scenes.reduce(
  (sum, scene) => sum + Math.round(scene.durationSec * episode002Upf.fps),
  0,
);

const jogjaDurationInFrames = episode003Jogja.scenes.reduce(
  (sum, scene) => sum + Math.round(scene.durationSec * episode003Jogja.fps),
  0,
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StoryVideo"
        component={StoryVideo}
        durationInFrames={totalDurationInFrames}
        fps={sampleEpisode.fps}
        width={sampleEpisode.width}
        height={sampleEpisode.height}
        defaultProps={{
          episode: sampleEpisode,
        }}
      />
      <Composition
        id="Episode002UPF"
        component={StoryVideo}
        durationInFrames={upfDurationInFrames}
        fps={episode002Upf.fps}
        width={episode002Upf.width}
        height={episode002Upf.height}
        defaultProps={{
          episode: episode002Upf,
        }}
      />
      <Composition
        id="Episode003Jogja"
        component={StoryVideo}
        durationInFrames={jogjaDurationInFrames}
        fps={episode003Jogja.fps}
        width={episode003Jogja.width}
        height={episode003Jogja.height}
        defaultProps={{
          episode: episode003Jogja,
        }}
      />
    </>
  );
};
