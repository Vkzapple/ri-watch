"""Public sources. Only the collector contacts these hosts."""
import json
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from urllib.request import HTTPRedirectHandler, Request, build_opener

COUNTRIES = ("IDN", "MYS", "THA", "PHL", "VNM")
INDICATORS = ("NY.GDP.MKTP.KD.ZG", "FP.CPI.TOTL.ZG", "SL.UEM.TOTL.ZS",
              "NE.CON.PRVT.KD.ZG", "NE.GDI.FTOT.KD.ZG", "NE.EXP.GNFS.KD.ZG")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def download(url):
    for delay in (2, 8, 0):
        try:
            request = Request(url, headers={"User-Agent": "RIWatch/1.0"})
            with build_opener(NoRedirect).open(request, timeout=25) as response:
                body = response.read(4_000_001)
                if len(body) > 4_000_000:
                    raise ValueError("Response too large")
                return body
        except OSError:
            if not delay:
                raise
            time.sleep(delay)


def indicator(code):
    endpoint = f"https://api.worldbank.org/v2/country/{';'.join(COUNTRIES)}/indicator/{code}"
    meta, rows = json.loads(download(
        f"{endpoint}?format=json&date=2000:{date.today().year}&per_page=500"))
    if meta["pages"] != 1:
        raise ValueError("World Bank response truncated")
    series = {country: {} for country in COUNTRIES}
    for row in rows:
        value, year = row["value"], row["date"]
        if value is None:
            continue
        if not (2000 <= int(year) <= date.today().year and -1000 < value < 1000):
            raise ValueError("Unexpected observation")
        series[row["countryiso3code"]][year] = round(value, 3)
    if any(len(values) < 5 for values in series.values()):
        raise ValueError(f"Incomplete series: {code}")
    return {"release": meta["lastupdated"], "values": series}


def economy():
    with ThreadPoolExecutor(max_workers=3) as pool:
        return dict(zip(INDICATORS, pool.map(indicator, INDICATORS)))
