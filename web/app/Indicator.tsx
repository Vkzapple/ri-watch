import { useEdition } from "../lib/locale";
import { series, metrics } from "../lib/data";
import snapshot from "../lib/snapshot.json";
import type { Topic } from "../lib/watch";

export function Direction({
  delta,
  unit,
}: {
  delta: number;
  unit: (n: number) => string;
}) {
  const { t } = useEdition();
  return (
    <span
      className={delta > 0 ? "increase" : delta < 0 ? "decrease" : "steady"}
    >
      {delta === 0 ? (
        t("— Tetap", "— Unchanged")
      ) : (
        <>
          {" "}
          {delta > 0 ? t("↑ Naik", "↑ Up") : t("↓ Turun", "↓ Down")}{" "}
          {unit(Math.abs(delta))}
        </>
      )}
    </span>
  );
}

export function Change({ points }: { points: number[][] }) {
  const { t, pct } = useEdition();
  const [year, value] = points.at(-1)!;
  const previous = points.at(-2);
  return (
    <div className="change">
      <strong>{pct(value)}</strong> {year}
      {previous && (
        <div>
          <Direction
            delta={+(value - previous[1]).toFixed(3)}
            unit={(n) =>
              (n < 0.01
                ? t("<0,01", "<0.01")
                : n.toFixed(2).replace(".", t(",", "."))) +
              t(" poin persentase", " pp")
            }
          />{" "}
          {t("dari", "vs")} {previous[0]}
        </div>
      )}
    </div>
  );
}

export function Indicator({ topic }: { topic: Topic }) {
  const { t, date } = useEdition();
  const labels = {
    promises: t("Pertumbuhan PDB riil", "Real GDP growth"),
    budget: t(
      "Pertumbuhan konsumsi pemerintah",
      "Government consumption growth",
    ),
    integrity: t(
      "Perusahaan yang pernah dimintai suap",
      "Firms reporting a bribe request",
    ),
    rights: t(
      "Kursi perempuan di parlemen nasional",
      "Seats held by women in parliament",
    ),
    meals: t(
      "Penduduk dengan asupan energi di bawah kebutuhan minimum",
      "Prevalence of undernourishment",
    ),
    foreign: t("Ekspor dan impor terhadap PDB", "Trade as a share of GDP"),
    poverty: t(
      "Penduduk di bawah US$8,30 per hari (PPP 2021)",
      "Population below $8.30 a day (2021 PPP)",
    ),
  };
  const records: Partial<
    Record<Topic, { points: number[][]; release: string; code: string }>
  > = snapshot.context;
  const record =
    topic === "promises"
      ? {
          points: Object.entries(series(0).IDN).map(([year, value]) => [
            +year,
            value,
          ]),
          code: metrics[0][0],
          release: snapshot.economy[metrics[0][0]].release,
        }
      : records[topic];
  if (!record) return null;
  const { points, code, release } = record;
  const values = points.map((p) => p[1]);
  const min = Math.min(...values),
    range = Math.max(...values) - min || 1;
  const coords = points.map(([year, v]) => [
    ((year - points[0][0]) / (points.at(-1)![0] - points[0][0])) * 132 + 4,
    53 - (46 * (v - min)) / range,
  ]);
  return (
    <div className="context">
      <small>Pulse · {t("Konteks nasional", "National context")}</small>
      <h4>{labels[topic]}</h4>
      <div className="contextData">
        <Change points={points} />
        <svg
          viewBox="0 0 140 60"
          role="img"
          aria-label={points
            .map(([year, v]) => year + " " + v + "%")
            .join(", ")}
        >
          <polyline
            points={coords.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            pathLength="1"
          />
          {coords.map(([x, y], i) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={i === coords.length - 1 ? 3.8 : 2.5}
              fill="currentColor"
            >
              <title>{points[i].join(" · ") + "%"}</title>
            </circle>
          ))}
        </svg>
      </div>
      <a
        href={"https://data.worldbank.org/indicator/" + code + "?locations=ID"}
        target="_blank"
        rel="noreferrer"
      >
        World Bank · {t("rilis basis data", "database release")} {date(release)}{" "}
        ↗
      </a>
    </div>
  );
}
