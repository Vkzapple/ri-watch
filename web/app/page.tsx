"use client";
import { useState, useRef } from "react";
import { articles, edition, shortDate, series, pct, source } from "../lib/data";
import { Press, Headline, Desk } from "./Press";
import { Archive } from "./Archive";
import Skyline from "./Skyline";
import Explorer, { Strip } from "./Explorer";

export default function Home() {
  const [index, setIndex] = useState(0),
    [desk, setDesk] = useState<Desk>("world");
  const dialog = useRef<HTMLDialogElement>(null);
  const pick = (i: number) => {
    setIndex(i);
    document.getElementById("ekonomi")?.scrollIntoView();
  };
  const open = (k: Desk) => {
    setDesk(k);
    document.getElementById("pers")?.scrollIntoView();
  };
  const year = Object.keys(series(0).IDN)
    .filter((t) => [3, 4, 5].every((i) => series(i).IDN[t] != null))
    .at(-1)!;
  const at = (i: number, offset = 0) => pct(series(i).IDN[+year + offset]);
  const top = articles.world
    .filter((a, i, rows) => rows.findIndex((x) => x.host === a.host) === i)
    .slice(0, 3);
  return (
    <>
      <header>
        <div className="bar">
          <a className="logo" href="#">
            RI<span>Watch</span>
          </a>
          <nav>
            <a href="#utama">Utama</a>
            <a href="#ekonomi">Ekonomi</a>
            <button onClick={() => open("policy")}>Politik</button>
            <button onClick={() => open("world")}>Media asing</button>
            <a href="#metode">Metode</a>
          </nav>
          <button
            className="search"
            aria-label="Cari liputan"
            onClick={() => {
              document.getElementById("search")?.focus();
              document.getElementById("pers")?.scrollIntoView();
            }}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
        </div>
      </header>
      <main id="utama">
        <Strip choose={pick} />
        <div className="cover">
          <article>
            <small className="kicker">
              Analisis ekonomi &nbsp; / &nbsp; {year}
            </small>
            <h1>Apa yang mendorong ekonomi RI tumbuh {at(0)}?</h1>
            <p>
              Konsumsi rumah tangga tumbuh {at(3)}, sementara ekspor tumbuh{" "}
              {at(5)}. Mengapa laju yang lebih tinggi belum tentu berarti
              sumbangan yang lebih besar?
            </p>
            <button
              className="read"
              onClick={() => dialog.current?.showModal()}
            >
              Baca analisis <span>→</span>
            </button>
          </article>
          <Skyline />
          <aside>
            <h2>Sorotan dunia</h2>
            {top.map((item) => (
              <Headline item={item} key={item.url} />
            ))}
            <button onClick={() => open("world")}>Semua liputan asing →</button>
          </aside>
        </div>
        <Explorer index={index} setIndex={setIndex} />
        <Press key={desk} desk={desk} change={setDesk} />
        {process.env.NEXT_PUBLIC_ARCHIVE === "1" && <Archive />}
        <section id="metode">
          <h2>Sumber & metode</h2>
          <details>
            <summary>Dari mana angka ekonomi berasal?</summary>
            <p>
              World Development Indicators dari Bank Dunia. Angka tahunan
              tersedia sejak 2000 sesuai cakupan tiap seri. Grafik memakai tahun
              yang tersedia untuk Indonesia. Tanda — berarti angka pembanding
              belum tersedia. Setiap grafik menautkan definisi aslinya.
            </p>
          </details>
          <details>
            <summary>Bagaimana liputan dipilih?</summary>
            <p>
              Pulse memeriksa Google News tiap enam jam untuk dua pencarian
              dalam rentang 14 hari. Judul dari media dan situs lembaga publik
              terpilih diurutkan menurut waktu terbit. Tiap rubrik menyimpan
              maksimal 24 judul berbeda. Sorotan dunia menampilkan satu artikel
              terbaru per domain hingga tiga domain. Seleksi otomatis bisa
              melewatkan berita atau salah topik. Judul mencerminkan pilihan
              redaksi masing-masing dan tidak mengukur opini masyarakat.
            </p>
            <a href="https://github.com/Vkzapple/ri-watch/blob/main/pulse/press.py">
              Daftar media dan kata kunci ↗
            </a>
          </details>
          <details>
            <summary>Seberapa baru datanya?</summary>
            <p>
              Berita termutakhir dalam edisi ini terbit pada{" "}
              {shortDate(edition)} WIB. Data ekonomi mengikuti jadwal revisi
              Bank Dunia. Jika sumber gagal diakses, edisi terakhir tetap
              tersedia.
            </p>
          </details>
        </section>
        <footer>
          <a className="logo" href="#">
            RI<span>Watch</span>
          </a>
          <a href="https://github.com/Vkzapple/ri-watch">GitHub ↗</a>
          <a href="https://github.com/Vkzapple/ri-watch/issues">
            Kirim koreksi ↗
          </a>
        </footer>
      </main>
      <dialog ref={dialog} aria-label="Analisis ekonomi">
        <button
          className="close"
          aria-label="Tutup"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <small className="kicker">Analisis ekonomi / {year}</small>
        <h2>Membaca pertumbuhan dari sisi belanja</h2>
        <p>
          PDB riil Indonesia tumbuh {at(0)} pada {year}, setelah tumbuh{" "}
          {at(0, -1)} setahun sebelumnya. Angka ini merangkum produksi seluruh
          negeri. Pengalaman satu keluarga bisa sangat berbeda.
        </p>
        <h3>Apa yang dibeli rumah tangga?</h3>
        <p>
          Konsumsi rumah tangga dan lembaga nonprofit tumbuh {at(3)}, dibanding{" "}
          {at(3, -1)} pada {+year - 1}. Belanja untuk makanan, transportasi, dan
          layanan ikut tercatat di sini. Karena sudah disesuaikan dengan
          perubahan harga, kenaikan biaya belanja saja tidak cukup untuk
          menjelaskan pertumbuhan riil.
        </p>
        <h3>Mesin, bangunan, dan pasar luar negeri</h3>
        <p>
          Investasi tetap tumbuh {at(4)} dan ekspor tumbuh {at(5)}. Dua angka
          ini tidak bisa langsung dijumlahkan. Besar sumbangan masing-masing
          bergantung pada porsinya dalam ekonomi. Barang impor juga harus
          dikurangi agar produksi negara lain tidak ikut dihitung.
        </p>
        <p>
          Untuk menilai apakah pertumbuhan terasa merata, kita masih perlu
          melihat upah riil dan sebaran pendapatan. Data ini juga belum cukup
          untuk mengaitkan perubahan dengan satu kebijakan tertentu.
        </p>
        <a href={source(0)} target="_blank" rel="noreferrer">
          Definisi PDB · Bank Dunia ↗
        </a>
        <br />
        <button
          className="read"
          onClick={() => {
            dialog.current?.close();
            pick(3);
          }}
        >
          Telusuri konsumsi →
        </button>
      </dialog>
    </>
  );
}
