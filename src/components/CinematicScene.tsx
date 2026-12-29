import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type {CameraMotion, SceneFraming, SceneTransition} from '../types';

interface CinematicSceneProps {
  image?: string;
  video?: string;
  camera?: CameraMotion;
  framing?: SceneFraming;
  /** Total frame scene ini (sudah termasuk overlap ke shot berikutnya) */
  durationInFrames: number;
  /** Panjang transisi masuk (frame). Shot sebelumnya tetap tampil di bawahnya. */
  transitionFrames?: number;
  transition?: SceneTransition;
  /** Shot pertama fade-in dari hitam, bukan crossfade */
  isFirst?: boolean;
  fallbackGradient?: [string, string];
}

// Titik fokus dijaga di atas agar kepala karakter tidak terpotong saat zoom.
const FRAMING_ORIGIN: Record<SceneFraming, string> = {
  wide: '50% 22%',
  closeup: '44% 14%',
  left: '28% 18%',
  right: '72% 18%',
};

const FRAMING_SCALE_BOOST: Record<SceneFraming, number> = {
  wide: 1.0,
  closeup: 1.11,
  left: 1.06,
  right: 1.06,
};

export const CinematicScene: React.FC<CinematicSceneProps> = ({
  image,
  video,
  camera = 'zoom-in',
  framing = 'wide',
  durationInFrames,
  transitionFrames = 14,
  transition = 'fade',
  isFirst = false,
  fallbackGradient = ['#141821', '#2c2219'],
}) => {
  const frame = useCurrentFrame();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const boost = FRAMING_SCALE_BOOST[framing];
  const origin = FRAMING_ORIGIN[framing];

  let scale = 1.05 * boost;
  let translateX = 0;
  let translateY = 0;

  switch (camera) {
    case 'zoom-in':
      scale = interpolate(progress, [0, 1], [1.02, 1.09]) * boost;
      translateY = interpolate(progress, [0, 1], [6, 0]);
      break;
    case 'zoom-out':
      scale = interpolate(progress, [0, 1], [1.11, 1.03]) * boost;
      translateY = interpolate(progress, [0, 1], [0, 6]);
      break;
    case 'pan-left':
      scale = 1.08 * boost;
      translateX = interpolate(progress, [0, 1], [28, -28]);
      translateY = 2;
      break;
    case 'pan-right':
      scale = 1.08 * boost;
      translateX = interpolate(progress, [0, 1], [-28, 28]);
      translateY = 2;
      break;
  }

  // Transisi masuk: shot ini tampil di atas shot sebelumnya (crossfade / slide / zoom / wipe).
  const enterFrames = isFirst ? Math.max(transitionFrames, 18) : transitionFrames;
  const t = Math.min(1, Math.max(0, frame / Math.max(1, enterFrames)));
  const eased = Easing.out(Easing.cubic)(t);

  let wrapperStyle: React.CSSProperties = {opacity: eased};
  if (!isFirst) {
    switch (transition) {
      case 'slide':
        wrapperStyle = {
          opacity: Math.min(1, eased * 1.5),
          transform: `translateX(${(1 - eased) * 90}px)`,
        };
        break;
      case 'zoom':
        wrapperStyle = {
          opacity: Math.min(1, eased * 1.4),
          transform: `scale(${1 + (1 - eased) * 0.07})`,
        };
        break;
      case 'wipe':
        wrapperStyle = {
          opacity: 1,
          clipPath: `inset(0 ${(1 - eased) * 100}% 0 0)`,
        };
        break;
      default:
        wrapperStyle = {opacity: eased};
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#090b10', ...wrapperStyle}}>
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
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
