import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

interface ChapterBadgeProps {
  chapter?: string;
  title?: string;
}

export const ChapterBadge: React.FC<ChapterBadgeProps> = ({chapter, title}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const opacity = interpolate(frame, [0, Math.round(fps * 0.35)], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        paddingTop: 52,
        paddingLeft: 72,
        pointerEvents: 'none',
        opacity,
        fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      }}
    >
      {chapter ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(11, 14, 22, 0.72)',
            border: '1px solid rgba(245, 185, 66, 0.45)',
            color: '#f5b942',
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 1.2,
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#f5b942',
            }}
          />
          {chapter}
        </div>
      ) : null}
      {title ? (
        <div
          style={{
            marginTop: chapter ? 18 : 0,
            maxWidth: 760,
            color: '#f8fafc',
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.15,
            textShadow: '0 4px 20px rgba(0,0,0,0.8)',
          }}
        >
          {title}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
