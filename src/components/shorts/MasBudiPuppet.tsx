import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {MasBudiPose} from '../../types';

interface MasBudiPuppetProps {
  pose: MasBudiPose;
  position?: 'center' | 'left' | 'right';
  scale?: number;
}

/**
 * PNG-tuber / Cutout Puppet renderer for Mas Budi's reusable waist-up sprites.
 * Sprites live at: public/characters/main-host/sprites/<pose>.png
 */
export const MasBudiPuppet: React.FC<MasBudiPuppetProps> = ({
  pose,
  position = 'center',
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Snappy squash-and-stretch pose swap pop-in
  const pop = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 260, mass: 0.7},
  });

  // Subtle alive talking bounce & sway
  const talkFreq =
    pose === 'happy'
      ? 11
      : pose === 'explain'
        ? 10
        : pose === 'shocked'
          ? 15
          : pose === 'angry'
            ? 13
            : pose === 'annoyed'
              ? 5
              : 4;
  const talkAmp =
    pose === 'explain'
      ? 7
      : pose === 'happy'
        ? 11
        : pose === 'angry'
          ? 6
          : pose === 'shocked'
            ? 4
            : pose === 'annoyed'
              ? 3
              : 3.5;
  const bobY = Math.abs(Math.sin(t * talkFreq)) * -talkAmp;

  // Pose-specific micro accents
  const shockShakeX =
    (pose === 'shocked' || pose === 'angry') && frame < 14
      ? Math.sin(frame * 2.8) * interpolate(frame, [0, 14], [14, 0], {extrapolateRight: 'clamp'})
      : 0;
  const swayDeg =
    pose === 'thinking'
      ? -2.2 + Math.sin(t * 2.6) * 1.1
      : pose === 'annoyed'
        ? -2.6 + Math.sin(t * 2.2) * 0.9
        : pose === 'angry'
          ? 1.4 + Math.sin(t * 4.5) * 1.1
          : pose === 'happy'
            ? Math.sin(t * 5.2) * 2.4
            : pose === 'pointing'
              ? 1.5 + Math.sin(t * 3) * 0.9
              : Math.sin(t * 2.8) * 1.0;

  const scaleX = interpolate(pop, [0, 0.7, 1], [1.12, 0.96, 1]) * scale;
  const scaleY = interpolate(pop, [0, 0.7, 1], [0.84, 1.06, 1]) * scale;

  const horizontalOffset = position === 'left' ? -135 : position === 'right' ? 135 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: -16,
        left: '50%',
        width: 760,
        height: 760,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        pointerEvents: 'none',
        transform: `translateX(calc(-50% + ${horizontalOffset + shockShakeX}px)) translateY(${bobY}px) rotate(${swayDeg}deg) scale(${scaleX}, ${scaleY})`,
        transformOrigin: 'bottom center',
        filter: 'drop-shadow(0 18px 28px rgba(2, 6, 23, 0.55))',
      }}
    >
      <Img
        src={staticFile(`characters/main-host/sprites/${pose}.png`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          objectPosition: 'bottom center',
        }}
      />
    </div>
  );
};
