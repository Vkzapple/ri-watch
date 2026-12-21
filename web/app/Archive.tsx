import { useEdition } from "../lib/locale";
import { useState } from "react";
import { Headline } from "./Press";
import type { Article } from "../lib/data";

export function Archive() {
  const { t } = useEdition();
  const [rows, setRows] = useState<Article[]>([]);
  const [state, change] = useState("idle");
  async function search(form: FormData) {
    const query = String(form.get("q") || "").trim();
    change("loading");
    setRows([]);
    try {
      const response = await fetch(
        "/v1/search?q=" + encodeURIComponent(query),
        { signal: AbortSignal.timeout(7000) },
      );
      if (!response.ok) throw Error();
      const results: Article[] = await response.json();
      setRows(
        results
          .filter((r) =>
            r.url.startsWith("https://news.google.com/rss/articles/"),
          )
          .map((r) => ({ ...r, host: r.host || "" })),
      );
      change("ready");
    } catch {
      change("error");
    }
  }
  return (
    <section id="arsip">
      <h2>{t("Arsip lintas edisi", "Search the archive")}</h2>
      <p>
        {t(
          "Telusuri edisi terdahulu berdasarkan kemiripan kata.",
          "Search past editions by word similarity.",
        )}
      </p>
      <form action={search}>
        <input
          type="search"
          name="q"
          aria-label={t("Kata kunci arsip", "Archive keywords")}
          maxLength={100}
          required
        />{" "}
        <button disabled={state === "loading"} className="read">
          {state === "loading"
            ? t("Mencari…", "Searching…")
            : t("Cari arsip", "Search archive")}
        </button>
      </form>
      <div role="status">
        {state === "error"
          ? t(
              "Pencarian gagal. Coba lagi dengan kata lain.",
              "Search failed. Try another query.",
            )
          : state === "ready" && !rows.length
            ? t("Tidak ada hasil.", "No results.")
            : ""}
      </div>
      <div className="list">
        {rows.map((item) => (
          <Headline key={item.url} item={item} />
        ))}
      </div>
    </section>
  );
}
