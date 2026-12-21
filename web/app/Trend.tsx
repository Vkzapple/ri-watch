import {
  Chart as Engine,
  CategoryScale,
  LinearScale,
  LineController,
  BarController,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import { useEffect, useState, useRef } from "react";
import { useEdition } from "../lib/locale";
import { series } from "../lib/data";

Engine.register(
  CategoryScale,
  LinearScale,
  LineController,
  BarController,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
);

type Mode = "line" | "bar";
export default function Trend({
  years,
  index,
  peer,
}: {
  years: string[];
  index: number;
  peer: string;
}) {
  const { t, pct, names, indicators, en } = useEdition();
  const [mode, setMode] = useState<Mode>("line");
  const [step, seek] = useState(years.length - 1);
  const [playing, play] = useState(false);
  const [reduced, reduce] = useState(true);
  const [hidden, hide] = useState("");
  const [hover, focus] = useState<number | null>(null);
  const chart = useRef<Engine<Mode, (number | null)[], string> | null>(null);
  const last = years.length - 1;
  const selected = hover ?? step;
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (step === last) {
      play(false);
      return;
    }
    const timer = window.setTimeout(() => seek(step + 1), 650);
    return () => clearTimeout(timer);
  }, [step, last, playing]);
  const values = series(index);
  const active = ["IDN", peer].filter((k) => k !== hidden);
  const samples = active
    .flatMap((k) => years.map((y) => values[k][y]))
    .filter(Number.isFinite);
  const datasets = active.map((k) => {
    const color = k === "IDN" ? "#006961" : "#bb4229";
    return {
      label: names[k],
      data: years.map((year, i) =>
        i <= step ? (values[k][year] ?? null) : null,
      ),
      borderColor: color,
      backgroundColor: color,
      borderWidth: mode === "line" ? 2.5 : 0,
      pointRadius: years.map((_, i) =>
        i === selected ? 5 : years.length > 12 ? 1.5 : 3,
      ),
      pointHoverRadius: 6,
      spanGaps: false,
    };
  });
  const save = () => {
    if (!chart.current) return;
    const canvas = chart.current.canvas;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height + 90;
    const ctx = exportCanvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    ctx.font = "bold 15px Arial";
    ctx.fillStyle = "#111";
    ctx.fillText("RI Watch · " + indicators[index][1], 10, 22);
    datasets.forEach((d, i) => {
      ctx.fillStyle = d.borderColor;
      ctx.fillText(d.label, 10 + i * 120, 46);
    });
    ctx.drawImage(canvas, 0, 56);
    ctx.fillStyle = "#555";
    ctx.font = "12px Arial";
    ctx.fillText(
      "World Bank · " + indicators[index][0],
      10,
      exportCanvas.height - 8,
    );
    const link = document.createElement("a");
    link.href = exportCanvas.toDataURL();
    link.download = "ri-watch-" + indicators[index][0] + ".png";
    link.click();
  };
  return (
    <>
      <div className="legend">
        <b>{years[selected]}</b>
        {["IDN", peer].map((k) => (
          <button
            key={k}
            aria-pressed={hidden !== k}
            onClick={() => hide(hidden === k ? "" : k)}
          >
            {names[k]} <b>{pct(values[k][years[selected]])}</b>
          </button>
        ))}
      </div>
      <div className="canvas" onPointerLeave={() => focus(null)}>
        <Chart
          ref={chart}
          type={mode}
          role="img"
          aria-label={indicators[index][1] + " (%)"}
          data={{ labels: years, datasets }}
          options={{
            maintainAspectRatio: false,
            responsive: true,
            locale: en ? "en-GB" : "id-ID",
            animation: reduced
              ? false
              : { duration: playing ? 320 : 450, easing: "easeOutQuart" },
            interaction: { mode: "index", intersect: false },
            onHover: (_, points) => {
              if (!playing) focus(points[0]?.index ?? null);
            },
            plugins: {
              tooltip: {
                backgroundColor: "#111",
                padding: 12,
                cornerRadius: 1,
                callbacks: {
                  label: (c) =>
                    c.dataset.label + "  " + pct(c.parsed.y ?? undefined),
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { maxRotation: 0, maxTicksLimit: 7 },
              },
              y: {
                suggestedMin: Math.min(0, ...samples),
                suggestedMax: Math.max(0, ...samples),
                ticks: {
                  callback: (n) => String(n).replace(".", en ? "." : ",") + "%",
                },
                grid: {
                  color: (c) => (c.tick.value === 0 ? "#777" : "#e6e6e6"),
                },
              },
            },
          }}
        />
      </div>
      <div className="play">
        <button
          onClick={() => {
            focus(null);
            if (step === last) seek(0);
            play(!playing);
          }}
        >
          {playing ? t("Jeda", "Pause") : t("Putar", "Play")}
        </button>
        <input
          type="range"
          min="0"
          max={last}
          value={step}
          aria-valuetext={years[step]}
          aria-label={t("Tahun akhir", "End year")}
          onChange={(e) => {
            play(false);
            focus(null);
            seek(+e.target.value);
          }}
        />
        <button
          onClick={() => {
            seek(last);
            play(false);
            hide("");
            focus(null);
          }}
        >
          {t("Atur ulang", "Reset")}
        </button>
      </div>
      <div className="tools">
        <button aria-pressed={mode === "line"} onClick={() => setMode("line")}>
          {t("Garis", "Line")}
        </button>
        <button aria-pressed={mode === "bar"} onClick={() => setMode("bar")}>
          {t("Batang", "Bars")}
        </button>
        <button onClick={save}>{t("Unduh PNG", "Save PNG")} ↓</button>
      </div>
    </>
  );
}
