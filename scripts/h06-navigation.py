"""Prepare private H06 shell and breadcrumb patches from the preserved handoff."""
import csv
import hashlib
import io
import json
import re
from datetime import datetime
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZipFile
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source-data/handoff/2026-12-05"
PRIVATE = ROOT / ".data/h06/navigation.json"
EXPECTED_ZIP = "8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75"
# The supplier specifies the index as menu inventory, but leaves selection/order to the build.
HEADER_IDS = ("013", "038", "014", "042", "051")
FOOTER_IDS = ("013", "038", "014", "042", "046", "051", "054", "055", "057", "058", "059", "061")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def source_line(text, pattern):
    matches = [(n, m) for n, line in enumerate(text.splitlines(), 1)
               if (m := re.fullmatch(pattern, line))]
    if len(matches) != 1:
        raise ValueError(f"Expected one source line for {pattern!r}; found {len(matches)}")
    return matches[0]


def prepare():
    archive_path = next(SOURCE.glob("*.zip"))
    if digest(archive_path.read_bytes()) != EXPECTED_ZIP:
        raise ValueError("Source archive differs from the accepted handoff.")
    manifest = json.loads((SOURCE / "manifest.json").read_text())
    entries = {e["path"]: e["sha256"].lower() for e in manifest["entries"]
               if e["container"] == archive_path.name}
    receipts = {}
    with ZipFile(archive_path) as archive:
        root, = [n[:-len("START-HERE.md")] for n in archive.namelist() if n.endswith("/START-HERE.md")]

        def read(path):
            raw = archive.read(root + path)
            receipts[path] = digest(raw)
            if receipts[path] != entries[root + path]:
                raise ValueError(f"Manifest mismatch for {path}")
            return raw.decode("utf-8-sig")

        overview = read("START-HERE.md")
        notes = read("5-site-wide/site-wide-technical-notes.md")
        index = list(csv.DictReader(io.StringIO(read("page-index.csv"))))
        paths = {r["Page number"]: r["URL path"] for r in index}
        if list(paths) != [f"{n:03d}" for n in range(1, 62)] or len(set(paths.values())) != 61:
            raise ValueError("Incomplete or ambiguous page inventory.")
        trails = {}
        pages = {}
        for row_number, row in enumerate(index, 2):
            key = row["Page number"]
            path = paths[key]
            body = read(row["File"])
            entries_for_page = {"indexRow": row_number, "path": path, "file": row["File"],
                                "indexLabel": row["Page"]}
            pages[key] = entries_for_page
            if path == "/":
                if "**BreadcrumbList**" in body:
                    raise ValueError("Homepage breadcrumb source changed.")
                continue
            line, match = source_line(body, r"- \*\*BreadcrumbList\*\* matching the visible breadcrumb trail: (.+)\.")
            trail = tuple(match[1].split(" > "))
            if len(trail) < 2 or trail[0] != "Home" or trail in trails:
                raise ValueError(f"Unexpected trail for {key}")
            trails[trail] = key
            entries_for_page.update(labels=trail, sourceLine=line)

    for labels, key in trails.items():
        parents, missing = [], []
        for end in range(2, len(labels)):
            ancestor_key = trails.get(labels[:end])
            if ancestor_key is None:
                missing.append(labels[end - 1])
            else:
                ancestor_path = paths[ancestor_key]
                if not paths[key].startswith(ancestor_path):
                    raise ValueError(f"Unexpected breadcrumb hierarchy for {key}")
                parents.append({"label": labels[end - 1], "href": ancestor_path})
        # Withhold the whole page patch if a required destination lacks source evidence.
        pages[key]["unresolvedParents"] = missing
        if not missing:
            pages[key]["patch"] = {"breadcrumbLabel": labels[-1], "breadcrumbParents": parents}

    name_line, name = source_line(overview, r"- The business name is always written in full: (.+?)\. Never shorten it\.")
    phone_line, phone = source_line(overview, r"- The only phone number is ([0-9 ]+)\. If any other number appears anywhere on the site, remove it\.")
    hours_line, hours = source_line(overview, r"- The business is open (.+?)\. Do not show other opening hours\.")
    footer_line, footer = source_line(notes, r"- Footer shows: (.+?)\.")
    identity_line, identity = source_line(overview, r"- The business name and ABN are: (.+?)\. Show this line in the site footer and on the Privacy and Terms pages\.")
    if footer[1] != identity[1] or not footer[1].startswith(name[1] + ", ABN "):
        raise ValueError("Footer identity sources disagree.")
    year_line, _ = source_line(notes, r"- Footer year is current\..*")

    def link(key, short=False):
        page = pages[key]
        label = page["labels"][-1] if short else page["indexLabel"]
        return {"label": label, "href": page["path"]}

    # Merge only these fields onto a fresh settings draft when its referenced routes are eligible.
    year = datetime.now(ZoneInfo("Australia/Sydney")).year
    patch = {
        "name": name[1], "phone": phone[1], "phoneHref": "tel:" + phone[1].replace(" ", ""),
        "utilityText": hours[1], "footerNote": footer[1], "copyright": f"© {year} {name[1]}",
        "navigation": [link(key, short=True) for key in HEADER_IDS],
        "footerLinks": [link(key) for key in FOOTER_IDS],
        "headerAction": link("053"), "footerAction": link("053"),
    }
    return {
        "schema": 1, "originalSha256": EXPECTED_ZIP, "sourceFiles": receipts, "pages": pages,
        "shellPatch": patch, "shellSource": {
            "START-HERE.md": {"name": name_line, "phone": phone_line, "hours": hours_line, "identity": identity_line},
            "5-site-wide/site-wide-technical-notes.md": {"identity": footer_line, "currentYear": year_line},
            "headerIds": HEADER_IDS, "footerIds": FOOTER_IDS, "quoteActionId": "053",
        }, "activeApply": False, "publication": False,
    }


if __name__ == "__main__":
    artifact = prepare()
    PRIVATE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=PRIVATE.parent, delete=False) as output:
        temporary = Path(output.name)
        json.dump(artifact, output, indent=2, ensure_ascii=False)
        output.write("\n")
    temporary.replace(PRIVATE)
    print(f"{len(artifact['pages'])} indexed pages, "
          f"{sum('patch' in page for page in artifact['pages'].values())} complete breadcrumb patches.")
