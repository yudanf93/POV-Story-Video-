import React from 'react';
import {Composition} from 'remotion';
import {ShortPuppetVideo} from './compositions/ShortPuppetVideo';
import {StoryVideo} from './compositions/StoryVideo';
import {episode002Upf} from './data/episode002Upf';
import {episode003Jogja} from './data/episode003Jogja';
import {sampleEpisode} from './data/sampleEpisode';
import {short001Perihelion} from './data/short001Perihelion';
import {short002Jogja} from './data/short002Jogja';
import {short003Jakarta} from './data/short003Jakarta';
import {short004TarifUmp} from './data/short004TarifUmp';
import {short005BtsPaylater} from './data/short005BtsPaylater';
import {short006ZeroOdol} from './data/short006ZeroOdol';
import {short007DiskonAkhirTahun} from './data/short007DiskonAkhirTahun';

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

const short001DurationInFrames = short001Perihelion.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short001Perihelion.fps),
  0,
);

const short002DurationInFrames = short002Jogja.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short002Jogja.fps),
  0,
);

const short003DurationInFrames = short003Jakarta.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short003Jakarta.fps),
  0,
);

const short004DurationInFrames = short004TarifUmp.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short004TarifUmp.fps),
  0,
);

const short005DurationInFrames = short005BtsPaylater.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short005BtsPaylater.fps),
  0,
);

const short006DurationInFrames = short006ZeroOdol.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short006ZeroOdol.fps),
  0,
);

const short007DurationInFrames = short007DiskonAkhirTahun.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short007DiskonAkhirTahun.fps),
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
      <Composition
        id="Short001Perihelion"
        component={ShortPuppetVideo}
        durationInFrames={short001DurationInFrames}
        fps={short001Perihelion.fps}
        width={short001Perihelion.width}
        height={short001Perihelion.height}
        defaultProps={{
          episode: short001Perihelion,
        }}
      />
      <Composition
        id="Short002Jogja"
        component={ShortPuppetVideo}
        durationInFrames={short002DurationInFrames}
        fps={short002Jogja.fps}
        width={short002Jogja.width}
        height={short002Jogja.height}
        defaultProps={{
          episode: short002Jogja,
        }}
      />
      <Composition
        id="Short003Jakarta"
        component={ShortPuppetVideo}
        durationInFrames={short003DurationInFrames}
        fps={short003Jakarta.fps}
        width={short003Jakarta.width}
        height={short003Jakarta.height}
        defaultProps={{
          episode: short003Jakarta,
        }}
      />
      <Composition
        id="Short004TarifUmp"
        component={ShortPuppetVideo}
        durationInFrames={short004DurationInFrames}
        fps={short004TarifUmp.fps}
        width={short004TarifUmp.width}
        height={short004TarifUmp.height}
        defaultProps={{
          episode: short004TarifUmp,
        }}
      />
      <Composition
        id="Short005BtsPaylater"
        component={ShortPuppetVideo}
        durationInFrames={short005DurationInFrames}
        fps={short005BtsPaylater.fps}
        width={short005BtsPaylater.width}
        height={short005BtsPaylater.height}
        defaultProps={{
          episode: short005BtsPaylater,
        }}
      />
      <Composition
        id="Short006ZeroOdol"
        component={ShortPuppetVideo}
        durationInFrames={short006DurationInFrames}
        fps={short006ZeroOdol.fps}
        width={short006ZeroOdol.width}
        height={short006ZeroOdol.height}
        defaultProps={{
          episode: short006ZeroOdol,
        }}
      />
      <Composition
        id="Short007DiskonAkhirTahun"
        component={ShortPuppetVideo}
        durationInFrames={short007DurationInFrames}
        fps={short007DiskonAkhirTahun.fps}
        width={short007DiskonAkhirTahun.width}
        height={short007DiskonAkhirTahun.height}
        defaultProps={{
          episode: short007DiskonAkhirTahun,
        }}
      />
    </>
  );
};
