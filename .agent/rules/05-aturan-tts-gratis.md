# 05 - Aturan TTS Gratis (Edge TTS)

Saat ini proyek menggunakan **Edge TTS** (gratis, tanpa API key) untuk membuat voiceover Bahasa Indonesia yang natural.

## Rekomendasi Suara Indonesia
- `id-ID-ArdiNeural` — suara pria tenang & cocok untuk storytelling POV edukasi keuangan (default).
- `id-ID-GadisNeural` — suara wanita jernih & ekspresif.

## Pengaturan Disarankan
- Rate: `-5%` sampai `0%` (sedikit lebih tenang agar terasa seperti narator dokumenter/cerita).
- Pitch: `-2Hz` sampai `0Hz` (opsional, untuk kesan lebih hangat dan berat).

## Instalasi & Pemakaian
```powershell
pip install edge-tts
python scripts/generate-tts.py --input results/001_contoh-pembuka/input/script.md --output public/episodes/001_contoh-pembuka/voiceover.mp3 --srt public/episodes/001_contoh-pembuka/subtitles.srt
```
Lalu aktifkan di data episode / `storyboard.json`:
```json
{
  "voiceover": "episodes/001_contoh-pembuka/voiceover.mp3",
  "srt": "episodes/001_contoh-pembuka/subtitles.srt",
  "captionStyle": "highlight"
}
```
*(Jika `srt` belum diset, Remotion otomatis fallback ke subtitle per-scene dengan animasi kata aktif. Saat nanti ingin naik kelas ke suara premium, cukup ganti file `voiceover.mp3` hasil ElevenLabs di lokasi yang sama tanpa mengubah struktur Remotion.)*
