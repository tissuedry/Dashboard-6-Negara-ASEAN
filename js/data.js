// Data dan alat bantu yang dipakai semua chart.
// Sumber: World Bank, World Development Indicators, https://data.worldbank.org
// Urutan angka di tiap baris: 2015, 2016, ... 2024.

const TAHUN_AWAL = 2015;
const TAHUN_AKHIR = 2024;
const NEGARA = {
  IDN: 'Indonesia', MYS: 'Malaysia', PHL: 'Filipina',
  SGP: 'Singapura', THA: 'Thailand', VNM: 'Vietnam',
};
const KODE = Object.keys(NEGARA);

const DATA = {
  // NY.GDP.MKTP.KD.ZG: pertumbuhan PDB, persen per tahun
  pertumbuhan: {
    IDN: [4.88, 5.03, 5.07, 5.17, 5.02, -2.07, 3.70, 5.31, 5.05, 5.03],
    MYS: [5.09, 4.45, 5.81, 4.84, 4.41, -5.46, 3.32, 9.03, 3.58, 5.16],
    PHL: [6.35, 7.15, 6.93, 6.34, 6.12, -9.52, 5.71, 7.58, 5.52, 5.71],
    SGP: [2.98, 3.91, 4.33, 3.19, 1.16, -3.61, 10.14, 4.01, 1.45, 5.34],
    THA: [3.13, 3.44, 4.18, 4.22, 2.11, -6.09, 1.56, 2.64, 2.25, 2.95],
    VNM: [6.99, 6.69, 6.94, 7.47, 7.36, 2.87, 2.55, 8.54, 4.98, 7.04],
  },
  // IT.NET.USER.ZS: pengguna internet, persen penduduk
  internet: {
    IDN: [22.06, 25.45, 32.34, 39.90, 47.69, 53.73, 62.10, 66.48, 69.21, 72.78],
    MYS: [71.06, 78.79, 80.14, 81.20, 84.19, 89.56, 96.75, 97.40, 97.69, 98.02],
    PHL: [36.90, 39.20, 41.60, 44.10, 43.03, 53.76, 66.91, 75.21, 77.87, 67.26],
    SGP: [79.01, 84.45, 84.45, 88.17, 88.95, 92.00, 96.92, 95.95, 94.29, 94.38],
    THA: [39.32, 47.50, 52.89, 56.82, 66.65, 77.84, 85.27, 87.98, 89.54, 90.87],
    VNM: [45.00, 53.00, 58.14, 69.85, 68.66, 70.30, 74.21, 78.59, 78.08, 84.15],
  },
  // SL.UEM.TOTL.ZS: pengangguran, persen angkatan kerja
  pengangguran: {
    IDN: [4.51, 4.30, 3.78, 4.39, 3.59, 4.26, 3.83, 3.46, 3.31, 3.30],
    MYS: [3.10, 3.44, 3.41, 3.30, 3.33, 4.54, 4.64, 3.93, 3.86, 3.85],
    PHL: [3.07, 2.70, 2.55, 2.34, 2.24, 2.52, 3.40, 2.60, 2.20, 2.20],
    SGP: [3.79, 4.08, 4.20, 3.61, 3.10, 4.10, 4.64, 3.59, 3.44, 2.74],
    THA: [0.60, 0.69, 0.83, 0.77, 0.72, 1.10, 1.22, 0.94, 0.73, 0.78],
    VNM: [1.85, 1.85, 1.87, 1.16, 1.68, 2.10, 2.38, 1.57, 1.65, 1.60],
  },
  // SL.AGR.EMPL.ZS: pekerja pertanian, persen pekerja
  pertanian: {
    IDN: [32.78, 31.56, 30.52, 29.45, 28.46, 29.31, 28.99, 29.28, 28.78, 27.96],
    MYS: [12.47, 11.37, 11.29, 10.63, 10.22, 10.47, 10.29, 10.01, 9.75, 9.44],
    PHL: [27.85, 26.72, 25.18, 24.03, 22.61, 24.51, 24.33, 22.84, 22.04, 21.19],
    SGP: [0.12, 0.12, 0.12, 0.12, 0.11, 0.11, 0.11, 0.09, 0.08, 0.10],
    THA: [32.33, 31.23, 31.53, 32.20, 31.49, 31.39, 31.90, 30.42, 30.22, 28.99],
    VNM: [44.02, 41.86, 40.16, 37.72, 34.54, 32.61, 29.03, 33.46, 26.98, 25.87],
  },
  // SL.IND.EMPL.ZS: pekerja industri, persen pekerja
  industri: {
    IDN: [22.12, 21.81, 22.12, 22.38, 22.40, 21.63, 21.76, 21.87, 21.95, 22.29],
    MYS: [27.52, 27.49, 27.72, 27.11, 27.92, 26.17, 25.93, 26.07, 26.00, 26.00],
    PHL: [17.08, 17.84, 18.66, 19.47, 19.54, 18.71, 18.86, 18.44, 18.94, 19.50],
    SGP: [17.29, 16.16, 15.88, 16.04, 14.97, 14.83, 14.44, 14.56, 13.84, 14.16],
    THA: [23.72, 23.73, 22.90, 22.85, 22.89, 22.60, 22.27, 22.24, 21.92, 22.25],
    VNM: [22.74, 24.76, 25.78, 26.70, 29.59, 31.07, 33.13, 30.68, 33.47, 34.32],
  },
  // SL.SRV.EMPL.ZS: pekerja jasa, persen pekerja
  jasa: {
    IDN: [45.10, 46.63, 47.36, 48.17, 49.14, 49.06, 49.25, 48.85, 49.27, 49.75],
    MYS: [60.01, 61.15, 60.99, 62.26, 61.85, 63.36, 63.78, 63.92, 64.25, 64.56],
    PHL: [55.07, 55.44, 56.16, 56.49, 57.86, 56.78, 56.81, 58.72, 59.02, 59.32],
    SGP: [82.59, 83.72, 84.00, 83.85, 84.92, 85.06, 85.45, 85.34, 86.08, 85.74],
    THA: [43.95, 45.05, 45.57, 44.95, 45.62, 46.01, 45.83, 47.34, 47.86, 48.76],
    VNM: [33.24, 33.37, 34.07, 35.57, 35.88, 36.32, 37.85, 35.86, 39.55, 39.81],
  },
  // NY.GDP.PCAP.CD: PDB per kapita, US$
  pdbPerKapita: {
    IDN: [3288, 3521, 3799, 3861, 4107, 3854, 4287, 4731, 4876, 4925],
    MYS: [9649, 9477, 9863, 10902, 10920, 9958, 10903, 11755, 11394, 11880],
    PHL: [2910, 2985, 3038, 3169, 3401, 3228, 3484, 3548, 3804, 3985],
    SGP: [55646, 57204, 61436, 67033, 66069, 61773, 80885, 91228, 86383, 94897],
    THA: [5689, 5834, 6413, 7100, 7606, 6983, 7055, 6910, 7211, 7387],
    VNM: [2578, 2735, 2956, 3222, 3441, 3534, 3704, 4148, 4323, 4717],
  },
  // SP.POP.TOTL: penduduk, juta orang
  penduduk: {
    IDN: [261.8, 264.6, 267.3, 270, 272.5, 274.8, 276.8, 278.8, 281.2, 283.5],
    MYS: [31.2, 31.8, 32.4, 32.9, 33.4, 33.9, 34.3, 34.7, 35.1, 35.6],
    PHL: [105.3, 106.7, 108.1, 109.5, 110.8, 112.1, 113.1, 114, 114.9, 115.8],
    SGP: [5.5, 5.6, 5.6, 5.6, 5.7, 5.7, 5.5, 5.6, 5.9, 6],
    THA: [70.5, 70.9, 71.2, 71.4, 71.5, 71.6, 71.7, 71.7, 71.7, 71.7],
    VNM: [92.8, 94, 95.2, 96.2, 97.2, 98.1, 98.9, 99.7, 100.4, 101],
  },
};

const WARNA = {
  tinta: '#141414', redup: '#565656', kertas: '#ffffff',
  sorot: '#d0021b', biasa: '#8a8a8a',
  turun: '#d0021b', netral: '#efefef', naik: '#1f5f8b',
  pertanian: '#1f5f8b', industri: '#141414', jasa: '#a3b4c0',
};
const HURUF = '"Libre Franklin", sans-serif';

// Ambil nilai pada tahun tertentu. Saat animasi, tahun bisa pecahan (misalnya 2019.4),
// jadi nilainya dihitung di antara dua tahun.
function nilai(nama, kode, tahun) {
  const posisi = tahun - TAHUN_AWAL;
  const i = Math.max(0, Math.min(TAHUN_AKHIR - TAHUN_AWAL - 1, Math.floor(posisi)));
  const sisa = posisi - i;
  return DATA[nama][kode][i] * (1 - sisa) + DATA[nama][kode][i + 1] * sisa;
}

// 1234.5 menjadi "1.234,5"
function angka(n, desimal = 1) {
  return n.toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

const warnaNegara = (kode, sorot) => (kode === sorot ? WARNA.sorot : WARNA.biasa);

// Tulis nama negara di atas canvas, dengan tepi putih supaya tetap terbaca.
function tulis(ctx, teks, x, y, tebal, rata = 'left') {
  ctx.save();
  ctx.font = `${tebal ? 700 : 400} 14px ${HURUF}`;
  ctx.textAlign = rata;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = WARNA.kertas;
  ctx.strokeText(teks, x, y);
  ctx.fillStyle = tebal ? WARNA.tinta : WARNA.redup;
  ctx.fillText(teks, x, y);
  ctx.restore();
}

// Geser label ke atas atau ke bawah sampai jaraknya cukup.
function renggangkan(label, jarak) {
  label.sort((a, b) => a.y - b.y);
  for (let putaran = 0; putaran < 8; putaran++) {
    for (let i = 1; i < label.length; i++) {
      const kurang = label[i - 1].y + jarak - label[i].y;
      if (kurang > 0) { label[i - 1].y -= kurang / 2; label[i].y += kurang / 2; }
    }
  }
  return label;
}

// Setelan sumbu yang sama untuk semua chart.
function sumbu(judul) {
  const font = { family: HURUF, size: 13 };
  return {
    border: { display: false }, grid: { color: '#56565633' }, ticks: { color: WARNA.redup, font },
    title: { display: Boolean(judul), text: judul, color: WARNA.redup, font },
  };
}

// Tooltip sederhana: isi() mengembalikan teks yang ditampilkan.
const tooltip = (isi) => ({ displayColors: false, callbacks: { title: () => '', label: isi } });

// Setiap file di folder charts/ mendaftarkan dirinya di sini.
const DAFTAR_CHART = [];
function daftarkan(nama, buat) { DAFTAR_CHART.push({ nama, buat }); }
