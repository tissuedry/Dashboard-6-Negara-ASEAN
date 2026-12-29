// CHART 1: PETA PERTUMBUHAN EKONOMI (choropleth)
// Pertanyaan: ekonomi negara mana yang tumbuh, mana yang menyusut?
//
// Data: pertumbuhan PDB, persen dibanding tahun sebelumnya (NY.GDP.MKTP.KD.ZG).
// Cara baca: biru = ekonomi tumbuh, merah = menyusut. Makin pekat warnanya, makin besar angkanya.
//
// Jangan keliru:
// - Yang ditunjukkan adalah laju pertumbuhan, bukan besar ekonomi. Biru pekat tidak berarti negara paling kaya.
// - Merah dan biru hanya dipakai untuk pertumbuhan PDB. Hitam berarti negara yang disorot, sama seperti di chart lain.
//   Di peta, negara yang disorot ditandai garis tepi hitam tebal, dan negara pembandingnya garis tepi abu-abu tua.
// - Angka di peta bergerak halus saat diputar. Angka di tooltip memakai tahun bulat, sama dengan tabel.
// - Warna abu-abu muda polos adalah wilayah di luar enam negara yang dibandingkan.
// Posisi nama negara di peta: [x, y, perataan]. Dipakai juga oleh peta di cerita.
// Nama Singapura ditaruh di laut lepas dan dihubungkan dengan garis, supaya tidak menimpa Kalimantan.
const LABEL_PETA = {
  IDN: [236, 634, "end"],
  MYS: [188, 392, "end"],
  PHL: [640, 190, "start"],
  SGP: [292, 352, "start"],
  THA: [175, 182, "middle"],
  VNM: [352, 250, "start"],
};
// Di layar HP namanya disingkat jadi satu baris, sehingga tiga negara butuh posisi sendiri.
const LABEL_HP = {
  ...LABEL_PETA,
  IDN: [425, 578, "middle"],
  MYS: [204, 388, "end"],
  SGP: [268, 352, "start"], // agak ke kiri, supaya tidak menyentuh ujung utara Kalimantan
};
const JARI_SGP = 12; // Singapura terlalu kecil untuk terlihat, jadi digambar sebagai lingkaran kecil
const GARIS_SGP = [
  [246, 452],
  [286, 372],
]; // garis penghubung dari lingkaran ke namanya

daftarkan("peta", () => {
  const svg = document.getElementById("peta");

  svg.setAttribute("viewBox", `0 0 ${PETA.W} ${PETA.H}`);
  const [sx, sy] = PETA.pt.SGP;
  svg.innerHTML = [
    `<path class="lain" d="${PETA.rest}"/>`,
    ...KODE.filter((k) => k !== "SGP").map(
      (k) => `<path class="negara" data-negara="${k}" d="${PETA.c[k]}"/>`,
    ),
    `<path class="penghubung" d="M${GARIS_SGP.join("L")}"/>`,
    `<circle class="negara" data-negara="SGP" cx="${sx}" cy="${sy}" r="${JARI_SGP}"/>`,
    // Lingkaran tak terlihat yang lebih besar, supaya Singapura mudah disentuh dengan jari.
    `<circle class="area-sentuh" cx="${sx}" cy="${sy}" r="34"/>`,
    ...KODE.map((k) => `<text data-label="${k}"></text>`),
  ].join("");

  const bentuk = {},
    label = {};
  KODE.forEach((k) => {
    bentuk[k] = svg.querySelector(`[data-negara=${k}]`);
    label[k] = svg.querySelector(`[data-label=${k}]`);
    // Bisa dipilih dengan tombol Tab, lalu Enter atau spasi.
    bentuk[k].setAttribute("tabindex", "0");
    bentuk[k].setAttribute("role", "button");
    bentuk[k].addEventListener("focus", () => {
      if (bentuk[k].matches(":focus-visible")) bukaTooltip(k);
    });
    bentuk[k].addEventListener("blur", tutupTooltip);
    bentuk[k].addEventListener("keydown", (e) => {
      if (e.key === "Escape") tutupTooltip();
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); // supaya spasi tidak menggulir halaman
      pilihNegara(k);
    });
  });

  // ---------- Tooltip ----------
  const kotak = document.getElementById("peta-tooltip");
  let kodeTooltip = null; // negara yang tooltip-nya sedang terbuka
  let tahunBulat = TAHUN_AWAL,
    disorot = "IDN";
  const isiTooltip = (k) =>
    [
      `${NEGARA[k]}, ${tahunBulat}`,
      `Pertumbuhan PDB ${bertanda(DATA.pertumbuhan[k][tahunBulat - TAHUN_AWAL])}`,
      ...bandingkan("pertumbuhan", k, acuanUntuk(k, disorot), tahunBulat),
    ].join("\n");

  // Tanpa posisi kursor (keyboard), tooltip muncul di tengah negaranya.
  function bukaTooltip(k, kursor) {
    kodeTooltip = k;
    arahkan(k);
    kotak.textContent = isiTooltip(k);
    kotak.hidden = false;
    const wadah = kotak.parentElement.getBoundingClientRect();
    const b = bentuk[k].getBoundingClientRect();
    const x = (kursor ? kursor.clientX : b.left + b.width / 2) - wadah.left;
    const y = (kursor ? kursor.clientY : b.top + b.height / 2) - wadah.top;
    const kiri = Math.max(
      0,
      Math.min(wadah.width - kotak.offsetWidth, x - kotak.offsetWidth / 2),
    ); // jangan keluar dari peta
    const atas = y - kotak.offsetHeight - 14;
    kotak.style.left = `${kiri}px`;
    kotak.style.top = `${atas < 0 ? y + 18 : atas}px`;
  }
  function tutupTooltip() {
    kodeTooltip = null;
    kotak.hidden = true;
    arahkan(null);
  }

  const kodeDari = (e) =>
    e.target.classList.contains("area-sentuh")
      ? "SGP"
      : e.target.dataset.negara;
  // Mouse: mengikuti kursor.
  svg.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (kodeDari(e)) bukaTooltip(kodeDari(e), e);
    else tutupTooltip();
  });
  svg.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") tutupTooltip();
  });
  // Klik atau sentuhan: sorot negaranya. Di layar sentuh, tooltip tetap terbuka sampai menyentuh tempat lain.
  svg.addEventListener("click", (e) => {
    const k = kodeDari(e);
    if (k) {
      pilihNegara(k);
      bukaTooltip(k, e);
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (!svg.contains(e.target) || !kodeDari(e)) tutupTooltip();
  });

  // Legenda memakai rumus yang sama dengan peta, dari -10% sampai 10%, supaya warnanya persis cocok.
  const legenda = Array.from({ length: 21 }, (_, i) => warnaNilai(i - 10));
  document.querySelector(".skala i").style.background =
    `linear-gradient(90deg, ${legenda.join(", ")})`;

  const kotakPesan = document.getElementById("peta-pesan");
  const angkaPeta = {}; // tulisan angka tiap negara
  let kunciLalu = "";

  // masuk = kemajuan animasi masuk, 0 sampai 1. Warnanya muncul dari abu-abu netral.
  // pesan = kemunculan pesan saat Putar berhenti sejenak di 2020, 0 sampai 1.
  return function gambar(tahun, sorot, { masuk, pesan }) {
    const lebar = svg.clientWidth || 600;
    // Di laptop pendek tinggi peta dibatasi, jadi skalanya mengikuti sisi yang lebih sempit.
    const skala = Math.min(
      lebar / PETA.W,
      (svg.clientHeight || PETA.H) / PETA.H,
      1,
    );
    const sempit = lebar < 420;
    tahunBulat = Math.round(tahun);
    disorot = sorot;
    kotakPesan.style.opacity = pesan;
    if (pesan)
      kotakPesan.textContent = `${KODE.filter((k) => DATA.pertumbuhan[k][2020 - TAHUN_AWAL] < 0).length} dari 6 ekonomi menyusut`;
    if (kodeTooltip) kotak.textContent = isiTooltip(kodeTooltip); // ikut berubah saat Putar berjalan

    KODE.forEach((k) => {
      const v = nilai("pertumbuhan", k, tahun);
      bentuk[k].setAttribute("fill", warnaNilai(v * masuk));
      bentuk[k].classList.toggle("disorot", k === sorot);
      bentuk[k].classList.toggle(
        "diarahkan",
        k !== sorot && menonjol(k, sorot),
      );
      if (angkaPeta[k]) angkaPeta[k].textContent = bertanda(v);
    });

    // Sisanya hanya berubah kalau tahun bulatnya, negaranya, datanya, atau ukuran petanya berubah.
    const kunci = [
      tahunBulat,
      sorot,
      pembanding,
      versiData,
      sempit,
      skala,
    ].join();
    if (kunci === kunciLalu) return;
    kunciLalu = kunci;
    KODE.forEach((k) => {
      bentuk[k].setAttribute("aria-label", isiTooltip(k)); // dibacakan oleh pembaca layar
      bentuk[k].setAttribute("aria-pressed", k === sorot);
      const [asal, y, rata] = (sempit ? LABEL_HP : LABEL_PETA)[k];
      const x = sempit && rata === "end" ? Math.max(asal, 78 / skala) : asal; // di HP sempit, nama Malaysia digeser secukupnya agar tidak terpotong tepi kiri peta
      const teks = bertanda(nilai("pertumbuhan", k, tahun));
      label[k].setAttribute("x", x);
      label[k].setAttribute("y", y);
      label[k].setAttribute("text-anchor", rata);
      label[k].setAttribute("font-size", (sempit ? 12.5 : 15.5) / skala);
      label[k].innerHTML = sempit
        ? `<tspan>${NEGARA[k].slice(0, 3)} </tspan><tspan class="angka">${teks}</tspan>`
        : `<tspan>${NEGARA[k]}</tspan><tspan class="angka" x="${x}" dy="1.15em">${teks}</tspan>`;
      angkaPeta[k] = label[k].querySelector(".angka");
    });
  };
});
