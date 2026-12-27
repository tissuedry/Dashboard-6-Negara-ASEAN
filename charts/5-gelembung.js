// CHART 5: GELEMBUNG PENDAPATAN DAN INTERNET
// Pertanyaan: apakah negara yang lebih kaya punya lebih banyak pengguna internet?
//
// Data: PDB per kapita dalam US$ (NY.GDP.PCAP.CD), persen pengguna internet (IT.NET.USER.ZS),
// dan jumlah penduduk (SP.POP.TOTL).
// Cara baca: makin ke kanan = makin kaya per orang, makin ke atas = makin banyak yang online,
// gelembung makin besar = penduduk makin banyak. Merah = negara yang disorot.
//
// Jangan keliru:
// - Ukuran gelembung adalah jumlah penduduk, bukan besar ekonomi atau jumlah pengguna internet.
// - Sumbu mendatar memakai skala log, jadi jarak antarnegara tidak sama dengan selisih dolarnya.
// - Gelembung punya ukuran minimum supaya tetap terlihat, jadi Singapura tampak lebih besar dari porsinya.
// - Polanya menunjukkan hubungan, bukan bukti bahwa kaya menyebabkan lebih banyak yang online.
daftarkan('gelembung', () => {
  // Nama negara ditaruh di kiri (-1) atau kanan (1) gelembung supaya tidak bertabrakan.
  const SISI = { PHL: -1, VNM: -1, IDN: 1, THA: 1, MYS: 1 };
  let kini = TAHUN_AWAL;

  const chart = new Chart(document.getElementById('gelembung'), {
    type: 'bubble',
    data: { datasets: [{ data: [], borderColor: WARNA.kertas, borderWidth: 2 }] },
    options: {
      clip: false,
      layout: { padding: { top: 14, right: 22 } },
      scales: {
        // Skala log: jarak yang sama berarti kelipatan yang sama.
        x: {
          ...sumbu('PDB per kapita (US$, skala log)'), type: 'logarithmic', min: 1500, max: 120000,
          afterBuildTicks: (s) => { s.ticks = [2500, 5000, 10000, 25000, 100000].map((value) => ({ value })); },
          ticks: { ...sumbu().ticks, callback: (v) => `${angka(v / 1000, v % 1000 ? 1 : 0)} rb` },
        },
        y: {
          ...sumbu('Pengguna internet'), min: 15, max: 103,
          afterBuildTicks: (s) => { s.ticks = [20, 40, 60, 80, 100].map((value) => ({ value })); },
          ticks: { ...sumbu().ticks, callback: (v) => `${v}%` },
        },
      },
      plugins: {
        tooltip: tooltip((c) => {
          const k = KODE[c.dataIndex];
          return [NEGARA[k], `US$${angka(nilai('pdbPerKapita', k, kini), 0)} per orang`, `${angka(nilai('internet', k, kini))}% online`, `${angka(nilai('penduduk', k, kini), 0)} juta penduduk`];
        }),
      },
    },
    plugins: [{
      id: 'nama',
      afterDatasetsDraw(ch) {
        const titik = ch.getDatasetMeta(0).data;
        if (titik.length < KODE.length) return;
        const g = KODE.map((kode, i) => ({ kode, x: titik[i].x, y: titik[i].y, r: titik[i].options.radius }));
        [-1, 1].forEach((sisi) => {
          renggangkan(g.filter((o) => SISI[o.kode] === sisi), 17)
            .forEach((o) => tulis(ch.ctx, NEGARA[o.kode], o.x + sisi * (o.r + 6), o.y, o.kode === ch.sorot, sisi < 0 ? 'right' : 'left'));
        });
        // Nama Singapura di atas atau di bawah, menjauhi Malaysia.
        const sg = g.find((o) => o.kode === 'SGP');
        const arah = nilai('internet', 'SGP', kini) >= nilai('internet', 'MYS', kini) ? -1 : 1;
        tulis(ch.ctx, NEGARA.SGP, sg.x + 16, sg.y + arah * (sg.r + 13), ch.sorot === 'SGP', 'right');
      },
    }],
  });

  return function gambar(tahun, sorot) {
    kini = tahun;
    chart.sorot = sorot;
    const besar = Math.max(0.75, Math.min(1.35, chart.width / 560));
    chart.options.scales.x.min = chart.width < 460 ? 1050 : 1500;
    Object.assign(chart.data.datasets[0], {
      // Akar dipakai supaya LUAS gelembung sebanding dengan jumlah penduduk.
      data: KODE.map((k) => ({ x: nilai('pdbPerKapita', k, tahun), y: nilai('internet', k, tahun), r: Math.max(4, Math.sqrt(nilai('penduduk', k, tahun)) * besar) })),
      backgroundColor: KODE.map((k) => warnaNegara(k, sorot) + (k === sorot ? 'e6' : '99')),
    });
    chart.update('none');
  };
});
