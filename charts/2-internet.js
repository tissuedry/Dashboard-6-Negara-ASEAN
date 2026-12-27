// CHART 2: BATANG PENGGUNA INTERNET
// Pertanyaan: negara mana yang paling banyak online?
//
// Data: persen penduduk yang memakai internet (IT.NET.USER.ZS).
// Cara baca: batang makin panjang = porsi penduduk yang online makin besar. Urutan teratas = tertinggi.
// Saat tahun berganti, batang bertukar posisi mengikuti peringkat. Merah = negara yang disorot.
//
// Jangan keliru:
// - Angkanya persen, bukan jumlah orang. Indonesia bisa berada di bawah Singapura
//   walaupun jumlah pengguna internetnya jauh lebih banyak.
daftarkan('internet', () => {
  const urutan = (tahun) => [...KODE].sort((a, b) => nilai('internet', b, tahun) - nilai('internet', a, tahun));

  // Posisi tiap batang (0 = paling atas). Nilainya bergeser pelan supaya batang terlihat menyalip.
  const posisi = {};
  let pernahDigambar = false;

  const chart = new Chart(document.getElementById('internet'), {
    type: 'bar',
    data: { datasets: [{ data: [], barThickness: 26, parsing: false }] },
    options: {
      indexAxis: 'y',
      layout: { padding: { left: 84, right: 56 } },
      scales: {
        x: { display: false, min: 0, max: 100 },
        y: { type: 'linear', display: false, reverse: true, min: -0.5, max: 5.5 },
      },
      plugins: { tooltip: tooltip((c) => `${NEGARA[KODE[c.dataIndex]]}: ${angka(c.parsed.x)}% penduduk`) },
    },
    plugins: [{
      id: 'nama',
      afterDatasetsDraw(ch) {
        const batang = ch.getDatasetMeta(0).data;
        KODE.forEach((k, i) => {
          if (!batang[i]) return;
          const tebal = k === ch.sorot;
          tulis(ch.ctx, NEGARA[k], ch.chartArea.left - 8, batang[i].y, tebal, 'right');
          tulis(ch.ctx, `${angka(ch.data.datasets[0].data[i].x)}%`, batang[i].x + 7, batang[i].y, tebal);
        });
      },
    }],
  });

  return function gambar(tahun, sorot, { jeda, tujuan }) {
    let masihBergerak = false;
    urutan(tujuan).forEach((k, i) => {
      const sisa = i - (posisi[k] ?? i);
      if (pernahDigambar && Math.abs(sisa) > 0.01 && jeda < Infinity) {
        posisi[k] += sisa * Math.min(1, jeda / 130);
        masihBergerak = true;
      } else posisi[k] = i;
    });
    pernahDigambar = true;

    chart.sorot = sorot;
    chart.data.datasets[0].data = KODE.map((k) => ({ x: nilai('internet', k, tahun), y: posisi[k] }));
    chart.data.datasets[0].backgroundColor = KODE.map((k) => warnaNegara(k, sorot));
    chart.update('none');
    return masihBergerak; // true = minta digambar lagi
  };
});
