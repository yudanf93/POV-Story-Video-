#!/usr/bin/env python3
"""
Two-pass EBU R128 loudness normalizer for Mas Budi (@infoMasBudi) voiceover.mp3.
Uses Remotion's bundled ffmpeg.exe (falls back to system ffmpeg) to bring quiet
ElevenLabs voiceovers up to YouTube broadcast loudness (-14 LUFS, -1.0 dBTP)
without clipping or changing duration.

Usage:
  python scripts/boost-voiceover.py --code S008
  python scripts/boost-voiceover.py --input public/episodes/S008_.../voiceover.mp3
  python scripts/boost-voiceover.py --code S008 --target-lufs -14.0 --force
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_EP_DIR = ROOT / "public" / "episodes"


def find_ffmpeg() -> str:
    win_bundled = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
    if win_bundled.exists():
        return str(win_bundled)
    remotion_dir = ROOT / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for match in remotion_dir.rglob("ffmpeg.exe"):
            return str(match)
        for match in remotion_dir.rglob("ffmpeg"):
            if match.is_file():
                return str(match)
    sys_ffmpeg = shutil.which("ffmpeg")
    if sys_ffmpeg:
        return sys_ffmpeg
    raise SystemExit("ERROR: ffmpeg tidak ditemukan di node_modules/@remotion maupun PATH.")


def resolve_audio_from_code(code: str) -> Path:
    target = code.strip().lower()
    if not PUBLIC_EP_DIR.exists():
        raise SystemExit(f"ERROR: Folder {PUBLIC_EP_DIR} tidak ditemukan.")
    for d in sorted(PUBLIC_EP_DIR.iterdir()):
        if not d.is_dir():
            continue
        if d.name.lower() == target or d.name.lower().startswith(target + "_"):
            mp3 = d / "voiceover.mp3"
            if mp3.exists():
                return mp3
            raise SystemExit(f"ERROR: voiceover.mp3 tidak ditemukan di {d}")
    raise SystemExit(f"ERROR: Episode '{code}' tidak ditemukan di {PUBLIC_EP_DIR}")


def parse_duration_sec(stderr_text: str) -> float:
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", stderr_text)
    if not m:
        return 0.0
    h, mi, s = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return h * 3600 + mi * 60 + s


def measure_loudness(ffmpeg: str, audio_path: Path, target_lufs: float, true_peak: float) -> tuple[dict, float]:
    cmd = [
        ffmpeg,
        "-hide_banner",
        "-i",
        str(audio_path),
        "-af",
        f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=11:print_format=json",
        "-f",
        "null",
        "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise SystemExit(f"ERROR: Gagal mengukur loudness ({audio_path}):\n{res.stderr[-600:]}")

    dur = parse_duration_sec(res.stderr)
    m = re.search(r"\{\s*\"input_i\"[\s\S]*?\}", res.stderr)
    if not m:
        raise SystemExit(f"ERROR: Output JSON loudnorm tidak ditemukan:\n{res.stderr[-600:]}")
    return json.loads(m.group(0)), dur


def main() -> int:
    parser = argparse.ArgumentParser(description="Normalisasi loudness voiceover.mp3 ke standar YouTube (-14 LUFS)")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--code", help="Kode episode (mis. S008)")
    group.add_argument("--input", help="Path langsung ke file voiceover.mp3")
    parser.add_argument("--target-lufs", type=float, default=-14.0, help="Target integrated LUFS (default: -14.0)")
    parser.add_argument("--true-peak", type=float, default=-1.0, help="Target true peak dBTP (default: -1.0)")
    parser.add_argument("--min-lufs", type=float, default=-15.5, help="Lewati jika sudah >= nilai ini (default: -15.5)")
    parser.add_argument("--force", action="store_true", help="Tetap normalisasi walau sudah cukup keras")
    args = parser.parse_args()

    audio_path = resolve_audio_from_code(args.code) if args.code else Path(args.input).resolve()
    if not audio_path.exists():
        raise SystemExit(f"ERROR: File tidak ditemukan: {audio_path}")

    ffmpeg = find_ffmpeg()
    stats_before, dur_before = measure_loudness(ffmpeg, audio_path, args.target_lufs, args.true_peak)
    in_i = float(stats_before["input_i"])
    in_tp = float(stats_before["input_tp"])

    print(f"=== BOOST VOICEOVER · {audio_path.parent.name} ===")
    print(f"Sebelum : {in_i:.1f} LUFS | True Peak {in_tp:.1f} dBTP | Durasi {dur_before:.2f}s")

    if not args.force and in_i >= args.min_lufs:
        print(f"Lewati  : Sudah cukup keras (>= {args.min_lufs:.1f} LUFS). Pakai --force untuk paksa.")
        return 0

    tmp_path = audio_path.with_name(audio_path.stem + ".boost-tmp.mp3")
    af = (
        f"loudnorm=I={args.target_lufs}:TP={args.true_peak}:LRA=11"
        f":measured_I={stats_before['input_i']}"
        f":measured_TP={stats_before['input_tp']}"
        f":measured_LRA={stats_before['input_lra']}"
        f":measured_thresh={stats_before['input_thresh']}"
        f":offset={stats_before['target_offset']}"
        f":linear=true"
    )
    cmd = [
        ffmpeg,
        "-y",
        "-hide_banner",
        "-i",
        str(audio_path),
        "-af",
        af,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(tmp_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not tmp_path.exists() or tmp_path.stat().st_size < 1000:
        if tmp_path.exists():
            tmp_path.unlink()
        raise SystemExit(f"ERROR: Gagal normalisasi audio:\n{res.stderr[-600:]}")

    stats_after, dur_after = measure_loudness(ffmpeg, tmp_path, args.target_lufs, args.true_peak)
    if dur_before > 0 and abs(dur_after - dur_before) > 0.25:
        tmp_path.unlink()
        raise SystemExit(
            f"ERROR: Durasi berubah terlalu jauh ({dur_before:.2f}s -> {dur_after:.2f}s). File asli tidak diubah."
        )

    os.replace(tmp_path, audio_path)
    out_i = float(stats_after["input_i"])
    out_tp = float(stats_after["input_tp"])
    gain_db = out_i - in_i
    print(f"Sesudah : {out_i:.1f} LUFS | True Peak {out_tp:.1f} dBTP | Durasi {dur_after:.2f}s ({gain_db:+.1f} dB)")
    print(f"Selesai : {audio_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
