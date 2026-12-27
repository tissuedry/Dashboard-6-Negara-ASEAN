// CHART 4: DONAT PEKERJA PER SEKTOR
// Pertanyaan: orang bekerja di sektor apa, dan bagaimana porsinya bergeser?
//
// Data: persen pekerja di pertanian, industri, dan jasa
// (SL.AGR.EMPL.ZS, SL.IND.EMPL.ZS, SL.SRV.EMPL.ZS).
// Cara baca: satu donat = seluruh pekerja di satu negara. Irisan makin besar = porsi pekerjanya makin besar.
//
// Jangan keliru:
// - Donat ini hanya untuk negara yang sedang disorot, bukan gabungan enam negara.
// - Yang dibagi adalah jumlah pekerja, bukan sumbangan tiap sektor ke PDB.
// - Warna di sini hanya membedakan sektor. Biru tidak berarti tumbuh seperti di peta.
daftarkan('sektor', () => {
  const SEKTOR = [['pertanian', 'Pertanian'], ['industri', 'Industri'], ['jasa', 'Jasa']];
  const judul = document.getElementById('sektor-judul');
  const daftar = document.getElementById('sektor-daftar');

  const chart = new Chart(document.getElementById('sektor'), {
    type: 'doughnut',
    data: {
      labels: SEKTOR.map(([, nama]) => nama),
      datasets: [{ data: [1, 1, 1], backgroundColor: SEKTOR.map(([id]) => WARNA[id]), borderColor: WARNA.kertas, borderWidth: 2 }],
    },
    options: { cutout: '58%', plugins: { tooltip: tooltip((c) => `${c.label}: ${angka(c.parsed)}%`) } },
    plugins: [{
      id: 'tahun',
      afterDraw(ch) {
        const irisan = ch.getDatasetMeta(0).data[0];
        if (!irisan || !ch.tahun) return;
        ch.ctx.save();
        ch.ctx.font = `700 28px ${HURUF}`;
        ch.ctx.fillStyle = WARNA.tinta;
        ch.ctx.textAlign = 'center';
        ch.ctx.textBaseline = 'middle';
        ch.ctx.fillText(ch.tahun, irisan.x, irisan.y);
        ch.ctx.restore();
      },
    }],
  });

  return function gambar(tahun, sorot) {
    const porsi = SEKTOR.map(([id]) => nilai(id, sorot, tahun));
    judul.textContent = `Orang ${NEGARA[sorot]} bekerja di sektor apa?`;
    daftar.innerHTML = SEKTOR.map(([id, nama], i) => `<li><i style="background:${WARNA[id]}"></i><span>${nama}</span><b>${angka(porsi[i])}%</b></li>`).join('');
    chart.tahun = Math.round(tahun);
    chart.data.datasets[0].data = porsi;
    chart.update('none');
  };
});
