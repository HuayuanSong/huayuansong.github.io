"""Replay both HaiKool writers locally. Run in an isolated environment, with cached weights."""
import json
import random
import subprocess
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

import numpy as np
from huggingface_hub import snapshot_download

SITE = Path(__file__).resolve().parents[1]
APP = SITE.parent / "haikool"
OLD = "0d8d11556b23a70581c9e9175fd74b38cd491df4"
NEW = "f90b50605b1b4c184cd670e980665f26df109595"
SCENES = [
    "A red lighthouse at dusk",
    "A bicycle in the rain outside a bakery",
    "A fox crossing a frozen lake",
    "A ferry leaving Copenhagen in the fog",
]
SEEDS = [17, 42, 91]


def replay(writer, scene, seed, count):
    # Both versions retain their normal retry policy. Replace only the entropy
    # sources so each call starts from a known seed, with a different retry seed.
    rng = random.Random(seed)
    make_rng = np.random.default_rng
    with patch.object(writer, "os", create=True) as system, patch.object(
        np.random, "default_rng", side_effect=lambda: make_rng(rng.getrandbits(32))
    ):
        system.urandom.side_effect = rng.randbytes
        try:
            poem = writer.write_haiku(scene)
        except ValueError as exc:
            if str(exc) not in ("The writer did not return a three-line poem.",
                                "The writer could not match the selected syllable pattern."):
                raise
            return None
    return {"text": poem, "counts": [count(line) for line in poem.splitlines()]}


def main():
    with tempfile.TemporaryDirectory() as folder:
        # Use the two pinned source trees without switching the application checkout.
        for name, revision, file in [
            ("older", OLD, "generation.py"), ("newer", NEW, "generation.py"),
            ("meter", NEW, "meter.py"),
        ]:
            source = subprocess.check_output(["git", "show", f"{revision}:{file}"], cwd=APP)
            Path(folder, name + ".py").write_bytes(source)
        sys.path.insert(0, folder)
        import older, newer, meter

        assert older.TEXT_REVISION == newer.TEXT_REVISION
        assert older.TEXT_MODEL == newer.TEXT_MODEL
        model = Path(snapshot_download(newer.TEXT_MODEL, revision=newer.TEXT_REVISION,
                                       local_files_only=True))
        results = []
        with patch.object(older, "_download", return_value=model), patch.object(
            newer, "_download", return_value=model
        ):
            for scene in SCENES:
                for seed in SEEDS:
                    row = {"scene": scene, "seed": seed}
                    for key, writer in (("before", older), ("after", newer)):
                        row[key] = replay(writer, scene, seed, meter.line_count)
                        print(scene, seed, key, row[key], flush=True)
                    results.append(row)
        output = SITE / "src/data/verse.json"
        output.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
