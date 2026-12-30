# 02 - Aturan Storyboard

Setiap episode memiliki file `project/storyboard.json` yang memetakan narasi **5 bagian Mas Budi** (`1. HOOK – Fenomena`, `2. OPENING`, `3. ISI – Penjelasan Fenomena`, `4. KESIMPULAN`, `5. CLOSING`) menjadi daftar adegan (`scenes`).

## Aturan Pacing
- Ganti visual gambar/shot setiap **6–12 detik** agar penonton YouTube tetap nyaman dan tidak bosan.
- Gunakan variasi gerak kamera (**Ken Burns**: `zoom-in`, `zoom-out`, `pan-left`, `pan-right`) serta variasi `framing` (`wide`, `closeup`, `left`, `right`) dan `transition` (`fade`, `slide`, `zoom`, `wipe`).
- Hindari dua scene berturut-turut dengan arah gerak kamera yang sama persis.
- Gunakan tepat satu overlay informasi utama per shot (`callout`, `financeCard`, `comparisonChart`, atau `endCard`).

## Aturan Label `chapter` di Layar
- **Jangan tampilkan label teknis naskah** (`Hook`, `Opening`, `Isi`, `Kesimpulan`, `Closing`, `Ringkasan`) pada field `chapter` di layar video — itu hanya penanda struktur di `script.md`.
- Isi `chapter` **hanya untuk poin inti materi** yang membantu penonton memahami bagian yang sedang dibahas (misal: `"Spot #1 · Tugu Pal Putih"`, `"Spot #2 · Malioboro & Titik Nol"`, `"Apa Itu UPF?"`, `"Dampak Jangka Pendek"`).
- Biarkan kosong (`undefined` / `null`) saat pembuka, sapaan host, refleksi, penutup, dan `EndCard` agar layar tetap bersih.

## Struktur Scene Minimal
```json
{
  "id": "scene-01",
  "durationSec": 8,
  "image": "episodes/001_contoh/images/scene-01.jpg",
  "imagePrompt": "Prompt ilustrasi 2D 16:9 dalam Bahasa Inggris yang konsisten dengan karakter utama",
  "camera": "zoom-in",
  "chapter": "Spot #1 · Tugu Pal Putih",
  "narration": "Teks narasi untuk voiceover dan subtitle.",
  "financeCard": {
    "label": "Fakta Kunci",
    "value": "66 Meter",
    "detail": "Kedalaman sumur uap yang bertahan hampir 100 tahun",
    "accent": "gold"
  }
}
```
