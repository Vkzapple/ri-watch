"""Keep article metadata only. Never fetch a URL supplied by a feed."""
import re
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
LOCAL = "antaranews.com kompas.com tempo.co detik.com tirto.id cnbcindonesia.com bisnis.com kontan.co.id katadata.co.id kompas.id cnnindonesia.com liputan6.com mediaindonesia.com republika.co.id kumparan.com tvonenews.com hukumonline.com ddtc.co.id kemenkeu.go.id dpr.go.id komdigi.go.id pajak.go.id mahkamahagung.go.id ombudsman.go.id".split()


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


def headlines(international):
    query, locale, domains = (
        ("Indonesia (economy OR policy OR Prabowo OR trade OR government OR rupiah)", "en-US", FOREIGN)
        if international else
        ("DPR OR APBN OR kebijakan OR subsidi OR pajak", "id-ID", LOCAL))
    lang, region = locale.split("-")
    url = (f"https://news.google.com/rss/search?q={quote(query + ' when:14d')}"
           f"&hl={locale if international else lang}&gl={region}&ceid={region}:{lang}")
    items = sorted(parse(download(url), domains), key=lambda row: row["date"], reverse=True)
    unique = {}
    for item in items:
        unique.setdefault(item["title"].casefold(), item)
    if len(unique) < 3:
        raise ValueError(f"Too few headlines for {locale}: {len(unique)}")
    return list(unique.values())[:24]
