import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {CameraMotion, SceneFraming} from '../types';

interface CinematicSceneProps {
  image?: string;
  video?: string;
  camera?: CameraMotion;
  framing?: SceneFraming;
  durationInFrames: number;
  fallbackGradient?: [string, string];
}

const FRAMING_ORIGIN: Record<SceneFraming, string> = {
  wide: 'center center',
  closeup: '42% 36%',
  left: '28% 45%',
  right: '72% 45%',
};

const FRAMING_SCALE_BOOST: Record<SceneFraming, number> = {
  wide: 1.0,
  closeup: 1.24,
  left: 1.16,
  right: 1.16,
};

export const CinematicScene: React.FC<CinematicSceneProps> = ({
  image,
  video,
  camera = 'zoom-in',
  framing = 'wide',
  durationInFrames,
  fallbackGradient = ['#141821', '#2c2219'],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const boost = FRAMING_SCALE_BOOST[framing];
  const origin = FRAMING_ORIGIN[framing];

  let scale = 1.05 * boost;
  let translateX = 0;

  switch (camera) {
    case 'zoom-in':
      scale = interpolate(progress, [0, 1], [1.02, 1.11]) * boost;
      break;
    case 'zoom-out':
      scale = interpolate(progress, [0, 1], [1.13, 1.03]) * boost;
      break;
    case 'pan-left':
      scale = 1.1 * boost;
      translateX = interpolate(progress, [0, 1], [32, -32]);
      break;
    case 'pan-right':
      scale = 1.1 * boost;
      translateX = interpolate(progress, [0, 1], [-32, 32]);
      break;
  }

  // Soft fade in/out for smooth transitions between 10s shots
  const fadeFrames = Math.min(Math.round(fps * 0.35), Math.floor(durationInFrames / 5));
  const opacity = interpolate(
    frame,
    [0, fadeFrames, durationInFrames - fadeFrames, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#090b10', opacity}}>
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          transform: `scale(${scale}) translateX(${translateX}px)`,
          transformOrigin: origin,
        }}
      >
        {video ? (
          <OffthreadVideo
            src={staticFile(video)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.06) saturate(0.95)',
            }}
          />
        ) : image ? (
          <Img
            src={staticFile(image)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.06) saturate(0.95)',
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: `radial-gradient(circle at 30% 35%, ${fallbackGradient[1]} 0%, ${fallbackGradient[0]} 65%, #07080d 100%)`,
            }}
          />
        )}
      </AbsoluteFill>

      {/* Atmospheric vignette + dark bottom gradient for readable subtitles */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.58) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.82) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
