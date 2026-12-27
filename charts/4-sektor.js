// Donat jenis pekerjaan di negara yang disorot.
// Pertanyaan: orang bekerja di sektor apa, dan bagaimana porsinya bergeser?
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
