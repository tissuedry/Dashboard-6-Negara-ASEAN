// CHART 3: GARIS TINGKAT PENGANGGURAN
// Pertanyaan: kapan pengangguran mulai turun lagi setelah pandemi?
// Jawabannya 2022 untuk lima negara, dan 2021 untuk Indonesia.
//
// Data: pengangguran, persen angkatan kerja (SL.UEM.TOTL.ZS).
// Cara baca: garis naik = pengangguran bertambah, garis turun = berkurang.
// Garis tergambar dari 2015 sampai tahun yang dipilih di slider. Hitam = negara yang disorot.
//
// Jangan keliru:
// - Penyebutnya angkatan kerja (orang yang bekerja atau mencari kerja), bukan seluruh penduduk.
// - Angkanya estimasi model ILO, jadi bisa berbeda dari angka resmi BPS.
// - Penanda "Pandemi 2020" hanya menunjukkan waktu, bukan bukti penyebab.
// - Garis yang berhenti di tengah bukan data kosong. Tahun sesudahnya memang belum ditampilkan.
// - Nama negara bisa digeser sedikit supaya tidak bertumpuk. Nilai sebenarnya ada di titik ujung garis.
//
// Garis, penanda pandemi, nama negara, dan klik dibuat oleh chartGaris() di js/chart-garis.js.
daftarkan("pengangguran", () => {
  const PENGANGGURAN = {
    nama: "pengangguran",
    tulis: (n) => `${angka(n, 2)}%`,
    sumbuY: {
      ...sumbu(),
      min: 0,
      max: 5,
      ticks: { ...sumbu().ticks, stepSize: 1, callback: (v) => `${v}%` },
    },
  };
  const gambarGaris = chartGaris("pengangguran", PENGANGGURAN);
  return function gambar(tahun, sorot, info) {
    return gambarGaris(tahun, sorot, PENGANGGURAN, info);
  };
});
