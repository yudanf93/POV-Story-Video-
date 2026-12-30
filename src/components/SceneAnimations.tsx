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

const FIREWORK_BURSTS = [
  {xPct: 18, yPct: 24, color: '#f5b942', startOffset: 8, radius: 130, rays: 16},
  {xPct: 78, yPct: 21, color: '#f87171', startOffset: 32, radius: 145, rays: 16},
  {xPct: 48, yPct: 17, color: '#38bdf8', startOffset: 58, radius: 135, rays: 16},
  {xPct: 30, yPct: 34, color: '#34d399', startOffset: 86, radius: 118, rays: 16},
  {xPct: 84, yPct: 35, color: '#e879f9', startOffset: 114, radius: 122, rays: 16},
];

/**
 * Animasi kembang api SVG di area langit atas (aman dari kotak subtitle).
 */
export const FireworksOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const cycle = 95;
  const launchFrames = 14;
  const burstFrames = 56;
  const activeSpan = launchFrames + burstFrames;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{width: '100%', height: '100%'}}
        preserveAspectRatio="xMidYMid slice"
      >
        {FIREWORK_BURSTS.map((b, idx) => {
          if (frame < b.startOffset) {
            return null;
          }
          const local = (frame - b.startOffset) % cycle;
          if (local > activeSpan) {
            return null;
          }

          const cx = (b.xPct / 100) * 1920;
          const cy = (b.yPct / 100) * 1080;

          // Fase 1: garis cahaya naik menuju puncak
          if (local < launchFrames) {
            const p = local / launchFrames;
            const headY = interpolate(p, [0, 1], [cy + 220, cy]);
            const tailY = Math.min(cy + 220, headY + 62);
            const alpha = interpolate(p, [0, 0.2, 1], [0.2, 0.95, 0.7]);
            return (
              <g key={idx} opacity={alpha}>
                <line
                  x1={cx}
                  y1={tailY}
                  x2={cx}
                  y2={headY}
                  stroke={b.color}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <circle cx={cx} cy={headY} r={5} fill="#ffffff" />
              </g>
            );
          }

          // Fase 2: mekar menjadi 16 percikan sinar radial + gravitasi halus
          const bp = (local - launchFrames) / burstFrames;
          const spread = 1 - Math.pow(1 - bp, 3);
          const gravityY = bp * bp * 68;
          const alpha = interpolate(bp, [0, 0.15, 0.72, 1], [1, 1, 0.72, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const coreR = interpolate(bp, [0, 0.18, 1], [28, 16, 2], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <g key={idx} opacity={alpha}>
              <circle cx={cx} cy={cy} r={coreR * 2.2} fill={b.color} opacity={0.28} />
              <circle cx={cx} cy={cy} r={coreR} fill="#ffffff" opacity={0.9} />
              {Array.from({length: b.rays}).map((_, rIdx) => {
                const angle = (rIdx / b.rays) * Math.PI * 2 + (idx % 2) * 0.18;
                const dist = b.radius * spread;
                const innerDist = Math.max(0, dist - (26 - 14 * bp));
                const x1 = cx + Math.cos(angle) * innerDist;
                const y1 = cy + Math.sin(angle) * innerDist + gravityY * 0.65;
                const x2 = cx + Math.cos(angle) * dist;
                const y2 = cy + Math.sin(angle) * dist + gravityY;
                const sparkColor = rIdx % 4 === 0 ? '#ffffff' : b.color;
                return (
                  <g key={rIdx}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={sparkColor}
                      strokeWidth={rIdx % 2 === 0 ? 4.2 : 3}
                      strokeLinecap="round"
                    />
                    <circle cx={x2} cy={y2} r={rIdx % 2 === 0 ? 4 : 2.8} fill="#ffffff" />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Bar animasi tombol Like, Komen, Subscribe, dan Lonceng di atas kotak subtitle.
 */
export const SubscribeCtaOverlay: React.FC<{durationInFrames: number}> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const barEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 16, stiffness: 135},
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const likeAt = 22;
  const commentAt = 58;
  const subAt = 96;
  const bellAt = 130;

  const isLiked = frame >= likeAt;
  const isCommented = frame >= commentAt;
  const isSubscribed = frame >= subAt;
  const isBellActive = frame >= bellAt;

  const bounce = (at: number) => {
    if (frame < at) return 1;
    const p = spring({
      frame: frame - at,
      fps,
      config: {damping: 10, stiffness: 260},
    });
    return 1 + Math.sin(Math.min(1, p) * Math.PI) * 0.14;
  };

  const bellFrames = frame - bellAt;
  const bellAngle =
    bellFrames >= 0 && bellFrames < 30
      ? Math.sin(bellFrames * 1.15) * 18 * (1 - bellFrames / 30)
      : 0;
  const ringProgress = bellFrames >= 0 && bellFrames < 36 ? bellFrames / 36 : 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 195,
        pointerEvents: 'none',
        opacity: Math.min(barEnter, fadeOut),
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 18,
          padding: '16px 26px',
          borderRadius: 22,
          backgroundColor: 'rgba(10, 14, 22, 0.88)',
          border: '1.5px solid rgba(255,255,255,0.14)',
          boxShadow: '0 22px 55px rgba(0,0,0,0.58)',
          backdropFilter: 'blur(10px)',
          transform: `translateY(${interpolate(barEnter, [0, 1], [32, 0])}px)`,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        {/* 1. Like */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 20px',
            borderRadius: 14,
            backgroundColor: isLiked ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.08)',
            border: isLiked ? '1.5px solid #38bdf8' : '1.5px solid rgba(255,255,255,0.14)',
            boxShadow: isLiked ? '0 0 22px rgba(56, 189, 248, 0.4)' : 'none',
            color: isLiked ? '#38bdf8' : '#e2e8f0',
            fontSize: 22,
            fontWeight: 700,
            transform: `scale(${bounce(likeAt)})`,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" fill={isLiked ? 'currentColor' : 'none'} fillOpacity={isLiked ? 0.28 : 0} />
            <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
          </svg>
          <span>Like</span>
        </div>

        {/* 2. Komen */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 20px',
            borderRadius: 14,
            backgroundColor: isCommented ? 'rgba(245, 185, 66, 0.2)' : 'rgba(255,255,255,0.08)',
            border: isCommented ? '1.5px solid #f5b942' : '1.5px solid rgba(255,255,255,0.14)',
            boxShadow: isCommented ? '0 0 22px rgba(245, 185, 66, 0.38)' : 'none',
            color: isCommented ? '#f5b942' : '#e2e8f0',
            fontSize: 22,
            fontWeight: 700,
            transform: `scale(${bounce(commentAt)})`,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill={isCommented ? 'currentColor' : 'none'} fillOpacity={isCommented ? 0.25 : 0} />
          </svg>
          <span>Komen</span>
        </div>

        {/* 3. Subscribe */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: isSubscribed ? '#10b981' : '#ef4444',
            boxShadow: isSubscribed
              ? '0 0 26px rgba(16, 185, 129, 0.48)'
              : '0 8px 22px rgba(239, 68, 68, 0.42)',
            color: '#ffffff',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 0.9,
            transform: `scale(${bounce(subAt)})`,
          }}
        >
          <span>{isSubscribed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</span>
        </div>

        {/* 4. Lonceng */}
        <div
          style={{
            position: 'relative',
            width: 54,
            height: 54,
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: isBellActive ? 'rgba(245, 185, 66, 0.24)' : 'rgba(255,255,255,0.08)',
            border: isBellActive ? '1.5px solid #f5b942' : '1.5px solid rgba(255,255,255,0.14)',
            boxShadow: isBellActive ? '0 0 24px rgba(245, 185, 66, 0.48)' : 'none',
            color: isBellActive ? '#f5b942' : '#e2e8f0',
            transform: `scale(${bounce(bellAt)})`,
          }}
        >
          {ringProgress > 0 ? (
            <div
              style={{
                position: 'absolute',
                inset: -4,
                borderRadius: '50%',
                border: '2.5px solid #f5b942',
                transform: `scale(${1 + ringProgress * 0.75})`,
                opacity: 1 - ringProgress,
              }}
            />
          ) : null}
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill={isBellActive ? 'currentColor' : 'none'}
            fillOpacity={isBellActive ? 0.3 : 0}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{transform: `rotate(${bellAngle}deg)`, transformOrigin: '50% 15%'}}
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
