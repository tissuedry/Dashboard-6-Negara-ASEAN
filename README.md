# Dashboard 6 Negara ASEAN

> Perbandingan ekonomi, kerja, dan internet di Indonesia, Malaysia, Singapura, Thailand, Vietnam, dan Filipina tahun 2015-2024, dengan data dari World Bank.

🌐 Demo: https://dashboard-6-negara-asean.vercel.app

## Isi Dashboard

- Chart 1: Peta choropleth — pertumbuhan PDB per tahun (%)
- Chart 2: Bar chart — pengguna internet (% penduduk)
- Chart 3: Line chart — tingkat pengangguran (% angkatan kerja)
- Chart 4: Doughnut chart — pekerja di sektor pertanian, industri, dan jasa (% pekerja)
- Chart 5: Bubble chart — hubungan PDB per kapita, pengguna internet, dan jumlah penduduk
- Fitur interaktif: tooltip, slider tahun, dropdown sorot negara, klik negara di peta
- Animasi: tombol Putar menggerakkan semua chart dari tahun 2015 sampai 2024

## Sumber Data

- Nama dataset: World Development Indicators (World Bank)
- URL sumber: https://data.worldbank.org
- Cakupan: 6 negara, tahun 2015-2024 (60 baris, 8 variabel)
- Cara ambil: langsung dari API World Bank (https://api.worldbank.org/v2) saat halaman dibuka, lihat `js/ambil-api.js`
- Data cadangan kalau API tidak tersedia: `js/data.js`, juga dalam bentuk CSV di [data/dataset-asean.csv](data/dataset-asean.csv)

| Data | Dipakai di chart | Link sumber |
|---|---|---|
| Pertumbuhan PDB | Peta | [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) |
| Pengguna internet | Bar, Bubble | [IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS) |
| Pengangguran | Line | [SL.UEM.TOTL.ZS](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS) |
| Pekerja sektor pertanian | Doughnut | [SL.AGR.EMPL.ZS](https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS) |
| Pekerja sektor industri | Doughnut | [SL.IND.EMPL.ZS](https://data.worldbank.org/indicator/SL.IND.EMPL.ZS) |
| Pekerja sektor jasa | Doughnut | [SL.SRV.EMPL.ZS](https://data.worldbank.org/indicator/SL.SRV.EMPL.ZS) |
| PDB per kapita | Bubble | [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) |
| Jumlah penduduk | Bubble | [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL) |

Batas negara pada peta: Natural Earth, https://www.naturalearthdata.com

## Cara Jalankan di Lokal

Buka `index.html` langsung di browser, atau pakai Live Server di VS Code:

1. Klik kanan `index.html`, pilih **Open with Live Server**
2. Buka http://127.0.0.1:5500

## Teknologi

- Chart.js (visualisasi)
- SVG (peta)
- HTML + CSS + JavaScript
- Vercel (deployment)

## Anggota

Kelompok 9, Visualisasi Data (CAK4XBB3), kelas BS1IF-47-GAB02, Telkom University

- Ghanif Hadiyana Akbar (103012300018)
- Muhammad Ahsan Raziq Sulthany (103012430067)
- Arif Rahmatiana (103012300446)
- Fadhil Abithyasa Effendi (103012330370)
- Moh Fadly Ahmad Sehabudin (103012430069)
