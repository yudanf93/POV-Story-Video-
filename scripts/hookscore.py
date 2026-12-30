#!/usr/bin/env python3
"""
Indonesian Hook Pre-Scorer for Mas Budi (@infoMasBudi).
Adapted from Jakeschincariol/youtube-agent-skill (skills/yt-script/hookscore.py), MIT License.

Usage:
  python scripts/hookscore.py --hook "Mulai 6 Januari truk ODOL resmi dilarang..."
  python scripts/hookscore.py --code S007
  python scripts/hookscore.py --all
  python scripts/hookscore.py --file hooks.txt --json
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
HOOKS_DB_PATH = Path(__file__).resolve().parent / "lib" / "hooks-id.json"

MONTH_RE = r"\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|okt|nov|des)\b"
NUMBER_RE = r"(?:\brp\s*\d[\d.,]*|\d+[.,]?\d*\s*(?:%|persen|ribu|rb|juta|jt|miliar|triliun|t|jam|menit|detik|hari|bulan|tahun|meter|km|mal|spot|tempat|penonton)\b|\b\d{1,2}\s+" + MONTH_RE[2:] + r"|\b202\d\b|\b\d+\b)"
ENTITY_RE = r"\b(?:ump|ojk|bmkg|kai|bts|odol|etle|tj|mrt|lrt|transjakarta|pelni|gbk|bina|upf|kemenhub|kemenpar|bps|bi|dki|jogja|yogyakarta|jakarta|malioboro|tugu|kaliurang|kamojang|venus|quadrantid|perihelion|paylater|nataru|ancol|monas|tmii|pik|bundaran\s+hi|great\s+sale|mas\s+budi)\b"
VAGUE_RE = r"\b(?:hal\s+menarik|sesuatu\s+yang|banyak\s+orang\s+bilang|info\s+penting|berita\s+menarik|topik\s+menarik|fakta\s+unik\s+banget)\b"

ADDRESS_RE = r"\b(?:kamu|kalian|sobat|kita|dompetmu|gajimu|ongkosmu|pekerja|warga|penumpang|keluarga|anak\s+muda|penonton)\b"
IMPERATIVE_RE = r"\b(?:bayangkan|jangan\s+sampai|mulai|cek|hati-hati|simak|bingung|siap-siap|waspada|stop|tunggu\s+dulu)\b"
GENERIC_OPEN_RE = r"(?:^\s*(?:halo\s+guys|hai\s+semuanya|selamat\s+datang|assalamualaikum|di\s+video\s+kali\s+ini|kembali\s+lagi\s+bersama|pada\s+kesempatan\s+kali\s+ini))"

STAKES_RE = r"\b(?:rugi|untung|impas|naik|turun|utang|paylater|bahaya|hoax|hoaks|diskon|promo|potongan|sale|gratis|ketinggalan|macet|dilarang|tilang|sanksi|sembako|hemat|lelah|penyakit|obesitas|diabetes|hipertensi|aman|panas\s+ekstrem|seru|salah\s+pilih|tembus|meledak|habis|bengkak|mahal|murah|ancaman|rusak|lumpuh|kaget|fomo|jebakan)\b"
CURIOSITY_RE = r"(?:\?|\btapi\b|\bnamun\b|\bpadahal\b|\bbenarkah\b|\bkenapa\b|\bmengapa\b|\bkok\b|\bternyata\b|\bsebenarnya\b|\batau\b|\bbukan\b|\bjangan\b|\brahasia\b|\bhampir\b|\bresmi\b|\bpaling\b|\bjustru\b|\bkatanya\b|\bserunya\b|—|\.\.\.)"

FIX_TIPS = {
    "SPECIFICITY": "Tambahkan angka konkret, Rp/persen, tanggal, atau nama instansi/lokasi nyata (mis. 'Rp2,8 triliun', '6 Januari', 'OJK').",
    "ADDRESS": "Sapa atau libatkan penonton langsung di kalimat pertama ('kamu', 'kalian', 'pekerja', 'bayangkan', 'jangan sampai').",
    "STAKES": "Perjelas dampak langsung ke dompet, waktu, kesehatan, atau keamanan penonton (rugi/untung/naik/turun/ketinggalan).",
    "CURIOSITY": "Sisipkan celah rasa ingin tahu: kontras ('tapi/padahal/justru'), klaim yang diuji ('benarkah/katanya'), atau pertanyaan ('?').",
    "BREVITY": "Padatkan hook ke 10–26 kata (sekitar 3–8 detik bicara) agar punchy dan tidak bertele-tele.",
}


def load_hook_formulas() -> list[dict]:
    if not HOOKS_DB_PATH.exists():
        return []
    return json.loads(HOOKS_DB_PATH.read_text(encoding="utf-8"))


def clamp(value: float, lo: float = 0.0, hi: float = 100.0) -> int:
    return int(round(max(lo, min(hi, value))))


def classify_formula(text: str, formulas: list[dict]) -> dict | None:
    low = text.lower()
    best = None
    best_hits = 0
    for item in formulas:
        hits = 0
        for pat in item.get("keywords", []):
            if re.search(pat, low):
                hits += 1
        if hits > best_hits:
            best_hits = hits
            best = item
    return best if best_hits > 0 else None


def score_hook(text: str, formulas: list[dict] | None = None) -> dict:
    clean = re.sub(r"\s+", " ", (text or "").strip())
    low = clean.lower()
    words = [w for w in re.split(r"\s+", clean) if re.search(r"[A-Za-z0-9]", w)]
    word_count = len(words)

    if formulas is None:
        formulas = load_hook_formulas()

    # 1. SPECIFICITY
    num_hits = len(re.findall(NUMBER_RE, low))
    month_hits = len(re.findall(MONTH_RE, low))
    entity_hits = len(re.findall(ENTITY_RE, low))
    vague_hits = len(re.findall(VAGUE_RE, low))
    spec = 32 + min(34, num_hits * 18) + min(16, month_hits * 10) + min(26, entity_hits * 13) - vague_hits * 18

    # 2. ADDRESS
    addr_hits = len(re.findall(ADDRESS_RE, low))
    imp_hits = len(re.findall(IMPERATIVE_RE, low))
    generic_open = 1 if re.search(GENERIC_OPEN_RE, low) else 0
    addr = 38 + min(38, addr_hits * 22) + min(30, imp_hits * 20) - generic_open * 32

    # 3. STAKES
    stakes_hits = len(re.findall(STAKES_RE, low))
    stakes = 30 + min(70, stakes_hits * 23)

    # 4. CURIOSITY
    cur_hits = len(re.findall(CURIOSITY_RE, low))
    has_q = 1 if "?" in clean else 0
    curiosity = 32 + min(52, cur_hits * 17) + has_q * 18

    # 5. BREVITY (ideal 10–26 words)
    if 10 <= word_count <= 26:
        brevity = 100
    elif 7 <= word_count <= 9:
        brevity = 82
    elif 27 <= word_count <= 34:
        brevity = 80
    elif word_count < 7:
        brevity = max(25, 40 + word_count * 6)
    else:
        brevity = max(20, 80 - (word_count - 34) * 3)

    dims = {
        "SPECIFICITY": clamp(spec),
        "ADDRESS": clamp(addr),
        "STAKES": clamp(stakes),
        "CURIOSITY": clamp(curiosity),
        "BREVITY": clamp(brevity),
    }

    mean_score = sum(dims.values()) / len(dims)
    min_score = min(dims.values())
    composite = clamp(0.6 * mean_score + 0.4 * min_score)

    weakest_key = min(dims, key=lambda k: dims[k])
    if composite >= 75:
        verdict = "KUAT"
    elif composite >= 55:
        verdict = "CUKUP"
    else:
        verdict = "PERLU REVISI"

    formula = classify_formula(clean, formulas)
    tips = [FIX_TIPS[weakest_key]]
    if generic_open:
        tips.insert(0, "Hapus salam/pembuka klise di detik pertama — langsung masuk ke paradoks atau fakta inti.")

    return {
        "hook": clean,
        "wordCount": word_count,
        "score": composite,
        "verdict": verdict,
        "dimensions": dims,
        "weakest": weakest_key,
        "formula": formula["name"] if formula else "Umum / Belum Terklasifikasi",
        "formulaId": formula["id"] if formula else None,
        "tips": tips,
    }


def extract_first_hook_from_text(raw: str) -> str:
    lines = []
    for line in raw.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("---") or s.startswith(">"):
            continue
        if re.match(r"^(?:sumber|referensi|catatan)\s*:", s, flags=re.I):
            break
        # Skip greeting lines if they appear first
        if re.match(r"^(?:assalamualaikum|waalaikum|halo,?\s*sobat\s+youtube)", s, flags=re.I) and not lines:
            continue
        s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
        s = re.sub(r"\*([^*]+)\*", r"\1", s)
        lines.append(s)
        if len(" ".join(lines).split()) >= 28:
            break

    joined = re.sub(r"\s+", " ", " ".join(lines)).strip()
    if not joined:
        return ""

    # Take first 1–2 sentences up to ~32 words
    parts = re.split(r"(?<=[.!?])\s+", joined)
    chosen = parts[0]
    if len(chosen.split()) < 12 and len(parts) > 1:
        combined = f"{parts[0]} {parts[1]}"
        if len(combined.split()) <= 38:
            chosen = combined
    return chosen.strip()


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


def read_episode_hook(ep_dir: Path) -> str:
    clean_path = ep_dir / "input" / "script-clean.txt"
    md_path = ep_dir / "input" / "script.md"
    if clean_path.exists():
        text = clean_path.read_text(encoding="utf-8")
        hook = extract_first_hook_from_text(text)
        if hook:
            return hook
    if md_path.exists():
        text = md_path.read_text(encoding="utf-8")
        return extract_first_hook_from_text(text)
    return ""


def make_bar(val: int, width: int = 12) -> str:
    filled = round((val / 100.0) * width)
    return "█" * filled + "░" * (width - filled)


def print_single_result(label: str, res: dict) -> None:
    print(f"\n=== HOOK SCORE · {label} ===")
    print(f"Skor    : {res['score']}/100  [{res['verdict']}]")
    print(f"Formula : {res['formula']}")
    print(f"Kata    : {res['wordCount']} kata (ideal: 10–26)")
    print(f"Hook    : \"{res['hook']}\"")
    print("-" * 56)
    for k, v in res["dimensions"].items():
        mark = "  <-- lemah" if k == res["weakest"] else ""
        print(f"  {k:<12} {make_bar(v)} {v:>3}{mark}")
    print("-" * 56)
    for tip in res["tips"]:
        print(f"  Saran   : {tip}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Skor hook pembuka Bahasa Indonesia untuk Mas Budi")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--hook", help="Teks hook yang ingin dinilai")
    group.add_argument("--code", help="Kode episode (mis. 002, 003, S007)")
    group.add_argument("--all", action="store_true", help="Nilai hook pembuka semua episode di results/")
    group.add_argument("--file", help="File teks berisi satu hook per baris")
    parser.add_argument("--json", action="store_true", help="Output dalam format JSON")
    args = parser.parse_args()

    formulas = load_hook_formulas()

    if args.hook:
        res = score_hook(args.hook, formulas)
        if args.json:
            print(json.dumps(res, ensure_ascii=False, indent=2))
        else:
            print_single_result("MANUAL", res)
        return 0

    if args.code:
        ep_dir = find_episode_dir(args.code)
        if not ep_dir:
            print(f"ERROR: Episode '{args.code}' tidak ditemukan di results/.", file=sys.stderr)
            return 1
        hook_text = read_episode_hook(ep_dir)
        if not hook_text:
            print(f"ERROR: Naskah tidak ditemukan di {ep_dir / 'input'}.", file=sys.stderr)
            return 1
        res = score_hook(hook_text, formulas)
        res["episode"] = ep_dir.name
        if args.json:
            print(json.dumps(res, ensure_ascii=False, indent=2))
        else:
            print_single_result(ep_dir.name, res)
        return 0

    if args.file:
        p = Path(args.file)
        if not p.exists():
            print(f"ERROR: File '{args.file}' tidak ditemukan.", file=sys.stderr)
            return 1
        items = []
        for idx, line in enumerate(p.read_text(encoding="utf-8").splitlines(), start=1):
            s = line.strip()
            if not s or s.startswith("#"):
                continue
            r = score_hook(s, formulas)
            r["line"] = idx
            items.append(r)
        items.sort(key=lambda x: x["score"], reverse=True)
        if args.json:
            print(json.dumps(items, ensure_ascii=False, indent=2))
        else:
            for item in items:
                print_single_result(f"Baris {item['line']}", item)
        return 0

    if args.all:
        if not RESULTS_DIR.exists():
            print("ERROR: Folder results/ tidak ditemukan.", file=sys.stderr)
            return 1
        rows = []
        for d in sorted(RESULTS_DIR.iterdir()):
            if not d.is_dir() or d.name.startswith("_"):
                continue
            hook_text = read_episode_hook(d)
            if not hook_text:
                continue
            r = score_hook(hook_text, formulas)
            r["code"] = d.name.split("_")[0]
            r["episode"] = d.name
            rows.append(r)
        if args.json:
            print(json.dumps(rows, ensure_ascii=False, indent=2))
        else:
            print("\n=== AUDIT HOOK PEMBUKA · SEMUA EPISODE ===")
            print(f"{'KODE':<6} {'SKOR':<6} {'STATUS':<13} {'LEMAH':<12} {'FORMULA':<32} HOOK")
            print("-" * 110)
            for r in rows:
                short_hook = r["hook"][:42] + ("..." if len(r["hook"]) > 42 else "")
                print(
                    f"{r['code']:<6} {r['score']:>3}/100 {r['verdict']:<13} {r['weakest']:<12} "
                    f"{r['formula'][:30]:<32} {short_hook}"
                )
        return 0

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
