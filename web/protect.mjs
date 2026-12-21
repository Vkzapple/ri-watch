import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

// Pages serves static files. Authorize only the inline scripts emitted by Next.
for (const file of ["out/index.html", "out/404.html"]) {
  const html = readFileSync(file, "utf8");
  const hashes = Array.from(
    html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),
    ([, code]) => code,
  )
    .filter(Boolean)
    .map(
      (code) =>
        "'sha256-" + createHash("sha256").update(code).digest("base64") + "'",
    );
  const csp =
    "default-src 'self'; base-uri 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://akcdn.detik.net.id; script-src 'self' " +
    hashes.join(" ");
  writeFileSync(
    file,
    html.replace(
      "<head>",
      () =>
        '<head><meta http-equiv="Content-Security-Policy" content="' +
        csp +
        '">',
    ),
  );
}
