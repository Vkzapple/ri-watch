import { useRef } from "react";
import { articles } from "../lib/data";
import { useEdition } from "../lib/locale";
import Photo from "./Photo";
import { Headline, type Desk } from "./Press";

export default function Front({
  pick,
  open,
}: {
  pick: (i: number) => void;
  open: (desk: Desk) => void;
}) {
  const { t, pct, indicators } = useEdition();
  const story = useRef<HTMLDialogElement>(null);
  const period = t("Triwulan III 2026", "Q3 2026");
  const releases = [
    ["Q3", 5.47],
    ["Nov", 3.01],
    [t("Agu", "Aug"), 4.75],
    ["Q3", 5.04],
    ["Q3", 6.06],
    ["Q3", 4.59],
  ] as const;
  const growth = pct(releases[0][1]),
    consumption = pct(releases[3][1]),
    exportsGrowth = pct(releases[5][1]);
  const top = articles.world
    .filter((a, i, all) => all.findIndex((x) => x.host === a.host) === i)
    .slice(0, 4);
  const domestic = articles.policy.filter(
    (a, i, all) => all.findIndex((x) => x.host === a.host) === i,
  );
  const headline = t(
    `Ekonomi RI Tumbuh ${growth}, Bagaimana dengan Belanja Rumah Tangga?`,
    `Indonesia’s Economy Grew ${growth}. Did Household Spending Keep Up?`,
  );
  const read = () => story.current?.showModal();
  return (
    <>
      <div className="ticker">
        {indicators.map(([code, name], i) => {
          const [label, value] = releases[i];
          return (
            <button
              key={code}
              title={t("Lihat tren tahunan", "Explore annual trends")}
              onClick={() => pick(i)}
            >
              {i === 4 ? t("Investasi", "Investment") : name}{" "}
              <span>{label} 2026</span> <b>{pct(value)}</b>
            </button>
          );
        })}
      </div>
      <div className="columns">
        <div>
          <article>
            <div className="lead">
              <small>
                {t("Ekonomi", "Economics")} / {period}
              </small>
              <h1>
                <button onClick={read}>{headline}</button>
              </h1>
              <p>
                {t(
                  `Belanja rumah tangga tumbuh ${consumption} dibandingkan triwulan yang sama tahun lalu. Investasi naik ${pct(releases[4][1])} dan ekspor naik ${exportsGrowth}.`,
                  `Household spending rose ${consumption} from a year earlier. Investment grew ${pct(releases[4][1])} and exports rose ${exportsGrowth}.`,
                )}
              </p>
              <button className="read" onClick={read}>
                {t("Baca analisis", "Read the analysis")} →
              </button>
            </div>
            <div className="leadimage">
              <button
                className="imageAction"
                aria-label={headline}
                onClick={read}
              ></button>
              <Photo id={0} />
            </div>
          </article>
          <div className="related">
            <div>
              <Photo id={1} />
              <small>{t("Harga konsumen", "Consumer prices")}</small>
              <button onClick={() => pick(1)}>
                {t(
                  `Inflasi tahunan turun ke 3,01% pada November 2026. Lihat tren jangka panjang`,
                  `Annual inflation eased to 3.01% in November 2026. Explore the long-term trend`,
                )}
              </button>
            </div>
            <div>
              <Photo id={2} />
              <small>{t("Kebijakan publik", "Public policy")}</small>
              <button onClick={() => open("policy")}>
                {t(
                  "Dari ruang sidang ke anggaran negara, ikuti keputusan terbaru DPR",
                  "From parliament to the state budget, follow Indonesia’s policy debate",
                )}
              </button>
            </div>
            <div>
              <Photo id={3} />
              <small>{t("Perdagangan", "Trade")}</small>
              <button onClick={() => pick(5)}>
                {t(
                  `Ekspor tumbuh ${exportsGrowth}. Telusuri perubahannya sejak 2000`,
                  `Exports grew ${exportsGrowth}. Track what has changed since 2000`,
                )}
              </button>
            </div>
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
          {domestic.slice(0, 2).map((item) => (
            <Headline key={item.url} item={item} />
          ))}
        </aside>
      </div>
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
            `Pertumbuhan ekonomi naik dari 5,29% pada triwulan II ke 5,47% pada triwulan III 2026. Keduanya dibandingkan periode yang sama tahun lalu. Pertumbuhan belanja rumah tangga tertinggal 0,43 poin persentase dari pertumbuhan PDB pada triwulan III.`,
            `GDP growth climbed from 5.29% in Q2 to 5.47% in Q3 2026, both measured against the same quarter a year earlier. Household spending growth trailed GDP growth by 0.43 percentage points in Q3.`,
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
            `Ekspor tumbuh ${exportsGrowth} dan investasi tetap tumbuh ${pct(releases[4][1])}. Untuk menghitung sumbangan keduanya terhadap pertumbuhan, kita perlu tahu porsi masing-masing dalam PDB. Nilai impor juga harus dikurangi agar barang buatan luar negeri tidak ikut dihitung sebagai produksi Indonesia.`,
            `Exports grew ${exportsGrowth} and fixed investment rose ${pct(releases[4][1])}. Their contributions to growth depend on their shares of GDP. Imports must also be deducted to exclude goods produced elsewhere.`,
          )}
        </p>
        <p>
          {t(
            "Untuk menilai siapa yang merasakan pertumbuhan, kita juga perlu melihat upah riil dan distribusi pendapatan.",
            "Real wages and income distribution would help show which households benefitted from growth.",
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
