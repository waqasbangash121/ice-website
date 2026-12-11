#!/usr/bin/env python3
"""Reconcile the release inventory and optionally crawl one explicit deployment."""

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import csv
from dataclasses import dataclass
from datetime import datetime, timezone
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
MAX_BODY = 4 * 1024 * 1024
WORKERS = 4
PRIVATE_ROOTS = {"admin", "api", "_next"}
PUBLIC_PATH = re.compile(r"/(?:[a-z0-9-]+/)*[a-z0-9-]*", re.I)
NON_INDEXED = {"/search/", "/404/", "/end-of-lease-cleaning-comparison/",
               "/property-handover-cleaning/", "/urgent-availability-for-end-of-lease-cleaning-in-sydney/",
               "/end-of-lease-cleaning-polished/"}


def load(name):
    return json.loads((ROOT / "docs" / name).read_text(encoding="utf-8"))


def unique_by(rows, key, label):
    result = {row[key]: row for row in rows}
    if len(result) != len(rows):
        raise ValueError(f"Duplicate {key} in {label}.")
    return result


def release_inventory():
    pages = load("handoff-audit/pages.json")
    blogs = load("handoff-audit/blogs.json")
    manifest = load("handoff-routes/manifest.json")
    rollout = load("h06/rollout.json")
    proof_holds = load("handoff-decisions/derived-proof-holds.json")
    with (ROOT / "docs/HANDOFF-PROGRESS.csv").open(encoding="utf-8", newline="") as file:
        tracker = unique_by(list(csv.DictReader(file)), "item_id", "handoff tracker")
    source = unique_by(pages + blogs, "item_id", "source inventory")
    supplied = unique_by(manifest["supplied"], "item_id", "route manifest")
    wave = unique_by(rollout["pages"], "itemId", "H06 page ledger")
    if (len(pages), len(blogs)) != (61, 200) or source.keys() != supplied.keys() or source.keys() != tracker.keys():
        raise ValueError("Expected the same 61 pages and 200 posts in all source inventories.")
    if set(wave) != {page["item_id"] for page in pages}:
        raise ValueError("H06 page ledger does not match the 61 source pages.")
    unique_by(manifest["supplied"], "canonical", "source routes")
    if len(manifest["legacy_redirects"]) != 24 or len(manifest["aliases"]) != 4:
        raise ValueError("Expected 24 historical redirects and four stored route aliases.")
    proof_by_item = Counter(hold["item_id"] for hold in proof_holds)
    entries = []
    for item, row in source.items():
        path = row["path"] if item in wave else row["metadata"]["slug"]
        route = supplied[item]
        progress = tracker[item]
        kind, phase = ("page", "H06") if item in wave else ("blog", "H07")
        source_path = row["source"] if item in wave else row["archive"] + "!/" + row["source"]
        if (path != route["path"] or route["canonical"] != path or path != progress["url"] or
                progress["kind"] != kind or progress["delivery_phase"] != phase or source_path != progress["source"]):
            raise ValueError(f"Source, route and tracker disagree for {item}.")
        prepared = wave.get(item, {})
        status = {"not-published;must-return-404": 404, "existing-public-runtime;source-not-imported": 200}[route["status"]]
        if not re.fullmatch(r"[a-f0-9]{64}", row["sha256"], re.I):
            raise ValueError(f"Invalid source digest for {item}.")
        entries.append({
            "itemId": item, "kind": kind, "path": path, "sourceSha256": row["sha256"].lower(),
            "baselineHttpStatus": status, "review": progress["review_status"], "staging": progress["staging_status"],
            "fieldHolds": int(progress["held_field_count"]), "proofHolds": proof_by_item[item],
            "heldMediaRows": prepared.get("heldMediaRows", 0),
            "unresolvedBreadcrumbParents": prepared.get("unresolvedBreadcrumbParents", []),
            "templateApprovalIssues": prepared.get("templateApprovalIssues", []),
        })
    field_holds = sum(row["fieldHolds"] for row in entries)
    if field_holds != 72 or len(proof_holds) != 18 or set(proof_by_item) - source.keys():
        raise ValueError("The release inventory must preserve 72 original field holds and 18 derived proof holds.")
    return manifest, {
        "sourcePages": len(pages), "sourcePosts": len(blogs), "sourceEntries": len(entries),
        "fieldHolds": field_holds, "proofHolds": len(proof_holds),
        "historicalRedirects": len(manifest["legacy_redirects"]), "storedAliases": len(manifest["aliases"]),
        "baselineStatusCounts": Counter(str(row["baselineHttpStatus"]) for row in entries),
        "reviewCounts": Counter(row["review"] for row in entries),
        "stagingCounts": Counter(row["staging"] for row in entries), "entries": entries,
    }


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


@dataclass
class Response:
    status: int | None
    body: bytes = b""
    robots: str = ""
    location: str = ""
    content_type: str = ""
    error: str = ""


def fetch(url, method="GET"):
    request = Request(url, method=method, headers={"User-Agent": "ICE-H09-read-only-audit/1"})
    opener = build_opener(NoRedirect())
    try:
        try:
            response = opener.open(request, timeout=12)
        except HTTPError as error:
            response = error
        with response:
            body = response.read(MAX_BODY + 1)
            if len(body) > MAX_BODY:
                return Response(response.code, error="body exceeds 4 MiB audit limit")
            return Response(response.code, body, response.headers.get("X-Robots-Tag", ""),
                            response.headers.get("Location", ""), response.headers.get_content_type())
    except (OSError, URLError, HTTPException) as error:
        return Response(None, error=type(error).__name__)


class Document(HTMLParser):
    def __init__(self, response):
        super().__init__(convert_charrefs=True)
        self.headings = 0
        self.ids = set()
        self.links = set()
        self.canonicals = []
        self.robots = [response.robots]
        self.feed(response.body.decode("utf-8", errors="replace"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "h1":
            self.headings += 1
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
        if tag == "a" and attrs.get("name"):
            self.ids.add(attrs["name"])
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and (attrs.get("name") or "").lower() in {"robots", "googlebot"}:
            self.robots.append(attrs.get("content") or "")

    @property
    def noindex(self):
        return any(re.search(r"\b(noindex|none)\b", robots, re.I) for robots in self.robots)


def origin_arg(value):
    url = urlsplit(value)
    local = url.hostname in {"localhost", "127.0.0.1", "::1"}
    if (url.scheme != "https" and not (local and url.scheme == "http") or not url.hostname or
            url.username or url.password or url.path not in ("", "/") or url.query or url.fragment):
        raise argparse.ArgumentTypeError("Use an HTTPS origin or an HTTP loopback origin, without credentials or a path.")
    return url.scheme + "://" + url.netloc


def crawl(origin, manifest, entries, release, indexing_open, legacy_origins):
    canonical = manifest["canonical_origin"]
    findings = []
    passed_checks = 0
    expected = {row["canonical"]: 200 for row in manifest["existing"] if row["code_public_eligibility"]}
    expected.update({row["path"]: 200 if release else row["baselineHttpStatus"] for row in entries})
    expected.update({"/search/": 200, "/h09-audit-not-found.txt": 404})
    profile = "release" if release else "captured-baseline"

    def record(category, path, passed, expected_value, actual):
        nonlocal passed_checks
        if passed:
            passed_checks += 1
        else:
            findings.append({"check": category, "path": path, "expected": expected_value, "observed": actual})

    home = fetch(origin + "/")
    if home.error or home.status in {401, 403, 429, 503}:
        record("origin reachable", "/", False, "public HTTP response", home.error or home.status)
        return {"origin": origin, "profile": profile, "indexingOpen": indexing_open,
                "routeCount": 1, "plannedRouteCount": len(expected), "passedChecks": 0, "findings": findings}

    def crawl_paths(paths):
        # Parse bodies on arrival. Only metadata, route status and rendered links stay in memory.
        with ThreadPoolExecutor(max_workers=WORKERS) as workers:
            for path, response in zip(paths, workers.map(fetch, [origin + path for path in paths])):
                remember(path, response)

    documents = {}
    responses = {}

    def remember(path, response):
        if not response.error and response.content_type == "text/html" and response.status in {200, 404}:
            documents[path] = Document(response)
        response.body = b""
        responses[path] = response

    remember("/", home)
    crawl_paths(sorted(expected.keys() - responses.keys()))
    for path in sorted(expected):
        response = responses[path]
        status = expected[path]
        record("route status", path, not response.error and response.status == status, status,
               response.error or response.status)
        if response.error or response.status != status:
            continue
        if response.content_type != "text/html":
            record("HTML content type", path, False, "text/html", response.content_type)
            continue
        doc = documents[path]
        noindex = not indexing_open or status == 404 or any(path.startswith(root) for root in NON_INDEXED)
        record("indexing directive", path, doc.noindex == noindex, "noindex" if noindex else "indexable",
               "noindex" if doc.noindex else "no noindex directive")
        if status == 200:
            record("H1 count", path, doc.headings == 1, 1, doc.headings)
            if path != "/search/":
                record("canonical", path, doc.canonicals == [canonical + path], canonical + path, doc.canonicals)

    head = fetch(origin + "/h09-audit-not-found.txt", "HEAD")
    record("HEAD 404", "/h09-audit-not-found.txt", head.status == 404, 404, head.error or head.status)
    robots = fetch(origin + "/robots.txt")
    blocks_all = bool(re.search(rb"(?im)^Disallow:\s*/\s*$", robots.body))
    robots_value = "crawl blocked" if blocks_all else "crawl open"
    record("robots.txt", "/robots.txt", not robots.error and robots.status == 200 and blocks_all != indexing_open,
           "crawl blocked" if not indexing_open else "crawl open", robots.error or
           (robots_value if robots.status == 200 else robots.status))

    sitemap = fetch(origin + "/sitemap.xml")
    if sitemap.status == 200 and not sitemap.error:
        try:
            root = ElementTree.fromstring(sitemap.body)
            locations = [child.text or "" for child in root.findall("./{*}url/{*}loc")]
            eligible = {canonical + path for path, status in expected.items()
                        if status == 200 and not any(path.startswith(prefix) for prefix in NON_INDEXED)}
            record("sitemap root", "/sitemap.xml", root.tag.rsplit("}", 1)[-1] == "urlset", "urlset", root.tag)
            record("sitemap duplicates", "/sitemap.xml", len(locations) == len(set(locations)), 0,
                   len(locations) - len(set(locations)))
            actual = set(locations)
            record("sitemap eligibility", "/sitemap.xml", actual == eligible, len(eligible),
                   {"entries": len(actual), "missing": sorted(eligible - actual), "unexpected": sorted(actual - eligible)})
        except ElementTree.ParseError:
            record("sitemap XML", "/sitemap.xml", False, "valid XML", "invalid XML")
    else:
        record("sitemap HTTP status", "/sitemap.xml", False, 200, sitemap.error or sitemap.status)

    all_paths = set(expected)
    links = set()
    for path, doc in documents.items():
        if expected[path] != 200:
            continue
        for href in doc.links:
            try:
                target = urlsplit(urljoin(origin + path, href))
            except ValueError:
                continue
            if target.scheme + "://" + target.netloc not in {origin, canonical}:
                continue
            target_path = target.path or "/"
            if not PUBLIC_PATH.fullmatch(target_path) or target_path.split("/")[1].lower() in PRIVATE_ROOTS:
                continue
            links.add((path, target_path, unquote(target.fragment)))
            all_paths.add(target_path)
    unvisited = sorted(all_paths - responses.keys())
    crawl_paths(unvisited)
    for source, target, fragment in sorted(links):
        response = responses[target]
        if response.status != 200 or response.error:
            record("internal link", source, False, 200,
                   {"destination": target, "http": response.error or response.status})
        elif fragment and (target not in documents or fragment not in documents[target].ids):
            record("internal anchor", source, False, "rendered fragment", target + "#" + fragment)

    redirect_plan = [(origin, row["before"], row["canonical"], True) for row in manifest["aliases"]]
    skipped_legacy = []
    for row in manifest["legacy_redirects"]:
        old = urlsplit(row["Old address"])
        old_origin = old.scheme + "://" + old.netloc
        if old_origin != origin and old_origin not in legacy_origins:
            skipped_legacy.append(row["Old address"])
            continue
        redirect_plan.append((old_origin, old.path, row["canonical_target"], release))
    campaign = "?utm_source=h09-audit"
    for host, path, destination, required in redirect_plan:
        if not required and expected.get(destination) != 200:
            skipped_legacy.append(host + path)
            continue
        response = fetch(host + path + campaign)
        location = urljoin(host + path, response.location) if response.location else ""
        target_host = canonical if host != origin or origin == canonical else origin
        target = target_host + destination + campaign
        observed_location = urlsplit(location)
        record("one-hop redirect", path, response.status == 301 and location == target, target,
               {"http": response.error or response.status, "location": observed_location.hostname or "",
                "path": observed_location.path, "campaignPreserved": observed_location.query == campaign[1:]})
        if response.status == 301 and location == target:
            dest = fetch(target)
            record("redirect destination", path, not dest.error and dest.status == 200, 200, dest.error or dest.status)

    return {"origin": origin, "profile": profile, "indexingOpen": indexing_open,
            "routeCount": len(expected), "distinctRenderedLinks": len(links), "passedChecks": passed_checks,
            "skippedHistoricalRedirects": sorted(skipped_legacy), "findings": findings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin", type=origin_arg, help="explicit origin to audit; omit for offline inventory")
    parser.add_argument("--release", action="store_true", help="expect all source routes to respond successfully")
    parser.add_argument("--indexing-open", action="store_true", help="expect indexing already enabled on the canonical origin")
    parser.add_argument("--legacy-origin", type=origin_arg, action="append", default=[],
                        help="add a verified HTTPS historical origin for redirect checks")
    args = parser.parse_args()
    if not args.origin and (args.release or args.indexing_open or args.legacy_origin):
        parser.error("Select an explicit --origin for HTTP checks.")
    try:
        manifest, inventory = release_inventory()
        historical = {urlsplit(row["Old address"]).scheme + "://" + urlsplit(row["Old address"]).netloc
                      for row in manifest["legacy_redirects"]}
        if args.indexing_open and (not args.release or args.origin != manifest["canonical_origin"]):
            parser.error("Opened indexing can only be checked for a release on the canonical origin.")
        if set(args.legacy_origin) - historical or args.legacy_origin and args.origin != manifest["canonical_origin"]:
            parser.error("Historical origin probes require the verified canonical target and a source-listed origin.")
        report = {"inventory": inventory, "hosted": None}
        if args.origin:
            report["hosted"] = crawl(args.origin, manifest, inventory["entries"], args.release, args.indexing_open,
                                     set(args.legacy_origin))
            report["hosted"]["completedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 1 if report["hosted"] and report["hosted"]["findings"] else 0
    except (KeyError, OSError, ValueError) as error:
        print(f"H09 audit failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
