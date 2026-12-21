import { useState } from "react";
import { countries, series, pct, metrics, source } from "../lib/data";

export function Strip({ choose }: { choose: (i: number) => void }) {
  return (
    <div className="strip">
      {metrics.slice(0, 5).map(([, name], i) => {
        const rows = Object.entries(series(i).IDN).slice(-12),
          [year, value] = rows.at(-1)!;
        const v = rows.map((r) => r[1]),
          low = Math.min(...v),
          span = Math.max(...v) - low || 1;
        return (
          <button key={name} onClick={() => choose(i)}>
            <small>{name}</small>
            <span>
              {pct(value)} <em>{year}</em>
            </span>
            <svg viewBox="0 0 82 32" aria-hidden="true">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                points={v
                  .map((p, j) =>
                    [
                      (j * 80) / (v.length - 1) + 1,
                      29 - ((p - low) / span) * 25,
                    ].join(","),
                  )
                  .join(" ")}
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export default function Explorer({
  index,
  setIndex,
}: {
  index: number;
  setIndex: (i: number) => void;
}) {
  const [peer, compare] = useState("VNM"),
    [range, period] = useState(10),
    [cursor, move] = useState<number | null>(null),
    [table, toggle] = useState(false);
  const values = series(index),
    years = Object.keys(values.IDN).slice(-range),
    keys = ["IDN", peer];
  const numbers = keys
    .flatMap((k) => years.map((y) => values[k][y]))
    .filter(Number.isFinite);
  const low = Math.floor(Math.min(0, ...numbers)),
    high = Math.ceil(Math.max(...numbers, 1));
  const x = (i: number) => 48 + (i * 728) / (years.length - 1),
    y = (v: number) => 236 - ((v - low) * 215) / (high - low);
  const j = Math.min(cursor ?? years.length - 1, years.length - 1);
  const csv = [
    "year,IDN," + peer,
    ...years.map((t) => [t, ...keys.map((k) => values[k][t])].join(",")),
  ].join("\n");
  return (
    <section id="ekonomi">
      <div className="title">
        <h2>Data ekonomi</h2>
        <a
          download={metrics[index][0] + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          Unduh CSV ↓
        </a>
      </div>
      <div className="explore">
        <div>
          <select
            aria-label="Indikator"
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
          <label>
            Bandingkan Indonesia dengan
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
                  move(null);
                }}
              >
                {n === 30 ? "Semua" : n + " tahun"}
              </button>
            ))}
            <button onClick={() => toggle(!table)}>
              {table ? "Grafik" : "Tabel"}
            </button>
          </div>
          {table ? (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tahun</th>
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
            <>
              <div className="legend">
                <b>{years[j]}</b>
                {keys.map((k) => (
                  <span key={k}>
                    {countries[k]} <b>{pct(values[k][years[j]])}</b>
                  </span>
                ))}
              </div>
              <svg
                viewBox="0 0 810 274"
                role="img"
                aria-label={metrics[index][1] + " per tahun dalam persen"}
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  move(
                    Math.max(
                      0,
                      Math.round(
                        ((((e.clientX - rect.left) / rect.width) * 810 - 48) /
                          728) *
                          (years.length - 1),
                      ),
                    ),
                  );
                }}
                onPointerLeave={() => move(null)}
              >
                {Array.from(
                  { length: 5 },
                  (_, i) => low + ((high - low) * i) / 4,
                ).map((v) => (
                  <g key={v}>
                    <path d={"M48 " + y(v) + "h728"} stroke="#ccc" />
                    <text x="39" y={y(v) + 5} textAnchor="end">
                      {+v.toFixed(2)}%
                    </text>
                  </g>
                ))}
                {years.map((t, i) =>
                  i % Math.ceil(years.length / 6) === 0 ||
                  i === years.length - 1 ? (
                    <text key={t} x={x(i)} y={264} textAnchor="middle">
                      {t}
                    </text>
                  ) : null,
                )}
                <path
                  d={"M" + x(j) + " 15V236"}
                  stroke="#999"
                  strokeDasharray="4 4"
                />
                {keys.map((k, n) => (
                  <g
                    key={k}
                    stroke={n ? "#1b6793" : "#c53320"}
                    fill={n ? "#1b6793" : "#c53320"}
                  >
                    <path
                      strokeWidth="3.4"
                      fill="none"
                      d={years
                        .map((t, i) =>
                          values[k][t] == null
                            ? ""
                            : (values[k][years[i - 1]] == null ? "M" : "L") +
                              x(i) +
                              " " +
                              y(values[k][t]),
                        )
                        .join(" ")}
                    />
                    {years.map(
                      (t, i) =>
                        values[k][t] != null && (
                          <circle
                            key={t}
                            cx={x(i)}
                            cy={y(values[k][t])}
                            r={i === j ? 6 : 3}
                          />
                        ),
                    )}
                  </g>
                ))}
              </svg>
              <input
                type="range"
                aria-label="Tahun pengamatan"
                min={0}
                max={years.length - 1}
                value={j}
                onChange={(e) => move(+e.target.value)}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
