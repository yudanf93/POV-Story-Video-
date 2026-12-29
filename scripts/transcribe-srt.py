"""
Transkripsi audio MP3/WAV menjadi subtitle SRT kata-per-kata menggunakan faster-whisper (lokal & gratis).

Contoh:
  python scripts/transcribe-srt.py `
    --input public/episodes/002_2026-12-28_bahaya-upf/voiceover.mp3 `
    --output public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt `
    --language id `
    --model small
"""

import argparse
from pathlib import Path


def format_srt_time(seconds: float) -> str:
    total_ms = max(0, int(round(seconds * 1000)))
    hh = total_ms // 3_600_000
    rem = total_ms % 3_600_000
    mm = rem // 60_000
    rem = rem % 60_000
    ss = rem // 1_000
    ms = rem % 1_000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def main() -> None:
    parser = argparse.ArgumentParser(description="Transkripsi audio ke SRT kata-per-kata (faster-whisper)")
    parser.add_argument("--input", required=True, help="Path file audio (.mp3/.wav)")
    parser.add_argument("--output", required=True, help="Path output subtitle (.srt)")
    parser.add_argument("--language", default="id", help="Kode bahasa (default: id)")
    parser.add_argument("--model", default="small", help="Ukuran model whisper: tiny, base, small, medium")
    parser.add_argument("--transcript-out", default=None, help="Opsional: simpan transkrip segmen ke .txt")
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise SystemExit("faster-whisper belum terinstall. Jalankan: pip install faster-whisper") from exc

    audio_path = Path(args.input)
    if not audio_path.exists():
        raise SystemExit(f"File audio tidak ditemukan: {audio_path}")

    print(f"Memuat model faster-whisper '{args.model}' (CPU int8)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    print(f"Mentranskripsi {audio_path} (bahasa={args.language})...")
    segments, info = model.transcribe(
        str(audio_path),
        language=args.language,
        word_timestamps=True,
        vad_filter=True,
    )

    word_blocks: list[str] = []
    segment_lines: list[str] = []
    idx = 1
    last_end = 0.0

    for seg in segments:
        text = seg.text.strip()
        if text:
            segment_lines.append(f"[{format_srt_time(seg.start)} --> {format_srt_time(seg.end)}] {text}")
            print(f"[{seg.start:6.1f}s - {seg.end:6.1f}s] {text}", flush=True)
        last_end = max(last_end, seg.end)

        if seg.words:
            for w in seg.words:
                word_text = w.word.strip()
                if not word_text:
                    continue
                start_s = max(0.0, w.start)
                end_s = max(start_s + 0.05, w.end)
                word_blocks.append(f"{idx}\n{format_srt_time(start_s)} --> {format_srt_time(end_s)}\n{word_text}")
                idx += 1
        elif text:
            word_blocks.append(f"{idx}\n{format_srt_time(seg.start)} --> {format_srt_time(seg.end)}\n{text}")
            idx += 1

    output_srt = Path(args.output)
    output_srt.parent.mkdir(parents=True, exist_ok=True)
    output_srt.write_text("\n\n".join(word_blocks) + ("\n" if word_blocks else ""), encoding="utf-8")

    if args.transcript_out:
        transcript_path = Path(args.transcript_out)
        transcript_path.parent.mkdir(parents=True, exist_ok=True)
        transcript_path.write_text("\n".join(segment_lines) + "\n", encoding="utf-8")

    print(
        f"Selesai! {len(word_blocks)} cue tersimpan di {output_srt} "
        f"(durasi terdeteksi: {info.duration:.2f}s, akhir kata: {last_end:.2f}s)"
    )


if __name__ == "__main__":
    main()
