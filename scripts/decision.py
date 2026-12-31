"""Build the model selection exercise from the published October experiment."""
import csv
import hashlib
import json
from pathlib import Path

site = Path(__file__).resolve().parents[1]
lab = site.parent / "open-current/research/forecasting/v2"


def read(name):
    return json.loads((lab / name).read_bytes())


def metrics(filename):
    with (lab / filename).open() as source:
        rows = {}
        for record in csv.DictReader(source):
            key = record["area"] + record["target"]
            family = record["family"]
            assert family not in rows.setdefault(key, {})
            if "origins" in record:
                assert int(record["origins"]) == 13
            rows[key][family] = float(record["mae_mw"])
    return rows


def cost(family):
    logs = read(f"{family}_final_runtime.json")
    if len(logs) == 1:
        row = logs[0]
        fit = row["training_seconds"] + row.get("backbone_cache_seconds", 0)
        warm = row["warm_inference_seconds_two_areas"]
    else:
        assert len(logs) == 6
        fit = sum(row["seconds"] for row in logs)
        warm = sum(row["warm_inference_seconds"] for row in logs)
    return {"fitSeconds": round(fit, 1), "warmMs": round(warm * 1000)}


def main():
    selection = read("final_selection.json")
    audit = read("evaluation_audit.json")
    saved = (lab / "final_selection.json").read_bytes()
    assert hashlib.sha256(saved).hexdigest() == audit["frozen_selection_sha256"]
    assert selection["frozen_at"] < audit["evaluated_at"]
    dev = metrics("development_metrics.csv")
    test = metrics("holdout_metrics.csv")
    families = selection["families"] + ["blend"]
    with (lab.parent / "selected_models.csv").open() as source:
        original = {r["area"] + r["target"]: r["model"] for r in csv.DictReader(source)}
    assert set(original.values()) <= {"blend", "lightgbm", "ridge"}
    tasks = {}
    for entry in selection["selection"]:
        key = entry["area"] + entry["target"]
        chosen = entry["selected"]
        assert test[key][chosen] == test[key]["selected"]
        assert set(dev[key]) == set(families)
        assert abs(entry["blend_mae"] - dev[key]["blend"]) < 0.001
        tasks[key] = {
            "selected": chosen,
            "original": original[key],
            "scores": {name: {"dev": dev[key][name], "test": test[key][name]}
                       for name in families}
        }
    assert len(tasks) == 6
    data = {
        "saved": selection["frozen_at"], "evaluated": audit["evaluated_at"],
        "tasks": tasks,
        "cost": {name: cost(name) for name in families
                 if name not in ("frozen", "blend", "chronos_zero")}
    }
    (site / "src/data/decision.json").write_text(json.dumps(data, indent=2, allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
