# Keamanan RI Watch

Laporkan masalah secara privat melalui GitHub Security Advisories jika tersedia. Jangan sertakan token, isi .env, atau data pribadi dalam issue publik.

Situs statis hanya memuat data yang boleh diterbitkan. Anggap seluruh judul dan tautan sebagai masukan eksternal. Jangan mengambil HTML dari URL artikel di server. Batasi koneksi keluar kolektor ke API yang tercantum dalam kode.

Gunakan sandi berbeda untuk setiap peran Postgres. Jangan buka port database ke internet. Jalankan Compose di mesin tepercaya dan pasang TLS serta pembatasan trafik sebelum membuka API ke publik. Untuk memutar kredensial, ubah sandi peran di database dan perbarui rahasia layanan. Mengganti .env saja tidak mengubah volume yang sudah ada.
