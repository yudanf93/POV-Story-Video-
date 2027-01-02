import type {ShortObjectIcon, ShortTransportIcon, ShortTrendColor} from '../types';

export interface DetectedTrend {
  direction: 'up' | 'down';
  color: ShortTrendColor;
}

const SUBJECT_METRIC_RE =
  /\b(biaya|harga|tarif|ongkos|gaji|ump|upah|inflasi|tagihan|pajak|bbm|listrik|kos|makan|sewa|bunga|cicilan|pengeluaran|penghasilan|pendapatan|cuan|untung|bonus)\b/i;

const INCOME_POSITIVE_RE =
  /\b(gaji|ump|upah|penghasilan|pendapatan|cuan|untung|bonus)\b/i;

const UP_KEYWORD_RE =
  /\b(naik|naiknya|kenaikan|melonjak|meningkat|lonjakan|mahal|meroket)\b/i;

const DOWN_KEYWORD_RE =
  /\b(turun|turunnya|penurunan|anjlok|merosot|lebih murah|hemat|diskon|murah)\b/i;

/**
 * Deteksi otomatis apakah narasi sebuah beat membahas kenaikan/penurunan
 * biaya, harga, tarif, ongkos, gaji, atau UMP untuk memicu animasi grafik.
 */
export function detectBeatTrend(narration: string): DetectedTrend | null {
  if (!narration || !SUBJECT_METRIC_RE.test(narration)) {
    return null;
  }

  const isUp = UP_KEYWORD_RE.test(narration);
  const isDown = DOWN_KEYWORD_RE.test(narration);

  if (!isUp && !isDown) {
    return null;
  }

  const direction: 'up' | 'down' = isUp ? 'up' : 'down';
  const isIncomeContext = INCOME_POSITIVE_RE.test(narration);

  // Pendapatan naik = hijau, pendapatan turun = merah.
  // Biaya/harga/tarif naik = merah, biaya/harga/tarif turun = hijau.
  const color: ShortTrendColor = isIncomeContext
    ? direction === 'up'
      ? 'green'
      : 'red'
    : direction === 'up'
      ? 'red'
      : 'green';

  return {direction, color};
}

/**
 * Deteksi otomatis ikon transportasi Jakarta berdasarkan urutan kemunculan di narasi.
 */
export function detectTransportIcons(narration: string): ShortTransportIcon[] {
  if (!narration) {
    return [];
  }

  const matches: Array<{icon: ShortTransportIcon; index: number}> = [];
  const patterns: Array<{icon: ShortTransportIcon; re: RegExp}> = [
    {icon: 'tj', re: /\b(transjakarta|tj|busway)\b/i},
    {icon: 'mrt', re: /\bmrt\b/i},
    {icon: 'lrt', re: /\blrt\b/i},
  ];

  for (const {icon, re} of patterns) {
    const m = narration.match(re);
    if (m && typeof m.index === 'number') {
      matches.push({icon, index: m.index});
    }
  }

  return matches.sort((a, b) => a.index - b.index).map((m) => m.icon);
}

const OBJECT_ICON_PATTERNS: Array<{icon: ShortObjectIcon; re: RegExp; lowPriority?: boolean}> = [
  {icon: 'truck', re: /\b(truk|odol|armada|logistik|muatan)\b/i},
  {icon: 'etle-camera', re: /\b(etle|tilang|kamera|timbangan)\b/i},
  {icon: 'train', re: /\b(kereta|kai|krl)\b/i},
  {icon: 'plane', re: /\b(pesawat|penerbangan|bandara)\b/i},
  {icon: 'ship', re: /\b(kapal|pelni|feri|pelabuhan)\b/i},
  {icon: 'car-toll', re: /\b(tol|mobil)\b/i},
  {icon: 'groceries', re: /\b(sembako|beras|minyak goreng|bahan pokok|kebutuhan pokok)\b/i},
  {icon: 'paylater', re: /\b(paylater|cicilan|utang|ngutang|kredit|pinjol)\b/i},
  {icon: 'ticket', re: /\b(konser|tiket|bts|panggung)\b/i},
  {icon: 'hotel', re: /\b(hotel|kos|penginapan|akomodasi)\b/i},
  {icon: 'shopping', re: /\b(belanja|mal|mall|baju|great sale|late night sale)\b/i},
  {icon: 'discount', re: /\b(diskon|potongan|promo|sale|cashback)\b/i},
  {icon: 'food', re: /\b(makan|kuliner|udon|ayam|restoran|warung|jajan|minum|marugame|richeese|wingstop)\b/i},
  {icon: 'seismic', re: /\b(gempa|magnitudo|intraslab|lempeng|patahan|guncangan|mmi|seismograf)\b/i},
  {icon: 'wave', re: /\b(tsunami|laut|gelombang|ombak|samudra)\b/i},
  {icon: 'phone', re: /\b(hp|ponsel|aplikasi|broadcast|grup|info\s+bmkg)\b/i},
  {icon: 'stnk-card', re: /\b(stnk|ktp|bpkb|samsat|balik\s+nama|bbnkb|pnbp|pelat\s+nomor|kuitansi)\b/i},
  {icon: 'motorcycle', re: /\b(motor|sepeda\s+motor|kendaraan)\b/i},
  {icon: 'fuel', re: /\b(bbm|pertalite|pertamax|solar|biosolar|dexlite|pertamina|bensin|spbu)\b/i},
  {icon: 'electricity', re: /\b(listrik|pln|kwh|token|kilowatt|volt|daya)\b/i},
  {icon: 'calendar', re: /\b(kalender|tanggal\s+merah|cuti|libur|long\s+weekend|harpitnas|kejepit|skb)\b/i},
  {icon: 'sausage', re: /\b(sosis|kanzler|kimbo|fiesta|champ|belfoods|so\s+nice|upf|ultra[- ]?proses)\b/i},
  {icon: 'trash', re: /\b(sampah|tps|tpa|depo|limbah|psel|piyungan|plastik|pilah)\b/i},
  {icon: 'money', re: /\b(uang|gaji|ump|tabungan|cuan|budget|dompet)\b/i, lowPriority: true},
];

/**
 * Deteksi otomatis ikon barang, benda, atau kendaraan dari kata kunci narasi.
 * Prioritas benda spesifik selalu di atas 'money'.
 */
export function detectObjectIcons(narration: string, maxIcons = 2): ShortObjectIcon[] {
  if (!narration || maxIcons <= 0) {
    return [];
  }

  const hits: Array<{icon: ShortObjectIcon; index: number; lowPriority: boolean}> = [];
  for (const {icon, re, lowPriority = false} of OBJECT_ICON_PATTERNS) {
    const m = narration.match(re);
    if (m && typeof m.index === 'number') {
      hits.push({icon, index: m.index, lowPriority});
    }
  }

  hits.sort((a, b) => {
    if (a.lowPriority !== b.lowPriority) {
      return a.lowPriority ? 1 : -1;
    }
    return a.index - b.index;
  });

  const seen = new Set<ShortObjectIcon>();
  const result: ShortObjectIcon[] = [];
  for (const hit of hits) {
    if (seen.has(hit.icon)) {
      continue;
    }
    seen.add(hit.icon);
    result.push(hit.icon);
    if (result.length >= maxIcons) {
      break;
    }
  }
  return result;
}
