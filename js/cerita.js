// CERITA: 660 titik yang menyusun peta dan chart saat halaman digulir.
// Satu titik = satu angka di DATA (11 indikator x 6 negara x 10 tahun).
// Ceritanya sengaja pendek, pembuka dan empat langkah, supaya muat dalam presentasi 10 menit.
//
// Cara kerjanya:
// 1. Canvas menempel di layar (position: sticky), teks tiap langkah lewat di atasnya.
// 2. IntersectionObserver mencatat langkah mana yang sedang di tengah layar.
// 3. Tiap langkah punya "susunan": fungsi yang menentukan tempat tujuan setiap titik.
// 4. Tiap frame, setiap titik bergeser sedikit ke tempat tujuannya. Kecepatannya beda-beda, jadi terlihat seperti kawanan.
//
// Jangan keliru:
// - Di layar peta, yang menunjukkan nilai adalah warna negaranya. Titiknya disusun di enam blok yang sama besar di bawah peta,
//   karena tiap negara punya jumlah angka yang sama (110). Satu titik berwarna di tiap blok = angka yang mewarnai petanya.
//   Tahunnya berjalan dari 2015 sampai 2020, jadi titik berwarnanya ikut bergeser kolom demi kolom.
// - Di langkah "belum semua pulih", tinggi titik = ukuran ekonomi (2019 = 100), warnanya = laju pertumbuhan tahun itu.
//   Titik biru di bawah garis 100 berarti sudah tumbuh lagi, tetapi ekonominya masih lebih kecil daripada 2019.
//
// Idenya (scrollytelling dan satu titik satu angka) dipelajari dari Atlas of Global Development, World Bank.
// Kode, desain, dan isi ceritanya tidak disalin dari sana.
let bangunkanCerita = () => {}; // diisi di bawah, dipanggil juga saat data API masuk

{
  // kurung kurawal ini membuat nama-nama di dalamnya tidak bentrok dengan file lain
  const kanvas = el("cerita-kanvas");
  const ctx = kanvas.getContext("2d");
  const tip = el("cerita-tooltip");
  const teksPembuka = document.querySelector(".pembuka > div");

  // ---------- Isi cerita. Angkanya dihitung dari DATA ----------
  const tumbuh = (k, y) => bertanda(angkaTahun("pertumbuhan", k, y));

  const PEMBUKA = { susunan: "peta", tahun: 2020 };
  const CERITA = [
    {
      judul: "Filipina jatuh paling dalam, Vietnam hanya melambat",
      susunan: "garis",
      sumbu: "pertumbuhan",
      dari: 2015,
      sampai: 2020,
      fokus: 2020,
      teks: () => {
        const selaluTumbuh = (k) =>
          [2015, 2016, 2017, 2018, 2019].every(
            (y) => angkaTahun("pertumbuhan", k, y) > 0,
          );
        const laju = (k, y) =>
          `${angka(Math.abs(angkaTahun("pertumbuhan", k, y)), 2)}%`;
        return `Dari 2015 sampai 2019 ${berapaNegara(selaluTumbuh)} tumbuh. Pada 2020 ekonomi Filipina menyusut ${laju("PHL", 2020)}. Vietnam masih tumbuh ${laju(
          "VNM",
          2020,
        )}, melambat dari ${laju("VNM", 2019)}.`;
      },
    },
    {
      judul: "Tumbuh lagi, tetapi belum semua pulih",
      susunan: "garis",
      sumbu: "ukuran",
      dari: 2019,
      sampai: 2024,
      negara: "THA",
      // rata kiri, karena garis Thailand datang dari kiri bawah
      catat: () => [
        tahunPulih("THA"),
        `Kembali pada ${tahunPulih("THA")}`,
        "left",
      ],
      teks: () =>
        `Pada 2021 ${berapaNegara((k) => angkaTahun("pertumbuhan", k, 2021) > 0)} tumbuh, tetapi ekonomi ${daftarNama(
          belumPulih(2021),
        )} belum sebesar 2019. Thailand baru mencapainya pada ${tahunPulih("THA")}.`,
    },
    {
      judul: "Harapan hidup ikut turun",
      susunan: "garis",
      sumbu: "harapanHidup",
      dari: 2015,
      sampai: 2024,
      negara: "PHL",
      catat: () => [
        2021,
        `${angka(angkaTahun("harapanHidup", "PHL", 2021), 2)} tahun`,
      ],
      teks: () =>
        `Pada 2021, harapan hidup di ${berapaNegara((k) => selisih("harapanHidup", k, 2021, 2019) < 0)} lebih rendah daripada 2019. Filipina: ${angka(
          angkaTahun("harapanHidup", "PHL", 2019),
          2,
        )} menjadi ${angka(angkaTahun("harapanHidup", "PHL", 2021), 2)} tahun.`,
    },
    {
      judul: "Sekarang giliran Anda",
      susunan: "peta",
      tahun: 2024,
      tombol: true,
      teks: () =>
        `Pada 2024, ekonomi ${berapaNegara((k) => angkaTahun("pertumbuhan", k, 2024) > 0)} tumbuh. Pilih negara, geser tahunnya, dan cari cerita Anda sendiri.`,
    },
  ];

  // Angka langsung dari DATA tanpa dibulatkan, untuk posisi dan warna titik. Jauh lebih cepat daripada angkaTahun(),
  // yang menulis angkanya sebagai teks dulu, padahal ini dihitung puluhan kali di setiap frame.
  const mentah = (nama, kode, y) => DATA[nama][kode][y - TAHUN_AWAL];

  // Sumbu tegak tiap chart garis.
  // nama = indikator yang titiknya dipakai, nilai = angka yang menentukan tinggi titiknya,
  // tegas = garis pembanding yang digambar lebih tegas, arsir = tulisan untuk daerah di bawah garis tegas.
  const SUMBU = {
    pertumbuhan: {
      judul: "Pertumbuhan PDB per tahun",
      nama: "pertumbuhan",
      nilai: (kode, y) => mentah("pertumbuhan", kode, y),
      min: -11,
      max: 11,
      garis: [-10, -5, 0, 5, 10],
      tegas: 0,
      satuan: "%",
    },
    ukuran: {
      judul: "Ukuran ekonomi (2019 = 100)",
      nama: "pertumbuhan",
      nilai: ukuranEkonomi,
      min: 88,
      max: 132,
      garis: [90, 100, 110, 120, 130],
      tegas: 100,
      satuan: "",
      arsir: "Belum sebesar 2019",
    },
    harapanHidup: {
      judul: "Harapan hidup (tahun)",
      nama: "harapanHidup",
      nilai: (kode, y) => mentah("harapanHidup", kode, y),
      min: 64,
      max: 86,
      garis: [65, 70, 75, 80, 85],
      satuan: " th",
    },
  };

  // Nama dan cara menulis angka tiap indikator, untuk tooltip.
  const persen2 = (n) => `${angka(n, 2)}%`;
  const INFO = {
    pertumbuhan: { judul: "Pertumbuhan PDB", tulis: bertanda },
    internet: { judul: "Pengguna internet", tulis: persen2 },
    pengangguran: { judul: "Pengangguran", tulis: persen2 },
    harapanHidup: {
      judul: "Harapan hidup",
      tulis: (n) => `${angka(n, 2)} tahun`,
    },
    pertanian: { judul: "Pekerja pertanian", tulis: persen2 },
    industri: { judul: "Pekerja industri", tulis: persen2 },
    jasa: { judul: "Pekerja jasa", tulis: persen2 },
    pdbPerKapita: {
      judul: "PDB per kapita",
      tulis: (n) => `US$${angka(n, 0)}`,
    },
    penduduk: { judul: "Penduduk", tulis: (n) => `${angka(n)} juta` },
    ekspor: { judul: "Ekspor", tulis: (n) => `${angka(n, 2)}% PDB` },
    inflasi: { judul: "Inflasi", tulis: persen2 },
  };

  // Angka acak yang selalu sama tiap kali halaman dibuka.
  let benih = 7;
  const acak = () => {
    benih = (benih * 16807) % 2147483647;
    return benih / 2147483647;
  };

  // ---------- Titik ----------
  // urutan = nomor titik di antara semua titik, baris = nomor indikatornya (0 sampai 10).
  const titik = [];
  Object.keys(INFO).forEach((nama, n) =>
    KODE.forEach((kode) =>
      TAHUN.forEach((tahunTitik) => {
        titik.push({
          nama,
          kode,
          tahun: tahunTitik,
          urutan: titik.length,
          baris: n,
          x: acak() * innerWidth,
          y: acak() * innerHeight,
          r: 0,
          tampak: 0,
          warna: [138, 138, 138],
          lama: 110 + acak() * 260, // makin besar makin lambat
        });
      }),
    ),
  );

  const bentuk = Object.fromEntries(
    KODE.filter((k) => k !== "SGP").map((k) => [k, new Path2D(PETA.c[k])]),
  );
  bentuk.SGP = new Path2D();
  bentuk.SGP.arc(...PETA.pt.SGP, JARI_SGP, 0, 2 * Math.PI); // sama dengan peta di dashboard
  const bentukLain = new Path2D(PETA.rest);

  // ---------- Ukuran dan tempat menggambar ----------
  let nomor = 0; // 0 = pembuka, 1 dan seterusnya = isi CERITA
  let tahunPeta = TAHUN_AWAL; // tahun yang tampil di layar peta. Berjalan sendiri ke tahun langkahnya, dan boleh pecahan
  const MS_TAHUN_PETA = 420; // lama satu tahun di layar peta
  let W = 0,
    H = 0,
    hp = false;
  const kini = () => (nomor ? CERITA[nomor - 1] : PEMBUKA);

  // Kotak tempat chart digambar: di kanan kartu pada laptop, di atas kartu pada HP.
  function kotak() {
    const peta = kini().susunan === "peta";
    const kartuAktif =
      document.querySelector(".langkah.aktif .kartu") ||
      el("cerita-langkah").lastElementChild.firstElementChild;
    const tinggiKartu = kartuAktif ? kartuAktif.offsetHeight : 160;
    if (hp && !peta) {
      const w = W - 64;
      const barisan = 64 + Math.ceil(titik.length / titikPerBaris({ w })) * 5;
      const h = Math.max(200, H - 56 - tinggiKartu - 30 - barisan);
      return { x: 46, y: 56, w, h };
    }
    if (hp) {
      // Peta pembuka langsung di bawah teksnya, peta penutup di tengah ruang kosong di atas kartunya.
      const y = nomor
        ? 44
        : teksPembuka.offsetTop +
          teksPembuka.offsetHeight +
          (W < 640 ? 28 : 44); // sisakan tempat untuk tahunnya
      const sisa = nomor ? H - 72 - tinggiKartu : H * 0.985 - y;
      const h = nomor ? sisa : Math.min(sisa, (W - 24) * 0.72 + 100); // cukup setinggi petanya, supaya tidak ada celah di atasnya
      return { x: 12, y: y + (sisa - h) * 0.25, w: W - 24, h };
    }
    const kiri = Math.max((W - 1240) / 2 + Math.max(16, W * 0.03), 16);
    const kanan = W - Math.max((W - 1240) / 2, 0) - 56;
    const mulai =
      kiri + (nomor ? Math.min(410, W * 0.41 + 20) : Math.min(520, W * 0.43));
    const w = kanan - mulai;
    if (peta) return { x: mulai, y: H * 0.1, w, h: H * 0.8 };
    // Di layar pendek chartnya diperkecil, supaya barisan titik yang menunggu di bawahnya tetap muat.
    const barisan = 62 + Math.ceil(titik.length / titikPerBaris({ w })) * 5;
    return {
      x: mulai,
      y: H * 0.13,
      w,
      h: Math.min(H * 0.66, H * 0.87 - barisan),
    };
  }
  // Susunan layar peta: peta berwarna di atas, enam blok titik di bawahnya. Tiap blok = satu negara,
  // 10 kolom tahun x 11 baris indikator.
  function susunPeta(K) {
    const lebarKolom = K.w / KODE.length;
    const jarak = Math.max(
      2.8,
      Math.min(7, (lebarKolom - 14) / 10, K.h * 0.013),
    ); // jarak antartitik
    const tinggiBlok = 10 * jarak + 40; // titik, nama negara, dan satu baris keterangan
    const s = Math.min(K.w / PETA.W, (K.h - tinggiBlok - 16) / PETA.H);
    const y = K.y + (K.h - PETA.H * s - 16 - tinggiBlok) / 2;
    return {
      s,
      x: K.x + (K.w - PETA.W * s) / 2,
      y,
      jarak,
      lebarKolom,
      atasBlok: y + PETA.H * s + 16,
    };
  }
  const lebarSumbu = (K) => K.w - (hp ? 70 : 96); // sisanya untuk nama negara di kanan
  const posisiX = (K, c, y) =>
    K.x + ((y - c.dari) / (TAHUN_AKHIR - c.dari)) * lebarSumbu(K);
  const posisiY = (K, s, v) => K.y + K.h * (1 - (v - s.min) / (s.max - s.min));
  const titikPerBaris = (K) => Math.floor(lebarSumbu(K) / 4) + 1; // barisan titik yang menunggu selebar sumbunya
  // Titik yang dipakai chart garis pada langkah c. Sisanya menunggu di barisan bawah.
  const terpakai = (t, c) =>
    t.nama === SUMBU[c.sumbu].nama && t.tahun >= c.dari && t.tahun <= c.sampai;

  // ---------- Susunan: ke mana setiap titik pergi ----------
  const SUSUNAN = {
    peta(t, K, c) {
      const p = susunPeta(K);
      // pewarna = seberapa besar angka ini sedang mewarnai petanya, 0 sampai 1
      const pewarna =
        t.nama === "pertumbuhan"
          ? Math.max(0, 1 - Math.abs(t.tahun - tahunPeta))
          : 0;
      return {
        x:
          K.x +
          (KODE.indexOf(t.kode) + 0.5) * p.lebarKolom +
          (t.tahun - TAHUN_AWAL - 4.5) * p.jarak,
        y: p.atasBlok + t.baris * p.jarak,
        r: p.jarak * (0.3 + 0.45 * pewarna),
        tampak: 1,
        warna:
          pewarna > 0.5
            ? warnaPertumbuhan(mentah("pertumbuhan", t.kode, t.tahun))
            : rgb(WARNA.biasa),
        cepat: t.nama === "pertumbuhan", // warna dan besarnya mengikuti tahun yang sedang berjalan
      };
    },
    garis(t, K, c) {
      if (!terpakai(t, c)) {
        const kolom = titikPerBaris(K);
        return {
          x: K.x + (t.urutan % kolom) * 4,
          y: K.y + K.h + 38 + Math.floor(t.urutan / kolom) * 5,
          r: 1.2,
          tampak: 0.55,
          warna: rgb(WARNA.biasa),
        };
      }
      const s = SUMBU[c.sumbu],
        v = mentah(t.nama, t.kode, t.tahun);
      const utama = t.kode === c.negara;
      return {
        x: posisiX(K, c, t.tahun),
        y: posisiY(K, s, s.nilai(t.kode, t.tahun)),
        r: utama ? 6 : hp ? 4 : 5,
        tampak: c.fokus && t.tahun !== c.fokus ? 0.3 : 1,
        warna:
          t.nama === "pertumbuhan"
            ? warnaPertumbuhan(v < 0 ? Math.min(v, -4) : Math.max(v, 4))
            : rgb(utama ? WARNA.sorot : WARNA.biasa),
      };
    },
  };

  // ---------- Menggambar ----------
  let latar = 0; // kemunculan garis bantu, garis, dan label setelah langkah berganti, 0 sampai 1

  function gambarPeta(K, c) {
    const p = susunPeta(K);
    ctx.save();
    ctx.globalAlpha = latar;
    ctx.translate(p.x, p.y);
    ctx.scale(p.s, p.s);
    ctx.fillStyle = WARNA.luar;
    ctx.fill(bentukLain);
    ctx.strokeStyle = WARNA.kertas;
    ctx.lineWidth = 1.2;
    KODE.forEach((k) => {
      ctx.fillStyle = warnaNilai(nilai("pertumbuhan", k, tahunPeta));
      ctx.fill(bentuk[k]);
      if (k !== "SGP") ctx.stroke(bentuk[k]);
    });
    ctx.strokeStyle = WARNA.tinta;
    ctx.lineWidth = 1 / p.s;
    ctx.stroke(bentuk.SGP);
    const bernama = p.s >= 0.235; // di HP yang sangat pendek petanya terlalu kecil untuk nama negara
    if (bernama) {
      ctx.beginPath();
      GARIS_SGP.forEach((titikGaris) => ctx.lineTo(...titikGaris));
      ctx.stroke();
    }
    ctx.restore();
    return () => {
      // tulisan digambar paling akhir
      const sempit = K.w < 420,
        y = Math.round(tahunPeta);
      // Tahun yang sedang berjalan ditulis besar, diikuti cara membaca warnanya.
      ctx.save();
      ctx.font = `700 ${sempit ? 26 : 40}px ${HURUF_JUDUL}`;
      ctx.fillStyle = WARNA.tinta;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(y, K.x, p.y - 8);
      const lebarTahun = ctx.measureText(y).width;
      ctx.restore();
      tulis(
        ctx,
        "Pertumbuhan PDB",
        K.x + lebarTahun + 12,
        p.y - (sempit ? 24 : 32),
        true,
        "left",
        sempit ? 13 : 14,
      );
      tulisPotongan(
        ctx,
        [
          ["Merah", true, WARNA.turun],
          [" = menyusut, ", false],
          ["Hijau", true, WARNA.naik],
          [" = tumbuh", false],
        ],
        K.x + lebarTahun + 12,
        p.y - (sempit ? 9 : 13),
        sempit ? 13 : 14,
      );
      const bawah = p.atasBlok + 10 * p.jarak;
      KODE.forEach((k, i) =>
        tulis(
          ctx,
          p.lebarKolom < 54 ? NEGARA[k].slice(0, 3) : NEGARA[k],
          K.x + (i + 0.5) * p.lebarKolom,
          bawah + 15,
          false,
          "center",
          sempit ? 12 : 13,
        ),
      );
      tulis(
        ctx,
        sempit
          ? "Satu titik = satu angka, 110 tiap negara"
          : "Satu titik = satu angka World Bank, 110 tiap negara. Yang berwarna adalah angka di peta.",
        K.x + K.w / 2,
        bawah + 35,
        false,
        "center",
        sempit ? 12 : 13,
      );
      if (!bernama) return;
      KODE.forEach((k) => {
        const [x, yLabel, rata] = (sempit ? LABEL_HP : LABEL_PETA)[k];
        const jajar = { start: "left", middle: "center", end: "right" }[rata];
        const px = Math.max(p.x + x * p.s, rata === "end" ? 76 : 0),
          py = p.y + yLabel * p.s;
        if (sempit)
          tulis(
            ctx,
            `${NEGARA[k].slice(0, 3)} ${tumbuh(k, y)}`,
            px,
            py,
            true,
            jajar,
            p.s < 0.3 ? 12 : 13,
          );
        else {
          tulis(ctx, NEGARA[k], px, py, true, jajar);
          tulis(ctx, tumbuh(k, y), px, py + 18, true, jajar);
        }
      });
    };
  }

  function gambarGaris(K, c) {
    const s = SUMBU[c.sumbu];
    const kananGaris = posisiX(K, c, TAHUN_AKHIR);
    ctx.save();
    ctx.globalAlpha = latar;
    if (s.arsir) {
      const atas = posisiY(K, s, s.tegas);
      ctx.fillStyle = WARNA.arsir;
      ctx.fillRect(K.x, atas, kananGaris - K.x, K.y + K.h - atas);
    }
    ctx.font = `13px ${HURUF}`;
    ctx.fillStyle = WARNA.redup;
    ctx.textBaseline = "middle";
    s.garis.forEach((v) => {
      const y = posisiY(K, s, v);
      ctx.strokeStyle = v === s.tegas ? WARNA.tinta : WARNA.garis;
      ctx.beginPath();
      ctx.moveTo(K.x, y);
      ctx.lineTo(kananGaris, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(`${angka(v, 0)}${s.satuan}`, K.x - 8, y);
    });
    ctx.textAlign = "center";
    // Di HP, sepuluh tahun tidak muat, jadi ditulis tiap tiga tahun.
    const lompat =
      posisiX(K, c, c.dari + 1) - posisiX(K, c, c.dari) < 38 ? 3 : 1;
    TAHUN.filter((y) => y >= c.dari && (y - c.dari) % lompat === 0).forEach(
      (y) => ctx.fillText(y, posisiX(K, c, y), K.y + K.h + 18),
    );
    // Garis penghubung tiap negara, mengikuti titik yang sedang terbang.
    const dipakai = titik.filter((t) => terpakai(t, c));
    KODE.forEach((kode) => {
      ctx.strokeStyle = kode === c.negara ? WARNA.sorot : WARNA.biasa;
      ctx.globalAlpha = latar ** 3 * (kode === c.negara ? 1 : 0.45);
      ctx.lineWidth = kode === c.negara ? 3 : 1.5;
      ctx.beginPath();
      dipakai
        .filter((t) => t.kode === kode)
        .forEach((t) => ctx.lineTo(t.x, t.y));
      ctx.stroke();
    });
    ctx.restore();
    return () => {
      tulis(ctx, s.judul, hp ? W / 2 : K.x, K.y - 26, true, hp ? "center" : "left");
      // Ditulis di kanan bawah, karena titik 2020 ada di kiri bawah.
      if (s.arsir)
        tulis(
          ctx,
          s.arsir,
          kananGaris - 10,
          posisiY(K, s, 92.5),
          false,
          "right",
          13,
        );
      // Angka yang disebut di teksnya juga ditulis di titiknya.
      if (c.catat) {
        const [tahunCatat, isi, rata = "center"] = c.catat();
        tulis(
          ctx,
          isi,
          posisiX(K, c, tahunCatat) - (rata === "left" ? 6 : 0),
          posisiY(K, s, s.nilai(c.negara, tahunCatat)) + 20,
          true,
          rata,
          13,
          WARNA.sorot,
        );
      }
      tulis(
        ctx,
        `${titik.length - dipakai.length} angka lain menunggu di barisan ini`,
        K.x,
        K.y + K.h + 52 + Math.ceil(titik.length / titikPerBaris(K)) * 5,
        false,
        "left",
        12,
      );
      const ujung = KODE.map((kode) => ({
        kode,
        y: posisiY(K, s, s.nilai(kode, c.sampai)),
      }));
      renggangkan(ujung, 17).forEach(({ kode, y }) =>
        tulis(
          ctx,
          c.fokus ? `${NEGARA[kode]} ${tumbuh(kode, c.fokus)}` : NEGARA[kode],
          posisiX(K, c, c.sampai) + 12,
          y,
          kode === c.negara || Boolean(c.fokus),
          "left",
          14,
          kode === c.negara ? WARNA.sorot : undefined,
        ),
      );
    };
  }
  const GAMBAR = { peta: gambarPeta, garis: gambarGaris };

  let waktuLalu = 0,
    frameCerita = 0;
  function lukis(sekarang) {
    const jeda = tanpaGerak
      ? Infinity
      : Math.min(60, Math.max(0, sekarang - waktuLalu));
    waktuLalu = sekarang;
    const c = kini(),
      K = kotak();
    latar = Math.min(1, latar + jeda / 900);
    let bergerak = latar < 1;
    // Di layar peta, tahunnya berjalan setelah petanya terlihat: 2015 ke 2020 di pembuka, 2020 ke 2024 di akhir cerita.
    if (c.susunan === "peta" && tahunPeta !== c.tahun) {
      const sisa = c.tahun - tahunPeta,
        geser = latar < 1 ? 0 : jeda / MS_TAHUN_PETA;
      tahunPeta =
        tanpaGerak || Math.abs(sisa) <= geser
          ? c.tahun
          : tahunPeta + Math.sign(sisa) * geser;
      bergerak = true;
    }

    // Semua titik digeser dulu, baru digambar. Kalau dibalik, garis penghubung memakai posisi titik yang lama,
    // dan di mode "kurangi gerakan" garisnya tetap salah karena layar hanya digambar sekali.
    titik.forEach((t) => {
      const ke = SUSUNAN[c.susunan](t, K, c);
      const bagian = jeda === Infinity ? 1 : 1 - Math.exp(-jeda / t.lama);
      const bagianWarna =
        ke.cepat && jeda !== Infinity ? 1 - Math.exp(-jeda / 70) : bagian;
      ["x", "y", "tampak"].forEach((s) => {
        t[s] += (ke[s] - t[s]) * bagian;
      });
      t.r += (ke.r - t.r) * bagianWarna;
      t.warna = t.warna.map((w, i) => w + (ke.warna[i] - w) * bagianWarna);
      if (
        Math.abs(ke.x - t.x) + Math.abs(ke.y - t.y) + Math.abs(ke.r - t.r) >
        0.3
      )
        bergerak = true;
    });

    ctx.clearRect(0, 0, W, H);
    const gambarLabel = GAMBAR[c.susunan](K, c);
    titik.forEach((t) => {
      ctx.globalAlpha = t.tampak;
      ctx.fillStyle = `rgb(${t.warna.map(Math.round).join(",")})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, Math.max(0, t.r), 0, 2 * Math.PI);
      ctx.fill();
    });
    // Titik yang sedang ditunjuk diberi lingkaran halus.
    if (ditunjuk || cincin > 0.02) {
      const target = ditunjuk ? 1 : 0;
      cincin += (target - cincin) * (jeda === Infinity ? 1 : 1 - Math.exp(-jeda / 45));
      if (Math.abs(target - cincin) > 0.01) bergerak = true;
      const t = ditunjuk || terakhirDitunjuk;
      if (t && cincin > 0.02) {
        ctx.globalAlpha = cincin;
        ctx.strokeStyle = WARNA.sorot;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r + 2 + cincin * 3, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = latar;
    gambarLabel();
    ctx.globalAlpha = 1;
    frameCerita = bergerak && terlihat ? requestAnimationFrame(lukis) : 0;
  }
  let terlihat = true; // berhenti menggambar kalau ceritanya sudah tidak di layar, supaya hemat baterai
  bangunkanCerita = () => {
    if (frameCerita || !terlihat) return;
    waktuLalu = performance.now();
    frameCerita = requestAnimationFrame(lukis);
  };

  function ukurUlang() {
    const rapat = Math.min(2, devicePixelRatio || 1); // supaya tajam di layar beresolusi tinggi
    W = kanvas.clientWidth;
    H = kanvas.clientHeight;
    hp = W <= 900 && H > 480; // sama dengan batas di style.css. HP yang dimiringkan memakai susunan laptop
    kanvas.width = W * rapat;
    kanvas.height = H * rapat;
    ctx.setTransform(rapat, 0, 0, rapat, 0, 0);
    bangunkanCerita();
  }

  // ---------- Tooltip titik ----------
  let ditunjuk = null,
    terakhirDitunjuk = null,
    cincin = 0,
    jedaLepas = null;
  tip.hidden = false;
  function isiTooltipHTML(t) {
    const val = angkaTahun(t.nama, t.kode, t.tahun);
    const kelas =
      t.nama === "pertumbuhan" ? (val < 0 ? "turun" : "naik") : "netral";
    const sub =
      kini().sumbu === "ukuran" && terpakai(t, kini())
        ? `<div class="tip-banding">Ukuran ekonomi ${angka(ukuranEkonomi(t.kode, t.tahun))} (2019 = 100)</div>`
        : "";
    return `
      <div class="tip-kepala"><strong>${NEGARA[t.kode]}</strong><span>${t.tahun}</span></div>
      <div class="tip-nilai ${kelas}">${INFO[t.nama].judul}: ${INFO[t.nama].tulis(val)}</div>
      ${sub}
    `;
  }
  function tunjuk(e) {
    clearTimeout(jedaLepas);
    const b = kanvas.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    let jarakTerdekat = e.pointerType === "mouse" ? 12 : 22;
    let baru = null;
    titik.forEach((t) => {
      const jarak = Math.hypot(t.x - x, t.y - y) - t.r;
      if (jarak < jarakTerdekat) {
        jarakTerdekat = jarak;
        baru = t;
      }
    });
    if (!baru) {
      lepas(false);
      return;
    }
    if (baru === ditunjuk) return;
    ditunjuk = baru;
    terakhirDitunjuk = baru;
    tip.innerHTML = isiTooltipHTML(baru);
    tip.style.left = `${Math.max(4, Math.min(W - tip.offsetWidth - 4, baru.x - tip.offsetWidth / 2))}px`;
    tip.style.top = `${baru.y - tip.offsetHeight - 14 < 0 ? baru.y + 16 : baru.y - tip.offsetHeight - 14}px`;
    tip.classList.add("aktif");
    bangunkanCerita();
  }
  const lepas = (segera = true) => {
    clearTimeout(jedaLepas);
    const jalankan = () => {
      if (ditunjuk) {
        ditunjuk = null;
        tip.classList.remove("aktif");
        bangunkanCerita();
      }
    };
    if (segera) jalankan();
    else jedaLepas = setTimeout(jalankan, 50);
  };
  // Didengarkan di seluruh bagian cerita, karena lapisan teks berada di atas canvas.
  el("cerita").addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") {
      if (e.target.closest(".kartu, .pembuka > div, nav")) lepas();
      else tunjuk(e);
    }
  });
  el("cerita").addEventListener("click", (e) => {
    if (!e.target.closest(".kartu, .pembuka > div, nav")) tunjuk(e);
  });
  el("cerita").addEventListener("pointerleave", lepas);

  // ---------- Langkah ----------
  el("cerita-langkah").insertAdjacentHTML(
    "beforeend",
    CERITA.map(
      (c, i) =>
        `<article class="langkah"><div class="kartu"><span class="nomor" role="img" aria-label="Layar ${i + 2} dari ${CERITA.length + 1}">${i + 2}/${CERITA.length + 1}</span><h2>${c.judul}</h2><p>${c.teks()}</p>${
          c.tombol ? '<a class="tombol" href="#dasbor">Buka dashboard</a>' : ""
        }</div></article>`,
    ).join(""),
  );
  const semuaLangkah = [...document.querySelectorAll(".langkah")];
  const labelNav = ["Pembuka", "2020: Menyusut", "Pemulihan", "Harapan hidup", "Peta 2024"];
  el("cerita-nav").innerHTML = semuaLangkah
    .map(
      (_, i) =>
        `<button type="button" data-label="${labelNav[i] ?? `Langkah ${i + 1}`}" aria-label="${i ? CERITA[i - 1].judul : "Pembuka"}"></button>`,
    )
    .join("");
  const tombolNav = [...el("cerita-nav").children];

  function gantiLangkah(baru) {
    if (baru !== nomor) latar = 0;
    nomor = baru;
    semuaLangkah.forEach((l, i) => l.classList.toggle("aktif", i === baru));
    lepas();
    tombolNav.forEach((b, i) => {
      if (i === baru) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    bangunkanCerita();
  }
  // Gulir sampai langkahnya berada di tengah layar. Nomor setelah langkah terakhir = dashboard.
  function gulirKe(i) {
    const { top, height } = (
      semuaLangkah[i] ?? el("dasbor")
    ).getBoundingClientRect();
    const geser = i > 0 && semuaLangkah[i] ? (height - innerHeight) / 2 : 0;
    scrollBy({ top: top + geser, behavior: tanpaGerak ? "auto" : "smooth" });
  }
  tombolNav.forEach((b, i) => b.addEventListener("click", () => gulirKe(i)));
  el("mulai-cerita").addEventListener("click", () => gulirKe(1));
  // "Buka dashboard" menggulir halus, jadi peta 2024 di cerita langsung bersambung ke peta 2024 di dashboard.
  document.querySelector(".kartu .tombol").addEventListener("click", (e) => {
    e.preventDefault();
    gulirKe(semuaLangkah.length);
  });

  // Clicker presentasi (Page Down dan Page Up): maju atau mundur tepat satu langkah.
  document.addEventListener("keydown", (e) => {
    if (
      (e.key !== "PageDown" && e.key !== "PageUp") ||
      el("dasbor").getBoundingClientRect().top <= 1
    )
      return;
    const baru = nomor + (e.key === "PageDown" ? 1 : -1);
    if (baru < 0) return;
    e.preventDefault();
    gulirKe(baru);
  });

  // Langkah yang melewati garis 60% tinggi layar menjadi langkah aktif. Kalau seluruh ceritanya sudah lewat
  // (misalnya lewat "Langsung ke dashboard"), langkah terakhir yang aktif, supaya peta dan teksnya cocok saat digulir ke atas lagi.
  const pengamatLangkah = new IntersectionObserver(
    (isi) =>
      isi.forEach((x) => {
        const i = semuaLangkah.indexOf(x.target);
        if (i >= 0 && x.isIntersecting) gantiLangkah(i);
        if (i < 0 && !x.isIntersecting) gantiLangkah(semuaLangkah.length - 1);
      }),
    { rootMargin: "-60% 0px -40% 0px" },
  );
  [...semuaLangkah, el("cerita")].forEach((e) => pengamatLangkah.observe(e));
  new IntersectionObserver(([x]) => {
    terlihat = x.isIntersecting;
    bangunkanCerita();
  }).observe(el("cerita"));

  new ResizeObserver(ukurUlang).observe(kanvas);
  document.fonts?.ready.then(bangunkanCerita);
  ukurUlang();
  gantiLangkah(0);

  // Teks langkah dihitung ulang saat data API masuk.
  const bangunkan = bangunkanCerita;
  bangunkanCerita = () => {
    semuaLangkah.slice(1).forEach((l, i) => {
      l.querySelector("p").textContent = CERITA[i].teks();
    });
    bangunkan();
  };
}
