// Tombol Putar, kecepatan, slider tahun, pilihan negara, pintasan keyboard, KPI, insight, dan tabel.
// File ini memanggil semua chart yang terdaftar, jadi semuanya selalu bergerak bersama.
const el = (id) => document.getElementById(id);
const tanpaGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MS_PER_TAHUN = 1300;
const MS_MASUK = 900; // lama animasi masuk tiap chart
const MS_TAHAN = 2200; // Putar berhenti sejenak di 2020, karena di situ pesan utamanya
const MS_PESAN = 250; // lama pesan 2020 muncul, dan lama menghilangnya
const KECEPATAN = [1, 2, 0.5];

let tahun = TAHUN_AKHIR; // sama dengan akhir cerita, jadi tahunnya tidak meloncat saat masuk dashboard
let sorot = "IDN";
let tujuan = null; // tahun yang dituju saat slider digeser
let berputar = false;
let posisiPutar = 0; // tahun saat diputar, bisa pecahan
let tahan = 0; // sisa waktu berhenti sejenak di 2020, dalam milidetik
let kecepatan = 1;
let sudahDipakai = false;
let waktuLalu = 0;
let frame = 0;

if (window.Chart) {
  Chart.defaults.animation = false; // gerakannya diatur di file ini
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.display = false;
}

// Kalau satu chart error, yang lainnya tetap jalan.
let chartAktif = [];
DAFTAR_CHART.forEach(({ nama, buat }) => {
  try {
    // masuk = kemajuan animasi masuk, dari 0 sampai 1. Baru mulai saat chart terlihat di layar.
    // diLayar = chart sedang atau hampir terlihat. Yang jauh di luar layar tidak perlu digambar.
    chartAktif.push({
      nama,
      gambar: buat(),
      terlihat: false,
      diLayar: true,
      masuk: tanpaGerak || !window.IntersectionObserver ? 1 : 0,
    });
  } catch (err) {
    console.error(`Chart "${nama}" gagal dibuat:`, err);
    const kotak = el(nama)?.parentElement;
    if (kotak)
      kotak.textContent =
        "Grafik ini gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.";
  }
});

// Kolom tabel: nama indikator di DATA dan cara menulis angkanya.
const persen = (n) => `${angka(n, 2)}%`;
const KOLOM = {
  pertumbuhan: bertanda,
  ukuran: (n) => angka(n),
  internet: persen,
  pengangguran: persen,
  pertanian: persen,
  industri: persen,
  jasa: persen,
  pdbPerKapita: (n) => `US$${angka(n, 0)}`,
  penduduk: (n) => `${angka(n)} juta`,
  harapanHidup: (n) => `${angka(n, 2)} tahun`,
  ekspor: persen,
  inflasi: persen,
};
const urut = { kolom: null, arah: -1 }; // kolom null = urutan awal, arah -1 = dari yang terbesar

function perbaruiTabel(i) {
  const baris = [...KODE],
    kelas = (k) =>
      k === sorot
        ? ' class="disorot"'
        : k === pembanding
          ? ' class="pembanding"'
          : "";
  if (urut.kolom)
    baris.sort(
      (a, b) => (DATA[urut.kolom][a][i] - DATA[urut.kolom][b][i]) * urut.arah,
    );
  el("tabel").innerHTML = baris
    .map(
      (k) =>
        `<tr${kelas(k)}><th scope="row">${NEGARA[k]}</th>${Object.keys(KOLOM)
          .map((nama) => `<td>${KOLOM[nama](DATA[nama][k][i])}</td>`)
          .join("")}</tr>`,
    )
    .join("");
  tulisTeks("tabel-tahun", String(TAHUN_AWAL + i));
}

// Saat diputar, slider bergerak halus. Selain itu selalu di tahun bulat.
function perbaruiSlider() {
  el("slider").step = berputar && !tanpaGerak ? "any" : 1;
  el("slider").value = berputar ? tahun : Math.round(tahun);
}

function perbaruiTeks() {
  const y = Math.round(tahun);
  const i = y - TAHUN_AWAL;
  const g = DATA.pertumbuhan;
  const minus = KODE.filter((k) => g[k][i] < 0);
  el("tahun").value = y;
  document
    .querySelectorAll("[data-tahun]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", Number(b.dataset.tahun) === y),
    );
  Object.entries(PENUTUP).forEach(([nama, isi]) => {
    el(`penutup-${nama}`).querySelector("b").textContent = isi().angka;
    el(`penutup-${nama}`).querySelector("span").textContent = isi().teks;
  });
  // Kalau ada pembanding, kalimat di atas peta ditutup dengan angka kedua negara itu.
  const keduanya =
    pembanding &&
    [sorot, pembanding]
      .map((k) => `${NEGARA[k]} ${bertanda(angkaTahun("pertumbuhan", k, y))}`)
      .join(", ");
  if (minus.length) {
    const tumbuh = daftarNama(KODE.filter((k) => !minus.includes(k)));
    el("peta-ringkas").textContent =
      `${y}: ${minus.length} dari 6 negara minus. ${keduanya || `Hanya ${tumbuh} yang tetap tumbuh`}.`;
  } else {
    const teratas = [...KODE].sort((a, b) => g[b][i] - g[a][i])[0];
    // Tumbuh lagi belum tentu pulih. Kalau masih ada ekonomi yang lebih kecil dari 2019, itu yang disebutkan.
    const belum = (y > 2020 ? belumPulih(y) : []).filter(
      (k) => !pembanding || k === sorot || k === pembanding,
    );
    const siapa =
      belum.length === 2 && pembanding
        ? "keduanya"
        : `ekonomi ${daftarNama(belum)}`;
    el("peta-ringkas").textContent = belum.length
      ? `${y}: ${keduanya || "semua tumbuh"}, tetapi ${siapa} belum sebesar 2019.`
      : `${y}: semua negara tumbuh. ${keduanya || `Paling cepat ${NEGARA[teratas]}, ${angka(g[teratas][i], 2)}%`}.`;
  }
  perbaruiTabel(i);
}

// Kata "lihat Catatan data" otomatis menjadi tautan ke penjelasannya di bagian bawah halaman.
const tulisTeks = (id, teks) => {
  if (el(id).textContent !== teks)
    el(id).innerHTML = teks.replace(
      /lihat Catatan data/i,
      '<a href="#catatan-data">$&</a>',
    );
};

// Angka KPI selalu bergeser halus dari angka yang tampil ke angka baru.
// Saat pertama terlihat angka yang tampil adalah 0, jadi terlihat sebagai count-up. Setelah itu tidak pernah kembali ke 0,
// termasuk saat data API masuk.
const kpiTampil = Object.fromEntries(KPI.map((k) => [k.nama, 0]));

let kpiTerlihat = tanpaGerak || !window.IntersectionObserver; // count-up menunggu sampai kartunya terlihat

function perbaruiKpi(jeda) {
  const y = Math.round(tahun);
  let masihBergerak = false;
  const judulKpi = el("kpi-judul");
  if (judulKpi) {
    const html = pembanding
      ? `<span class="titik-sorot"></span>${NEGARA[sorot]} <span class="vs-kpi">vs</span> <span class="titik-banding"></span>${NEGARA[pembanding]}, ${y}`
      : `<span class="titik-sorot"></span>${NEGARA[sorot]}, ${y}`;
    if (judulKpi.innerHTML !== html) judulKpi.innerHTML = html;
  }
  KPI.forEach((k) => {
    const { ubah, arti } = pembanding
      ? teksPembanding(k, sorot, pembanding, y)
      : teksPerubahan(k, sorot, y);
    const asli = angkaTahun(k.nama, sorot, y);
    if (kpiTerlihat) kpiTampil[k.nama] = dekati(kpiTampil[k.nama], asli, jeda);
    if (kpiTerlihat && kpiTampil[k.nama] !== asli) masihBergerak = true;
    tulisTeks(`kpi-${k.nama}`, k.tulis(kpiTampil[k.nama]));
    tulisTeks(`kpi-${k.nama}-ubah`, ubah);
    tulisTeks(`kpi-${k.nama}-arti`, arti);
  });
  return masihBergerak;
}

function perbaruiInsight() {
  const kalimat = pembanding ? INSIGHT_BANDING : INSIGHT;
  Object.keys(kalimat).forEach((nama) =>
    tulisTeks(
      `${nama}-insight`,
      kalimat[nama](Math.round(tahun), sorot, pembanding),
    ),
  );
}

let kunciLalu = "";
// langsung = true berarti semua gerakan dilompati ke hasil akhirnya. Dipakai saat mencetak dan di mode tanpa gerakan.
function langkah(sekarang, langsung = tanpaGerak) {
  const jeda = Math.max(0, Math.min(60, sekarang - waktuLalu));
  waktuLalu = sekarang;

  if (berputar) {
    const sebelum = posisiPutar;
    if (tahan > 0) tahan -= jeda;
    else
      posisiPutar = Math.min(
        TAHUN_AKHIR,
        posisiPutar + (jeda * kecepatan) / MS_PER_TAHUN,
      );
    if (sebelum < 2020 && posisiPutar >= 2020) {
      posisiPutar = 2020;
      tahan = MS_TAHAN;
    }
    tahun = tanpaGerak ? Math.floor(posisiPutar) : posisiPutar; // tanpa gerakan: langsung lompat per tahun
    if (tahun >= TAHUN_AKHIR) berhenti();
  } else if (tujuan !== null) {
    const sisa = tujuan - tahun;
    if (langsung || Math.abs(sisa) < 0.01) {
      tahun = tujuan;
      tujuan = null;
    } else tahun += sisa * Math.min(1, jeda / 110);
  }

  // Selama berhenti di 2020, peta dan chart garis menampilkan pesan singkat. 0 = tidak tampil, 1 = tampil penuh.
  const menahan = berputar && tahan > 0;
  const pesan = !menahan
    ? 0
    : tanpaGerak
      ? 1
      : Math.min(1, (MS_TAHAN - tahan) / MS_PESAN, tahan / MS_PESAN);
  const info = {
    jeda: langsung ? Infinity : jeda,
    tujuan: berputar ? tahun : (tujuan ?? tahun),
    pesan,
  };
  el("tahun").classList.toggle("tahan", menahan);
  perbaruiSlider();
  // Layar digambar puluhan kali per detik, sedangkan kalimat dan tabel hanya berubah kalau salah satu dari ini berubah.
  const kunci = [
    Math.round(tahun),
    sorot,
    pembanding,
    indikatorDipilih().nama,
    urut.kolom,
    urut.arah,
    versiData,
  ].join();
  const kunciBerubah = kunci !== kunciLalu;
  if (kunciBerubah) {
    kunciLalu = kunci;
    perbaruiTeks();
    perbaruiInsight();
  }
  let adaYangBergerak = perbaruiKpi(info.jeda);
  chartAktif.forEach((c) => {
    if (!c.diLayar) {
      if (kunciBerubah) c.gambar.teks?.(tahun, sorot);
      return;
    }
    if (c.terlihat) c.masuk = Math.min(1, c.masuk + jeda / MS_MASUK);
    try {
      const bergerak = c.gambar(tahun, sorot, {
        ...info,
        masuk: 1 - (1 - c.masuk) ** 3,
      }); // cepat di awal, melambat di akhir
      if (bergerak || (c.terlihat && c.masuk < 1)) adaYangBergerak = true;
    } catch (err) {
      console.error(`Chart "${c.nama}" gagal digambar:`, err);
      chartAktif = chartAktif.filter((lain) => lain !== c);
    }
  });
  frame =
    berputar || tujuan !== null || adaYangBergerak
      ? requestAnimationFrame(langkah)
      : 0;
}

function gambarUlang() {
  if (!frame) {
    waktuLalu = performance.now();
    frame = requestAnimationFrame(langkah);
  }
}

function mulaiPutar(dari) {
  sudahDipakai = true;
  posisiPutar = tahun = dari;
  tahan = 0;
  tujuan = null;
  berputar = true;
  el("putar").textContent = "Jeda";
  gambarUlang();
}

function berhenti() {
  berputar = false;
  tujuan = Math.round(tahun);
  el("putar").textContent = tujuan >= TAHUN_AKHIR ? "Ulangi" : "Putar";
}

function keTahun(y) {
  berputar = false;
  sudahDipakai = true;
  tujuan = Math.max(TAHUN_AWAL, Math.min(TAHUN_AKHIR, y));
  el("putar").textContent = "Putar";
  gambarUlang();
}

function putarAtauJeda() {
  if (berputar) {
    berhenti();
    gambarUlang();
  } else
    mulaiPutar(
      !sudahDipakai || tahun >= TAHUN_AKHIR - 0.01 ? TAHUN_AWAL : tahun,
    );
}

function pilihNegara(kode) {
  if (kode === pembanding) pembanding = sorot; // yang disorot dan pembandingnya bertukar tempat
  sorot = kode;
  perbaruiPilihan();
}

function pilihPembanding(kode) {
  pembanding = kode && kode !== sorot ? kode : null;
  perbaruiPilihan();
}

// Samakan kedua menu dengan keadaan sekarang. Negara yang sedang disorot tidak bisa menjadi pembandingnya sendiri.
function perbaruiPilihan() {
  el("negara").value = sorot;
  el("pembanding").value = pembanding ?? "";
  const [tanpa, ...negara] = el("pembanding").options;
  tanpa.textContent = pembanding ? "Tanpa pembanding" : "Bandingkan";
  negara.forEach((o) => {
    o.disabled = o.value === sorot;
  });
  el("kontrol").classList.toggle("dibandingkan", Boolean(pembanding));
  el("tukar-negara").hidden = !pembanding;
  el("hapus-pembanding").hidden = !pembanding;
  document.querySelectorAll("#pil-negara button").forEach((b) => {
    const k = b.dataset.kode;
    b.classList.toggle("aktif", k === sorot);
    b.classList.toggle("pembanding", k === pembanding);
    b.setAttribute("aria-pressed", k === sorot);
  });
  gambarUlang();
}

el("putar").addEventListener("click", putarAtauJeda);
el("kecepatan").addEventListener("click", () => {
  kecepatan = KECEPATAN[(KECEPATAN.indexOf(kecepatan) + 1) % KECEPATAN.length];
  el("kecepatan").textContent =
    `${angka(kecepatan, kecepatan % 1 ? 1 : 0)}\u00d7`;
});
// Menyentuh slider saat diputar: putaran berhenti dulu di tahun bulat, baru slidernya digeser.
const lepaskanPutaran = () => {
  if (!berputar) return;
  berhenti();
  el("slider").step = 1;
  el("slider").value = Math.round(tahun);
};
el("slider").addEventListener("pointerdown", lepaskanPutaran);
el("slider").addEventListener("keydown", (e) => {
  if (e.key !== "Tab") lepaskanPutaran();
});
el("slider").addEventListener("input", (e) =>
  keTahun(Math.round(e.target.value)),
);
const pilihanNegara = KODE.map(
  (k) => `<option value="${k}">${NEGARA[k]}</option>`,
).join("");
el("negara").innerHTML = pilihanNegara;
el("pembanding").innerHTML = `<option value=""></option>${pilihanNegara}`;
el("negara").addEventListener("change", (e) => pilihNegara(e.target.value));
el("pembanding").addEventListener("change", (e) =>
  pilihPembanding(e.target.value),
);
el("tukar-negara").addEventListener("click", () => {
  if (pembanding) pilihNegara(pembanding);
});
el("hapus-pembanding").addEventListener("click", () => pilihPembanding(null));

// Pil cepat enam negara di atas kontrol. Klik = sorot, Shift+Klik = bandingkan.
const pilNegara = el("pil-negara");
if (pilNegara) {
  pilNegara.innerHTML = KODE.map(
    (k) =>
      `<button type="button" data-kode="${k}" title="${NEGARA[k]} (Shift+klik untuk bandingkan)">${k} <span>${NEGARA[k]}</span></button>`,
  ).join("");
  pilNegara.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-kode]");
    if (!btn) return;
    if (e.shiftKey) pilihPembanding(btn.dataset.kode);
    else pilihNegara(btn.dataset.kode);
  });
}

// Mode terang / gelap untuk presentasi.
const tombolTema = el("tema-tombol");
function aturTema(gelap) {
  document.documentElement.dataset.tema = gelap ? "gelap" : "";
  terapkanTemaWarna(gelap);
  if (tombolTema) {
    tombolTema.textContent = gelap ? "☀" : "☾";
    tombolTema.setAttribute("aria-pressed", gelap);
  }
  try {
    localStorage.setItem("tema-asean", gelap ? "gelap" : "terang");
  } catch {}
}
try {
  if (localStorage.getItem("tema-asean") === "gelap") aturTema(true);
} catch {}
if (tombolTema) {
  tombolTema.addEventListener("click", () => {
    const gelap = document.documentElement.dataset.tema !== "gelap";
    aturTema(gelap);
    gambarUlang();
    if (typeof bangunkanCerita === "function") bangunkanCerita();
  });
}
perbaruiPilihan();

// Pintasan ke tahun kunci: 2019 sebelum pandemi, 2020 pandemi, 2024 terbaru.
document
  .querySelectorAll("[data-tahun]")
  .forEach((b) =>
    b.addEventListener("click", () => keTahun(Number(b.dataset.tahun))),
  );

// Ajakan di bagian penutup: contoh perbandingan yang paling jauh pada 2020, sekaligus menunjukkan cara memakai menunya.
el("ajakan-banding").addEventListener("click", () => {
  pembanding = null;
  pilihNegara("PHL");
  pilihPembanding("VNM");
  keTahun(2020);
  el("dasbor").scrollIntoView({ behavior: tanpaGerak ? "auto" : "smooth" });
  el("pembanding").focus({ preventScroll: true });
});

// Klik judul kolom tabel untuk mengurutkan. Klik lagi untuk membalik urutannya.
document.querySelectorAll("[data-urut]").forEach((tombol) =>
  tombol.addEventListener("click", () => {
    const kolom = tombol.dataset.urut || null;
    urut.arah = kolom === urut.kolom ? -urut.arah : -1;
    urut.kolom = kolom;
    document
      .querySelectorAll("thead th")
      .forEach((th) => th.removeAttribute("aria-sort"));
    if (kolom)
      tombol.parentElement.setAttribute(
        "aria-sort",
        urut.arah < 0 ? "descending" : "ascending",
      );
    gambarUlang();
  }),
);

// Catatan datanya terlipat, jadi dibuka dulu sebelum halaman menggulir ke sana.
document.addEventListener("click", (e) => {
  if (e.target.closest('a[href="#catatan-data"]'))
    el("catatan-data").open = true;
});

// Pintasan keyboard: spasi = putar atau jeda, panah kiri dan kanan = ganti tahun.
// Tidak aktif saat dashboard belum terlihat (masih di bagian cerita).
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (el("dasbor").getBoundingClientRect().top > innerHeight / 2) return;
  if (e.target.closest("input, select, .gulir")) return; // slider, dropdown, pilihan indikator, dan tabel memakai panahnya sendiri
  if (e.key === " " && e.target.closest('button, a, summary, [role="button"]'))
    return; // spasi menekan tombol yang sedang difokus
  if (e.key === " ") putarAtauJeda();
  else if (e.key === "ArrowRight") keTahun(Math.round(tujuan ?? tahun) + 1);
  else if (e.key === "ArrowLeft") keTahun(Math.round(tujuan ?? tahun) - 1);
  else return;
  e.preventDefault(); // supaya spasi tidak menggulir halaman
});

// Di HP dan tablet bilah tombolnya dua baris. Baris keduanya (pilihan negara) disembunyikan saat menggulir ke bawah,
// dan muncul lagi begitu digulir ke atas. Hanya berlaku setelah bilahnya menempel di atas layar.
let gulirLalu = scrollY;
addEventListener(
  "scroll",
  () => {
    if (Math.abs(scrollY - gulirLalu) < 10) return;
    const menempel = el("dasbor").getBoundingClientRect().bottom < -60;
    el("kontrol").classList.toggle("ringkas", menempel && scrollY > gulirLalu);
    gulirLalu = scrollY;
  },
  { passive: true },
);

// Animasi masuk dimulai saat seperempat chart sudah terlihat di layar.
if (window.IntersectionObserver) {
  const pengamat = new IntersectionObserver(
    (isi) => {
      isi
        .filter((x) => x.isIntersecting)
        .forEach((x) => {
          const c = chartAktif.find((y) => y.nama === x.target.id);
          if (c) c.terlihat = true;
          if (x.target.id === "kpi") kpiTerlihat = true;
          x.target.classList.replace("menunggu", "terlihat");
          pengamat.unobserve(x.target); // cukup sekali
        });
      gambarUlang();
    },
    { threshold: 0.25 },
  );
  chartAktif.forEach((c) => pengamat.observe(el(c.nama)));
  // Bagian yang masih di bawah layar menunggu dulu, dan baru muncul saat sampai di layar. Tanpa ini animasinya habis
  // selagi pembaca masih di cerita.
  document
    .querySelectorAll("#kontrol, #kpi, main section, #penutup")
    .forEach((bagian) => {
      const belumSampai = bagian.getBoundingClientRect().top > innerHeight;
      if (belumSampai && !tanpaGerak) bagian.classList.add("menunggu");
      pengamat.observe(bagian);
    });

  // Chart yang jauh di luar layar tidak digambar, supaya gerakan chart yang terlihat tetap mulus.
  // Sebelum terlihat lagi (300 piksel di luar layar), gambarnya langsung disusulkan.
  const pengamatLayar = new IntersectionObserver(
    (isi) => {
      isi.forEach((x) => {
        const c = chartAktif.find((y) => y.nama === x.target.id);
        if (c) c.diLayar = x.isIntersecting;
      });
      gambarUlang();
    },
    { rootMargin: "300px 0px" },
  );
  chartAktif.forEach((c) => pengamatLayar.observe(el(c.nama)));
}
// Saat dicetak, semua chart harus sudah lengkap dan angka KPI-nya sudah sampai, bukan masih menghitung naik.
window.addEventListener("beforeprint", () => {
  chartAktif.forEach((c) => {
    c.masuk = 1;
    c.diLayar = true;
  });
  kpiTerlihat = true;
  document
    .querySelectorAll(".menunggu")
    .forEach((bagian) => bagian.classList.remove("menunggu"));
  cancelAnimationFrame(frame);
  langkah(performance.now(), true);
});

new ResizeObserver(gambarUlang).observe(document.querySelector("main"));
document.fonts?.ready.then(gambarUlang);
gambarUlang();
