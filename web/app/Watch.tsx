import { Indicator } from "./Indicator";
import Meals from "./Meals";
import { useEffect, useState } from "react";
import { useEdition } from "../lib/locale";
import { briefs, feeds, topics, Topic } from "../lib/watch";
import { Headline } from "./Press";

export default function Watch() {
  const { t, en, date } = useEdition();
  const [topic, set] = useState<Topic>("poverty");
  const [limit, more] = useState(3);
  const sections = briefs(en);
  const current = sections[topic];
  const items = feeds[topic];
  const firstByHost = items.filter(
    (item, i) => items.findIndex((x) => x.host === item.host) === i,
  );
  const rows = [
    ...firstByHost,
    ...items.filter((item) => !firstByHost.includes(item)),
  ];
  useEffect(() => {
    const follow = () => {
      const key = topics.find((k) => location.hash === "#watch-" + k);
      if (key) {
        set(key);
        more(3);
        document.getElementById("watch")?.scrollIntoView();
      }
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return (
    <section id="watch">
      <div className="title">
        <h2>{t("Pantau Pemerintah", "Government Watch")}</h2>
        <small>Prabowo–Gibran · 2024–2029</small>
      </div>
      <div className="sections">
        {topics.map((k) => (
          <button
            key={k}
            aria-pressed={topic === k}
            onClick={() => {
              set(k);
              more(3);
              history.replaceState(null, "", "#watch-" + k);
            }}
          >
            {sections[k].label}
          </button>
        ))}
      </div>
      <div key={topic} className="brief">
        <div>
          <small>{current.period}</small>
          <h3>{current.headline}</h3>
          {topic === "meals" && <Meals />}
          <dl>
            {current.stats.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>{current.notes}</p>
          {topic === "poverty" && (
            <div className="deciles">
              <b>
                {t(
                  "Kalau desilnya salah, siapa yang rugi?",
                  "Who loses out when a family is misclassified?",
                )}
              </b>
              <p>
                {t(
                  "Bayangkan 100 keluarga diurutkan menurut kesejahteraan. Enam desil pertama selalu berisi 60 keluarga, berapa pun penghasilan mereka. Peringkat ini dipakai untuk menyasar bantuan. Keluarga yang keliru ditempatkan di desil atas bisa kehilangan akses. Ekonom CELIOS meminta penggunaan data ditunda sampai akurasinya diperiksa. BPS membantah memakai desil untuk menekan angka kemiskinan.",
                  "Rank 100 families by welfare. The first six deciles always contain 60 families, regardless of income. These rankings guide aid. An incorrectly high rank could cost a family access to benefits. A CELIOS economist called for a pause pending accuracy checks. BPS denied using deciles to lower the poverty rate.",
                )}
              </p>
            </div>
          )}
          <div className="citations">
            {current.sources.map(([label, link]) => (
              <a key={link} href={link} target="_blank" rel="noreferrer">
                {label} ↗
              </a>
            ))}
          </div>
        </div>
        <div>
          <Indicator topic={topic} />
          <div className="newsLabel">
            <b>{t("Liputan terkait", "Related reporting")}</b>
            {rows.length > 0 && (
              <small>
                {date(rows[0].date)} · {new Set(rows.map((r) => r.host)).size}{" "}
                {t("domain", "domains")}
              </small>
            )}
          </div>
          {rows.slice(0, limit).map((item) => (
            <Headline key={item.url} item={item} />
          ))}
          {!rows.length && (
            <p>
              {t(
                "Belum ada liputan yang cocok di edisi ini.",
                "No matching stories in this edition.",
              )}
            </p>
          )}
          {rows.length > limit && (
            <button className="more" onClick={() => more(limit + 5)}>
              {t("Lihat lainnya", "More coverage")} ↓
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
