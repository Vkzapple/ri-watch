import snapshot from "./snapshot.json";
import { articles, series, source } from "./data";

export const feeds = { ...snapshot.watch, foreign: articles.world };
export type Topic = keyof typeof feeds;
export const topics: Topic[] = [
  "promises",
  "budget",
  "meals",
  "rights",
  "integrity",
  "foreign",
];
type Field = [string, string];
type Brief = {
  label: string;
  headline: string;
  period: string;
  notes: string;
  stats: Field[];
  sources: Field[];
};

export function briefs(en: boolean): Record<Topic, Brief> {
  const t = (id: string, english: string) => (en ? english : id);
  const latest = Object.entries(series(0).IDN).at(-1)!;
  const growth = latest[1].toFixed(2).replace(".", en ? "." : ",") + "%";
  const mealReport: Field = [
    "Kemenkeu · 14/12/2026",
    "https://www.kemenkeu.go.id/informasi-publik/publikasi/siaran-pers/APBN-Hadir-Melindungi-Masyarakat",
  ];
  const outlets = new Set(articles.world.map((a) => a.host)).size;
  return {
    promises: {
      label: t("Janji & realisasi", "Pledges"),
      headline: t(
        "Dua komitmen dengan tenggat berbeda",
        "Two commitments, different deadlines",
      ),
      period: "2024–2029",
      stats: [
        [
          t("Pertumbuhan PDB · sasaran RPJMN 2029", "GDP growth · 2029 plan"),
          "8%",
        ],
        [t("Realisasi PDB", "Actual GDP growth") + " · " + latest[0], growth],
        [
          t(
            "Makan gratis · janji kampanye 2024",
            "Free meals · 2024 campaign pledge",
          ),
          t("Berjalan", "Under way"),
        ],
      ],
      notes: t(
        "Sasaran pertumbuhan berasal dari rencana pembangunan pemerintah. Tenggatnya 2029. Program makan gratis tercantum dalam dokumen kampanye dan sudah berjalan. Lihat rubrik MBG untuk membandingkan jangkauan dengan sasaran program.",
        "The growth target comes from the national development plan and is due in 2029. The campaign pledge on free meals is being implemented. See the school meals section for the gap between reported reach and the programme target.",
      ),
      sources: [
        [
          "KPU · 2024",
          "https://kota-padang.kpu.go.id/public/kota-padang/dmdocument/1701160044Pelaksana%20%26%20tim%20kampanye%20prabowo.pdf#page=1",
        ],
        [
          "RPJMN 2025–2029",
          "https://www.setneg.go.id/baca/index/rpjmn_2025_2029_fondasi_awal_wujudkan_visi_indonesia_emas_2045",
        ],
        ["World Bank", source(0)],
        mealReport,
      ],
    },
    budget: {
      label: t("APBN & utang", "Budget & debt"),
      headline: t(
        "Berapa selisih belanja dan pendapatan negara?",
        "How much did spending exceed revenue?",
      ),
      period: "Jan–Nov 2026",
      stats: [
        [t("Pendapatan", "Revenue"), t("Rp2.919 T", "Rp2,919 tn")],
        [t("Belanja", "Spending"), t("Rp3.383,7 T", "Rp3,383.7 tn")],
        [t("Defisit", "Deficit"), t("Rp464,7 T", "Rp464.7 tn")],
      ],
      notes: t(
        "Defisit mengukur selisih selama sebelas bulan. Utang adalah posisi pada tanggal tertentu. Pada 30 September 2026, DJPPR mencatat utang pemerintah Rp10.326,93 triliun, setara 40,30% PDB.",
        "The deficit covers eleven months. Debt measures an outstanding balance on a specific date. DJPPR reported government debt of Rp10,326.93 trillion on 30 September 2026, or 40.30% of GDP.",
      ),
      sources: [
        [
          "APBN KiTa · Des 2026",
          "https://media.kemenkeu.go.id/getmedia/ce21527d-0847-4221-bd04-8c2f80e9449d/Publikasi-Web-Konpers-APBN-Kita-%28Desember-2026%29.pdf?ext=.pdf#page=3",
        ],
        ["DJPPR", "https://djppr.kemenkeu.go.id/site/home"],
      ],
    },
    meals: {
      label: t("Makan Bergizi Gratis", "School meals"),
      headline: t(
        "Seberapa luas jangkauan MBG?",
        "How far has the meals programme reached?",
      ),
      period: "Nov 2026",
      stats: [
        [
          t("Sasaran awal BGN 2026", "Initial BGN target for 2026"),
          t("82,9 juta", "82.9 million"),
        ],
        [
          t("Penerima dilaporkan", "Reported recipients"),
          t("58,6 juta", "58.6 million"),
        ],
        [
          t("Realisasi anggaran", "Spending to date"),
          t("Rp194,3 T", "Rp194.3 tn"),
        ],
      ],
      notes: t(
        "Jumlah penerima hingga November setara 70,7% dari sasaran awal dalam petunjuk teknis BGN. Angka itu mengukur jangkauan. Dampak gizi dan keamanan pangan memerlukan data terpisah.",
        "Reported recipients through November amount to 70.7% of the initial target in BGN guidance. This measures reach. Nutrition outcomes and food safety require separate evidence.",
      ),
      sources: [
        [
          "BGN · 2026",
          "https://cdn-web.bgn.go.id/juknis/01KFZQGR85YKY1HRMNDK4RRM1P.pdf#page=7",
        ],
        mealReport,
      ],
    },
    rights: {
      label: t("Demokrasi", "Democracy"),
      headline: t(
        "Kebebasan pers dalam survei Dewan Pers",
        "Press freedom in the Press Council survey",
      ),
      period: "2025",
      stats: [
        [
          t("Indeks Kemerdekaan Pers", "Press Freedom Index"),
          t("69,44", "69.44"),
        ],
        [
          t("Kategori nasional", "National category"),
          t("Cukup bebas", "Fairly free"),
        ],
      ],
      notes: t(
        "Indeks ini mengukur kondisi kerja pers. Untuk menelaah ruang sipil lebih luas, ikuti liputan tentang kebebasan berpendapat, demonstrasi, dan proses pembentukan undang-undang.",
        "This index measures conditions for journalism. Reporting on free expression, protests and lawmaking offers other perspectives on civic space.",
      ),
      sources: [["Dewan Pers · IKP", "https://data.dewanpers.or.id/"]],
    },
    integrity: {
      label: t("Antikorupsi", "Anti-corruption"),
      headline: t(
        "Membaca tahapan penanganan perkara KPK",
        "Following cases through the KPK",
      ),
      period: "2025",
      stats: [
        [t("Surat penyidikan baru", "New investigation orders"), "116"],
        [t("Perkara ke tahap penuntutan", "Cases sent for prosecution"), "109"],
        [t("Penyidikan dihentikan", "Investigations discontinued"), "7"],
      ],
      notes: t(
        "KPK menghitung surat dan perkara dalam satu tahun pelaporan. Angka tiap tahap bisa berasal dari perkara berbeda. Penetapan tersangka belum membuktikan kesalahan. Periksa putusan dan status upaya hukum sebelum menarik kesimpulan.",
        "The KPK counts orders and cases in a reporting year. The stages can involve different cases. Suspect status does not establish guilt. Check court decisions and appeals before drawing conclusions.",
      ),
      sources: [
        [
          "KPK · LAKIP 2025",
          "https://cms.kpk.go.id/storage/9383/LAKIP-KPK-2025.pdf#page=78",
        ],
        [
          t("Direktori putusan MA", "Court decisions"),
          "https://putusan3.mahkamahagung.go.id/",
        ],
      ],
    },
    foreign: {
      label: t("Pers asing", "Foreign press"),
      headline: t(
        "Indonesia di mata redaksi luar negeri",
        "Indonesia in international coverage",
      ),
      period: t("Edisi terkini", "Current edition"),
      stats: [
        [t("Judul", "Headlines"), String(articles.world.length)],
        [t("Domain penerbit", "Publisher domains"), String(outlets)],
      ],
      notes: t(
        "Judul ditampilkan dalam bahasa penerbit. Jumlah artikel dipengaruhi pilihan sumber dan pencarian Google News. Sampel ini tidak mengukur opini warga negara lain.",
        "Headlines retain their original language. Publisher selection and Google News ranking affect the sample. These counts do not measure public opinion abroad.",
      ),
      sources: [
        [
          t("Cara memilih sumber", "Source selection"),
          "https://github.com/Vkzapple/ri-watch/blob/main/pulse/press.py",
        ],
      ],
    },
  };
}
