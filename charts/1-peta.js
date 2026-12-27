// CHART 1: PETA PERTUMBUHAN EKONOMI (choropleth)
// Pertanyaan: ekonomi negara mana yang tumbuh, mana yang menyusut?
//
// Data: pertumbuhan PDB, persen dibanding tahun sebelumnya (NY.GDP.MKTP.KD.ZG).
// Cara baca: biru = ekonomi tumbuh, merah = menyusut. Makin pekat warnanya, makin besar angkanya.
//
// Jangan keliru:
// - Yang ditunjukkan adalah laju pertumbuhan, bukan besar ekonomi. Biru pekat tidak berarti negara paling kaya.
// - Merah di peta berarti menyusut. Di chart 2, 3, dan 5, merah berarti negara yang disorot.
//   Di peta, negara yang disorot ditandai garis tepi hitam tebal.
// - Warna abu-abu muda polos adalah wilayah di luar enam negara yang dibandingkan.
daftarkan('peta', () => {
  const svg = document.getElementById('peta');

  // Posisi nama negara di peta: [x, y, perataan]
  const LABEL = {
    IDN: [455, 520, 'middle'], MYS: [188, 392, 'end'], PHL: [640, 190, 'start'],
    SGP: [262, 478, 'start'], THA: [175, 182, 'middle'], VNM: [352, 250, 'start'],
  };

  svg.setAttribute('viewBox', `0 0 ${PETA.W} ${PETA.H}`);
  const [sx, sy] = PETA.pt.SGP;
  svg.innerHTML = [
    `<path class="lain" d="${PETA.rest}"/>`,
    ...KODE.filter((k) => k !== 'SGP').map((k) => `<path class="negara" data-negara="${k}" d="${PETA.c[k]}"/>`),
    // Singapura terlalu kecil untuk terlihat, jadi digambar sebagai lingkaran.
    `<circle class="negara" data-negara="SGP" cx="${sx}" cy="${sy}" r="12"/>`,
    ...KODE.map((k) => `<text data-label="${k}" text-anchor="${LABEL[k][2]}"></text>`),
  ].join('');

  const bentuk = {}, label = {};
  KODE.forEach((k) => {
    bentuk[k] = svg.querySelector(`[data-negara=${k}]`);
    label[k] = svg.querySelector(`[data-label=${k}]`);
    bentuk[k].addEventListener('click', () => pilihNegara(k));
  });

  // Campur dua warna. bagian 0 = warna pertama, 1 = warna kedua.
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const campur = (a, b, bagian) => {
    const akhir = rgb(b);
    return `rgb(${rgb(a).map((x, i) => Math.round(x + (akhir[i] - x) * bagian))})`;
  };

  return function gambar(tahun, sorot) {
    const lebar = svg.clientWidth || 600;
    const skala = Math.min(lebar / PETA.W, 1);
    const sempit = lebar < 420;

    KODE.forEach((k) => {
      const v = nilai('pertumbuhan', k, tahun);
      const kuat = Math.min(1, Math.abs(v) / 10) ** 0.7; // 10% atau lebih = warna penuh
      bentuk[k].setAttribute('fill', campur(WARNA.netral, v < 0 ? WARNA.turun : WARNA.naik, kuat));
      bentuk[k].classList.toggle('disorot', k === sorot);

      const [x, y] = LABEL[k];
      const geser = sempit ? ({ IDN: 42, SGP: -6 }[k] || 0) : 0;
      const teks = `${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${angka(Math.abs(v), 2)}%`;
      label[k].setAttribute('x', sempit && k === 'MYS' ? x + 30 : x);
      label[k].setAttribute('y', y + geser);
      label[k].setAttribute('font-size', (sempit ? 12.5 : 15.5) / skala);
      label[k].innerHTML = sempit
        ? `<tspan>${NEGARA[k].slice(0, 3)} </tspan><tspan class="angka">${teks}</tspan>`
        : `<tspan>${NEGARA[k]}</tspan><tspan class="angka" x="${x}" dy="1.15em">${teks}</tspan>`;
    });
  };
});
