import "@fontsource-variable/public-sans/index.css";

import "./style.css";
import "./meals.css";
import "./edition.css";
export const metadata = {
  title: "RI Watch — Ekonomi dan politik Indonesia",
  description:
    "Bandingkan ekonomi lima negara Asia Tenggara dan baca liputan tentang Indonesia dari dalam dan luar negeri.",
  referrer: "no-referrer",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
