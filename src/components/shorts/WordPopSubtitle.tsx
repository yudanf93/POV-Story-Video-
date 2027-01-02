import React, {useEffect, useMemo, useState} from 'react';
import {
  continueRender,
  delayRender,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {distributeWordsTiming, parseSrt, type CaptionWord} from '../../utils/parseSrt';
import {fetchSrtText, getCachedSrtText} from '../../utils/srtLoader';

const DEFAULT_HIGHLIGHTS = new Set([
  'HOAX',
  'FAKTA',
  'BMKG',
  'MITOS',
  'BENARKAH',
  'MATAHARI',
  'BUMI',
  'PERIHELION',
  'QUADRANTID',
  'VENUS',
  'KEJORA',
  'METEOR',
  'JANUARI',
  '2027',
  'SUBSCRIBE',
  'KOMENTAR',
  'PANAS',
  'EXTREM',
  'EKSTREM',
  'DEKAT',
]);

function normalizeWord(word: string): string {
  return word
    .toUpperCase()
    .replace(/[^A-Z0-9%.,]/g, '')
    .replace(/(^|[^\d])[.,]+|[.,]+(?=$|[^\d])/g, '$1');
}

function isHighlighted(word: string, extraSet: Set<string>): boolean {
  const clean = normalizeWord(word);
  if (!clean) return false;
  if (/\d/.test(clean)) return true;
  return DEFAULT_HIGHLIGHTS.has(clean) || extraSet.has(clean);
}

interface WordPopDisplayProps {
  word: string;
  wordStartMs: number;
  currentTimeMs: number;
  extraHighlights: Set<string>;
}

const WordPopDisplay: React.FC<WordPopDisplayProps> = ({
  word,
  wordStartMs,
  currentTimeMs,
  extraHighlights,
}) => {
  const {fps} = useVideoConfig();
  const localFrame = Math.max(0, Math.round(((currentTimeMs - wordStartMs) / 1000) * fps));

  const pop = spring({
    frame: localFrame,
    fps,
    config: {damping: 12, stiffness: 320, mass: 0.55},
  });

  const displayText = word
    .replace(/[;:—–"()]/g, '')
    .replace(/(^|[^\d])[.,]+|[.,]+(?=$|[^\d])/g, '$1')
    .toUpperCase();
  if (!displayText) return null;

  const highlight = isHighlighted(displayText, extraHighlights);

  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        bottom: 295,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: "'Arial Black', 'Montserrat', system-ui, -apple-system, sans-serif",
          fontWeight: 900,
          fontSize: displayText.length >= 12 ? 70 : displayText.length >= 9 ? 82 : 96,
          lineHeight: 1,
          letterSpacing: 1.5,
          textAlign: 'center',
          textTransform: 'uppercase',
          color: highlight ? '#ffe135' : '#ffffff',
          WebkitTextStroke: '14px #0b0f19',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 #0b0f19, 0 14px 24px rgba(0, 0, 0, 0.55)',
          transform: `scale(${0.78 + pop * 0.24})`,
          padding: '0 16px',
        }}
      >
        {displayText}
      </div>
    </div>
  );
};

interface WordPopSubtitleProps {
  srtPath?: string;
  srtText?: string;
  fallbackText?: string;
  fallbackDurationSec?: number;
  highlightWords?: string[];
}

/**
 * @kisahbiru.v2-inspired 1-word-at-a-time ALL-CAPS Shorts captions.
 * Always splits SRT cues into individual words using distributeWordsTiming()
 * so each word pops cleanly on its own beat with no background box.
 */
function expandSrtToWords(raw: string): CaptionWord[] {
  const cues = parseSrt(raw);
  const expanded: CaptionWord[] = [];
  for (const cue of cues) {
    const split = cue.text.trim().split(/\s+/).filter(Boolean);
    if (split.length <= 1) {
      expanded.push({text: cue.text, startMs: cue.startMs, endMs: cue.endMs});
    } else {
      expanded.push(...distributeWordsTiming(cue.text, cue.startMs, cue.endMs));
    }
  }
  return expanded;
}

export const WordPopSubtitle: React.FC<WordPopSubtitleProps> = ({
  srtPath,
  srtText,
  fallbackText,
  fallbackDurationSec = 3,
  highlightWords,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const resolvedUrl = srtText === undefined && srtPath ? staticFile(srtPath) : null;
  const cachedRaw = resolvedUrl ? getCachedSrtText(resolvedUrl) : null;

  const preloadedWords = useMemo(
    () => (srtText !== undefined ? expandSrtToWords(srtText) : null),
    [srtText],
  );

  const [fetchedWords, setFetchedWords] = useState<CaptionWord[] | null>(() => {
    if (preloadedWords !== null) return preloadedWords;
    if (!resolvedUrl) return [];
    if (cachedRaw !== null) return expandSrtToWords(cachedRaw);
    return null;
  });

  const extraSet = useMemo(
    () => new Set((highlightWords ?? []).map((w) => normalizeWord(w))),
    [highlightWords],
  );

  useEffect(() => {
    if (preloadedWords !== null || !resolvedUrl) {
      return;
    }

    const hit = getCachedSrtText(resolvedUrl);
    if (hit !== null) {
      setFetchedWords(expandSrtToWords(hit));
      return;
    }

    let cancelled = false;
    let cleared = false;
    const handle = delayRender('Loading Shorts SRT');
    const done = () => {
      if (!cleared) {
        cleared = true;
        continueRender(handle);
      }
    };
    const safetyTimer = setTimeout(done, 10000);

    fetchSrtText(resolvedUrl)
      .then((raw) => {
        if (!cancelled) {
          setFetchedWords(expandSrtToWords(raw));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedWords([]);
        }
      })
      .finally(() => {
        clearTimeout(safetyTimer);
        done();
      });

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      done();
    };
  }, [preloadedWords, resolvedUrl]);

  const words = preloadedWords ?? fetchedWords;

  const activeList = useMemo(() => {
    if (words && words.length > 0) return words;
    if (fallbackText) {
      return distributeWordsTiming(fallbackText, 0, fallbackDurationSec * 1000);
    }
    return [];
  }, [words, fallbackText, fallbackDurationSec]);

  if (activeList.length === 0) return null;

  const currentTimeMs = (frame / fps) * 1000;
  // Hold word slightly up to 180ms across tiny breath gaps to avoid harsh flicker
  const activeWord = activeList.find(
    (w, i) =>
      currentTimeMs >= w.startMs &&
      currentTimeMs <
        (activeList[i + 1]
          ? Math.min(w.endMs + 160, activeList[i + 1].startMs)
          : w.endMs + 350),
  );

  if (!activeWord) return null;

  return (
    <WordPopDisplay
      word={activeWord.text}
      wordStartMs={activeWord.startMs}
      currentTimeMs={currentTimeMs}
      extraHighlights={extraSet}
    />
  );
};
