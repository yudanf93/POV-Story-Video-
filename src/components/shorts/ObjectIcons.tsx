import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortObjectIcon} from '../../types';

export type ObjectIconSize = 'sm' | 'md' | 'lg';

interface ObjectIconProps {
  name: ShortObjectIcon;
  size?: ObjectIconSize;
}

interface ObjectIconRowProps {
  icons: ShortObjectIcon[];
  size?: ObjectIconSize;
}

const OUTLINE = '#0f172a';

const SIZE_MAP: Record<
  ObjectIconSize,
  {w: number; h: number; badgeFont: number; pad: string; border: number; radius: number}
> = {
  sm: {w: 122, h: 88, badgeFont: 13, pad: '2px 7px', border: 5, radius: 18},
  md: {w: 174, h: 124, badgeFont: 18, pad: '3px 11px', border: 6, radius: 22},
  lg: {w: 280, h: 192, badgeFont: 24, pad: '4px 16px', border: 7, radius: 26},
};

const OBJECT_META: Record<
  ShortObjectIcon,
  {label: string; bg: string; badgeBg: string; badgeColor: string}
> = {
  truck: {
    label: 'TRUK',
    bg: 'linear-gradient(180deg, #ffedd5 0%, #fdba74 58%, #ea580c 100%)',
    badgeBg: '#c2410c',
    badgeColor: '#ffffff',
  },
  train: {
    label: 'KERETA',
    bg: 'linear-gradient(180deg, #e0f2fe 0%, #93c5fd 58%, #1d4ed8 100%)',
    badgeBg: '#ea580c',
    badgeColor: '#ffffff',
  },
  plane: {
    label: 'PESAWAT',
    bg: 'linear-gradient(180deg, #0284c7 0%, #38bdf8 55%, #bae6fd 100%)',
    badgeBg: '#0369a1',
    badgeColor: '#ffffff',
  },
  ship: {
    label: 'KAPAL',
    bg: 'linear-gradient(180deg, #bae6fd 0%, #38bdf8 55%, #0369a1 100%)',
    badgeBg: '#dc2626',
    badgeColor: '#ffffff',
  },
  'car-toll': {
    label: 'TOL',
    bg: 'linear-gradient(180deg, #fef9c3 0%, #fde047 52%, #94a3b8 100%)',
    badgeBg: '#1e293b',
    badgeColor: '#fde047',
  },
  'etle-camera': {
    label: 'ETLE',
    bg: 'linear-gradient(180deg, #fee2e2 0%, #fecaca 55%, #94a3b8 100%)',
    badgeBg: '#dc2626',
    badgeColor: '#ffffff',
  },
  groceries: {
    label: 'SEMBAKO',
    bg: 'linear-gradient(180deg, #fef3c7 0%, #fde68a 58%, #f59e0b 100%)',
    badgeBg: '#15803d',
    badgeColor: '#ffffff',
  },
  money: {
    label: 'UANG',
    bg: 'linear-gradient(180deg, #dcfce7 0%, #86efac 58%, #16a34a 100%)',
    badgeBg: '#14532d',
    badgeColor: '#fde047',
  },
  paylater: {
    label: 'PAYLATER',
    bg: 'linear-gradient(180deg, #f3e8ff 0%, #d8b4fe 55%, #7e22ce 100%)',
    badgeBg: '#dc2626',
    badgeColor: '#ffffff',
  },
  ticket: {
    label: 'TIKET',
    bg: 'linear-gradient(180deg, #312e81 0%, #6d28d9 60%, #a855f7 100%)',
    badgeBg: '#fde047',
    badgeColor: '#0f172a',
  },
  hotel: {
    label: 'HOTEL',
    bg: 'linear-gradient(180deg, #dbeafe 0%, #93c5fd 55%, #1e3a8a 100%)',
    badgeBg: '#f59e0b',
    badgeColor: '#0f172a',
  },
  shopping: {
    label: 'BELANJA',
    bg: 'linear-gradient(180deg, #ffe4e6 0%, #fda4af 55%, #e11d48 100%)',
    badgeBg: '#fde047',
    badgeColor: '#0f172a',
  },
  food: {
    label: 'KULINER',
    bg: 'linear-gradient(180deg, #ffedd5 0%, #fed7aa 58%, #fb923c 100%)',
    badgeBg: '#b91c1c',
    badgeColor: '#ffffff',
  },
  discount: {
    label: 'DISKON',
    bg: 'linear-gradient(180deg, #fee2e2 0%, #facc15 55%, #dc2626 100%)',
    badgeBg: '#fde047',
    badgeColor: '#0f172a',
  },
};

export const ObjectIcon: React.FC<ObjectIconProps> = ({name, size = 'md'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spec = SIZE_MAP[size];
  const meta = OBJECT_META[name];
  const bob = Math.sin(t * 5) * 2.6;
  const pulse = 0.72 + 0.28 * Math.sin(t * 9);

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
      <svg width="100%" height="100%" viewBox="0 0 180 128" style={{display: 'block'}}>
        {/* ===================== TRUK ODOL ===================== */}
        {name === 'truck' && (
          <g>
            <rect x={0} y={102} width={180} height={26} fill="#334155" />
            <line x1={0} y1={102} x2={180} y2={102} stroke={OUTLINE} strokeWidth={4} />
            <line x1={18} y1={115} x2={52} y2={115} stroke="#fde047" strokeWidth={4} strokeLinecap="round" />
            <line x1={88} y1={115} x2={122} y2={115} stroke="#fde047" strokeWidth={4} strokeLinecap="round" />
            <g transform={`translate(0 ${bob * 0.85})`}>
              {/* Tall cargo box (overloaded look) */}
              <rect x={16} y={24} width={96} height={68} rx={7} fill="#0284c7" stroke={OUTLINE} strokeWidth={5} />
              <path d="M22 36 H106 M22 54 H106 M22 72 H106" stroke="#38bdf8" strokeWidth={4} />
              {/* Small overload warning triangle */}
              <polygon points="64,34 80,62 48,62" fill="#facc15" stroke={OUTLINE} strokeWidth={3.5} strokeLinejoin="round" />
              <rect x={62} y={42} width={4} height={11} rx={2} fill={OUTLINE} />
              <circle cx={64} cy={57} r={2.3} fill={OUTLINE} />
              {/* Cab */}
              <path d="M112 48 H144 L160 66 V92 H112 Z" fill="#ea580c" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
              <path d="M120 55 H140 L150 68 H120 Z" fill="#0f172a" />
              <circle cx={154} cy={80} r={4.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} opacity={pulse} />
              {/* Wheels */}
              <circle cx={42} cy={95} r={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={42} cy={95} r={4.5} fill="#cbd5e1" />
              <circle cx={88} cy={95} r={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={88} cy={95} r={4.5} fill="#cbd5e1" />
              <circle cx={138} cy={95} r={12} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              <circle cx={138} cy={95} r={4.5} fill="#cbd5e1" />
            </g>
          </g>
        )}

        {/* ===================== KERETA API KAI ===================== */}
        {name === 'train' && (
          <g>
            <rect x={0} y={96} width={180} height={32} fill="#475569" />
            <line x1={0} y1={96} x2={180} y2={96} stroke="#cbd5e1" strokeWidth={5} />
            {[16, 48, 80, 112, 144].map((x) => (
              <rect key={x} x={x} y={102} width={18} height={7} rx={2} fill="#1e293b" />
            ))}
            <g transform={`translate(0 ${bob * 0.7})`}>
              <path d="M14 38 Q14 28 28 28 H134 Q158 28 168 62 L169 78 Q169 88 156 88 H24 Q14 88 14 78 Z" fill="#f8fafc" stroke={OUTLINE} strokeWidth={5.5} strokeLinejoin="round" />
              <rect x={17} y={62} width={149} height={9} fill="#f97316" />
              <path d="M17 71 H166 V78 Q166 85 156 85 H24 Q17 85 17 78 Z" fill="#1d4ed8" />
              <rect x={28} y={40} width={28} height={16} rx={4} fill="#0f172a" />
              <rect x={63} y={40} width={28} height={16} rx={4} fill="#0f172a" />
              <rect x={98} y={40} width={26} height={16} rx={4} fill="#0f172a" />
              <path d="M131 36 H145 Q154 40 160 57 H131 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
              <circle cx={157} cy={76} r={4.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} opacity={pulse} />
              <circle cx={44} cy={90} r={8} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
              <circle cx={128} cy={90} r={8} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
          </g>
        )}

        {/* ===================== PESAWAT ===================== */}
        {name === 'plane' && (
          <g>
            {/* Moving clouds */}
            <g transform={`translate(${((t * -28) % 210) + 190} 36)`} opacity={0.9}>
              <ellipse cx={0} cy={0} rx={26} ry={11} fill="#ffffff" />
              <ellipse cx={16} cy={-6} rx={16} ry={10} fill="#ffffff" />
            </g>
            <g transform={`translate(${((t * -20) % 210) + 120} 98)`} opacity={0.85}>
              <ellipse cx={0} cy={0} rx={30} ry={12} fill="#e0f2fe" />
              <ellipse cx={-16} cy={-6} rx={16} ry={10} fill="#e0f2fe" />
            </g>
            <g transform={`translate(90 ${64 + bob * 1.4}) rotate(-10)`}>
              {/* Tail fin */}
              <polygon points="-58,-4 -40,-34 -26,-34 -34,-4" fill="#1d4ed8" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
              {/* Lower wing */}
              <polygon points="-8,8 28,8 -10,34 -24,34" fill="#93c5fd" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
              {/* Fuselage */}
              <path d="M-64 0 Q-64 -14 -44 -14 H42 Q66 -12 72 0 Q66 14 42 14 H-44 Q-64 14 -64 0 Z" fill="#ffffff" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
              {/* Cockpit & windows */}
              <path d="M40 -10 H52 Q60 -8 64 -2 H40 Z" fill="#0f172a" />
              {[-28, -14, 0, 14, 28].map((wx) => (
                <circle key={wx} cx={wx} cy={-2} r={3.5} fill="#0f172a" />
              ))}
              {/* Front wing accent */}
              <polygon points="-14,-8 12,-8 -14,-28 -26,-28" fill="#0284c7" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            </g>
          </g>
        )}

        {/* ===================== KAPAL PELNI ===================== */}
        {name === 'ship' && (
          <g>
            <g transform={`translate(0 ${bob * 0.9}) rotate(${Math.sin(t * 2.8) * 2} 90 78)`}>
              {/* Funnel */}
              <rect x={68} y={24} width={24} height={26} rx={4} fill="#dc2626" stroke={OUTLINE} strokeWidth={4.5} />
              <rect x={68} y={32} width={24} height={7} fill="#facc15" />
              {/* Upper deck */}
              <rect x={42} y={48} width={96} height={26} rx={6} fill="#ffffff" stroke={OUTLINE} strokeWidth={4.5} />
              {[52, 70, 88, 106, 122].map((wx) => (
                <rect key={wx} x={wx} y={56} width={10} height={8} rx={2} fill="#0f172a" />
              ))}
              {/* Hull */}
              <polygon points="18,74 162,74 144,102 32,102" fill="#dc2626" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
              <polygon points="24,74 156,74 152,83 27,83" fill="#ffffff" />
            </g>
            {/* Animated ocean waves */}
            <path
              d={`M0 ${100 + Math.sin(t * 4) * 3} Q24 ${92 + Math.sin(t * 4) * 3} 48 ${100 + Math.sin(t * 4) * 3} T96 ${100 + Math.sin(t * 4) * 3} T144 ${100 + Math.sin(t * 4) * 3} T180 ${100 + Math.sin(t * 4) * 3} V128 H0 Z`}
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          </g>
        )}

        {/* ===================== GERBANG TOL / MOBIL ===================== */}
        {name === 'car-toll' && (
          <g>
            <rect x={0} y={102} width={180} height={26} fill="#334155" />
            <line x1={0} y1={102} x2={180} y2={102} stroke={OUTLINE} strokeWidth={4} />
            {/* Toll gate booth & barrier */}
            <rect x={126} y={40} width={32} height={62} rx={4} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={132} y={48} width={20} height={22} rx={3} fill="#0f172a" />
            <g transform={`rotate(${interpolateAngle(t)} 126 74)`}>
              <rect x={68} y={69} width={58} height={9} rx={4} fill="#facc15" stroke={OUTLINE} strokeWidth={3.5} />
            </g>
            {/* Car */}
            <g transform={`translate(${Math.sin(t * 3) * 4} ${bob * 0.6})`}>
              <path d="M22 76 L34 56 H76 L92 76 V94 H22 Z" fill="#0284c7" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
              <path d="M38 62 H72 L81 74 H31 Z" fill="#bae6fd" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={38} cy={95} r={11} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
              <circle cx={78} cy={95} r={11} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
            </g>
          </g>
        )}

        {/* ===================== KAMERA ETLE ===================== */}
        {name === 'etle-camera' && (
          <g>
            {/* Pole */}
            <rect x={36} y={22} width={14} height={106} fill="#475569" stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={36} y={32} width={52} height={12} rx={4} fill="#64748b" stroke={OUTLINE} strokeWidth={4} />
            {/* Camera housing */}
            <g transform="rotate(14 102 52)">
              <rect x={76} y={32} width={66} height={36} rx={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={5} />
              <circle cx={128} cy={50} r={11} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={128} cy={50} r={5} fill="#38bdf8" />
              <circle cx={88} cy={44} r={4.5} fill="#ef4444" opacity={pulse} />
            </g>
            {/* Flashing capture cone */}
            <polygon
              points="134,58 176,94 128,120"
              fill="#fde047"
              opacity={0.28 + 0.35 * Math.max(0, Math.sin(t * 7))}
            />
            <polygon
              points="146,86 151,98 164,100 154,108 156,120 146,113 135,120 138,108 128,100 141,98"
              fill="#facc15"
              stroke={OUTLINE}
              strokeWidth={3}
              opacity={Math.max(0.25, Math.sin(t * 7))}
            />
          </g>
        )}

        {/* ===================== SEMBAKO ===================== */}
        {name === 'groceries' && (
          <g transform={`translate(0 ${bob * 0.7})`}>
            {/* Rice sack */}
            <rect x={34} y={30} width={52} height={54} rx={12} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4.5} />
            <text x={60} y={62} textAnchor="middle" fontSize={14} fontWeight={900} fill="#15803d" fontFamily="system-ui, sans-serif">
              BERAS
            </text>
            {/* Cooking oil bottle */}
            <rect x={100} y={34} width={34} height={50} rx={8} fill="#fde047" stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={109} y={22} width={16} height={14} rx={3} fill="#ef4444" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Basket */}
            <polygon points="24,68 156,68 142,108 38,108" fill="#16a34a" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
            <line x1={48} y1={68} x2={56} y2={108} stroke="#14532d" strokeWidth={4} />
            <line x1={90} y1={68} x2={90} y2={108} stroke="#14532d" strokeWidth={4} />
            <line x1={132} y1={68} x2={124} y2={108} stroke="#14532d" strokeWidth={4} />
          </g>
        )}

        {/* ===================== UANG ===================== */}
        {name === 'money' && (
          <g transform={`translate(0 ${bob * 0.8})`}>
            {/* Banknotes stack */}
            <rect x={28} y={56} width={112} height={46} rx={10} fill="#15803d" stroke={OUTLINE} strokeWidth={5} />
            <rect x={24} y={44} width={112} height={46} rx={10} fill="#22c55e" stroke={OUTLINE} strokeWidth={5} />
            <circle cx={80} cy={67} r={14} fill="#dcfce7" stroke={OUTLINE} strokeWidth={3.5} />
            <text x={80} y={73} textAnchor="middle" fontSize={16} fontWeight={900} fill="#14532d" fontFamily="system-ui, sans-serif">
              Rp
            </text>
            {/* Gold coins */}
            <circle cx={142} cy={46} r={20} fill="#facc15" stroke={OUTLINE} strokeWidth={4.5} transform={`translate(0 ${Math.sin(t * 6) * 3})`} />
            <text x={142} y={52 + Math.sin(t * 6) * 3} textAnchor="middle" fontSize={18} fontWeight={900} fill="#854d0e" fontFamily="system-ui, sans-serif">
              $
            </text>
          </g>
        )}

        {/* ===================== PAYLATER ===================== */}
        {name === 'paylater' && (
          <g transform={`translate(90 ${66 + bob * 0.8}) rotate(${Math.sin(t * 3.5) * 4})`}>
            <rect x={-64} y={-38} width={128} height={78} rx={14} fill="#7e22ce" stroke={OUTLINE} strokeWidth={5.5} />
            <rect x={-61} y={-20} width={122} height={15} fill="#0f172a" />
            <rect x={-48} y={4} width={24} height={18} rx={4} fill="#fde047" stroke={OUTLINE} strokeWidth={3} />
            <rect x={-14} y={10} width={52} height={8} rx={4} fill="#f3e8ff" opacity={0.85} />
            {/* Alert clock badge */}
            <circle cx={46} cy={-30} r={20} fill="#ef4444" stroke={OUTLINE} strokeWidth={4.5} opacity={pulse} />
            <text x={46} y={-22} textAnchor="middle" fontSize={22} fontWeight={900} fill="#ffffff" fontFamily="system-ui, sans-serif">
              !
            </text>
          </g>
        )}

        {/* ===================== TIKET KONSER ===================== */}
        {name === 'ticket' && (
          <g transform={`translate(90 ${66 + bob * 0.8}) rotate(${Math.sin(t * 3) * 3 - 4})`}>
            <path
              d="M-66 -32 H66 V-12 A12 12 0 0 0 66 12 V32 H-66 V12 A12 12 0 0 0 -66 -12 Z"
              fill="#fde047"
              stroke={OUTLINE}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <line x1={26} y1={-30} x2={26} y2={30} stroke={OUTLINE} strokeWidth={3.5} strokeDasharray="6 6" />
            <polygon
              points="-24,-18 -18,-6 -5,-4 -14,5 -12,18 -24,11 -36,18 -34,5 -43,-4 -30,-6"
              fill="#7c3aed"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <rect x={36} y={-12} width={18} height={24} rx={3} fill="#0f172a" />
          </g>
        )}

        {/* ===================== HOTEL / KOS ===================== */}
        {name === 'hotel' && (
          <g>
            <rect x={0} y={108} width={180} height={20} fill="#1e293b" />
            <rect x={44} y={24} width={92} height={84} rx={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={5} />
            <rect x={54} y={16} width={72} height={14} rx={4} fill="#f59e0b" stroke={OUTLINE} strokeWidth={4} />
            {[
              [58, 38],
              [84, 38],
              [110, 38],
              [58, 58],
              [84, 58],
              [110, 58],
              [58, 78],
              [110, 78],
            ].map(([wx, wy], i) => (
              <rect
                key={i}
                x={wx}
                y={wy}
                width={14}
                height={12}
                rx={2}
                fill={i % 2 === 0 ? '#fde047' : '#38bdf8'}
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
            ))}
            <rect x={80} y={84} width={20} height={24} rx={3} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.5} />
          </g>
        )}

        {/* ===================== TAS BELANJA / DISKON ===================== */}
        {name === 'shopping' && (
          <g transform={`translate(90 ${68 + bob * 0.7}) rotate(${Math.sin(t * 4) * 3})`}>
            <path d="M-24 -26 C-24 -52 24 -52 24 -26" fill="none" stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
            <polygon points="-48,-28 48,-28 56,40 -56,40" fill="#e11d48" stroke={OUTLINE} strokeWidth={5.5} strokeLinejoin="round" />
            <circle cx={0} cy={8} r={24} fill="#fde047" stroke={OUTLINE} strokeWidth={4.5} />
            <text x={0} y={17} textAnchor="middle" fontSize={26} fontWeight={900} fill={OUTLINE} fontFamily="system-ui, sans-serif">
              %
            </text>
          </g>
        )}

        {/* ===================== KULINER / MAKAN ===================== */}
        {name === 'food' && (
          <g transform={`translate(0 ${bob * 0.5})`}>
            {/* Steam lines */}
            {[72, 90, 108].map((sx, i) => (
              <path
                key={sx}
                d={`M${sx} ${46 - ((t * 18 + i * 8) % 14)} Q${sx - 6} 34 ${sx} 22`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.85}
              />
            ))}
            {/* Chopsticks */}
            <line x1={116} y1={24} x2={148} y2={62} stroke="#78350f" strokeWidth={6} strokeLinecap="round" />
            <line x1={126} y1={20} x2={156} y2={58} stroke="#92400e" strokeWidth={5} strokeLinecap="round" />
            {/* Bowl */}
            <ellipse cx={90} cy={64} rx={52} ry={14} fill="#fde047" stroke={OUTLINE} strokeWidth={4.5} />
            <path d="M36 64 C36 106 144 106 144 64 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={5.5} strokeLinejoin="round" />
            <rect x={68} y={98} width={44} height={10} rx={4} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={4} />
          </g>
        )}

        {/* ===================== DISKON / PROMO ===================== */}
        {name === 'discount' && (
          <g>
            {/* Rotating starburst behind tag */}
            <g transform={`translate(90 66) rotate(${t * 24})`}>
              <polygon
                points="0,-54 14,-22 48,-32 26,0 50,28 16,22 2,54 -14,22 -48,30 -26,0 -50,-28 -16,-22"
                fill="#ef4444"
                stroke={OUTLINE}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            </g>
            {/* Swinging price tag */}
            <g transform={`translate(90 ${68 + bob * 0.5}) rotate(${Math.sin(t * 4.5) * 6 - 8})`}>
              <path
                d="M-42 -26 H18 L44 0 L18 26 H-42 Z"
                fill="#fef08a"
                stroke={OUTLINE}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <circle cx={26} cy={0} r={6} fill="#ffffff" stroke={OUTLINE} strokeWidth={3.5} />
              <text
                x={-12}
                y={12}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#b91c1c"
                fontFamily="system-ui, sans-serif"
              >
                %
              </text>
            </g>
            {/* Sparkle */}
            <circle cx={148} cy={30} r={7} fill="#ffffff" opacity={pulse} stroke={OUTLINE} strokeWidth={2.5} />
            <circle cx={34} cy={98} r={6} fill="#fde047" opacity={pulse} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        )}
      </svg>

      <div
        style={{
          position: 'absolute',
          top: size === 'sm' ? 5 : 7,
          left: size === 'sm' ? 5 : 7,
          backgroundColor: meta.badgeBg,
          color: meta.badgeColor,
          border: `3.5px solid ${OUTLINE}`,
          borderRadius: 999,
          padding: spec.pad,
          fontSize: spec.badgeFont,
          fontWeight: 900,
          letterSpacing: 0.8,
          lineHeight: 1.05,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        {meta.label}
      </div>
    </div>
  );
};

function interpolateAngle(t: number): number {
  const wave = Math.sin(t * 2.5);
  return wave > 0 ? wave * 42 : 0;
}

export const ObjectIconRow: React.FC<ObjectIconRowProps> = ({icons, size = 'md'}) => {
  if (!icons.length) {
    return null;
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: size === 'sm' ? 12 : 16,
        flexWrap: 'nowrap',
      }}
    >
      {icons.map((icon, idx) => (
        <ObjectIcon key={`${icon}-${idx}`} name={icon} size={size} />
      ))}
    </div>
  );
};
