// Mengambil data terbaru langsung dari API World Bank saat halaman dibuka.
// Kalau API gagal atau lebih dari 8 detik, dashboard tetap memakai data tersimpan di js/data.js.

const INDIKATOR = {
  pertumbuhan: 'NY.GDP.MKTP.KD.ZG',
  internet: 'IT.NET.USER.ZS',
  pengangguran: 'SL.UEM.TOTL.ZS',
  pertanian: 'SL.AGR.EMPL.ZS',
  industri: 'SL.IND.EMPL.ZS',
  jasa: 'SL.SRV.EMPL.ZS',
  pdbPerKapita: 'NY.GDP.PCAP.CD',
  penduduk: 'SP.POP.TOTL',
};
const JUMLAH_TAHUN = TAHUN_AKHIR - TAHUN_AWAL + 1;

// Ambil satu indikator, lalu susun jadi { IDN: [nilai 2015, ..., nilai 2024], ... }
async function ambilIndikator(nama, sinyal) {
  const url = `https://api.worldbank.org/v2/country/${KODE.join(';')}/indicator/${INDIKATOR[nama]}`
    + `?format=json&date=${TAHUN_AWAL}:${TAHUN_AKHIR}&per_page=200`;
  const jawaban = await fetch(url, { signal: sinyal });
  if (!jawaban.ok) throw new Error(`HTTP ${jawaban.status}`);

  const [, baris] = await jawaban.json(); // isi pertama info halaman, isi kedua datanya
  const hasil = Object.fromEntries(KODE.map((k) => [k, Array(JUMLAH_TAHUN).fill(null)]));
  baris.forEach((b) => {
    if (b.value === null) return;
    // Jumlah penduduk dari API dalam orang, sedangkan grafik memakai juta orang.
    hasil[b.countryiso3code][Number(b.date) - TAHUN_AWAL] = nama === 'penduduk' ? b.value / 1e6 : b.value;
  });
  if (KODE.some((k) => hasil[k].includes(null))) throw new Error(`Data ${nama} belum lengkap`);
  return hasil;
}

async function perbaruiDariApi() {
  const status = document.getElementById('status-data');
  const batas = new AbortController();
  const waktu = setTimeout(() => batas.abort(), 8000);
  try {
    const nama = Object.keys(INDIKATOR);
    const hasil = await Promise.all(nama.map((n) => ambilIndikator(n, batas.signal)));
    // Baru diganti setelah semuanya berhasil, supaya data lama dan baru tidak tercampur.
    nama.forEach((n, i) => { DATA[n] = hasil[i]; });
    gambarUlang();
    status.textContent = 'Diambil langsung dari API World Bank';
  } catch (err) {
    batas.abort();
    console.warn('API World Bank tidak bisa dipakai, memakai data tersimpan:', err.message);
    status.textContent = 'API tidak tersedia, memakai data tersimpan 27 Desember 2026';
  } finally {
    clearTimeout(waktu);
  }
}
perbaruiDariApi();
