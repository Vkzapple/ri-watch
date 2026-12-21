import "@fontsource-variable/public-sans/index.css";
import "@fontsource-variable/source-serif-4/index.css";
import "./style.css";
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
