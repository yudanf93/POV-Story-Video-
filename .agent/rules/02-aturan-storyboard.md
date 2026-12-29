# 02 - Aturan Storyboard

Setiap episode memiliki file `project/storyboard.json` yang memetakan narasi menjadi daftar adegan (`scenes`).

## Aturan Pacing
- Ganti visual gambar setiap **6–12 detik** agar penonton YouTube 5–15 menit tidak bosan.
- Untuk satu kalimat panjang, cukup satu gambar dengan gerak kamera (**Ken Burns**: `zoom-in`, `zoom-out`, `pan-left`, `pan-right`).
- Hindari dua scene berturut-turut dengan arah gerak kamera yang sama persis.

## Struktur Scene Minimal
```json
{
  "id": "scene-01",
  "durationSec": 8,
  "image": "episodes/001_contoh/images/scene-01.png",
  "imagePrompt": "Prompt sinematik 16:9 dalam Bahasa Inggris yang konsisten secara karakter & warna",
  "camera": "zoom-in",
  "chapter": "Babak 1 · Awal Cerita",
  "narration": "Teks narasi untuk voiceover dan subtitle.",
  "financeCard": {
    "label": "Total Warisan",
    "value": "Rp 4.000.000.000",
    "detail": "Dibagi rata untuk 4 bersaudara",
    "accent": "gold"
  }
}
```
