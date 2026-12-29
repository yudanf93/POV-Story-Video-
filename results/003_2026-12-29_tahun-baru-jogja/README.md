# 003 - Tahun Baru di Jogja Tanpa Salah Pilih: 5 Tempat Wajib

Episode bergaya **Curiosity Gap / Paradoks → Penjelasan Berlapis** (sesuai `.agent/rules/06-aturan-riset-topik-curiosity-gap.md`).

## Status & Checklist Produksi
- [x] `input/script.md` — Naskah lengkap 7 babak (ramah, KBBI, siap dibaca TTS).
- [x] `input/script-clean.txt`, `input/part-1.txt`, `input/part-2.txt` — Teks bersih tanpa heading markdown.
- [x] `project/google-flow-prompts.md` — **24 prompt 16:9** (`scene-01.jpg` s/d `scene-24.jpg`) serasi dengan karakter `main-host`.
- [x] `src/data/episode003Jogja.ts` & `src/Root.tsx` — Terhubung ke Remotion (`Episode003Jogja`) menggunakan *fallback gradient*, BGM ambient, SFX, kartu/grafik, dan `EndCard` (bisa langsung di-preview tanpa 404!).
- [ ] Generate **voiceover + SRT**:
  * **Opsi A (Gratis — Edge TTS):**
    ```powershell
    python scripts/generate-tts.py --input results/003_2026-12-29_tahun-baru-jogja/input/script.md --output public/episodes/003_2026-12-29_tahun-baru-jogja/voiceover.mp3 --srt public/episodes/003_2026-12-29_tahun-baru-jogja/subtitles.srt
    ```
  * **Opsi B (ElevenLabs Vik via Web UI):**
    * Gunakan **`input/part-1.txt`** untuk file `part-1.mp3` dan **`input/part-2.txt`** untuk file `part-2.mp3`.
    * **Penting:** jangan sampai isi `script-clean.txt` utuh ikut ter-paste ke `part-2` agar audio tidak dobel.
    * Setelah digabung menjadi `voiceover.mp3`, jalankan `scripts/transcribe-srt.py` lalu `scripts/align-srt-kbbi.py`.
- [ ] Generate **24 gambar 16:9** dari `project/google-flow-prompts.md` dan simpan ke `public/episodes/003_2026-12-29_tahun-baru-jogja/images/`.
- [ ] Aktifkan `voiceover`, `srt`, dan baris `// image: IMG('scene-XX.jpg')` di `src/data/episode003Jogja.ts`, lalu sesuaikan `durationSec` menggunakan hasil SRT (`verify-shot-sync.py`).
- [ ] Preview di `http://localhost:3000/Episode003Jogja` dan render MP4 final.
