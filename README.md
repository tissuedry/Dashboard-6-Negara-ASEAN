# Dashboard 6 Negara ASEAN

> Perbandingan ekonomi, kerja, internet, dan kesehatan di enam negara dengan PDB terbesar di ASEAN (Indonesia, Malaysia, Singapura, Thailand, Vietnam, dan Filipina) tahun 2015-2024, dengan data dari World Bank.

🌐 Demo: https://dashboard-6-negara-asean.vercel.app

## Isi Dashboard

- Chart 1: Peta choropleth — pertumbuhan PDB per tahun (%)
- Chart 2: Bar chart — pengguna internet (% penduduk)
- Chart 3: Line chart — tingkat pengangguran (% angkatan kerja)
- Chart 4: Doughnut chart — pekerja di sektor pertanian, industri, dan jasa (% pekerja)
- Chart 5: Bubble chart — hubungan PDB per kapita, pengguna internet, dan jumlah penduduk
- Chart 6: Line chart dengan pilihan indikator — ukuran ekonomi (2019 = 100), angka harapan hidup (tahun), ekspor (% PDB), dan inflasi (% per tahun)
- Kartu KPI: pertumbuhan PDB, pengguna internet, pengangguran, dan PDB per kapita negara yang disorot
- Tabel angka: semua indikator untuk tahun yang sedang dipilih, termasuk porsi pekerja tiap sektor
- Cerita pembuka: lima layar sebelum dashboard, yaitu peta 2015 sampai 2020, negara yang jatuh paling dalam, ekonomi yang belum pulih, harapan hidup, dan peta 2024. Dashboard juga terbuka di 2024, jadi tahunnya tidak meloncat
- Penutup: ringkasan 2015-2024, yaitu kapan ekonomi terakhir pulih, harapan hidup siapa yang masih di bawah 2019, dan pergeseran pekerja pertanian terbesar. Merangkum seluruh periode, jadi tidak ikut berubah saat slider digeser

## Fitur Interaktif

- **Cerita yang digulir (scrollytelling)**: 660 titik menyusun peta dan chart seiring halaman digulir. Satu titik = satu angka (11 indikator x 6 negara x 10 tahun). Tiap titik bisa ditunjuk atau disentuh untuk dibaca. Ceritanya hanya lima layar supaya muat dalam presentasi 10 menit. Clicker presentasi (Page Up dan Page Down) berpindah tepat satu layar
- **Langsung ke dashboard**: tautan di halaman pembuka untuk melewati ceritanya
- **Slider tahun dan dropdown negara**: semua chart, kartu KPI, kalimat insight, dan tabel ikut berubah bersamaan
- **Tahun kunci**: tombol 2019 (sebelum pandemi), 2020 (pandemi), dan 2024 (data terbaru) di sebelah slider, tampil di layar lebar
- **Klik untuk menyorot negara**: klik negara di peta, batang, garis, atau gelembung
- **Sorotan terhubung**: menunjuk satu negara dengan mouse di satu chart ikut menebalkannya di chart lain, jadi bisa dibandingkan dengan negara yang sedang disorot
- **Bandingkan dua negara**: pilih negara kedua di menu sebelah negara yang disorot. Pembandingnya tetap tampil sampai dihapus, jadi bisa dipakai di HP dan saat presentasi. Kartu KPI menulis jaraknya, misalnya "11,37 poin persen di bawah Vietnam 84,15%", kalimat insight di keenam chart langsung membandingkan keduanya, garis pembandingnya putus-putus dengan selisih yang ditulis di sebelah nama negara, gelembung menampilkan kedua jejaknya, dan donat menambah kolom angka negara kedua. Kalau negara pembandingnya diklik, keduanya bertukar tempat
- **Bandingkan sekilas dengan mouse**: tunjuk negara lain, lalu selisihnya dengan negara yang disorot tertulis di tooltip. Di gelembung yang ditulis adalah kelipatan PDB per orangnya
- **Tahun terhubung**: menunjuk satu tahun di chart garis menandai tahun yang sama di chart garis lain dan di jejak gelembung
- **Tooltip**: semua chart. Di chart garis, tooltip menampilkan keenam negara pada tahun yang ditunjuk. Di donat, tooltip menulis peringkat porsinya di antara enam negara. Tooltip peta juga bisa dibuka dengan sentuhan dan keyboard (Tab, lalu Enter untuk menyorot, Esc untuk menutup)
- **Pilihan indikator di chart 6**: ukuran ekonomi, harapan hidup, ekspor, atau inflasi tampil bergantian karena satuannya berbeda. Judul chartnya ikut berganti
- **Kecepatan putar**: 1×, 2×, atau 0,5×
- **Bilah tombol yang ringkas di HP**: saat menggulir ke bawah, baris pilihan negara disembunyikan supaya chartnya lega, dan muncul lagi begitu digulir ke atas
- **Pintasan keyboard**: spasi untuk putar atau jeda, panah kiri dan kanan untuk ganti tahun
- **Tabel bisa diurutkan** dengan klik judul kolom
- **Perubahan dari tahun sebelumnya** di kartu KPI: "poin persen" untuk indikator persen, "%" untuk PDB per kapita. Pengangguran yang naik ditulis "Memburuk", dan perubahan di bawah 0,1 poin persen ditulis "Hampir sama"
- **Insight pendek per chart**, paling banyak 20 kata, yang menjawab pertanyaan di judul chartnya. Angka, peringkat, dan nama negaranya dihitung dari data di `js/kpi-insight.js` setiap kali tahun atau negaranya berganti. Satu-satunya angka yang ditulis tetap adalah statistik resmi pertanian Vietnam 2022 (27,5%), karena tidak ada di World Bank
- **Catatan data** di bagian bawah halaman: penjelasan dan tautan sumber untuk angka yang tampak janggal. Tulisan "lihat Catatan data" di kartu KPI dan kalimat insight adalah tautan yang langsung membukanya

## Animasi

- **Peta pembuka yang berjalan**: tahunnya bergerak sendiri dari 2015 sampai 2020, jadi keenam negara terlihat biru dulu, lalu lima di antaranya berubah merah. Titik yang berwarna di bawah peta ikut bergeser, karena titik itulah angka yang sedang mewarnai petanya
- **Titik beterbangan**: setiap langkah cerita, 660 titik terbang ke susunan baru dengan kecepatan berbeda-beda, lihat `js/cerita.js`
- **Tombol Putar/Jeda**: menggerakkan semua chart dari tahun 2015 sampai 2024, dan berhenti sejenak di 2020 karena di situ pesan utamanya. Selama berhenti, peta menulis "5 dari 6 ekonomi menyusut" dan chart garis menulis berapa negara yang angkanya naik atau turun
- **Animasi muncul**: tiap bagian dashboard muncul bergantian dengan CSS `@keyframes` saat pertama sampai di layar
- **Animasi masuk tiap chart**: batang tumbuh, garis terlukis, donat terbuka, dan gelembung membesar saat chart pertama kali terlihat di layar
- **Jejak gelembung**: garis di belakang gelembung menunjukkan perjalanan negara itu sejak 2015. Tahun awalnya ditulis di pangkal jejak, dan tahun yang sedang tampil ditulis besar di latar
- **Tahun pulih di chart 6**: lingkaran kecil muncul di tiap garis pada tahun ekonominya kembali ke ukuran 2019, lengkap dengan nama negaranya. Daerah berlatar di bawah 100 berarti belum sebesar 2019, sama seperti di cerita
- **Selisih dua negara**: kalau pembandingnya dipilih, garis tegak di antara kedua negara memanjang atau memendek mengikuti tahunnya. Angkanya ditulis di kolom nama negara, jadi tidak menimpa garis
- **Ganti indikator di chart 6**: garisnya bergeser dari bentuk lama ke bentuk baru, jadi negara yang sama tetap bisa diikuti mata
- **Angka KPI bergeser halus**: naik dari 0 satu kali saat pertama terlihat, setelah itu bergeser dari angka lama ke angka baru
- Kalau pengaturan "kurangi gerakan" (`prefers-reduced-motion`) aktif di perangkat, hasil akhir langsung tampil dan Putar melompat per tahun
- Chart yang jauh di luar layar tidak digambar, supaya gerakan chart yang terlihat tetap mulus

## Arti Warna

| Warna             | Arti                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Merah             | Ekonomi menyusut (hanya untuk pertumbuhan PDB)                                                               |
| Biru              | Ekonomi tumbuh (hanya untuk pertumbuhan PDB)                                                                 |
| Biru sangat tua   | Teks, tombol, garis pemisah, dan latar penutup. Bukan warna data                                             |
| Hitam             | Negara yang disorot                                                                                          |
| Abu-abu           | Negara lain. Abu-abu tua = negara pembanding (garisnya putus-putus), atau negara yang sedang ditunjuk kursor |
| Hijau, oker, ungu | Pertanian, industri, jasa (hanya di donat)                                                                   |
| Gading            | Latar halaman, supaya terasa seperti koran dan tidak menyilaukan                                             |

Di peta cerita, yang menunjukkan nilai adalah warna negaranya. Titik di bawahnya disusun dalam enam blok yang sama besar, karena tiap negara punya jumlah angka yang sama: 11 indikator (baris) x 10 tahun (kolom) = 110. Singapura digambar sebagai lingkaran kecil, sama seperti di peta dashboard.

## Catatan Data

- **Kenapa enam negara ini**: keenamnya punya [PDB terbesar](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) di ASEAN setiap tahun dari 2015 sampai 2024. ASEAN sendiri beranggotakan [11 negara](https://seads.adb.org/news/timor-leste-joins-asean) sejak Oktober 2025
- **Tumbuh belum tentu pulih**: ekonomi disebut pulih kalau ukurannya sudah kembali ke tingkat 2019. Ukurannya dihitung dengan merangkai pertumbuhan PDB tiap tahun (2019 = 100). Pada 2021, Malaysia (98), Filipina (96), dan Thailand (95) sudah tumbuh lagi tetapi masih di bawah 100. Thailand baru melewatinya pada 2023. Angkanya dihitung sendiri oleh `hitungUkuran()` di `js/kpi-insight.js`, bukan diambil dari World Bank
- **Internet Filipina** turun dari 77,87% (2023) ke 67,26% (2024). Menurut [catatan World Bank](https://api.worldbank.org/v2/country/PHL/indicator/IT.NET.USER.ZS?format=json&date=2019:2024&footnote=y), angka 2023 adalah estimasi ITU. Angka 2022 (75,21%) bukan estimasi ITU, melainkan dari kementerian TIK Filipina (DICT), dan tetap lebih tinggi daripada 2024. Angka 2024 hampir sama dengan [survei nasional NICTHS 2024](https://newsbytes.ph/2025/07/23/ph-internet-access-usage-soared-in-2024-govt-survey/), yaitu 67,3% penduduk berumur 10 tahun ke atas. Karena sumbernya berganti-ganti, penurunan ini belum tentu berarti penggunanya berkurang
- **Pertanian Vietnam** melonjak ke 33,46% pada 2022, di antara 29,03% (2021) dan 26,98% (2023). [Statistik resmi Vietnam](https://theinvestor.vn/news/vietnam-q4-unemployment-rises-to-232-d3103.amp) mencatat 27,5% untuk 2022. Pada 2021 dan 2023 kedua sumber hampir sama ([laporan survei tenaga kerja 2023](https://www.nso.gov.vn/en/default/2025/03/report-on-labour-force-survey-2023/)), jadi lonjakan itu kemungkinan berasal dari cara hitungnya
- **Pengangguran dan sektor pekerjaan** adalah estimasi model ILO, bisa berbeda dari angka resmi tiap negara. Contohnya Indonesia pada 2020: ILO memberi 4,26%, sedangkan [BPS mencatat 7,07%](https://www.bps.go.id/id/pressrelease/2020/11/05/1673/agustus-2020--tingkat-pengangguran-terbuka--tpt--sebesar-7-07-persen.html) (Agustus 2020). Jumlah tiga sektor bisa 99,99% atau 100,01% karena pembulatan
- **Yang ditunjukkan adalah apa yang terjadi, bukan penyebabnya.** Kata "pandemi" hanya menandai tahunnya
- **Harapan hidup** adalah rata-rata umur kalau tingkat kematian pada tahun itu berlaku seumur hidup, bukan ramalan umur bayi
- **Ekspor** adalah porsi terhadap PDB dan memakai skala log, karena angka Singapura 8 sampai 10 kali Indonesia
- **PDB per kapita** memakai dolar harga berlaku, jadi ikut dipengaruhi harga dan kurs
- **Luas gelembung** sebanding dengan jumlah penduduk di semua ukuran layar, jadi tidak ada gelembung yang diperbesar. Negara yang disorot digambar paling atas, dan gelembung kecil yang tertutup olehnya terlihat menembus
- **Sumbu yang tidak mulai dari 0**: ukuran ekonomi (88 di cerita, 74 di chart 6), harapan hidup (64 tahun), ekspor (14%, skala log), dan pengguna internet di chart gelembung (15%). Di chart itu yang dibaca posisi garis atau gelembungnya, bukan panjangnya. Penjelasannya ada di "Catatan data" pada halaman. Chart batang tetap mulai dari 0

Angka yang tampak janggal di atas dicek pada 28 Desember 2026.

## Sumber Data

- Nama dataset: World Development Indicators (World Bank)
- URL sumber: https://data.worldbank.org
- Cakupan: 6 negara, tahun 2015-2024 (60 baris, 11 variabel)
- Cara ambil: langsung dari API World Bank (https://api.worldbank.org/v2) saat halaman dibuka, lihat `js/ambil-api.js`. Harapan hidup, ekspor, dan inflasi diambil terpisah, jadi kalau gagal data lainnya tidak terganggu
- Data cadangan kalau API tidak tersedia: `js/data.js`, juga dalam bentuk CSV di [data/dataset-asean.csv](data/dataset-asean.csv). Diambil dari API pada 28 Desember 2026 dan disimpan 5 desimal, supaya setelah dibulatkan angkanya sama dengan angka langsung dari API. Ukuran ekonomi tidak ada di CSV, karena dihitung dari pertumbuhan PDB

| Data                     | Dipakai di chart                                      | Link sumber                                                                 |
| ------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------- |
| Pertumbuhan PDB          | Peta, Line (chart 6, dihitung menjadi ukuran ekonomi) | [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) |
| Pengguna internet        | Bar, Bubble                                           | [IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS)       |
| Pengangguran             | Line                                                  | [SL.UEM.TOTL.ZS](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS)       |
| Pekerja sektor pertanian | Doughnut                                              | [SL.AGR.EMPL.ZS](https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS)       |
| Pekerja sektor industri  | Doughnut                                              | [SL.IND.EMPL.ZS](https://data.worldbank.org/indicator/SL.IND.EMPL.ZS)       |
| Pekerja sektor jasa      | Doughnut                                              | [SL.SRV.EMPL.ZS](https://data.worldbank.org/indicator/SL.SRV.EMPL.ZS)       |
| PDB per kapita           | Bubble                                                | [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD)       |
| Jumlah penduduk          | Bubble                                                | [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL)             |
| Angka harapan hidup      | Line (chart 6)                                        | [SP.DYN.LE00.IN](https://data.worldbank.org/indicator/SP.DYN.LE00.IN)       |
| Ekspor barang dan jasa   | Line (chart 6)                                        | [NE.EXP.GNFS.ZS](https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS)       |
| Inflasi harga konsumen   | Line (chart 6)                                        | [FP.CPI.TOTL.ZG](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG)       |

Batas negara pada peta: Natural Earth, https://www.naturalearthdata.com

Inspirasi teknik: scrollytelling dan "satu titik = satu angka" dipelajari dari [Atlas of Global Development, World Bank](https://data360.worldbank.org/en/atlas/). Tahun besar di latar dan tahun awal di pangkal jejak gelembung dipelajari dari [Gapminder Tools](https://www.gapminder.org/tools/). Menandai semua garis pada tahun yang ditunjuk dipelajari dari [Our World in Data](https://ourworldindata.org). Dua menu negara berdampingan ("A vs B") dipelajari dari [Lowy Institute Asia Power Index](https://power.lowyinstitute.org/). Kode, desain, dan isi ceritanya tidak disalin dari sana.

## Cara Jalankan di Lokal

Buka `index.html` langsung di browser, atau pakai Live Server di VS Code:

1. Klik kanan `index.html`, pilih **Open with Live Server**
2. Buka http://127.0.0.1:5500

## Teknologi

- Chart.js 4.4.1 (visualisasi), diambil dari cdnjs dengan `integrity`, jadi browser menolaknya kalau isinya pernah diubah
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
