import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {AccentColor, ComparisonChartData, FinanceCardData} from '../types';

const ACCENT_MAP: Record<AccentColor, string> = {
  gold: '#f5b942',
  emerald: '#34d399',
  crimson: '#f87171',
  sky: '#38bdf8',
};

interface FinanceCardProps {
  card: FinanceCardData;
}

export const FinanceCard: React.FC<FinanceCardProps> = ({card}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: {damping: 16, stiffness: 110},
  });

  const accentColor = ACCENT_MAP[card.accent ?? 'gold'];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 88,
        paddingBottom: 120,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 470,
          padding: '28px 32px',
          borderRadius: 20,
          backgroundColor: 'rgba(11, 14, 22, 0.84)',
          border: `1.5px solid ${accentColor}66`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          backdropFilter: 'blur(12px)',
          transform: `translateY(${interpolate(enter, [0, 1], [32, 0])}px)`,
          opacity: enter,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: 1.6,
            textTransform: 'uppercase',
            color: accentColor,
            marginBottom: 10,
          }}
        >
          {card.label}
        </div>
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: '#f8fafc',
            lineHeight: 1.1,
            marginBottom: card.detail ? 12 : 0,
          }}
        >
          {card.value}
        </div>
        {card.detail ? (
          <div
            style={{
              fontSize: 21,
              color: '#cbd5e1',
              lineHeight: 1.4,
            }}
          >
            {card.detail}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

interface ComparisonChartProps {
  chart: ComparisonChartData;
}

export const ComparisonChart: React.FC<ComparisonChartProps> = ({chart}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 18, stiffness: 105},
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 88,
        paddingBottom: 110,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 580,
          padding: '28px 34px',
          borderRadius: 20,
          backgroundColor: 'rgba(11, 14, 22, 0.86)',
          border: '1.5px solid rgba(255,255,255,0.16)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          transform: `translateY(${interpolate(cardEnter, [0, 1], [32, 0])}px)`,
          opacity: cardEnter,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: '#f8fafc',
            marginBottom: 22,
          }}
        >
          {chart.title}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
          {chart.items.map((item, idx) => {
            const barProgress = spring({
              frame: Math.max(0, frame - 18 - idx * 7),
              fps,
              config: {damping: 20, stiffness: 90},
            });
            const widthPct = Math.max(2, Math.min(100, item.percent)) * barProgress;
            return (
              <div key={item.name}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                    fontSize: 19,
                    color: '#e2e8f0',
                    fontWeight: 600,
                  }}
                >
                  <span>{item.name}</span>
                  <span style={{color: item.color}}>{item.valueLabel}</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 16,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: '100%',
                      borderRadius: 999,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
