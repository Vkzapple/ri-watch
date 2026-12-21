"""Read publisher-provided story/photo pairs. Fetch only the fixed RSS endpoints."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import parse_qs, urlsplit
from xml.etree import ElementTree as ET

from sources import download

FEEDS = [
    ("www.cnbcindonesia.com", "/news/rss", "CNBC Indonesia"),
    ("www.cnnindonesia.com", "/nasional/rss", "CNN Indonesia"),
    ("news.detik.com", "/rss", "detikNews"),
    ("www.cnnindonesia.com", "/ekonomi/rss", "CNN Indonesia"),
]
CDN = "akcdn.detik.net.id"


def allowed(url, host):
    target = urlsplit(url)
    return (len(url) < 1400 and target.scheme == "https" and target.netloc == host
            and target.path.startswith("/") and not any(c.isspace() or c == chr(92) for c in url))


def parse_photos(body, host, outlet, now):
    if b"<!DOCTYPE" in body.upper() or b"\x00" in body:
        raise ValueError("Unsupported XML")
    for item in ET.fromstring(body).findall("./channel/item"):
        media = item.find("enclosure")
        if media is None or not media.get("type", "").startswith("image/"):
            continue
        url = item.findtext("link") or ""
        image = media.get("url", "")
        title = " ".join((item.findtext("title") or "").split())
        try:
            if not (allowed(url, host) and allowed(image, CDN) and 12 <= len(title) <= 220):
                continue
            stamp = parsedate_to_datetime(item.findtext("pubDate")).astimezone(timezone.utc)
        except (ValueError, TypeError, OverflowError, AttributeError):
            continue
        if now - timedelta(days=3) <= stamp <= now + timedelta(minutes=5):
            yield dict(host=host, outlet=outlet, title=title, url=url,
                       image=image, date=stamp.isoformat())


def collect(feed):
    host, path, outlet = feed
    try:
        return list(parse_photos(download(f"https://{host}{path}"), host, outlet, datetime.now(timezone.utc)))
    except (ET.ParseError, ValueError, OSError):
        print(f"Photo feed unavailable: {host}{path}")
        return []


def feature(rows):
    # Prefer a full-width photo among the most recent headlines.
    for index, row in enumerate(rows[:4]):
        width = parse_qs(urlsplit(row["image"]).query).get("w", [""])[0]
        if width in {"960", "1024", "1200", "1280", "1600"}:
            rows.insert(0, rows.pop(index))
            break
    return rows


def photos(previous):
    with ThreadPoolExecutor(max_workers=4) as pool:
        groups = list(pool.map(collect, FEEDS))
    chosen, seen = [], set()
    for rank in range(max(map(len, groups))):
        rows = [group[rank] for group in groups if rank < len(group)]
        for row in sorted(rows, key=lambda r: r["date"], reverse=True):
            keys = {row["title"].casefold(), row["url"], urlsplit(row["image"]).path}
            if not seen.intersection(keys):
                chosen.append(row)
                seen.update(keys)
            if len(chosen) == 12:
                return feature(chosen)
    return feature(chosen) if len(chosen) >= 6 else previous
