import { useEdition } from "../lib/locale";

const credits = [
  [
    "scbd",
    "SCBD Jakarta",
    "Rantemario",
    "Kawasan bisnis Sudirman di Jakarta",
    "Sudirman business district, Jakarta",
  ],
  [
    "pasar",
    "Suasana Pasar Raya Padang",
    "Undeka 11",
    "Pedagang di Pasar Raya Padang",
    "Vendors at Pasar Raya Padang",
  ],
  [
    "dpr",
    "DPR-MPR building complex",
    "Puspita Nasution",
    "Kompleks DPR dan MPR di Jakarta",
    "Parliament complex, Jakarta",
  ],
  [
    "port",
    "Tanjung Priok container terminal 2006",
    "Niels Johannes",
    "Terminal peti kemas Tanjung Priok, 2006",
    "Tanjung Priok container terminal, 2006",
  ],
];
export default function Photo({ id }: { id: number }) {
  const { t } = useEdition();
  const [file, title, author, idAlt, enAlt] = credits[id];
  return (
    <figure>
      <img
        src={
          (process.env.NEXT_PUBLIC_BASE_PATH || "") +
          "/photos/" +
          file +
          ".webp"
        }
        fetchPriority={id === 0 ? "high" : "auto"}
        alt={t(idAlt, enAlt)}
      />
      <figcaption>
        <a
          href={
            "https://commons.wikimedia.org/wiki/File:" +
            title.replaceAll(" ", "_") +
            ".jpg"
          }
          target="_blank"
          rel="noreferrer"
        >
          {author}
        </a>{" "}
        /{" "}
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY-SA 4.0
        </a>
      </figcaption>
    </figure>
  );
}
