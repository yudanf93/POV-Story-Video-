# 06 - Aturan Riset Topik (Curiosity Gap / Paradoks → Jawaban Berlapis)

Dokumen ini menjadi **kunci utama agent** setiap kali mencari ide topik, merumuskan judul, menyusun *hook*, dan merancang alur *explainer* di proyek `D:\My Project\3D-Video`.

---

## 1. Kekuatan Konsep & Hook (*Curiosity Gap* / Paradoks)
* **Pertemukan dua hal yang tampak bertentangan di pikiran awam:**
  * Fenomena Alam: *Sumur hanya 66 meter peninggalan 1926* vs *terus menyemburkan uap panas hampir 100 tahun*.
  * Sains/Teknologi: *Server AI / listrik tinggi* vs *ditaruh di dasar laut*.
  * Kesehatan: *Makanan praktis yang terasa biasa* vs *badan cepat lelah setiap hari*.
  * Travel/Kota: *Euforia malam tahun baru di Jogja* vs *terjebak macet total tepat jam 00:00*.
* **Rumuskan 1–3 pertanyaan spesifik & *relatable*** di *hook* pembuka:
  * *"kok nggak korslet?"*
  * *"mengapa sumber uapnya tidak kunjung habis? dari mana airnya berasal?"*
  * *"kenapa setelah makan malah cepat ngantuk?"*
  * *"gimana caranya dapat momen terbaik tanpa salah pilih zona?"*
* **Kriteria pemilihan topik:**
  * Relevan, sedang tren, atau dekat dengan keseharian penonton Indonesia.
  * Punya **kontras visual yang kuat** untuk ilustrasi 2D / Google Flow.
  * Menghasilkan *aha moment* yang ringan dicerna tanpa nada menggurui atau menakut-nakuti.

## 2. Inti Materi: Penjelasan Berlapis (3–5 Lapis Sederhana)
* Pecah jawaban dari pertanyaan paradoks menjadi **3–5 poin/lapisan fakta sederhana** yang runtut.
* Gunakan **bahasa membumi** (hindari jargon kaku tanpa penjelasan/analogi sehari-hari).
* Sertakan **angka, perbandingan, atau contoh nyata** agar mudah dijadikan kartu/grafik di layar (contoh: `~40% listrik pendingin darat vs laut`, `50% / 25% / 25% isi piring`, `3 zona & jam datang ideal sebelum 16.00 WIB`).
* Berikan **kesimpulan praktis** (bukan sekadar teori) yang bisa langsung dipakai penonton.

## 3. Integrasi ke Pipeline Remotion (`D:\My Project\3D-Video`)
* **Struktur narasi wajib:** setiap topik hasil riset *Curiosity Gap* dituangkan ke dalam **format 5 bagian Mas Budi** di [01-aturan-script-konten.md](./01-aturan-script-konten.md) (`1. HOOK – Fenomena` → `2. OPENING` → `3. ISI – Penjelasan Fenomena` → `4. KESIMPULAN` + CTA → `5. CLOSING`).
* **Durasi ideal:** **5–7 menit** (~700–950 kata, kecepatan narasi ~130–145 kata/menit), atau **2–4 menit** jika user meminta versi ringkas.
* **Pacing visual:** ganti visual (*shot*) setiap **~8–12 detik** (~32–46 *shot* per episode).
* **Gaya visual konsisten:** ilustrasi **2D semi-realistic comic / clean line-art** dengan karakter pemandu `main-host` (`public/characters/main-host/character-sheet.md`).
* **Elemen gerak & informasi di setiap *shot*:**
  * Tepat satu overlay utama per *shot* tanpa tumpang tindih: `callout` (pojok kanan atas), `financeCard` (sorotan fakta/angka/spot), `comparisonChart` (grafik perbandingan), atau `endCard` (ringkasan 3 poin di akhir).
  * Transisi *overlap* bervariasi (`fade`, `slide`, `zoom`, `wipe`) dengan *headroom* aman.
* **Audio seimbang:**
  * Voiceover jernih (`volume: 1.0`).
  * BGM ambient halus (`volume: 0.10–0.12`, *fade-in* 2s & *fade-out* 3s).
  * SFX proporsional: `whoosh` hanya di pembuka & pergantian babak besar, `pop` saat kartu/grafik muncul, `chime` saat kartu solusi / `EndCard` muncul.

## 4. Checklist Sebelum Memilih Topik Episode Baru
1. Apakah judul/hook memicu *curiosity gap* atau kontras paradoks?
2. Apakah jawabannya bisa diringkas menjadi 3–5 lapis fakta yang jelas dan akurat?
3. Apakah ada minimal 2 data/perbandingan yang cocok dijadikan `comparisonChart` atau `financeCard`?
4. Apakah setiap lapis punya adegan visual kontras yang mudah digenerate di Google Flow (rasio 16:9)?
