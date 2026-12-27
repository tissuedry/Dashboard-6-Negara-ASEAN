// Pengaturan (tahun, negara, warna) dan alat bantu yang dipakai semua chart.

const TAHUN_AWAL = 2015;
const TAHUN_AKHIR = 2024;
const NEGARA = {
  IDN: 'Indonesia', MYS: 'Malaysia', PHL: 'Filipina',
  SGP: 'Singapura', THA: 'Thailand', VNM: 'Vietnam',
};
const KODE = Object.keys(NEGARA);

// Kosong saat halaman dibuka. Diisi oleh js/ambil-api.js dari API World Bank, dengan bentuk
// DATA.internet.IDN = [nilai 2015, nilai 2016, ..., nilai 2024].
const DATA = {};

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
