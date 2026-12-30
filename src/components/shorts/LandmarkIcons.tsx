import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortLandmarkIcon} from '../../types';

interface LandmarkIconProps {
  name: ShortLandmarkIcon;
  width?: number;
  height?: number;
}

const OUTLINE = '#0f172a';

const LANDMARK_BG: Record<ShortLandmarkIcon, string> = {
  'tugu-jogja': 'linear-gradient(180deg, #0f172a 0%, #1e3a8a 68%, #312e81 100%)',
  malioboro: 'linear-gradient(180deg, #1e1b4b 0%, #3730a3 64%, #7c2d12 100%)',
  merapi: 'linear-gradient(180deg, #1e3a8a 0%, #ea580c 58%, #fde047 100%)',
  'bundaran-hi': 'linear-gradient(180deg, #090624 0%, #1d4ed8 70%, #0f172a 100%)',
  monas: 'linear-gradient(180deg, #0f172a 0%, #1e3a8a 62%, #334155 100%)',
  ancol: 'linear-gradient(180deg, #0369a1 0%, #38bdf8 55%, #0284c7 100%)',
  'kota-tua': 'linear-gradient(180deg, #1e293b 0%, #7c2d12 65%, #f59e0b 100%)',
};

export const LandmarkIcon: React.FC<LandmarkIconProps> = ({
  name,
  width = 300,
  height = 200,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        border: `6px solid ${OUTLINE}`,
        background: LANDMARK_BG[name],
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 6px 0 ${OUTLINE}`,
        flexShrink: 0,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 240 190"
        style={{display: 'block'}}
      >
        {/* ===================== TUGU YOGYAKARTA ===================== */}
        {name === 'tugu-jogja' && (
          <g>
            {/* Subtle golden halo behind Tugu peak */}
            <circle
              cx={120}
              cy={58}
              r={46 + Math.sin(t * 3.5) * 4}
              fill="rgba(253,224,71,0.22)"
            />
            {/* Ambient sparkles */}
            {[
              [52, 42],
              [188, 52],
              [172, 118],
            ].map(([sx, sy], i) => (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={3.5}
                fill="#fef08a"
                opacity={0.5 + 0.5 * Math.sin(t * 4 + i * 1.8)}
              />
            ))}
            {/* Ground road */}
            <rect x={0} y={164} width={240} height={26} fill="#1e293b" />
            <line x1={0} y1={164} x2={240} y2={164} stroke={OUTLINE} strokeWidth={4} />
            {/* Wide stepped pedestal base */}
            <rect x={68} y={150} width={104} height={18} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={4} />
            <rect x={80} y={132} width={80} height={18} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4} />
            {/* Gold decorative band */}
            <rect x={88} y={124} width={64} height={8} fill="#facc15" stroke={OUTLINE} strokeWidth={3} />
            {/* Lower square column */}
            <rect x={96} y={92} width={48} height={32} fill="#ffffff" stroke={OUTLINE} strokeWidth={4} />
            <rect x={108} y={98} width={24} height={18} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
            {/* Gold middle collar */}
            <rect x={90} y={84} width={60} height={9} rx={2} fill="#facc15" stroke={OUTLINE} strokeWidth={3} />
            {/* Upper tapered octagonal/cylindrical shaft */}
            <polygon points="103,84 137,84 130,48 110,48" fill="#ffffff" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            {/* Spiral subtle gold lines */}
            <path d="M107 75 L133 69 M108 63 L131 58" stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
            {/* Golden conical finial (Puncak Tugu) */}
            <rect x={106} y={42} width={28} height={8} rx={2} fill="#facc15" stroke={OUTLINE} strokeWidth={3} />
            <polygon points="109,42 131,42 120,12" fill="#fbbf24" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={120} cy={12} r={5} fill="#fef08a" stroke={OUTLINE} strokeWidth={3} />
          </g>
        )}

        {/* ===================== JALAN MALIOBORO ===================== */}
        {name === 'malioboro' && (
          <g>
            {/* Warm streetlamp glow */}
            <circle
              cx={54}
              cy={50}
              r={36 + Math.sin(t * 3) * 3}
              fill="rgba(253,224,71,0.28)"
            />
            {/* Cobblestone sidewalk bottom */}
            <rect x={0} y={160} width={240} height={30} fill="#334155" />
            <line x1={0} y1={160} x2={240} y2={160} stroke={OUTLINE} strokeWidth={4} />
            {/* Ornate vintage black lamp pole */}
            <rect x={48} y={56} width={12} height={106} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            <rect x={40} y={142} width={28} height={22} rx={3} fill="#0f172a" stroke={OUTLINE} strokeWidth={4} />
            {/* Curved decorative bracket */}
            <path d="M54 88 Q74 88 80 72" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            {/* Globe lamp */}
            <circle cx={54} cy={46} r={17} fill="#fef08a" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={49} cy={40} r={5} fill="#ffffff" />
            <path d="M40 60 H68 L62 68 H46 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
            {/* Iconic Green Malioboro Street Nameplate */}
            <rect x={76} y={70} width={152} height={60} rx={8} fill="#14532d" stroke={OUTLINE} strokeWidth={5} />
            <rect x={82} y={76} width={140} height={48} rx={5} fill="#166534" stroke="#ffffff" strokeWidth={2.5} />
            <text
              x={152}
              y={97}
              textAnchor="middle"
              fontSize={16}
              fontWeight={900}
              fill="#fde047"
              fontFamily="system-ui, sans-serif"
            >
              Jl. Malioboro
            </text>
            {/* Subtle Javanese script decorative bar */}
            <line x1={98} y1={108} x2={206} y2={108} stroke="#ffffff" strokeWidth={2.5} strokeDasharray="8 4 3 4" strokeLinecap="round" />
            <text
              x={152}
              y={119}
              textAnchor="middle"
              fontSize={8.5}
              fontWeight={800}
              fill="#dcfce7"
              fontFamily="system-ui, sans-serif"
              letterSpacing={1.2}
            >
              YOGYAKARTA
            </text>
            {/* Right support pole */}
            <rect x={212} y={130} width={10} height={32} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Small festive lanterns hanging */}
            <circle cx={196} cy={44} r={8} fill="#fb7185" stroke={OUTLINE} strokeWidth={3} />
            <line x1={196} y1={0} x2={196} y2={36} stroke={OUTLINE} strokeWidth={3} />
            <circle cx={162} cy={30} r={7} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
            <line x1={162} y1={0} x2={162} y2={23} stroke={OUTLINE} strokeWidth={3} />
          </g>
        )}

        {/* ===================== GUNUNG MERAPI ===================== */}
        {name === 'merapi' && (
          <g>
            {/* Rising golden sun behind volcano */}
            <circle
              cx={176}
              cy={88}
              r={36}
              fill="#fef08a"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <circle
              cx={176}
              cy={88}
              r={46 + Math.sin(t * 2.5) * 3}
              fill="rgba(254,240,138,0.22)"
            />
            {/* Gentle animated crater smoke puff */}
            {(() => {
              const drift = Math.sin(t * 2.2) * 5;
              const lift = Math.cos(t * 2.0) * 3;
              return (
                <g opacity={0.94}>
                  <circle cx={120 + drift * 0.4} cy={48 + lift} r={14} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.5} />
                  <circle cx={136 + drift} cy={34 + lift * 1.4} r={19} fill="#ffffff" stroke={OUTLINE} strokeWidth={3.5} />
                  <circle cx={158 + drift * 1.3} cy={26 + lift} r={13} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={3} />
                </g>
              );
            })()}
            {/* Back mountain ridge */}
            <polygon points="10,168 68,108 122,168" fill="#1e3a5f" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            {/* Main Gunung Merapi volcanic cone */}
            <polygon
              points="18,172 104,56 136,56 226,172"
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Sunlit right slope */}
            <polygon
              points="124,56 136,56 226,172 146,172"
              fill="#475569"
            />
            {/* Dramatic ridge highlight */}
            <path d="M104 56 L84 128 M120 62 L132 138 M136 56 L176 132" stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
            {/* Green pine forest base (Kaliurang) */}
            <path
              d="M0 156 Q40 144 80 156 T160 154 T240 158 V190 H0 Z"
              fill="#15803d"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {/* Tiny pine silhouettes */}
            {[28, 52, 188, 212].map((px, i) => (
              <polygon
                key={i}
                points={`${px},130 ${px - 10},158 ${px + 10},158`}
                fill="#14532d"
                stroke={OUTLINE}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            ))}
          </g>
        )}

        {/* ===================== BUNDARAN HI ===================== */}
        {name === 'bundaran-hi' && (
          <g>
            {/* Background subtle skyline silhouettes */}
            <rect x={14} y={84} width={34} height={82} fill="#1e293b" opacity={0.75} />
            <rect x={192} y={70} width={36} height={96} fill="#1e293b" opacity={0.75} />
            <rect x={54} y={108} width={22} height={58} fill="#1e293b" opacity={0.6} />
            <rect x={164} y={102} width={22} height={64} fill="#1e293b" opacity={0.6} />
            {/* Fountain water basin */}
            <ellipse cx={120} cy={164} rx={94} ry={20} fill="#38bdf8" stroke={OUTLINE} strokeWidth={4.5} />
            <ellipse cx={120} cy={162} rx={72} ry={12} fill="#0284c7" />
            {/* Animated fountain water arcs */}
            {(() => {
              const spray = Math.sin(t * 7) * 5;
              return (
                <g fill="none" stroke="#e0f2fe" strokeWidth={4} strokeLinecap="round">
                  <path d={`M96 156 Q72 ${118 + spray} 46 158`} />
                  <path d={`M144 156 Q168 ${118 - spray} 194 158`} />
                  <path d={`M106 152 Q88 ${128 - spray * 0.7} 72 158`} strokeWidth={3} />
                  <path d={`M134 152 Q152 ${128 + spray * 0.7} 168 158`} strokeWidth={3} />
                </g>
              );
            })()}
            {/* Tall white pedestal (Monumen Selamat Datang) */}
            <rect x={102} y={136} width={36} height={24} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={4} />
            <rect x={110} y={56} width={20} height={80} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4} />
            {/* Horizontal pedestal stripe accents */}
            <line x1={110} y1={82} x2={130} y2={82} stroke="#94a3b8" strokeWidth={2.5} />
            <line x1={110} y1={110} x2={130} y2={110} stroke="#94a3b8" strokeWidth={2.5} />
            {/* Twin welcoming bronze statue silhouettes raising arms */}
            <g fill="#facc15" stroke={OUTLINE} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round">
              {/* Left figure */}
              <circle cx={112} cy={30} r={4.5} />
              <path d="M112 35 L112 56 M112 40 L99 22 M112 42 L117 48" stroke="#facc15" strokeWidth={4} fill="none" />
              {/* Right figure */}
              <circle cx={128} cy={30} r={4.5} />
              <path d="M128 35 L128 56 M128 40 L141 22 M128 42 L123 48" stroke="#facc15" strokeWidth={4} fill="none" />
              {/* Bouquet wave */}
              <circle cx={142} cy={20} r={3.5} fill="#fb7185" />
            </g>
          </g>
        )}

        {/* ===================== MONAS ===================== */}
        {name === 'monas' && (
          <g>
            {/* Glowing aura around golden flame */}
            <circle
              cx={120}
              cy={28}
              r={26 + Math.sin(t * 6) * 4}
              fill="rgba(251,191,36,0.34)"
            />
            {/* Ground plaza */}
            <rect x={0} y={162} width={240} height={28} fill="#1e293b" />
            <line x1={0} y1={162} x2={240} y2={162} stroke={OUTLINE} strokeWidth={4} />
            {/* Wide stepped base */}
            <rect x={36} y={150} width={168} height={16} rx={3} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={4} />
            {/* Iconic goblet platform (Cawan Monas) */}
            <polygon
              points="76,150 164,150 182,126 58,126"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Vertical white obelisk shaft */}
            <polygon
              points="106,126 134,126 127,48 113,48"
              fill="#ffffff"
              stroke={OUTLINE}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Subtle shading on right half of obelisk */}
            <polygon points="120,126 134,126 127,48 120,48" fill="#e2e8f0" />
            {/* Observation crown */}
            <rect x={106} y={40} width={28} height={9} rx={2} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={4} />
            {/* Golden flame (Lidah Api Emas) */}
            <path
              d="M120 8 C128 18 131 28 125 38 L120 40 L115 38 C109 28 112 18 120 8 Z"
              fill="#fbbf24"
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <path d="M120 15 C124 22 124 28 120 34 C116 28 116 22 120 15 Z" fill="#fef08a" />
          </g>
        )}

        {/* ===================== ANCOL ===================== */}
        {name === 'ancol' && (
          <g>
            {/* Bright sun / sky accent */}
            <circle cx={56} cy={46} r={22} fill="#fde047" stroke={OUTLINE} strokeWidth={4} />
            {/* Iconic Ferris Wheel (Bianglala / Dufan vibe) */}
            <g transform={`translate(148 82)`}>
              {/* Support A-frame legs */}
              <line x1={-32} y1={72} x2={0} y2={0} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
              <line x1={32} y1={72} x2={0} y2={0} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
              {/* Rotating wheel */}
              <g transform={`rotate(${t * 14})`}>
                <circle cx={0} cy={0} r={46} fill="none" stroke="#ffffff" strokeWidth={6} />
                <circle cx={0} cy={0} r={46} fill="none" stroke={OUTLINE} strokeWidth={2.5} />
                {Array.from({length: 8}, (_, i) => {
                  const a = (i / 8) * Math.PI * 2;
                  const gx = Math.cos(a) * 46;
                  const gy = Math.sin(a) * 46;
                  const colors = ['#ef4444', '#fde047', '#22c55e', '#f97316'];
                  return (
                    <g key={i}>
                      <line x1={0} y1={0} x2={gx} y2={gy} stroke="#e2e8f0" strokeWidth={3} />
                      <circle cx={gx} cy={gy} r={7} fill={colors[i % colors.length]} stroke={OUTLINE} strokeWidth={3} />
                    </g>
                  );
                })}
              </g>
              <circle cx={0} cy={0} r={9} fill="#ef4444" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
            {/* Palm tree left */}
            <g>
              <path d="M52 150 Q56 112 72 90" fill="none" stroke="#78350f" strokeWidth={8} strokeLinecap="round" />
              <path d="M72 90 Q46 78 32 94" fill="none" stroke="#16a34a" strokeWidth={9} strokeLinecap="round" />
              <path d="M72 90 Q66 64 46 66" fill="none" stroke="#22c55e" strokeWidth={8} strokeLinecap="round" />
              <path d="M72 90 Q96 72 104 88" fill="none" stroke="#16a34a" strokeWidth={9} strokeLinecap="round" />
            </g>
            {/* Sand beach */}
            <path d="M0 144 Q70 132 140 144 T240 142 V190 H0 Z" fill="#fde68a" stroke={OUTLINE} strokeWidth={4} />
            {/* Animated ocean waves */}
            <path
              d={`M0 ${160 + Math.sin(t * 3) * 3} Q30 ${150 + Math.sin(t * 3) * 3} 60 ${160 + Math.sin(t * 3) * 3} T120 ${160 + Math.sin(t * 3) * 3} T180 ${160 + Math.sin(t * 3) * 3} T240 ${160 + Math.sin(t * 3) * 3} V190 H0 Z`}
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          </g>
        )}

        {/* ===================== KOTA TUA (MUSEUM FATAHILLAH) ===================== */}
        {name === 'kota-tua' && (
          <g>
            {/* Cobblestone plaza */}
            <rect x={0} y={160} width={240} height={30} fill="#475569" />
            <line x1={0} y1={160} x2={240} y2={160} stroke={OUTLINE} strokeWidth={4} />
            {/* Heritage central bell/clock dome tower */}
            <rect x={106} y={32} width={28} height={34} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
            <path d="M104 34 Q120 10 136 34 Z" fill="#334155" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <line x1={120} y1={4} x2={120} y2={18} stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
            <circle cx={120} cy={46} r={7} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
            <line x1={120} y1={46} x2={120} y2={42} stroke={OUTLINE} strokeWidth={2} />
            <line x1={120} y1={46} x2={123} y2={46} stroke={OUTLINE} strokeWidth={2} />
            {/* Terracotta pitched Dutch roof */}
            <polygon points="18,92 48,62 192,62 222,92" fill="#c2410c" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
            {/* Cream colonial main facade */}
            <rect x={28} y={92} width={184} height={68} fill="#fef9c3" stroke={OUTLINE} strokeWidth={4.5} />
            {/* Central white portico pediment */}
            <polygon points="94,92 120,66 146,92" fill="#fde68a" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <rect x={98} y={92} width={44} height={68} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
            {/* Central grand arched doorway */}
            <path d="M109 160 V132 A11 11 0 0 1 131 132 V160 Z" fill="#7c2d12" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Symmetrical shuttered colonial windows */}
            {[42, 68, 152, 178].map((wx) => (
              <g key={wx}>
                <rect x={wx} y={102} width={16} height={22} rx={2} fill="#1e3a5f" stroke={OUTLINE} strokeWidth={3} />
                <rect x={wx} y={132} width={16} height={20} rx={2} fill="#1e3a5f" stroke={OUTLINE} strokeWidth={3} />
              </g>
            ))}
            {/* Central upper window */}
            <rect x={112} y={100} width={16} height={18} rx={2} fill="#1e3a5f" stroke={OUTLINE} strokeWidth={3} />
          </g>
        )}
      </svg>
    </div>
  );
};
