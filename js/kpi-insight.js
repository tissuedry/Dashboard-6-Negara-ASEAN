// Isi empat kartu KPI dan kalimat insight.
// Semua fungsi di sini hanya menghitung dan mengembalikan teks. Yang menampilkannya app.js.
// Tahunnya selalu bulat (2015, 2016, ...), jadi angkanya sama dengan yang ada di tabel.

// Angka pada satu tahun, dibulatkan 2 desimal dengan cara yang sama seperti angka() di js/data.js.
// Perlu dibulatkan dulu karena data dari API bisa punya desimal lebih panjang.
const bulatkan = (n) =>
  Number(
    n.toLocaleString("en-US", { maximumFractionDigits: 2, useGrouping: false }),
  );
const angkaTahun = (nama, kode, tahun) =>
  bulatkan(DATA[nama][kode][tahun - TAHUN_AWAL]);
const selisih = (nama, kode, tahun, dari) =>
  bulatkan(angkaTahun(nama, kode, tahun) - angkaTahun(nama, kode, dari));

// Selisih dua negara pada tahun yang sama.
const selisihNegara = (nama, kode, lain, tahun) =>
  bulatkan(angkaTahun(nama, kode, tahun) - angkaTahun(nama, lain, tahun));

// Peringkat 1 = angka paling tinggi.
const peringkat = (nama, kode, tahun) =>
  1 +
  KODE.filter((k) => angkaTahun(nama, k, tahun) > angkaTahun(nama, kode, tahun))
    .length;
const palingTinggi = (nama, tahun) =>
  KODE.find((k) => peringkat(nama, k, tahun) === 1);

// "paling tinggi", "tertinggi ke-3", atau "paling rendah".
// Kalau ada negara lain yang angkanya sama, negara itu ikut disebut: "paling tinggi bersama Singapura".
function posisi(nama, kode, tahun) {
  const urutan = peringkat(nama, kode, tahun);
  const sama = KODE.filter(
    (k) =>
      k !== kode &&
      angkaTahun(nama, k, tahun) === angkaTahun(nama, kode, tahun),
  );
  const teks =
    urutan === 1
      ? "paling tinggi"
      : urutan + sama.length === 6
        ? "paling rendah"
        : `tertinggi ke-${urutan}`;
  return sama.length ? `${teks} bersama ${daftarNama(sama)}` : teks;
}

// Selisih satu negara dengan negara acuan, untuk tooltip. Hasilnya dua baris pendek supaya muat di chart yang sempit:
// ["11,37 poin persen", "di atas Indonesia"]. Kosong kalau tidak ada acuan atau negaranya sama.
// Dihitung dari angka yang sudah dibulatkan, supaya cocok dengan angka yang tampil.
function bandingkan(
  nama,
  kode,
  acuan,
  tahun,
  satuan = "poin persen",
  desimal = 2,
) {
  if (!acuan || kode === acuan) return [];
  const bulat = (k) =>
    Number(
      DATA[nama][k][tahun - TAHUN_AWAL].toLocaleString("en-US", {
        maximumFractionDigits: desimal,
        useGrouping: false,
      }),
    );
  const beda = bulatkan(bulat(kode) - bulat(acuan));
  if (beda === 0) return [`Sama dengan ${NEGARA[acuan]}`];
  return [
    `${angka(Math.abs(beda), desimal)} ${satuan}`,
    `di ${beda > 0 ? "atas" : "bawah"} ${NEGARA[acuan]}`,
  ];
}

// PDB per orang dua negara berbeda jauh, jadi dibandingkan sebagai kelipatan: "19,27 kali", atau "5,19% dari" kalau lebih kecil.
function kelipatan(kode, acuan, tahun) {
  const kali =
    angkaTahun("pdbPerKapita", kode, tahun) /
    angkaTahun("pdbPerKapita", acuan, tahun);
  return kali >= 1 ? `${angka(kali, 2)} kali` : `${angka(kali * 100, 2)}% dari`;
}

// Acuan untuk tooltip: negara lain dibandingkan dengan negara yang disorot,
// sedangkan negara yang disorot dibandingkan dengan pembandingnya (kalau ada).
const acuanUntuk = (kode, sorot) => (kode === sorot ? pembanding : sorot);

// Jumlah negara yang memenuhi syarat: "semua negara" atau "4 dari 6 negara".
function berapaNegara(syarat) {
  const jumlah = KODE.filter(syarat).length;
  return jumlah === 6 ? "semua negara" : `${jumlah} dari 6 negara`;
}

// Perubahan yang dialami paling banyak negara dibanding tahun sebelumnya: "naik di semua negara" atau "turun di 5 dari 6 negara".
// Kalau jumlahnya sama banyak, keduanya disebut.
function perubahanTerbanyak(nama, tahun) {
  const ke = (arah) => (k) =>
    Math.sign(selisih(nama, k, tahun, tahun - 1)) === arah;
  const naik = KODE.filter(ke(1)).length,
    turun = KODE.filter(ke(-1)).length;
  if (naik === turun)
    return `naik di ${naik} negara dan turun di ${turun} negara`;
  return turun > naik
    ? `turun di ${berapaNegara(ke(-1))}`
    : `naik di ${berapaNegara(ke(1))}`;
}

// ['MYS', 'PHL', 'THA'] menjadi "Malaysia, Filipina, dan Thailand".
function daftarNama(kode) {
  const nama = kode.map((k) => NEGARA[k]);
  if (nama.length < 3) return nama.join(" dan ");
  return `${nama.slice(0, -1).join(", ")}, dan ${nama[nama.length - 1]}`;
}

// Ukuran ekonomi dibanding 2019 (2019 = 100). Bukan angka dari World Bank, tetapi dihitung dari pertumbuhan PDB-nya:
// - maju   : ukuran 2020 = ukuran 2019 x (1 + pertumbuhan 2020), dan seterusnya sampai 2024
// - mundur : ukuran 2018 = ukuran 2019 / (1 + pertumbuhan 2019), dan seterusnya sampai 2015
// Gunanya: ekonomi yang sudah tumbuh lagi belum tentu sudah kembali ke ukuran semula.
// Disimpan di DATA.ukuran supaya bisa dipakai chart, tabel, dan insight seperti indikator lain.
function hitungUkuran() {
  DATA.ukuran = {};
  KODE.forEach((kode) => {
    const laju = (y) => 1 + DATA.pertumbuhan[kode][y - TAHUN_AWAL] / 100;
    const ukuran = { 2019: 100 };
    for (let y = 2020; y <= TAHUN_AKHIR; y++)
      ukuran[y] = ukuran[y - 1] * laju(y);
    for (let y = 2018; y >= TAHUN_AWAL; y--)
      ukuran[y] = ukuran[y + 1] / laju(y + 1);
    DATA.ukuran[kode] = TAHUN.map((y) => ukuran[y]);
  });
}
hitungUkuran(); // dihitung lagi di js/ambil-api.js setelah data dari API masuk

const ukuranEkonomi = (kode, tahun) => DATA.ukuran[kode][tahun - TAHUN_AWAL];
const belumPulih = (tahun) => KODE.filter((k) => ukuranEkonomi(k, tahun) < 100);
// Tahun pertama setelah 2020 saat ekonominya kembali ke ukuran 2019. Vietnam tidak pernah turun, jadi hasilnya undefined.
const tahunPulih = (kode) =>
  ukuranEkonomi(kode, 2020) < 100
    ? TAHUN.find((y) => y > 2020 && ukuranEkonomi(kode, y) >= 100)
    : undefined;

// Tahun pertama pengangguran satu negara turun setelah pandemi. Infinity = belum pernah turun.
const mulaiTurun = (kode) =>
  TAHUN.find((t) => t > 2020 && selisih("pengangguran", kode, t, t - 1) < 0) ??
  Infinity;

// Perubahan di bawah 0,1 poin persen terlalu kecil untuk disebut membaik atau memburuk.
const BATAS_SAMA = 0.1;
const hampirSama = (beda) => Math.abs(beda) < BATAS_SAMA;

// Dua angka World Bank yang terlihat janggal. Keduanya sudah dicek ke sumber lain,
// penjelasan dan tautannya ada di "Catatan data" pada bagian bawah index.html.
// 1. Internet Filipina 2024 turun lebih dari 10 poin persen, kemungkinan karena sumber angkanya berbeda-beda tiap tahun.
const internetJanggal = (kode, tahun) =>
  kode === "PHL" &&
  tahun === 2024 &&
  selisih("internet", "PHL", 2024, 2023) < -5;
// 2. Porsi pertanian Vietnam 2022 melonjak ke 33,46%, padahal statistik resmi Vietnam mencatat 27,5%.
const pertanianJanggal = (kode, tahun) =>
  kode === "VNM" &&
  tahun === 2022 &&
  selisih("pertanian", "VNM", 2022, 2021) > 3;

// ---------- KPI ----------
// tulis: cara menulis angkanya.
// arti : arti perubahannya. Naik tidak selalu baik, jadi tiap indikator punya aturan sendiri.
const KPI = [
  {
    nama: "pertumbuhan",
    tulis: (n) => bertanda(n),
    arti: (kode, y, beda) => {
      if (angkaTahun("pertumbuhan", kode, y) < 0) return "Ekonomi menyusut";
      if (y > 2020 && belumPulih(y).includes(kode))
        return "Tumbuh, belum pulih"; // belum kembali ke ukuran 2019
      if (angkaTahun("pertumbuhan", kode, y - 1) < 0) return "Kembali tumbuh";
      if (hampirSama(beda)) return "Hampir sama";
      return beda > 0 ? "Tumbuh lebih cepat" : "Tumbuh lebih lambat";
    },
  },
  {
    nama: "internet",
    tulis: (n) => `${angka(n, 2)}%`,
    arti: (kode, y, beda) => {
      if (internetJanggal(kode, y)) return "Lihat Catatan data";
      if (hampirSama(beda)) return "Hampir sama";
      return beda > 0 ? "Membaik" : "Memburuk";
    },
  },
  {
    // Kebalikan dari yang lain: pengangguran naik berarti memburuk.
    nama: "pengangguran",
    tulis: (n) => `${angka(n, 2)}%`,
    arti: (kode, y, beda) => {
      if (hampirSama(beda)) return "Hampir sama";
      return beda > 0 ? "Memburuk" : "Membaik";
    },
  },
  {
    // Angkanya dolar harga berlaku, yang juga dipengaruhi harga dan kurs.
    // Jadi hanya ditulis naik atau turun, tanpa cap membaik atau memburuk.
    nama: "pdbPerKapita",
    tulis: (n) => `US$${angka(n, 0)}`,
    arti: () => "",
  },
];

// Perubahan dari tahun sebelumnya. Indikator persen memakai "poin persen", PDB per kapita memakai "%".
function teksPerubahan(kpi, kode, y) {
  if (y === TAHUN_AWAL) return { ubah: "Tahun awal data", arti: "" };
  const beda = selisih(kpi.nama, kode, y, y - 1);
  if (beda === 0) return { ubah: `Sama dengan ${y - 1}`, arti: "" };
  const besar =
    kpi.nama === "pdbPerKapita"
      ? `${angka(Math.abs(beda / angkaTahun(kpi.nama, kode, y - 1)) * 100, 2)}%`
      : `${angka(Math.abs(beda), 2)} poin persen`;
  return {
    ubah: `${beda > 0 ? "Naik" : "Turun"} ${besar} dari ${y - 1}`,
    arti: kpi.arti(kode, y, beda),
  };
}

// Kalau ada negara pembanding, kedua baris itu berganti menjadi satu kalimat yang bersambung:
// "2,01 poin persen di bawah" lalu "Vietnam +7,04%".
function teksPembanding(kpi, kode, lawan, y) {
  const beda = selisihNegara(kpi.nama, kode, lawan, y);
  let ubah = beda
    ? `${angka(Math.abs(beda), 2)} poin persen di\u00a0${beda > 0 ? "atas" : "bawah"}`
    : "Sama dengan"; // \u00a0 = spasi yang tidak terpotong baris
  if (kpi.nama === "pdbPerKapita") ubah = kelipatan(kode, lawan, y);
  return {
    ubah,
    arti: `${NEGARA[lawan]} ${kpi.tulis(angkaTahun(kpi.nama, lawan, y))}`,
  };
}

// Nama indikator chart 6 di dalam kalimat.
const SEBUTAN = {
  harapanHidup: "harapan hidup",
  ekspor: "ekspor",
  inflasi: "inflasi",
};

// ---------- INSIGHT ----------
// Satu atau dua kalimat pendek per chart, paling banyak 20 kata, yang menjawab pertanyaan di judul chartnya.
// Isinya hanya membaca data, tidak menyebut penyebab. Kata "lihat Catatan data" otomatis menjadi tautan (tulisTeks di app.js).
const INSIGHT = {
  // Negara mana yang paling banyak online? Jawabannya selalu disebut dulu, baru negara yang disorot.
  internet(y, kode) {
    const teratas = palingTinggi("internet", y);
    const awal = `Pada ${y}, ${NEGARA[teratas]} teratas, ${angka(angkaTahun("internet", teratas, y), 2)}%`;
    const ke = `${NEGARA[kode]} peringkat ${peringkat("internet", kode, y)}`;
    if (internetJanggal("PHL", y)) {
      const turun = `turun ${angka(-selisih("internet", "PHL", y, y - 1), 2)} poin persen, lihat Catatan data.`;
      if (kode === "PHL") return `${awal}; ${ke}, ${turun}`;
      return kode === teratas
        ? `${awal}. Filipina ${turun}`
        : `${awal}; ${ke}. Filipina ${turun}`;
    }
    if (kode === teratas) {
      const [kedua] = KODE.filter((k) => k !== kode).sort(
        (a, b) => angkaTahun("internet", b, y) - angkaTahun("internet", a, y),
      );
      return `${awal}, unggul ${angka(selisihNegara("internet", kode, kedua, y), 2)} poin persen dari ${NEGARA[kedua]}.`;
    }
    return `${awal}. ${ke} dari 6, ${angka(angkaTahun("internet", kode, y), 2)}%.`;
  },

  // Kapan pengangguran mulai turun lagi?
  pengangguran(y, kode) {
    const tempat = `${NEGARA[kode]} ${posisi("pengangguran", kode, y)}`;
    if (y === TAHUN_AWAL)
      return `Pada ${y}, pengangguran ${tempat} dari 6 negara.`;
    const mulai = mulaiTurun(kode),
      semua = Math.max(...KODE.map(mulaiTurun));
    if (y < semua)
      return `Pada ${y}, pengangguran ${y === 2021 ? "masih " : ""}${perubahanTerbanyak("pengangguran", y)}; ${tempat}.`;
    const lebihAwal = KODE.filter((k) => mulaiTurun(k) < mulai);
    const lain = lebihAwal.length
      ? `; ${daftarNama(lebihAwal)} sudah sejak ${mulaiTurun(lebihAwal[0])}`
      : `, negara lain pada ${semua}`;
    return `Pengangguran ${NEGARA[kode]} mulai turun pada ${mulai}${lain}. Pada ${y}, ${tempat} dari 6.`;
  },

  // Orang (negara) bekerja di sektor apa?
  sektor(y, kode) {
    const terbesar = ["pertanian", "industri", "jasa"].sort(
      (a, b) => angkaTahun(b, kode, y) - angkaTahun(a, kode, y),
    )[0];
    const awal = `Pada ${y}, pekerja ${NEGARA[kode]} terbanyak di ${terbesar}`;
    const beda = selisih("pertanian", kode, y, TAHUN_AWAL);
    if (pertanianJanggal(kode, y))
      return `Pada ${y}, pertanian Vietnam ${angka(angkaTahun("pertanian", kode, y), 2)}%, padahal angka resminya 27,5%. Lihat Catatan data.`;
    if (y === TAHUN_AWAL)
      return `${awal}, ${angka(angkaTahun(terbesar, kode, y), 2)}%.`;
    if (beda === 0)
      return `${awal}; porsi pertanian sama dengan ${TAHUN_AWAL}.`;
    return `${awal}; porsi pertanian ${beda > 0 ? "naik" : "turun"} ${angka(Math.abs(beda), 2)} poin persen sejak ${TAHUN_AWAL}.`;
  },

  // Makin kaya, makin banyak yang online?
  // Dicari pengecualian yang melibatkan negara yang disorot: satu negara lebih kaya, tetapi negara satunya lebih online.
  // Kalau ada beberapa, yang disebut adalah yang selisih internetnya paling besar.
  gelembung(y, kode) {
    const kaya = (k) => angkaTahun("pdbPerKapita", k, y),
      online = (k) => angkaTahun("internet", k, y);
    const [lawan] = KODE.filter(
      (k) => (kaya(k) - kaya(kode)) * (online(k) - online(kode)) < 0,
    ).sort(
      (a, b) =>
        Math.abs(online(b) - online(kode)) - Math.abs(online(a) - online(kode)),
    );
    return lawan
      ? kayaDanOnline(y, kode, lawan)
      : `Umumnya ya: pada ${y}, ${NEGARA[kode]} peringkat ${peringkat("pdbPerKapita", kode, y)} untuk PDB per orang maupun pengguna internet.`;
  },

  // Judul dan isinya mengikuti indikator yang dipilih di chart 6.
  indikator(y, kode) {
    const { nama, tulis } = indikatorDipilih();
    const nilaiTeks = tulis(DATA[nama][kode][y - TAHUN_AWAL]);
    if (nama === "ukuran") return insightUkuran(y, kode, nilaiTeks);
    const awal = `Pada ${y}, ${SEBUTAN[nama]} ${NEGARA[kode]} ${nilaiTeks}`;
    if (y === TAHUN_AWAL)
      return `${awal}, peringkat ${peringkat(nama, kode, y)} dari 6 negara.`;
    const beda = selisih(nama, kode, y, y - 1);
    if (beda === 0) return `${awal}, sama dengan ${y - 1}.`;
    const arah = beda > 0 ? "naik" : "turun";
    const satuan = nama === "harapanHidup" ? "tahun" : "poin persen";
    const searah = berapaNegara(
      (k) => Math.sign(selisih(nama, k, y, y - 1)) === Math.sign(beda),
    );
    return `${awal}, ${arah} ${angka(Math.abs(beda), 2)} ${satuan} dari ${y - 1}; ${arah} di ${searah}.`;
  },
};

// Apakah dua negara ini cocok dengan pola "makin kaya, makin online"?
function kayaDanOnline(y, a, b) {
  const kaya = (k) => angkaTahun("pdbPerKapita", k, y),
    online = (k) => angkaTahun("internet", k, y);
  const [lebihKaya, lain] = kaya(a) > kaya(b) ? [a, b] : [b, a];
  const kali = kaya(lebihKaya) / kaya(lain),
    unggul = online(lebihKaya) - online(lain);
  const jauh =
    kali >= 2
      ? `${angka(kali)} kali lipatnya`
      : `${angka((kali - 1) * 100, 0)}% lebih tinggi`;
  // Beda internet di bawah 1 poin persen terlalu tipis untuk disebut "lebih online".
  if (unggul < 1) {
    const banding =
      unggul > -1
        ? `${NEGARA[lain]} dan ${NEGARA[lebihKaya]} hampir sama online`
        : `${NEGARA[lain]} lebih online daripada ${NEGARA[lebihKaya]}`;
    return `Tidak selalu: pada ${y}, ${banding}, padahal PDB per orang ${NEGARA[lebihKaya]} ${jauh}.`;
  }
  const banding = `pada ${y}, ${NEGARA[lebihKaya]} lebih online daripada ${NEGARA[lain]}`;
  // Beda PDB di bawah 5% juga terlalu tipis untuk disebut "lebih kaya".
  return kali < 1.05
    ? `Tidak selalu: ${banding}, padahal PDB per orang ${NEGARA[lebihKaya]} hanya ${jauh}.`
    : `Umumnya ya: ${banding}, dan PDB per orang ${NEGARA[lebihKaya]} ${jauh}.`;
}

// Kapan ekonomi kembali ke ukuran 2019?
function insightUkuran(y, kode, nilaiTeks) {
  if (y === 2019)
    return `${y} menjadi patokan, jadi ekonomi semua negara bernilai 100.`;
  const awal = `Pada ${y}, ekonomi ${NEGARA[kode]} ${nilaiTeks} (2019\u00a0=\u00a0100)`; // \u00a0 = spasi yang tidak boleh dipenggal
  if (ukuranEkonomi(kode, y) < 100)
    return `${awal}, ${y < 2019 ? "masih lebih kecil daripada" : "belum sebesar"} 2019.`;
  const terakhir = KODE.filter(tahunPulih).sort(
    (a, b) => tahunPulih(b) - tahunPulih(a),
  )[0]; // negara yang paling akhir pulih
  const pulih = tahunPulih(kode);
  const jawaban = pulih
    ? `sudah kembali ke ukuran 2019${y > pulih ? ` sejak ${pulih}` : ""}`
    : "tidak pernah turun sejak 2019";
  if (kode === terakhir) return `${awal}, ${jawaban}, paling akhir.`;
  return `${awal}, ${jawaban}${y >= tahunPulih(terakhir) ? `; ${NEGARA[terakhir]} paling akhir, ${tahunPulih(terakhir)}` : ""}.`;
}

// ---------- INSIGHT DUA NEGARA ----------
// Menggantikan INSIGHT selama negara pembanding dipilih. Pertanyaannya tetap yang ada di judul chart,
// tetapi jawabannya langsung untuk dua negara itu. a = negara yang disorot, b = pembandingnya.
// Panjangnya dijaga supaya muat di tempat yang sama dengan INSIGHT, jadi chart di bawahnya tidak bergeser.

// Jarak a dari b: "0,42 poin persen di atas Vietnam", atau "sama dengan Vietnam".
const jarakDari = (nama, a, b, y) =>
  bandingkan(nama, a, b, y).join(" ").replace("Sama", "sama");

// Arah keduanya dibanding tahun sebelumnya: "keduanya naik", atau "Filipina naik dan Vietnam turun".
function arahKeduanya(nama, a, b, y) {
  const arah = (k) =>
    ["turun", "tetap", "naik"][1 + Math.sign(selisih(nama, k, y, y - 1))];
  return arah(a) === arah(b)
    ? `keduanya ${arah(a)}`
    : `${NEGARA[a]} ${arah(a)} dan ${NEGARA[b]} ${arah(b)}`;
}

const INSIGHT_BANDING = {
  // Yang teratas disebut dulu, karena itu jawaban judulnya. Lalu jarak kedua negara.
  internet(y, a, b) {
    const teratas = palingTinggi("internet", y);
    const awal = `Pada ${y}, ${NEGARA[teratas]} teratas, ${angka(angkaTahun("internet", teratas, y), 2)}%`;
    // Kalau yang teratas salah satu dari keduanya, jaraknya langsung disambung.
    const isi =
      teratas === a || teratas === b
        ? `${awal}, ${jarakDari("internet", teratas, teratas === a ? b : a, y)}.`
        : `${awal}; ${NEGARA[a]} ${jarakDari("internet", a, b, y)}.`;
    // Angka Filipina 2024 janggal, jadi dirujuk ke penjelasannya kalau Filipina ikut dibandingkan.
    return internetJanggal(a, y) || internetJanggal(b, y)
      ? `${isi} Angka Filipina: lihat Catatan data.`
      : isi;
  },

  pengangguran(y, a, b) {
    const jarak = `${NEGARA[a]} ${jarakDari("pengangguran", a, b, y)}`;
    if (y === TAHUN_AWAL) return `Pada ${y}, pengangguran ${jarak}.`;
    const mulaiA = mulaiTurun(a),
      mulaiB = mulaiTurun(b);
    if (y < Math.max(mulaiA, mulaiB))
      return `Pada ${y}, pengangguran ${arahKeduanya("pengangguran", a, b, y)}; ${jarak}.`;
    const mulai =
      mulaiA === mulaiB
        ? `Keduanya mulai turun pada ${mulaiA}`
        : `Mulai turun: ${NEGARA[a]} ${mulaiA}, ${NEGARA[b]} ${mulaiB}`;
    return `${mulai}. Pada ${y}, ${jarak}.`;
  },

  // Yang disebut adalah sektor yang porsinya paling berbeda, kecuali kalau angka Vietnamnya janggal.
  sektor(y, a, b) {
    if (pertanianJanggal(a, y) || pertanianJanggal(b, y))
      return INSIGHT.sektor(y, "VNM");
    const beda = (id) => Math.abs(selisihNegara(id, a, b, y));
    const [id] = ["pertanian", "industri", "jasa"].sort(
      (p, q) => beda(q) - beda(p),
    );
    const porsi = (k) => `${NEGARA[k]} ${angka(angkaTahun(id, k, y), 2)}%`;
    return `Pada ${y}, beda terbesarnya di ${id}: ${porsi(a)}, ${porsi(b)}.`;
  },

  gelembung: kayaDanOnline,

  // Judul dan isinya mengikuti indikator yang dipilih di chart 6.
  indikator(y, a, b) {
    const { nama, tulis } = indikatorDipilih();
    if (nama === "ukuran") return insightUkuranBanding(y, a, b);
    const isi = (k) => `${NEGARA[k]} ${tulis(DATA[nama][k][y - TAHUN_AWAL])}`;
    const awal = `Pada ${y}, ${SEBUTAN[nama]} ${isi(a)}, ${isi(b)}`;
    return y === TAHUN_AWAL
      ? `${awal}.`
      : `${awal}. Dari ${y - 1}, ${arahKeduanya(nama, a, b, y)}.`;
  },
};

// Kapan ekonomi keduanya kembali ke ukuran 2019?
function insightUkuranBanding(y, a, b) {
  if (y === 2019) return insightUkuran(y, a);
  const keadaan = (k) => {
    if (ukuranEkonomi(k, y) < 100)
      return `${y < 2019 ? "lebih kecil daripada" : "belum sebesar"} 2019`;
    return tahunPulih(k)
      ? `pulih pada ${tahunPulih(k)}`
      : "tidak turun sejak 2019";
  };
  const isi =
    keadaan(a) === keadaan(b)
      ? `Keduanya ${keadaan(a)}`
      : `${NEGARA[a]} ${keadaan(a)}, ${NEGARA[b]} ${keadaan(b)}`;
  return `Pada ${y}, ekonomi ${NEGARA[a]} ${angka(ukuranEkonomi(a, y))}, ${NEGARA[b]} ${angka(ukuranEkonomi(b, y))} (2019\u00a0=\u00a0100). ${isi}.`;
}

// ---------- PENUTUP ----------
// Tiga perubahan 2015 sampai 2024, di bagian akhir dashboard. angka = yang ditulis besar.
// Merangkum seluruh periode, jadi tidak ikut berubah saat slider digeser.
const PENUTUP = {
  pulih() {
    const sudah = KODE.filter(tahunPulih),
      akhir = Math.max(2021, ...sudah.map(tahunPulih));
    return {
      angka: String(akhir),
      teks: `ekonomi ${daftarNama(sudah.filter((k) => tahunPulih(k) === akhir))} baru kembali ke ukuran 2019, paling akhir dari ${sudah.length} ekonomi yang menyusut.`,
    };
  },
  harapanHidup() {
    const belum = KODE.filter(
      (k) => selisih("harapanHidup", k, TAHUN_AKHIR, 2019) < 0,
    );
    if (!belum.length)
      return {
        angka: "6 negara",
        teks: `harapan hidupnya pada ${TAHUN_AKHIR} sudah kembali ke tingkat 2019.`,
      };
    return {
      angka: `${belum.length} negara`,
      teks: `harapan hidupnya pada ${TAHUN_AKHIR} masih di bawah 2019: ${daftarNama(belum)}.`,
    };
  },
  pertanian() {
    const turun = (k) => selisih("pertanian", k, TAHUN_AKHIR, TAHUN_AWAL);
    const [k] = [...KODE].sort((a, b) => turun(a) - turun(b)); // yang porsinya turun paling banyak
    const porsi = (y) => `${angka(angkaTahun("pertanian", k, y), 2)}%`;
    return {
      angka: `${porsi(TAHUN_AWAL)} \u2192 ${porsi(TAHUN_AKHIR)}`,
      teks: `porsi pekerja pertanian ${NEGARA[k]}, penurunan terbesar di antara enam negara.`,
    };
  },
};
