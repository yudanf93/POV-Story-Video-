"""
Generate voiceover MP3 + subtitle SRT gratis menggunakan Edge TTS.

Contoh pemakaian:
  pip install edge-tts
  python scripts/generate-tts.py \
    --input results/001_contoh-pembuka/input/script.md \
    --output public/episodes/001_contoh-pembuka/voiceover.mp3 \
    --srt results/001_contoh-pembuka/project/subtitles.srt \
    --voice id-ID-ArdiNeural \
    --rate -4%
"""

import argparse
import asyncio
import re
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

BIAN_LOUDNORM_FILTER = "loudnorm=I=-16:TP=-1.5:LRA=7"


def find_ffmpeg() -> Path | None:
    """Cari binary ffmpeg di PATH, lalu fallback ke ffmpeg bawaan Remotion."""
    system_ff = shutil.which("ffmpeg")
    if system_ff:
        return Path(system_ff)
    remotion_ff = (
        Path(__file__).resolve().parent.parent
        / "node_modules"
        / "@remotion"
        / "compositor-win32-x64-msvc"
        / "ffmpeg.exe"
    )
    if remotion_ff.exists():
        return remotion_ff
    return None


def _dsp_bian_vocal_chain(samples: "object", sr: int) -> "object":
    """
    Studio vocal EQ + gentle compressor (pure NumPy, tanpa filter ffmpeg tambahan)
    agar karakter vokal lebih hangat, jernih & netral ala Bian:
    - High-pass 75 Hz
    - +3.0 dB @ 170 Hz (body hangat)
    - -2.5 dB @ 450 Hz (kurangi kesan boxy/mendem)
    - +2.2 dB @ 3200 Hz (artikulasi jernih)
    - -1.5 dB @ 7500 Hz (haluskan sibilance TTS)
    - Kompresor lembut (ratio 2.5:1 di atas -20 dBFS, attack/release halus)
    """
    import numpy as np

    x = samples.astype(np.float32)
    n = x.shape[0]
    if n == 0:
        return x

    # FFT-based zero-phase parametric EQ + smooth high-pass
    freqs = np.fft.rfftfreq(n, d=1.0 / float(sr))
    spec = np.fft.rfft(x)

    # Smooth 2nd-order Butterworth-like high-pass at 75 Hz
    f_hp = 75.0
    hp_gain = 1.0 / np.sqrt(1.0 + (f_hp / np.maximum(freqs, 1e-3)) ** 4)

    def bell_db(center_hz: float, gain_db: float, q: float) -> "np.ndarray":
        # Gaussian-in-log-frequency bell approximation (smooth phase-free mastering EQ)
        bw = 1.0 / (q * 1.4)
        log_dist = np.log2(np.maximum(freqs, 1.0) / center_hz)
        return gain_db * np.exp(-0.5 * (log_dist / bw) ** 2)

    eq_db = (
        bell_db(170.0, 3.0, 1.2)
        + bell_db(450.0, -2.5, 1.4)
        + bell_db(3200.0, 2.2, 1.2)
        + bell_db(7500.0, -1.5, 1.5)
    )
    eq_gain = hp_gain * (10.0 ** (eq_db / 20.0))
    y = np.fft.irfft(spec * eq_gain, n=n).astype(np.float32)

    # Smooth RMS envelope compressor (-20 dB threshold, 2.5:1 ratio)
    win = max(1, int(sr * 0.015))
    sq = y * y
    kernel = np.ones(win, dtype=np.float32) / float(win)
    rms = np.sqrt(np.convolve(sq, kernel, mode="same") + 1e-10)
    db = 20.0 * np.log10(np.maximum(rms, 1e-6))

    thresh = -20.0
    ratio = 2.5
    over = np.maximum(0.0, db - thresh)
    gain_red_db = over * (1.0 - 1.0 / ratio)
    comp_gain = 10.0 ** ((2.0 - gain_red_db) / 20.0)  # +2 dB gentle makeup

    # Smooth gain curve to prevent pumping artifacts
    smooth_win = max(1, int(sr * 0.035))
    comp_gain = np.convolve(
        comp_gain,
        np.ones(smooth_win, dtype=np.float32) / float(smooth_win),
        mode="same",
    )
    y = y * comp_gain

    # True-peak safety limiter ceiling at -1.0 dBFS before loudnorm
    peak = float(np.max(np.abs(y)))
    if peak > 0.89:
        y = y * (0.89 / peak)
    return y


def master_voiceover(raw_mp3: Path, final_mp3: Path) -> None:
    """Terapkan studio vocal mastering agar lebih hangat, jernih & netral ala Bian."""
    ffmpeg = find_ffmpeg()
    if not ffmpeg:
        print("Peringatan: ffmpeg tidak ditemukan, melewati proses mastering.")
        raw_mp3.replace(final_mp3)
        return

    import numpy as np

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_in_wav = Path(tmp_dir) / "in.wav"
        tmp_out_wav = Path(tmp_dir) / "out.wav"

        # 1) Decode MP3 -> 44.1kHz mono WAV (preserves exact duration)
        dec = subprocess.run(
            [
                str(ffmpeg),
                "-y",
                "-i",
                str(raw_mp3),
                "-ac",
                "1",
                "-ar",
                "44100",
                "-c:a",
                "pcm_s16le",
                str(tmp_in_wav),
            ],
            capture_output=True,
            text=True,
        )
        if dec.returncode != 0:
            raise SystemExit(
                f"Decode ffmpeg gagal (kode {dec.returncode}):\n{dec.stderr.strip()}"
            )

        # 2) Pure NumPy EQ + gentle compressor
        with wave.open(str(tmp_in_wav), "rb") as wf:
            sr = wf.getframerate()
            raw_frames = wf.readframes(wf.getnframes())
        samples = np.frombuffer(raw_frames, dtype=np.int16).astype(np.float32) / 32768.0
        processed = _dsp_bian_vocal_chain(samples, sr)
        int16_out = np.clip(processed * 32767.0, -32768, 32767).astype(np.int16)
        with wave.open(str(tmp_out_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(int16_out.tobytes())

        # 3) Loudness normalize (-16 LUFS) & encode final 192k 44.1kHz MP3
        enc = subprocess.run(
            [
                str(ffmpeg),
                "-y",
                "-i",
                str(tmp_out_wav),
                "-af",
                BIAN_LOUDNORM_FILTER,
                "-ar",
                "44100",
                "-b:a",
                "192k",
                str(final_mp3),
            ],
            capture_output=True,
            text=True,
        )
        if enc.returncode != 0:
            raise SystemExit(
                f"Encode ffmpeg gagal (kode {enc.returncode}):\n{enc.stderr.strip()}"
            )

    raw_mp3.unlink(missing_ok=True)
    print(
        f"Mastering vokal Bian-style selesai via NumPy DSP + {ffmpeg.name} "
        f"(192k, 44100Hz, -16 LUFS)."
    )


def clean_script_text(raw: str) -> str:
    """Buang heading markdown & komentar HTML agar tidak ikut dibaca TTS."""
    lines = []
    for line in raw.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith("#") or stripped.startswith(">"):
            continue
        if stripped.startswith("<!--") and stripped.endswith("-->"):
            continue
        # Hapus penekanan markdown sederhana
        cleaned = re.sub(r"[*_`]+", "", stripped)
        lines.append(cleaned)
    return "\n".join(lines)


async def generate_audio_and_srt(
    text: str,
    output_mp3: Path,
    output_srt: Path | None,
    voice: str,
    rate: str,
    pitch: str,
) -> None:
    try:
        import edge_tts
    except ImportError as exc:
        raise SystemExit(
            "edge-tts belum terinstall. Jalankan: pip install edge-tts"
        ) from exc

    output_mp3.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary",
    )

    submaker = edge_tts.SubMaker() if output_srt else None

    with output_mp3.open("wb") as audio_file:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif submaker and chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                submaker.feed(chunk)

    if output_srt and submaker:
        output_srt.parent.mkdir(parents=True, exist_ok=True)
        output_srt.write_text(submaker.get_srt(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate voiceover gratis (Edge TTS)")
    parser.add_argument("--input", required=True, help="Path file naskah (.md atau .txt)")
    parser.add_argument("--output", required=True, help="Path output audio (.mp3)")
    parser.add_argument("--srt", default=None, help="Path output subtitle (.srt), opsional")
    parser.add_argument(
        "--preset",
        choices=["default", "bian"],
        default="default",
        help="Preset karakter suara: 'bian' (neutral, calm, clear + mastering studio)",
    )
    parser.add_argument(
        "--no-master",
        action="store_true",
        help="Lewati mastering ffmpeg meskipun memakai --preset bian",
    )
    parser.add_argument(
        "--voice",
        default=None,
        help="Nama suara Edge TTS (default: id-ID-ArdiNeural)",
    )
    parser.add_argument("--rate", default=None, help="Kecepatan bicara (mis. -1%%, -4%%)")
    parser.add_argument("--pitch", default=None, help="Nada bicara (mis. -3Hz, +0Hz)")
    args = parser.parse_args()

    if args.preset == "bian":
        voice = args.voice or "id-ID-ArdiNeural"
        rate = args.rate if args.rate is not None else "-1%"
        pitch = args.pitch if args.pitch is not None else "-3Hz"
    else:
        voice = args.voice or "id-ID-ArdiNeural"
        rate = args.rate if args.rate is not None else "-4%"
        pitch = args.pitch if args.pitch is not None else "+0Hz"

    input_path = Path(args.input)
    if not input_path.exists():
        raise SystemExit(f"File naskah tidak ditemukan: {input_path}")

    text = clean_script_text(input_path.read_text(encoding="utf-8"))
    if not text.strip():
        raise SystemExit("Naskah kosong setelah dibersihkan.")

    output_mp3 = Path(args.output)
    output_srt = Path(args.srt) if args.srt else None
    use_master = args.preset == "bian" and not args.no_master
    tts_target = output_mp3.with_suffix(".raw.mp3") if use_master else output_mp3

    print(
        f"Generating TTS: preset={args.preset}, voice={voice}, rate={rate}, "
        f"pitch={pitch}, master={use_master}"
    )

    asyncio.run(
        generate_audio_and_srt(
            text=text,
            output_mp3=tts_target,
            output_srt=output_srt,
            voice=voice,
            rate=rate,
            pitch=pitch,
        )
    )
    if use_master:
        master_voiceover(tts_target, output_mp3)

    print(f"Selesai! Audio tersimpan di: {output_mp3}")
    if output_srt:
        print(f"Subtitle tersimpan di: {output_srt}")


if __name__ == "__main__":
    main()
