import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortBackdropTheme, ShortEffectType} from '../../types';

interface ShortBackgroundProps {
  theme: ShortBackdropTheme;
  effect?: ShortEffectType;
}

const THEME_STYLES: Record<
  ShortBackdropTheme,
  {bg: string; floor?: string; accent: string}
> = {
  'sky-day': {
    bg: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 52%, #e0f2fe 100%)',
    floor: '#f1f5f9',
    accent: '#fbbf24',
  },
  'space-sun': {
    bg: 'radial-gradient(circle at 50% 24%, #451a03 0%, #1e1b4b 44%, #090b1a 100%)',
    accent: '#f59e0b',
  },
  'studio-blue': {
    bg: 'linear-gradient(180deg, #0f294a 0%, #1d4ed8 58%, #0c1f3d 100%)',
    floor: '#1e3a8a',
    accent: '#facc15',
  },
  'alert-red': {
    bg: 'radial-gradient(circle at 50% 35%, #ef4444 0%, #991b1b 55%, #450a0a 100%)',
    accent: '#fde047',
  },
  'night-moon': {
    bg: 'linear-gradient(180deg, #020617 0%, #0f172a 48%, #1e293b 82%, #334155 100%)',
    accent: '#fef08a',
  },
  'nye-night': {
    bg: 'linear-gradient(180deg, #090624 0%, #1e1b4b 44%, #312e81 74%, #4c1d95 100%)',
    accent: '#fde047',
  },
  'highway-city': {
    bg: 'linear-gradient(180deg, #0284c7 0%, #bae6fd 58%, #e2e8f0 100%)',
    floor: '#334155',
    accent: '#f59e0b',
  },
  'warm-sunset': {
    bg: 'linear-gradient(180deg, #7c2d12 0%, #ea580c 42%, #fb923c 72%, #fde68a 100%)',
    accent: '#fef9c3',
  },
};

const SPARKLES = [
  {x: 130, y: 260, size: 36, delay: 0},
  {x: 920, y: 310, size: 46, delay: 6},
  {x: 200, y: 740, size: 32, delay: 11},
  {x: 880, y: 790, size: 42, delay: 3},
  {x: 150, y: 1120, size: 28, delay: 15},
  {x: 930, y: 1090, size: 34, delay: 9},
  {x: 540, y: 190, size: 30, delay: 14},
];

const STARS = Array.from({length: 34}, (_, i) => ({
  x: (i * 197 + 61) % 1040 + 20,
  y: (i * 131 + 43) % 1280 + 20,
  r: (i % 3) * 2 + 2.5,
  phase: i * 0.7,
}));

const FIREWORK_BURSTS = [
  {x: 190, y: 310, color: '#fde047', delay: 0, size: 115},
  {x: 880, y: 370, color: '#38bdf8', delay: 11, size: 130},
  {x: 540, y: 245, color: '#fb7185', delay: 20, size: 105},
  {x: 240, y: 780, color: '#a78bfa', delay: 6, size: 95},
  {x: 865, y: 820, color: '#fb923c', delay: 15, size: 105},
];

export const ShortBackground: React.FC<ShortBackgroundProps> = ({
  theme,
  effect = 'none',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spec = THEME_STYLES[theme];

  return (
    <AbsoluteFill style={{background: spec.bg, overflow: 'hidden'}}>
      {/* Comic halftone subtle dots overlay for cohesive 2D vibe */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 2px, transparent 2px)',
          backgroundSize: '42px 42px',
          opacity:
            theme === 'space-sun' || theme === 'night-moon' || theme === 'nye-night'
              ? 0.25
              : 0.45,
        }}
      />

      {/* Theme-specific flat vector background elements */}
      {(theme === 'sky-day' || theme === 'highway-city') && (
        <>
          {[0, 1, 2].map((idx) => {
            const baseX = idx * 420 - 100;
            const drift = ((t * (28 + idx * 9) + baseX) % 1400) - 220;
            const topY = 170 + idx * 145;
            const scale = 0.85 + (idx % 2) * 0.28;
            return (
              <svg
                key={idx}
                width={260 * scale}
                height={110 * scale}
                viewBox="0 0 260 110"
                style={{position: 'absolute', left: drift, top: topY, opacity: 0.92}}
              >
                <path
                  d="M40 90 H220 C242 90 255 72 246 53 C239 39 224 34 210 38 C203 18 182 8 158 14 C144 4 118 8 106 24 C86 18 66 28 60 47 C42 46 28 60 30 76 C31 85 35 90 40 90 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
              </svg>
            );
          })}
          {/* Sunburst rays subtly behind */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -140,
              width: 1500,
              height: 460,
              transform: 'translateX(-50%) perspective(500px) rotateX(62deg)',
              background:
                theme === 'highway-city'
                  ? 'repeating-linear-gradient(90deg, #334155 0px, #334155 80px, #475569 80px, #475569 160px)'
                  : 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)',
              borderTop: '8px solid #0f172a',
            }}
          />
        </>
      )}

      {theme === 'space-sun' && (
        <>
          {/* Orbit rings */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{position: 'absolute', inset: 0}}
          >
            <ellipse
              cx={540}
              cy={540}
              rx={460}
              ry={185}
              fill="none"
              stroke="rgba(253, 224, 71, 0.25)"
              strokeWidth={4}
              strokeDasharray="16 14"
              transform="rotate(-10 540 540)"
            />
            <ellipse
              cx={540}
              cy={540}
              rx={610}
              ry={260}
              fill="none"
              stroke="rgba(147, 197, 253, 0.16)"
              strokeWidth={3}
              strokeDasharray="12 18"
              transform="rotate(-10 540 540)"
            />
          </svg>
          {/* Ambient sun glow top */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 40,
              width: 900,
              height: 900,
              borderRadius: '50%',
              transform: `translateX(-50%) scale(${1 + Math.sin(t * 2) * 0.04})`,
              background:
                'radial-gradient(circle, rgba(251,191,36,0.34) 0%, rgba(234,88,12,0.10) 45%, transparent 72%)',
            }}
          />
        </>
      )}

      {theme === 'studio-blue' && (
        <>
          {/* Rotating crisp sunburst beams */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '44%',
              width: 2400,
              height: 2400,
              transform: `translate(-50%, -50%) rotate(${t * 6}deg)`,
              background:
                'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.06) 0deg 14deg, transparent 14deg 30deg)',
            }}
          />
          {/* Bold geometric accent bands */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 360,
              background: 'linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(2,6,23,0.75) 100%)',
            }}
          />
        </>
      )}

      {theme === 'alert-red' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '45%',
              width: 2400,
              height: 2400,
              transform: `translate(-50%, -50%) rotate(${-t * 14}deg)`,
              background:
                'repeating-conic-gradient(from 0deg, rgba(254,240,138,0.12) 0deg 10deg, transparent 10deg 24deg)',
            }}
          />
        </>
      )}

      {theme === 'warm-sunset' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 320,
              width: 520,
              height: 520,
              borderRadius: '50%',
              transform: `translateX(-50%) scale(${1 + Math.sin(t * 2.5) * 0.03})`,
              background: 'linear-gradient(180deg, #fef08a 0%, #f97316 100%)',
              border: '8px solid rgba(255,255,255,0.35)',
              opacity: 0.55,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 340,
              background: '#431407',
              borderTop: '8px solid #1c0a00',
              opacity: 0.72,
            }}
          />
        </>
      )}

      {/* Stars layer for night/space/nye themes OR explicit stars/fireworks effect */}
      {(theme === 'night-moon' ||
        theme === 'nye-night' ||
        theme === 'space-sun' ||
        effect === 'stars' ||
        effect === 'fireworks') && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {STARS.map((s, idx) => {
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.8 + s.phase));
            return (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#fef9c3"
                opacity={twinkle}
              />
            );
          })}
        </svg>
      )}

      {/* NYE festive skyline silhouette */}
      {theme === 'nye-night' && (
        <svg
          width={1080}
          height={460}
          viewBox="0 0 1080 460"
          style={{position: 'absolute', bottom: 0, left: 0}}
        >
          <path
            d="M0 460 V250 H75 V195 H155 V270 H215 V160 H290 V240 H365 V200 H440 V285 H510 V140 H540 V92 L552 92 V140 H575 V260 H650 V185 H735 V255 H810 V165 H885 V230 H960 V180 H1025 V245 H1080 V460 Z"
            fill="#0b0820"
            stroke="#020617"
            strokeWidth={6}
          />
          {[
            [95, 220], [120, 220], [235, 190], [260, 190], [235, 228],
            [670, 215], [700, 215], [830, 195], [855, 195], [980, 205],
          ].map(([wx, wy], i) => (
            <rect key={i} x={wx} y={wy} width={14} height={22} rx={3} fill="#fde047" opacity={0.72} />
          ))}
        </svg>
      )}

      {/* Effect: Comic animated fireworks bursts */}
      {effect === 'fireworks' && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {FIREWORK_BURSTS.map((fw, idx) => {
            const prog = ((frame + fw.delay * 3) % 45) / 45;
            const r = interpolate(prog, [0, 0.72, 1], [10, fw.size, fw.size * 1.15]);
            const opacity = interpolate(prog, [0, 0.12, 0.72, 1], [0, 1, 0.95, 0]);
            return (
              <g key={idx} transform={`translate(${fw.x} ${fw.y})`} opacity={opacity}>
                {Array.from({length: 12}, (_, i) => {
                  const angle = (i / 12) * Math.PI * 2;
                  const x1 = Math.cos(angle) * (r * 0.28);
                  const y1 = Math.sin(angle) * (r * 0.28);
                  const x2 = Math.cos(angle) * r;
                  const y2 = Math.sin(angle) * r;
                  return (
                    <g key={i}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={fw.color}
                        strokeWidth={9}
                        strokeLinecap="round"
                      />
                      <circle cx={x2} cy={y2} r={7} fill="#ffffff" />
                    </g>
                  );
                })}
                <circle cx={0} cy={0} r={10} fill="#ffffff" opacity={interpolate(prog, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'})} />
              </g>
            );
          })}
        </svg>
      )}

      {/* Night crescent horizon glow */}
      {theme === 'night-moon' && (
        <svg
          width={1080}
          height={420}
          viewBox="0 0 1080 420"
          style={{position: 'absolute', bottom: 0, left: 0}}
        >
          <path
            d="M0 190 Q270 110 540 165 T1080 140 L1080 420 L0 420 Z"
            fill="#0b1120"
            stroke="#020617"
            strokeWidth={6}
          />
          <path
            d="M0 265 Q300 215 620 260 T1080 230 L1080 420 L0 420 Z"
            fill="#020617"
          />
        </svg>
      )}

      {/* Effect: Yellow 4-point + sparkles like @kisahbiru.v2 */}
      {effect === 'sparkles' && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {SPARKLES.map((sp, i) => {
            const cycle = ((frame + sp.delay * 3) % 36) / 36;
            const scale =
              cycle < 0.5
                ? interpolate(cycle, [0, 0.5], [0.2, 1.15])
                : interpolate(cycle, [0.5, 1], [1.15, 0.2]);
            const rot = cycle * 45;
            return (
              <g
                key={i}
                transform={`translate(${sp.x} ${sp.y}) rotate(${rot}) scale(${scale})`}
              >
                <path
                  d={`M0 ${-sp.size} L${sp.size * 0.28} ${-sp.size * 0.28} L${sp.size} 0 L${sp.size * 0.28} ${sp.size * 0.28} L0 ${sp.size} L${-sp.size * 0.28} ${sp.size * 0.28} L${-sp.size} 0 L${-sp.size * 0.28} ${-sp.size * 0.28} Z`}
                  fill="#fde047"
                  stroke="#0f172a"
                  strokeWidth={4}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Effect: Manga shock lines */}
      {effect === 'shock-lines' && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.72 + Math.sin(t * 24) * 0.14,
          }}
        >
          {Array.from({length: 28}, (_, i) => {
            const angle = (i / 28) * Math.PI * 2;
            const jitter = ((i * 19 + Math.floor(frame / 2) * 13) % 90) - 45;
            const r1 = 360 + jitter;
            const r2 = 1180;
            const x1 = 540 + Math.cos(angle) * r1;
            const y1 = 920 + Math.sin(angle) * r1;
            const x2 = 540 + Math.cos(angle) * r2;
            const y2 = 920 + Math.sin(angle) * r2;
            const width = i % 3 === 0 ? 16 : 8;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={theme === 'alert-red' ? '#fef08a' : '#ffffff'}
                strokeWidth={width}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}

      {/* Effect: Wavy heat lines */}
      {effect === 'heat-waves' && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.45}}>
          {[140, 320, 760, 940].map((x, i) => {
            const offset = ((t * 140 + i * 70) % 400);
            const pathD = `M ${x} ${1320 - offset} Q ${x - 28} ${1210 - offset} ${x} ${1100 - offset} T ${x} ${880 - offset} T ${x} ${660 - offset}`;
            return (
              <path
                key={i}
                d={pathD}
                fill="none"
                stroke="#fde047"
                strokeWidth={10}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}

      {/* Vignette edge polish for mobile pop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 45%, transparent 56%, rgba(2,6,23,0.34) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
