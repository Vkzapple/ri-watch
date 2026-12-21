import { president } from "../lib/watch";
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
  const { t, pct } = useEdition();
  const story = useRef<HTMLDialogElement>(null);
  const period = t("Triwulan III 2026", "Q3 2026");
  const growth = pct(5.47),
    consumption = pct(5.04),
    exportsGrowth = pct(4.59);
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
                  `Laju PDB naik dari 5,29% pada triwulan II. Belanja rumah tangga tumbuh ${consumption} dibandingkan triwulan yang sama tahun lalu. Investasi naik ${pct(6.06)} dan ekspor naik ${exportsGrowth}.`,
                  `GDP growth rose from 5.29% in Q2. Household spending rose ${consumption} from a year earlier. Investment grew ${pct(6.06)} and exports rose ${exportsGrowth}.`,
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
      <section id="presiden" className="dispatch">
        <div className="commentary">
          <small>
            {t("Selingan · Komentar", "Aside · Commentary")} / 20.12.2026
          </small>
          <h2>
            {t(
              "G20 sudah siap. Peci belum.",
              "G20 ready. Peci still adjusting.",
            )}
          </h2>
          <p>
            {t(
              "Saat para pemimpin lain menghadap kamera, Prabowo masih membetulkan pecinya. Foto yang diunggah akun G20 itu menyisakan satu pertanyaan kecil. Dari sekian banyak jepretan, kenapa yang ini?",
              "As other leaders faced the camera, Prabowo was still adjusting his peci. The picture posted by the G20 account raises a small question. Of all the shots, why this one?",
            )}
          </p>
          <a
            href="https://www.arina.id/berita/ar-mnav9/foto-presiden-prabowo-pegang-kepala-di-akun-ig-official-g20-jadi-sorotan"
            target="_blank"
            rel="noreferrer"
          >
            {t("Baca liputan Arina.id", "Read Arina.id’s report")} ↗
          </a>
        </div>
        <div>
          <h2>{t("Terbaru tentang Prabowo", "Latest on Prabowo")}</h2>
          {president.slice(0, 3).map((item) => (
            <Headline key={item.url} item={item} />
          ))}
          {!president.length && (
            <p>{t("Belum ada liputan baru.", "No new stories yet.")}</p>
          )}
        </div>
      </section>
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
