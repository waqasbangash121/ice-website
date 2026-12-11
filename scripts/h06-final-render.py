"""Check the actual static markup of the 13 private final-wave page candidates."""
import json
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / ".data/h06"


class PageMarkup(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.headings = []
        self.text = []
        self.document = []
        self.policy_depth = 0
        self.capturing = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag in {"a", "h1", "h2", "h3", "h4", "h5"}:
            self.capturing[tag] = (attrs, [])
        if tag == "div" and (self.policy_depth or "policy-source" in attrs.get("class", "").split()):
            self.policy_depth += 1

    def handle_endtag(self, tag):
        if tag in self.capturing:
            attrs, parts = self.capturing.pop(tag)
            value = "".join(parts)
            if tag == "a":
                self.links.append((attrs.get("href", ""), value))
            else:
                self.headings.append((tag, attrs.get("id"), value))
        if tag == "div" and self.policy_depth:
            self.policy_depth -= 1

    def handle_data(self, data):
        self.text.append(data)
        for _, parts in self.capturing.values():
            parts.append(data)
        if self.policy_depth:
            self.document.append(data)


def verify():
    packet = json.loads((PRIVATE / "final-rollout-inputs.json").read_text())
    blocks = {op["id"]: op["content"] for op in packet["operations"]}
    results = []
    for entry in packet["manifests"]:
        item, page = entry["itemId"], entry["page"]
        dom = PageMarkup()
        dom.feed((PRIVATE / "final-pages" / (item + ".html")).read_text())
        dom.close()
        assert len(dom.ids) == len(set(dom.ids)), item + " duplicate anchor"
        hero = blocks[page["placements"][0]["ref"]]
        assert [title for tag, _, title in dom.headings if tag == "h1"] == [hero["title"]], item
        visible_text = "".join(dom.text)
        for instruction in ("LEAVE BLANK.", "DO NOT BUILD.", "BUILD FROM THE POLICY TEXT.", "Paste it word for word."):
            assert instruction not in visible_text, item + " exposes source instructions"
        for hold in entry["holds"]:
            if hold["instruction"] in {"LEAVE BLANK", "DO NOT BUILD"}:
                for row in entry["fields"]:
                    if row["fieldId"] == hold["fieldId"]:
                        assert row["value"] not in visible_text
        if entry["contents"]:
            record = next(blocks[p["ref"]] for p in page["placements"] if p["type"] == "B37")
            doc = record["policy"]["sourceDocument"]
            assert "".join(dom.document) == doc["text"], item + " legal text changed in markup"
            for heading in entry["contents"]:
                assert ("#" + heading["id"], heading["label"]) in dom.links
                assert [(i, t) for _, i, t in dom.headings].count((heading["id"], heading["label"])) == 1
        seen_missing = Counter()
        for href, _ in dom.links:
            parsed = urlsplit(href)
            local = not parsed.scheme and not parsed.netloc and parsed.path.rstrip("/") in {"", page["path"].rstrip("/")}
            if local and parsed.fragment and parsed.fragment not in dom.ids:
                seen_missing[parsed.fragment] += 1
        if item == "page-057":
            assert dom.ids.count("report-form") == 1, "Reporting preview must render its own form anchor once"
            assert sum(urlsplit(href).fragment == "report-form" for href, _ in dom.links) == 2
        # Withheld proof stays private even when a source link points to it.
        expected = {"page-049": {"block-b26"}, "page-050": {"block-b13"}}
        unexpected = set(seen_missing) - expected.get(item, set())
        assert not unexpected, f"{item}: unexpected missing anchor {unexpected}"
        results.append({"itemId": item, "h1Verified": True, "sourceInstructionsHidden": True,
                        "sourcePolicyTargets": len(entry["contents"]), "unresolvedSamePageLinks": dict(seen_missing)})
    receipt = {"schema": 1, "verification": "Static Next component output, no client hydration or CMS writes",
               "pages": results, "stagingReady": False}
    (ROOT / "docs/h06/final-render.json").write_text(json.dumps(receipt, indent=2) + "\n")
    print(f"{len(results)} page renders checked; {sum(r['sourcePolicyTargets'] for r in results)} exact policy contents targets")


if __name__ == "__main__":
    verify()
