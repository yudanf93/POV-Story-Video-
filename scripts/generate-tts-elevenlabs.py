"""
Generate voiceover MP3 + subtitle SRT kata-per-kata menggunakan ElevenLabs API.

Menyimpan API key di file `.env` (ELEVENLABS_API_KEY).
Jika `--voice-id` tidak diisi, skrip akan mencari suara berdasarkan `--voice-query`
di daftar voices akun Anda (default: "Vik").

Contoh:
  python scripts/generate-tts-elevenlabs.py `
    --input results/002_2026-12-28_bahaya-upf/input/script.md `
    --output public/episodes/002_2026-12-28_bahaya-upf/voiceover.mp3 `
    --srt public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt `
    --voice-query "Vik"
"""

import argparse
import base64
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_URL = "https://api.elevenlabs.io"


def load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def clean_script_text(raw: str) -> str:
    """Buang heading markdown & komentar agar tidak ikut dibaca narator."""
    lines = []
    for line in raw.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith("#") or stripped.startswith(">"):
            continue
        if stripped.startswith("<!--") and stripped.endswith("-->"):
            continue
        cleaned = re.sub(r"[*_`]+", "", stripped)
        lines.append(cleaned)
    return "\n\n".join(lines)


def api_request(method: str, path: str, api_key: str, payload: dict | None = None) -> dict | bytes:
    url = f"{BASE_URL}{path}"
    headers = {
        "xi-api-key": api_key,
        "Accept": "application/json",
    }
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            content_type = resp.headers.get("Content-Type", "")
            raw = resp.read()
            if "application/json" in content_type:
                return json.loads(raw.decode("utf-8"))
            return raw
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise SystemExit(f"ElevenLabs API error {exc.code}: {body}") from exc


def find_voice(api_key: str, query: str) -> tuple[str, str]:
    q = query.strip().lower()

    # 1. Cek daftar suara milik akun terlebih dahulu
    data = api_request("GET", "/v1/voices", api_key)
    if isinstance(data, dict):
        voices = data.get("voices", [])
        for voice in voices:
            name = voice.get("name", "")
            if q in name.lower():
                return voice["voice_id"], name

    # 2. Cari di shared voice library
    encoded = urllib.parse.urlencode({"search": query, "page_size": 10})
    shared = api_request("GET", f"/v1/shared-voices?{encoded}", api_key)
    if isinstance(shared, dict):
        voices = shared.get("voices", [])
        if voices:
            for voice in voices:
                name = voice.get("name", "")
                if q in name.lower():
                    return voice["voice_id"], f"{name} (shared)"
            first = voices[0]
            return first["voice_id"], f"{first.get('name', 'unknown')} (shared)"

    raise SystemExit(f"Suara dengan kata kunci '{query}' tidak ditemukan di ElevenLabs.")


def format_srt_time(seconds: float) -> str:
    total_ms = max(0, int(round(seconds * 1000)))
    hh = total_ms // 3_600_000
    rem = total_ms % 3_600_000
    mm = rem // 60_000
    rem = rem % 60_000
    ss = rem // 1_000
    ms = rem % 1_000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def alignment_to_word_srt(alignment: dict) -> str:
    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])

    words: list[tuple[str, float, float]] = []
    current_chars: list[str] = []
    word_start: float | None = None
    word_end: float | None = None

    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if current_chars and word_start is not None and word_end is not None:
                words.append(("".join(current_chars), word_start, word_end))
            current_chars = []
            word_start = None
            word_end = None
            continue
        if word_start is None:
            word_start = st
        word_end = en
        current_chars.append(ch)

    if current_chars and word_start is not None and word_end is not None:
        words.append(("".join(current_chars), word_start, word_end))

    blocks = []
    for idx, (text, st, en) in enumerate(words, start=1):
        blocks.append(f"{idx}\n{format_srt_time(st)} --> {format_srt_time(en)}\n{text}")
    return "\n\n".join(blocks) + ("\n" if blocks else "")


def check_quota(api_key: str) -> dict:
    info = api_request("GET", "/v1/user/subscription", api_key)
    if not isinstance(info, dict):
        return {}
    return info


def main() -> None:
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")

    parser = argparse.ArgumentParser(description="Generate voiceover & SRT via ElevenLabs API")
    parser.add_argument("--input", required=True, help="Path file naskah (.md atau .txt)")
    parser.add_argument("--output", required=True, help="Path output audio (.mp3)")
    parser.add_argument("--srt", default=None, help="Path output subtitle (.srt)")
    parser.add_argument("--voice-id", default=None, help="Voice ID ElevenLabs eksplisit")
    parser.add_argument("--voice-query", default=None, help="Cari suara berdasarkan nama")
    parser.add_argument(
        "--preset",
        choices=["default", "bian"],
        default="default",
        help="Preset voice_settings: 'bian' (neutral, calm, clear)",
    )
    parser.add_argument(
        "--model-id",
        default=os.environ.get("ELEVENLABS_MODEL_ID") or "eleven_multilingual_v2",
    )
    parser.add_argument("--check-only", action="store_true", help="Hanya cek kuota & voice ID")
    args = parser.parse_args()

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("ELEVENLABS_API_KEY belum diset di .env atau environment variable.")

    quota = check_quota(api_key)
    if quota:
        used = quota.get("character_count", 0)
        limit = quota.get("character_limit", 0)
        tier = quota.get("tier", "unknown")
        print(f"Akun ElevenLabs: tier={tier}, terpakai={used}/{limit}, sisa={limit - used}")

    env_voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "").strip() or None
    if args.voice_id:
        voice_id = args.voice_id
        voice_name = "(from --voice-id)"
    elif args.voice_query:
        voice_id, voice_name = find_voice(api_key, args.voice_query)
    elif env_voice_id:
        voice_id = env_voice_id
        voice_name = "(from .env ELEVENLABS_VOICE_ID)"
    else:
        voice_id, voice_name = find_voice(api_key, "Bian - Neutral, Calm and Clear")
    print(f"Voice terpilih: {voice_name} [{voice_id}]")

    input_path = Path(args.input)
    text = clean_script_text(input_path.read_text(encoding="utf-8"))
    print(f"Panjang naskah: {len(text)} karakter")

    if args.check_only:
        return

    voice_settings = (
        {
            "stability": 0.62,
            "similarity_boost": 0.80,
            "style": 0.12,
            "use_speaker_boost": True,
        }
        if args.preset == "bian"
        else {
            "stability": 0.45,
            "similarity_boost": 0.78,
            "style": 0.25,
            "use_speaker_boost": True,
        }
    )

    payload = {
        "text": text,
        "model_id": args.model_id,
        "voice_settings": voice_settings,
    }

    output_mp3 = Path(args.output)
    output_mp3.parent.mkdir(parents=True, exist_ok=True)

    result = api_request(
        "POST",
        f"/v1/text-to-speech/{voice_id}/with-timestamps",
        api_key,
        payload,
    )

    if not isinstance(result, dict) or "audio_base64" not in result:
        raise SystemExit("Respons ElevenLabs tidak berisi audio_base64.")

    audio_bytes = base64.b64decode(result["audio_base64"])
    output_mp3.write_bytes(audio_bytes)
    print(f"Selesai! Audio tersimpan di: {output_mp3} ({len(audio_bytes)} bytes)")

    if args.srt and result.get("alignment"):
        output_srt = Path(args.srt)
        output_srt.parent.mkdir(parents=True, exist_ok=True)
        srt_text = alignment_to_word_srt(result["alignment"])
        output_srt.write_text(srt_text, encoding="utf-8")
        print(f"Subtitle tersimpan di: {output_srt} ({len(srt_text)} bytes)")


if __name__ == "__main__":
    main()
