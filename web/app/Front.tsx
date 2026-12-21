import { useRef, useState } from "react";
import { articles, photos } from "../lib/data";
import { useEdition } from "../lib/locale";
import { Headline, type Desk } from "./Press";

function Story({
  item,
  hero = false,
}: {
  item: (typeof photos)[number];
  hero?: boolean;
}) {
  const { date } = useEdition();
  const [failed, fail] = useState(false);
  const Heading = hero ? "h1" : "h3";
  const time = item.date;
  const wib = new Date(Date.parse(time) + 7 * 3600000)
    .toISOString()
    .slice(11, 16);
  return (
    <a
      className={
        "story" + (hero ? " mainStory" : "") + (failed ? " noPhoto" : "")
      }
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {!failed && (
        <div className="frame">
          <img
            src={item.image}
            alt=""
            loading={hero ? "eager" : "lazy"}
            fetchPriority={hero ? "high" : "auto"}
            referrerPolicy="no-referrer"
            onError={() => fail(true)}
          />
        </div>
      )}
      <div className="caption">
        <small>
          {item.outlet}{" "}
          <time dateTime={time}>
            {date(time)} · {wib} WIB
          </time>
        </small>
        <Heading>{item.title}</Heading>
      </div>
    </a>
  );
}

export default function Front({
  pick,
  open,
}: {
  pick: (i: number) => void;
  open: (desk: Desk) => void;
}) {
  const { t, pct } = useEdition();
  const story = useRef<HTMLDialogElement>(null);
  const period = t("Triwulan III 2026", "Q3 2026");
  const growth = pct(5.47),
    exportsGrowth = pct(4.59);
  const top = articles.world
    .filter((a, i, all) => all.findIndex((x) => x.host === a.host) === i)
    .slice(0, 4);
  const headline = t(
    `Ekonomi RI Tumbuh ${growth}, Bagaimana dengan Belanja Rumah Tangga?`,
    `Indonesia’s Economy Grew ${growth}. Did Household Spending Keep Up?`,
  );
  const read = () => story.current?.showModal();
  return (
    <>
      <div className="columns" id="terkini">
        <div>
          <div className="newsGrid">
            {photos.slice(0, 7).map((item, i) => (
              <Story key={item.url} item={item} hero={i === 0} />
            ))}
          </div>
        </div>
        <aside>
          <h2>{t("Sorotan Dunia", "World Press")}</h2>
          {top.map((item) => (
            <Headline key={item.url} item={item} />
          ))}
          <button className="read" onClick={() => open("world")}>
            {t("Semua liputan", "More coverage")} →
          </button>
          <h2>{t("Dalam Negeri", "National")}</h2>
          {articles.policy.slice(0, 3).map((item) => (
            <Headline key={item.url} item={item} />
          ))}
        </aside>
      </div>
      <article className="analysisLink">
        <div>
          <small>
            {t("Analisis ekonomi", "Economic analysis")} · {period}
          </small>
          <h2>
            <button onClick={read}>{headline}</button>
          </h2>
        </div>
        <button className="read" onClick={read}>
          {t("Baca analisis", "Read analysis")} →
        </button>
      </article>
      <dialog ref={story} aria-label={headline}>
        <button
          className="close"
          aria-label={t("Tutup", "Close")}
          onClick={() => story.current?.close()}
        >
          ×
        </button>
        <small>
          {t("Ekonomi", "Economics")} / {period}
        </small>
        <h2>{headline}</h2>
        <p>
          {t(
            `Pertumbuhan ekonomi naik dari 5,29% pada triwulan II ke 5,47% pada triwulan III 2026. Keduanya dibandingkan periode yang sama tahun lalu. Belanja rumah tangga tumbuh 5,04%, tertinggal 0,43 poin persentase dari pertumbuhan PDB pada triwulan III.`,
            `GDP growth climbed from 5.29% in Q2 to 5.47% in Q3 2026, both measured against the same quarter a year earlier. Household spending rose 5.04%, trailing GDP growth by 0.43 percentage points in Q3.`,
          )}
        </p>
        <h3>{t("Apa yang dibeli keluarga?", "What do families buy?")}</h3>
        <p>
          {t(
            "Makanan, layanan kesehatan, dan transportasi masuk dalam konsumsi. Angka ini sudah memperhitungkan perubahan harga. Jika harga beras naik tetapi jumlah yang dibeli tetap, nilai belanja naik tanpa kenaikan volume konsumsi.",
            "Food, health care and transport all count as consumption. The figures account for price changes. When rice costs more but a family buys the same amount, its bill rises while real consumption stays flat.",
          )}
        </p>
        <h3>
          {t(
            "Mengapa laju ekspor saja belum cukup?",
            "Why does the size of each sector matter?",
          )}
        </h3>
        <p>
          {t(
            `Ekspor tumbuh ${exportsGrowth} dan investasi tetap tumbuh ${pct(6.06)}. Untuk menghitung sumbangan keduanya terhadap pertumbuhan, kita perlu tahu porsi masing-masing dalam PDB. Nilai impor juga harus dikurangi agar barang buatan luar negeri tidak ikut dihitung sebagai produksi Indonesia.`,
            `Exports grew ${exportsGrowth} and fixed investment rose ${pct(6.06)}. Their contributions to growth depend on their shares of GDP. Imports must also be deducted to exclude goods produced elsewhere.`,
          )}
        </p>
        <p>
          {t(
            "Pada Agustus 2026, tingkat pengangguran terbuka turun 0,09 poin persentase dari setahun sebelumnya menjadi 4,75%. Untuk menilai siapa yang merasakan pertumbuhan, kita juga perlu melihat upah riil dan distribusi pendapatan.",
            "In August 2026 unemployment fell 0.09 percentage points from a year earlier to 4.75%. Real wages and income distribution would help show which households benefited from growth.",
          )}
        </p>
        <a
          href="https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2824126.aspx"
          target="_blank"
          rel="noreferrer"
        >
          Bank Indonesia · {period} ↗
        </a>
        <br />
        <button
          className="read"
          onClick={() => {
            story.current?.close();
            pick(3);
          }}
        >
          {t("Tren tahunan Bank Dunia", "World Bank annual trends")} →
        </button>
      </dialog>
    </>
  );
}
