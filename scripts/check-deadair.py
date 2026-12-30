#!/usr/bin/env python3
"""
Read-only SRT Dead-Air, Filler & Repeat Detector for Mas Budi (@infoMasBudi).
Adapted from Jakeschincariol/youtube-agent-skill (skills/yt-edit/deadair.py), MIT License.

Usage:
  python scripts/check-deadair.py --code S007
  python scripts/check-deadair.py --srt public/episodes/S007_.../subtitles.srt --floor 0.75
  python scripts/check-deadair.py --code S007 --json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_EP_DIR = ROOT_DIR / "public" / "episodes"

FILLER_ONLY_SET = {
    "eh", "em", "emm", "emmm", "anu", "hmm", "hm", "uh", "uhm",
    "yaa", "gitu", "nah", "oke", "ee", "eee", "aa", "aaa",
}

VALID_REDUPLICATIONS = {
    "hati", "masing", "tiba", "sama", "jalan", "lama", "orang", "hal",
    "kira", "rata", "pelan", "buru", "diam", "buah", "sayur", "tempat",
    "kota", "anak", "teman", "kadang", "sehari", "terus", "besar", "kecil",
    "siap", "baik", "macam", "bener", "benar", "apa", "siapa", "mana",
    "lagi", "tiba", "sebentar", "jauh", "dekat", "satu", "dua", "tiga",
    "bapak", "ibu", "bumbu", "obat", "bunga", "barang", "kertas", "hari",
    "malam", "pagi", "sore", "minggu", "bulan", "tahun", "sisa", "kata",
    "tiba", "pelan", "cepat", "santai", "tiba", "bukan",
}


def parse_timestamp(ts: str) -> float:
    m = re.match(r"(\d+):(\d+):(\d+)[,.](\d+)", ts.strip())
    if not m:
        return 0.0
    h, mi, s, ms = int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4))
    return h * 3600 + mi * 60 + s + ms / 1000.0


def fmt_mmss(sec: float) -> str:
    sec = max(0.0, sec)
    m = int(sec // 60)
    s = sec - m * 60
    return f"{m:02d}:{s:04.1f}"


def parse_srt(path: Path) -> list[dict]:
    raw = path.read_text(encoding="utf-8-sig")
    blocks = re.split(r"\r?\n\r?\n+", raw.strip())
    cues = []
    for block in blocks:
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if len(lines) < 2:
            continue
        ts_idx = 1 if "-->" in lines[1] else (0 if "-->" in lines[0] else -1)
        if ts_idx == -1:
            continue
        start_s, end_s = lines[ts_idx].split("-->")
        text = " ".join(lines[ts_idx + 1 :]).strip()
        if not text:
            continue
        cues.append({
            "index": len(cues) + 1,
            "start": parse_timestamp(start_s),
            "end": parse_timestamp(end_s),
            "text": text,
        })
    return cues


def normalize_word(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def is_valid_reduplication(word: str, raw_prev: str, raw_curr: str) -> bool:
    if "-" in raw_prev or "-" in raw_curr:
        return True
    if word in VALID_REDUPLICATIONS:
        return True
    return False


def analyze_srt(path: Path, floor: float) -> dict:
    cues = parse_srt(path)
    findings: list[dict] = []
    total_dead = 0.0

    prev_end = 0.0
    prev_last_word = ""
    prev_last_raw = ""

    for cue in cues:
        gap = cue["start"] - prev_end
        if gap > floor:
            total_dead += gap
            label = "Jeda awal" if cue["index"] == 1 else "Jeda kosong"
            findings.append({
                "type": "DEAD",
                "at": fmt_mmss(prev_end),
                "startSec": round(prev_end, 2),
                "durationSec": round(gap, 2),
                "detail": f"{label} {gap:.2f}d sebelum \"{cue['text'][:45]}\"",
            })

        raw_words = cue["text"].split()
        norm_words = [normalize_word(w) for w in raw_words if normalize_word(w)]

        # Filler-only cue
        if norm_words and all(w in FILLER_ONLY_SET for w in norm_words):
            findings.append({
                "type": "FILLER",
                "at": fmt_mmss(cue["start"]),
                "startSec": round(cue["start"], 2),
                "durationSec": round(max(0.0, cue["end"] - cue["start"]), 2),
                "detail": f"Filler tunggal: \"{cue['text']}\"",
            })

        # Repeat across cue boundary
        if norm_words and prev_last_word and norm_words[0] == prev_last_word:
            if not is_valid_reduplication(norm_words[0], prev_last_raw, raw_words[0]):
                findings.append({
                    "type": "REPEAT",
                    "at": fmt_mmss(cue["start"]),
                    "startSec": round(cue["start"], 2),
                    "durationSec": 0.0,
                    "detail": f"Kata berulang lintas cue: \"{norm_words[0]}\"",
                })

        # Repeat within cue
        for i in range(1, len(norm_words)):
            if norm_words[i] == norm_words[i - 1] and len(norm_words[i]) >= 2:
                # Match corresponding raw tokens approximately
                r_prev = raw_words[i - 1] if i - 1 < len(raw_words) else norm_words[i - 1]
                r_curr = raw_words[i] if i < len(raw_words) else norm_words[i]
                if not is_valid_reduplication(norm_words[i], r_prev, r_curr):
                    findings.append({
                        "type": "REPEAT",
                        "at": fmt_mmss(cue["start"]),
                        "startSec": round(cue["start"], 2),
                        "durationSec": 0.0,
                        "detail": f"Kata berulang: \"{norm_words[i]} {norm_words[i]}\" di \"{cue['text'][:45]}\"",
                    })

        prev_end = cue["end"]
        if norm_words:
            prev_last_word = norm_words[-1]
            prev_last_raw = raw_words[-1]

    duration = cues[-1]["end"] if cues else 0.0
    counts = {
        "DEAD": sum(1 for f in findings if f["type"] == "DEAD"),
        "FILLER": sum(1 for f in findings if f["type"] == "FILLER"),
        "REPEAT": sum(1 for f in findings if f["type"] == "REPEAT"),
    }

    return {
        "srtPath": str(path),
        "floorSec": floor,
        "cueCount": len(cues),
        "durationSec": round(duration, 2),
        "durationFormatted": fmt_mmss(duration),
        "totalDeadAirSec": round(total_dead, 2),
        "counts": counts,
        "findings": findings,
    }


def resolve_srt_from_code(code: str) -> tuple[Path | None, bool]:
    if not PUBLIC_EP_DIR.exists():
        return None, False
    target = code.strip().lower()
    for d in sorted(PUBLIC_EP_DIR.iterdir()):
        if not d.is_dir():
            continue
        if d.name.lower() == target or d.name.lower().startswith(target + "_"):
            srt = d / "subtitles.srt"
            if srt.exists():
                return srt, d.name.upper().startswith("S")
    return None, False


def main() -> int:
    parser = argparse.ArgumentParser(description="Deteksi jeda mati (dead-air), filler, & kata berulang dari SRT")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--code", help="Kode episode (mis. 002, S007)")
    group.add_argument("--srt", help="Path langsung ke file .srt")
    parser.add_argument("--floor", type=float, default=None, help="Ambang dead-air dalam detik (default: 0.75 Shorts, 1.2 panjang)")
    parser.add_argument("--json", action="store_true", help="Output dalam format JSON")
    args = parser.parse_args()

    is_short = False
    if args.code:
        srt_path, is_short = resolve_srt_from_code(args.code)
        if not srt_path:
            print(f"ERROR: subtitles.srt untuk episode '{args.code}' tidak ditemukan di public/episodes/.", file=sys.stderr)
            return 1
    else:
        srt_path = Path(args.srt)
        if not srt_path.exists():
            print(f"ERROR: File '{srt_path}' tidak ditemukan.", file=sys.stderr)
            return 1
        is_short = "/S0" in str(srt_path).replace("\\", "/")

    floor = args.floor if args.floor is not None else (0.75 if is_short else 1.2)
    report = analyze_srt(srt_path, floor)

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0

    print(f"\n=== CEK DEAD-AIR & FILLER · {srt_path.parent.name} ===")
    print(f"File       : {report['srtPath']}")
    print(f"Durasi     : {report['durationFormatted']} ({report['cueCount']} cue) · ambang jeda > {floor:.2f}d")
    print(
        f"Ringkasan  : DEAD={report['counts']['DEAD']} ({report['totalDeadAirSec']:.2f}d) · "
        f"FILLER={report['counts']['FILLER']} · REPEAT={report['counts']['REPEAT']}"
    )
    print("-" * 74)
    if not report["findings"]:
        print("  [OK] Tidak ada dead-air panjang, filler tunggal, atau kata berulang mencurigakan!")
    else:
        for f in report["findings"]:
            print(f"  [{f['type']:<6}] {f['at']}  {f['detail']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
