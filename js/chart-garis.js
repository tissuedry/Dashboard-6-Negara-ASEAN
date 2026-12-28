// Pembuat chart garis enam negara. Dipakai chart 3 (pengangguran) dan chart 6 (indikator lain),
// jadi garis, penanda pandemi, nama negara, tooltip, dan klik di keduanya selalu sama.
// Tooltip-nya menampilkan keenam negara pada tahun yang ditunjuk, urut dari yang tertinggi.
//
// Yang perlu diberikan:
// - idCanvas : id canvas di index.html
// - awal     : { nama, sumbuY, tulis, beda, tanda }
//     nama   = nama indikator di DATA
//     sumbuY = setelan sumbu tegak
//     tulis  = cara menulis angkanya di tooltip
//     beda   = satuan dan jumlah desimal untuk selisih dua negara. Boleh kosong kalau satuannya poin persen
//     tanda  = { tahun: fungsi(kode), judul, patokan, arsir } untuk menandai satu tahun penting di tiap garis. Boleh kosong.
//              Daerah di bawah patokan sejak 2019 diberi latar. arsir = tulisannya, versi panjang dan versi pendek untuk HP
// Hasilnya fungsi gambar(tahun, sorot, indikator, info). Isi indikator sama bentuknya dengan awal, boleh berganti kapan saja.
function chartGaris(idCanvas, awal) {
  let sampai = TAHUN_AWAL;
  let kini = awal; // indikator yang sedang tampil
  let asal = null; // tinggi garis indikator sebelumnya, dalam piksel
  let pindah = 1; // kemajuan garis berpindah dari indikator sebelumnya, 0 sampai 1
  let pesan = 0; // kemunculan pesan di garis pandemi, 0 sampai 1
  const titik = (kode) =>
    DATA[kini.nama][kode].map((y, i) => ({ x: TAHUN_AWAL + i, y }));

  // Tinggi garis satu negara pada satu tahun, dalam piksel. Saat indikatornya diganti, garisnya bergeser dari bentuk lama
  // ke bentuk baru, jadi mata tetap bisa mengikuti negara yang sama.
  function tinggi({ scales }, kode, tahun) {
    const tujuan = scales.y.getPixelForValue(nilai(kini.nama, kode, tahun));
    if (pindah === 1) return tujuan;
    const halus =
      pindah < 0.5 ? 4 * pindah ** 3 : 1 - (2 - 2 * pindah) ** 3 / 2; // pelan di awal dan di akhir
    const dari = diAntara(asal[kode], tahun - TAHUN_AWAL);
    return dari + (tujuan - dari) * halus;
  }

  // Garis tegak antara negara yang disorot dan pembandingnya. Ikut bergerak saat Putar berjalan.
  // Selisihnya tidak ditulis di sini, tetapi dikembalikan supaya ditulis di kolom nama negara di kanan.
  // Di situ tidak ada garis data, jadi tulisannya tidak pernah menimpa garis.
  function gambarJarak(ch) {
    const { ctx, scales } = ch;
    const x = scales.x.getPixelForValue(sampai),
      y1 = tinggi(ch, ch.sorot, sampai),
      y2 = tinggi(ch, pembanding, sampai);
    const yAtas = Math.min(y1, y2),
      yBawah = Math.max(y1, y2);
    ctx.fillStyle = WARNA.arahan;
    ctx.fillRect(x - 1, yAtas, 2, yBawah - yAtas);
    if (yBawah - yAtas <= 24) return []; // terlalu rapat, selisihnya tetap ada di kalimat insight dan tooltip
    const [jarak] = bandingkan(
      kini.nama,
      pembanding,
      ch.sorot,
      Math.round(sampai),
      ...(kini.beda ?? []),
    );
    // "poin persen" ditulis di baris kedua supaya muat di kolom nama negara. Tidak disingkat menjadi "poin",
    // karena itu satuan ukuran ekonomi (indeks). Selisih y yang sangat kecil menjaga kedua barisnya tetap berurutan.
    return jarak
      .replace(" poin persen", "\npoin persen")
      .split("\n")
      .map((teks, baris) => ({
        teks,
        baris,
        x,
        y: (y1 + y2) / 2 + baris / 100,
        yAtas,
        yBawah,
      }));
  }

  // Lingkaran di tahun penting tiap garis, misalnya tahun ekonominya kembali ke ukuran 2019, dengan daftar negaranya di bawah.
  // Muncul satu per satu begitu garisnya sampai di tahun itu.
  function gambarTanda(ch) {
    if (pindah < 1 || sampai < 2021) return;
    const {
      ctx,
      chartArea: { bottom },
      scales,
    } = ch;
    const perTahun =
      scales.x.getPixelForValue(TAHUN_AWAL + 1) -
      scales.x.getPixelForValue(TAHUN_AWAL);
    const lebar = perTahun >= 62; // cukup lebar untuk menulis nama negaranya tepat di bawah tahunnya
    const kiri = scales.x.getPixelForValue(2020) + (lebar ? perTahun / 2 : 8);
    const kelompok = {}; // tahun: negara yang bertanda di tahun itu
    KODE.forEach((kode) => {
      const t = kini.tanda.tahun(kode);
      if (t) (kelompok[t] ??= []).push(kode);
    });
    tulis(
      ctx,
      kini.tanda.judul,
      kiri,
      bottom - (lebar ? 76 : 70),
      false,
      "left",
      lebar ? 13 : 12,
    );
    Object.entries(kelompok).forEach(([t, anggota], baris) => {
      if (sampai < t) return;
      const muncul = Math.min(1, 0.4 + (sampai - t) * 4);
      const x = scales.x.getPixelForValue(+t);
      ctx.save();
      ctx.globalAlpha = muncul;
      anggota.forEach((kode) => {
        ctx.beginPath();
        ctx.arc(x, tinggi(ch, kode, +t), 5 * muncul, 0, 2 * Math.PI);
        ctx.fillStyle = WARNA.kertas;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = warnaNegara(kode, ch.sorot);
        ctx.stroke();
      });
      if (lebar) {
        tulis(ctx, t, x, bottom - 58, true, "center");
        anggota.forEach((kode, i) =>
          tulisNama(
            ctx,
            kode,
            ch.sorot,
            x,
            bottom - 41 + i * 16,
            "center",
            NEGARA[kode],
            13,
          ),
        );
      } else {
        // di HP ditulis satu baris per tahun: "2021 Indonesia, Singapura"
        const nama = (kode) =>
          ch.width < 310 ? NEGARA[kode].slice(0, 3) : NEGARA[kode];
        const isi = anggota.map((kode, i) => {
          const tebal = menonjol(kode, ch.sorot);
          return [
            nama(kode) + (i < anggota.length - 1 ? ", " : ""),
            tebal,
            tebal ? warnaNegara(kode, ch.sorot) : undefined,
          ];
        });
        tulisPotongan(
          ctx,
          [[`${t} `, true], ...isi],
          kiri,
          bottom - 53 + baris * 16,
          12,
        );
      }
      ctx.restore();
    });
  }

  const chart = new Chart(document.getElementById(idCanvas), {
    type: "line",
    data: {
      datasets: KODE.map((k) => ({
        kode: k,
        data: titik(k),
        pointRadius: 0,
        pointHoverRadius: 4,
      })),
    },
    options: {
      layout: { padding: { right: 88, top: 24 } },
      interaction: { mode: "index", axis: "x", intersect: false }, // semua negara pada satu tahun
      scales: {
        x: {
          ...sumbu(),
          type: "linear",
          min: TAHUN_AWAL,
          max: TAHUN_AKHIR,
          grid: { display: false },
          ticks: { ...sumbu().ticks, stepSize: 3, callback: (v) => v },
        },
        y: awal.sumbuY,
      },
      plugins: {
        tooltip: {
          ...tooltip(),
          position: "nearest",
          filter: (c) => c.parsed.x <= sampai + 0.01,
          itemSort: (a, b) => b.parsed.y - a.parsed.y,
          callbacks: {
            title: (isi) => (isi.length ? String(isi[0].parsed.x) : ""),
            label: (c) =>
              `${NEGARA[c.dataset.kode]}: ${kini.tulis(c.parsed.y)}`,
            labelTextColor: (c) =>
              c.dataset.kode === chart.sorot ? "#ffffff" : "#c8cdd8", // negara yang disorot lebih terang
            // Selisih negara yang ditunjuk (atau negara pembanding) dengan negara yang disorot.
            footer: ([isi]) => {
              const lain =
                arahan && arahan !== chart.sorot ? arahan : pembanding;
              if (!isi || !lain) return [];
              const [jarak, ...sisa] = bandingkan(
                kini.nama,
                lain,
                chart.sorot,
                isi.parsed.x,
                ...(kini.beda ?? []),
              );
              return jarak ? [`${NEGARA[lain]}: ${jarak}`, ...sisa] : [];
            },
          },
        },
      },
    },
    plugins: [
      {
        id: "potong",
        // Daerah yang belum mencapai patokannya sejak 2019, sama seperti di cerita. Digambar paling awal, di belakang garis bantu.
        beforeDraw(ch) {
          if (!kini.tanda || sampai <= 2019) return;
          const {
            ctx,
            scales: { x, y },
            chartArea: { bottom },
          } = ch;
          const kiri = x.getPixelForValue(2019),
            kanan = x.getPixelForValue(sampai),
            atas = y.getPixelForValue(kini.tanda.patokan);
          const [panjang, pendek] = kini.tanda.arsir;
          ctx.save();
          ctx.globalAlpha = pindah; // muncul perlahan saat indikatornya diganti
          ctx.fillStyle = WARNA.arsir;
          ctx.fillRect(kiri, atas, kanan - kiri, bottom - atas);
          const lega = kanan - kiri > 200; // di HP tulisannya disingkat dan dikecilkan, supaya tidak menyentuh garis
          if (sampai > 2023)
            tulis(
              ctx,
              lega ? panjang : pendek,
              kanan - 6,
              atas + (lega ? 32 : 35),
              false,
              "right",
              lega ? 13 : 12,
            );
          ctx.restore();
        },
        // Garisnya sudah lengkap, tapi bagian setelah tahun yang dipilih ditutup.
        beforeDatasetsDraw(ch) {
          const { left, top, bottom } = ch.chartArea;
          // Penanda pandemi: garis putus-putus di tahun 2020, digambar di belakang garis data.
          const x2020 = ch.scales.x.getPixelForValue(2020);
          ch.ctx.save();
          ch.ctx.setLineDash([4, 4]);
          ch.ctx.strokeStyle = WARNA.redup;
          ch.ctx.lineWidth = 1 + pesan;
          ch.ctx.beginPath();
          ch.ctx.moveTo(x2020, top - 4);
          ch.ctx.lineTo(x2020, bottom);
          ch.ctx.stroke();
          // Saat Putar berhenti sejenak di 2020, tulisannya berganti menjadi pesan: apa yang terjadi di tahun itu.
          ch.ctx.globalAlpha = 1 - pesan;
          tulis(ch.ctx, "Pandemi 2020", x2020, top - 14, false, "center");
          ch.ctx.globalAlpha = pesan;
          if (pesan)
            tulis(
              ch.ctx,
              `Pandemi 2020: ${perubahanTerbanyak(kini.nama, 2020)}`,
              x2020,
              top - 14,
              true,
              "center",
            );
          ch.ctx.restore();

          // Garis bantu di tahun yang ditunjuk kursor, di chart ini maupun di chart garis lain.
          if (tahunArahan !== null && tahunArahan <= sampai + 0.01) {
            ch.ctx.fillStyle = WARNA.biasa;
            ch.ctx.fillRect(
              ch.scales.x.getPixelForValue(tahunArahan) - 0.5,
              top,
              1,
              bottom - top,
            );
          }

          if (pindah < 1)
            ch.data.datasets.forEach((d, i) =>
              ch.getDatasetMeta(i).data.forEach((t, n) => {
                t.y = tinggi(ch, d.kode, TAHUN_AWAL + n);
              }),
            );

          ch.ctx.save();
          ch.ctx.beginPath();
          ch.ctx.rect(
            left - 4,
            top - 8,
            ch.scales.x.getPixelForValue(sampai) - left + 4,
            bottom - top + 16,
          );
          ch.ctx.clip();
        },
        // Titik dan nama negara di ujung garis.
        afterDatasetsDraw(ch) {
          const { ctx, scales } = ch;
          ctx.restore();
          // Titik keenam negara pada satu tahun. Yang disorot digambar terakhir, supaya tidak tertutup.
          const gambarTitik = (tahun, besar) => {
            const x = scales.x.getPixelForValue(tahun);
            return [...KODE]
              .sort((a, b) => (a === ch.sorot) - (b === ch.sorot))
              .map((kode) => {
                const y = tinggi(ch, kode, tahun);
                ctx.beginPath();
                ctx.arc(
                  x,
                  y,
                  kode === ch.sorot ? besar * 1.4 : besar,
                  0,
                  2 * Math.PI,
                );
                ctx.fillStyle = warnaNegara(kode, ch.sorot);
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = WARNA.kertas;
                ctx.stroke();
                return { kode, x, y };
              });
          };
          if (kini.tanda) gambarTanda(ch);
          const ujung = gambarTitik(sampai, 4);
          const jarak = pembanding ? gambarJarak(ch) : [];
          // Kursornya sedang di chart garis yang lain: tahun yang sama ditandai di sini, lengkap dengan angka negara yang disorot.
          if (
            tahunArahan !== null &&
            tahunArahan < sampai &&
            !ch.getActiveElements().length
          ) {
            const { x, y } = gambarTitik(tahunArahan, 3).at(-1);
            tulisNama(
              ctx,
              ch.sorot,
              ch.sorot,
              x,
              y - 15,
              "center",
              kini.tulis(DATA[kini.nama][ch.sorot][tahunArahan - TAHUN_AWAL]),
            );
          }
          const kolom = renggangkan([...ujung, ...jarak], 17);
          const barisAngka = kolom.find((o) => !o.kode && o.baris === 0);
          kolom.forEach(({ kode, teks, baris, x, y, yAtas, yBawah }) => {
            if (kode) return tulisNama(ctx, kode, ch.sorot, x + 10, y);
            // Baris satuan ("poin persen") dirapatkan 12 px di bawah angkanya supaya terbaca sebagai satu kesatuan.
            const yTulis = baris && barisAngka ? barisAngka.y + 12 : y;
            if (!baris) {
              // Pangkal penghubung selalu menempel di dalam rentang garis tegak, walau label tergeser renggangkan().
              const ySambung = Math.max(yAtas + 1, Math.min(yBawah - 1, y));
              ctx.save();
              ctx.strokeStyle = WARNA.arahan;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(x, ySambung);
              ctx.lineTo(x + 7, y);
              ctx.stroke();
              ctx.restore();
            }
            const ukuran = baris ? 12 : 13;
            tulis(
              ctx,
              teks,
              x + 10,
              yTulis,
              !baris,
              "left",
              ukuran,
              WARNA.arahan,
            );
          });
          ch.nama = kolom.filter((o) => o.kode); // disimpan supaya nama negara juga bisa diklik
        },
        // Bagikan tahun yang ditunjuk kursor ke chart lain.
        afterEvent(ch) {
          const [aktif] = ch.getActiveElements();
          const tahunKursor = aktif ? TAHUN_AWAL + aktif.index : null;
          arahkanTahun(tahunKursor <= sampai + 0.01 ? tahunKursor : null);
        },
      },
    ],
  });

  // Cari garis yang paling dekat dengan kursor, paling jauh 14 piksel.
  // Di kanan ujung garis yang dicek nama negaranya, jadi titik tahun berikutnya tidak pernah terpilih.
  klikMenyorot(chart, (x, y) => {
    const sumbuX = chart.scales.x;
    const ujung = sumbuX.getPixelForValue(sampai);
    if (x < sumbuX.left - 4 || x > ujung + 88) return undefined;
    const tahunKursor = Math.max(TAHUN_AWAL, sumbuX.getValueForPixel(x));
    const calon =
      x > ujung + 6
        ? chart.nama
        : KODE.map((kode) => ({
            kode,
            y: tinggi(chart, kode, Math.min(sampai, tahunKursor)),
          }));
    const [dekat] = calon
      .map((c) => ({ kode: c.kode, jarak: Math.abs(c.y - y) }))
      .sort((a, b) => a.jarak - b.jarak);
    return dekat.jarak <= 14 ? dekat.kode : undefined;
  });

  return function gambar(
    tahun,
    sorot,
    indikator,
    { jeda, masuk, pesan: pesanBaru },
  ) {
    if (indikator !== kini) {
      asal = Object.fromEntries(
        KODE.map((kode) => [kode, TAHUN.map((t) => tinggi(chart, kode, t))]),
      );
      kini = indikator;
      chart.options.scales.y = indikator.sumbuY;
      pindah = 0;
    }
    pindah = Math.min(1, pindah + jeda / 700);
    pesan = pesanBaru;
    sampai = TAHUN_AWAL + (tahun - TAHUN_AWAL) * masuk;
    chart.sorot = sorot;
    chart.data.datasets.forEach((d) => {
      d.data = titik(d.kode);
      d.borderColor = warnaNegara(d.kode, sorot);
      d.pointHoverBackgroundColor = d.borderColor;
      const tebal = menonjol(d.kode, sorot); // disorot, ditunjuk kursor, atau pembanding
      d.borderWidth = d.kode === sorot ? 3.5 : tebal ? 3 : 2;
      d.borderDash = d.kode === pembanding ? [7, 4] : []; // putus-putus, supaya langsung terbeda dari negara yang disorot
      d.order = d.kode === sorot ? 0 : tebal ? 1 : 2; // garis yang disorot digambar paling atas
    });
    chart.update("none");
    return pindah < 1; // true = minta digambar lagi
  };
}
