// CHART 4: DONAT PEKERJA PER SEKTOR
// Pertanyaan: orang bekerja di sektor apa, dan bagaimana porsinya bergeser?
//
// Data: persen pekerja di pertanian, industri, dan jasa
// (SL.AGR.EMPL.ZS, SL.IND.EMPL.ZS, SL.SRV.EMPL.ZS).
// Cara baca: satu donat = seluruh pekerja di satu negara. Irisan makin besar = porsi pekerjanya makin besar.
//
// Jangan keliru:
// - Donat ini hanya untuk negara yang sedang disorot, bukan gabungan enam negara. Angka negara pembanding ada di daftar di bawahnya.
// - Yang dibagi adalah jumlah pekerja, bukan sumbangan tiap sektor ke PDB.
// - Angkanya estimasi model ILO. Porsi pertanian Vietnam 2022 (33,46%) janggal, karena statistik resmi Vietnam
//   mencatat 27,5%. Tautannya ada di "Catatan data" pada index.html.
// - Hijau, oker, dan ungu hanya membedakan sektor. Warnanya sengaja lain dari merah, biru, dan hitam
//   yang sudah punya arti di chart lain.
daftarkan("sektor", () => {
  const SEKTOR = [
    ["pertanian", "Pertanian"],
    ["industri", "Industri"],
    ["jasa", "Jasa"],
  ];
  const judul = document.getElementById("sektor-judul");
  const satuan = document.getElementById("sektor-satuan");
  const daftar = document.getElementById("sektor-daftar");

  // Posisi tooltip: di atas atau di bawah tulisan tahun, mengikuti letak irisannya, supaya tahunnya tidak tertutup.
  const JARAK = 22; // piksel dari tengah donat
  Chart.Tooltip.positioners.luarTahun = ([item]) => {
    if (!item) return false;
    const { x, y } = item.element.tooltipPosition(); // tengah irisan
    const tengah = item.element; // x dan y milik irisan adalah titik tengah donat
    const diAtas = y < tengah.y;
    return {
      x,
      y: diAtas ? Math.min(y, tengah.y - JARAK) : Math.max(y, tengah.y + JARAK),
      xAlign: x < tengah.x ? "left" : "right",
      yAlign: diAtas ? "bottom" : "top",
    };
  };

  const chart = new Chart(document.getElementById("sektor"), {
    type: "doughnut",
    data: {
      labels: SEKTOR.map(([, nama]) => nama),
      datasets: [
        {
          data: [1, 1, 1],
          backgroundColor: SEKTOR.map(([id]) => WARNA[id]),
          borderColor: WARNA.kertas,
          borderWidth: 2,
        },
      ],
    },
    options: {
      cutout: "58%",
      plugins: {
        // Donatnya hanya satu negara, jadi peringkat di antara enam negara ditulis di tooltip.
        tooltip: {
          ...tooltip((c) => {
            const [id, nama] = SEKTOR[c.dataIndex],
              y = chart.tahun,
              k = chart.sorot;
            return [
              `${nama}: ${angka(angkaTahun(id, k, y), 2)}%`,
              `Porsi ${posisi(id, k, y)} dari 6 negara`,
              ...bandingkan(id, k, pembanding, y),
            ];
          }),
          position: "luarTahun",
        },
      },
    },
    plugins: [
      {
        id: "tahun",
        // Digambar sebelum tooltip, jadi tooltip selalu berada di depan.
        afterDatasetsDraw(ch) {
          const irisan = ch.getDatasetMeta(0).data[0];
          if (!irisan || !ch.tahun) return;
          ch.ctx.save();
          ch.ctx.font = `700 ${Math.min(28, irisan.innerRadius * 0.6)}px ${HURUF}`;
          ch.ctx.fillStyle = WARNA.tinta;
          ch.ctx.textAlign = "center";
          ch.ctx.textBaseline = "middle";
          ch.ctx.fillText(ch.tahun, irisan.x, irisan.y);
          ch.ctx.restore();
        },
      },
    ],
  });

  let porsi = null; // porsi yang sedang tampil, bergeser halus saat negaranya diganti

  // Teks judul, satuan, dan daftar dipisahkan supaya tetap diperbarui walau donat sedang di luar layar.
  function perbaruiDaftar(tahun, sorot, nilaiSorot) {
    judul.textContent = `Orang ${NEGARA[sorot]} bekerja di sektor apa?`;
    // Daftarnya memuat dua negara kalau ada pembanding, jadi ditulis donatnya milik siapa.
    satuan.textContent = pembanding
      ? `Donat = ${NEGARA[sorot]}, % pekerja`
      : "Persen pekerja";
    // Angkanya dua desimal seperti di tabel. Dengan satu desimal, jumlah ketiganya sering menjadi 100,1%.
    const kolom = (n) => `${angka(n, 2)}%`;
    daftar.innerHTML =
      (pembanding
        ? `<li class="kepala"><b>${NEGARA[sorot]}</b><em>${NEGARA[pembanding]}</em></li>`
        : "") +
      SEKTOR.map(
        ([id, nama], i) =>
          `<li><i style="background:${WARNA[id]}"></i><span>${nama}</span><b>${kolom(nilaiSorot[i])}</b>${
            pembanding ? `<em>${kolom(nilai(id, pembanding, tahun))}</em>` : ""
          }</li>`,
      ).join("");
  }

  function gambar(tahun, sorot, { jeda, masuk }) {
    const asli = SEKTOR.map(([id]) => nilai(id, sorot, tahun));
    porsi = porsi ? porsi.map((p, i) => dekati(p, asli[i], jeda)) : asli;
    perbaruiDaftar(tahun, sorot, porsi);
    chart.sorot = sorot;
    chart.tahun = Math.round(tahun);
    chart.data.datasets[0].data = porsi;
    chart.options.circumference = 360 * masuk; // donat terbuka searah jarum jam saat pertama terlihat
    chart.update("none");
    return porsi.some((p, i) => p !== asli[i]); // true = minta digambar lagi
  }
  gambar.teks = (tahun, sorot) => {
    porsi = SEKTOR.map(([id]) => nilai(id, sorot, tahun));
    perbaruiDaftar(tahun, sorot, porsi);
  };
  return gambar;
});
