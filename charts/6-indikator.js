// CHART 6: GARIS UKURAN EKONOMI, HARAPAN HIDUP, EKSPOR, DAN INFLASI
// Pertanyaan utama: kapan ekonomi tiap negara kembali ke ukuran 2019?
// Tiga pilihan lain menjawab apakah kesehatan, perdagangan, dan harga juga berubah. Judul chartnya ikut berganti.
//
// Data: ukuran ekonomi (2019 = 100), dihitung dari pertumbuhan PDB oleh hitungUkuran() di js/kpi-insight.js,
// angka harapan hidup saat lahir, tahun (SP.DYN.LE00.IN),
// ekspor barang dan jasa, persen PDB (NE.EXP.GNFS.ZS),
// dan inflasi harga konsumen, persen per tahun (FP.CPI.TOTL.ZG).
// Cara baca: pilih satu indikator, lalu baca garisnya dari 2015 sampai tahun di slider. Hitam = negara yang disorot.
//
// Jangan keliru:
// - Ukuran ekonomi membandingkan tiap negara dengan dirinya sendiri pada 2019. Garis Vietnam yang paling tinggi
//   berarti ekonominya paling banyak bertambah, bukan ekonominya paling besar.
// - Harapan hidup bukan ramalan umur bayi. Artinya: rata-rata umur kalau tingkat kematian tahun itu berlaku terus.
// - Sumbu ukuran ekonomi mulai dari 74 dan sumbu harapan hidup dari 64, bukan 0, supaya perubahannya terlihat.
//   Pada chart garis ini boleh, karena yang dibaca posisi garisnya, bukan panjangnya seperti pada chart batang.
//   Penjelasannya ada di "Catatan data" pada index.html.
// - Ekspor adalah porsi terhadap PDB, bukan nilai dolar. Singapura bisa di atas 100%,
//   karena ekspor dihitung penuh sedangkan PDB hanya menghitung nilai tambah.
//   Memakai skala log karena angka Singapura 8 sampai 10 kali Indonesia. Pada skala biasa garis Indonesia tampak datar.
// - Inflasi turun berarti harga naik lebih pelan. Harga baru turun kalau inflasinya di bawah 0%.
// - Keempatnya punya satuan berbeda, jadi ditampilkan bergantian, tidak digabung dalam satu sumbu.
// Lebar sumbu tegaknya dibuat tetap, supaya garisnya hanya bergeser naik turun saat indikatornya diganti.
const sumbuTegak = {
  ...sumbu(),
  afterFit: (s) => {
    s.width = 58;
  },
}; // cukup untuk tulisan terpanjang, "200%"
const garisTegas = (nilaiPatokan) => ({
  color: (c) =>
    c.tick.value === nilaiPatokan ? WARNA.redup : sumbu().grid.color,
});
const INDIKATOR_LAIN = {
  ukuran: {
    nama: "ukuran",
    judul: "Kapan ekonomi kembali ke ukuran 2019?",
    catatan:
      "Dihitung dari pertumbuhan PDB tiap tahun. Di bawah 100 berarti lebih kecil daripada 2019.",
    tulis: (n) => angka(n),
    beda: ["poin", 1],
    // Jawaban atas "kapan" di judulnya, langsung di chart: daerah di bawah 100 diberi latar, dan tahun pulihnya dilingkari.
    tanda: {
      tahun: tahunPulih,
      judul: "Kembali ke ukuran 2019:",
      patokan: 100,
      arsir: ["Belum sebesar 2019", "Belum pulih"],
    },
    sumbuY: {
      ...sumbuTegak,
      type: "linear",
      min: 74,
      max: 132,
      afterBuildTicks: (s) => {
        s.ticks = [80, 90, 100, 110, 120, 130].map((value) => ({ value }));
      },
      grid: garisTegas(100),
    },
  },
  harapanHidup: {
    nama: "harapanHidup",
    judul: "Apakah orang hidup lebih lama?",
    catatan:
      "Rata-rata umur kalau tingkat kematian pada tahun itu berlaku seumur hidup.",
    tulis: (n) => `${angka(n, 2)} tahun`,
    beda: ["tahun"],
    sumbuY: {
      ...sumbuTegak,
      type: "linear",
      min: 64,
      max: 86,
      afterBuildTicks: (s) => {
        s.ticks = [65, 70, 75, 80, 85].map((value) => ({ value }));
      },
      ticks: { ...sumbu().ticks, callback: (v) => `${v} th` },
    },
  },
  ekspor: {
    nama: "ekspor",
    judul: "Seberapa besar ekspor dibanding ekonominya?",
    catatan:
      "Porsi terhadap PDB (skala log), bukan nilai dolarnya. Bisa di atas 100%, seperti Singapura.",
    tulis: (n) => `${angka(n, 2)}% PDB`,
    sumbuY: {
      ...sumbuTegak,
      type: "logarithmic",
      min: 14,
      max: 220,
      afterBuildTicks: (s) => {
        s.ticks = [15, 25, 50, 100, 200].map((value) => ({ value }));
      },
      ticks: { ...sumbu().ticks, callback: (v) => `${v}%` },
    },
  },
  inflasi: {
    nama: "inflasi",
    judul: "Seberapa cepat harga naik?",
    catatan:
      "Kenaikan harga konsumen dalam setahun. Di bawah 0% berarti harga turun.",
    tulis: (n) => `${angka(n, 2)}%`,
    sumbuY: {
      ...sumbuTegak,
      type: "linear",
      min: -2,
      max: 7,
      afterBuildTicks: (s) => {
        s.ticks = [-2, 0, 2, 4, 6].map((value) => ({ value }));
      },
      ticks: { ...sumbu().ticks, callback: (v) => `${angka(v, 0)}%` },
      grid: garisTegas(0),
    },
  },
};
// Indikator yang sedang dipilih lewat tombol di atas chart.
const indikatorDipilih = () =>
  INDIKATOR_LAIN[
    document.querySelector('input[name="indikator"]:checked').value
  ];

daftarkan("indikator", () => {
  const gambarGaris = chartGaris("indikator", indikatorDipilih());
  document
    .querySelectorAll('input[name="indikator"]')
    .forEach((i) => i.addEventListener("change", gambarUlang));

  return function gambar(tahun, sorot, info) {
    const dipilih = indikatorDipilih();
    document.getElementById("indikator-judul").textContent = dipilih.judul;
    document.getElementById("indikator-catatan").textContent = dipilih.catatan;
    return gambarGaris(tahun, sorot, dipilih, info);
  };
});
