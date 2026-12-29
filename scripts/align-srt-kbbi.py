"""
Selaraskan file .srt hasil transkripsi Whisper dengan teks naskah asli (KBBI & ejaan tepat),
sambil mempertahankan timestamp audio kata-per-kata dari Whisper.

Contoh:
  python scripts/align-srt-kbbi.py `
    --srt public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt `
    --script results/002_2026-12-28_bahaya-upf/input/script-clean.txt `
    --output public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt
"""

import argparse
import difflib
import re
from pathlib import Path


def to_ms(tc: str) -> int:
    hh, mm, ss, ms = map(int, re.split(r"[:.,]", tc.strip()))
    return ((hh * 60 + mm) * 60 + ss) * 1000 + ms


def fmt_ms(ms: int) -> str:
    ms = max(0, int(round(ms)))
    hh = ms // 3_600_000
    ms %= 3_600_000
    mm = ms // 60_000
    ms %= 60_000
    ss = ms // 1_000
    ms %= 1_000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def norm(word: str) -> str:
    return re.sub(r"[^\w]", "", word.lower())


def load_srt(path: Path) -> list[tuple[int, int, str]]:
    raw = path.read_text(encoding="utf-8")
    blocks = [b.strip() for b in re.split(r"\n\s*\n", raw.strip()) if b.strip()]
    cues: list[tuple[int, int, str]] = []
    for block in blocks:
        lines = block.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        start_raw, end_raw = lines[1].split("-->")
        text = " ".join(lines[2:]).strip()
        if text:
            cues.append((to_ms(start_raw), to_ms(end_raw), text))
    return cues


def align_kbbi(
    srt_cues: list[tuple[int, int, str]],
    ref_words: list[str],
) -> list[tuple[int, int, str]]:
    sm = difflib.SequenceMatcher(
        None,
        [norm(c[2]) for c in srt_cues],
        [norm(w) for w in ref_words],
    )
    out: list[tuple[int, int, str]] = []

    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for offset in range(j2 - j1):
                s_ms, e_ms, _ = srt_cues[i1 + offset]
                out.append((s_ms, e_ms, ref_words[j1 + offset]))
        elif tag == "replace":
            span_start = srt_cues[i1][0]
            span_end = srt_cues[i2 - 1][1]
            words = ref_words[j1:j2]
            weights = [max(1, len(w)) for w in words]
            total_weight = sum(weights)
            total_dur = max(len(words) * 50, span_end - span_start)
            cursor = float(span_start)
            for idx, (word, weight) in enumerate(zip(words, weights)):
                share = (weight / total_weight) * total_dur
                w_start = int(round(cursor))
                w_end = span_end if idx == len(words) - 1 else int(round(cursor + share))
                w_end = max(w_start + 50, w_end)
                out.append((w_start, w_end, word))
                cursor += share
        elif tag == "insert":
            # Sisipkan tepat di antara cue sebelum dan sesudah
            prev_end = out[-1][1] if out else 0
            next_start = srt_cues[i1][0] if i1 < len(srt_cues) else prev_end + 400
            words = ref_words[j1:j2]
            step = max(50, (next_start - prev_end) // max(1, len(words)))
            cursor = prev_end
            for word in words:
                out.append((cursor, cursor + step, word))
                cursor += step
        # 'delete': buang kata halusinasi/pecahan ekstra dari Whisper

    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Selaraskan SRT Whisper dengan naskah KBBI")
    parser.add_argument("--srt", required=True, help="File .srt hasil Whisper")
    parser.add_argument("--script", required=True, help="File naskah bersih (.txt)")
    parser.add_argument("--output", required=True, help="File output .srt yang sudah rapi")
    args = parser.parse_args()

    srt_cues = load_srt(Path(args.srt))
    ref_words = Path(args.script).read_text(encoding="utf-8").split()
    aligned = align_kbbi(srt_cues, ref_words)

    blocks = [
        f"{idx}\n{fmt_ms(s)} --> {fmt_ms(e)}\n{word}"
        for idx, (s, e, word) in enumerate(aligned, start=1)
    ]
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n\n".join(blocks) + "\n", encoding="utf-8")
    print(f"Selesai! {len(srt_cues)} cue Whisper -> {len(aligned)} cue KBBI di {out_path}")


if __name__ == "__main__":
    main()
