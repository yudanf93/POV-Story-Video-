import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortTransportIcon} from '../../types';

export type TransportIconSize = 'sm' | 'md' | 'lg';

interface TransportIconProps {
  name: ShortTransportIcon;
  size?: TransportIconSize;
}

interface TransportIconRowProps {
  icons: ShortTransportIcon[];
  size?: TransportIconSize;
  showConnector?: boolean;
}

const OUTLINE = '#0f172a';

const SIZE_MAP: Record<TransportIconSize, {w: number; h: number; badgeFont: number; pad: string; border: number; radius: number}> = {
  sm: {w: 124, h: 90, badgeFont: 15, pad: '2px 8px', border: 5, radius: 18},
  md: {w: 176, h: 126, badgeFont: 22, pad: '3px 13px', border: 6, radius: 22},
  lg: {w: 290, h: 196, badgeFont: 30, pad: '4px 20px', border: 7, radius: 26},
};

const ICON_META: Record<
  ShortTransportIcon,
  {label: string; bg: string; badgeBg: string; badgeColor: string}
> = {
  tj: {
    label: 'TJ',
    bg: 'linear-gradient(180deg, #e0f2fe 0%, #7dd3fc 58%, #0284c7 100%)',
    badgeBg: '#0284c7',
    badgeColor: '#ffffff',
  },
  mrt: {
    label: 'MRT',
    bg: 'linear-gradient(180deg, #dbeafe 0%, #93c5fd 58%, #1d4ed8 100%)',
    badgeBg: '#1d4ed8',
    badgeColor: '#ffffff',
  },
  lrt: {
    label: 'LRT',
    bg: 'linear-gradient(180deg, #fee2e2 0%, #fca5a5 58%, #dc2626 100%)',
    badgeBg: '#dc2626',
    badgeColor: '#ffffff',
  },
};

export const TransportIcon: React.FC<TransportIconProps> = ({name, size = 'md'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spec = SIZE_MAP[size];
  const meta = ICON_META[name];

  const bobY = Math.sin(t * 5.2 + (name === 'mrt' ? 1.2 : name === 'lrt' ? 2.4 : 0)) * 2.5;
  const lampPulse = 0.78 + 0.22 * Math.sin(t * 8);

  return (
    <div
      style={{
        position: 'relative',
        width: spec.w,
        height: spec.h,
        borderRadius: spec.radius,
        border: `${spec.border}px solid ${OUTLINE}`,
        background: meta.bg,
        boxShadow: `0 6px 0 ${OUTLINE}`,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 180 128"
        style={{display: 'block'}}
      >
        {/* ===================== TRANSJAKARTA (TJ) BUS ===================== */}
        {name === 'tj' && (
          <g>
            {/* Subtle asphalt road */}
            <rect x={0} y={102} width={180} height={26} fill="#334155" />
            <line x1={0} y1={102} x2={180} y2={102} stroke={OUTLINE} strokeWidth={4} />
            <line x1={18} y1={115} x2={52} y2={115} stroke="#fde047" strokeWidth={4} strokeLinecap="round" />
            <line x1={82} y1={115} x2={116} y2={115} stroke="#fde047" strokeWidth={4} strokeLinecap="round" />
            <line x1={142} y1={115} x2={170} y2={115} stroke="#fde047" strokeWidth={4} strokeLinecap="round" />

            <g transform={`translate(0 ${bobY})`}>
              {/* Bus body */}
              <rect
                x={20}
                y={22}
                width={140}
                height={72}
                rx={14}
                fill="#ffffff"
                stroke={OUTLINE}
                strokeWidth={5.5}
              />
              {/* Blue lower BRT stripe */}
              <path
                d="M22.5 64 H157.5 V80 A11 11 0 0 1 146.5 91 H33.5 A11 11 0 0 1 22.5 80 Z"
                fill="#0284c7"
              />
              {/* Yellow accent stripe */}
              <rect x={22.5} y={59} width={135} height={7} fill="#facc15" />
              {/* Route display */}
              <rect x={36} y={28} width={64} height={11} rx={4} fill={OUTLINE} />
              <rect x={42} y={31} width={34} height={5} rx={2} fill="#facc15" />
              {/* Windows */}
              <rect x={30} y={42} width={30} height={15} rx={3} fill="#0f172a" />
              <rect x={66} y={42} width={30} height={15} rx={3} fill="#0f172a" />
              <rect x={102} y={42} width={28} height={15} rx={3} fill="#0f172a" />
              {/* Front windshield */}
              <rect x={135} y={32} width={19} height={26} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.5} />
              <line x1={139} y1={36} x2={147} y2={48} stroke="#bae6fd" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
              {/* Headlight */}
              <circle cx={152} cy={78} r={5.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} opacity={lampPulse} />
              {/* Wheels */}
              <circle cx={52} cy={95} r={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={52} cy={95} r={4.5} fill="#cbd5e1" />
              <circle cx={128} cy={95} r={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={128} cy={95} r={4.5} fill="#cbd5e1" />
            </g>
          </g>
        )}

        {/* ===================== MRT JAKARTA ===================== */}
        {name === 'mrt' && (
          <g>
            {/* Elevated viaduct rail */}
            <rect x={0} y={92} width={180} height={14} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
            <rect x={34} y={106} width={22} height={24} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
            <rect x={124} y={106} width={22} height={24} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
            <line x1={0} y1={91} x2={180} y2={91} stroke="#cbd5e1" strokeWidth={3} />

            <g transform={`translate(0 ${bobY * 0.8})`}>
              {/* Sleek aerodynamic MRT carriage */}
              <path
                d="M16 32 Q16 24 26 24 H136 Q156 24 166 56 L168 74 Q168 84 156 84 H24 Q16 84 16 74 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              {/* Signature MRT blue stripe */}
              <path d="M18.5 62 H164.5 L165.5 74 Q165.5 81 156 81 H24 Q18.5 81 18.5 74 Z" fill="#1d4ed8" />
              <rect x={18.5} y={56} width={145} height={6} fill="#0ea5e9" />
              {/* Side windows */}
              <rect x={28} y={36} width={28} height={16} rx={4} fill="#0f172a" />
              <rect x={63} y={36} width={28} height={16} rx={4} fill="#0f172a" />
              <rect x={98} y={36} width={26} height={16} rx={4} fill="#0f172a" />
              {/* Curved front cockpit glass */}
              <path d="M132 32 H144 Q153 34 158 52 H132 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
              <line x1={137} y1={36} x2={147} y2={48} stroke="#93c5fd" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
              {/* Headlight */}
              <ellipse cx={157} cy={70} rx={5.5} ry={4} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} opacity={lampPulse} />
              {/* Bogie wheels */}
              <circle cx={46} cy={87} r={7.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
              <circle cx={128} cy={87} r={7.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
          </g>
        )}

        {/* ===================== LRT JABODEBEK / JAKARTA ===================== */}
        {name === 'lrt' && (
          <g>
            {/* Viaduct track + twin pillars */}
            <rect x={0} y={92} width={180} height={12} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
            <rect x={26} y={104} width={20} height={26} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />
            <rect x={80} y={104} width={20} height={26} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />
            <rect x={134} y={104} width={20} height={26} fill="#94a3b8" stroke={OUTLINE} strokeWidth={4} />

            <g transform={`translate(0 ${bobY * 0.85})`}>
              {/* Silver & crimson LRT carriage */}
              <path
                d="M18 32 Q18 24 28 24 H134 Q152 24 166 54 L167 74 Q167 84 156 84 H26 Q18 84 18 74 Z"
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              {/* Red upper roof & lower band */}
              <path d="M22 26.5 H134 Q142 27 148 33 H21 Z" fill="#dc2626" />
              <path d="M20.5 62 H164 L164.5 74 Q164.5 81 156 81 H26 Q20.5 81 20.5 74 Z" fill="#dc2626" />
              <rect x={20.5} y={56} width={142} height={6} fill="#ef4444" />
              {/* Windows */}
              <rect x={30} y={37} width={26} height={15} rx={3} fill="#0f172a" />
              <rect x={63} y={37} width={26} height={15} rx={3} fill="#0f172a" />
              <rect x={96} y={37} width={26} height={15} rx={3} fill="#0f172a" />
              {/* Front glass */}
              <path d="M129 33 H141 Q150 36 157 52 H129 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
              <line x1={134} y1={37} x2={146} y2={48} stroke="#fca5a5" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
              {/* Headlight */}
              <circle cx={155} cy={71} r={4.8} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} opacity={lampPulse} />
              {/* Bogie wheels */}
              <circle cx={46} cy={87} r={7.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
              <circle cx={126} cy={87} r={7.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
          </g>
        )}
      </svg>

      {/* Bold crisp mode label badge */}
      <div
        style={{
          position: 'absolute',
          top: size === 'sm' ? 6 : 8,
          left: size === 'sm' ? 6 : 8,
          backgroundColor: meta.badgeBg,
          color: meta.badgeColor,
          border: `3.5px solid ${OUTLINE}`,
          borderRadius: 999,
          padding: spec.pad,
          fontSize: spec.badgeFont,
          fontWeight: 900,
          letterSpacing: 1,
          lineHeight: 1.05,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        {meta.label}
      </div>
    </div>
  );
};

export const TransportIconRow: React.FC<TransportIconRowProps> = ({
  icons,
  size = 'md',
  showConnector = true,
}) => {
  if (!icons.length) {
    return null;
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: size === 'sm' ? 10 : 14,
        flexWrap: 'nowrap',
      }}
    >
      {icons.map((icon, i) => (
        <React.Fragment key={`${icon}-${i}`}>
          <TransportIcon name={icon} size={size} />
          {showConnector && i < icons.length - 1 ? (
            <div
              style={{
                width: size === 'sm' ? 34 : 42,
                height: size === 'sm' ? 34 : 42,
                borderRadius: '50%',
                backgroundColor: '#fde047',
                border: `4px solid ${OUTLINE}`,
                boxShadow: `0 4px 0 ${OUTLINE}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: size === 'sm' ? 20 : 24,
                fontWeight: 900,
                color: OUTLINE,
                flexShrink: 0,
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              →
            </div>
          ) : null}
        </React.Fragment>
      ))}
    </div>
  );
};
