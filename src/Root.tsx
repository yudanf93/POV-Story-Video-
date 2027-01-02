import React from 'react';
import {Composition, staticFile, type CalculateMetadataFunction} from 'remotion';
import {ShortPuppetVideo, type ShortPuppetVideoProps} from './compositions/ShortPuppetVideo';
import {StoryVideo, type StoryVideoProps} from './compositions/StoryVideo';
import {fetchSrtText} from './utils/srtLoader';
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
import {short008GempaTrenggalek} from './data/short008GempaTrenggalek';
import {short009StnkBalikNama} from './data/short009StnkBalikNama';
import {short010BbmListrik2027} from './data/short010BbmListrik2027';
import {short011TanggalMerahJan2027} from './data/short011TanggalMerahJan2027';
import {short012TierListSosis} from './data/short012TierListSosis';
import {short013BahayaSosisUpf} from './data/short013BahayaSosisUpf';
import {short014SampahJogja} from './data/short014SampahJogja';
import {short015PselJogja} from './data/short015PselJogja';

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

const short008DurationInFrames = short008GempaTrenggalek.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short008GempaTrenggalek.fps),
  0,
);

const short009DurationInFrames = short009StnkBalikNama.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short009StnkBalikNama.fps),
  0,
);

const short010DurationInFrames = short010BbmListrik2027.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short010BbmListrik2027.fps),
  0,
);

const short011DurationInFrames = short011TanggalMerahJan2027.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short011TanggalMerahJan2027.fps),
  0,
);

const short012DurationInFrames = short012TierListSosis.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short012TierListSosis.fps),
  0,
);

const short013DurationInFrames = short013BahayaSosisUpf.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short013BahayaSosisUpf.fps),
  0,
);

const short014DurationInFrames = short014SampahJogja.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short014SampahJogja.fps),
  0,
);

const short015DurationInFrames = short015PselJogja.beats.reduce(
  (sum, beat) => sum + Math.round(beat.durationSec * short015PselJogja.fps),
  0,
);

const loadShortMetadata: CalculateMetadataFunction<ShortPuppetVideoProps> = async ({
  props,
}) => {
  if (!props.episode.srt || props.episode.srtText !== undefined) {
    return {props};
  }
  try {
    const srtText = await fetchSrtText(staticFile(props.episode.srt));
    return {props: {...props, episode: {...props.episode, srtText}}};
  } catch {
    return {props: {...props, episode: {...props.episode, srtText: ''}}};
  }
};

const loadStoryMetadata: CalculateMetadataFunction<StoryVideoProps> = async ({
  props,
}) => {
  if (!props.episode.srt || props.episode.srtText !== undefined) {
    return {props};
  }
  try {
    const srtText = await fetchSrtText(staticFile(props.episode.srt));
    return {props: {...props, episode: {...props.episode, srtText}}};
  } catch {
    return {props: {...props, episode: {...props.episode, srtText: ''}}};
  }
};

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
        calculateMetadata={loadStoryMetadata}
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
        calculateMetadata={loadStoryMetadata}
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
        calculateMetadata={loadStoryMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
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
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short007DiskonAkhirTahun,
        }}
      />
      <Composition
        id="Short008GempaTrenggalek"
        component={ShortPuppetVideo}
        durationInFrames={short008DurationInFrames}
        fps={short008GempaTrenggalek.fps}
        width={short008GempaTrenggalek.width}
        height={short008GempaTrenggalek.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short008GempaTrenggalek,
        }}
      />
      <Composition
        id="Short009StnkBalikNama"
        component={ShortPuppetVideo}
        durationInFrames={short009DurationInFrames}
        fps={short009StnkBalikNama.fps}
        width={short009StnkBalikNama.width}
        height={short009StnkBalikNama.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short009StnkBalikNama,
        }}
      />
      <Composition
        id="Short010BbmListrik2027"
        component={ShortPuppetVideo}
        durationInFrames={short010DurationInFrames}
        fps={short010BbmListrik2027.fps}
        width={short010BbmListrik2027.width}
        height={short010BbmListrik2027.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short010BbmListrik2027,
        }}
      />
      <Composition
        id="Short011TanggalMerahJan2027"
        component={ShortPuppetVideo}
        durationInFrames={short011DurationInFrames}
        fps={short011TanggalMerahJan2027.fps}
        width={short011TanggalMerahJan2027.width}
        height={short011TanggalMerahJan2027.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short011TanggalMerahJan2027,
        }}
      />
      <Composition
        id="Short012TierListSosis"
        component={ShortPuppetVideo}
        durationInFrames={short012DurationInFrames}
        fps={short012TierListSosis.fps}
        width={short012TierListSosis.width}
        height={short012TierListSosis.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short012TierListSosis,
        }}
      />
      <Composition
        id="Short013BahayaSosisUpf"
        component={ShortPuppetVideo}
        durationInFrames={short013DurationInFrames}
        fps={short013BahayaSosisUpf.fps}
        width={short013BahayaSosisUpf.width}
        height={short013BahayaSosisUpf.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short013BahayaSosisUpf,
        }}
      />
      <Composition
        id="Short014SampahJogja"
        component={ShortPuppetVideo}
        durationInFrames={short014DurationInFrames}
        fps={short014SampahJogja.fps}
        width={short014SampahJogja.width}
        height={short014SampahJogja.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short014SampahJogja,
        }}
      />
      <Composition
        id="Short015PselJogja"
        component={ShortPuppetVideo}
        durationInFrames={short015DurationInFrames}
        fps={short015PselJogja.fps}
        width={short015PselJogja.width}
        height={short015PselJogja.height}
        calculateMetadata={loadShortMetadata}
        defaultProps={{
          episode: short015PselJogja,
        }}
      />
    </>
  );
};
