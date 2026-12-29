import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {AccentColor, CalloutData, EndCardData} from '../types';

const CALLOUT_ACCENT: Record<AccentColor, string> = {
  gold: '#f5b942',
  emerald: '#34d399',
  crimson: '#f87171',
  sky: '#38bdf8',
};

const PARTICLES = [
  {x: 12, y: 24, size: 5, speed: 0.25, phase: 0.2},
  {x: 28, y: 62, size: 4, speed: 0.18, phase: 1.4},
  {x: 47, y: 18, size: 6, speed: 0.22, phase: 2.6},
  {x: 68, y: 38, size: 4, speed: 0.15, phase: 3.1},
  {x: 82, y: 22, size: 5, speed: 0.28, phase: 0.9},
  {x: 88, y: 64, size: 3, speed: 0.2, phase: 4.0},
  {x: 18, y: 78, size: 4, speed: 0.16, phase: 5.2},
  {x: 56, y: 72, size: 5, speed: 0.21, phase: 1.8},
];

/**
 * Partikel cahaya halus mengambang agar setiap scene terasa hidup & sinematik.
 */
export const AmbientParticles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {PARTICLES.map((p, idx) => {
        const driftX = Math.sin(t * p.speed + p.phase) * 26;
        const driftY = Math.cos(t * p.speed * 0.8 + p.phase) * 18;
        const pulse = 0.14 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.9 + p.phase));

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: '#fde68a',
              opacity: pulse,
              transform: `translate(${driftX}px, ${driftY}px)`,
              boxShadow: '0 0 14px rgba(253, 230, 138, 0.55)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Sapuan cahaya tipis saat babak baru dimulai (disinkronkan dengan whoosh).
 */
export const ChapterLightSweep: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sweepFrames = Math.round(fps * 0.65);

  if (frame > sweepFrames) {
    return null;
  }

  const progress = frame / sweepFrames;
  const leftPct = interpolate(progress, [0, 1], [-35, 135]);
  const opacity = interpolate(progress, [0, 0.4, 1], [0, 0.24, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          top: -80,
          bottom: -80,
          left: `${leftPct}%`,
          width: 280,
          transform: 'skewX(-18deg)',
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(245,185,66,0.55) 50%, rgba(255,255,255,0) 100%)',
          opacity,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Callout pill ringkas beranimasi di pojok kanan atas untuk menyorot kata kunci tiap scene.
 */
export const CalloutPill: React.FC<{callout: CalloutData; durationInFrames: number}> = ({
  callout,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const accent = CALLOUT_ACCENT[callout.accent ?? 'gold'];

  const enter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 16, stiffness: 150},
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - Math.round(fps * 0.35), durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const pulseScale = 1 + 0.14 * Math.sin((frame / fps) * 4.5);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        paddingTop: 52,
        paddingRight: 72,
        pointerEvents: 'none',
        opacity: Math.min(enter, fadeOut),
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 22px',
          borderRadius: 14,
          backgroundColor: 'rgba(10, 14, 22, 0.78)',
          border: `1.5px solid ${accent}80`,
          boxShadow: `0 12px 32px rgba(0,0,0,0.45)`,
          backdropFilter: 'blur(8px)',
          transform: `translateX(${interpolate(enter, [0, 1], [36, 0])}px)`,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: accent,
            transform: `scale(${pulseScale})`,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span
          style={{
            color: '#f8fafc',
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: 0.3,
          }}
        >
          {callout.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Progress bar tipis di tepi bawah layar (gaya video explainer modern).
 */
export const VideoProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));

  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', pointerEvents: 'none'}}>
      <div
        style={{
          width: '100%',
          height: 6,
          backgroundColor: 'rgba(255,255,255,0.14)',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #f5b942 0%, #34d399 100%)',
            boxShadow: '0 0 10px rgba(245, 185, 66, 0.7)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * Kartu ringkasan penutup (end card) dengan poin muncul bergantian.
 */
export const EndCard: React.FC<{data: EndCardData}> = ({data}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const panelEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 18, stiffness: 110},
  });
  const accents = ['#34d399', '#f5b942', '#38bdf8'];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(6, 9, 16, 0.62)',
        fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 1180,
          padding: '46px 60px',
          borderRadius: 26,
          backgroundColor: 'rgba(11, 14, 22, 0.90)',
          border: '1.5px solid rgba(245, 185, 66, 0.45)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
          opacity: panelEnter,
          transform: `translateY(${interpolate(panelEnter, [0, 1], [36, 0])}px)`,
        }}
      >
        <div
          style={{
            color: '#f5b942',
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          Ringkasan Utama
        </div>
        <div
          style={{
            color: '#f8fafc',
            fontSize: 50,
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: 32,
          }}
        >
          {data.title}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
          {data.points.map((point, idx) => {
            const itemEnter = spring({
              frame: Math.max(0, frame - 18 - idx * 14),
              fps,
              config: {damping: 16, stiffness: 120},
            });
            const accent = accents[idx % accents.length];
            return (
              <div
                key={point}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  opacity: itemEnter,
                  transform: `translateX(${interpolate(itemEnter, [0, 1], [-36, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    backgroundColor: `${accent}26`,
                    border: `2px solid ${accent}`,
                    color: accent,
                    fontSize: 26,
                    fontWeight: 800,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </div>
                <div
                  style={{
                    color: '#e2e8f0',
                    fontSize: 30,
                    fontWeight: 600,
                    lineHeight: 1.32,
                  }}
                >
                  {point}
                </div>
              </div>
            );
          })}
        </div>
        {data.footer ? (
          <div
            style={{
              marginTop: 34,
              paddingTop: 22,
              borderTop: '1px solid rgba(255,255,255,0.12)',
              color: '#cbd5e1',
              fontSize: 24,
              fontWeight: 500,
              opacity: spring({
                frame: Math.max(0, frame - 18 - data.points.length * 14),
                fps,
                config: {damping: 20},
              }),
            }}
          >
            {data.footer}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
