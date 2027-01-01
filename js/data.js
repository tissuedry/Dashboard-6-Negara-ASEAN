// Data dan alat bantu yang dipakai semua chart.
// Sumber: World Bank, World Development Indicators, https://data.worldbank.org
// Diambil dari API pada 28 Desember 2026 (World Bank terakhir memperbaruinya 16 Desember 2026).
// Urutan angka di tiap baris: 2015, 2016, ... 2024.
// Disimpan 5 desimal, supaya setelah dibulatkan di layar angkanya sama persis dengan angka langsung dari API.

const TAHUN_AWAL = 2015;
const TAHUN_AKHIR = 2024;
const NEGARA = {
  IDN: "Indonesia",
  MYS: "Malaysia",
  PHL: "Filipina",
  SGP: "Singapura",
  THA: "Thailand",
  VNM: "Vietnam",
};
const KODE = Object.keys(NEGARA);
const TAHUN = Array.from(
  { length: TAHUN_AKHIR - TAHUN_AWAL + 1 },
  (_, i) => TAHUN_AWAL + i,
); // [2015, 2016, ... 2024]

const DATA = {
  // NY.GDP.MKTP.KD.ZG: pertumbuhan PDB, persen per tahun
  pertumbuhan: {
    IDN: [
      4.87632, 5.03307, 5.06979, 5.17429, 5.01929, -2.06551, 3.70289, 5.3072,
      5.04883, 5.03257,
    ],
    MYS: [
      5.09153, 4.44978, 5.81272, 4.84309, 4.41319, -5.45685, 3.31535, 9.03174,
      3.57872, 5.16297,
    ],
    PHL: [
      6.3483, 7.14946, 6.93099, 6.34148, 6.11853, -9.5183, 5.71473, 7.58099,
      5.51895, 5.71474,
    ],
    SGP: [
      2.9768, 3.91095, 4.32679, 3.18661, 1.15878, -3.61084, 10.14108, 4.01028,
      1.45027, 5.34351,
    ],
    THA: [
      3.13405, 3.43516, 4.17768, 4.22287, 2.11456, -6.09306, 1.55858, 2.63784,
      2.24883, 2.9486,
    ],
    VNM: [
      6.98715, 6.69001, 6.94019, 7.46501, 7.35926, 2.86541, 2.55373, 8.5375,
      4.97866, 7.03955,
    ],
  },
  // IT.NET.USER.ZS: pengguna internet, persen penduduk
  internet: {
    IDN: [
      22.06274, 25.44735, 32.33581, 39.90464, 47.69065, 53.72649, 62.10448,
      66.48461, 69.20837, 72.78076,
    ],
    MYS: [
      71.06407, 78.78831, 80.14048, 81.20105, 84.18715, 89.55501, 96.75143,
      97.39864, 97.69273, 98.02061,
    ],
    PHL: [
      36.9, 39.2, 41.6, 44.1, 43.02661, 53.7649, 66.9078, 75.21114, 77.867,
      67.26301,
    ],
    SGP: [
      79.01296, 84.45227, 84.45227, 88.16564, 88.94925, 92.00435, 96.92468,
      95.95386, 94.28519, 94.37757,
    ],
    THA: [
      39.31613, 47.50497, 52.89193, 56.81748, 66.65242, 77.84374, 85.26957,
      87.97725, 89.53525, 90.86719,
    ],
    VNM: [45, 53, 58.14, 69.84793, 68.66158, 70.3, 74.21, 78.59, 78.08, 84.15],
  },
  // SL.UEM.TOTL.ZS: pengangguran, persen angkatan kerja
  pengangguran: {
    IDN: [4.514, 4.301, 3.783, 4.387, 3.59, 4.255, 3.827, 3.462, 3.308, 3.301],
    MYS: [3.1, 3.44, 3.41, 3.3, 3.33, 4.54, 4.64, 3.93, 3.858, 3.846],
    PHL: [3.068, 2.695, 2.552, 2.338, 2.237, 2.522, 3.398, 2.598, 2.2, 2.202],
    SGP: [3.79, 4.08, 4.2, 3.613, 3.1, 4.1, 4.64, 3.591, 3.444, 2.737],
    THA: [0.597, 0.688, 0.83, 0.765, 0.716, 1.099, 1.215, 0.94, 0.733, 0.781],
    VNM: [1.848, 1.848, 1.874, 1.161, 1.681, 2.103, 2.383, 1.57, 1.645, 1.602],
  },
  // SL.AGR.EMPL.ZS: pekerja pertanian, persen pekerja
  pertanian: {
    IDN: [
      32.77703, 31.55533, 30.5222, 29.44649, 28.46313, 29.30875, 28.9872,
      29.28486, 28.77923, 27.96007,
    ],
    MYS: [
      12.46908, 11.3671, 11.29393, 10.62744, 10.22404, 10.47023, 10.28929,
      10.01059, 9.74967, 9.43694,
    ],
    PHL: [
      27.85139, 26.72341, 25.18069, 24.03417, 22.60548, 24.50814, 24.32551,
      22.83635, 22.03709, 21.18587,
    ],
    SGP: [
      0.12146, 0.11898, 0.11708, 0.11509, 0.11304, 0.10816, 0.10778, 0.09095,
      0.07958, 0.09798,
    ],
    THA: [
      32.33451, 31.22906, 31.52968, 32.19831, 31.49059, 31.38947, 31.89733,
      30.42324, 30.22038, 28.98634,
    ],
    VNM: [
      44.01845, 41.86491, 40.15544, 37.72411, 34.53516, 32.61239, 29.02833,
      33.46237, 26.98271, 25.87413,
    ],
  },
  // SL.IND.EMPL.ZS: pekerja industri, persen pekerja
  industri: {
    IDN: [
      22.12188, 21.81072, 22.12203, 22.38476, 22.40123, 21.6344, 21.76143,
      21.86797, 21.95155, 22.28617,
    ],
    MYS: [
      27.51884, 27.4868, 27.71745, 27.11104, 27.92421, 26.16687, 25.92969,
      26.07184, 25.99669, 26.00222,
    ],
    PHL: [
      17.07861, 17.83837, 18.66366, 19.47368, 19.53733, 18.71262, 18.86418,
      18.44421, 18.94393, 19.49792,
    ],
    SGP: [
      17.29046, 16.1568, 15.883, 16.03885, 14.96553, 14.82954, 14.44496,
      14.56457, 13.8433, 14.16256,
    ],
    THA: [
      23.71998, 23.72589, 22.9002, 22.84866, 22.88935, 22.60276, 22.27254,
      22.23527, 21.92417, 22.25435,
    ],
    VNM: [
      22.74367, 24.76221, 25.77683, 26.70472, 29.58918, 31.06989, 33.12557,
      30.68259, 33.46788, 34.31952,
    ],
  },
  // SL.SRV.EMPL.ZS: pekerja jasa, persen pekerja
  jasa: {
    IDN: [
      45.1011, 46.63394, 47.35576, 48.16876, 49.13563, 49.05685, 49.25137,
      48.84717, 49.26921, 49.75375,
    ],
    MYS: [
      60.01209, 61.14609, 60.98862, 62.26152, 61.85175, 63.3629, 63.78101,
      63.91757, 64.25365, 64.56082,
    ],
    PHL: [
      55.06999, 55.43821, 56.15565, 56.49216, 57.8572, 56.77924, 56.81032,
      58.71944, 59.01899, 59.3162,
    ],
    SGP: [
      82.58808, 83.72422, 83.99992, 83.84606, 84.92146, 85.0623, 85.44726,
      85.34445, 86.07712, 85.73946,
    ],
    THA: [
      43.94552, 45.04504, 45.57012, 44.95303, 45.62006, 46.00778, 45.83014,
      47.34148, 47.85544, 48.75931,
    ],
    VNM: [
      33.23788, 33.37289, 34.06772, 35.57116, 35.87566, 36.31772, 37.84609,
      35.85503, 39.54942, 39.80635,
    ],
  },
  // NY.GDP.PCAP.CD: PDB per kapita, US$
  pdbPerKapita: {
    IDN: [
      3288.2227, 3521.46943, 3798.88326, 3860.95353, 4106.94856, 3853.70289,
      4287.17314, 4730.83485, 4876.2993, 4925.43645,
    ],
    MYS: [
      9648.67979, 9476.5341, 9862.54807, 10901.802, 10920.19176, 9957.52627,
      10903.10375, 11754.56783, 11394.19499, 11880.0657,
    ],
    PHL: [
      2909.85809, 2985.19555, 3038.12123, 3168.51032, 3400.78947, 3227.57918,
      3484.38585, 3548.06925, 3804.08271, 3985.29464,
    ],
    SGP: [
      55645.60686, 57204.03401, 61436.13255, 67032.82258, 66068.70031,
      61772.50365, 80884.85654, 91227.69704, 86382.59005, 94896.56215,
    ],
    THA: [
      5688.85335, 5833.57716, 6413.09183, 7099.7765, 7605.69658, 6983.03413,
      7055.18761, 6910.00995, 7210.54131, 7386.63615,
    ],
    VNM: [
      2577.56885, 2735.06044, 2956.10992, 3222.31003, 3440.90025, 3534.03953,
      3704.19356, 4147.69777, 4322.82572, 4716.65994,
    ],
  },
  // SP.POP.TOTL: penduduk, juta orang
  penduduk: {
    IDN: [
      261.799249, 264.627418, 267.346658, 269.951846, 272.489381, 274.814866,
      276.758053, 278.830529, 281.190067, 283.487931,
    ],
    MYS: [
      31.232798, 31.789685, 32.355644, 32.910967, 33.440596, 33.889558,
      34.282399, 34.695493, 35.126298, 35.557673,
    ],
    PHL: [
      105.312992, 106.735719, 108.119693, 109.465287, 110.804683, 112.081264,
      113.10095, 113.964338, 114.891199, 115.84367,
    ],
    SGP: [
      5.535002, 5.607283, 5.612253, 5.638676, 5.703569, 5.685807, 5.453566,
      5.637022, 5.917648, 6.03686,
    ],
    THA: [
      70.540795, 70.859841, 71.160187, 71.376079, 71.522271, 71.641484,
      71.727332, 71.735329, 71.702435, 71.668011,
    ],
    VNM: [
      92.823254, 94.000117, 95.176977, 96.237319, 97.173776, 98.079191,
      98.935098, 99.680655, 100.352192, 100.987686,
    ],
  },
  // SP.DYN.LE00.IN: angka harapan hidup saat lahir, tahun
  harapanHidup: {
    IDN: [
      69.52, 69.733, 69.953, 70.08, 70.349, 68.817, 67.452, 70.925, 71.146,
      71.288,
    ],
    MYS: [
      75.288, 75.371, 75.542, 75.734, 75.9, 76.057, 73.917, 75.444, 76.657,
      76.821,
    ],
    PHL: [
      69.45, 69.49, 69.966, 69.761, 69.68, 70.097, 66.675, 69.472, 69.833,
      69.946,
    ],
    SGP: [
      82.7439, 82.84634, 83.09512, 83.29756, 83.59512, 83.5439, 83.09268,
      82.89512, 83.09756, 83.34634,
    ],
    THA: [
      76.563, 76.769, 76.989, 77.19, 77.197, 77.331, 77.606, 75.291, 76.412,
      76.564,
    ],
    VNM: [
      73.955, 73.984, 74.026, 74.1, 74.211, 75.383, 74.145, 74.502, 74.588,
      74.736,
    ],
  },
  // NE.EXP.GNFS.ZS: ekspor barang dan jasa, persen PDB
  ekspor: {
    IDN: [
      21.16018, 19.08899, 20.1773, 21.00275, 18.59153, 17.33117, 21.41656,
      24.50291, 21.80856, 22.30965,
    ],
    MYS: [
      69.44869, 66.77545, 70.01174, 68.55497, 65.27777, 61.57794, 70.63306,
      76.8078, 68.6298, 71.45918,
    ],
    PHL: [
      27.20806, 26.67301, 29.55229, 30.21361, 28.38292, 25.20284, 25.75203,
      28.3874, 26.63685, 25.73698,
    ],
    SGP: [
      178.38461, 163.79632, 170.97352, 177.71304, 176.81904, 181.17998,
      181.1593, 185.01066, 180.43001, 174.65585,
    ],
    THA: [
      67.63669, 67.07088, 66.67283, 64.8381, 59.51889, 51.33882, 58.42111,
      65.33383, 65.51359, 69.67263,
    ],
    VNM: [
      72.92285, 74.10729, 81.76252, 84.42346, 85.15759, 84.3816, 93.85021,
      93.42013, 86.73666, 90.59622,
    ],
  },
  // FP.CPI.TOTL.ZG: inflasi harga konsumen, persen per tahun
  inflasi: {
    IDN: [
      6.36312, 3.5258, 3.8088, 3.19835, 3.03058, 1.91984, 1.56008, 4.20946,
      3.66939, 2.18151,
    ],
    MYS: [
      2.10439, 2.09057, 3.8712, 0.88471, 0.66289, -1.1387, 2.4771, 3.3787,
      2.48887, 1.8341,
    ],
    PHL: [
      0.67419, 1.2537, 2.85319, 5.30935, 2.39207, 2.39316, 3.92718, 5.82116,
      5.97803, 3.2126,
    ],
    SGP: [
      -0.52198, -0.52981, 0.57676, 0.43878, 0.56783, -0.17211, 2.3161, 6.13095,
      4.83372, 2.38951,
    ],
    THA: [
      -0.89814, 0.18624, 0.66442, 1.06683, 0.70552, -0.84609, 1.23105, 6.0759,
      1.22909, 0.39833,
    ],
    VNM: [
      0.6312, 2.66825, 3.52026, 3.53963, 2.79582, 3.22093, 1.83472, 3.15651,
      3.25289, 3.62109,
    ],
  },
};

let versiData = 1; // bertambah saat data dari API masuk, supaya semua kalimat dan tabel dihitung ulang

// Satu warna satu arti. Warna yang sama juga ada di bagian :root pada style.css.
const TEMA_WARNA = {
  terang: {
    tinta: "#0a1938",
    redup: "#475569",
    kertas: "#ffffff",
    sorot: "#0038a8", // biru resmi ASEAN
    biasa: "#94a3b8",
    arahan: "#c98a00", // emas ASEAN
    turun: "#ce1126", // merah resmi ASEAN
    netral: "#f1f5f9",
    naik: "#0f766e",
    luar: "#e2e8f0",
    arsir: "#f4f6fa",
    garis: "#dce3f0",
    pertanian: "#15803d",
    industri: "#c98a00",
    jasa: "#0038a8",
  },
  gelap: {
    tinta: "#f8fafc",
    redup: "#94a3b8",
    kertas: "#0d1b3e",
    sorot: "#4d88ff",
    biasa: "#64748b",
    arahan: "#fcd116", // kuning resmi ASEAN
    turun: "#ff4d61",
    netral: "#162854",
    naik: "#2dd4bf",
    luar: "#162854",
    arsir: "#061028",
    garis: "#1e356b",
    pertanian: "#4ade80",
    industri: "#fcd116",
    jasa: "#60a5fa",
  },
};
const WARNA = { ...TEMA_WARNA.terang };
function terapkanTemaWarna(gelap) {
  Object.assign(WARNA, gelap ? TEMA_WARNA.gelap : TEMA_WARNA.terang);
}
const HURUF = '"Libre Franklin", sans-serif';
const HURUF_JUDUL = '"Source Serif 4", Georgia, serif';

// Angka di antara dua tahun. daftar = sepuluh angka (2015 sampai 2024), posisi = 0 sampai 9 dan boleh pecahan.
function diAntara(daftar, posisi) {
  const i = Math.max(0, Math.min(daftar.length - 2, Math.floor(posisi)));
  const sisa = posisi - i;
  return daftar[i] * (1 - sisa) + daftar[i + 1] * sisa;
}
// Ambil nilai pada tahun tertentu. Saat animasi, tahun bisa pecahan (misalnya 2019.4).
const nilai = (nama, kode, tahun) =>
  diAntara(DATA[nama][kode], tahun - TAHUN_AWAL);

// 1234.5 menjadi "1.234,5"
function angka(n, desimal = 1) {
  return n
    .toLocaleString("id-ID", {
      minimumFractionDigits: desimal,
      maximumFractionDigits: desimal,
    })
    .replace("-", "\u2212");
}

// 5.03 menjadi "+5,03%". Angka minus memakai tanda minus yang panjang (\u2212).
const bertanda = (n) => `${n > 0 ? "+" : ""}${angka(n, 2)}%`;

// Negara yang sedang ditunjuk kursor. Beda dengan sorot (negara yang dipilih): arahan hilang saat kursor pergi.
// Karena dipakai semua chart, menunjuk satu negara di satu chart ikut menebalkannya di chart lain.
let arahan = null;
function arahkan(kode = null) {
  if (kode === arahan) return;
  arahan = kode;
  gambarUlang();
}
// Tahun yang sedang ditunjuk kursor di chart garis. Chart garis lain dan jejak gelembung ikut menandai tahun yang sama.
let tahunArahan = null;
function arahkanTahun(tahun = null) {
  if (tahun === tahunArahan) return;
  tahunArahan = tahun;
  gambarUlang();
}
// Negara pembanding yang dipilih di menu sebelah negara yang disorot. Beda dengan arahan: tetap tampil walau kursornya pergi,
// jadi bisa dipakai di HP dan saat presentasi. null = tidak ada pembanding.
let pembanding = null;
const menonjol = (kode, sorot) =>
  kode === sorot || kode === arahan || kode === pembanding;
const warnaNegara = (kode, sorot) =>
  kode === sorot
    ? WARNA.sorot
    : menonjol(kode, sorot)
      ? WARNA.arahan
      : WARNA.biasa;

// Campur dua warna. bagian 0 = warna pertama, 1 = warna kedua. Hasilnya [merah, hijau, biru].
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const campur = (a, b, bagian) => {
  const akhir = rgb(b);
  return rgb(a).map((x, i) => Math.round(x + (akhir[i] - x) * bagian));
};
// Warna untuk satu nilai pertumbuhan PDB. 10% atau lebih = warna penuh.
// Pangkat 0,7 membuat angka kecil tetap kelihatan warnanya. Dipakai peta, legenda, dan cerita.
const warnaPertumbuhan = (v) =>
  campur(
    WARNA.netral,
    v < 0 ? WARNA.turun : WARNA.naik,
    Math.min(1, Math.abs(v) / 10) ** 0.7,
  );
const warnaNilai = (v) => `rgb(${warnaPertumbuhan(v).join(", ")})`;

// Geser satu angka sedikit demi sedikit ke angka tujuan. Dipakai KPI, batang, dan donat.
// jeda = milidetik sejak gambar terakhir. Infinity berarti langsung sampai (mode tanpa gerakan).
function dekati(kini, tujuan, jeda) {
  const sisa = tujuan - kini;
  if (Math.abs(sisa) <= Math.abs(tujuan) * 0.0005 + 0.004) return tujuan;
  return kini + sisa * Math.min(1, jeda / 130);
}

// Tulis label di atas canvas, dengan tepi sewarna latarnya supaya tetap terbaca.
function tulis(
  ctx,
  teks,
  x,
  y,
  tebal,
  rata = "left",
  ukuran = 14,
  warna = tebal ? WARNA.tinta : WARNA.redup,
) {
  ctx.save();
  ctx.font = `${tebal ? 700 : 400} ${ukuran}px ${HURUF}`;
  ctx.textAlign = rata;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = WARNA.kertas;
  ctx.strokeText(teks, x, y);
  ctx.fillStyle = warna;
  ctx.fillText(teks, x, y);
  ctx.restore();
}
// Tulis nama negara, atau angkanya. Tebal dan warnanya mengikuti batang, garis, atau gelembung negara itu.
function tulisNama(
  ctx,
  kode,
  sorot,
  x,
  y,
  rata = "left",
  teks = NEGARA[kode],
  ukuran = 14,
) {
  const tebal = menonjol(kode, sorot);
  tulis(
    ctx,
    teks,
    x,
    y,
    tebal,
    rata,
    ukuran,
    tebal ? warnaNegara(kode, sorot) : WARNA.redup,
  );
}

// Tulis satu baris yang tebal atau warnanya berganti di tengah. potongan = [[teks, tebal, warna], ...], warna boleh kosong.
function tulisPotongan(ctx, potongan, x, y, ukuran) {
  potongan.forEach(([teks, tebal, warna]) => {
    tulis(ctx, teks, x, y, tebal, "left", ukuran, warna);
    ctx.save();
    ctx.font = `${tebal ? 700 : 400} ${ukuran}px ${HURUF}`;
    x += ctx.measureText(teks).width;
    ctx.restore();
  });
}

// Kotak yang ditempati sebuah tulisan: [kiri, atas, kanan, bawah]. Dipakai untuk memeriksa tabrakan.
function kotakTulisan(ctx, teks, x, y, rata, ukuran) {
  ctx.save();
  ctx.font = `700 ${ukuran}px ${HURUF}`;
  const lebar = ctx.measureText(teks).width;
  ctx.restore();
  const kiri =
    rata === "right" ? x - lebar : rata === "center" ? x - lebar / 2 : x;
  return [kiri, y - ukuran * 0.6, kiri + lebar, y + ukuran * 0.6];
}

// Geser label ke atas atau ke bawah sampai jaraknya cukup.
function renggangkan(label, jarak) {
  label.sort((a, b) => a.y - b.y);
  for (let putaran = 0; putaran < 8; putaran++) {
    for (let i = 1; i < label.length; i++) {
      const kurang = label[i - 1].y + jarak - label[i].y;
      if (kurang > 0) {
        label[i - 1].y -= kurang / 2;
        label[i].y += kurang / 2;
      }
    }
  }
  return label;
}

// Setelan sumbu yang sama untuk semua chart.
function sumbu(judul) {
  const font = { family: HURUF, size: 13 };
  return {
    border: { display: false },
    grid: { color: `${WARNA.redup}33` },
    ticks: { color: WARNA.redup, font },
    title: { display: Boolean(judul), text: judul, color: WARNA.redup, font },
  };
}

// Tooltip sederhana: isi() mengembalikan teks yang ditampilkan.
// Latarnya tidak tembus pandang, supaya tulisan di belakangnya tidak mengganggu.
const tooltip = (isi) => ({
  displayColors: false,
  backgroundColor: "rgba(15, 23, 42, 0.94)",
  titleColor: "#ffffff",
  bodyColor: "#f8fafc",
  borderColor: "rgba(255, 255, 255, 0.12)",
  borderWidth: 1,
  cornerRadius: 10,
  padding: { x: 12, y: 8 },
  callbacks: { title: () => "", label: isi },
});

// Klik di chart menyorot negara yang diklik. Mouse yang lewat di atasnya menebalkan negara itu di semua chart.
// cari(x, y) dibuat di tiap file chart: menerima posisi kursor, mengembalikan kode negara (atau undefined).
function klikMenyorot(chart, cari) {
  const kodeDi = (e) => {
    const { x, y } = Chart.helpers.getRelativePosition(e, chart);
    return cari(x, y);
  };
  chart.canvas.addEventListener("click", (e) => {
    const kode = kodeDi(e);
    if (kode) pilihNegara(kode);
  });
  chart.canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const kode = kodeDi(e);
    chart.canvas.style.cursor = kode ? "pointer" : "default";
    arahkan(kode);
  });
  chart.canvas.addEventListener("pointerleave", () => arahkan(null));
  // Di layar sentuh tidak ada kursor yang pergi, jadi tooltip ditutup saat jari menyentuh tempat lain.
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" && e.target !== chart.canvas)
      chart.canvas.dispatchEvent(new MouseEvent("mouseout"));
  });
}

// Setiap file di folder charts/ mendaftarkan dirinya di sini.
const DAFTAR_CHART = [];
function daftarkan(nama, buat) {
  DAFTAR_CHART.push({ nama, buat });
}
