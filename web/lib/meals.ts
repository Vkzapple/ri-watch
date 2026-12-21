// APBN KiTa, cumulative spending in billions of rupiah.
// November was published to one decimal place in trillions.
const totals = [
  19550, 38970, 55340, 75000, 88150, 101100, 117330, 134190, 153190, 173210,
  194300,
];
export const reports = [
  [
    "APBN KiTa · Jan–Okt",
    "https://media.kemenkeu.go.id/getmedia/e15f6400-fc1e-4c21-aa7f-903cc971721d/Publikasi-Web-Konpers-APBN-KITA-Nov-2026.pdf#page=28",
  ],
  [
    "APBN KiTa · Nov",
    "https://media.kemenkeu.go.id/getmedia/ce21527d-0847-4221-bd04-8c2f80e9449d/Publikasi-Web-Konpers-APBN-Kita-%28Desember-2026%29.pdf?ext=.pdf#page=9",
  ],
] as const;
export const spending = totals.map((total, index) => {
  const monthly = total - (totals[index - 1] ?? 0);
  const days = new Date(Date.UTC(2026, index + 1, 0)).getUTCDate();
  return { monthly, days, daily: monthly / days, total };
});
export const yearDays = spending.reduce((sum, row) => sum + row.days, 0);
export const yearTotal = spending.at(-1)!.total;
