import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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
  sm: {w: 280, h: 200, badgeFont: 22, pad: '4px 13px', border: 6, radius: 26},
  md: {w: 410, h: 295, badgeFont: 28, pad: '5px 16px', border: 8, radius: 32},
  lg: {w: 620, h: 430, badgeFont: 34, pad: '7px 20px', border: 9, radius: 38},
};

const OBJECT_META: Record<
  ShortObjectIcon,
  {
    label: string;
    bg: string;
    badgeBg: string;
    badgeColor: string;
    imageSrc?: string;
    imageFit?: 'contain' | 'cover';
    hideBadge?: boolean;
  }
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
  seismic: {
    label: 'GEMPA',
    bg: 'linear-gradient(180deg, #fef3c7 0%, #fca5a5 55%, #dc2626 100%)',
    badgeBg: '#991b1b',
    badgeColor: '#fde047',
  },
  wave: {
    label: 'LAUT',
    bg: 'linear-gradient(180deg, #e0f2fe 0%, #38bdf8 55%, #0369a1 100%)',
    badgeBg: '#0c4a6e',
    badgeColor: '#e0f2fe',
  },
  phone: {
    label: 'INFO HP',
    bg: 'linear-gradient(180deg, #ecfeff 0%, #a5f3fc 52%, #0f766e 100%)',
    badgeBg: '#0f172a',
    badgeColor: '#34d399',
  },
  'stnk-card': {
    label: 'STNK · KTP',
    bg: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 52%, #0284c7 100%)',
    badgeBg: '#0f172a',
    badgeColor: '#fde047',
  },
  motorcycle: {
    label: 'MOTOR',
    bg: 'linear-gradient(180deg, #fef3c7 0%, #fdba74 58%, #f97316 100%)',
    badgeBg: '#dc2626',
    badgeColor: '#ffffff',
  },
  fuel: {
    label: 'PERTAMINA',
    bg: '#ffffff',
    badgeBg: '#ed1c24',
    badgeColor: '#ffffff',
    imageSrc: 'logos/pertamina.png',
    hideBadge: true,
  },
  electricity: {
    label: 'PLN',
    bg: '#ffffff',
    badgeBg: '#0072bc',
    badgeColor: '#fff200',
    imageSrc: 'logos/pln.png',
    hideBadge: true,
  },
  calendar: {
    label: 'KALENDER',
    bg: 'linear-gradient(180deg, #fee2e2 0%, #fecaca 45%, #fde68a 100%)',
    badgeBg: '#b91c1c',
    badgeColor: '#fef08a',
  },
  sausage: {
    label: 'SOSIS',
    bg: '#0f172a',
    badgeBg: '#991b1b',
    badgeColor: '#fef08a',
    imageSrc: 'img/Sosis-Komposisi/sosis.jpeg',
    imageFit: 'cover',
  },
  trash: {
    label: 'SAMPAH',
    bg: 'linear-gradient(180deg, #dcfce7 0%, #86efac 48%, #334155 100%)',
    badgeBg: '#166534',
    badgeColor: '#fef08a',
  },
  psel: {
    label: 'PSEL',
    bg: '#ffffff',
    badgeBg: '#166534',
    badgeColor: '#ffffff',
    imageSrc: 'img/Sampah-Jogja/PSEL.png',
    hideBadge: true,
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
        boxShadow: `0 10px 0 ${OUTLINE}`,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {meta.imageSrc ? (
        <Img
          src={staticFile(meta.imageSrc)}
          style={
            meta.imageFit === 'cover'
              ? {
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transform: 'scale(1.04)',
                }
              : {
                  width: '88%',
                  height: '88%',
                  objectFit: 'contain',
                  display: 'block',
                  transform: `translateY(${bob * 0.4}px)`,
                }
          }
        />
      ) : (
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

        {/* ===================== GEMPA / SEISMOGRAF ===================== */}
        {name === 'seismic' && (
          <g>
            {/* Pulsing epicenter rings */}
            <circle
              cx={90}
              cy={66}
              r={18 + ((t * 28) % 34)}
              fill="none"
              stroke="#fef08a"
              strokeWidth={4}
              opacity={Math.max(0.15, 1 - ((t * 28) % 34) / 36)}
            />
            <circle
              cx={90}
              cy={66}
              r={14 + (((t * 28) + 17) % 34)}
              fill="none"
              stroke="#ffffff"
              strokeWidth={3.5}
              opacity={Math.max(0.15, 1 - (((t * 28) + 17) % 34) / 36)}
            />
            {/* Seismograph strip */}
            <rect x={22} y={42} width={136} height={50} rx={12} fill="#fffbeb" stroke={OUTLINE} strokeWidth={5} />
            <path
              d={`M30 67 L48 67 L56 ${67 - 16 * Math.abs(Math.sin(t * 7))} L66 ${67 + 19 * Math.abs(Math.cos(t * 8))} L76 ${67 - 21 * Math.abs(Math.sin(t * 9))} L88 ${67 + 18 * Math.abs(Math.sin(t * 7.5))} L98 ${67 - 15 * Math.abs(Math.cos(t * 6.5))} L108 ${67 + 10 * Math.abs(Math.sin(t * 8))} L118 67 L150 67`}
              fill="none"
              stroke="#dc2626"
              strokeWidth={5.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={90} cy={67} r={5} fill="#fde047" stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        )}

        {/* ===================== LAUT / GELOMBANG ===================== */}
        {name === 'wave' && (
          <g>
            {/* Sun/safety dot */}
            <circle cx={142} cy={30} r={12} fill="#fef08a" stroke={OUTLINE} strokeWidth={4} />
            {/* Back wave */}
            <path
              d={`M12 ${66 + Math.sin(t * 3.5) * 4} Q48 ${46 + Math.cos(t * 3.5) * 5} 84 ${66 + Math.sin(t * 3.5) * 4} T168 ${64 + Math.cos(t * 3.5) * 4} L168 122 L12 122 Z`}
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Front wave */}
            <path
              d={`M12 ${82 + Math.cos(t * 4.2) * 4} Q54 ${62 + Math.sin(t * 4.2) * 6} 96 ${82 + Math.cos(t * 4.2) * 4} T168 ${80 + Math.sin(t * 4.2) * 4} L168 122 L12 122 Z`}
              fill="#38bdf8"
              stroke={OUTLINE}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Foam highlights */}
            <path
              d={`M38 ${78 + Math.sin(t * 4.2) * 4} Q54 ${71 + Math.sin(t * 4.2) * 4} 70 ${78 + Math.sin(t * 4.2) * 4}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <path
              d={`M106 ${80 + Math.cos(t * 4.2) * 4} Q122 ${73 + Math.cos(t * 4.2) * 4} 138 ${80 + Math.cos(t * 4.2) * 4}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ===================== INFO HP / PONSEL ===================== */}
        {name === 'phone' && (
          <g transform={`translate(0 ${bob * 0.6})`}>
            {/* Signal arcs */}
            <path d="M126 30 Q140 38 140 52" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={pulse} />
            <path d="M134 22 Q154 34 154 56" fill="none" stroke="#fde047" strokeWidth={3.5} strokeLinecap="round" opacity={pulse * 0.85} />
            {/* Phone body */}
            <rect x={60} y={20} width={60} height={92} rx={12} fill="#0f172a" stroke={OUTLINE} strokeWidth={5} />
            {/* Screen */}
            <rect x={68} y={32} width={44} height={64} rx={6} fill="#ecfdf5" stroke="#1e293b" strokeWidth={2.5} />
            {/* Check badge inside screen */}
            <circle cx={90} cy={58} r={14} fill="#10b981" stroke={OUTLINE} strokeWidth={3.5} />
            <path d="M83 58 L88 63 L98 52" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            {/* Notification lines */}
            <rect x={76} y={78} width={28} height={5} rx={2.5} fill="#0f766e" />
            <rect x={80} y={86} width={20} height={4} rx={2} fill="#64748b" />
            {/* Home indicator */}
            <rect x={81} y={102} width={18} height={4} rx={2} fill="#94a3b8" />
          </g>
        )}

        {/* ===================== KARTU STNK / KTP / BPKB ===================== */}
        {name === 'stnk-card' && (
          <g transform={`translate(0 ${bob * 0.45})`}>
            {/* Back BPKB/KTP card */}
            <rect
              x={22}
              y={34}
              width={118}
              height={74}
              rx={10}
              fill="#fde047"
              stroke={OUTLINE}
              strokeWidth={5}
              transform="rotate(-7 81 71)"
            />
            {/* Front STNK card */}
            <rect x={34} y={40} width={124} height={74} rx={10} fill="#ffffff" stroke={OUTLINE} strokeWidth={5} />
            {/* Blue header stripe */}
            <rect x={39} y={45} width={114} height={16} rx={5} fill="#0284c7" />
            {/* Photo avatar box */}
            <rect x={46} y={68} width={28} height={34} rx={5} fill="#bae6fd" stroke={OUTLINE} strokeWidth={3} />
            <circle cx={60} cy={80} r={6} fill="#0f172a" />
            <path d="M50 98 Q60 88 70 98" fill="#0f172a" />
            {/* Data lines */}
            <rect x={82} y={71} width={60} height={6} rx={3} fill="#0f172a" />
            <rect x={82} y={82} width={48} height={5} rx={2.5} fill="#64748b" />
            <rect x={82} y={92} width={38} height={5} rx={2.5} fill="#94a3b8" />
            {/* Pulsing verification stamp */}
            <g transform={`translate(142 96) scale(${0.92 + pulse * 0.12})`}>
              <circle cx={0} cy={0} r={16} fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />
              <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#ffffff" strokeWidth={4.5} strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* ===================== MOTOR / SKUTER ===================== */}
        {name === 'motorcycle' && (
          <g transform={`translate(0 ${bob * 0.5})`}>
            {/* Road line */}
            <line x1={16} y1={108} x2={164} y2={108} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 10" strokeDashoffset={t * 60} />
            {/* Headlight glow */}
            <polygon points="130,54 168,42 168,72 130,64" fill="#fef08a" opacity={0.45 + pulse * 0.35} />
            {/* Wheels */}
            <g transform="translate(52 88)">
              <circle cx={0} cy={0} r={18} fill="#1e293b" stroke={OUTLINE} strokeWidth={5} />
              <circle cx={0} cy={0} r={7} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
              <line x1={0} y1={-12} x2={0} y2={12} stroke="#94a3b8" strokeWidth={2.5} transform={`rotate(${t * 240})`} />
            </g>
            <g transform="translate(128 88)">
              <circle cx={0} cy={0} r={18} fill="#1e293b" stroke={OUTLINE} strokeWidth={5} />
              <circle cx={0} cy={0} r={7} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
              <line x1={0} y1={-12} x2={0} y2={12} stroke="#94a3b8" strokeWidth={2.5} transform={`rotate(${t * 240})`} />
            </g>
            {/* Scooter body */}
            <path
              d="M42 74 L74 74 L84 82 L114 82 L122 54 L106 44 L106 36 L124 38 L134 58 L132 76 L112 88 L72 88 L46 84 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* Seat */}
            <rect x={44} y={62} width={44} height={13} rx={6} fill="#0f172a" stroke={OUTLINE} strokeWidth={4} />
            {/* Headlight lens */}
            <circle cx={129} cy={58} r={6} fill="#fef08a" stroke={OUTLINE} strokeWidth={3} />
            {/* Handlebar */}
            <line x1={104} y1={40} x2={118} y2={38} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
            {/* Rear tail light */}
            <rect x={38} y={68} width={8} height={8} rx={3} fill="#fde047" stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        )}

        {/* ===================== LOGO PERTAMINA (BBM) ===================== */}
        {name === 'fuel' && (
          <g transform={`translate(0 ${bob * 0.35})`}>
            {/* Subtle glowing backdrop behind emblem */}
            <ellipse cx={90} cy={62} rx={48} ry={34} fill="#f1f5f9" opacity={0.7 + pulse * 0.25} />
            {/* Iconic 3-arrow Pertamina "P" mark */}
            <g transform="translate(90 58) scale(0.95)">
              {/* Blue lower-left arrow */}
              <polygon
                points="-36,24 -10,24 6,-2 -20,-2"
                fill="#006cb7"
                stroke="#ffffff"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {/* Green lower-right arrow */}
              <polygon
                points="-6,24 18,24 38,-6 14,-6"
                fill="#8cc63f"
                stroke="#ffffff"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {/* Red upper arrow */}
              <polygon
                points="-18,-8 12,-8 28,-32 -2,-32"
                fill="#ed1c24"
                stroke="#ffffff"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </g>
            {/* Wordmark */}
            <text
              x={90}
              y={109}
              textAnchor="middle"
              fontSize={22}
              fontWeight={900}
              letterSpacing={0.8}
              fill="#0f172a"
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
            >
              PERTAMINA
            </text>
          </g>
        )}

        {/* ===================== LOGO PLN (LISTRIK) ===================== */}
        {name === 'electricity' && (
          <g transform={`translate(0 ${bob * 0.35})`}>
            {/* Yellow rounded square emblem */}
            <rect
              x={44}
              y={24}
              width={66}
              height={66}
              rx={10}
              fill="#fff200"
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
            {/* 3 Cyan wave lines */}
            <path d="M51 44 Q62 39 77 44 T103 44" fill="none" stroke="#00a2e8" strokeWidth={5} strokeLinecap="round" />
            <path d="M51 57 Q62 52 77 57 T103 57" fill="none" stroke="#00a2e8" strokeWidth={5} strokeLinecap="round" />
            <path d="M51 70 Q62 65 77 70 T103 70" fill="none" stroke="#00a2e8" strokeWidth={5} strokeLinecap="round" />
            {/* Iconic red diagonal lightning bolt */}
            <polygon
              points="86,27 64,57 79,57 68,87 95,50 79,50"
              fill="#ed1c24"
              stroke="#ffffff"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {/* Bold PLN wordmark */}
            <text
              x={140}
              y={70}
              textAnchor="middle"
              fontSize={28}
              fontWeight={900}
              letterSpacing={1}
              fill="#0072bc"
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
            >
              PLN
            </text>
            {/* Bottom caption strip */}
            <text
              x={90}
              y={111}
              textAnchor="middle"
              fontSize={16}
              fontWeight={800}
              letterSpacing={0.6}
              fill="#0369a1"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              LISTRIK NEGARA
            </text>
            {/* Spark dots */}
            <circle cx={154} cy={34} r={5} fill="#facc15" opacity={pulse} stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}

        {/* ===================== KALENDER / TANGGAL MERAH ===================== */}
        {name === 'calendar' && (
          <g transform={`translate(0 ${bob * 0.45})`}>
            {/* Calendar card */}
            <rect x={36} y={28} width={108} height={86} rx={12} fill="#ffffff" stroke={OUTLINE} strokeWidth={5.5} />
            {/* Red top header */}
            <path d="M36 40 A12 12 0 0 1 48 28 H132 A12 12 0 0 1 144 40 V52 H36 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={5.5} strokeLinejoin="round" />
            {/* Binding rings */}
            <rect x={58} y={18} width={10} height={22} rx={5} fill="#fde047" stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={112} y={18} width={10} height={22} rx={5} fill="#fde047" stroke={OUTLINE} strokeWidth={3.5} />
            {/* Grid squares (normal days) */}
            <rect x={48} y={62} width={18} height={16} rx={4} fill="#dc2626" opacity={0.7 + pulse * 0.3} />
            <rect x={72} y={62} width={18} height={16} rx={4} fill="#cbd5e1" />
            <rect x={96} y={62} width={18} height={16} rx={4} fill="#cbd5e1" />
            <rect x={120} y={62} width={14} height={16} rx={4} fill="#facc15" opacity={0.75 + pulse * 0.25} />
            <rect x={48} y={85} width={18} height={16} rx={4} fill="#dc2626" opacity={0.7 + pulse * 0.3} />
            <rect x={72} y={85} width={18} height={16} rx={4} fill="#e2e8f0" />
            <rect x={96} y={85} width={18} height={16} rx={4} fill="#e2e8f0" />
            <rect x={120} y={85} width={14} height={16} rx={4} fill="#e2e8f0" />
          </g>
        )}

        {/* ===================== SOSIS / UPF ===================== */}
        {name === 'sausage' && (
          <g>
            {/* Heat/aroma steam wisps */}
            {[62, 92, 122].map((sx, i) => (
              <path
                key={sx}
                d={`M${sx} ${44 - ((t * 16 + i * 7) % 12)} Q${sx - 6} 34 ${sx} 24`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={0.78}
              />
            ))}
            {/* Tilted comic sausage */}
            <g transform={`translate(90 ${70 + bob * 0.65}) rotate(${-14 + Math.sin(t * 3.5) * 2.5})`}>
              {/* Left & right pinched casing ends */}
              <polygon points="-66,0 -78,-10 -78,10" fill="#b45309" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
              <polygon points="66,0 78,-10 78,10" fill="#b45309" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
              {/* Main sausage body */}
              <rect x={-64} y={-24} width={128} height={48} rx={24} fill="#dc2626" stroke={OUTLINE} strokeWidth={5.5} />
              {/* Gloss highlight */}
              <rect x={-44} y={-16} width={88} height={10} rx={5} fill="#fca5a5" opacity={0.85} />
              {/* Grill / score marks */}
              {[-30, -10, 10, 30].map((gx) => (
                <path
                  key={gx}
                  d={`M${gx - 5} -18 L${gx + 5} 18`}
                  stroke="#7f1d1d"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              ))}
              {/* Subtle belly shade */}
              <rect x={-48} y={10} width={96} height={8} rx={4} fill="#991b1b" opacity={0.55} />
            </g>
            {/* Magnifying alert sparkle */}
            <circle cx={148} cy={36} r={7} fill="#fef08a" opacity={pulse} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        )}

        {/* ===================== SAMPAH / TPS / PSEL ===================== */}
        {name === 'trash' && (
          <g>
            {/* Wavy odor / alert lines */}
            {[72, 94, 116].map((sx, i) => (
              <path
                key={sx}
                d={`M${sx} ${38 - ((t * 16 + i * 6) % 10)} Q${sx - 6} 27 ${sx} 17`}
                fill="none"
                stroke="#facc15"
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={0.85}
              />
            ))}
            {/* Overflowing plastic bags & bottle */}
            <g transform={`translate(0 ${bob * 0.45})`}>
              {/* Blue bottle */}
              <rect x={60} y={36} width={18} height={28} rx={6} fill="#38bdf8" stroke={OUTLINE} strokeWidth={4} transform="rotate(-18 69 50)" />
              {/* Black trash bag */}
              <ellipse cx={106} cy={48} rx={22} ry={16} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.5} />
              {/* Crushed yellow wrapper */}
              <polygon points="78,44 92,34 100,48 84,54" fill="#fde047" stroke={OUTLINE} strokeWidth={3.5} strokeLinejoin="round" />
              {/* Tilted open lid */}
              <g transform={`rotate(${-16 + Math.sin(t * 4) * 3} 52 54)`}>
                <rect x={46} y={44} width={88} height={11} rx={5} fill="#16a34a" stroke={OUTLINE} strokeWidth={4.5} />
                <rect x={80} y={36} width={20} height={10} rx={4} fill="#15803d" stroke={OUTLINE} strokeWidth={4} />
              </g>
              {/* Bin body */}
              <polygon
                points="54,54 126,54 118,112 62,112"
                fill="#22c55e"
                stroke={OUTLINE}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              {/* Vertical bin ridges */}
              <line x1={74} y1={66} x2={76} y2={100} stroke="#14532d" strokeWidth={5} strokeLinecap="round" />
              <line x1={90} y1={66} x2={90} y2={100} stroke="#14532d" strokeWidth={5} strokeLinecap="round" />
              <line x1={106} y1={66} x2={104} y2={100} stroke="#14532d" strokeWidth={5} strokeLinecap="round" />
            </g>
            {/* Warning spark dot */}
            <circle cx={146} cy={42} r={8} fill="#ef4444" opacity={pulse} stroke={OUTLINE} strokeWidth={3} />
          </g>
        )}
      </svg>
      )}

      {!meta.hideBadge && (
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
      )}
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
        gap: size === 'sm' ? 16 : 22,
        flexWrap: 'nowrap',
      }}
    >
      {icons.map((icon, idx) => (
        <ObjectIcon key={`${icon}-${idx}`} name={icon} size={size} />
      ))}
    </div>
  );
};
