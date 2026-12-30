#!/usr/bin/env python3
"""
Indonesian Title + Thumbnail Pairing Linter for Mas Budi (@infoMasBudi).
Adapted from Jakeschincariol/youtube-agent-skill (skills/yt-package/title.py), MIT License.

Usage:
  python scripts/title-lint.py --title "..." --thumb "..."
  python scripts/title-lint.py --code S007
  python scripts/title-lint.py --all
  python scripts/title-lint.py --all --json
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
RESULTS_DIR = ROOT_DIR / "results"

ALLOWED_ACRONYMS = {
    "UPF", "UMP", "TJ", "MRT", "LRT", "ODOL", "ETLE", "BTS", "OJK", "BMKG",
    "KAI", "PPN", "DTP", "GBK", "PIK", "TMII", "DKI", "BINA", "PELNI", "KBBI",
    "AI", "DIY", "RI", "BI", "BPS", "POV", "BBM", "FNB", "SK", "UMKM", "IDR",
    "CCTV", "GPS", "VPN", "URL", "WIM", "KRL", "PBB", "QRIS", "PNS", "ASN",
}

STOPWORDS_ID = {
    "di", "ke", "dari", "dan", "yang", "ini", "itu", "untuk", "atau", "tapi",
    "dengan", "pada", "adalah", "ada", "bisa", "jadi", "akan", "saat", "nya",
    "aja", "saja", "dalam", "juga", "tidak", "nggak", "gak", "masih", "lebih",
    "paling", "mulai", "baru", "bukan", "bikin", "sampai", "seru", "mana",
    "apa", "siapa", "kenapa", "kok", "rp", "jt", "t", "s", "d",
}

BANNED_CLICKBAIT_RE = re.compile(
    r"\b(?:halo\s+guys|luar\s+biasa\s+banget|auto\s+kaya|dijamin\s+100%|gak\s+bakal\s+percaya|mencengangkan|wajib\s+banget|viral\s+banget)\b",
    flags=re.I,
)

WEAK_START_RE = re.compile(
    r"^\s*(?:video\s+ini|penjelasan\s+tentang|pembahasan|episode\s+\d+|selamat\s+datang|mari\s+kita)",
    flags=re.I,
)

CONCRETE_RE = re.compile(
    r"(?:\d+|rp\s*\d+|%|persen|\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b|\b(?:ump|ojk|bmkg|kai|bts|odol|etle|tj|mrt|lrt|transjakarta|jogja|jakarta|upf|kamojang|malioboro|tugu|gbk|paylater|pelni|bina)\b)",
    flags=re.I,
)


def tokenize_significant(text: str) -> list[str]:
    clean = re.sub(r"[^a-zA-Z0-9\s]", " ", (text or "").lower())
    out = []
    seen = set()
    for tok in clean.split():
        if len(tok) < 2:
            continue
        if tok in STOPWORDS_ID:
            continue
        if tok not in seen:
            seen.add(tok)
            out.append(tok)
    return out


def lint_packaging(title: str, thumb: str = "") -> dict:
    t = re.sub(r"\s+", " ", (title or "").strip())
    th = re.sub(r"\s+", " ", (thumb or "").strip())

    score = 100
    issues: list[dict] = []

    def add_issue(level: str, code: str, penalty: int, message: str) -> None:
        nonlocal score
        score -= penalty
        issues.append({"level": level, "code": code, "penalty": penalty, "message": message})

    # 1. Panjang judul
    tlen = len(t)
    if tlen > 100:
        add_issue("FAIL", "TITLE_OVER_100", 30, f"Judul {tlen} karakter (melebihi batas keras YouTube 100 karakter).")
    elif tlen > 65:
        add_issue("WARN", "TITLE_LONG", 10, f"Judul {tlen} karakter (ideal desktop ≤60, aman ≤65).")
    else:
        issues.append({"level": "PASS", "code": "TITLE_LEN", "penalty": 0, "message": f"Panjang judul ideal ({tlen} karakter)."})

    # 2. Mobile 40-char front-loading
    mobile_preview = (t[:40].rstrip() + "...") if tlen > 40 else t
    first_40 = t[:40]
    if WEAK_START_RE.search(first_40):
        add_issue("WARN", "WEAK_OPENING", 10, "40 karakter pertama dibuka frasa lemah — taruh subjek/angka di depan.")
    elif not CONCRETE_RE.search(first_40) and "?" not in first_40:
        add_issue("WARN", "FRONTLOAD_WEAK", 10, "40 karakter pertama belum memuat angka/entitas/tanda tanya kuat.")
    else:
        issues.append({"level": "PASS", "code": "FRONTLOAD", "penalty": 0, "message": "40 karakter pertama langsung menampilkan inti topik."})

    # 3. Sinyal konkret
    if not CONCRETE_RE.search(t):
        add_issue("WARN", "NO_CONCRETE", 10, "Tambahkan angka, tanggal, persen, atau nama entitas spesifik di judul.")

    # 4. ALL-CAPS berlebih
    caps_words = []
    for raw_word in re.findall(r"\b[A-Z]{3,}\b", t):
        if raw_word not in ALLOWED_ACRONYMS:
            caps_words.append(raw_word)
    if len(caps_words) > 2:
        add_issue("WARN", "EXCESS_CAPS", 8, f"Terlalu banyak kata ALL-CAPS non-akronim: {', '.join(caps_words)} (maks. 2).")

    # 5. Clickbait / banned words
    banned_match = BANNED_CLICKBAIT_RE.findall(t)
    if banned_match:
        add_issue("FAIL", "BANNED_CLICKBAIT", 15, f"Mengandung kata terlarang/clickbait: {', '.join(set(m.lower() for m in banned_match))}.")

    # 6. Thumbnail word count & duplicate check
    thumb_words = [w for w in re.split(r"\s+", th) if re.search(r"[A-Za-z0-9]", w)] if th else []
    thumb_word_count = len(thumb_words)
    dup_words: list[str] = []

    if th:
        if thumb_word_count > 6:
            add_issue("FAIL", "THUMB_TOO_LONG", 16, f"Teks thumbnail {thumb_word_count} kata (terlalu padat di HP, target ≤4 kata).")
        elif thumb_word_count > 4:
            add_issue("WARN", "THUMB_SLIGHTLY_LONG", 8, f"Teks thumbnail {thumb_word_count} kata (ideal maksimal 4 kata).")
        else:
            issues.append({"level": "PASS", "code": "THUMB_LEN", "penalty": 0, "message": f"Teks thumbnail ringkas ({thumb_word_count} kata)."})

        t_tokens = set(tokenize_significant(t))
        th_tokens = tokenize_significant(th)
        dup_words = [w for w in th_tokens if w in t_tokens]
        ratio = (len(dup_words) / len(th_tokens)) if th_tokens else 0.0

        if len(dup_words) >= 3 or (len(dup_words) >= 2 and ratio >= 0.5):
            add_issue(
                "FAIL",
                "DUP_TITLE_THUMB",
                20,
                f"Duplikasi judul & thumbnail ({', '.join(dup_words)}). Ganti teks thumbnail dengan reaksi/kontras pelengkap.",
            )
        elif len(dup_words) >= 2 or ratio >= 0.35:
            add_issue(
                "WARN",
                "DUP_PARTIAL",
                10,
                f"Ada kata berulang antara judul & thumbnail ({', '.join(dup_words)}). Pertimbangkan variasi pelengkap.",
            )
        else:
            issues.append({"level": "PASS", "code": "NO_DUP", "penalty": 0, "message": "Judul & thumbnail saling melengkapi (duplikasi minimal)."})

    score = max(0, min(100, score))
    if score >= 80:
        verdict = "SIAP UPLOAD"
    elif score >= 60:
        verdict = "PERLU POLES"
    else:
        verdict = "REVISI PACKAGING"

    return {
        "title": t,
        "thumbnailHeadline": th,
        "titleLen": tlen,
        "mobilePreview": mobile_preview,
        "thumbWordCount": thumb_word_count,
        "duplicateWords": dup_words,
        "score": score,
        "verdict": verdict,
        "issues": issues,
    }


def find_episode_dir(code: str) -> Path | None:
    if not RESULTS_DIR.exists():
        return None
    target = code.strip().lower()
    for d in sorted(RESULTS_DIR.iterdir()):
        if not d.is_dir() or d.name.startswith("_"):
            continue
        if d.name.lower() == target or d.name.lower().startswith(target + "_"):
            return d
    return None


def print_detail(label: str, res: dict) -> None:
    print(f"\n=== TITLE & THUMBNAIL LINT · {label} ===")
    print(f"Skor    : {res['score']}/100  [{res['verdict']}]")
    print(f"Judul   : ({res['titleLen']} char) {res['title']}")
    print(f"Mobile  : {res['mobilePreview']}")
    if res["thumbnailHeadline"]:
        print(f"Thumb   : ({res['thumbWordCount']} kata) {res['thumbnailHeadline']}")
    print("-" * 64)
    for iss in res["issues"]:
        pen = f" (-{iss['penalty']})" if iss["penalty"] else ""
        print(f"  [{iss['level']:<4}] {iss['message']}{pen}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Linter pasangan Judul + Thumbnail Bahasa Indonesia")
    parser.add_argument("--title", help="Judul YouTube")
    parser.add_argument("--thumb", default="", help="Headline teks thumbnail")
    parser.add_argument("--code", help="Kode episode (baca results/<KODE>_*/output/yt-metadata.json)")
    parser.add_argument("--all", action="store_true", help="Audit semua episode yang punya output/yt-metadata.json")
    parser.add_argument("--json", action="store_true", help="Output dalam format JSON")
    args = parser.parse_args()

    if args.title:
        res = lint_packaging(args.title, args.thumb)
        if args.json:
            print(json.dumps(res, ensure_ascii=False, indent=2))
        else:
            print_detail("MANUAL", res)
        return 0

    if args.code:
        ep_dir = find_episode_dir(args.code)
        if not ep_dir:
            print(f"ERROR: Episode '{args.code}' tidak ditemukan.", file=sys.stderr)
            return 1
        meta_path = ep_dir / "output" / "yt-metadata.json"
        if not meta_path.exists():
            print(f"ERROR: {meta_path} tidak ditemukan.", file=sys.stderr)
            return 1
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        res = lint_packaging(meta.get("title", ""), meta.get("thumbnailHeadline", ""))
        res["episode"] = ep_dir.name
        if args.json:
            print(json.dumps(res, ensure_ascii=False, indent=2))
        else:
            print_detail(ep_dir.name, res)
        return 0

    if args.all:
        rows = []
        for d in sorted(RESULTS_DIR.iterdir()):
            if not d.is_dir() or d.name.startswith("_"):
                continue
            meta_path = d / "output" / "yt-metadata.json"
            if not meta_path.exists():
                continue
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            r = lint_packaging(meta.get("title", ""), meta.get("thumbnailHeadline", ""))
            r["code"] = d.name.split("_")[0]
            r["episode"] = d.name
            rows.append(r)
        if args.json:
            print(json.dumps(rows, ensure_ascii=False, indent=2))
        else:
            print("\n=== AUDIT PACKAGING (JUDUL + THUMBNAIL) · SEMUA EPISODE ===")
            print(f"{'KODE':<6} {'SKOR':<7} {'STATUS':<17} {'LEN':<5} {'THB':<4} {'DUPLIKASI'}")
            print("-" * 92)
            for r in rows:
                dups = ", ".join(r["duplicateWords"]) if r["duplicateWords"] else "-"
                print(
                    f"{r['code']:<6} {r['score']:>3}/100 {r['verdict']:<17} "
                    f"{r['titleLen']:>3}ch {r['thumbWordCount']:>2}w  {dups}"
                )
        return 0

    parser.error("Gunakan salah satu: --title, --code, atau --all.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
