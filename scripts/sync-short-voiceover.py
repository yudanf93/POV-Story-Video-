"""
Auto-sync satu perintah untuk Shorts saat user mengabarkan "voiceover.mp3 done":
1. Transkripsi public/episodes/<folder>/voiceover.mp3 -> subtitles-raw.srt (faster-whisper)
2. Align teks & angka ke results/<folder>/input/script-clean.txt -> subtitles.srt (KBBI)
3. Hapus subtitles-raw.srt sementara
4. Hitung ulang durationSec tiap beat di src/data/*.ts berdasarkan timestamp subtitles.srt
5. Uncomment field voiceover & srt di src/data/*.ts (jika masih dikomentari)

Contoh:
  python scripts/sync-short-voiceover.py --code S007
  python scripts/sync-short-voiceover.py --code S006 --skip-transcribe --dry-run
"""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def to_sec(tc: str) -> float:
    parts = [int(p) for p in re.split(r"[:.,]", tc.strip())]
    hh, mm, ss, ms = parts
    return hh * 3600 + mm * 60 + ss + ms / 1000.0


def norm_tok(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def load_srt_words(path: Path) -> list[tuple[float, float, str]]:
    raw = path.read_text(encoding="utf-8")
    blocks = [b.strip() for b in re.split(r"\n\s*\n", raw.strip()) if b.strip()]
    out: list[tuple[float, float, str]] = []
    for block in blocks:
        lines = block.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        start_s, end_s = lines[1].split("-->")
        text = " ".join(lines[2:]).strip()
        if text:
            out.append((to_sec(start_s), to_sec(end_s), text))
    return out


def find_episode_paths(code: str) -> tuple[str, Path, Path, Path]:
    code_prefix = f"{code}_"
    results_dir = ROOT / "results"
    matches = sorted(
        d for d in results_dir.iterdir() if d.is_dir() and d.name.startswith(code_prefix)
    )
    if not matches:
        raise SystemExit(f"Folder results/{code_prefix}* tidak ditemukan.")
    ep_results = matches[0]
    folder_name = ep_results.name
    ep_public = ROOT / "public" / "episodes" / folder_name

    data_dir = ROOT / "src" / "data"
    ts_match: Path | None = None
    for ts_file in sorted(data_dir.glob("*.ts")):
        content = ts_file.read_text(encoding="utf-8")
        if f"id: '{folder_name}'" in content or f'id: "{folder_name}"' in content:
            ts_match = ts_file
            break
    if ts_match is None:
        raise SystemExit(f"File data src/data/*.ts dengan id '{folder_name}' tidak ditemukan.")

    return folder_name, ep_results, ep_public, ts_match


def detect_audio_duration(audio_path: Path, fallback_end: float) -> float:
    """Ambil durasi audio akurat via ffprobe/ffmpeg jika tersedia, atau fallback."""
    try:
        from faster_whisper.audio import decode_audio

        wav = decode_audio(str(audio_path), sampling_rate=16000)
        return len(wav) / 16000.0
    except Exception:
        return fallback_end


def parse_beats(ts_text: str) -> list[dict[str, object]]:
    pattern = re.compile(
        r"(id:\s*'(beat-[^']+)'\s*,\s*durationSec:\s*([0-9.]+)\s*,\s*narration:\s*'((?:\\'|[^'])*)')",
        re.MULTILINE,
    )
    beats: list[dict[str, object]] = []
    for m in pattern.finditer(ts_text):
        bid = m.group(2)
        narration = m.group(4).replace("\\'", "'")
        dur_match = re.search(r"durationSec:\s*([0-9.]+)", m.group(1))
        assert dur_match is not None
        dur_abs_start = m.start(1) + dur_match.start(1)
        dur_abs_end = m.start(1) + dur_match.end(1)
        beats.append(
            {
                "id": bid,
                "old_dur": float(m.group(3)),
                "narration": narration,
                "dur_span": (dur_abs_start, dur_abs_end),
            }
        )
    return beats


def locate_beat_starts(
    beats: list[dict[str, object]], cues: list[tuple[float, float, str]]
) -> list[float]:
    cue_tokens = [norm_tok(c[2]) for c in cues]
    starts: list[float] = []
    cursor = 0
    total_cues = len(cues)

    for b_idx, beat in enumerate(beats):
        nar_tokens = [norm_tok(w) for w in str(beat["narration"]).split() if norm_tok(w)]
        if b_idx == 0:
            starts.append(0.0)
            cursor = max(1, len(nar_tokens))
            continue

        if not nar_tokens or cursor >= total_cues:
            starts.append(cues[-1][1] if cues else 0.0)
            continue

        # Cari pencocokan 3 token awal (fallback 2 -> 1) di jendela [cursor - 6, cursor + 18]
        best_idx: int | None = None
        lo = max(0, cursor - 6)
        hi = min(total_cues, cursor + 18)

        for k in (3, 2, 1):
            head = nar_tokens[: min(k, len(nar_tokens))]
            for j in range(lo, hi - len(head) + 1):
                if cue_tokens[j : j + len(head)] == head:
                    best_idx = j
                    break
            if best_idx is not None:
                break

        if best_idx is None:
            print(
                f"PERINGATAN: kata pembuka '{beat['narration'][:36]}' ({beat['id']}) "
                f"tidak ketemu eksak dekat cue #{cursor + 1}; pakai posisi perkiraan."
            )
            best_idx = min(cursor, total_cues - 1)

        starts.append(cues[best_idx][0])
        cursor = best_idx + max(1, len(nar_tokens))

    return starts


def run_step(cmd: list[str], env: dict[str, str] | None = None) -> None:
    print(">>", " ".join(cmd), flush=True)
    res = subprocess.run(cmd, cwd=str(ROOT), env=env)
    if res.returncode != 0:
        raise SystemExit(f"Perintah gagal (exit {res.returncode}): {' '.join(cmd)}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Auto-sync voiceover ElevenLabs ke SRT + Short data")
    parser.add_argument("--code", required=True, help="Kode Short, mis. S006 atau S007")
    parser.add_argument("--model", default="base", help="Model faster-whisper (default: base)")
    parser.add_argument("--online", action="store_true", help="Izinkan download model HuggingFace")
    parser.add_argument("--tail-sec", type=float, default=0.5, help="Buffer penutup setelah akhir audio (detik)")
    parser.add_argument("--skip-transcribe", action="store_true", help="Lewati Whisper & pakai subtitles.srt yang ada")
    parser.add_argument("--no-boost", action="store_true", help="Lewati normalisasi loudness (-14 LUFS) voiceover.mp3")
    parser.add_argument("--dry-run", action="store_true", help="Hanya tampilkan hasil timing tanpa edit .ts")
    args = parser.parse_args()

    code = args.code.upper()
    folder_name, ep_results, ep_public, ts_file = find_episode_paths(code)

    audio_path = ep_public / "voiceover.mp3"
    script_clean = ep_results / "input" / "script-clean.txt"
    srt_path = ep_public / "subtitles.srt"
    raw_srt = ep_public / "subtitles-raw.srt"

    if not audio_path.exists():
        raise SystemExit(f"File audio belum ditemukan: {audio_path}")
    if not script_clean.exists():
        raise SystemExit(f"File naskah bersih tidak ditemukan: {script_clean}")

    if not args.skip_transcribe:
        if not args.no_boost:
            run_step(
                [
                    sys.executable,
                    "scripts/boost-voiceover.py",
                    "--code",
                    code,
                ]
            )
        env = os.environ.copy()
        if not args.online:
            env["HF_HUB_OFFLINE"] = "1"
        run_step(
            [
                sys.executable,
                "scripts/transcribe-srt.py",
                "--input",
                str(audio_path),
                "--output",
                str(raw_srt),
                "--language",
                "id",
                "--model",
                args.model,
            ],
            env=env,
        )
        run_step(
            [
                sys.executable,
                "scripts/align-srt-kbbi.py",
                "--srt",
                str(raw_srt),
                "--script",
                str(script_clean),
                "--output",
                str(srt_path),
            ]
        )
        if raw_srt.exists():
            raw_srt.unlink()

    if not srt_path.exists():
        raise SystemExit(f"File subtitles.srt tidak ditemukan: {srt_path}")

    cues = load_srt_words(srt_path)
    if not cues:
        raise SystemExit(f"subtitles.srt kosong: {srt_path}")

    last_word_end = cues[-1][1]
    audio_dur = detect_audio_duration(audio_path, last_word_end)
    total_target = round(max(audio_dur, last_word_end) + args.tail_sec, 2)

    ts_text = ts_file.read_text(encoding="utf-8")
    beats = parse_beats(ts_text)
    if not beats:
        raise SystemExit(f"Tidak ada beat ditemukan di {ts_file}")

    starts = locate_beat_starts(beats, cues)
    new_durs: list[float] = []
    for i in range(len(beats)):
        s = starts[i]
        e = starts[i + 1] if i + 1 < len(beats) else total_target
        new_durs.append(round(max(0.5, e - s), 2))

    # Koreksi pembulatan kecil pada beat terakhir agar jumlah persis == total_target
    diff = round(total_target - sum(new_durs), 2)
    new_durs[-1] = round(max(0.5, new_durs[-1] + diff), 2)

    print(f"\n=== Sync Ringkasan: {folder_name} ===")
    print(f"File data     : {ts_file.relative_to(ROOT)}")
    print(f"Total cues    : {len(cues)}")
    print(f"Audio durasi  : {audio_dur:.2f}s (akhir kata: {last_word_end:.2f}s)")
    print(f"Target video  : {total_target:.2f}s (buffer +{args.tail_sec:.2f}s)\n")
    print(f"{'Beat':<10} {'Start':>7} {'Lama':>7} {'Baru':>7}  Narasi")
    print("-" * 78)
    cum = 0.0
    for beat, st, nd in zip(beats, starts, new_durs):
        preview = str(beat["narration"])[:36]
        print(f"{beat['id']:<10} {st:7.2f} {beat['old_dur']:7.2f} {nd:7.2f}  {preview}")
        cum += nd
    print("-" * 78)
    print(f"Total durasi baru: {cum:.2f}s")

    if args.dry_run:
        print("\n[dry-run] Tidak ada file .ts yang diubah.")
        return

    # Ganti durationSec dari belakang ke depan supaya offset span tetap valid
    updated = ts_text
    for beat, nd in sorted(zip(beats, new_durs), key=lambda x: x[0]["dur_span"][0], reverse=True):
        a, b = beat["dur_span"]
        val = f"{nd:g}" if nd == int(nd) else f"{nd:.2f}".rstrip("0")
        updated = updated[:a] + val + updated[b:]

    # Uncomment voiceover & srt jika masih dikomentari
    updated = re.sub(r"^\s*//\s*Aktifkan setelah file voiceover\.mp3.*\r?\n", "", updated, flags=re.MULTILINE)
    updated = re.sub(
        r"^(\s*)//\s*(voiceover:\s*'[^']+',)",
        r"\1\2",
        updated,
        flags=re.MULTILINE,
    )
    updated = re.sub(
        r"^(\s*)//\s*(srt:\s*'[^']+',)",
        r"\1\2",
        updated,
        flags=re.MULTILINE,
    )

    ts_file.write_text(updated, encoding="utf-8")
    print(f"\nSelesai! File diperbarui: {ts_file.relative_to(ROOT)}")
    print(f"Langkah selanjutnya: cek `npm run typecheck`, lalu render manual dengan `npm run render:{code.lower()}`.")


if __name__ == "__main__":
    main()
