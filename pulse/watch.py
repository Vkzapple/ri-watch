"""Tag supplemental reporting by topic without assigning political sentiment."""
import re
from concurrent.futures import ThreadPoolExecutor
from xml.etree.ElementTree import ParseError

from press import LOCAL, search, select

TOPICS = {
    "poverty": ("Indonesia (kemiskinan OR desil OR DTSEN OR bansos)", r"kemiskinan|desil|DTSEN|bansos|penduduk miskin"),
    "president": ("Prabowo (G20 OR pernyataan OR pidato OR kebijakan OR kunjungan)", r"\bPrabowo\b"),
    "promises": ("Prabowo (janji OR target OR realisasi)", r"janji|target(?:kan)? (?:[0-9]|beroperasi|rampung|selesai)|realisasi"),
    "budget": ("APBN (defisit OR utang OR belanja)", r"APBN|defisit|utang pemerintah"),
    "meals": ("MBG (anggaran OR SPPG OR evaluasi)", r"\bMBG\b|SPPG|makan bergizi"),
    "rights": ("Indonesia (kebebasan pers OR demonstrasi OR RUU)", r"Dewan Pers|pers Indonesia|\bAJI\b|\bRUU\b|demonstrasi|kebebasan berpendapat|jurnalis Indonesia"),
    "integrity": ("KPK (penyidikan OR korupsi OR putusan)", r"\bKPK\b|korupsi|suap"),
}
SOURCES = LOCAL + ["bgn.go.id", "kemenkeu.go.id", "dewanpers.or.id", "kpk.go.id"]


def by_topic(key):
    query, pattern = TOPICS[key]
    try:
        rows = search(query, "id-ID", SOURCES)
    except (OSError, ValueError, TypeError, ParseError):
        print(f"Supplement unavailable: {key}")
        return []
    matches = (r for r in rows if re.search(pattern, r["title"], re.I))
    return select(matches, domestic=True)[:8]


def watch():
    with ThreadPoolExecutor(max_workers=2) as pool:
        return dict(zip(TOPICS, pool.map(by_topic, TOPICS)))
