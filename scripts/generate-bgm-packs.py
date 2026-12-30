"""
Generate 2 seamless-loop background music (BGM) packs for Shorts & explainer moods:
  - public/audio/bgm/upbeat-promo.wav  (cerah & enerjik untuk promo/diskon/wisata)
  - public/audio/bgm/tense-alert.wav   (serius/investigatif untuk peringatan/utang/kebijakan)

Semua frekuensi diselaraskan ke bilangan bulat siklus dalam 32.0 detik (loop-snapped)
sehingga sambungan loop benar-benar mulus tanpa suara klik.
"""

import wave
from pathlib import Path
import numpy as np

SR = 44100
DUR = 32.0
N = int(SR * DUR)


def snap_hz(freq: float, dur: float = DUR) -> float:
    """Bulatkan frekuensi agar menyelesaikan jumlah siklus penuh dalam `dur` detik."""
    return max(1, round(freq * dur)) / dur


def write_wav(path: Path, samples: np.ndarray, peak: float = 0.42) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    max_abs = float(np.max(np.abs(samples)))
    if max_abs > 1e-6:
        samples = samples * (peak / max_abs)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    size_mb = path.stat().st_size / (1024 * 1024)
    print(f"Tersimpan: {path} ({DUR:.1f}s, {SR}Hz, peak={peak:.2f}, {size_mb:.2f} MB)")


def build_upbeat_promo() -> np.ndarray:
    """
    Cerah, ringan & semangat (C major - G major - A minor - F major @ ~120 BPM).
    Cocok untuk diskon, promo kuliner, liburan, dan perayaan.
    """
    t = np.arange(N, dtype=np.float64) / SR
    mix = np.zeros(N, dtype=np.float64)

    # 8 bar x 4s = 32s (4 chord progression cycles x 2s per chord? Let's do 4s per chord x 2 rounds)
    chords = [
        [261.63, 329.63, 392.00],  # C major
        [196.00, 246.94, 293.66],  # G major
        [220.00, 261.63, 329.63],  # A minor
        [174.61, 220.00, 261.63],  # F major
    ]
    bar_sec = 4.0

    # Warm pad chords with smooth cosine crossfade envelopes
    for i in range(8):
        chord = chords[i % 4]
        t0 = i * bar_sec
        s0 = int(t0 * SR)
        s1 = int((t0 + bar_sec) * SR)
        local_t = np.arange(s1 - s0, dtype=np.float64) / SR
        env = np.sin(np.pi * local_t / bar_sec) ** 0.45
        seg = np.zeros(s1 - s0, dtype=np.float64)
        for hz in chord:
            f = snap_hz(hz, bar_sec)
            seg += 0.22 * np.sin(2 * np.pi * f * local_t)
            seg += 0.08 * np.sin(2 * np.pi * (f * 2.0) * local_t)
        mix[s0:s1] += seg * env * 0.48

    # Gentle upbeat marimba-like pluck arpeggio every 0.5s (120 BPM eighth-feel)
    step = 0.5
    total_steps = int(DUR / step)
    for k in range(total_steps):
        chord = chords[int((k * step) // bar_sec) % 4]
        note_hz = snap_hz(chord[k % 3] * 2.0, step)
        s0 = int(k * step * SR)
        s1 = min(N, int((k + 1) * step * SR))
        lt = np.arange(s1 - s0, dtype=np.float64) / SR
        pluck_env = np.exp(-lt * 10.5) * (1.0 - np.exp(-lt * 180.0))
        note = np.sin(2 * np.pi * note_hz * lt) + 0.25 * np.sin(2 * np.pi * note_hz * 2.0 * lt)
        accent = 1.0 if (k % 2 == 0) else 0.65
        mix[s0:s1] += note * pluck_env * 0.24 * accent

    # Soft bass pulse on every 1.0s beat
    beat = 1.0
    for b in range(int(DUR / beat)):
        chord = chords[int((b * beat) // bar_sec) % 4]
        bass_hz = snap_hz(chord[0] * 0.5, beat)
        s0 = int(b * beat * SR)
        s1 = min(N, int((b + 1) * beat * SR))
        lt = np.arange(s1 - s0, dtype=np.float64) / SR
        b_env = np.exp(-lt * 5.2) * (1.0 - np.exp(-lt * 90.0))
        mix[s0:s1] += np.sin(2 * np.pi * bass_hz * lt) * b_env * 0.34

    # Subtle bright top sparkle (very quiet harmonic shimmer)
    shimmer = np.sin(2 * np.pi * snap_hz(523.25) * t) * 0.03 * (0.5 + 0.5 * np.sin(2 * np.pi * snap_hz(0.25) * t))
    mix += shimmer
    return mix


def build_tense_alert() -> np.ndarray:
    """
    Serius / investigatif modern (D minor - Bb major - G minor - A sus/minor).
    Cocok untuk topik utang, kenaikan biaya, inflasi, peringatan, dan kebijakan tegas.
    """
    t = np.arange(N, dtype=np.float64) / SR
    mix = np.zeros(N, dtype=np.float64)

    chords = [
        [146.83, 220.00, 261.63],  # Dm7 feel
        [116.54, 174.61, 220.00],  # Bbmaj7 feel
        [130.81, 196.00, 233.08],  # Gm/C tension
        [110.00, 164.81, 220.00],  # Am/A5
    ]
    bar_sec = 4.0

    # Deep dark ambient pad
    for i in range(8):
        chord = chords[i % 4]
        t0 = i * bar_sec
        s0 = int(t0 * SR)
        s1 = int((t0 + bar_sec) * SR)
        lt = np.arange(s1 - s0, dtype=np.float64) / SR
        env = np.sin(np.pi * lt / bar_sec) ** 0.5
        seg = np.zeros(s1 - s0, dtype=np.float64)
        for hz in chord:
            f = snap_hz(hz, bar_sec)
            seg += 0.25 * np.sin(2 * np.pi * f * lt)
            seg += 0.06 * np.sin(2 * np.pi * (f * 1.5) * lt)
        mix[s0:s1] += seg * env * 0.45

    # Low suspense bass pulse every 1.0s
    beat = 1.0
    for b in range(int(DUR / beat)):
        chord = chords[int((b * beat) // bar_sec) % 4]
        bass_hz = snap_hz(chord[0] * 0.5, beat)
        s0 = int(b * beat * SR)
        s1 = min(N, int((b + 1) * beat * SR))
        lt = np.arange(s1 - s0, dtype=np.float64) / SR
        b_env = np.exp(-lt * 4.0) * (1.0 - np.exp(-lt * 70.0))
        mix[s0:s1] += np.sin(2 * np.pi * bass_hz * lt) * b_env * 0.42

    # Crisp subtle news-ticker pulse every 0.5s
    tick_step = 0.5
    rng = np.random.default_rng(2027)
    for k in range(int(DUR / tick_step)):
        s0 = int(k * tick_step * SR)
        tick_len = min(int(0.032 * SR), N - s0)
        lt = np.arange(tick_len, dtype=np.float64) / SR
        tone_hz = 1320.0 if k % 4 == 0 else 990.0
        tick_env = np.exp(-lt * 130.0)
        noise = rng.normal(0.0, 0.05, size=tick_len)
        accent = 0.075 if k % 2 == 0 else 0.035
        mix[s0 : s0 + tick_len] += (np.sin(2 * np.pi * tone_hz * lt) + noise) * tick_env * accent

    # Slow sub breathing modulation (loop-safe)
    lfo = 0.88 + 0.12 * np.sin(2 * np.pi * snap_hz(0.125) * t)
    mix *= lfo
    return mix


def main() -> None:
    out_dir = Path("public/audio/bgm")
    write_wav(out_dir / "upbeat-promo.wav", build_upbeat_promo(), peak=0.40)
    write_wav(out_dir / "tense-alert.wav", build_tense_alert(), peak=0.42)


if __name__ == "__main__":
    main()
