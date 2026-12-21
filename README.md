# RI Watch

[**Buka RI Watch**](https://vkzapple.github.io/ri-watch/) · [Edisi data](web/lib/snapshot.json) · [Riwayat pembaruan](https://github.com/Vkzapple/ri-watch/actions/workflows/pulse.yml)

Saat pertumbuhan ekonomi Indonesia diberitakan, angka yang paling sering muncul adalah PDB. Bagaimana dengan pengeluaran rumah tangga? Apakah ekspor ikut naik? RI Watch menempatkan angka-angka itu berdampingan dengan liputan politik dalam negeri dan berita Indonesia di media asing.

[![Halaman utama RI Watch dengan analisis ekonomi, sorotan media asing, dan pembanding negara](docs/ri-watch.png)](https://vkzapple.github.io/ri-watch/)

## Membaca satu edisi

Pilih **ID** atau **EN** di kanan atas. Browser menyimpan pilihan bahasa. Analisis dan antarmuka tersedia dalam dua bahasa. Judul dari media luar tetap mengikuti versi penerbit.

Buka **Data ekonomi**, pilih **Konsumsi rumah tangga**, lalu ganti negara pembanding. Pilih grafik garis atau batang. Tekan **Putar** untuk mengikuti perubahan tiap tahun, pilih nama negara untuk menyembunyikan serinya, atau arahkan penunjuk ke titik data. **Unduh PNG** menyimpan grafik saat ini. Grafik menggunakan Chart.js dan mengikuti preferensi pengurangan gerak pada perangkat. Tampilan tabel dan unduhan CSV mengikuti periode yang dipilih. Untuk mencari liputan, buka **Politik** atau **Media asing**, lalu ketik nama media atau potongan judul.

Enam seri tahunan berasal dari [World Development Indicators](https://databank.worldbank.org/source/world-development-indicators). Cakupannya Indonesia, Malaysia, Filipina, Thailand, dan Vietnam sejak 2000. Angka pengangguran memakai estimasi model ILO dan dapat berbeda dari publikasi statistik nasional. [Daftar kode dan definisi indikator](web/lib/data.ts) memuat acuan grafik.

Sumber ekonomi 2026 untuk halaman utama mencakup [PDB triwulan III](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2824126.aspx) dan [inflasi November](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2826226.aspx). Grafik perbandingan antarnegara memakai tahun penuh yang tersedia dari Bank Dunia.

[Belanja MBG](https://vkzapple.github.io/ri-watch/#watch-meals) menggunakan total kumulatif dari APBN KiTa. Saat rilis baru terbit, perbarui `web/lib/meals.ts` dalam miliar rupiah, tautan laporan dan tanggal batas di panel. Selisih dua total berurutan mencakup pembulatan dan kemungkinan revisi. Rata-rata harian menggunakan seluruh hari kalender.

Pulse menelusuri Google News dalam jendela 14 hari. Pencarian khusus menelusuri liputan Tempo tentang pemerintahan Prabowo dan rilis Sekretariat Negara. Rubrik politik membatasi tiap domain penerbit hingga empat judul. Liputan Tempo masuk ke Politik Indonesia bersama media lain. Filter **Rilis resmi** menampilkan sumber pemerintah. Setiap rubrik menampilkan hingga 24 judul berbeda dari [domain terpilih](pulse/press.py). Tanggal di situs mengikuti WIB. Rilis pemerintah diberi penanda. Redaksi asal memegang hak atas artikel masing-masing. Urutan hasil pencarian dan pilihan media memengaruhi isi edisi, sehingga jumlah judul tidak bisa dipakai untuk menaksir opini publik.

## Pantau Pemerintah

[Buka rubrik pengawasan](https://vkzapple.github.io/ri-watch/#watch). Di tiap rubrik, angka disertai periode dan tautan publikasi. Sasaran RPJMN dipisahkan dari janji kampanye. Data APBN, MBG, kemerdekaan pers dan penanganan perkara merupakan catatan bertanggal di [watch.ts](web/lib/watch.ts). Perbarui angka beserta sumber dan periode ketika ada rilis baru.

[Pulse](pulse/watch.py) memilih hingga delapan judul terkait per topik dalam negeri dengan kata kunci. Pers asing memakai umpan internasional. Jika pencarian tambahan tidak menghasilkan judul, edisi sebelumnya tetap tampil dengan tanggal publikasinya. Pencarian bukan penilaian atas kebenaran suatu berita. Periksa dokumen primer sebelum mengutip.

Setiap enam jam, Pulse juga memeriksa [seri indikator Indonesia](pulse/context_data.py). Grafik kecil membandingkan dua observasi terakhir yang tersedia. Jarak antarobservasi dapat melebihi satu tahun. Tanggal rilis basis data dan tahun pengamatan ditampilkan terpisah. Perubahan indikator nasional tidak cukup untuk mengukur dampak satu kebijakan.

[Angka kemiskinan](https://vkzapple.github.io/ri-watch/#watch-poverty) mengikuti penjelasan [BPS dan Bank Dunia](https://www.worldbank.org/en/news/statement/2026/09/09/joint-statement-bps-wb-on-indonesia-poverty-figures). Periksa ambang, tahun, serta satuan sebelum membandingkan angka. Desil kesejahteraan mengurutkan keluarga untuk penargetan bantuan.

## Foto

Foto arsip di halaman utama berasal dari Wikimedia Commons. Setiap gambar ditautkan ke berkas asli. Versi web diperkecil dan dikonversi ke WebP dengan lisensi [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

- [SCBD Jakarta](https://commons.wikimedia.org/wiki/File:SCBD_Jakarta.jpg) oleh Rantemario
- [Pasar Raya Padang](https://commons.wikimedia.org/wiki/File:Suasana_Pasar_Raya_Padang.jpg) oleh Undeka 11
- [Kompleks DPR dan MPR](https://commons.wikimedia.org/wiki/File:DPR-MPR_building_complex.jpg) oleh Puspita Nasution
- [Tanjung Priok, 2006](https://commons.wikimedia.org/wiki/File:Tanjung_Priok_container_terminal_2006.jpg) oleh Niels Johannes

## Menjalankan situs

Gunakan Node.js 24 dan Python 3.11 atau lebih baru. Snapshot sudah ada di repo.

```sh
cd web
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Jalankan `npm run build` untuk menghasilkan situs statis di `web/out`. Font disajikan dari build lokal.

Dari akar repo, jalankan `python pulse/update.py` untuk mengambil edisi baru. Periksa `git diff --stat` sebelum menyimpan hasilnya. Pengambilan yang gagal membiarkan snapshot lama tetap utuh.

## Dua cara penyajian

| Komponen | GitHub Pages | VM dengan Docker Compose |
| --- | --- | --- |
| Next.js dan TypeScript | Ekspor statis | Ekspor statis melalui Nginx |
| Pencarian judul | Edisi yang sedang dibaca | Edisi saat ini dan arsip yang pernah diimpor |
| Data | Snapshot JSON dari Python | Snapshot, PostgreSQL 17, TimescaleDB dan pgvector |
| Pembaruan | GitHub Actions | Impor dan build ulang oleh operator |

[Petunjuk VM Proxmox](docs/proxmox.md) mencakup instalasi, akses privat, backup dan rollback. API Go menyediakan tiga rute baca.

| Permintaan | Hasil |
| --- | --- |
| `GET /health` | HTTP 204 saat database merespons |
| `GET /v1/series?code=NY.GDP.MKTP.KD.ZG` | Observasi PDB per negara dan tahun |
| `GET /v1/search?q=Indonesia` | Hingga 20 judul dengan kemiripan kata tertinggi |

TimescaleDB menyimpan satu observasi per tahun, negara dan indikator. Impor berikutnya mengganti nilai yang direvisi. Untuk pencarian, Go memetakan kata ke 256 posisi dengan feature hashing. pgvector membandingkan vektor lewat jarak kosinus. Kata berbeda dapat berbagi posisi. Pencarian ini tidak menerjemahkan kata atau mengenali sinonim.

## Operasi dan pengujian

[Pulse](.github/workflows/pulse.yml) memeriksa sumber pukul 01.23, 07.23, 13.23 dan 19.23 WIB. Eksekusi terjadwal bisa terlambat. Hanya perubahan snapshot yang menghasilkan commit otomatis. Artikel pembuka memakai naskah tetap dengan angka dari tahun terakhir yang tersedia bersama.

```sh
python -m unittest discover -s pulse
node --test web/meals.test.mjs
(cd api && go test ./...)
(cd web && npm ci && npm run build)
```

Tes API memerlukan Go 1.27. [Tes integrasi](.github/workflows/database.yml) menjalankan Compose, mengimpor edisi yang sama dua kali dan memeriksa respons API. Untuk koreksi data, sertakan indikator, negara, tahun, dan tautan sumber di [Issues](https://github.com/Vkzapple/ri-watch/issues). Laporan kerentanan mengikuti [panduan keamanan](SECURITY.md).
