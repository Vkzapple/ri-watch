"use client";
import { useEffect, useState } from "react";
import { edition } from "../lib/data";
import { English, useEdition } from "../lib/locale";
import { Archive } from "./Archive";
import Explorer from "./Explorer";
import { Press, Desk } from "./Press";
import Watch from "./Watch";
import Front from "./Front";

export default function Home() {
  const [en, switchTo] = useState(false);
  useEffect(() => {
    try {
      switchTo(localStorage.getItem("ri-watch.lang") === "en");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "id";
    document.title = en
      ? "RI Watch — Indonesian economics and politics"
      : "RI Watch — Ekonomi dan politik Indonesia";
  }, [en]);
  return (
    <English.Provider value={en}>
      <Edition
        change={(next) => {
          switchTo(next);
          try {
            localStorage.setItem("ri-watch.lang", next ? "en" : "id");
          } catch {}
        }}
      />
    </English.Provider>
  );
}

function Edition({ change }: { change: (english: boolean) => void }) {
  const { en, t, date } = useEdition();
  const [index, setIndex] = useState(0),
    [desk, setDesk] = useState<Desk>("world");
  const pick = (i: number) => {
    setIndex(i);
    document.getElementById("ekonomi")?.scrollIntoView();
  };
  useEffect(() => {
    const follow = () => {
      const key = window.location.hash.slice(1);
      if (key === "official" || key === "policy" || key === "world") {
        setDesk(key);
        document.getElementById("pers")?.scrollIntoView();
      }
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const open = (k: Desk) => {
    history.replaceState(null, "", "#" + k);
    setDesk(k);
    document.getElementById("pers")?.scrollIntoView();
  };
  return (
    <>
      <header>
        <div className="bar">
          <a className="logo" href="#">
            <span>RI</span> Watch
          </a>
          <div className="edition">
            {t("Edisi Indonesia", "Indonesia Edition")}
          </div>
          <div className="language">
            <button lang="id" aria-pressed={!en} onClick={() => change(false)}>
              ID
            </button>
            <span>/</span>
            <button lang="en" aria-pressed={en} onClick={() => change(true)}>
              EN
            </button>
          </div>
          <button
            className="search"
            aria-label={t("Cari liputan", "Search coverage")}
            onClick={() => {
              document.getElementById("search")?.focus();
              document.getElementById("pers")?.scrollIntoView();
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <circle cx="10" cy="10" r="7.5" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
        </div>
      </header>
      <main id="utama">
        <nav>
          <a href="#presiden">Prabowo</a>
          <a href="#watch">{t("Pantau", "Watch")}</a>
          <a href="#ekonomi">{t("Ekonomi", "Economics")}</a>
          <button onClick={() => open("policy")}>
            {t("Politik", "Politics")}
          </button>
          <a href="#watch-meals">MBG</a>
          <button onClick={() => open("world")}>
            {t("Media Asing", "World Press")}
          </button>
          <a href="#metode">{t("Metode", "Methods")}</a>
          <time>
            {t("Berita terakhir", "Latest story")} · {date(edition)}
          </time>
        </nav>
        <Front open={open} pick={pick} />
        <Watch />
        <Explorer index={index} setIndex={setIndex} />
        <Press key={desk} desk={desk} change={open} />
        {process.env.NEXT_PUBLIC_ARCHIVE === "1" && <Archive />}
        <section id="metode">
          <h2>{t("Sumber & metode", "Sources & methods")}</h2>
          <details>
            <summary>
              {t("Membaca data ekonomi", "Reading the indicators")}
            </summary>
            <p>
              {t(
                "Angka tahunan berasal dari World Development Indicators, Bank Dunia. Di beranda, pertumbuhan dan inflasi 2026 dibandingkan dengan periode yang sama tahun lalu. Pengangguran menunjukkan persentase angkatan kerja yang menganggur. Grafik mengikuti tahun yang tersedia untuk Indonesia sejak 2000. Tanda — berarti data pembanding belum tersedia.",
                "Annual data comes from the World Bank’s World Development Indicators. On the home page, 2026 growth and inflation compare with a year earlier. Unemployment is the share of the labour force out of work. Charts use available Indonesian observations since 2000. A dash indicates a missing value.",
              )}
            </p>
            <div className="citations">
              <a href="https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2824126.aspx">
                BI · {t("PDB", "GDP")} Q3 2026 ↗
              </a>
              <a href="https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2826226.aspx">
                BI · {t("Inflasi", "Inflation")} Nov 2026 ↗
              </a>
              <a href="https://www.antaranews.com/berita/5833335/bps-pengangguran-terbuka-turun-tipis-pada-agustus-2026">
                BPS · {t("TPT Agustus", "Unemployment, August")} 2026 ↗
              </a>
            </div>
          </details>
          <details>
            <summary>
              {t("Pilihan berita dan bahasa", "News selection and language")}
            </summary>
            <p>
              {t(
                "Setiap enam jam, Pulse memeriksa Google News untuk 14 hari terakhir. Pencarian tambahan mencakup pemerintahan Prabowo, Tempo dan Sekretariat Negara. Rubrik politik memuat maksimal empat berita per domain penerbit. Sorotan dalam negeri menampilkan hingga dua berita dari domain berbeda. Setiap rubrik memuat hingga 24 judul berbeda. Sorotan Dunia mengambil satu judul per domain, hingga empat domain. Judul mengikuti bahasa penerbit. Pilihan media tidak mewakili opini publik. Indikator konteks nasional mengikuti rilis Bank Dunia secara otomatis. Tahun observasi berbeda dari tanggal rilis. Jika sumber gagal, Pulse memakai data terakhir. Pantau menampilkan satu judul per domain lebih dulu. Liputan dipilih dengan kata kunci dan bisa salah topik. Angka APBN, MBG, IKP, dan KPK diperiksa manual sesuai periode tertulis. Waktu mengikuti WIB.",
                "Every six hours, Pulse checks Google News for the last 14 days, including dedicated searches for Prabowo’s administration, Tempo and the State Secretariat. Politics includes up to four stories per publisher domain. National highlights feature up to two headlines from distinct domains. Each section includes up to 24 distinct headlines. World Press highlights one story per domain from up to four domains. Headlines retain their original language. Coverage does not measure public opinion. National context indicators follow World Bank releases automatically. Release dates differ from observation years. Pulse retains prior data on source failures. Watch lists one headline per domain first. Coverage uses keyword filters that can miss or misclassify stories. Budget, meals, press freedom and KPK figures are manually checked for the periods shown. Dates use Jakarta time.",
              )}
            </p>
            <a href="https://github.com/Vkzapple/ri-watch/blob/main/pulse/press.py">
              {t("Lihat daftar sumber", "See source list")} ↗
            </a>
          </details>
          <details>
            <summary>{t("Tentang foto", "About the photographs")}</summary>
            <p>
              {t(
                "Foto arsip dari Wikimedia Commons menggambarkan lokasi dan topik terkait. Foto dikonversi ke WebP dan ditampilkan sesuai ukuran layar dengan lisensi CC BY-SA 4.0. Klik nama fotografer untuk membuka foto asli.",
                "Archive photographs from Wikimedia Commons illustrate the locations and topics covered. Images are resized, converted to WebP and displayed under CC BY-SA 4.0. Select a photographer’s name for the original file.",
              )}
            </p>
          </details>
        </section>
      </main>
      <footer>
        <div className="end">
          <div>
            <small>
              {t("Edisi Indonesia", "Indonesia Edition")} · {date(edition)}
            </small>
            <a href="#" className="wordmark">
              RI Watch<span>↗</span>
            </a>
          </div>
          <div className="directory">
            <a href="#watch-poverty">
              {t("Cek angka kemiskinan", "Poverty fact check")}
            </a>
            <a href="#watch-meals">{t("Belanja MBG", "Meal spending")}</a>
            <a href="#presiden">{t("Kabar Presiden", "President’s desk")}</a>
            <a href="#ekonomi">{t("Data ekonomi", "Economic data")}</a>
            <a href="#metode">{t("Sumber & metode", "Sources & methods")}</a>
          </div>
          <div className="endline">
            <a href="#">{t("Kembali ke atas", "Back to top")} ↑</a>
            <a href="https://github.com/Vkzapple/ri-watch">GitHub ↗</a>
            <a href="https://github.com/Vkzapple/ri-watch/issues">
              {t("Kirim koreksi", "Send corrections")} ↗
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
