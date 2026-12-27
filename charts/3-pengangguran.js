// CHART 3: GARIS TINGKAT PENGANGGURAN
// Pertanyaan: bagaimana pengangguran sebelum, saat, dan sesudah pandemi?
//
// Data: pengangguran, persen angkatan kerja (SL.UEM.TOTL.ZS).
// Cara baca: garis naik = pengangguran bertambah, garis turun = berkurang.
// Garis tergambar dari 2015 sampai tahun yang dipilih di slider. Merah = negara yang disorot.
//
// Jangan keliru:
// - Penyebutnya angkatan kerja (orang yang bekerja atau mencari kerja), bukan seluruh penduduk.
// - Garis yang berhenti di tengah bukan data kosong. Tahun sesudahnya memang belum ditampilkan.
// - Nama negara bisa digeser sedikit supaya tidak bertumpuk. Nilai sebenarnya ada di titik ujung garis.
daftarkan('pengangguran', () => {
  let sampai = TAHUN_AWAL;

  const chart = new Chart(document.getElementById('pengangguran'), {
    type: 'line',
    data: {
      datasets: KODE.map((k) => ({
        kode: k,
        data: DATA.pengangguran[k].map((y, i) => ({ x: TAHUN_AWAL + i, y })),
        pointRadius: 0,
        pointHitRadius: 14,
      })),
    },
    options: {
      layout: { padding: { right: 80, top: 8 } },
      scales: {
        x: { ...sumbu(), type: 'linear', min: TAHUN_AWAL, max: TAHUN_AKHIR, grid: { display: false }, ticks: { ...sumbu().ticks, stepSize: 3, callback: (v) => v } },
        y: { ...sumbu(), min: 0, max: 5, ticks: { ...sumbu().ticks, stepSize: 1, callback: (v) => `${v}%` } },
      },
      plugins: {
        tooltip: {
          ...tooltip((c) => `${NEGARA[c.dataset.kode]} ${c.parsed.x}: ${angka(c.parsed.y, 2)}%`),
          filter: (c) => c.parsed.x <= sampai + 0.01,
        },
      },
    },
    plugins: [{
      id: 'potong',
      // Garisnya sudah lengkap, tapi bagian setelah tahun yang dipilih ditutup.
      beforeDatasetsDraw(ch) {
        const { left, top, bottom } = ch.chartArea;
        ch.ctx.save();
        ch.ctx.beginPath();
        ch.ctx.rect(left - 4, top - 8, ch.scales.x.getPixelForValue(sampai) - left + 4, bottom - top + 16);
        ch.ctx.clip();
      },
      // Titik dan nama negara di ujung garis.
      afterDatasetsDraw(ch) {
        const { ctx, scales } = ch;
        ctx.restore();
        const x = scales.x.getPixelForValue(sampai);
        const ujung = KODE.map((kode) => ({ kode, y: scales.y.getPixelForValue(nilai('pengangguran', kode, sampai)) }));
        ujung.forEach(({ kode, y }) => {
          ctx.beginPath();
          ctx.arc(x, y, kode === ch.sorot ? 5.5 : 4, 0, 2 * Math.PI);
          ctx.fillStyle = warnaNegara(kode, ch.sorot);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = WARNA.kertas;
          ctx.stroke();
        });
        renggangkan(ujung, 17).forEach(({ kode, y }) => tulis(ctx, NEGARA[kode], x + 10, y, kode === ch.sorot));
      },
    }],
  });

  return function gambar(tahun, sorot) {
    sampai = tahun;
    chart.sorot = sorot;
    chart.data.datasets.forEach((d) => {
      d.data = DATA.pengangguran[d.kode].map((y, i) => ({ x: TAHUN_AWAL + i, y }));
      d.borderColor = warnaNegara(d.kode, sorot);
      d.borderWidth = d.kode === sorot ? 3.5 : 2;
      d.order = d.kode === sorot ? 0 : 1; // garis yang disorot digambar paling atas
    });
    chart.update('none');
  };
});
