// Mengambil data terbaru langsung dari API World Bank saat halaman dibuka.
// Kalau API gagal atau terlalu lama, dashboard tetap memakai data tersimpan di js/data.js.

const INDIKATOR = {
  pertumbuhan: "NY.GDP.MKTP.KD.ZG",
  internet: "IT.NET.USER.ZS",
  pengangguran: "SL.UEM.TOTL.ZS",
  pertanian: "SL.AGR.EMPL.ZS",
  industri: "SL.IND.EMPL.ZS",
  jasa: "SL.SRV.EMPL.ZS",
  pdbPerKapita: "NY.GDP.PCAP.CD",
  penduduk: "SP.POP.TOTL",
};
// Tiga indikator ini hanya dipakai di chart 6 dan cerita. Diambil terpisah, supaya kalau gagal data lainnya tidak ikut terganggu.
const INDIKATOR_TAMBAHAN = {
  harapanHidup: "SP.DYN.LE00.IN",
  ekspor: "NE.EXP.GNFS.ZS",
  inflasi: "FP.CPI.TOTL.ZG",
};
const JUMLAH_TAHUN = TAHUN_AKHIR - TAHUN_AWAL + 1;

// Ambil satu indikator, lalu susun jadi { IDN: [nilai 2015, ..., nilai 2024], ... }
async function ambilIndikator(nama, kode, sinyal) {
  const url =
    `https://api.worldbank.org/v2/country/${KODE.join(";")}/indicator/${kode}` +
    `?format=json&date=${TAHUN_AWAL}:${TAHUN_AKHIR}&per_page=200`;
  const jawaban = await fetch(url, { signal: sinyal });
  if (!jawaban.ok) throw new Error(`HTTP ${jawaban.status}`);

  const [, baris] = await jawaban.json(); // isi pertama info halaman, isi kedua datanya
  const hasil = Object.fromEntries(
    KODE.map((k) => [k, Array(JUMLAH_TAHUN).fill(null)]),
  );
  baris.forEach((b) => {
    if (b.value === null) return;
    // Jumlah penduduk dari API dalam orang, sedangkan grafik memakai juta orang.
    hasil[b.countryiso3code][Number(b.date) - TAHUN_AWAL] =
      nama === "penduduk" ? b.value / 1e6 : b.value;
  });
  if (KODE.some((k) => hasil[k].includes(null)))
    throw new Error(`Data ${nama} belum lengkap`);
  return hasil;
}

// Ambil satu kelompok indikator. Mengembalikan true kalau semuanya berhasil sebelum batas waktu (milidetik).
async function ambilKelompok(daftar, batasWaktu) {
  const batas = new AbortController();
  const waktu = setTimeout(() => batas.abort(), batasWaktu);
  try {
    const nama = Object.keys(daftar);
    const hasil = await Promise.all(
      nama.map((n) => ambilIndikator(n, daftar[n], batas.signal)),
    );
    // Baru diganti setelah semuanya berhasil, supaya data lama dan baru tidak tercampur.
    nama.forEach((n, i) => {
      DATA[n] = hasil[i];
    });
    hitungUkuran(); // ukuran ekonomi dihitung dari pertumbuhan PDB, jadi ikut diperbarui
    versiData++;
    gambarUlang();
    bangunkanCerita();
    return true;
  } catch (err) {
    batas.abort();
    console.warn(
      "API World Bank tidak bisa dipakai, memakai data tersimpan:",
      err.message,
    );
    return false;
  } finally {
    clearTimeout(waktu);
  }
}

async function perbaruiDariApi() {
  const status = document.getElementById("status-data");
  const pil = document.getElementById("status-pil");
  const utama = await ambilKelompok(INDIKATOR, 8000);
  status.textContent = utama
    ? "Diambil langsung dari API World Bank"
    : "API tidak tersedia, memakai data tersimpan 28 Desember 2026";
  if (pil) {
    pil.textContent = utama
      ? "● Data langsung World Bank"
      : "● Data tersimpan (2026)";
    pil.classList.toggle("live", utama);
  }
  if (!utama) return; // API sedang bermasalah, tidak perlu mencoba lagi
  const tambahan = await ambilKelompok(INDIKATOR_TAMBAHAN, 15000);
  if (!tambahan)
    status.textContent +=
      " (harapan hidup, ekspor, dan inflasi memakai data tersimpan)";
}
perbaruiDariApi();
