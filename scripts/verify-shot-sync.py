"""
Verifikasi sinkronisasi setiap shot di episode*.ts terhadap subtitles.srt,
serta cek keberadaan seluruh file aset (gambar, video, audio) di folder public/.

Contoh:
  python scripts/verify-shot-sync.py
  python scripts/verify-shot-sync.py --ts src/data/episode003Jogja.ts --srt public/episodes/003_2026-12-29_tahun-baru-jogja/subtitles.srt
"""

import argparse
import pathlib
import re
import sys


def to_seconds(tc: str) -> float:
    hh, mm, ss, ms = map(int, re.split(r"[:.,]", tc.strip()))
    return hh * 3600 + mm * 60 + ss + ms / 1000.0


def load_srt(path: pathlib.Path) -> list[tuple[float, float, str]]:
    raw = path.read_text(encoding="utf-8")
    cues: list[tuple[float, float, str]] = []
    for block in re.split(r"\n\s*\n", raw.strip()):
        lines = block.splitlines()
        if len(lines) >= 3 and "-->" in lines[1]:
            s_raw, e_raw = lines[1].split("-->")
            cues.append((to_seconds(s_raw), to_seconds(e_raw), " ".join(lines[2:]).strip()))
    return cues


def main() -> int:
    parser = argparse.ArgumentParser(description="Verifikasi sinkronisasi shot terhadap SRT")
    parser.add_argument("--ts", default="src/data/episode002Upf.ts", help="Path file data episode (.ts)")
    parser.add_argument(
        "--srt",
        default="public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt",
        help="Path file subtitles.srt",
    )
    args = parser.parse_args()

    root = pathlib.Path(__file__).resolve().parent.parent
    ts_path = root / args.ts
    srt_path = root / args.srt

    ts_text = ts_path.read_text(encoding="utf-8")
    # Abaikan baris komentar agar IMG() / audio yang dikomentari tidak dihitung
    active_lines = [l for l in ts_text.splitlines() if not l.lstrip().startswith("//")]
    active_ts = "\n".join(active_lines)

    cues = load_srt(srt_path)

    # Detect IMG base path from const IMG = (name: string) => `.../${name}`;
    img_base_m = re.search(r"const\s+IMG\s*=\s*\([^)]*\)\s*=>\s*`([^`]+)\$\{name\}`", active_ts)
    img_base = img_base_m.group(1) if img_base_m else "episodes/002_2026-12-28_bahaya-upf/images/"

    # Check referenced assets
    missing: list[str] = []
    img_names = sorted(set(re.findall(r"IMG\('([^']+)'\)", active_ts)))
    for name in img_names:
        p = root / "public" / img_base / name
        if not p.exists():
            missing.append(str(p))

    for key in ("voiceover", "srt", "bgm", "whoosh", "pop", "chime", "click", "firework"):
        m = re.search(rf"\b{key}:\s*'([^']+)'", active_ts)
        if m:
            p = root / "public" / m.group(1)
            if not p.exists():
                missing.append(str(p))

    # Parse shots
    blocks = re.split(r"\{\s*\n\s*id:\s*'", active_ts)[1:]
    t = 0.0
    print(f"=== Verifikasi Sinkronisasi {ts_path.name} ({len(cues)} cue SRT) ===\n")
    shot_count = 0
    for b in blocks:
        sid = b.split("'", 1)[0]
        if not sid.startswith("shot-"):
            continue
        dur_m = re.search(r"durationSec:\s*([0-9.]+)", b)
        if not dur_m:
            continue
        dur = float(dur_m.group(1))
        shot_count += 1

        tags = []
        if "endCard:" in b:
            tags.append("[ENDCARD]")
        elif "comparisonChart:" in b:
            m = re.search(r"title:\s*'([^']+)'", b)
            tags.append(f"[CHART: {m.group(1) if m else ''}]")
        elif "financeCard:" in b:
            m = re.search(r"value:\s*'([^']+)'", b)
            tags.append(f"[CARD: {m.group(1) if m else ''}]")
        elif "callout:" in b:
            m = re.search(r"callout:\s*\{\s*text:\s*'([^']+)'", b)
            tags.append(f"[CALLOUT: {m.group(1) if m else ''}]")
        if "subscribeCta: true" in b:
            tags.append("[CTA]")
        if "fireworks: true" in b:
            tags.append("[FW]")

        spoken = " ".join(w for s, _, w in cues if t - 0.15 <= s < t + min(dur, 6.0))
        mm, ss = int(t // 60), t % 60
        print(f"{sid}  {mm}:{ss:04.1f} ({dur:4.1f}s)  {' '.join(tags)}")
        if spoken:
            print(f"         SPOKEN: {spoken[:95]}")
        elif "endCard:" in b:
            print("         SPOKEN: (sunyi / kartu penutup)")
        t += dur

    print(f"\nTotal shots: {shot_count} | Total durasi: {t:.1f}s ({int(t // 60)}:{t % 60:04.1f})")
    print(f"Cue SRT terakhir: {cues[-1][1]:.2f}s ({cues[-1][2]})")
    print(f"Aset gambar/video unik: {len(img_names)} | Aset hilang: {len(missing)}")
    if missing:
        for p in missing:
            print(f"  MISSING: {p}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
