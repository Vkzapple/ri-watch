import json
from pathlib import Path

from watch import watch
from press import headlines
from sources import economy

OUTPUT = Path(__file__).resolve().parents[1] / "web/lib/snapshot.json"


def refresh():
    snapshot = {"economy": economy(), "world": headlines(True), "policy": headlines(False), "watch": watch()}
    payload = json.dumps(snapshot, ensure_ascii=False, indent=2, sort_keys=True, allow_nan=False)
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_text(payload + "\n", encoding="utf-8", newline="\n")
    temp.replace(OUTPUT)


if __name__ == "__main__":
    refresh()

