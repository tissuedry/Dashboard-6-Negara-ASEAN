// Mengambil semua data langsung dari API World Bank saat halaman dibuka.
// API ini satu-satunya sumber angka. Chart baru digambar setelah semua data tiba.
// Kalau gagal atau lebih dari 30 detik, muncul pesan dan tombol "Coba lagi".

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

async function muatData() {
  const pesan = el('pesan');
  const status = el('status-data');
  pesan.textContent = 'Mengambil data dari API World Bank...';
  status.textContent = 'Mengambil data dari API...';
  el('coba-lagi').hidden = true;

  const batas = new AbortController();
  const waktu = setTimeout(() => batas.abort(), 30000);
  try {
    const nama = Object.keys(INDIKATOR);
    const hasil = await Promise.all(nama.map((n) => ambilIndikator(n, batas.signal)));
    nama.forEach((n, i) => { DATA[n] = hasil[i]; });
  } catch (err) {
    batas.abort(); // hentikan permintaan lain yang masih berjalan
    console.error('Gagal mengambil data dari API World Bank:', err);
    pesan.textContent = 'Data dari API World Bank gagal diambil. Periksa koneksi internet, lalu coba lagi.';
    status.textContent = 'Data belum berhasil diambil';
    el('coba-lagi').hidden = false;
    return;
  } finally {
    clearTimeout(waktu);
  }

  el('memuat').hidden = true;
  status.textContent = 'Diambil langsung dari API World Bank';
  mulai();
}

el('coba-lagi').addEventListener('click', muatData);
muatData();
