import { Direction } from "./Indicator";
import { useEffect, useRef, useState } from "react";
import { useEdition } from "../lib/locale";
import { spending, yearDays, yearTotal, reports } from "../lib/meals";

type Mode = "monthly" | "daily" | "total";

function Amount({ amount, daily }: { amount: number; daily: boolean }) {
  const { t } = useEdition();
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);
  const value = daily ? amount : amount / 1000;
  const locale = t("id-ID", "en-GB");
  const unit = daily ? t("miliar", "bn") : t("triliun", "tn");
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const fmt = new Intl.NumberFormat(locale, {
      maximumFractionDigits: daily ? 1 : 2,
    });
    const start = previous.current;
    const begin = performance.now();
    let frame: number;
    const update = (time: number) => {
      const progress = Math.min(1, Math.max(0, time - begin) / 450);
      previous.current = start + (value - start) * (1 - (1 - progress) ** 3);
      el.textContent = fmt.format(previous.current);
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      update(begin + 450);
    else frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value, locale, daily]);
  return (
    <strong aria-hidden="true">
      Rp
      <span ref={node} /> {unit}
    </strong>
  );
}

export default function Meals() {
  const { t } = useEdition();
  const [mode, setMode] = useState<Mode>("monthly");
  const [index, select] = useState(spending.length - 1);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const handle = setTimeout(() => {
      if (index === spending.length - 1) play(false);
      else select(index + 1);
    }, 1200);
    return () => clearTimeout(handle);
  }, [playing, index]);
  const labels = {
    monthly: t("Bulanan", "Monthly"),
    daily: t("Rata-rata harian", "Daily average"),
    total: t("Kumulatif", "Cumulative"),
  };
  const daily = mode === "daily";
  const locale = t("id-ID", "en-GB");
  const month = (i: number) =>
    new Date(2026, i, 1).toLocaleDateString(locale, { month: "long" });
  const max = Math.max(...spending.map((row) => row[mode]));
  const fmt = (n: number, d = false) =>
    "Rp" +
    (d ? n : n / 1000).toLocaleString(locale, {
      maximumFractionDigits: d ? 1 : 2,
    }) +
    " " +
    (d ? t("miliar", "bn") : t("triliun", "tn"));
  const describe = (i: number) =>
    month(i) + " · " + labels[mode] + " · " + fmt(spending[i][mode], daily);
  const pick = (i: number) => {
    play(false);
    select(i);
  };
  return (
    <div className="meals">
      <div className="summary">
        <div>
          {t("Total s.d. 30 Nov", "Through 30 Nov")}
          <b>{fmt(yearTotal)}</b>
        </div>
        <div>
          {t("Rata-rata per hari", "Daily average")}
          <b>{fmt(yearTotal / yearDays, true)}</b>
        </div>
      </div>
      <div className="modes">
        {(Object.keys(labels) as Mode[]).map((k) => (
          <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)}>
            {labels[k]}
          </button>
        ))}
      </div>
      <div
        className="readout"
        aria-live={playing ? "off" : "polite"}
        aria-atomic="true"
      >
        <div>
          {mode === "total" && index > 0 ? "Jan – " : ""}
          {month(index)} 2026{" "}
          {daily && " · " + spending[index].days + t(" hari", " days")}
        </div>
        <Amount
          key={daily ? "bn" : "tn"}
          amount={spending[index][mode]}
          daily={daily}
        />
        <span className="spoken">{describe(index)}</span>
      </div>
      {index > 0 && mode !== "total" && (
        <div className="mealDelta">
          <Direction
            key={mode}
            delta={spending[index][mode] - spending[index - 1][mode]}
            unit={(v) => fmt(v, daily)}
          />{" "}
          {t("dibanding", "vs")} {month(index - 1)}
        </div>
      )}
      <div className="months">
        {spending.map((row, i) => (
          <button
            key={i}
            title={describe(i)}
            aria-label={describe(i)}
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            <span
              style={{
                height: (row[mode] / max) * 100 + "%",
                animationDelay: i * 38 + "ms",
              }}
            />
            <small>{month(i).slice(0, 3)}</small>
          </button>
        ))}
      </div>
      <div className="scrub">
        <button
          onClick={() => {
            if (!playing && index === spending.length - 1) select(0);
            play(!playing);
          }}
        >
          {playing ? t("Ⅱ Jeda", "Ⅱ Pause") : t("▶ Putar", "▶ Play")}
        </button>
        <input
          type="range"
          min={0}
          max={spending.length - 1}
          value={index}
          onChange={(e) => pick(+e.target.value)}
          aria-label={t("Bulan MBG", "Meal spending month")}
          aria-valuetext={describe(index)}
        />
      </div>
      <p>
        {t(
          `Belanja bulanan dihitung dari selisih total akhir bulan yang dibulatkan Kemenkeu. Rata-rata memakai hari kalender (${yearDays} hari hingga November). Pencairan tiap hari bisa berbeda. Desember belum masuk seri ini.`,
          `Monthly spending is the difference between rounded month-end totals. Averages use calendar days (${yearDays} through November). Actual daily payments vary. December is pending.`,
        )}
      </p>
      <div className="citations">
        {reports.map(([name, url]) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {name.replace("Okt", t("Okt", "Oct"))} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
