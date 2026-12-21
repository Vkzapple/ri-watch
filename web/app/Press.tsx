import { useEdition } from "../lib/locale";
import { useState } from "react";
import { Article, articles } from "../lib/data";
export type Desk = keyof typeof articles;
export function Headline({ item }: { item: Article }) {
  const { date: shortDate, t } = useEdition();
  return (
    <a
      className="headline"
      target="_blank"
      rel="noopener noreferrer"
      href={item.url}
    >
      <small>
        {item.host.endsWith(".go.id") &&
          t("Rilis lembaga · ", "Official release · ")}
        {item.outlet.replace(/\.com$/, "")} <time>{shortDate(item.date)}</time>
      </small>
      <strong>
        {item.title}
        {"\u00a0"}
        <span>↗</span>
      </strong>
    </a>
  );
}
export function Press({
  desk,
  change,
}: {
  desk: Desk;
  change: (k: Desk) => void;
}) {
  const { t } = useEdition();
  const [query, search] = useState(""),
    [limit, more] = useState(6);
  const matches = articles[desk].filter((row) =>
    (row.title + " " + row.outlet)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section id="pers">
      <div className="title">
        <h2>{t("Ruang pers", "Press coverage")}</h2>
        <small>
          {matches.length} {t("judul", "headlines")}
        </small>
      </div>
      <div className="filters">
        <div className="tools desks">
          {(["world", "policy", "tempo", "official"] as const).map((k) => (
            <button
              key={k}
              aria-pressed={desk === k}
              onClick={() => {
                change(k);
                more(6);
                search("");
              }}
            >
              {k === "world"
                ? t("Media asing", "World press")
                : k === "tempo"
                  ? "Tempo"
                  : k === "official"
                    ? t("Rilis resmi", "Official releases")
                    : t("Politik Indonesia", "Indonesian politics")}
            </button>
          ))}
        </div>
        <input
          id="search"
          type="search"
          value={query}
          placeholder={t(
            "Cari judul atau media",
            "Search headlines or outlets",
          )}
          aria-label={t("Cari judul atau media", "Search headlines or outlets")}
          onChange={(e) => {
            search(e.target.value);
            more(6);
          }}
        />
      </div>
      <div className="list">
        {matches.slice(0, limit).map((article) => (
          <Headline key={article.url} item={article} />
        ))}
      </div>
      {!matches.length && (
        <p>
          {t("Judul tidak ditemukan.", "No headlines found.")}{" "}
          <button onClick={() => search("")}>
            {t("Hapus pencarian", "Clear search")}
          </button>
        </p>
      )}
      {matches.length > limit && (
        <button className="more" onClick={() => more(limit + 6)}>
          {t("Tampilkan lebih banyak ↓", "Show more ↓")}
        </button>
      )}
    </section>
  );
}
