export interface CaptionCue {
  id: number;
  startMs: number;
  endMs: number;
  text: string;
}

export interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
}

function timecodeToMs(tc: string): number {
  const match = tc.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!match) {
    return 0;
  }
  const [, hh, mm, ss, ms] = match;
  return (
    Number(hh) * 3_600_000 +
    Number(mm) * 60_000 +
    Number(ss) * 1_000 +
    Number(ms)
  );
}

/**
 * Parse teks file .srt standar (output dari Edge TTS / Whisper / editor subtitle)
 * menjadi daftar cue bertimestamp milidetik.
 */
export function parseSrt(raw: string): CaptionCue[] {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const blocks = normalized.split(/\n{2,}/);
  const cues: CaptionCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      continue;
    }

    // Baris timestamp biasanya indeks 1 (jika ada nomor urut di indeks 0) atau indeks 0.
    const timeLineIndex = lines[0].includes('-->') ? 0 : 1;
    const timeLine = lines[timeLineIndex];
    if (!timeLine || !timeLine.includes('-->')) {
      continue;
    }

    const [startRaw, endRaw] = timeLine.split('-->');
    const startMs = timecodeToMs(startRaw);
    const endMs = timecodeToMs(endRaw);
    const text = lines
      .slice(timeLineIndex + 1)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text || endMs <= startMs) {
      continue;
    }

    cues.push({
      id: cues.length + 1,
      startMs,
      endMs,
      text,
    });
  }

  return cues;
}

/**
 * Menggabungkan cue kata-per-kata (misal dari Edge TTS WordBoundary)
 * menjadi frasa pendek agar rapi dan mudah dibaca di layar 16:9.
 */
export function groupCuesIntoPhrases(
  cues: CaptionCue[],
  options?: {maxWords?: number; maxGapMs?: number; maxDurationMs?: number},
): CaptionCue[] {
  const maxWords = options?.maxWords ?? 10;
  const maxGapMs = options?.maxGapMs ?? 650;
  const maxDurationMs = options?.maxDurationMs ?? 3800;

  if (cues.length === 0) {
    return [];
  }

  const phrases: CaptionCue[] = [];
  let buffer: CaptionCue[] = [cues[0]];

  const flush = () => {
    if (buffer.length === 0) return;
    phrases.push({
      id: phrases.length + 1,
      startMs: buffer[0].startMs,
      endMs: buffer[buffer.length - 1].endMs,
      text: buffer.map((c) => c.text).join(' ').replace(/\s+/g, ' ').trim(),
    });
    buffer = [];
  };

  for (let i = 1; i < cues.length; i++) {
    const prev = buffer[buffer.length - 1];
    const curr = cues[i];
    const wordCount = buffer.map((c) => c.text).join(' ').split(/\s+/).length;
    const gap = curr.startMs - prev.endMs;
    const duration = curr.endMs - buffer[0].startMs;
    const endsSentence = /[.!?…]$/.test(prev.text);

    if (
      endsSentence ||
      gap > maxGapMs ||
      wordCount >= maxWords ||
      duration > maxDurationMs
    ) {
      flush();
    }
    buffer.push(curr);
  }
  flush();

  return phrases;
}

/**
 * Bagi satu kalimat/frasa menjadi estimasi timing per kata
 * secara proporsional berdasarkan panjang karakter tiap kata.
 */
export function distributeWordsTiming(
  text: string,
  startMs: number,
  endMs: number,
): CaptionWord[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const totalDuration = Math.max(100, endMs - startMs);
  const weights = words.map((w) => Math.max(1, w.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = startMs;
  return words.map((word, idx) => {
    const share = (weights[idx] / totalWeight) * totalDuration;
    const wStart = cursor;
    const wEnd = idx === words.length - 1 ? endMs : cursor + share;
    cursor = wEnd;
    return {
      text: word,
      startMs: wStart,
      endMs: wEnd,
    };
  });
}
