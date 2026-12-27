# Dashboard Ekonomi ASEAN

> Perbandingan Indonesia dengan lima negara ASEAN tahun 2015 sampai 2024, dengan data dari World Bank.

🌐 Demo: https://[nama-kelompok].vercel.app

## Isi Dashboard

- Chart 1: Peta, pertumbuhan PDB per tahun
- Chart 2: Batang, persen penduduk pengguna internet
- Chart 3: Garis, tingkat pengangguran
- Chart 4: Donat, pekerja per sektor (pertanian, industri, jasa)
- Chart 5: Gelembung, PDB per kapita, pengguna internet, dan jumlah penduduk
- Fitur interaktif: tooltip, slider tahun, pilihan sorot negara, klik negara di peta
- Animasi: tombol Putar menggerakkan kelima chart dari 2015 sampai 2024

## Sumber Data

- Nama dataset: World Development Indicators, World Bank
- URL sumber: https://data.worldbank.org
- Kode indikator: NY.GDP.MKTP.KD.ZG, IT.NET.USER.ZS, SL.UEM.TOTL.ZS, SL.AGR.EMPL.ZS, SL.IND.EMPL.ZS, SL.SRV.EMPL.ZS, NY.GDP.PCAP.CD, SP.POP.TOTL
- Batas negara di peta: Natural Earth, https://www.naturalearthdata.com

## Cara Jalankan di Lokal

Buka `index.html` langsung di browser, atau pakai Live Server di VS Code. Perlu internet untuk memuat Chart.js dan font.

## Struktur Folder

| Path | Isi | Pemilik |
|---|---|---|
| `charts/1-peta.js` | Peta pertumbuhan ekonomi | [Nama 1] |
| `charts/2-internet.js` | Balapan batang internet | [Nama 2] |
| `charts/3-pengangguran.js` | Garis pengangguran | [Nama 3] |
| `charts/4-sektor.js` | Donat sektor kerja | [Nama 4] |
| `charts/5-gelembung.js` | Gelembung | [Nama 5] |
| `index.html`, `style.css`, `app.js`, `js/` | Kerangka, tampilan, kontrol, data | Ketua |

## Teknologi

- Chart.js (visualisasi)
- SVG (peta)
- HTML + CSS + JavaScript
- Vercel (deployment)

## Anggota

- [Nama 1] (NIM)
- [Nama 2] (NIM)
- [Nama 3] (NIM)
- [Nama 4] (NIM)
- [Nama 5] (NIM)
