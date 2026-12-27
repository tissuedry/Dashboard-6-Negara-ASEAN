// Tombol Putar, slider tahun, pilihan negara, dan tabel.
// File ini memanggil semua chart yang terdaftar, jadi kelimanya selalu bergerak bersama.
const el = (id) => document.getElementById(id);
const tanpaGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MS_PER_TAHUN = 1300;

let tahun = 2020;
let sorot = 'IDN';
let tujuan = null; // tahun yang dituju saat slider digeser
let berputar = false;
let sudahDipakai = false;
let waktuLalu = 0;
let frame = 0;

if (window.Chart) {
  Chart.defaults.animation = false; // gerakannya diatur di file ini
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.display = false;
}

const chartAktif = [];

// Tombol, slider, dan pilihan negara baru bisa dipakai setelah data tiba.
function aktifkanKontrol(aktif) {
  ['putar', 'slider', 'negara'].forEach((id) => { el(id).disabled = !aktif; });
}

// Dipanggil sekali oleh js/ambil-api.js setelah data dari API lengkap.
function mulai() {
  document.querySelector('main').hidden = false;
  document.querySelector('footer details').hidden = false;
  aktifkanKontrol(true);
  // Kalau satu chart error, empat lainnya tetap jalan.
  DAFTAR_CHART.forEach(({ nama, buat }) => {
    try {
      chartAktif.push({ nama, gambar: buat() });
    } catch (err) {
      console.error(`Chart "${nama}" gagal dibuat:`, err);
      const kotak = el(nama)?.parentElement;
      if (kotak) kotak.textContent = 'Grafik ini gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.';
    }
  });
  new ResizeObserver(gambarUlang).observe(document.querySelector('main'));
  document.fonts?.ready.then(gambarUlang);
  gambarUlang();
}

function perbaruiTeks() {
  const y = Math.round(tahun);
  const i = y - TAHUN_AWAL;
  const g = DATA.pertumbuhan;
  const minus = KODE.filter((k) => g[k][i] < 0);
  el('tahun').value = y;
  el('slider').value = y;
  if (minus.length) {
    const tumbuh = KODE.filter((k) => !minus.includes(k)).map((k) => NEGARA[k]).join(', ');
    el('peta-ringkas').textContent = `${y}: ${minus.length} dari 6 negara minus. Hanya ${tumbuh} yang tetap tumbuh.`;
  } else {
    const teratas = [...KODE].sort((a, b) => g[b][i] - g[a][i])[0];
    el('peta-ringkas').textContent = `${y}: semua negara tumbuh. Paling cepat ${NEGARA[teratas]}, ${angka(g[teratas][i], 2)}%.`;
  }
  el('tabel').innerHTML = KODE.map((k) => `<tr><th scope="row">${NEGARA[k]}</th>
    <td>${angka(g[k][i], 2)}%</td><td>${angka(DATA.internet[k][i], 2)}%</td><td>${angka(DATA.pengangguran[k][i], 2)}%</td>
    <td>US$${angka(DATA.pdbPerKapita[k][i], 0)}</td><td>${angka(DATA.penduduk[k][i])} juta</td></tr>`).join('');
}

function langkah(sekarang) {
  const jeda = Math.max(0, Math.min(60, sekarang - waktuLalu));
  waktuLalu = sekarang;

  if (berputar) {
    tahun = Math.min(TAHUN_AKHIR, tahun + jeda / MS_PER_TAHUN);
    if (tahun >= TAHUN_AKHIR) berhenti();
  } else if (tujuan !== null) {
    const sisa = tujuan - tahun;
    if (tanpaGerak || Math.abs(sisa) < 0.01) { tahun = tujuan; tujuan = null; } else tahun += sisa * Math.min(1, jeda / 110);
  }

  perbaruiTeks();
  const info = { jeda: tanpaGerak ? Infinity : jeda, tujuan: berputar ? tahun : tujuan ?? tahun };
  const adaYangBergerak = chartAktif.map((c) => c.gambar(tahun, sorot, info)).some(Boolean);
  frame = berputar || tujuan !== null || adaYangBergerak ? requestAnimationFrame(langkah) : 0;
}

function gambarUlang() {
  if (!frame) { waktuLalu = performance.now(); frame = requestAnimationFrame(langkah); }
}

function berhenti() {
  berputar = false;
  tujuan = Math.round(tahun);
  el('putar').textContent = tujuan >= TAHUN_AKHIR ? 'Putar lagi' : 'Putar';
}

function pilihNegara(kode) {
  sorot = kode;
  el('negara').value = kode;
  gambarUlang();
}

el('putar').addEventListener('click', () => {
  if (berputar) berhenti();
  else {
    if (!sudahDipakai || tahun >= TAHUN_AKHIR - 0.01) tahun = TAHUN_AWAL;
    sudahDipakai = true;
    tujuan = null;
    berputar = true;
    el('putar').textContent = 'Jeda';
  }
  gambarUlang();
});
el('slider').addEventListener('input', (e) => {
  berputar = false;
  sudahDipakai = true;
  tujuan = Number(e.target.value);
  el('putar').textContent = 'Putar';
  gambarUlang();
});
el('negara').innerHTML = KODE.map((k) => `<option value="${k}">${NEGARA[k]}</option>`).join('');
el('negara').addEventListener('change', (e) => pilihNegara(e.target.value));
aktifkanKontrol(false);
