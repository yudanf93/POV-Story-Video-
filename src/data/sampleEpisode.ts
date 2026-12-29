import type {EpisodeData} from '../types';

/**
 * Contoh episode demo (tanpa gambar & audio dulu tetap bisa dirender sebagai preview layout).
 * Ganti field `image` dan `voiceover` setelah aset ditaruh di public/episodes/001_contoh-pembuka/.
 */
export const sampleEpisode: EpisodeData = {
  id: '001_contoh-pembuka',
  title: 'Satu Keputusan Uang Mengubah 5 Tahun Hidupmu',
  fps: 30,
  width: 1920,
  height: 1080,
  scenes: [
    {
      id: 'scene-01',
      durationSec: 6,
      camera: 'zoom-in',
      chapter: 'Hook · Pembuka',
      fallbackGradient: ['#0f172a', '#452b11'],
      narration:
        'Saat uang besar tiba-tiba masuk ke rekening, orang yang terlihat paling tenang sering justru paling selamat lima tahun kemudian.',
      financeCard: {
        label: 'Dana Awal',
        value: 'Rp 1.000.000.000',
        detail: 'Contoh pembagian modal awal per orang',
        accent: 'gold',
      },
    },
    {
      id: 'scene-02',
      durationSec: 7,
      camera: 'pan-right',
      chapter: 'Babak 1 · Dua Strategi',
      fallbackGradient: ['#111827', '#134e4a'],
      narration:
        'Di satu sisi, ada yang langsung menghabiskan uang untuk gaya hidup. Di sisi lain, ada yang memecahnya menjadi dana darurat, aset aman, dan usaha kecil.',
      comparisonChart: {
        title: 'Perbandingan Alokasi Tahun Pertama',
        items: [
          {name: 'Dana Darurat & Deposito', valueLabel: '40%', percent: 40, color: '#34d399'},
          {name: 'Obligasi / Emas', valueLabel: '35%', percent: 35, color: '#f5b942'},
          {name: 'Modal Usaha Terukur', valueLabel: '20%', percent: 20, color: '#38bdf8'},
          {name: 'Gaya Hidup', valueLabel: '5%', percent: 5, color: '#f87171'},
        ],
      },
    },
    {
      id: 'scene-03',
      durationSec: 6,
      camera: 'zoom-out',
      chapter: 'Penutup · Pelajaran',
      fallbackGradient: ['#1e1b4b', '#3f1d2e'],
      narration:
        'Uang bukan soal siapa yang paling cepat terlihat sukses, melainkan siapa yang paling lama mampu bertahan.',
    },
  ],
};
