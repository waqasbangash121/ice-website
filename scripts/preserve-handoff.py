"""Preserve supplied source bytes; verify existing copies without overwriting."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import zipfile

EXPECTED = {
    "Instant_Cleaning_Experts_developer_handoff (1).zip": "8319A12EB2782A53FB87E7934A8D2747F34244D1F58B4B03A0DB5C58D191FE75",
    "calculator-and-suburb-search-brief.md": "0E8E2F715B506E2A7B28BC4A8FADC2B45CD4163622B3776D2CD57A5E8622EE16",
}

def digest(data):
    return hashlib.sha256(data).hexdigest().upper()

def preserve(path, data):
    if path.exists():
        if path.read_bytes() != data:
            raise ValueError(f"Preserved baseline differs: {path}")
    else:
        with path.open("xb") as output:
            output.write(data)

def inventory(data, container):
    rows = []
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        names = [entry.filename for entry in archive.infolist() if not entry.is_dir()]
        if len(names) != len(set(names)):
            raise ValueError(f"Duplicate entry paths: {container}")
        for entry in archive.infolist():
            if entry.is_dir():
                continue
            body = archive.read(entry)  # checks ZIP CRC as well
            rows.append(dict(container=container, path=entry.filename,
                             bytes=len(body), sha256=digest(body)))
            if entry.filename.lower().endswith(".zip"):
                rows.extend(inventory(body, container + "!/" + entry.filename))
    return rows

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-directory", type=Path,
                        default=Path("/mnt/c/Users/Waqas Hanif/Downloads"))
    args = parser.parse_args()
    target = Path(__file__).resolve().parents[1] / "source-data/handoff/2026-12-05"
    bodies = {}
    for name, expected in EXPECTED.items():
        body = (args.source_directory / name).read_bytes()
        if digest(body) != expected:
            raise ValueError(f"Supplied source hash mismatch: {name}")
        bodies[name] = body
    entries = inventory(bodies[next(iter(EXPECTED))], next(iter(EXPECTED)))
    manifest = dict(schema=1, version="2026-12-05", algorithm="SHA-256",
                    sources=[dict(path=name, bytes=len(body), sha256=digest(body))
                             for name, body in bodies.items()],
                    entries=sorted(entries, key=lambda row: (row["container"], row["path"])))
    target.mkdir(parents=True, exist_ok=True)
    for name, body in bodies.items():
        preserve(target / name, body)
    preserve(target / "manifest.json", (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode())
    print(f"Verified {len(bodies)} source files and {len(entries)} archive entries, including nested archives.")

if __name__ == "__main__":
    main()
