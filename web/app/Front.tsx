import { useRef } from "react";
import { articles, series, source } from "../lib/data";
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
  const year = Object.keys(series(0).IDN)
    .filter((y) =>
      [0, 1, 3, 4, 5].every(
        (i) => series(i).IDN[y] != null && series(i).IDN[+y - 1] != null,
      ),
    )
    .at(-1)!;
  const at = (i: number, offset = 0) => pct(series(i).IDN[+year + offset]);
  const top = articles.world
    .filter((a, i, all) => all.findIndex((x) => x.host === a.host) === i)
    .slice(0, 4);
  const domestic = articles.tempo.length
    ? [
        articles.tempo[0],
        ...articles.policy.filter((a) => !articles.tempo.includes(a)),
      ]
    : articles.policy;
  const headline = t(
    `Ekonomi RI Tumbuh ${at(0)}, Bagaimana dengan Belanja Rumah Tangga?`,
    `Indonesia’s Economy Grew ${at(0)}. Did Household Spending Keep Up?`,
  );
  const read = () => story.current?.showModal();
  return (
    <>
      <div className="ticker">
        {indicators.map(([code, name], i) => {
          const rows = Object.entries(series(i).IDN),
            [label, value] = rows.at(-1)!;
          const diff = value - rows.at(-2)![1];
          return (
            <button title={label} onClick={() => pick(i)} key={code}>
              {name} <b>{pct(value)}</b>
              <span
                className={diff < 0 ? "down" : "up"}
                aria-label={diff < 0 ? t("Turun", "Down") : t("Naik", "Up")}
              >
                {diff < 0 ? "▼" : diff > 0 ? "▲" : "–"}
              </span>
            </button>
          );
        })}
      </div>
      <div className="columns">
        <div>
          <article>
            <div className="lead">
              <small>
                {t("Ekonomi", "Economics")} / {year}
              </small>
              <h1>
                <button onClick={read}>{headline}</button>
              </h1>
              <p>
                {t(
                  `Konsumsi tumbuh ${at(3)}, dibandingkan dengan ${at(3, -1)} setahun sebelumnya. Ekspor naik ${at(5)}.`,
                  `Household spending rose ${at(3)}, compared with ${at(3, -1)} a year earlier. Exports grew ${at(5)}.`,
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
                  `Inflasi Indonesia ${at(1)} pada ${year}. Bandingkan dengan negara tetangga`,
                  `Indonesia’s inflation hit ${at(1)} in ${year}. How does the region compare?`,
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
                  `Ekspor tumbuh ${at(5)}. Telusuri perubahannya sejak 2000`,
                  `Exports grew ${at(5)}. Track what has changed since 2000`,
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
          {t("Ekonomi", "Economics")} / {year}
        </small>
        <h2>{headline}</h2>
        <p>
          {t(
            `PDB riil Indonesia tumbuh ${at(0)} pada ${year}, setelah tumbuh ${at(0, -1)} setahun sebelumnya. Konsumsi rumah tangga dan lembaga nonprofit tumbuh ${at(3)}. Selisih kedua laju pertumbuhan itu sebesar ${Math.abs(
              series(0).IDN[year] - series(3).IDN[year],
            )
              .toFixed(2)
              .replace(".", ",")} poin persentase.`,
            `Indonesia’s real GDP grew ${at(0)} in ${year}, following growth of ${at(0, -1)} a year earlier. Household and nonprofit consumption grew ${at(3)}, a gap of ${Math.abs(series(0).IDN[year] - series(3).IDN[year]).toFixed(2)} percentage points.`,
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
            `Ekspor tumbuh ${at(5)} dan investasi tetap tumbuh ${at(4)}. Untuk menghitung sumbangan keduanya terhadap pertumbuhan, kita perlu tahu porsi masing-masing dalam PDB. Nilai impor juga harus dikurangi agar barang buatan luar negeri tidak ikut dihitung sebagai produksi Indonesia.`,
            `Exports grew ${at(5)} and fixed investment rose ${at(4)}. Their contributions to growth depend on their shares of GDP. Imports must also be deducted to exclude goods produced elsewhere.`,
          )}
        </p>
        <p>
          {t(
            "Untuk menilai siapa yang merasakan pertumbuhan, kita juga perlu melihat upah riil dan distribusi pendapatan.",
            "Real wages and income distribution would help show which households benefitted from growth.",
          )}
        </p>
        <a href={source(0)} target="_blank" rel="noreferrer">
          World Bank · WDI ↗
        </a>
        <br />
        <button
          className="read"
          onClick={() => {
            story.current?.close();
            pick(3);
          }}
        >
          {t("Lihat data konsumsi", "Explore spending data")} →
        </button>
      </dialog>
    </>
  );
}
