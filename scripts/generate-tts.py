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
from pathlib import Path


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
        "--voice",
        default="id-ID-ArdiNeural",
        help="Nama suara Edge TTS (default: id-ID-ArdiNeural)",
    )
    parser.add_argument("--rate", default="-4%", help="Kecepatan bicara (default: -4%%)")
    parser.add_argument("--pitch", default="+0Hz", help="Nada bicara (default: +0Hz)")
    args = parser.parse_args()

    input_path = Path(args.input)
    if not input_path.exists():
        raise SystemExit(f"File naskah tidak ditemukan: {input_path}")

    text = clean_script_text(input_path.read_text(encoding="utf-8"))
    if not text.strip():
        raise SystemExit("Naskah kosong setelah dibersihkan.")

    output_mp3 = Path(args.output)
    output_srt = Path(args.srt) if args.srt else None

    asyncio.run(
        generate_audio_and_srt(
            text=text,
            output_mp3=output_mp3,
            output_srt=output_srt,
            voice=args.voice,
            rate=args.rate,
            pitch=args.pitch,
        )
    )
    print(f"Selesai! Audio tersimpan di: {output_mp3}")
    if output_srt:
        print(f"Subtitle tersimpan di: {output_srt}")


if __name__ == "__main__":
    main()
