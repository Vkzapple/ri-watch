import { Change } from "./Indicator";
import dynamic from "next/dynamic";
import { useEdition } from "../lib/locale";
import { series, source } from "../lib/data";
import { useState } from "react";
const Trend = dynamic(() => import("./Trend"), {
  ssr: false,
  loading: () => <div className="canvas" aria-busy="true" />,
});
export default function Explorer({
  index,
  setIndex,
}: {
  index: number;
  setIndex: (i: number) => void;
}) {
  const { t, pct, indicators: metrics, names: countries } = useEdition();
  const [peer, compare] = useState("VNM"),
    [range, period] = useState(10),
    [table, toggle] = useState(false);
  const values = series(index),
    years = Object.keys(values.IDN).slice(-range),
    keys = ["IDN", peer];
  const csv = [
    "year,IDN," + peer,
    ...years.map((t) => [t, ...keys.map((k) => values[k][t])].join(",")),
  ].join("\n");
  return (
    <section id="ekonomi">
      <div className="title">
        <h2>{t("Data ekonomi", "Economic data")}</h2>
        <a
          download={metrics[index][0] + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          {t("Unduh CSV ↓", "Download CSV ↓")}
        </a>
      </div>
      <div className="explore">
        <div>
          <select
            aria-label={t("Indikator", "Indicator")}
            value={index}
            onChange={(e) => setIndex(+e.target.value)}
          >
            {metrics.map((m, i) => (
              <option key={m[0]} value={i}>
                {m[1]}
              </option>
            ))}
          </select>
          <p>{metrics[index][2]}</p>
          <div className="comparison" key={index + peer}>
            {keys.map((k) => (
              <div key={k}>
                <b>{countries[k]}</b>
                <Change
                  points={Object.entries(values[k]).map(([year, value]) => [
                    +year,
                    value,
                  ])}
                />
              </div>
            ))}
          </div>
          <label>
            {t("Bandingkan Indonesia dengan", "Compare Indonesia with")}
            <select value={peer} onChange={(e) => compare(e.target.value)}>
              {Object.keys(countries)
                .slice(1)
                .map((k) => (
                  <option key={k} value={k}>
                    {countries[k]}
                  </option>
                ))}
            </select>
          </label>
          <a target="_blank" rel="noreferrer" href={source(index)}>
            World Bank · WDI ↗
          </a>
        </div>
        <div className="plot">
          <div className="tools">
            {[5, 10, 30].map((n) => (
              <button
                key={n}
                aria-pressed={range === n}
                onClick={() => {
                  period(n);
                }}
              >
                {n === 30 ? t("Semua", "All") : n + t(" tahun", " years")}
              </button>
            ))}
            <button onClick={() => toggle(!table)}>
              {table ? t("Grafik", "Chart") : t("Tabel", "Table")}
            </button>
          </div>
          {table ? (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("Tahun", "Year")}</th>
                    {keys.map((k) => (
                      <th key={k}>{countries[k]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...years].reverse().map((t) => (
                    <tr key={t}>
                      <td>{t}</td>
                      {keys.map((k) => (
                        <td key={k}>{pct(values[k][t])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Trend
              key={[index, peer, range].join("-")}
              index={index}
              peer={peer}
              years={years}
            />
          )}
        </div>
      </div>
    </section>
  );
}
