import json
from pathlib import Path

from context_data import refresh_context
from photos import photos
from watch import watch
from press import headlines
from sources import economy

OUTPUT = Path(__file__).resolve().parents[1] / "web/lib/snapshot.json"


def refresh():
    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    coverage = watch()
    snapshot = {
        "photos": photos(previous.get("photos", [])),
        "context": refresh_context(previous.get("context", {})),
        "economy": economy(),
        "world": headlines(True),
        "policy": headlines(False),
        "watch": {k: rows or previous.get("watch", {}).get(k, []) for k, rows in coverage.items()},
    }
    payload = json.dumps(snapshot, ensure_ascii=False, indent=2, sort_keys=True, allow_nan=False)
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_text(payload + "\n", encoding="utf-8", newline="\n")
    temp.replace(OUTPUT)


if __name__ == "__main__":
    refresh()

