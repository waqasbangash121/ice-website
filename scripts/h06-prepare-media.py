"""Materialize original held media for review in rollout order. No network or CMS access."""
import csv
import hashlib
import io
import json
import os
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source-data/handoff/2026-12-05"
OUTPUT = ROOT / ".data/h06/media"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_json(path):
    return json.loads(path.read_bytes())


def private_file(path, data):
    """Reuse an identical file and refuse to overwrite different review material."""
    if path.exists():
        if path.read_bytes() != data:
            raise ValueError(f"Different existing private artifact: {path.name}")
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp_path = Path(temp.name)
        try:
            temp.write(data)
            temp.flush()
            os.link(temp_path, path)
        finally:
            temp_path.unlink()


def prepare():
    sources = read_json(SOURCE / "manifest.json")["sources"]
    archive, = [entry for entry in sources if entry["path"].endswith(".zip")]
    path = SOURCE / archive["path"]
    archive_hash = sha(path.read_bytes())
    measured = read_json(ROOT / "docs/h02-media/source-verification.json")
    selections = read_json(ROOT / "docs/h02-media/selection-http.json")["selections"]
    if archive_hash != archive["sha256"].lower() or archive_hash != measured["sourceSha256"]:
        raise ValueError("Archive does not match the original source and measured receipts")
    checks = {item["rowId"]: item for item in measured["checks"]}
    by_row = {item["rowId"]: item for item in selections}
    if len(by_row) != len(selections) or len(checks) != len(measured["checks"]) or by_row.keys() != checks.keys():
        raise ValueError("Media row receipts differ")

    assets = {}
    rows = []
    with zipfile.ZipFile(path) as package:
        mapping, = [name for name in package.namelist() if name.endswith("/3-images/image-page-mapping.csv")]
        prefix = mapping.rsplit("/", 1)[0] + "/images-web-optimised/"
        originals = list(csv.DictReader(io.StringIO(package.read(mapping).decode("utf-8-sig"))))
        if len(originals) != len(checks):
            raise ValueError("Media ledger length differs from original CSV")
        row_lookup = {tuple(sorted(check["original"].items())): key for key, check in checks.items()}
        if len(row_lookup) != len(checks):
            raise ValueError("Ambiguous original media rows")
        for original in originals:
            row_id = row_lookup.pop(tuple(sorted(original.items())))
            check, selection = checks[row_id], by_row[row_id]
            item_id = "page-" + original["Page number"]
            if original != check["original"] or check["itemId"] != item_id or selection["itemId"] != item_id:
                raise ValueError(f"Mapping changed: {row_id}")
            if not check["measured"]:
                if original["Web-optimised file"] or original["Slot"] != "none needed" or selection.get("held") is not None:
                    raise ValueError(f"Invalid empty selection: {row_id}")
                rows.append({"itemId": item_id, "rowId": row_id, "disposition": "no-image"})
                continue
            filename = original["Web-optimised file"]
            data = package.read(prefix + filename)
            digest = sha(data)
            expected_ref = f"zip:{archive_hash}/3-images/image-page-mapping.csv#{row_id}"
            case_lead = original["Slot"] == "case study"
            if not case_lead:
                expected_ref += f";webp={filename};sha256={digest}"
            if (digest != check["measured"]["sha256"] or digest != selection["sourceSha256"]
                    or selection["sourceReference"] != expected_ref or original != selection["original"]
                    or selection["held"] is not True):
                raise ValueError(f"Asset, source receipt or review hold changed: {row_id}")
            assets[digest] = data
            rows.append({
                "itemId": item_id, "rowId": row_id, "file": f"assets/{digest}.webp",
                "disposition": "held-case-lead" if case_lead else "private-review", "source": original, "measurements": check["measured"],
                **{key: selection[key] for key in (("sourceReference", "held") if case_lead else
                    ("sourceReference", "type", "plannedVariantId", "slot", "targetId", "fit", "aspectRatio", "held"))},
            })
    rows.sort(key=lambda row: (row["itemId"], row["rowId"]))
    if len(assets) != 43 or sum(row.get("held") is True for row in rows) != 137:
        raise ValueError("Unexpected number of unique assets or held placements")
    OUTPUT.mkdir(parents=True, exist_ok=True, mode=0o700)
    dest = OUTPUT / "assets"
    dest.mkdir(parents=True, exist_ok=True, mode=0o700)
    for digest, data in assets.items():
        private_file(dest / f"{digest}.webp", data)
    payload = {"schema": 1, "sourceSha256": archive_hash, "rows": rows}
    private_file(OUTPUT / "placements.json", (json.dumps(payload, indent=2, ensure_ascii=False) + "\n").encode())
    print(f"{len(assets)} exact original WebPs, {len(rows)} placements, 137 held, 6 without images. Private files only.")


if __name__ == "__main__":
    prepare()
