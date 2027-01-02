import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {MasBudiPuppet} from '../components/shorts/MasBudiPuppet';
import {ShortBackground} from '../components/shorts/ShortBackground';
import {ShortPropStage} from '../components/shorts/ShortPropStage';
import {WordPopSubtitle} from '../components/shorts/WordPopSubtitle';
import type {ShortBeat, ShortEpisodeData} from '../types';

export type ShortPuppetVideoProps = {
  episode: ShortEpisodeData;
};

const BeatStage: React.FC<{beat: ShortBeat; durationInFrames: number}> = ({
  beat,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const camera = beat.camera ?? 'zoom-in';

  let scale = 1;
  let tx = 0;
  let ty = 0;

  if (camera === 'punch-in') {
    scale = interpolate(frame, [0, 7, durationInFrames], [1.14, 1.0, 1.05], {
      extrapolateRight: 'clamp',
    });
  } else if (camera === 'zoom-in') {
    scale = interpolate(frame, [0, durationInFrames], [1.0, 1.08], {
      extrapolateRight: 'clamp',
    });
  } else if (camera === 'zoom-out') {
    scale = interpolate(frame, [0, durationInFrames], [1.09, 1.0], {
      extrapolateRight: 'clamp',
    });
  } else if (camera === 'pan-up') {
    scale = 1.05;
    ty = interpolate(frame, [0, durationInFrames], [18, -16], {
      extrapolateRight: 'clamp',
    });
  } else if (camera === 'shake') {
    scale = 1.04;
    if (frame < 16) {
      const mag = interpolate(frame, [0, 16], [12, 0], {extrapolateRight: 'clamp'});
      tx = Math.sin(frame * 2.9) * mag;
      ty = Math.cos(frame * 2.4) * (mag * 0.6);
    }
  }

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      <ShortBackground theme={beat.backdrop} effect={beat.effect} />
      <ShortPropStage beat={beat} />
      <MasBudiPuppet
        pose={beat.pose}
        position={beat.characterPosition}
        scale={
          beat.characterScale ??
          (beat.prop === 'product-compare' ? 0.8 : beat.prop === 'news-clip' ? 0.88 : 1)
        }
      />
    </AbsoluteFill>
  );
};

export const ShortPuppetVideo: React.FC<ShortPuppetVideoProps> = ({episode}) => {
  const {fps, durationInFrames: totalFrames} = useVideoConfig();
  const frame = useCurrentFrame();

  const bgmBaseVolume = episode.bgmVolume ?? 0.11;
  const sfxVolume = episode.sfxVolume ?? 0.55;

  const layouts: Array<{beat: ShortBeat; from: number; durationInFrames: number}> = [];
  let cursor = 0;
  for (const beat of episode.beats) {
    const durationInFrames = Math.max(1, Math.round(beat.durationSec * fps));
    layouts.push({beat, from: cursor, durationInFrames});
    cursor += durationInFrames;
  }

  const progressPct = Math.min(100, (frame / Math.max(1, totalFrames - 1)) * 100);

  return (
    <AbsoluteFill style={{backgroundColor: '#020617', overflow: 'hidden'}}>
      {/* Visual Beats */}
      {layouts.map(({beat, from, durationInFrames}) => (
        <Sequence
          key={beat.id}
          name={`Beat: ${beat.id} (${beat.pose})`}
          from={from}
          durationInFrames={durationInFrames}
        >
          <BeatStage beat={beat} durationInFrames={durationInFrames} />
          {!episode.srt && beat.narration ? (
            <WordPopSubtitle
              fallbackText={beat.narration}
              fallbackDurationSec={beat.durationSec}
              highlightWords={episode.highlightWords}
            />
          ) : null}
        </Sequence>
      ))}

      {/* Voiceover */}
      {episode.voiceover ? (
        <Sequence name="Voiceover" from={0} durationInFrames={totalFrames}>
          <Audio src={staticFile(episode.voiceover)} volume={episode.voiceoverVolume ?? 1} />
        </Sequence>
      ) : null}

      {/* Ambient BGM */}
      {episode.bgm ? (
        <Sequence name="BGM" from={0} durationInFrames={totalFrames}>
          <Audio
            src={staticFile(episode.bgm)}
            loop
            volume={(f) => {
              const fadeIn = interpolate(f, [0, Math.round(fps * 0.8)], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const fadeOut = interpolate(
                f,
                [Math.max(0, totalFrames - Math.round(fps * 1.5)), totalFrames],
                [1, 0],
                {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
              );
              return bgmBaseVolume * Math.min(fadeIn, fadeOut);
            }}
          />
        </Sequence>
      ) : null}

      {/* Beat SFX */}
      {layouts.map(({beat, from, durationInFrames}) => {
        if (!beat.sfx || beat.sfx === 'none') return null;
        return (
          <Sequence
            key={`sfx-${beat.id}`}
            name={`SFX: ${beat.sfx} (${beat.id})`}
            from={from}
            durationInFrames={Math.min(Math.round(fps * 1.0), durationInFrames)}
          >
            <Audio src={staticFile(`audio/sfx/${beat.sfx}.wav`)} volume={sfxVolume} />
          </Sequence>
        );
      })}

      {/* Global Word-by-Word Pop Subtitle */}
      {episode.srt || episode.srtText !== undefined ? (
        <WordPopSubtitle
          srtPath={episode.srt}
          srtText={episode.srtText}
          highlightWords={episode.highlightWords}
        />
      ) : null}

      {/* Subtle top-left channel watermark (like @kisahbiru.v2) */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 44,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          fontSize: 30,
          fontWeight: 900,
          color: '#ffffff',
          WebkitTextStroke: '5px #0b0f19',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 10px rgba(0,0,0,0.45)',
          opacity: 0.94,
          pointerEvents: 'none',
        }}
      >
        {episode.handle}
      </div>

      {/* Top thin progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: 'rgba(255,255,255,0.2)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            backgroundColor: '#ffe135',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
