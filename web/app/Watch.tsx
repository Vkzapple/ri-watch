import Meals from "./Meals";
import { useEffect, useState } from "react";
import { useEdition } from "../lib/locale";
import { briefs, feeds, topics, Topic } from "../lib/watch";
import { Headline } from "./Press";

export default function Watch() {
  const { t, en } = useEdition();
  const [topic, set] = useState<Topic>("promises");
  const [limit, more] = useState(3);
  const sections = briefs(en);
  const current = sections[topic];
  const rows = feeds[topic];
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
          <div className="citations">
            {current.sources.map(([label, link]) => (
              <a key={link} href={link} target="_blank" rel="noreferrer">
                {label} ↗
              </a>
            ))}
          </div>
        </div>
        <div>
          <b>{t("Liputan terkait", "Related reporting")}</b>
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
