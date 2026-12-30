import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {CaptionStyle} from '../types';
import {
  distributeWordsTiming,
  groupCuesIntoPhrases,
  parseSrt,
  type CaptionCue,
} from '../utils/parseSrt';
import {fetchSrtText, getCachedSrtText} from '../utils/srtLoader';

interface CaptionBoxProps {
  text: string;
  currentTimeMs: number;
  startMs: number;
  endMs: number;
  styleMode?: CaptionStyle;
  highlightColor?: string;
}

const CaptionBox: React.FC<CaptionBoxProps> = ({
  text,
  currentTimeMs,
  startMs,
  endMs,
  styleMode = 'highlight',
  highlightColor = '#f5b942',
}) => {
  const {fps} = useVideoConfig();

  const localFrame = Math.max(0, Math.round(((currentTimeMs - startMs) / 1000) * fps));
  const durationFrames = Math.max(1, Math.round(((endMs - startMs) / 1000) * fps));

  const enter = spring({
    frame: localFrame,
    fps,
    config: {damping: 20, stiffness: 180},
  });

  const fadeOutFrames = Math.min(Math.round(fps * 0.18), Math.floor(durationFrames / 4));
  const exitOpacity = interpolate(
    localFrame,
    [durationFrames - fadeOutFrames, durationFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const opacity = Math.min(enter, exitOpacity);
  const translateY = interpolate(enter, [0, 1], [14, 0]);

  const words = useMemo(
    () => distributeWordsTiming(text, startMs, endMs),
    [text, startMs, endMs],
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 60,
        paddingLeft: 140,
        paddingRight: 140,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(6, 9, 16, 0.68)',
          padding: '14px 28px',
          borderRadius: 14,
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#f8fafc',
          fontSize: 33,
          fontWeight: 700,
          lineHeight: 1.42,
          textAlign: 'center',
          textShadow: '0 2px 10px rgba(0,0,0,0.9)',
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
          maxWidth: 1480,
          transform: `translateY(${translateY}px)`,
          backdropFilter: 'blur(6px)',
        }}
      >
        {styleMode === 'classic'
          ? text
          : words.map((word, idx) => {
              const isActive =
                currentTimeMs >= word.startMs && currentTimeMs < word.endMs;
              const isPassed = currentTimeMs >= word.endMs;

              return (
                <span
                  key={`${idx}-${word.text}`}
                  style={{
                    color: isActive
                      ? highlightColor
                      : isPassed
                        ? '#ffffff'
                        : 'rgba(248, 250, 252, 0.72)',
                    textShadow: isActive
                      ? `0 0 18px ${highlightColor}55, 0 2px 10px rgba(0,0,0,0.95)`
                      : '0 2px 10px rgba(0,0,0,0.9)',
                    marginRight: idx === words.length - 1 ? 0 : 11,
                    display: 'inline-block',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                  }}
                >
                  {word.text}
                </span>
              );
            })}
      </div>
    </AbsoluteFill>
  );
};

interface SubtitleOverlayProps {
  text: string;
  durationInFrames: number;
  styleMode?: CaptionStyle;
  highlightColor?: string;
}

/**
 * Fallback subtitle per-scene (dipakai jika episode belum memiliki file .srt).
 * Tetap mendukung animasi kata aktif ala Remotion Captions.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  text,
  durationInFrames,
  styleMode = 'highlight',
  highlightColor = '#f5b942',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const currentTimeMs = (frame / fps) * 1000;
  const endMs = (durationInFrames / fps) * 1000;

  return (
    <CaptionBox
      text={text}
      currentTimeMs={currentTimeMs}
      startMs={0}
      endMs={endMs}
      styleMode={styleMode}
      highlightColor={highlightColor}
    />
  );
};

interface SrtSubtitleTrackProps {
  srtPath: string;
  styleMode?: CaptionStyle;
  highlightColor?: string;
}

/**
 * Track subtitle global berbasis file .srt di dalam folder public/.
 * Otomatis mengelompokkan cue kata-per-kata (misal dari Edge TTS) menjadi frasa pendek.
 */
export const SrtSubtitleTrack: React.FC<SrtSubtitleTrackProps> = ({
  srtPath,
  styleMode = 'highlight',
  highlightColor = '#f5b942',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const resolvedUrl = staticFile(srtPath);
  const cachedRaw = getCachedSrtText(resolvedUrl);

  const [cues, setCues] = useState<CaptionCue[] | null>(() =>
    cachedRaw !== null ? groupCuesIntoPhrases(parseSrt(cachedRaw)) : null,
  );
  const [handle] = useState<number | null>(() =>
    cachedRaw === null ? delayRender('Loading SRT captions') : null,
  );
  const clearedRef = useRef(false);

  useEffect(() => {
    const done = () => {
      if (handle !== null && !clearedRef.current) {
        clearedRef.current = true;
        continueRender(handle);
      }
    };

    const hit = getCachedSrtText(resolvedUrl);
    if (hit !== null) {
      setCues(groupCuesIntoPhrases(parseSrt(hit)));
      done();
      return;
    }

    let cancelled = false;
    fetchSrtText(resolvedUrl)
      .then((raw) => {
        if (!cancelled) {
          setCues(groupCuesIntoPhrases(parseSrt(raw)));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCues([]);
        }
      })
      .finally(() => {
        done();
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedUrl, handle]);

  if (!cues || cues.length === 0) {
    return null;
  }

  const currentTimeMs = (frame / fps) * 1000;
  const activeCue = cues.find(
    (cue) => currentTimeMs >= cue.startMs && currentTimeMs <= cue.endMs,
  );

  if (!activeCue) {
    return null;
  }

  return (
    <CaptionBox
      text={activeCue.text}
      currentTimeMs={currentTimeMs}
      startMs={activeCue.startMs}
      endMs={activeCue.endMs}
      styleMode={styleMode}
      highlightColor={highlightColor}
    />
  );
};
