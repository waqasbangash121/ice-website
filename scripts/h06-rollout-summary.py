"""Reconcile independently prepared H06 draft packets against the original page ledger."""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / ".data/h06"
DOCS = ROOT / "docs"


def load(path):
    return json.loads(path.read_bytes())


def build():
    source = load(ROOT / ".data/handoff-imports/evidence.json")
    layouts = load(DATA / "layouts/candidates.json")
    routes = {p["itemId"]: p for p in layouts["assignments"]}
    if "publicationSupportedBlockTypes" not in layouts:
        raise ValueError("Regenerate layout candidates with scripts/h06-layouts.mts")
    public_support = set(layouts["publicationSupportedBlockTypes"])
    images = load(DATA / "media/placements.json")
    navigation = load(DATA / "navigation.json")
    pages = load(DOCS / "handoff-audit/pages.json")
    with (DOCS / "handoff-audit/page-fields.csv").open(newline="") as f:
        copy = defaultdict(set)
        for row in csv.DictReader(f):
            copy[row["item_id"]].add(f"{row['item_id']}:{row['block']}:{row['field']}")
    ops = defaultdict(list)
    drafts = {}
    digests = []
    for n in range(1, 18):
        packet = load(DATA / f"first-wave/pages/page-{n:03d}.json")
        ops[packet["itemId"]].extend(packet["operations"])
        drafts[packet["itemId"]] = packet["privateLayoutCandidate"]["page"]
        digests.append(packet["evidenceHash"])
    cities = load(DATA / "cities.json")
    digests.append(cities["evidenceHash"])
    for page in cities["inputs"]:
        ops[page["item"]].extend(page["operations"])
        drafts[page["item"]] = page["privateLayoutCandidate"]["page"]
    for name, key in (("editorial-inputs", "items"), ("final-rollout-inputs", "manifests")):
        packet = load(DATA / f"{name}.json")
        digests.append(packet["evidenceHash"])
        for op in packet["operations"]:
            ops[op["itemId"]].append(op)
        drafts.update((entry["itemId"], entry["page"]) for entry in packet[key])
    digest = hashlib.sha256(json.dumps({k:v for k,v in source.items() if k != "sources"},
        ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    if set(digests) != {digest} or images["sourceSha256"] != source["originalSha256"]:
        raise ValueError("Regenerate all wave packets from the same verified evidence")

    report = []
    seen = set()
    for page in pages:
        item = page["item_id"]
        item_ops = ops[item]
        if not item_ops or source["routes"][item] != page["path"] or routes[item]["source"]["sha256"] != page["sha256"].lower():
            raise ValueError(f"Missing or inconsistent source identity for {item}")
        for op in item_ops:
            if (op["kind"] != "blocks" or op["itemId"] != item or op["version"] is not None
                    or op["id"] in seen or op["source"]["sha256"] != page["sha256"].lower()):
                raise ValueError(f"Duplicate or invalid draft block operation for {item}")
            seen.add(op["id"])
        projections = {p["fieldId"] for op in item_ops for p in op["projections"]}
        prepared = {op["content"]["type"] for op in item_ops}
        if len(copy[item]) != page["copy_fields"]:
            raise ValueError(f"Copy count mismatch for {item}")
        draft = drafts[item]
        if draft["template"] != routes[item]["layout"]:
            raise ValueError(f"Draft layout assignment mismatch for {item}")
        enabled = [slot for slot in draft["placements"] if slot["enabled"]]
        unbound = [{"slot": slot["slot"], "type": slot["type"]} for slot in enabled if not slot["ref"]]
        draft_only = [{"slot": slot["slot"], "type": slot["type"]}
                      for slot in enabled if slot["ref"] and slot["type"] not in public_support]
        report.append({
            "itemId": item, "layout": routes[item]["layout"], "sourceCopyRows": len(copy[item]),
            "draftBlocks": len(item_ops), "sourceCopyRowsReferencedByBlockProjections":len(copy[item] & projections),
            "sourceSlotTypesWithoutDraftBlock": [t for t in page["source_blocks"] if t != "META" and t not in prepared],
            "templateApprovalIssues": routes[item]["publicationIssues"],
            "enabledUnboundSlots": unbound,
            "enabledDraftOnlySlots": draft_only,
            "heldMediaRows": sum(r["itemId"] == item and r.get("held", False) for r in images["rows"]),
            "sourceHolds": [h["id"] for h in source["holds"] if h["itemId"] == item],
            "unresolvedBreadcrumbParents": navigation["pages"].get(item[-3:], {}).get("unresolvedParents", []),
        })
    if len(report) != 61 or set(ops) != set(routes) or set(drafts) != set(routes) or sum(len(x) for x in copy.values()) != 4918:
        raise ValueError("The original 61 pages and 4,918 copy rows must all reconcile")
    return {
        "schema":1, "sourceSha256": source["originalSha256"], "sourceEvidenceHash": digest,
        "scope":"Offline source preparation only. Block counts do not establish page approval or staging readiness.",
        "preparedPages":len(report), "sourceCopyRows":4918, "blockOperations":len(seen),
        "uniqueLayouts":len(layouts["operations"]), "sourceBindings":len(source["bindings"]),
        "intentionalHolds":len(source["holds"]), "activeBackendRevision":None, "activeImports":0,
        "stagingVerified":0, "pages":report,
    }


if __name__ == "__main__":
    report = build()
    path = DOCS / "h06/rollout.json"
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{report['preparedPages']} page packets, {report['blockOperations']} distinct block operations, "
          f"{report['uniqueLayouts']} source layouts; active imports: 0.")
