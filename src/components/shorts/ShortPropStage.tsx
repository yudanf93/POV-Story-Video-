import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ShortBeat, ShortObjectIcon} from '../../types';
import {LandmarkIcon} from './LandmarkIcons';
import {ObjectIconRow} from './ObjectIcons';
import {TransportIconRow} from './TransportIcons';
import {
  detectBeatTrend,
  detectObjectIcons,
  type DetectedTrend,
} from '../../utils/shortVisualRules';

interface ShortPropStageProps {
  beat: ShortBeat;
}

const OUTLINE = '#0f172a';

const TREND_PALETTE = {
  green: {
    main: '#16a34a',
    bar: '#22c55e',
    barLight: '#86efac',
    area: 'rgba(34, 197, 94, 0.22)',
    pillBg: '#dcfce7',
    pillText: '#14532d',
  },
  red: {
    main: '#dc2626',
    bar: '#ef4444',
    barLight: '#fca5a5',
    area: 'rgba(239, 68, 68, 0.22)',
    pillBg: '#fee2e2',
    pillText: '#7f1d1d',
  },
} as const;

const MiniTrendPill: React.FC<{trend: DetectedTrend}> = ({trend}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pal = TREND_PALETTE[trend.color];
  const isUp = trend.direction === 'up';
  const progress = interpolate(frame, [4, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pop = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: {damping: 12, stiffness: 220},
  });
  const pathLen = 78;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        backgroundColor: pal.pillBg,
        color: pal.pillText,
        border: `5px solid ${OUTLINE}`,
        boxShadow: `0 6px 0 ${OUTLINE}`,
        borderRadius: 999,
        padding: '8px 22px',
        transform: `scale(${pop})`,
        marginTop: 14,
      }}
    >
      <svg width={56} height={28} viewBox="0 0 56 28" style={{display: 'block'}}>
        <path
          d={isUp ? 'M4 23 L19 16 L32 18 L50 5' : 'M4 5 L19 13 L32 10 L50 23'}
          fill="none"
          stroke={pal.main}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - progress)}
        />
        {progress > 0.72 ? (
          <polygon
            points={isUp ? '53,3 42,4 49,13' : '53,25 42,24 49,15'}
            fill={pal.main}
          />
        ) : null}
      </svg>
      <span
        style={{
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: 1,
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        {isUp ? '↗ NAIK' : '↘ TURUN'}
      </span>
    </div>
  );
};

const TrendChartCard: React.FC<{
  beat: ShortBeat;
  trend: DetectedTrend;
  objectIcons: ShortObjectIcon[];
}> = ({beat, trend, objectIcons}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pal = TREND_PALETTE[trend.color];
  const isUp = trend.direction === 'up';

  const barHeights = isUp ? [40, 68, 98, 134, 170] : [170, 136, 102, 70, 42];
  const barX = [90, 225, 360, 495, 630];
  const baseY = 192;

  const linePoints = barX.map((cx, i) => {
    const prog = spring({
      frame: Math.max(0, frame - i * 3),
      fps,
      config: {damping: 12, stiffness: 180},
    });
    const h = barHeights[i] * Math.min(1.06, prog);
    return {x: cx, y: baseY - h, h};
  });

  const polylinePts = linePoints.map((p) => `${p.x},${p.y}`).join(' ');
  const lineProg = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const totalLen = 740;
  const lastPt = linePoints[linePoints.length - 1];
  const firstPt = linePoints[0];
  const areaD = `M${firstPt.x},${baseY} ${linePoints.map((p) => `L${p.x},${p.y}`).join(' ')} L${lastPt.x},${baseY} Z`;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: `9px solid ${OUTLINE}`,
        boxShadow: `0 14px 0 ${OUTLINE}`,
        borderRadius: 34,
        padding: '22px 34px 24px',
        width: '100%',
        maxWidth: 880,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        boxSizing: 'border-box',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: '#475569',
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            {beat.leftLabel ?? (isUp ? 'TREN KENAIKAN' : 'TREN PENURUNAN')}
          </div>
          {beat.leftValue ? (
            <div
              style={{
                fontSize: beat.leftValue.length > 8 ? 54 : 66,
                fontWeight: 900,
                color: pal.main,
                lineHeight: 1.02,
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              {beat.leftValue}
            </div>
          ) : null}
        </div>
        <div
          style={{
            backgroundColor: pal.pillBg,
            color: pal.pillText,
            border: `5px solid ${OUTLINE}`,
            borderRadius: 999,
            padding: '8px 22px',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1,
            fontFamily: 'system-ui, sans-serif',
            transform: `scale(${1 + Math.sin(t * 7) * 0.04})`,
          }}
        >
          {isUp ? '↗ NAIK' : '↘ TURUN'}
        </div>
      </div>

      {/* Animated SVG Bar + Trend Line Chart */}
      <svg
        width="100%"
        height={215}
        viewBox="0 0 740 212"
        style={{display: 'block', overflow: 'visible'}}
      >
        {/* Dashed grid lines */}
        {[40, 92, 144, 192].map((gy, idx) => (
          <line
            key={gy}
            x1={26}
            y1={gy}
            x2={714}
            y2={gy}
            stroke={idx === 3 ? OUTLINE : '#cbd5e1'}
            strokeWidth={idx === 3 ? 5 : 3}
            strokeDasharray={idx === 3 ? undefined : '10 10'}
          />
        ))}

        {/* Soft gradient area under line */}
        <path d={areaD} fill={pal.area} opacity={lineProg} />

        {/* Growing bars */}
        {linePoints.map((p, i) => (
          <rect
            key={i}
            x={p.x - 30}
            y={p.y}
            width={60}
            height={Math.max(4, baseY - p.y)}
            rx={10}
            fill={i === linePoints.length - 1 ? pal.main : pal.barLight}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
        ))}

        {/* Progressive trend line */}
        <polyline
          points={polylinePts}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - lineProg)}
        />
        <polyline
          points={polylinePts}
          fill="none"
          stroke={pal.bar}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - lineProg)}
        />

        {/* Nodes + pulsing arrow at tip */}
        {linePoints.map((p, i) => (
          <circle
            key={`n-${i}`}
            cx={p.x}
            cy={p.y}
            r={i === linePoints.length - 1 ? 11 : 7}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={4}
            opacity={lineProg > i / linePoints.length ? 1 : 0}
          />
        ))}
        {lineProg > 0.8 ? (
          <g transform={`translate(${lastPt.x + 12} ${lastPt.y + (isUp ? -3 : 3)}) rotate(${isUp ? -14 : 14}) scale(${1 + Math.sin(t * 8) * 0.08})`}>
            <polygon
              points="26,0 -8,-14 -8,14"
              fill={pal.main}
              stroke={OUTLINE}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
        ) : null}
      </svg>

      {/* Footer: Transport Icons, Object Icons, or Right Label Pill */}
      {beat.transportIcons?.length ? (
        <div style={{marginTop: 4}}>
          <TransportIconRow
            icons={beat.transportIcons}
            size="sm"
            showConnector={beat.transportIcons.length > 1}
          />
        </div>
      ) : objectIcons.length ? (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 2}}>
          <ObjectIconRow icons={objectIcons} size="sm" />
          {beat.rightLabel ? (
            <div
              style={{
                backgroundColor: '#fde047',
                border: `4px solid ${OUTLINE}`,
                borderRadius: 999,
                padding: '4px 18px',
                fontSize: 21,
                fontWeight: 900,
                color: OUTLINE,
                fontFamily: 'system-ui, sans-serif',
                textAlign: 'center',
              }}
            >
              {beat.rightLabel}
            </div>
          ) : null}
        </div>
      ) : beat.rightLabel ? (
        <div
          style={{
            backgroundColor: '#fde047',
            border: `4px solid ${OUTLINE}`,
            borderRadius: 999,
            padding: '7px 24px',
            fontSize: 25,
            fontWeight: 900,
            color: OUTLINE,
            fontFamily: 'system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          {beat.rightLabel}
        </div>
      ) : null}
    </div>
  );
};

const DiscountBurstCard: React.FC<{beat: ShortBeat}> = ({beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: {damping: 10, stiffness: 220},
  });
  const valueText = beat.leftValue ?? 'UP TO 80%';
  const pulseScale = 1 + Math.sin(t * 7.5) * 0.045;

  return (
    <div
      style={{
        position: 'relative',
        background: 'linear-gradient(135deg, #fef08a 0%, #fde047 52%, #fb923c 100%)',
        border: `9px solid ${OUTLINE}`,
        boxShadow: `0 14px 0 ${OUTLINE}`,
        borderRadius: 34,
        padding: '24px 40px 26px',
        width: '100%',
        maxWidth: 880,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        overflow: 'hidden',
        boxSizing: 'border-box',
        transform: `scale(${pop})`,
      }}
    >
      {/* Subtle rotating comic starburst in background */}
      <svg
        width={420}
        height={420}
        viewBox="-210 -210 420 420"
        style={{
          position: 'absolute',
          top: -70,
          right: -95,
          opacity: 0.28,
          transform: `rotate(${t * 18}deg)`,
          pointerEvents: 'none',
        }}
      >
        <polygon
          points="0,-190 32,-68 156,-116 74,-4 180,68 48,54 20,185 -34,62 -164,106 -76,4 -178,-78 -48,-62"
          fill="#dc2626"
        />
      </svg>

      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, width: '100%'}}>
        {/* Animated swinging discount tag */}
        <svg
          width={142}
          height={128}
          viewBox="0 0 150 130"
          style={{
            flexShrink: 0,
            transform: `rotate(${Math.sin(t * 4.5) * 7 - 8}deg)`,
            transformOrigin: '75% 25%',
          }}
        >
          <path
            d="M12 24 H98 L138 65 L98 106 H12 Z"
            fill="#dc2626"
            stroke={OUTLINE}
            strokeWidth={9}
            strokeLinejoin="round"
          />
          <circle cx={108} cy={65} r={11} fill="#fef08a" stroke={OUTLINE} strokeWidth={6} />
          <text
            x={54}
            y={82}
            textAnchor="middle"
            fontSize={52}
            fontWeight={900}
            fill="#ffffff"
            fontFamily="system-ui, sans-serif"
          >
            %
          </text>
        </svg>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: `4px solid ${OUTLINE}`,
              borderRadius: 999,
              padding: '5px 20px',
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            {beat.leftLabel ?? 'POTONGAN SPESIAL'}
          </div>
          <div
            style={{
              fontSize: valueText.length > 7 ? 74 : 92,
              fontWeight: 900,
              color: OUTLINE,
              lineHeight: 1.05,
              marginTop: 6,
              fontFamily: 'system-ui, sans-serif',
              textAlign: 'center',
              transform: `scale(${pulseScale})`,
            }}
          >
            {valueText}
          </div>
        </div>

        {/* Floating mini % coin */}
        <div
          style={{
            position: 'absolute',
            top: -8,
            right: -6,
            width: 62,
            height: 62,
            borderRadius: '50%',
            backgroundColor: '#22c55e',
            color: '#ffffff',
            border: `5px solid ${OUTLINE}`,
            boxShadow: `0 5px 0 ${OUTLINE}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 30,
            fontWeight: 900,
            fontFamily: 'system-ui, sans-serif',
            transform: `translateY(${Math.sin(t * 6) * 6}px)`,
          }}
        >
          %
        </div>
      </div>

      {beat.rightLabel ? (
        <div
          style={{
            position: 'relative',
            backgroundColor: '#ffffff',
            color: '#b91c1c',
            border: `5px solid ${OUTLINE}`,
            borderRadius: 999,
            padding: '7px 26px',
            fontSize: 25,
            fontWeight: 900,
            letterSpacing: 0.6,
            fontFamily: 'system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          {beat.rightLabel}
        </div>
      ) : null}
    </div>
  );
};

const CulinaryFeastCard: React.FC<{beat: ShortBeat}> = ({beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: {damping: 12, stiffness: 200},
  });
  const lift = Math.sin(t * 4) * 5;

  return (
    <div
      style={{
        backgroundColor: '#fffbeb',
        border: `9px solid ${OUTLINE}`,
        boxShadow: `0 14px 0 ${OUTLINE}`,
        borderRadius: 34,
        padding: '20px 36px 24px',
        width: '100%',
        maxWidth: 880,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        boxSizing: 'border-box',
        transform: `scale(${pop})`,
      }}
    >
      {(beat.spotNumber || beat.spotTag) ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center'}}>
          {beat.spotNumber ? (
            <div
              style={{
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: `5px solid ${OUTLINE}`,
                borderRadius: '50%',
                width: 64,
                height: 64,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 30,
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
                color: OUTLINE,
                border: `5px solid ${OUTLINE}`,
                borderRadius: 999,
                padding: '6px 22px',
                fontSize: 25,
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
      ) : null}

      {/* Wide animated culinary illustration: steaming noodle bowl + chopsticks + crispy chicken + iced drink */}
      <svg width={480} height={210} viewBox="0 0 480 210" style={{display: 'block'}}>
        {/* Golden warm plate glow */}
        <ellipse cx={240} cy={176} rx={210} ry={22} fill="#fed7aa" />

        {/* Rising steam lines */}
        {[196, 224, 252, 280].map((sx, i) => {
          const shift = (t * 26 + i * 11) % 24;
          return (
            <path
              key={sx}
              d={`M${sx} ${76 - shift} Q${sx - 8} ${60 - shift} ${sx} ${44 - shift}`}
              fill="none"
              stroke="#fb923c"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={interpolate(shift, [0, 12, 24], [0.25, 0.9, 0.15])}
            />
          );
        })}

        {/* Fried Chicken Drumstick (Left) */}
        <g transform={`translate(92 ${128 + Math.sin(t * 4.5 + 1) * 3}) rotate(-18)`}>
          <rect x={-10} y={14} width={20} height={34} rx={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={-9} cy={46} r={9} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4.5} />
          <circle cx={9} cy={46} r={9} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4.5} />
          <ellipse cx={0} cy={0} rx={34} ry={40} fill="#ea580c" stroke={OUTLINE} strokeWidth={6} />
          <circle cx={-12} cy={-14} r={8} fill="#fdba74" opacity={0.85} />
        </g>

        {/* Iced Drink Cup (Right) */}
        <g transform={`translate(390 ${122 + Math.sin(t * 3.8 + 2) * 3})`}>
          <line x1={12} y1={-48} x2={26} y2={-78} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" />
          <polygon points="-32,-38 32,-38 24,48 -24,48" fill="#38bdf8" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-36} y={-48} width={72} height={14} rx={6} fill="#ffffff" stroke={OUTLINE} strokeWidth={5} />
          <rect x={-16} y={-20} width={14} height={14} rx={3} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={2.5} />
          <rect x={4} y={-4} width={14} height={14} rx={3} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={2.5} />
        </g>

        {/* Steaming Noodle / Udon Bowl (Center) */}
        <g>
          {/* Chopsticks lifting golden noodles */}
          <g transform={`translate(0 ${lift})`}>
            <path d="M214 96 V58 M230 98 V56 M246 96 V60" stroke="#facc15" strokeWidth={8} strokeLinecap="round" />
            <line x1={194} y1={60} x2={316} y2={42} stroke="#78350f" strokeWidth={9} strokeLinecap="round" />
            <line x1={196} y1={72} x2={318} y2={58} stroke="#92400e" strokeWidth={7} strokeLinecap="round" />
          </g>
          {/* Broth & toppings */}
          <ellipse cx={240} cy={104} rx={86} ry={22} fill="#fde047" stroke={OUTLINE} strokeWidth={6} />
          <ellipse cx={216} cy={102} rx={18} ry={10} fill="#ffffff" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={216} cy={102} r={6} fill="#f59e0b" />
          <rect x={252} y={92} width={22} height={14} rx={4} fill="#22c55e" stroke={OUTLINE} strokeWidth={3} />
          {/* Red ramen bowl */}
          <path d="M154 104 C154 178 326 178 326 104 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
          <path d="M174 128 H306" stroke="#fde047" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          <rect x={204} y={162} width={72} height={15} rx={5} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={5} />
        </g>

        {/* Sparkles */}
        {[
          [148, 42, 0],
          [342, 48, 1.5],
          [440, 74, 2.8],
        ].map(([sx, sy, ph], i) => (
          <circle
            key={i}
            cx={sx}
            cy={sy}
            r={7}
            fill="#facc15"
            stroke={OUTLINE}
            strokeWidth={2.5}
            opacity={0.45 + 0.55 * Math.sin(t * 6 + ph)}
          />
        ))}
      </svg>

      {beat.leftValue ? (
        <div
          style={{
            fontSize: beat.leftValue.length > 13 ? 48 : 58,
            fontWeight: 900,
            color: '#b91c1c',
            lineHeight: 1.05,
            textTransform: 'uppercase',
            fontFamily: 'system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          {beat.leftValue}
        </div>
      ) : null}

      {beat.leftLabel ? (
        <div
          style={{
            backgroundColor: '#fee2e2',
            color: '#7f1d1d',
            border: `4px solid ${OUTLINE}`,
            borderRadius: 999,
            padding: '7px 24px',
            fontSize: 26,
            fontWeight: 800,
            textAlign: 'center',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          {beat.leftLabel}
        </div>
      ) : null}
    </div>
  );
};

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
          padding: '16px 40px',
          fontSize: 62,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: 'uppercase',
          textAlign: 'center',
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          lineHeight: 1.08,
          maxWidth: 980,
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
            padding: '10px 30px',
            fontSize: 34,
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

const NewsClipCard: React.FC<{beat: ShortBeat; objectIcons: ShortObjectIcon[]}> = ({
  beat,
  objectIcons,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: {damping: 12, stiffness: 210},
  });
  const liveOpacity = 0.55 + 0.45 * Math.sin(t * 7);

  if (!beat.clipImage) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        width: '100%',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1044,
          backgroundColor: '#ffffff',
          border: `8px solid ${OUTLINE}`,
          boxShadow: `0 14px 0 ${OUTLINE}`,
          borderRadius: 26,
          overflow: 'hidden',
          transform: `scale(${0.94 + pop * 0.06})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            backgroundColor: '#0f172a',
            padding: '10px 22px',
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: '#ef4444',
              opacity: liveOpacity,
              flexShrink: 0,
            }}
          />
          <div
            style={{
              color: '#fde047',
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 1.1,
              fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
            }}
          >
            {beat.clipTag ?? 'BUKTI BERITA RESMI'}
          </div>
        </div>
        <div style={{padding: '8px 8px', backgroundColor: '#ffffff'}}>
          <Img
            src={staticFile(beat.clipImage)}
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: beat.clipHighlight ? 450 : 510,
              objectFit: 'contain',
              display: 'block',
              borderRadius: 8,
            }}
          />
        </div>
        {beat.clipHighlight ? (
          <div
            style={{
              backgroundColor: '#fef08a',
              borderTop: `4px solid ${OUTLINE}`,
              padding: '10px 18px',
              fontSize: 28,
              fontWeight: 900,
              lineHeight: 1.22,
              color: '#0f172a',
              textAlign: 'center',
              fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
            }}
          >
            {beat.clipHighlight}
          </div>
        ) : null}
      </div>
      {objectIcons.length > 0 || beat.source ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            flexWrap: 'nowrap',
            width: '100%',
          }}
        >
          {objectIcons.length > 0 ? <ObjectIconRow icons={objectIcons.slice(0, 1)} size="md" /> : null}
          {beat.source ? (
            <div
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                color: '#f8fafc',
                border: '4px solid rgba(255, 255, 255, 0.45)',
                borderRadius: 999,
                padding: '10px 26px',
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: 0.3,
                fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
                textAlign: 'center',
                boxShadow: '0 6px 14px rgba(0, 0, 0, 0.38)',
                maxWidth: 640,
              }}
            >
              {beat.source}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const TIER_COLORS: Record<
  NonNullable<ShortBeat['tierColor']>,
  {bg: string; color: string}
> = {
  gold: {bg: '#facc15', color: '#0f172a'},
  emerald: {bg: '#22c55e', color: '#052e16'},
  sky: {bg: '#38bdf8', color: '#0f172a'},
  orange: {bg: '#fb923c', color: '#0f172a'},
  crimson: {bg: '#ef4444', color: '#ffffff'},
};

const ProductCompareCard: React.FC<{beat: ShortBeat; objectIcons: ShortObjectIcon[]}> = ({
  beat,
  objectIcons,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: {damping: 12, stiffness: 210},
  });

  if (!beat.productImage && !beat.clipImage) return null;

  const badgeStyle = TIER_COLORS[beat.tierColor ?? 'gold'];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        width: '100%',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1056,
          backgroundColor: '#ffffff',
          border: `8px solid ${OUTLINE}`,
          boxShadow: `0 14px 0 ${OUTLINE}`,
          borderRadius: 26,
          overflow: 'hidden',
          transform: `scale(${0.94 + pop * 0.06})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            backgroundColor: '#0f172a',
            padding: '12px 22px',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 14, minWidth: 0}}>
            {beat.tierBadge ? (
              <div
                style={{
                  backgroundColor: badgeStyle.bg,
                  color: badgeStyle.color,
                  border: '3px solid #ffffff',
                  borderRadius: 999,
                  padding: '5px 20px',
                  fontSize: 30,
                  fontWeight: 900,
                  letterSpacing: 0.9,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
                }}
              >
                {beat.tierBadge}
              </div>
            ) : null}
            <div
              style={{
                color: '#fde047',
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 0.8,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
              }}
            >
              {beat.clipTag ?? 'PRODUK vs LABEL KOMPOSISI'}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: 10,
            padding: 10,
            backgroundColor: '#f1f5f9',
          }}
        >
          {beat.productImage ? (
            <div
              style={{
                width: '100%',
                height: 255,
                backgroundColor: '#ffffff',
                border: `4px solid ${OUTLINE}`,
                borderRadius: 16,
                padding: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <Img
                src={staticFile(beat.productImage)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
          ) : null}

          {beat.clipImage ? (
            <div
              style={{
                width: '100%',
                height: 405,
                backgroundColor: '#ffffff',
                border: `4px solid ${OUTLINE}`,
                borderRadius: 16,
                padding: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <Img
                src={staticFile(beat.clipImage)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
          ) : null}
        </div>

        {beat.clipHighlight ? (
          <div
            style={{
              backgroundColor: '#fef08a',
              borderTop: `4px solid ${OUTLINE}`,
              padding: '12px 18px',
              fontSize: 31,
              fontWeight: 900,
              lineHeight: 1.22,
              color: '#0f172a',
              textAlign: 'center',
              fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
            }}
          >
            {beat.clipHighlight}
          </div>
        ) : null}
      </div>

      {objectIcons.length > 0 || beat.source ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            flexWrap: 'nowrap',
            width: '100%',
          }}
        >
          {objectIcons.length > 0 ? <ObjectIconRow icons={objectIcons.slice(0, 1)} size="md" /> : null}
          {beat.source ? (
            <div
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                color: '#f8fafc',
                border: '5px solid rgba(255, 255, 255, 0.55)',
                borderRadius: 999,
                padding: '14px 28px',
                fontSize: 33,
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: 0.3,
                fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
                textAlign: 'center',
                boxShadow: '0 6px 14px rgba(0, 0, 0, 0.38)',
                maxWidth: 660,
              }}
            >
              {beat.source}
            </div>
          ) : null}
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

  const effectiveTrend: DetectedTrend | null =
    beat.trend === 'none'
      ? null
      : beat.trend === 'up' || beat.trend === 'down'
        ? {
            direction: beat.trend,
            color: beat.trendColor ?? (beat.trend === 'up' ? 'green' : 'red'),
          }
        : detectBeatTrend(beat.narration);

  const OBJECT_EXCLUDED_PROPS = new Set([
    'cta-card',
    'sun-earth',
    'thermometer',
    'meteor',
    'venus-star',
    'myth-bust',
    'fireworks-burst',
    'discount-burst',
    'culinary-feast',
  ]);
  const effectiveObjectIcons: ShortObjectIcon[] =
    beat.landmark || beat.transportIcons?.length || beat.galleryImages?.length
      ? []
      : beat.objectIcons !== undefined
        ? beat.objectIcons
        : OBJECT_EXCLUDED_PROPS.has(prop)
          ? []
          : detectObjectIcons(beat.narration, 2);

  if (
    prop === 'none' &&
    !beat.headline &&
    !effectiveTrend &&
    !beat.transportIcons?.length &&
    !effectiveObjectIcons.length
  ) {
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
        top: prop === 'product-compare' ? 124 : 150,
        left: prop === 'product-compare' ? 12 : prop === 'news-clip' ? 16 : 26,
        right: prop === 'product-compare' ? 12 : prop === 'news-clip' ? 16 : 26,
        height: prop === 'product-compare' ? 1240 : prop === 'news-clip' ? 1060 : 960,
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
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent:
            prop === 'news-clip' || prop === 'product-compare' ? 'flex-start' : 'center',
          paddingTop: prop === 'product-compare' ? 12 : prop === 'news-clip' ? 20 : 0,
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

        {/* TREND CHART (Animated rising/falling bar + line chart) */}
        {prop === 'trend-chart' && (
          <TrendChartCard
            beat={beat}
            trend={effectiveTrend ?? {direction: 'up', color: beat.trendColor ?? 'green'}}
            objectIcons={effectiveObjectIcons}
          />
        )}

        {/* DISCOUNT BURST (Dedicated animated discount/promo hero card) */}
        {prop === 'discount-burst' && <DiscountBurstCard beat={beat} />}

        {/* CULINARY FEAST (Dedicated animated culinary hero card) */}
        {prop === 'culinary-feast' && <CulinaryFeastCard beat={beat} />}

        {/* NEWS CLIP (Pasted official news screenshot card) */}
        {prop === 'news-clip' && (
          <NewsClipCard beat={beat} objectIcons={effectiveObjectIcons} />
        )}

        {/* PRODUCT COMPARE (Side-by-side real product & back-label composition card) */}
        {prop === 'product-compare' && (
          <ProductCompareCard beat={beat} objectIcons={effectiveObjectIcons} />
        )}

        {/* Standalone object icons when prop is 'none' */}
        {prop === 'none' && effectiveObjectIcons.length > 0 && (
          <ObjectIconRow
            icons={effectiveObjectIcons}
            size={effectiveObjectIcons.length === 1 ? 'lg' : 'md'}
          />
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
            {beat.transportIcons?.length ? (
              <div style={{marginTop: 18}}>
                <TransportIconRow
                  icons={beat.transportIcons}
                  size="sm"
                  showConnector={beat.transportIcons.length > 1}
                />
              </div>
            ) : effectiveObjectIcons.length ? (
              <div style={{marginTop: 18}}>
                <ObjectIconRow icons={effectiveObjectIcons} size="sm" />
              </div>
            ) : null}
          </div>
        )}

        {/* VS COMPARISON CARD (Vertical-first: Atas - VS - Bawah) */}
        {prop === 'vs-card' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: 920,
              }}
            >
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#fef3c7',
                  border: `8px solid ${OUTLINE}`,
                  boxShadow: `0 12px 0 ${OUTLINE}`,
                  borderRadius: 28,
                  padding: '22px 32px',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{fontSize: 34, fontWeight: 900, color: '#b45309', fontFamily: 'system-ui, sans-serif'}}>
                  {beat.leftLabel ?? 'TERDEKAT'}
                </div>
                <div style={{fontSize: (beat.leftValue ?? '').length > 12 ? 56 : 68, fontWeight: 900, color: '#0f172a', marginTop: 6, fontFamily: 'system-ui, sans-serif'}}>
                  {beat.leftValue ?? '147,1 JT'}
                </div>
                {beat.leftUnit ? (
                  <div style={{fontSize: 28, fontWeight: 800, color: '#475569', marginTop: 4, fontFamily: 'system-ui, sans-serif'}}>
                    {beat.leftUnit}
                  </div>
                ) : null}
              </div>

              <div
                style={{
                  margin: '-18px 0',
                  zIndex: 2,
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  border: `7px solid ${OUTLINE}`,
                  width: 82,
                  height: 82,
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
                  width: '100%',
                  backgroundColor: '#dbeafe',
                  border: `8px solid ${OUTLINE}`,
                  boxShadow: `0 12px 0 ${OUTLINE}`,
                  borderRadius: 28,
                  padding: '22px 32px',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{fontSize: 34, fontWeight: 900, color: '#1d4ed8', fontFamily: 'system-ui, sans-serif'}}>
                  {beat.rightLabel ?? 'TERJAUH'}
                </div>
                <div style={{fontSize: (beat.rightValue ?? '').length > 12 ? 56 : 68, fontWeight: 900, color: '#0f172a', marginTop: 6, fontFamily: 'system-ui, sans-serif'}}>
                  {beat.rightValue ?? '152,1 JT'}
                </div>
                {beat.rightUnit ? (
                  <div style={{fontSize: 28, fontWeight: 800, color: '#475569', marginTop: 4, fontFamily: 'system-ui, sans-serif'}}>
                    {beat.rightUnit}
                  </div>
                ) : null}
              </div>
            </div>
            {beat.transportIcons?.length ? (
              <TransportIconRow
                icons={beat.transportIcons}
                size="sm"
                showConnector={beat.transportIcons.length > 1}
              />
            ) : effectiveObjectIcons.length ? (
              <ObjectIconRow icons={effectiveObjectIcons} size="sm" />
            ) : null}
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
          effectiveObjectIcons.length >= 2 ? (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <svg width={210} height={198} viewBox="0 0 340 320" style={{flexShrink: 0}}>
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
              <ObjectIconRow icons={effectiveObjectIcons} size="md" />
            </div>
          ) : effectiveObjectIcons.length === 1 ? (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
              <svg width={260} height={244} viewBox="0 0 340 320" style={{flexShrink: 0}}>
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
              <ObjectIconRow icons={effectiveObjectIcons} size="lg" />
            </div>
          ) : (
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
          )
        )}

        {/* CHECK BADGE */}
        {prop === 'check-badge' && (
          beat.galleryImages?.length ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                width: '100%',
              }}
            >
              <svg width={120} height={120} viewBox="0 0 320 320" style={{flexShrink: 0}}>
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  justifyContent: 'center',
                  gap: 16,
                  width: '100%',
                  maxWidth: 1020,
                }}
              >
                {beat.galleryImages.map((item, idx) => {
                  const cardPop = spring({
                    frame: Math.max(0, frame - 4 - idx * 5),
                    fps,
                    config: {damping: 12, stiffness: 200},
                  });
                  return (
                    <div
                      key={`${item.src}-${idx}`}
                      style={{
                        flex: 1,
                        height: 360,
                        border: `7px solid ${OUTLINE}`,
                        borderRadius: 24,
                        boxShadow: `0 10px 0 ${OUTLINE}`,
                        overflow: 'hidden',
                        position: 'relative',
                        backgroundColor: '#0f172a',
                        transform: `scale(${0.86 + cardPop * 0.14})`,
                      }}
                    >
                      <Img
                        src={staticFile(item.src)}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: 'rgba(15, 23, 42, 0.9)',
                          color: '#fef08a',
                          fontSize: 28,
                          fontWeight: 900,
                          padding: '10px 12px',
                          textAlign: 'center',
                          letterSpacing: 0.6,
                          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
                        }}
                      >
                        {item.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : effectiveObjectIcons.length >= 2 ? (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <svg width={200} height={200} viewBox="0 0 320 320" style={{flexShrink: 0}}>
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
              <ObjectIconRow icons={effectiveObjectIcons} size="md" />
            </div>
          ) : effectiveObjectIcons.length === 1 ? (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
              <svg width={240} height={240} viewBox="0 0 320 320" style={{flexShrink: 0}}>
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
              <ObjectIconRow icons={effectiveObjectIcons} size="lg" />
            </div>
          ) : (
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
          )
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
              maxWidth: 940,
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
                    padding: '8px 26px',
                    fontSize: 30,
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
            {!beat.landmark && beat.transportIcons?.length ? (
              <TransportIconRow
                icons={beat.transportIcons}
                size={beat.transportIcons.length === 1 ? 'lg' : 'md'}
                showConnector={beat.transportIcons.length > 1}
              />
            ) : null}
            {!beat.landmark && !beat.transportIcons?.length && effectiveObjectIcons.length ? (
              <ObjectIconRow
                icons={effectiveObjectIcons}
                size={effectiveObjectIcons.length === 1 ? 'md' : 'sm'}
              />
            ) : null}
            <div
              style={{
                fontSize: (beat.leftValue ?? '').length > 16 ? 54 : 66,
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
                  padding: '10px 26px',
                  fontSize: 36,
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
        {/* Auto mini trend pill whenever narration mentions biaya/harga/tarif/gaji naik/turun */}
        {prop !== 'trend-chart' && effectiveTrend ? (
          <MiniTrendPill trend={effectiveTrend} />
        ) : null}

        {/* Verified official source label pill (news-clip / product-compare render it inline) */}
        {prop !== 'news-clip' && prop !== 'product-compare' && beat.source ? (
          <div
            style={{
              marginTop: 22,
              backgroundColor: 'rgba(15, 23, 42, 0.88)',
              color: '#f8fafc',
              border: '4px solid rgba(255, 255, 255, 0.45)',
              borderRadius: 999,
              padding: '11px 30px',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: 0.4,
              fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
              textAlign: 'center',
              boxShadow: '0 6px 14px rgba(0, 0, 0, 0.38)',
            }}
          >
            {beat.source}
          </div>
        ) : null}
      </div>
    </div>
  );
};
