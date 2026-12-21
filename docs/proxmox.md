# Menjalankan RI Watch di VM Proxmox

Panduan untuk pengelola VM. Demo GitHub Pages berjalan terpisah dan tetap tersedia saat VM dimatikan.

## Sebelum memasang

Minta pengelola mengonfirmasi tujuan layanan, siapa yang boleh mengaksesnya, kuota sumber daya, jadwal pemeliharaan dan tempat backup. Minta VM Linux khusus beserta alamat privat, port SSH, akun deploy dan sidik jari host SSH. Gunakan autentikasi kunci milik operator. Rotasi kredensial yang pernah dibagikan di chat dan cabut undangan yang bocor.

Sebagai titik awal untuk uji internal, gunakan Ubuntu Server 24.04 LTS amd64, 2 vCPU, RAM 4 GB dan disk 32 GB. Sediakan tambahan RAM bila build Next.js kehabisan memori. Pasang [Docker Engine dan Compose](https://docs.docker.com/engine/install/ubuntu/), Git, curl dan OpenSSL di dalam VM. Akun yang bisa mengelola Docker memiliki kuasa luas atas VM. Hindari memasang aplikasi di host Proxmox atau memasang Docker socket ke dalam container.

Minta pengelola membatasi [akses Tailscale](https://tailscale.com/docs/reference/inviting-vs-sharing) ke VM ini saja. Pertahankan firewall masuk tertutup kecuali SSH dari perangkat operator yang disetujui. Tidak perlu membuka panel Proxmox, port database, atau koneksi masuk dari GitHub Actions.

## Instalasi dengan skrip

Di VM Linux khusus yang sudah memiliki Docker Engine, Compose v2, curl, Bash, OpenSSL dan Git, tinjau revisi sumber lalu jalankan perintah berikut dari akar repo. Untuk paket ZIP, ekstrak ke direktori tetap bernama ri-watch. Pertahankan nama direktori ini agar Compose memakai volume yang sama.

```bash
bash deploy/apply.sh
```

Skrip membangun image, membuat .env lokal jika belum ada, menunggu database, mengimpor data, lalu memeriksa web dan API. Jalankan hanya pada VM yang sudah disetujui. Tidak ada koneksi ke host Proxmox. Gunakan tunnel SSH di bawah melalui alamat Tailscale VM. Untuk instalasi manual, gunakan langkah berikut sebagai alternatif.

## Instalasi awal

Jalankan di VM baru. Periksa revisi dan image sebelum build. Untuk operasi jangka panjang, catat digest image yang sudah diuji dan kunci tag sebelum rilis.

```bash
git clone https://github.com/Vkzapple/ri-watch.git
cd ri-watch
git log -1 --oneline
umask 077
if [ ! -e .env ]; then
  for key in POSTGRES_PASSWORD WRITER_PASSWORD READER_PASSWORD; do
    echo "$key=$(openssl rand -hex 32)"
  done > .env
fi
docker compose config --quiet
docker compose up -d --build
docker compose ps -a
docker compose logs --tail=30 import
```

Tunggu sampai db sehat dan import keluar dengan status 0. Proses import memang hanya berjalan sekali. Semua perintah berikut dijalankan dari direktori repo.

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/health
curl -fsS 'http://127.0.0.1:8090/v1/search?q=Indonesia'
curl -fsS 'http://127.0.0.1:8090/v1/series?code=NY.GDP.MKTP.KD.ZG'
```

Harapkan 204 untuk health dan dua array JSON berisi data. Dari laptop yang diizinkan, ganti placeholder pada perintah berikut dan cocokkan sidik jari SSH dengan pengelola.

```bash
ssh -N -L 8090:127.0.0.1:8090 -p PORT AKUN@ALAMAT_VM
```

Buka http://127.0.0.1:8090 di laptop. Untuk akses bersama, minta pengelola mengatur [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve) ke localhost:8090 dengan kebijakan akses terbatas. Publikasi internet memerlukan persetujuan terpisah, TLS, peninjauan firewall, batas trafik dan pemantauan.

## Backup dan pembaruan

Sebelum perubahan, buat backup dan salin ke lokasi terenkripsi di luar VM. Simpan .env di pengelola rahasia terpisah. Uji pemulihan di VM cadangan dengan versi PostgreSQL dan ekstensi yang sama. Ikuti prosedur restore khusus TimescaleDB, termasuk timescaledb_pre_restore dan timescaledb_post_restore.

```bash
umask 077
docker compose exec -T db pg_dump -U postgres -d riwatch -Fc > "$HOME/riwatch-$(date +%Y%m%d-%H%M%S).dump"
git rev-parse HEAD
git fetch origin main
git diff --stat HEAD origin/main
```

Pulse memperbarui repo dan Pages. VM tidak menerima push otomatis. Untuk edisi data saja, setelah memeriksa diff, jalankan langkah berikut.

```bash
git merge --ff-only origin/main
docker compose run --rm import
docker compose up -d --build --no-deps web
```

Ulangi pemeriksaan health, pencarian dan tabel. Untuk perubahan kode, tinjau migrasi dan bangun ulang layanan terkait. Skrip db/init.sql hanya berlaku pada volume baru. Jika rilis bermasalah, gunakan `git switch --detach SHA_SEBELUM_RILIS` lalu bangun ulang api dan web yang kompatibel dengan skema saat ini. Gunakan `git switch main` untuk kembali ke cabang utama. Rollback kode tidak membatalkan perubahan database. Pulihkan backup ke volume baru jika diperlukan dan pertahankan volume lama sampai hasilnya terverifikasi. Hindari `docker compose down -v` pada layanan yang berisi data.
