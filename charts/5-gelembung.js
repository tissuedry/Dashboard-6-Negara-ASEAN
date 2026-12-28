// CHART 5: GELEMBUNG PENDAPATAN DAN INTERNET
// Pertanyaan: apakah negara yang lebih kaya punya lebih banyak pengguna internet?
//
// Data: PDB per kapita dalam US$ (NY.GDP.PCAP.CD), persen pengguna internet (IT.NET.USER.ZS),
// dan jumlah penduduk (SP.POP.TOTL).
// Cara baca: makin ke kanan = makin kaya per orang, makin ke atas = makin banyak yang online,
// gelembung makin besar = penduduk makin banyak. Hitam = negara yang disorot.
// Garis tipis di belakang gelembung = perjalanan negara itu sejak 2015, satu titik per tahun. Angka besar di latar = tahunnya.
// Menunjuk satu tahun di chart pengangguran ikut menandai titik tahun itu di jejak ini.
//
// Jangan keliru:
// - Ukuran gelembung adalah jumlah penduduk, bukan besar ekonomi atau jumlah pengguna internet.
// - Sumbu mendatar memakai skala log, jadi jarak antarnegara tidak sama dengan selisih dolarnya.
// - Yang sebanding dengan jumlah penduduk adalah luas gelembungnya, bukan garis tengahnya.
// - Sumbu tegak mulai dari 15%, bukan 0%, supaya gelembungnya tidak berdesakan. Keterangannya ada di bawah chart.
// - Polanya menunjukkan hubungan, bukan bukti bahwa kaya menyebabkan lebih banyak yang online.
daftarkan("gelembung", () => {
  // Nama negara biasanya ditaruh di kiri (-1) atau kanan (1) gelembung supaya tidak bertabrakan.
  const SISI = { PHL: -1, VNM: -1, IDN: 1, THA: 1, MYS: 1 };
  let kini = TAHUN_AWAL;
  // Letak dan jari-jari keenam gelembung di layar, dalam piksel. lapis = urutan tumpukannya, 0 = paling atas.
  const letakGelembung = (ch) =>
    ch.data.datasets.flatMap(({ kode, order }, i) =>
      ch.getDatasetMeta(i).data.map(({ x, y, options }) => ({
        kode,
        x,
        y,
        r: options.radius,
        lapis: order,
      })),
    );

  const chart = new Chart(document.getElementById("gelembung"), {
    type: "bubble",
    data: {
      // Satu negara satu dataset, supaya urutan tumpukannya bisa diatur lewat order di bawah.
      // hitRadius: 8 menyamakan area tooltip dengan klikMenyorot() di bawah, supaya gelembung kecil seperti Singapura mudah ditunjuk.
      datasets: KODE.map((kode) => ({
        kode,
        data: [{ x: 0, y: 0, r: 0 }],
        hitRadius: 8,
        borderColor: WARNA.kertas,
        borderWidth: 2,
      })),
    },
    options: {
      clip: false,
      layout: { padding: { top: 14, right: 22 } },
      scales: {
        // Skala log: jarak yang sama berarti kelipatan yang sama.
        x: {
          ...sumbu("PDB per kapita (ribu US$, skala log)"),
          type: "logarithmic",
          min: 1500,
          max: 120000,
          afterBuildTicks: (s) => {
            s.ticks = [2500, 5000, 10000, 25000, 50000, 100000].map(
              (value) => ({ value }),
            );
          },
          ticks: {
            ...sumbu().ticks,
            callback: (v) => angka(v / 1000, v % 1000 ? 1 : 0),
          },
        },
        y: {
          ...sumbu("Pengguna internet"),
          min: 15,
          max: 103,
          afterBuildTicks: (s) => {
            s.ticks = [20, 40, 60, 80, 100].map((value) => ({ value }));
          },
          ticks: { ...sumbu().ticks, callback: (v) => `${v}%` },
        },
      },
      plugins: {
        // Tooltip memakai tahun bulat, sama dengan tabel. Baris bawahnya membandingkan dengan negara yang disorot.
        tooltip: tooltip((c) => {
          const k = c.dataset.kode,
            y = Math.round(kini),
            acuan = acuanUntuk(k, chart.sorot);
          const isi = [
            NEGARA[k],
            `US$${angka(angkaTahun("pdbPerKapita", k, y), 0)} per orang`,
            `${angka(angkaTahun("internet", k, y), 2)}% online`,
            `${angka(nilai("penduduk", k, y))} juta penduduk`,
          ];
          return acuan
            ? [
                ...isi,
                `PDB per orang ${kelipatan(k, acuan, y)} ${NEGARA[acuan]}`,
              ]
            : isi;
        }),
      },
    },
    plugins: [
      {
        id: "nama",
        // Tahun besar di latar seperti di Gapminder, di sudut kanan bawah yang selalu kosong. Digambar paling awal, jadi berada di belakang semuanya.
        beforeDraw({ ctx, chartArea }) {
          ctx.save();
          ctx.font = `700 ${Math.min(120, chartArea.width * 0.23)}px ${HURUF_JUDUL}`;
          ctx.fillStyle = WARNA.arsir;
          ctx.textAlign = "right";
          ctx.textBaseline = "alphabetic";
          ctx.fillText(
            Math.round(kini),
            chartArea.right - 10,
            chartArea.bottom - 18,
          );
          ctx.restore();
        },
        // Jejak negara yang disorot dan yang sedang ditunjuk, digambar di belakang gelembung.
        beforeDatasetsDraw(ch) {
          const { ctx, scales } = ch;
          const berjejak = KODE.filter((k) => menonjol(k, ch.sorot));
          berjejak.sort((a, b) => (a === ch.sorot) - (b === ch.sorot)); // yang disorot digambar terakhir
          berjejak.forEach((kode) => {
            const tahunJejak = Array.from(
              { length: Math.floor(kini) - TAHUN_AWAL + 1 },
              (_, i) => TAHUN_AWAL + i,
            ).concat(kini);
            const titik = tahunJejak.map((t) => [
              scales.x.getPixelForValue(nilai("pdbPerKapita", kode, t)),
              scales.y.getPixelForValue(nilai("internet", kode, t)),
            ]);
            ctx.save();
            ctx.strokeStyle = ctx.fillStyle = warnaNegara(kode, ch.sorot);
            ctx.lineWidth = 1.5;
            if (kode === pembanding) ctx.setLineDash([4, 3]); // putus-putus, sama seperti di chart garis
            ctx.beginPath();
            titik.forEach(([x, y]) => ctx.lineTo(x, y));
            ctx.stroke();
            titik.forEach(([x, y]) => {
              ctx.beginPath();
              ctx.arc(x, y, 2.5, 0, 2 * Math.PI);
              ctx.fill();
            });
            // Tahun yang ditunjuk di chart garis.
            if (tahunArahan !== null && tahunArahan < kini) {
              ctx.beginPath();
              ctx.arc(...titik[tahunArahan - TAHUN_AWAL], 6, 0, 2 * Math.PI);
              ctx.fill();
            }
            ctx.restore();
          });
        },
        afterDatasetsDraw(ch) {
          const g = letakGelembung(ch);
          if (g.length < KODE.length) return;
          // Gelembung kecil yang pusatnya tertutup negara yang disorot atau pembandingnya digambar ulang tembus pandang
          // di bagian yang tertutup itu, supaya letaknya tetap kelihatan. Contohnya Filipina di balik Indonesia pada 2020.
          const lingkaran = ({ x, y, r }) => {
            ch.ctx.beginPath();
            ch.ctx.arc(x, y, Math.max(0, r - 1), 0, 2 * Math.PI);
          };
          g.filter((p) => p.lapis < 2 && p.r > 1).forEach((p) =>
            g
              .filter((o) => o.lapis > p.lapis && o.r > 1 && o.r < p.r)
              .filter((o) => Math.hypot(p.x - o.x, p.y - o.y) < p.r)
              .forEach((o) => {
                ch.ctx.save();
                lingkaran(p);
                ch.ctx.clip();
                lingkaran(o);
                ch.ctx.fillStyle = `${warnaNegara(o.kode, ch.sorot)}80`; // 80 = setengah tembus pandang
                ch.ctx.fill();
                ch.ctx.strokeStyle = WARNA.kertas;
                ch.ctx.lineWidth = 1.5;
                ch.ctx.stroke();
                ch.ctx.restore();
              }),
          );
          const { x: sumbuX, y: sumbuY } = ch.scales;
          const tempat = (kode, tahun) => [
            sumbuX.getPixelForValue(nilai("pdbPerKapita", kode, tahun)),
            sumbuY.getPixelForValue(nilai("internet", kode, tahun)),
          ];
          const berjejak = KODE.filter((k) => menonjol(k, ch.sorot));
          // terisi = kotak yang sudah ditempati gelembung dan nama negara: [kiri, atas, kanan, bawah].
          const terisi = g.map(({ x, y, r }) => [x - r, y - r, x + r, y + r]);
          const kosong = ([kiri, atas, kanan, bawah]) =>
            terisi.every(
              ([l, t, r, b]) => kanan < l || kiri > r || bawah < t || atas > b,
            );
          // Jejaknya juga dihindari, jadi tiap jejak dicicil menjadi titik-titik yang rapat (delapan per tahun).
          const titikJejak = berjejak.flatMap((kode) =>
            Array.from(
              { length: Math.floor((kini - TAHUN_AWAL) * 8) },
              (_, i) => tempat(kode, TAHUN_AWAL + i / 8),
            ),
          );
          const kenaJejak = ([kiri, atas, kanan, bawah]) =>
            titikJejak.some(
              ([x, y]) =>
                x > kiri - 3 && x < kanan + 3 && y > atas - 3 && y < bawah + 3,
            );
          // Tempat pertama yang tidak menabrak apa pun. Kalau tidak ada, cukup yang tidak menabrak nama dan gelembung.
          const pilihTempat = (pilihan, kotak) => {
            const lega = pilihan.filter((p) => kosong(kotak(p)));
            return lega.find((p) => !kenaJejak(kotak(p))) ?? lega[0];
          };
          const tulisDanCatat = (kode, x, y, rata) => {
            tulisNama(ch.ctx, kode, ch.sorot, x, y, rata);
            terisi.push(kotakTulisan(ch.ctx, NEGARA[kode], x, y, rata, 14));
          };
          // Kalau di sisi biasanya ada gelembung lain atau jejak, namanya pindah ke sisi sebelahnya atau tempat kosong terdekat.
          // Contohnya Vietnam pada 2022–2023 di kanan Filipina, dan Filipina saat jejak Vietnam melintas di kirinya.
          const rata = (sisi) => (sisi < 0 ? "right" : "left");
          const kotakSisi = (o, sisi) =>
            kotakTulisan(
              ch.ctx,
              NEGARA[o.kode],
              o.x + sisi * (o.r + 6),
              o.y,
              rata(sisi),
              14,
            );
          const bernama = [];
          g.filter((o) => SISI[o.kode]).forEach((o) => {
            const biasa = SISI[o.kode];
            const kBiasa = kotakSisi(o, biasa);
            if (kosong(kBiasa) && !kenaJejak(kBiasa)) {
              bernama.push({ ...o, sisi: biasa });
              return;
            }
            const kLawan = kotakSisi(o, -biasa);
            if (kosong(kLawan) && !kenaJejak(kLawan)) {
              bernama.push({ ...o, sisi: -biasa });
              return;
            }
            const cadangan = [
              [o.x, o.y + o.r + 12, "center"],
              [o.x, o.y - o.r - 12, "center"],
              [o.x - o.r - 6, o.y + o.r + 8, "right"],
              [o.x - o.r - 6, o.y - o.r - 8, "right"],
              [o.x + o.r + 6, o.y + o.r + 8, "left"],
              [o.x + o.r + 6, o.y - o.r - 8, "left"],
            ].filter((p) => {
              const [kiri, , kanan] = kotakTulisan(
                ch.ctx,
                NEGARA[o.kode],
                ...p,
                14,
              );
              return kiri >= ch.chartArea.left && kanan <= ch.width - 2;
            });
            const pas = pilihTempat(cadangan, (p) =>
              kotakTulisan(ch.ctx, NEGARA[o.kode], ...p, 14),
            );
            if (
              pas &&
              !kenaJejak(kotakTulisan(ch.ctx, NEGARA[o.kode], ...pas, 14))
            ) {
              tulisDanCatat(o.kode, ...pas);
            } else {
              const pindah = !kosong(kBiasa) && kosong(kLawan);
              bernama.push({ ...o, sisi: pindah ? -biasa : biasa });
            }
          });
          [-1, 1].forEach((sisi) =>
            renggangkan(
              bernama.filter((o) => o.sisi === sisi),
              17,
            ).forEach((o) =>
              tulisDanCatat(o.kode, o.x + sisi * (o.r + 6), o.y, rata(sisi)),
            ),
          );
          // Nama Singapura di atas atau di bawah, menjauhi Malaysia. Kalau di situ sudah ada nama lain, pindah.
          const sg = g.find((o) => o.kode === "SGP");
          const arah =
            nilai("internet", "SGP", kini) >= nilai("internet", "MYS", kini)
              ? -1
              : 1;
          // Dicoba beberapa tempat: [geser ke kanan, geser ke bawah].
          const tepi = ch.width - sg.x - 2;
          const pilihanSgp = [
            [16, arah * (sg.r + 13)],
            [16, -arah * (sg.r + 13)],
            [tepi, sg.r + 15],
            [tepi, sg.r + 26],
            [16, arah * (sg.r + 26)],
          ];
          const [dx, dy] =
            pilihTempat(pilihanSgp, ([kanan, bawah]) =>
              kotakTulisan(
                ch.ctx,
                NEGARA.SGP,
                sg.x + kanan,
                sg.y + bawah,
                "right",
                14,
              ),
            ) ?? pilihanSgp[0];
          tulisDanCatat("SGP", sg.x + dx, sg.y + dy, "right");

          if (
            tahunArahan !== null &&
            tahunArahan > TAHUN_AWAL &&
            tahunArahan < kini
          ) {
            const [x, y] = tempat(ch.sorot, tahunArahan);
            tulisNama(
              ch.ctx,
              ch.sorot,
              ch.sorot,
              x + 11,
              y,
              "left",
              tahunArahan,
            );
          }
          // Tahun awal ditulis di pangkal jejak, supaya jelas arah perjalanannya. Dicoba di bawah, kiri, kanan, lalu atas.
          // Kalau semuanya bertabrakan dengan nama atau gelembung, tidak ditulis.
          berjejak.forEach((kode) => {
            const [x, y] = tempat(kode, TAHUN_AWAL);
            const kotak = (p) => kotakTulisan(ch.ctx, TAHUN_AWAL, ...p, 12);
            const pilihan = [
              [x, y + 13, "center"],
              [x - 8, y, "right"],
              [x + 8, y, "left"],
              [x, y - 13, "center"],
            ].filter((p) => kotak(p)[0] > ch.chartArea.left);
            const pas = pilihTempat(pilihan, kotak);
            if (!pas || kini === TAHUN_AWAL) return;
            tulis(ch.ctx, TAHUN_AWAL, pas[0], pas[1], false, pas[2], 12);
            terisi.push(kotak(pas));
          });
        },
      },
    ],
  });

  // Gelembung terdekat dari kursor, ditambah 8 piksel supaya yang kecil mudah diklik.
  klikMenyorot(chart, (x, y) => {
    const [dekat] = letakGelembung(chart)
      .map((g) => ({ ...g, jarak: Math.hypot(g.x - x, g.y - y) }))
      .filter((g) => g.jarak <= g.r + 8)
      .sort((a, b) => a.jarak - b.jarak);
    return dekat?.kode;
  });

  return function gambar(tahun, sorot, { masuk }) {
    kini = tahun;
    chart.sorot = sorot;
    const besar = Math.max(1.1, Math.min(1.35, chart.width / 560)); // paling kecil 1,1 supaya Singapura tetap terlihat di HP
    chart.options.scales.x.min = chart.width < 460 ? 720 : 1500; // di HP diberi ruang lebih di kiri untuk nama Vietnam dan Filipina
    chart.data.datasets.forEach((d) => {
      const penduduk = nilai("penduduk", d.kode, tahun);
      // Ubah isi objek titik di tempat tanpa mengganti array d.data, supaya tooltip aktif tidak hilang saat hover pertama.
      const titik = d.data[0];
      titik.x = nilai("pdbPerKapita", d.kode, tahun);
      titik.y = nilai("internet", d.kode, tahun);
      // Akar dipakai supaya LUAS gelembung sebanding dengan jumlah penduduk.
      // Ditambah 1 piksel, karena separuh garis tepinya yang sewarna latar menutupi pinggir gelembung.
      titik.r = (Math.sqrt(penduduk) * besar + 1) * masuk;
      // Warnanya penuh, tidak tembus pandang, supaya gelembung sekecil Singapura pun tetap jelas.
      d.backgroundColor = warnaNegara(d.kode, sorot);
      // Paling atas negara yang disorot, lalu pembandingnya. Sisanya yang penduduknya lebih sedikit di atas.
      d.order = d.kode === sorot ? 0 : d.kode === pembanding ? 1 : 2 + penduduk;
    });
    chart.update("none");
  };
});
