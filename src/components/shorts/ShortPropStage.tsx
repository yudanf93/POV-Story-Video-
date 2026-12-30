import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortBeat} from '../../types';
import {LandmarkIcon} from './LandmarkIcons';

interface ShortPropStageProps {
  beat: ShortBeat;
}

const OUTLINE = '#0f172a';

const HeadlineBanner: React.FC<{text: string; sublabel?: string; bg?: string; color?: string}> = ({
  text,
  sublabel,
  bg = '#ffe135',
  color = '#0f172a',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 220, mass: 0.7},
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        transform: `scale(${pop})`,
        marginBottom: 22,
      }}
    >
      <div
        style={{
          backgroundColor: bg,
          color,
          border: `6px solid ${OUTLINE}`,
          boxShadow: `0 10px 0 ${OUTLINE}`,
          borderRadius: 24,
          padding: '14px 36px',
          fontSize: 52,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: 'uppercase',
          textAlign: 'center',
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          lineHeight: 1.08,
          maxWidth: 920,
        }}
      >
        {text}
      </div>
      {sublabel ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: `4px solid ${OUTLINE}`,
            boxShadow: `0 6px 0 ${OUTLINE}`,
            borderRadius: 999,
            padding: '8px 26px',
            fontSize: 30,
            fontWeight: 800,
            fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
            textAlign: 'center',
          }}
        >
          {sublabel}
        </div>
      ) : null}
    </div>
  );
};

export const ShortPropStage: React.FC<ShortPropStageProps> = ({beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const enter = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: {damping: 13, stiffness: 190, mass: 0.8},
  });

  const floatY = Math.sin(t * 3.2) * 8;
  const prop = beat.prop ?? 'none';

  if (prop === 'none' && !beat.headline) {
    return null;
  }

  const bannerColors =
    beat.backdrop === 'alert-red'
      ? {bg: '#fef08a', color: '#7f1d1d'}
      : prop === 'check-badge'
        ? {bg: '#4ade80', color: '#052e16'}
        : prop === 'myth-bust'
          ? {bg: '#f87171', color: '#ffffff'}
          : {bg: '#ffe135', color: '#0f172a'};

  return (
    <div
      style={{
        position: 'absolute',
        top: 168,
        left: 54,
        right: 54,
        height: 740,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        pointerEvents: 'none',
      }}
    >
      {beat.headline ? (
        <HeadlineBanner
          text={beat.headline}
          sublabel={beat.sublabel}
          bg={bannerColors.bg}
          color={bannerColors.color}
        />
      ) : null}

      <div
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${enter}) translateY(${floatY}px)`,
        }}
      >
        {/* SUN + EARTH (Perihelion orbital graphic) */}
        {prop === 'sun-earth' && (
          <svg width={880} height={420} viewBox="0 0 880 420">
            <ellipse
              cx={460}
              cy={215}
              rx={345}
              ry={145}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={7}
              strokeDasharray="18 14"
            />
            {/* Sun */}
            <g transform={`translate(285 215) scale(${1 + Math.sin(t * 4) * 0.04})`}>
              {Array.from({length: 12}, (_, i) => (
                <rect
                  key={i}
                  x={-11}
                  y={-136}
                  width={22}
                  height={32}
                  rx={10}
                  fill="#fde047"
                  stroke={OUTLINE}
                  strokeWidth={5}
                  transform={`rotate(${i * 30 + t * 18})`}
                />
              ))}
              <circle
                cx={0}
                cy={0}
                r={96}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={9}
              />
              <circle cx={-28} cy={-26} r={22} fill="#fef08a" opacity={0.82} />
              <circle cx={-12} cy={18} r={9} fill="#f59e0b" opacity={0.75} />
              <circle cx={34} cy={-6} r={14} fill="#f59e0b" opacity={0.6} />
              <circle cx={24} cy={38} r={7} fill="#f59e0b" opacity={0.65} />
            </g>

            {/* Earth bouncing closer */}
            {(() => {
              const ex = interpolate(Math.sin(t * 2.4), [-1, 1], [635, 580]);
              return (
                <g>
                  <line
                    x1={386}
                    y1={215}
                    x2={ex - 62}
                    y2={215}
                    stroke="#ffe135"
                    strokeWidth={8}
                    strokeDasharray="14 10"
                  />
                  <polygon
                    points={`${ex - 66},200 ${ex - 96},215 ${ex - 66},230`}
                    fill="#ffe135"
                    stroke={OUTLINE}
                    strokeWidth={3}
                  />
                  <circle
                    cx={ex}
                    cy={215}
                    r={58}
                    fill="#2563eb"
                    stroke={OUTLINE}
                    strokeWidth={9}
                  />
                  {/* Simple flat green continents */}
                  <path
                    d={`M${ex - 32} 188 Q${ex - 10} 174 ${ex + 10} 196 Q${ex - 2} 218 ${ex - 28} 212 Z`}
                    fill="#22c55e"
                  />
                  <path
                    d={`M${ex + 12} 218 Q${ex + 38} 206 ${ex + 40} 236 Q${ex + 18} 252 ${ex + 8} 238 Z`}
                    fill="#22c55e"
                  />
                  <rect
                    x={ex - 90}
                    y={285}
                    width={180}
                    height={52}
                    rx={14}
                    fill="#ffffff"
                    stroke={OUTLINE}
                    strokeWidth={6}
                  />
                  <text
                    x={ex}
                    y={320}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={900}
                    fill="#0f172a"
                    fontFamily="system-ui, sans-serif"
                  >
                    147,1 JT KM
                  </text>
                </g>
              );
            })()}
          </svg>
        )}

        {/* THERMOMETER */}
        {prop === 'thermometer' && (
          <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
            <svg width={210} height={410} viewBox="0 0 210 410">
              <rect
                x={65}
                y={26}
                width={80}
                height={270}
                rx={40}
                fill="#ffffff"
                stroke={OUTLINE}
                strokeWidth={10}
              />
              {/* Mercury rising */}
              {(() => {
                const level = interpolate(
                  Math.sin(t * 3.5),
                  [-1, 1],
                  [130, 215],
                );
                return (
                  <rect
                    x={84}
                    y={285 - level}
                    width={42}
                    height={level + 22}
                    rx={21}
                    fill="#ef4444"
                  />
                );
              })()}
              <circle
                cx={105}
                cy={326}
                r={62}
                fill="#ef4444"
                stroke={OUTLINE}
                strokeWidth={10}
              />
              <circle cx={86} cy={306} r={14} fill="#fca5a5" />
            </svg>
            <div
              style={{
                backgroundColor: '#ffffff',
                border: `8px solid ${OUTLINE}`,
                boxShadow: `0 12px 0 ${OUTLINE}`,
                borderRadius: 28,
                padding: '28px 36px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: '#dc2626',
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                PANAS EKSTREM?
              </span>
              <span
                style={{
                  fontSize: 92,
                  fontWeight: 900,
                  color: '#0f172a',
                  lineHeight: 1.05,
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                45°C?
              </span>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#475569',
                  marginTop: 6,
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                BENARKAH?
              </span>
            </div>
          </div>
        )}

        {/* MYTH-BUST STAMP */}
        {prop === 'myth-bust' && (
          <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: `9px solid #dc2626`,
                boxShadow: `0 14px 0 ${OUTLINE}`,
                borderRadius: 32,
                padding: '38px 64px',
                transform: `rotate(${-6 + Math.sin(t * 8) * 1.4}deg) scale(${spring({
                  frame: Math.max(0, frame - 4),
                  fps,
                  config: {damping: 9, stiffness: 260},
                })})`,
              }}
            >
              <div
                style={{
                  fontSize: 112,
                  fontWeight: 900,
                  color: '#dc2626',
                  letterSpacing: 6,
                  lineHeight: 1,
                  fontFamily: 'system-ui, sans-serif',
                  textAlign: 'center',
                }}
              >
                {beat.leftValue ?? 'HOAX!'}
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: '#0f172a',
                  marginTop: 12,
                  textAlign: 'center',
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                {beat.leftLabel ?? 'CEK FAKTANYA!'}
              </div>
            </div>
          </div>
        )}

        {/* BIG STAT CARD */}
        {prop === 'stat-big' && (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: `9px solid ${OUTLINE}`,
              boxShadow: `0 14px 0 ${OUTLINE}`,
              borderRadius: 34,
              padding: '34px 58px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              maxWidth: 860,
            }}
          >
            <div
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: '#2563eb',
                letterSpacing: 2,
                textTransform: 'uppercase',
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              {beat.leftLabel ?? 'SELISIH JARAK'}
            </div>
            <div
              style={{
                fontSize: 126,
                fontWeight: 900,
                color: '#0f172a',
                lineHeight: 1.02,
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              {beat.leftValue ?? '~3%'}
            </div>
            {beat.rightLabel ? (
              <div
                style={{
                  marginTop: 12,
                  backgroundColor: '#fde047',
                  border: `4px solid ${OUTLINE}`,
                  borderRadius: 999,
                  padding: '8px 26px',
                  fontSize: 30,
                  fontWeight: 900,
                  color: '#0f172a',
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                {beat.rightLabel}
              </div>
            ) : null}
          </div>
        )}

        {/* VS COMPARISON CARD */}
        {prop === 'vs-card' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 24,
              width: '100%',
            }}
          >
            <div
              style={{
                flex: 1,
                maxWidth: 390,
                backgroundColor: '#fef3c7',
                border: `8px solid ${OUTLINE}`,
                boxShadow: `0 12px 0 ${OUTLINE}`,
                borderRadius: 28,
                padding: '28px 22px',
                textAlign: 'center',
              }}
            >
              <div style={{fontSize: 28, fontWeight: 900, color: '#b45309', fontFamily: 'system-ui, sans-serif'}}>
                {beat.leftLabel ?? 'TERDEKAT'}
              </div>
              <div style={{fontSize: (beat.leftValue ?? '').length > 7 ? 42 : 56, fontWeight: 900, color: '#0f172a', marginTop: 8, fontFamily: 'system-ui, sans-serif'}}>
                {beat.leftValue ?? '147,1 JT'}
              </div>
              {beat.leftUnit ? (
                <div style={{fontSize: 24, fontWeight: 800, color: '#475569', marginTop: 4, fontFamily: 'system-ui, sans-serif'}}>
                  {beat.leftUnit}
                </div>
              ) : null}
            </div>

            <div
              style={{
                backgroundColor: '#ef4444',
                color: '#ffffff',
                border: `7px solid ${OUTLINE}`,
                width: 88,
                height: 88,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 34,
                fontWeight: 900,
                fontFamily: 'system-ui, sans-serif',
                flexShrink: 0,
              }}
            >
              VS
            </div>

            <div
              style={{
                flex: 1,
                maxWidth: 390,
                backgroundColor: '#dbeafe',
                border: `8px solid ${OUTLINE}`,
                boxShadow: `0 12px 0 ${OUTLINE}`,
                borderRadius: 28,
                padding: '28px 22px',
                textAlign: 'center',
              }}
            >
              <div style={{fontSize: 28, fontWeight: 900, color: '#1d4ed8', fontFamily: 'system-ui, sans-serif'}}>
                {beat.rightLabel ?? 'TERJAUH'}
              </div>
              <div style={{fontSize: (beat.rightValue ?? '').length > 7 ? 42 : 56, fontWeight: 900, color: '#0f172a', marginTop: 8, fontFamily: 'system-ui, sans-serif'}}>
                {beat.rightValue ?? '152,1 JT'}
              </div>
              {beat.rightUnit ? (
                <div style={{fontSize: 24, fontWeight: 800, color: '#475569', marginTop: 4, fontFamily: 'system-ui, sans-serif'}}>
                  {beat.rightUnit}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* METEOR SHOWER */}
        {prop === 'meteor' && (
          <svg width={880} height={420} viewBox="0 0 880 420">
            {[
              {ox: 140, oy: 40, speed: 1.0, len: 220, col: '#fde047'},
              {ox: 420, oy: 10, speed: 1.35, len: 260, col: '#7dd3fc'},
              {ox: 640, oy: 65, speed: 0.9, len: 190, col: '#ffffff'},
            ].map((m, i) => {
              const prog = ((t * m.speed + i * 0.37) % 1);
              const mx = m.ox + prog * 340 - 120;
              const my = m.oy + prog * 280;
              return (
                <g key={i} opacity={interpolate(prog, [0, 0.15, 0.85, 1], [0, 1, 1, 0])}>
                  <line
                    x1={mx - m.len * 0.78}
                    y1={my - m.len * 0.62}
                    x2={mx}
                    y2={my}
                    stroke={m.col}
                    strokeWidth={18}
                    strokeLinecap="round"
                  />
                  <circle cx={mx} cy={my} r={19} fill="#ffffff" stroke={OUTLINE} strokeWidth={5} />
                </g>
              );
            })}
            <rect
              x={105}
              y={295}
              width={670}
              height={88}
              rx={24}
              fill="#0f172a"
              stroke="#fde047"
              strokeWidth={7}
            />
            <text
              x={440}
              y={351}
              textAnchor="middle"
              fontSize={36}
              fontWeight={900}
              fill="#fde047"
              fontFamily="system-ui, sans-serif"
            >
              4 JANUARI · QUADRANTID
            </text>
          </svg>
        )}

        {/* VENUS BRIGHT STAR */}
        {prop === 'venus-star' && (
          <svg width={760} height={410} viewBox="0 0 760 410">
            <g transform={`translate(380 185) scale(${1 + Math.sin(t * 5) * 0.08})`}>
              <circle cx={0} cy={0} r={145} fill="rgba(254, 240, 138, 0.22)" />
              <path
                d="M0 -118 L28 -32 L118 0 L28 32 L0 118 L-28 32 L-118 0 L-28 -32 Z"
                fill="#fef08a"
                stroke={OUTLINE}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={0} r={34} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />
            </g>
            <rect
              x={95}
              y={316}
              width={570}
              height={82}
              rx={22}
              fill="#fef08a"
              stroke={OUTLINE}
              strokeWidth={7}
            />
            <text
              x={380}
              y={369}
              textAnchor="middle"
              fontSize={35}
              fontWeight={900}
              fill="#0f172a"
              fontFamily="system-ui, sans-serif"
            >
              BINTANG KEJORA · TIMUR
            </text>
          </svg>
        )}

        {/* WARNING BADGE */}
        {prop === 'warning-badge' && (
          <svg width={340} height={320} viewBox="0 0 340 320">
            <polygon
              points="170,22 320,288 20,288"
              fill="#facc15"
              stroke={OUTLINE}
              strokeWidth={14}
              strokeLinejoin="round"
            />
            <rect x={152} y={108} width={36} height={106} rx={16} fill={OUTLINE} />
            <circle cx={170} cy={248} r={22} fill={OUTLINE} />
          </svg>
        )}

        {/* CHECK BADGE */}
        {prop === 'check-badge' && (
          <svg width={320} height={320} viewBox="0 0 320 320">
            <circle
              cx={160}
              cy={160}
              r={136}
              fill="#22c55e"
              stroke={OUTLINE}
              strokeWidth={14}
            />
            <path
              d="M94 166 L140 212 L228 112"
              fill="none"
              stroke="#ffffff"
              strokeWidth={28}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* FIREWORKS BURST BADGE (NYE countdown / opener) */}
        {prop === 'fireworks-burst' && (
          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
            {beat.landmark ? <LandmarkIcon name={beat.landmark} width={280} height={186} /> : null}
            <div
              style={{
                backgroundColor: '#fef08a',
                border: `9px solid ${OUTLINE}`,
                boxShadow: `0 14px 0 ${OUTLINE}`,
                borderRadius: 34,
                padding: beat.landmark ? '22px 48px' : '34px 56px',
                textAlign: 'center',
                maxWidth: 880,
                transform: `rotate(${Math.sin(t * 4) * 2}deg) scale(${1 + Math.sin(t * 6) * 0.04})`,
              }}
            >
              <div
                style={{
                  fontSize: beat.landmark
                    ? 56
                    : (beat.leftValue ?? '00:00').length > 7
                      ? 68
                      : 96,
                  fontWeight: 900,
                  color: '#7c2d12',
                  lineHeight: 1.04,
                  letterSpacing: 3,
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                {beat.leftValue ?? '00:00'}
              </div>
              <div
                style={{
                  marginTop: 10,
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  border: `5px solid ${OUTLINE}`,
                  borderRadius: 999,
                  padding: '8px 28px',
                  fontSize: beat.landmark ? 28 : 32,
                  fontWeight: 900,
                  letterSpacing: 1,
                  fontFamily: 'system-ui, sans-serif',
                  display: 'inline-block',
                }}
              >
                {beat.leftLabel ?? 'TAHUN BARU 2027!'}
              </div>
            </div>
          </div>
        )}

        {/* SPOT CARD (Ranked location card for Jogja / Jakarta guides) */}
        {prop === 'spot-card' && (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: `9px solid ${OUTLINE}`,
              boxShadow: `0 14px 0 ${OUTLINE}`,
              borderRadius: 34,
              padding: beat.landmark ? '22px 36px 26px' : '30px 44px',
              width: '100%',
              maxWidth: 890,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: beat.landmark ? 12 : 14,
              boxSizing: 'border-box',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center'}}>
              {beat.spotNumber ? (
                <div
                  style={{
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: `6px solid ${OUTLINE}`,
                    borderRadius: '50%',
                    width: beat.landmark ? 70 : 82,
                    height: beat.landmark ? 70 : 82,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: beat.landmark ? 34 : 38,
                    fontWeight: 900,
                    fontFamily: 'system-ui, sans-serif',
                    flexShrink: 0,
                  }}
                >
                  {beat.spotNumber}
                </div>
              ) : null}
              {beat.spotTag ? (
                <div
                  style={{
                    backgroundColor: '#fde047',
                    color: '#0f172a',
                    border: `5px solid ${OUTLINE}`,
                    borderRadius: 999,
                    padding: '7px 24px',
                    fontSize: 26,
                    fontWeight: 900,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    fontFamily: 'system-ui, sans-serif',
                  }}
                >
                  {beat.spotTag}
                </div>
              ) : null}
            </div>
            {beat.landmark ? (
              <LandmarkIcon name={beat.landmark} width={330} height={220} />
            ) : null}
            <div
              style={{
                fontSize: (beat.leftValue ?? '').length > 16 ? 46 : 58,
                fontWeight: 900,
                color: '#0f172a',
                textAlign: 'center',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                fontFamily: 'system-ui, sans-serif',
                wordBreak: 'break-word',
              }}
            >
              {beat.leftValue ?? 'SPOT WAJIB'}
            </div>
            {beat.leftLabel ? (
              <div
                style={{
                  backgroundColor: '#dbeafe',
                  color: '#1e3a8a',
                  border: `4px solid ${OUTLINE}`,
                  borderRadius: 18,
                  padding: '8px 24px',
                  fontSize: 28,
                  fontWeight: 800,
                  textAlign: 'center',
                  fontFamily: 'system-ui, sans-serif',
                }}
              >
                {beat.leftLabel}
              </div>
            ) : null}
          </div>
        )}

        {/* CTA CARD (Subscribe + Like + Komen) */}
        {prop === 'cta-card' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <div
              style={{
                backgroundColor: '#ef4444',
                color: '#ffffff',
                border: `9px solid ${OUTLINE}`,
                boxShadow: `0 14px 0 ${OUTLINE}`,
                borderRadius: 32,
                padding: '28px 66px',
                fontSize: 64,
                fontWeight: 900,
                letterSpacing: 3,
                fontFamily: 'system-ui, sans-serif',
                transform: `scale(${1 + Math.sin(t * 7) * 0.04})`,
              }}
            >
              ▶ SUBSCRIBE
            </div>
            <div style={{display: 'flex', gap: 22}}>
              {[
                {label: 'LIKE', bg: '#fde047', col: '#0f172a'},
                {label: 'KOMEN', bg: '#ffffff', col: '#0f172a'},
              ].map((btn) => (
                <div
                  key={btn.label}
                  style={{
                    backgroundColor: btn.bg,
                    color: btn.col,
                    border: `7px solid ${OUTLINE}`,
                    boxShadow: `0 9px 0 ${OUTLINE}`,
                    borderRadius: 22,
                    padding: '14px 40px',
                    fontSize: 38,
                    fontWeight: 900,
                    fontFamily: 'system-ui, sans-serif',
                  }}
                >
                  {btn.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
