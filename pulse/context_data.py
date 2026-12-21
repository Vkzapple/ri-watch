"""Annual context for the government desk. Keep separate from programme results."""
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import date

from sources import download

CODES = {
    "poverty": "SI.POV.UMIC",
    "budget": "NE.CON.GOVT.KD.ZG",
    "meals": "SN.ITK.DEFC.ZS",
    "rights": "SG.GEN.PARL.ZS",
    "integrity": "IC.FRM.BRIB.ZS",
    "foreign": "NE.TRD.GNFS.ZS",
}


def observations(code):
    year = date.today().year
    url = f"https://api.worldbank.org/v2/country/IDN/indicator/{code}?format=json&date=2010:{year}&per_page=50"
    meta, rows = json.loads(download(url))
    values = {}
    for row in rows:
        value = row["value"]
        if value is None:
            continue
        period = int(row["date"])
        if (row["countryiso3code"] != "IDN" or row["indicator"]["id"] != code
                or not 2010 <= period <= year or type(value) not in (float, int)
                or not -1000 < value < 1000):
            raise ValueError("Invalid observation")
        values[period] = round(value, 4)
    if len(values) < 2:
        raise ValueError("Too few observations")
    return {"code": code, "label": rows[0]["indicator"]["value"],
            "release": date.fromisoformat(meta["lastupdated"]).isoformat(),
            "points": sorted(values.items())[-8:]}


def refresh_context(previous):
    def collect(item):
        topic, code = item
        old = previous.get(topic)
        try:
            result = observations(code)
            if old and old["code"] == code and old["points"][-1][0] > result["points"][-1][0]:
                raise ValueError("Release predates stored data")
            return result
        except (OSError, ValueError, KeyError, IndexError, TypeError):
            print(f"Retaining last available observations for {topic}")
            return old if old and old["code"] == code else None

    with ThreadPoolExecutor(max_workers=3) as pool:
        return {key: data for key, data in zip(CODES, pool.map(collect, CODES.items())) if data}
