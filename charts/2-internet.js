// CHART 2: BATANG PENGGUNA INTERNET
// Pertanyaan: negara mana yang paling banyak online?
//
// Data: persen penduduk yang memakai internet (IT.NET.USER.ZS).
// Cara baca: batang makin panjang = porsi penduduk yang online makin besar. Urutan teratas = tertinggi.
// Batang tumbuh dari nol saat pertama terlihat. Saat tahun berganti, batang bertukar posisi mengikuti peringkat. Hitam = negara yang disorot.
//
// Jangan keliru:
// - Angkanya persen, bukan jumlah orang. Indonesia bisa berada di bawah Singapura
//   walaupun jumlah pengguna internetnya jauh lebih banyak.
// - Filipina turun dari 77,87% (2023) ke 67,26% (2024) kemungkinan karena beda sumber: angka 2023 estimasi ITU,
//   angka 2024 hampir sama dengan survei nasional. Tautannya ada di "Catatan data" pada index.html.
daftarkan("internet", () => {
  const urutan = (tahun) =>
    [...KODE].sort(
      (a, b) => nilai("internet", b, tahun) - nilai("internet", a, tahun),
    );

  // Posisi tiap batang (0 = paling atas). Nilainya bergeser pelan supaya batang terlihat menyalip.
  const posisi = {};

  const chart = new Chart(document.getElementById("internet"), {
    type: "bar",
    data: { datasets: [{ data: [], barThickness: 26, parsing: false }] },
    options: {
      indexAxis: "y",
      layout: { padding: { left: 84, right: 62 } },
      scales: {
        x: { display: false, min: 0, max: 100 },
        y: {
          type: "linear",
          display: false,
          reverse: true,
          min: -0.5,
          max: 5.5,
        },
      },
      // Tooltip memakai tahun bulat, sama dengan tabel, dan menulis selisihnya dengan negara yang disorot.
      plugins: {
        tooltip: tooltip((c) => {
          const k = KODE[c.dataIndex];
          return [
            `${NEGARA[k]}: ${angka(angkaTahun("internet", k, chart.tahun), 2)}% penduduk`,
            ...bandingkan(
              "internet",
              k,
              acuanUntuk(k, chart.sorot),
              chart.tahun,
            ),
          ];
        }),
      },
    },
    plugins: [
      {
        id: "nama",
        afterDatasetsDraw(ch) {
          const batang = ch.getDatasetMeta(0).data;
          const { left } = ch.chartArea;
          KODE.forEach((k, i) => {
            if (!batang[i]) return;
            if (ch.sempit)
              tulisNama(
                ch.ctx,
                k,
                ch.sorot,
                left,
                batang[i].y - ch.tebalBatang / 2 - 10,
              );
            else tulisNama(ch.ctx, k, ch.sorot, left - 8, batang[i].y, "right");
            tulisNama(
              ch.ctx,
              k,
              ch.sorot,
              batang[i].x + 7,
              batang[i].y,
              "left",
              `${angka(ch.nilai[i], 2)}%`, // dua desimal, sama dengan KPI, insight, dan tabel
            );
          });
        },
      },
    ],
  });

  // Satu baris penuh bisa diklik: nama, batang, maupun angkanya. Yang dipilih baris terdekat, jadi tetap bisa diklik
  // saat batangnya sedang bertukar posisi.
  klikMenyorot(chart, (x, y) => {
    const baris = chart.scales.y.getValueForPixel(y),
      jarak = (k) => Math.abs(posisi[k] - baris);
    const [dekat] = [...KODE].sort((a, b) => jarak(a) - jarak(b));
    return jarak(dekat) < 0.5 ? dekat : undefined;
  });

  return function gambar(tahun, sorot, { jeda, tujuan, masuk }) {
    let masihBergerak = false;
    urutan(tujuan).forEach((k, i) => {
      posisi[k] = dekati(posisi[k] ?? i, i, jeda);
      if (posisi[k] !== i) masihBergerak = true;
    });

    // Di kolom sempit, nama negara pindah ke atas batang. Batangnya jadi lebih panjang,
    // sehingga selisih antarnegara lebih mudah dibaca.
    chart.sempit = chart.width < 300;
    chart.options.layout.padding = chart.sempit
      ? { left: 0, right: 60 }
      : { left: 84, right: 62 };
    chart.tebalBatang = chart.sempit
      ? Math.min(20, Math.round(chart.height * 0.06))
      : 26; // lebih tipis di layar pendek, supaya nama dan batang di atasnya tidak berdempetan
    chart.data.datasets[0].barThickness = chart.tebalBatang;

    chart.sorot = sorot;
    chart.tahun = Math.round(tahun);
    chart.nilai = KODE.map((k) => nilai("internet", k, tahun)); // angka yang ditulis selalu angka sebenarnya
    chart.data.datasets[0].data = KODE.map((k, i) => ({
      x: chart.nilai[i] * masuk,
      y: posisi[k],
    }));
    chart.data.datasets[0].backgroundColor = KODE.map((k) =>
      warnaNegara(k, sorot),
    );
    chart.update("none");
    return masihBergerak; // true = minta digambar lagi
  };
});
