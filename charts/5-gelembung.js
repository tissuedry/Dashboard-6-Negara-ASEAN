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
// - Gelembung punya ukuran minimum supaya tetap terlihat, jadi Singapura tampak lebih besar dari porsinya.
// - Sumbu tegak mulai dari 15%, bukan 0%, supaya gelembungnya tidak berdesakan. Keterangannya ada di bawah chart.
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
          ...sumbu('PDB per kapita (ribu US$, skala log)'), type: 'logarithmic', min: 1500, max: 120000,
          afterBuildTicks: (s) => { s.ticks = [2500, 5000, 10000, 25000, 50000, 100000].map((value) => ({ value })); },
          ticks: { ...sumbu().ticks, callback: (v) => angka(v / 1000, v % 1000 ? 1 : 0) },
        },
        y: {
          ...sumbu('Pengguna internet'), min: 15, max: 103,
          afterBuildTicks: (s) => { s.ticks = [20, 40, 60, 80, 100].map((value) => ({ value })); },
          ticks: { ...sumbu().ticks, callback: (v) => `${v}%` },
        },
      },
      plugins: {
        // Tooltip memakai tahun bulat, sama dengan tabel. Baris bawahnya membandingkan dengan negara yang disorot.
        tooltip: tooltip((c) => {
          const k = KODE[c.dataIndex], y = Math.round(kini), acuan = acuanUntuk(k, chart.sorot);
          const isi = [NEGARA[k], `US$${angka(angkaTahun('pdbPerKapita', k, y), 0)} per orang`, `${angka(angkaTahun('internet', k, y), 2)}% online`, `${angka(nilai('penduduk', k, y))} juta penduduk`];
          return acuan ? [...isi, `PDB per orang ${kelipatan(k, acuan, y)} ${NEGARA[acuan]}`] : isi;
        }),
      },
    },
    plugins: [{
      id: 'nama',
      // Tahun besar di latar seperti di Gapminder, di sudut kanan bawah yang selalu kosong. Digambar paling awal, jadi berada di belakang semuanya.
      beforeDraw({ ctx, chartArea }) {
        ctx.save();
        ctx.font = `700 ${Math.min(120, chartArea.width * 0.23)}px ${HURUF_JUDUL}`;
        ctx.fillStyle = WARNA.arsir;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(Math.round(kini), chartArea.right - 10, chartArea.bottom - 18);
        ctx.restore();
      },
      // Jejak negara yang disorot dan yang sedang ditunjuk, digambar di belakang gelembung.
      beforeDatasetsDraw(ch) {
        const { ctx, scales } = ch;
        KODE.filter((k) => menonjol(k, ch.sorot)).forEach((kode) => {
          const tahunJejak = Array.from({ length: Math.floor(kini) - TAHUN_AWAL + 1 }, (_, i) => TAHUN_AWAL + i).concat(kini);
          const titik = tahunJejak.map((t) => [scales.x.getPixelForValue(nilai('pdbPerKapita', kode, t)), scales.y.getPixelForValue(nilai('internet', kode, t))]);
          ctx.save();
          ctx.strokeStyle = ctx.fillStyle = warnaNegara(kode, ch.sorot);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          titik.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.stroke();
          titik.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 2 * Math.PI); ctx.fill(); });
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
        const titik = ch.getDatasetMeta(0).data;
        if (titik.length < KODE.length) return;
        const g = KODE.map((kode, i) => ({ kode, x: titik[i].x, y: titik[i].y, r: titik[i].options.radius }));
        const { x: sumbuX, y: sumbuY } = ch.scales;
        const tempat = (kode, tahun) => [sumbuX.getPixelForValue(nilai('pdbPerKapita', kode, tahun)), sumbuY.getPixelForValue(nilai('internet', kode, tahun))];
        const berjejak = KODE.filter((k) => menonjol(k, ch.sorot));
        // terisi = kotak yang sudah ditempati gelembung dan nama negara: [kiri, atas, kanan, bawah].
        const terisi = g.map(({ x, y, r }) => [x - r, y - r, x + r, y + r]);
        const kosong = ([kiri, atas, kanan, bawah]) => terisi.every(([l, t, r, b]) => kanan < l || kiri > r || bawah < t || atas > b);
        const tulisDanCatat = (kode, x, y, rata) => {
          tulisNama(ch.ctx, kode, ch.sorot, x, y, rata);
          terisi.push(kotakTulisan(ch.ctx, NEGARA[kode], x, y, rata, 14));
        };
        [-1, 1].forEach((sisi) => {
          renggangkan(g.filter((o) => SISI[o.kode] === sisi), 17)
            .forEach((o) => tulisDanCatat(o.kode, o.x + sisi * (o.r + 6), o.y, sisi < 0 ? 'right' : 'left'));
        });
        // Nama Singapura di atas atau di bawah, menjauhi Malaysia. Kalau di situ sudah ada nama lain, pindah.
        const sg = g.find((o) => o.kode === 'SGP');
        const arah = nilai('internet', 'SGP', kini) >= nilai('internet', 'MYS', kini) ? -1 : 1;
        // Jejaknya sendiri juga dihindari, jadi dicoba beberapa tempat: [geser ke kanan, geser ke bawah].
        const jejak = berjejak.includes('SGP') ? TAHUN.filter((t) => t < kini).map((t) => tempat('SGP', t)) : [];
        const tepi = ch.width - sg.x - 2;
        const pilihanSgp = [[16, arah * (sg.r + 13)], [16, -arah * (sg.r + 13)], [tepi, sg.r + 15], [tepi, sg.r + 26], [16, arah * (sg.r + 26)]];
        const kotakSgp = ([dx, dy]) => kotakTulisan(ch.ctx, NEGARA.SGP, sg.x + dx, sg.y + dy, 'right', 14);
        const tanpaNama = pilihanSgp.filter((p) => kosong(kotakSgp(p)));
        const [pas = pilihanSgp[0]] = [...tanpaNama.filter((p) => {
          const [kiri, atas, kanan, bawah] = kotakSgp(p);
          return jejak.every(([x, y]) => x < kiri - 3 || x > kanan + 3 || y < atas - 3 || y > bawah + 3);
        }), ...tanpaNama];
        tulisDanCatat('SGP', sg.x + pas[0], sg.y + pas[1], 'right');

        if (tahunArahan !== null && tahunArahan > TAHUN_AWAL && tahunArahan < kini) {
          const [x, y] = tempat(ch.sorot, tahunArahan);
          tulisNama(ch.ctx, ch.sorot, ch.sorot, x + 11, y, 'left', tahunArahan);
        }
        // Tahun awal ditulis di pangkal jejak, supaya jelas arah perjalanannya. Dicoba di bawah, kiri, kanan, lalu atas.
        // Kalau semuanya bertabrakan dengan nama atau gelembung, tidak ditulis.
        berjejak.forEach((kode) => {
          const [x, y] = tempat(kode, TAHUN_AWAL);
          const pilihan = [[x, y + 13, 'center'], [x - 8, y, 'right'], [x + 8, y, 'left'], [x, y - 13, 'center']];
          const bebas = pilihan.find(([a, b, rata]) => {
            const tempatnya = kotakTulisan(ch.ctx, TAHUN_AWAL, a, b, rata, 12);
            return tempatnya[0] > ch.chartArea.left && kosong(tempatnya);
          });
          if (!bebas || kini === TAHUN_AWAL) return;
          tulis(ch.ctx, TAHUN_AWAL, bebas[0], bebas[1], false, bebas[2], 12);
          terisi.push(kotakTulisan(ch.ctx, TAHUN_AWAL, ...bebas, 12));
        });
      },
    }],
  });

  // Gelembung terdekat dari kursor, ditambah 8 piksel supaya yang kecil mudah diklik.
  klikMenyorot(chart, (x, y) => {
    const [dekat] = chart.getDatasetMeta(0).data
      .map((g, i) => ({ kode: KODE[i], jarak: Math.hypot(g.x - x, g.y - y), r: g.options.radius }))
      .filter((g) => g.jarak <= g.r + 8)
      .sort((a, b) => a.jarak - b.jarak);
    return dekat?.kode;
  });

  return function gambar(tahun, sorot, { masuk }) {
    kini = tahun;
    chart.sorot = sorot;
    const besar = Math.max(0.85, Math.min(1.35, chart.width / 560));
    chart.options.scales.x.min = chart.width < 460 ? 900 : 1500; // di HP diberi ruang lebih di kiri untuk nama Vietnam dan Filipina
    Object.assign(chart.data.datasets[0], {
      // Akar dipakai supaya LUAS gelembung sebanding dengan jumlah penduduk.
      data: KODE.map((k) => ({ x: nilai('pdbPerKapita', k, tahun), y: nilai('internet', k, tahun), r: Math.max(3.5, Math.sqrt(nilai('penduduk', k, tahun)) * besar) * masuk })),
      backgroundColor: KODE.map((k) => warnaNegara(k, sorot) + (menonjol(k, sorot) ? 'e6' : '99')),
    });
    chart.update('none');
  };
});
