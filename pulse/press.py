"""Keep article metadata only. Never fetch a URL supplied by a feed."""
import re
from collections import Counter
import xml.etree.ElementTree as ET
from datetime import timezone
from email.utils import parsedate_to_datetime
from urllib.parse import quote, urlparse

from sources import download

FOREIGN = ("reuters.com bloomberg.com cnbc.com economist.com ft.com bbc.com "
           "channelnewsasia.com scmp.com aljazeera.com straitstimes.com "
           "nikkei.com theguardian.com abc.net.au apnews.com dw.com "
           "theedgemalaysia.com businesstimes.com.sg thediplomat.com "
           "asia.nikkei.com yahoo.com investing.com trtworld.com").split()
LOCAL = "antaranews.com kompas.com tempo.co detik.com tirto.id cnbcindonesia.com bisnis.com kontan.co.id katadata.co.id kompas.id cnnindonesia.com liputan6.com mediaindonesia.com republika.co.id kumparan.com tvonenews.com hukumonline.com ddtc.co.id kemenkeu.go.id dpr.go.id komdigi.go.id pajak.go.id mahkamahagung.go.id ombudsman.go.id setneg.go.id".split()


def parse(body, domains):
    if b"<!" + b"DOCTYPE" in body.upper() or b"\x00" in body:
        raise ValueError("Unsupported XML")
    for item in ET.fromstring(body).findall("./channel/item"):
        source = item.find("source")
        if source is None:
            continue
        host = urlparse(source.get("url", "")).hostname or ""
        if host.startswith("sports."):
            continue
        if not any(host == d or host.endswith("." + d) for d in domains):
            continue
        url = item.findtext("link", "")
        if not re.fullmatch(r"https://news\.google\.com/rss/articles/[A-Za-z0-9_?=&%-]{10,2500}", url):
            continue
        name = (source.text or host)[:65]
        title = " ".join(item.findtext("title", "").split()).removesuffix(" - " + name)
        if len(title) < 12 or len(title) > 280:
            continue
        stamp = parsedate_to_datetime(item.findtext("pubDate")).astimezone(timezone.utc)
        yield dict(title=title, outlet=name, host=host, url=url, date=stamp.isoformat())


def search(query, locale, domains):
    lang, region = locale.split("-")
    url = (f"https://news.google.com/rss/search?q={quote(query + ' when:14d')}"
           f"&hl={locale if lang == 'en' else lang}&gl={region}&ceid={region}:{lang}")
    return list(parse(download(url), domains))


def select(rows, domestic):
    chosen = []
    counts = Counter()
    seen = set()
    links = set()
    for row in sorted(rows, key=lambda r: r["date"], reverse=True):
        host = row["host"]
        publisher = next((d for d in LOCAL if host == d or host.endswith("." + d)), host)
        title = row["title"].casefold()
        if title in seen or row["url"] in links:
            continue
        if domestic and counts[publisher] >= 4:
            continue
        counts[publisher] += 1
        seen.add(title)
        links.add(row["url"])
        chosen.append(row)
        if len(chosen) == 24:
            break
    return chosen


def headlines(international):
    if international:
        rows = search("Indonesia (economy OR policy OR Prabowo OR trade OR government OR rupiah)",
                      "en-US", FOREIGN)
    else:
        rows = search("DPR OR APBN OR kebijakan OR subsidi OR pajak", "id-ID", LOCAL)
        # Search both editorial coverage and official responses without scoring tone.
        for query, domains in [
            ("site:tempo.co Prabowo", ["tempo.co"]),
            ("Prabowo (kebijakan OR anggaran OR pemerintah OR MBG)", LOCAL),
            ("site:setneg.go.id Prabowo", ["setneg.go.id"]),
        ]:
            try:
                extra = search(query, "id-ID", domains)
                if domains == ["tempo.co"]:
                    extra = [r for r in extra if re.search(
                        r"\b(Prabowo|Presiden|MBG|Kabinet)\b", r["title"], re.I)]
                rows.extend(extra)
            except (OSError, ET.ParseError, ValueError, TypeError):
                print(f"Supplement unavailable: {query}")
    result = select(rows, domestic=not international)
    if len(result) < 3:
        raise ValueError("Too few headlines")
    return result
