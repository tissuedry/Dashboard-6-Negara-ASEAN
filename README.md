# Dashboard 6 Negara ASEAN

> Perbandingan ekonomi, pekerjaan, internet, dan kesehatan di enam negara dengan PDB terbesar di ASEAN (Indonesia, Malaysia, Singapura, Thailand, Vietnam, dan Filipina) tahun 2015-2024, dengan data dari World Bank.

🌐 Demo: https://dashboard-6-negara-asean.vercel.app

## Isi Dashboard

- Chart 1: Peta choropleth — pertumbuhan PDB per tahun (%)
- Chart 2: Bar chart — pengguna internet (% penduduk)
- Chart 3: Line chart — tingkat pengangguran (% angkatan kerja)
- Chart 4: Doughnut chart — pekerja di sektor pertanian, industri, dan jasa (% pekerja)
- Chart 5: Bubble chart — hubungan PDB per kapita, pengguna internet, dan jumlah penduduk
- Chart 6: Line chart — ukuran ekonomi (2019 = 100), harapan hidup, ekspor, atau inflasi

Ada juga cerita pembuka, kartu KPI, tabel angka, dan ringkasan 2015-2024.

### Fitur Interaktif

- **Pilih tahun dan negara**: semua chart, kartu KPI, dan tabel ikut berubah
- **Klik negara** di peta, batang, garis, atau gelembung untuk menyorotnya
- **Bandingkan dua negara**: selisihnya ditulis di kartu KPI dan chart
- **Tooltip** di semua chart
- **Pilihan indikator** di chart 6
- **Mode terang dan gelap**
- **Pintasan keyboard**: spasi untuk putar atau jeda, panah kiri dan kanan untuk ganti tahun

### Animasi

- **Cerita pembuka (scrollytelling)**: 660 titik menyusun peta dan chart saat halaman digulir. Satu titik = satu angka (11 indikator x 6 negara x 10 tahun)
- **Tombol Putar**: menjalankan semua chart dari 2015 sampai 2024, dan berhenti sejenak di 2020
- **Animasi masuk** tiap chart dan angka KPI yang naik dari 0 saat pertama terlihat

## Arti Warna

| Warna               | Arti                                                |
| ------------------- | --------------------------------------------------- |
| Merah               | Ekonomi menyusut (pertumbuhan PDB)                  |
| Hijau kebiruan      | Ekonomi tumbuh (pertumbuhan PDB)                    |
| Biru                | Negara yang disorot                                 |
| Emas                | Negara pembanding, atau yang sedang ditunjuk kursor |
| Abu-abu             | Negara lain                                         |
| Hijau, emas, biru   | Pertanian, industri, jasa (hanya di donat)          |

## Sumber Data

- Nama dataset: World Development Indicators (World Bank)
- URL sumber: https://data.worldbank.org
- Cakupan: 6 negara, tahun 2015-2024 (60 baris, 11 variabel)
- Cara ambil: langsung dari API World Bank saat halaman dibuka (`js/ambil-api.js`). Kalau API bermasalah, dashboard memakai data cadangan di `js/data.js`
- Data dalam bentuk CSV: [data/dataset-asean.csv](data/dataset-asean.csv)

| Data                     | Dipakai di chart   | Link sumber                                                                 |
| ------------------------ | ------------------ | --------------------------------------------------------------------------- |
| Pertumbuhan PDB          | Chart 1, Chart 6   | [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) |
| Pengguna internet        | Chart 2, Chart 5   | [IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS)       |
| Pengangguran             | Chart 3            | [SL.UEM.TOTL.ZS](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS)       |
| Pekerja sektor pertanian | Chart 4            | [SL.AGR.EMPL.ZS](https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS)       |
| Pekerja sektor industri  | Chart 4            | [SL.IND.EMPL.ZS](https://data.worldbank.org/indicator/SL.IND.EMPL.ZS)       |
| Pekerja sektor jasa      | Chart 4            | [SL.SRV.EMPL.ZS](https://data.worldbank.org/indicator/SL.SRV.EMPL.ZS)       |
| PDB per kapita           | Chart 5            | [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD)       |
| Jumlah penduduk          | Chart 5            | [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL)             |
| Angka harapan hidup      | Chart 6            | [SP.DYN.LE00.IN](https://data.worldbank.org/indicator/SP.DYN.LE00.IN)       |
| Ekspor barang dan jasa   | Chart 6            | [NE.EXP.GNFS.ZS](https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS)       |
| Inflasi harga konsumen   | Chart 6            | [FP.CPI.TOTL.ZG](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG)       |

### Catatan Data

- **Ukuran ekonomi** dihitung sendiri dari pertumbuhan PDB tiap tahun (2019 = 100), bukan diambil dari World Bank
- **Pengangguran dan sektor pekerjaan** adalah estimasi model ILO, jadi bisa berbeda dari angka resmi seperti BPS
- **Internet Filipina** turun dari 77,87% (2023) ke 67,26% (2024). Sumber datanya berbeda antartahun, jadi belum tentu penggunanya berkurang
- **Pertanian Vietnam** melonjak ke 33,46% pada 2022, sedangkan [statistik resmi Vietnam](https://theinvestor.vn/news/vietnam-q4-unemployment-rises-to-232-d3103.amp) mencatat 27,5%

Penjelasan lebih lengkap ada di "Catatan data" di bagian bawah dashboard.

## Cara Jalankan di Lokal

Buka `index.html` langsung di browser, atau pakai Live Server di VS Code.

## Teknologi

- Chart.js 4.4.1 (visualisasi)
- SVG (peta)
- HTML + CSS + JavaScript
- Vercel (deployment)

## Referensi

- Batas negara pada peta: [Natural Earth](https://www.naturalearthdata.com)
- Inspirasi teknik: [Atlas of Global Development](https://data360.worldbank.org/en/atlas/), [Gapminder Tools](https://www.gapminder.org/tools/), [Our World in Data](https://ourworldindata.org), dan [Lowy Institute Asia Power Index](https://power.lowyinstitute.org/)

## Anggota

Kelompok 9, Visualisasi Data (CAK4XBB3), kelas BS1IF-47-GAB02, Telkom University

- Ghanif Hadiyana Akbar (103012300018)
- Muhammad Ahsan Raziq Sulthany (103012430067)
- Arif Rahmatiana (103012300446)
- Fadhil Abithyasa Effendi (103012330370)
- Moh Fadly Ahmad Sehabudin (103012430069)
