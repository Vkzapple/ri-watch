import raw from "./snapshot.json";
export const metrics = [
  [
    "NY.GDP.MKTP.KD.ZG",
    "Pertumbuhan PDB",
    "Perubahan nilai produksi barang dan jasa setelah memperhitungkan perubahan harga.",
  ],
  [
    "FP.CPI.TOTL.ZG",
    "Inflasi",
    "Perubahan rata-rata indeks harga konsumen dibanding tahun sebelumnya.",
  ],
  [
    "SL.UEM.TOTL.ZS",
    "Pengangguran",
    "Persentase angkatan kerja yang menganggur menurut estimasi model ILO.",
  ],
  [
    "NE.CON.PRVT.KD.ZG",
    "Konsumsi rumah tangga",
    "Pertumbuhan riil belanja rumah tangga dan lembaga nonprofit yang melayani rumah tangga.",
  ],
  [
    "NE.GDI.FTOT.KD.ZG",
    "Investasi tetap",
    "Pertumbuhan riil pembentukan modal tetap bruto, termasuk bangunan dan peralatan.",
  ],
  ["NE.EXP.GNFS.KD.ZG", "Ekspor", "Pertumbuhan riil ekspor barang dan jasa."],
] as const;
export const countries: Record<string, string> = {
  IDN: "Indonesia",
  MYS: "Malaysia",
  THA: "Thailand",
  PHL: "Filipina",
  VNM: "Vietnam",
};
export const series = (i: number): Record<string, Record<string, number>> =>
  raw.economy[metrics[i][0]].values;
export const source = (i: number) =>
  "https://data.worldbank.org/indicator/" + metrics[i][0] + "?locations=ID";
export const articles = {
  world: raw.world,
  policy: raw.policy,
  tempo: raw.policy.filter(
    (a) => a.host === "tempo.co" || a.host.endsWith(".tempo.co"),
  ),
  official: raw.policy.filter((a) => a.host.endsWith(".go.id")),
};
export type Article = (typeof raw.world)[number];
export const edition = [...raw.world, ...raw.policy]
  .map((x) => x.date)
  .sort()
  .at(-1)!;
