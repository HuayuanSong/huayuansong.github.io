"""Build the small figures from public snapshots. No network requests."""
import csv
import gzip
import json
from pathlib import Path
import sys
from datetime import datetime, timedelta, timezone

root = Path(__file__).resolve().parents[1]
research = root.parent / "open-current/research/forecasting/v2"
migration = root.parent / "denmark-in-motion/dist/data"


def save(name, value):
    with (root / f"src/data/{name}.json").open("w") as f:
        json.dump(value, f, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
        f.write("\n")


def observations(snapshot):
    with gzip.open(snapshot) as f:
        rows = json.load(f)["hourly"]
    by_hour = {(r["area"], datetime.fromisoformat(r["time"])): r for r in rows}
    start = datetime(2026, 12, 1, tzinfo=timezone.utc)
    series = {}
    for key in ["wind", "solar", "load"]:
        days = []
        for day in range(30):
            values = []
            for hour in range(24):
                # Open Current timestamps an average at the end of each hour.
                end = start + timedelta(days=day, hours=hour + 1)
                parts = [by_hour.get((area, end), {}).get(key) for area in ("DK1", "DK2")]
                values.append(round(sum(parts)) if None not in parts else None)
            days.append(values)
        series[key] = days
    assert min(sum(v is not None for d in days for v in d) for days in series.values()) > 700
    save("power", series)


def experiment():
    with (research / "selected_metrics.csv").open() as f:
        scores = list(csv.DictReader(f))
    assert len(scores) == 6
    save("scores", [dict(area=r["area"], target=r["target"], original=float(r["old_mae_mw"]),
                         refit=float(r["control_mae_mw"]), blend=float(r["mae_mw"])) for r in scores])


def moves():
    areas = json.loads((migration / "manifest.json").read_text())["areas"]
    origin = next(i for i, a in enumerate(areas) if a["name"] == "Aarhus")
    city = next(i for i, a in enumerate(areas) if a["name"] == "København")
    raw = json.loads((migration / "2025.json").read_text())
    rows = []
    for group, name in [(0, "All ages"), (2, "18–24"), (3, "25–29")]:
        counts = [(x,y,m+f) for x,y,z,m,f in raw['flows'] if not group or z == group-1]
        def exchanged(destination):
            return sum(n for x,y,n in counts if (x==origin and y==destination) or (x==destination and y==origin))
        def count(sending=None, receiving=None):
            return sum(n for x,y,n in counts if (sending is None or x==sending) and (receiving is None or y==receiving))
        c = raw["communities"][0][group]
        assert c["total"] == count()
        assert c["within"] == sum(n for x,y,n in counts if c["membership"][x] == c["membership"][y])
        rows.append(dict(name=name, total=c["total"], within=c["within"], groups=c["membership"],
                         inbound=count(receiving=origin), outbound=count(sending=origin),
                         toCity=count(origin,city), fromCity=count(city,origin),
                         links=[exchanged(i) for i in range(len(areas))]))
    save("moves",dict(areas=[{k:v for k,v in a.items() if k in ["name","x","y","path"]} for a in areas],
                     age=rows,origin=origin,city=city))


if __name__ == "__main__":
    observations(Path(sys.argv[1]))
    experiment()
    moves()
