import { useState } from "react";
import { Headline } from "./Press";
import type { Article } from "../lib/data";

export function Archive() {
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
      <h2>Arsip lintas edisi</h2>
      <p>
        Cari judul serupa dari edisi yang pernah diimpor ke server ini. Hasil
        diurutkan berdasarkan kemiripan kata.
      </p>
      <form action={search}>
        <input
          type="search"
          name="q"
          aria-label="Kata kunci arsip"
          maxLength={100}
          required
        />{" "}
        <button disabled={state === "loading"} className="read">
          {state === "loading" ? "Mencari…" : "Cari arsip"}
        </button>
      </form>
      <div role="status">
        {state === "error"
          ? "Pencarian gagal. Coba lagi dengan kata lain."
          : state === "ready" && !rows.length
            ? "Tidak ada hasil."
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
