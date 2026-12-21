import { createContext, useContext } from "react";
import { countries, metrics } from "./data";

export const English = createContext(false);
const labels = [
  ["GDP growth", "Annual change in output after adjusting for prices."],
  ["Inflation", "Annual change in the average consumer price index."],
  [
    "Unemployment",
    "Share of the labour force without work, based on ILO modelled estimates.",
  ],
  [
    "Household spending",
    "Real growth in spending by households and nonprofit institutions serving households.",
  ],
  [
    "Fixed investment",
    "Real growth in gross fixed capital formation, including buildings and equipment.",
  ],
  ["Exports", "Real growth in exports of goods and services."],
];
export function useEdition() {
  const en = useContext(English);
  const t = (id: string, english: string) => (en ? english : id);
  const pct = (value?: number) =>
    value == null ? "—" : value.toFixed(2).replace(".", t(",", ".")) + "%";
  const date = (value: string) =>
    new Date(value).toLocaleDateString(t("id-ID", "en-GB"), {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const names = en ? { ...countries, PHL: "Philippines" } : countries;
  return {
    t,
    en,
    pct,
    date,
    names: names as Record<string, string>,
    indicators: metrics.map(([code, name, note], i) => [
      code,
      t(name, labels[i][0]),
      t(note, labels[i][1]),
    ]),
  };
}
