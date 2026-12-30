# 05 - Aturan Voiceover (Default Manual ElevenLabs + Opsi Edge TTS)

> **Aturan Default Proyek:** Voiceover dibuat **manual melalui ElevenLabs** oleh pengguna dan disimpan ke `public/episodes/<episode-id>/voiceover.mp3`. Agent **tidak boleh** men-generate voiceover otomatis via Edge TTS kecuali pengguna meminta secara eksplisit.
>
> **Trigger Otomatis `"voiceover.mp3 done"`:** Setelah pengguna menaruh `voiceover.mp3` dan bilang `"voiceover.mp3 done"`, agent otomatis menjalankan:
> - **Untuk Shorts (`S00N`):** `python scripts/sync-short-voiceover.py --code SNNN` (transkripsi Whisper offline → align KBBI → update `durationSec` tiap beat & uncomment `voiceover`/`srt` dalam 1 perintah).
> - **Untuk video panjang (`00N`):** `scripts/transcribe-srt.py --model base` (`HF_HUB_OFFLINE=1`) → `scripts/align-srt-kbbi.py` → sinkronisasi `durationSec` tiap shot → `scripts/verify-shot-sync.py`.
> - Terakhir jalankan `npm run typecheck` (tanpa auto-render MP4).
>
> **Panduan Ejaan Ramah ElevenLabs (`script-clean.txt`):**
> - Tulis `5.000 rupiah` (bukan `Rp5.000`), `persen` (bukan `%`), dan beri tanda koma jeda di nama brand (`subscribe, Info Mas Budi!`).
> - Untuk angka/simbol singkat (`Rp5.000`, `24,9%`, `Rp2,8 T`), gunakan di teks kartu visual Remotion (`leftValue` / `rightLabel`), bukan di `script-clean.txt`.

---

## Opsi Cadangan: Edge TTS Gratis (Hanya Jika Diminta)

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
