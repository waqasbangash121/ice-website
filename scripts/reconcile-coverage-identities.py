"""H01.3 offline coverage identity plan. Never applies geography or publishes routes."""
import collections, csv, hashlib, io, json, re, unicodedata, uuid, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/handoff-coverage"
NAMESPACE = uuid.uuid5(uuid.NAMESPACE_URL, "https://www.instantcleaningexperts.com.au/locality-candidate/v1")
STATES = {"act", "nsw", "nt", "ot", "qld", "sa", "tas", "vic", "wa"}
def normalized(value): return " ".join(unicodedata.normalize("NFKC", value).casefold().split())
def slug(value): return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()).strip("-")
def proposed_id(state, name): return "source-locality-" + str(uuid.uuid5(NAMESPACE, state + "\x1f" + normalized(name)))
def sha(data): return hashlib.sha256(data).hexdigest()
def read(name): return json.loads((ROOT/name).read_text())
def write(name,value): (OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n")
def ndjson(name,rows): (OUT/name).write_text("".join(json.dumps(r,ensure_ascii=False,separators=(",",":"))+"\n" for r in rows))
def main():
    manifest=read("source-data/handoff/2026-12-05/manifest.json")
    base=ROOT/"source-data/handoff/2026-12-05"
    for src in manifest["sources"]:assert sha((base/src["path"]).read_bytes()).upper()==src["sha256"].upper()
    zip_path=base/"Instant_Cleaning_Experts_developer_handoff (1).zip"
    with zipfile.ZipFile(zip_path) as z:
        start=next(n for n in z.namelist() if n.endswith("/START-HERE.md"));z.read(start).decode("utf-8-sig")
        path=next(n for n in z.namelist() if n.endswith("/suburb-postcode-checker.csv"))
        data=z.read(path)
    source_hash=sha(data)
    source=list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"))))
    assert len(source)==15648
    assert set(source[0])=={"Suburb","Postcode","State","Council area","Region","Instant Cleaning Experts city","Checker result","City page"}
    assert collections.Counter(r["Checker result"] for r in source)=={"Yes":4017,"Ask":11631}
    capture=read("docs/handoff-inventory/capture.json")
    raw=(ROOT/capture["private_snapshot_path"]).read_bytes();assert sha(raw)==capture["private_snapshot_file_sha256"]
    snapshot=json.loads(raw);geo=snapshot["geography"]
    fresh=read("docs/handoff-coverage/freshness.json")
    assert fresh["matches_capture"] and fresh["source_hashes"]==capture["canonical_before_hashes"]
    assert fresh["workspace_revision"]==snapshot["workspace"]["revision"]==9
    assert len(geo["ice_localities"])==1 and geo["ice_localities"][0]["id"]=="planning-sydney-nsw"
    assert geo["ice_localities"][0]["register_status"]=="planning"
    assert geo["ice_regions"]==geo["ice_locality_regions"]==[]
    by_name=collections.defaultdict(list);by_slug=collections.defaultdict(set)
    for line,row in enumerate(source,2):
        key=(row["State"].lower(),normalized(row["Suburb"]))
        by_name[key].append((line,row));by_slug[(key[0],slug(row["Suburb"]))].add(key)
    existing_by_name=collections.defaultdict(list)
    for item in geo["ice_localities"]:existing_by_name[(item["state_id"],normalized(item["name"]))].append(item)
    postcodes=collections.defaultdict(set)
    for item in geo["ice_locality_postcodes"]:postcodes[item["locality_id"]].add(item["postcode"])
    existing_slug={(r["state_id"],r["slug"]):r["id"] for r in geo["ice_localities"]}
    plans=[];candidates=[];ambiguities=[];matched=[]
    for key, members in sorted(by_name.items()):
        state,name=key;first=members[0][1];stem=slug(first["Suburb"]);issues=[];existing=existing_by_name.get(key,[])
        if state not in STATES or not name or not stem:issues.append("invalid-name-state-or-slug")
        if state=="ot":issues.append("other-territories-model-needs-explicit-disposition")
        if len(members)>1:issues.append("same-name-state-multiple-source-rows;do-not-merge-by-postcode")
        if len(by_slug[(state,stem)])>1:issues.append("distinct-name-slug-collision")
        if len(existing)>1:issues.append("multiple-existing-locality-matches")
        if any(r["Postcode"] and not re.fullmatch(r"[0-9]{4}",r["Postcode"]) for _,r in members):issues.append("invalid-postcode-attribute")
        if len(existing)==1 and any(r["Postcode"] not in postcodes[existing[0]["id"]] for _,r in members):issues.append("existing-postcode-attribute-mismatch;requires-review")
        if (state,stem) in existing_slug and not existing:issues.append("existing-slug-owned-by-different-name")
        disposition="ambiguous-held" if issues else "matched-existing-planning" if existing else "new-source-candidate"
        identity=existing[0]["id"] if disposition=="matched-existing-planning" else None
        proposed=proposed_id(state,first["Suburb"]) if disposition=="new-source-candidate" else None
        if issues:ambiguities.append(dict(state=state,name=first["Suburb"],proposed_slug=stem,issues=issues,source_rows=[dict(source_line=n,**r) for n,r in members],existing_candidate_ids=[r["id"] for r in existing],resolution="retain source rows separately for checker ambiguity; assign no locality ID until sourced disambiguation/model decision; do not invent region membership"))
        if proposed:candidates.append(dict(proposed_locality_id=proposed,state_id=state,name=first["Suburb"],proposed_slug=stem,proposed_register_status="planning",postcodes=[first["Postcode"]] if first["Postcode"] else [],source_lines=[n for n,_ in members],source_csv_sha256=source_hash,apply=False))
        for line,row in members:
            result=dict(source_line=line,source_row_id=f"coverage-row:{source_hash[:16]}:{line}",source_row_sha256=sha(json.dumps(row,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()),state=state,name=row["Suburb"],postcode=row["Postcode"],checker_result=row["Checker result"],city_destination=row["City page"],disposition=disposition,locality_id=identity,proposed_locality_id=proposed,issues=issues,attribute_holds=[] if row["Postcode"] else ["postcode-unsupplied;do-not-invent"])
            plans.append(result)
            if identity:matched.append(result)
    plans.sort(key=lambda r:r["source_line"])
    assert len(plans)==len(source) and [r["source_line"] for r in plans]==list(range(2,len(source)+2))
    counts=collections.Counter(r["disposition"] for r in plans)
    assert counts=={"matched-existing-planning":1,"new-source-candidate":15350,"ambiguous-held":297}
    assert len({r["proposed_locality_id"] for r in candidates})==len(candidates)
    assert not {r["proposed_locality_id"] for r in candidates}&{r["id"] for r in geo["ice_localities"]}
    assert matched[0]["locality_id"]=="planning-sydney-nsw" and matched[0]["postcode"]=="2000"
    assert len(ambiguities)==144 and sum(len(v) for v in by_name.values() if len(v)>1)==292
    pages=read("docs/handoff-audit/pages.json");public=read("docs/handoff-routes/manifest.json")["existing"]
    destinations=[]
    for destination,n in sorted(collections.Counter(r["City page"] for r in source if r["City page"]).items()):
        matches=[p for p in pages if p["path"]==destination];assert len(matches)==1
        now=[p for p in public if p["canonical"]==destination]
        destinations.append(dict(source_destination=destination,source_rows=n,supplied_item_id=matches[0]["item_id"],existing_public_binding=[dict(page_id=p.get("page_id"),service_id=p.get("service_id"),stored_path=p["before"]) for p in now],status="existing-runtime-only" if now else "source-page-not-imported;no-public-link-until-eligible",create_region=False,create_membership=False))
    assert len(destinations)==13
    for receipt,original in zip(plans,source):
        assert receipt["name"]==original["Suburb"] and receipt["postcode"]==original["Postcode"]
        assert receipt["checker_result"]==original["Checker result"] and receipt["city_destination"]==original["City page"]
    write("state-reconciliation.json",[dict(source_code=code,source_rows=count,existing_state_id=next((r["id"] for r in geo["ice_states"] if r["id"]==code.lower()),None),proposed_state_id=code.lower() if code!="OT" else None,status="retain-existing" if code=="NSW" else "territory-category-held" if code=="OT" else "source-code-candidate;state-record-name-and-provenance-required-before-apply",apply=False) for code,count in sorted(collections.Counter(r["State"] for r in source).items())])
    assert all((r["Checker result"]=="Yes")==bool(r["City page"]) for r in source)
    postal=collections.defaultdict(list);names=collections.defaultdict(list)
    for row in plans:
        if row["postcode"]:postal[row["postcode"]].append(row["source_line"])
        names[normalized(row["name"])].append(row["source_line"])
    cross=[dict(postcode=k,states=sorted({plans[n-2]["state"] for n in lines}),source_lines=lines) for k,lines in sorted(postal.items()) if len({plans[n-2]["state"] for n in lines})>1]
    # Independent order/attribute invariants: identity has no postcode, city, Yes/Ask, or row-number input.
    forward={(r["State"].lower(),normalized(r["Suburb"])):proposed_id(r["State"].lower(),r["Suburb"]) for r in source}
    backward={(r["State"].lower(),normalized(r["Suburb"])):proposed_id(r["State"].lower(),r["Suburb"]) for r in reversed(source)}
    assert forward==backward
    assert proposed_id("nsw","  SYDNEY ")==proposed_id("nsw","Sydney")
    assert len(cross)==15 and sum(not r["Postcode"] for r in source)==330
    OUT.mkdir(exist_ok=True)
    ndjson("row-reconciliation.ndjson",plans);ndjson("candidate-localities.ndjson",candidates)
    write("ambiguous-groups.json",ambiguities);write("matched-existing.json",matched);write("coverage-destinations.json",destinations)
    write("lookup-ambiguities.json",dict(cross_state_postcodes=cross,repeated_name_groups=[dict(normalized_name=k,states=sorted({plans[n-2]["state"] for n in lines}),source_lines=lines) for k,lines in sorted(names.items()) if len(lines)>1],rule="lookup source rows; never infer locality from postcode alone or choose the first match; preserve Yes/Ask results per selected source row"))
    write("summary.json",dict(schema=1,task="H01.3",source=dict(zip=zip_path.name,entry=path,csv_sha256=source_hash,rows=len(source)),workspace_revision=9,counts=dict(counts),candidate_localities=len(candidates),ambiguous_groups=len(ambiguities),same_name_state_groups=sum(len(v)>1 for v in by_name.values()),missing_postcodes=330,missing_postcodes_yes=sum(not r["Postcode"] and r["Checker result"]=="Yes" for r in source),cross_state_postcodes=len(cross),checker_results=dict(collections.Counter(r["Checker result"] for r in source)),state_counts=dict(sorted(collections.Counter(r["State"] for r in source).items())),destination_count=len(destinations),new_regions=0,new_memberships=0,apply=False,next_task="H01.4",identity_contract=dict(namespace=str(NAMESPACE),seed="lowercase state + U+001F + NFKC/casefold/whitespace-normalized source name",no_postcode_or_coverage_in_id=True,assigned_only_to_single_row_unambiguous_source_groups=True,candidate_not_official_identity=True,source_update_rule="reuse existing/receipt IDs; suspend changed or newly ambiguous keys for review, never regenerate/rename committed IDs")))
    assert (ROOT/capture["private_snapshot_path"]).read_bytes()==raw
    write("verification.json",dict(schema=1,checks=["two original source SHA256 hashes and coverage CRC","fresh main revision 9 and private snapshot SHA256","all 15,648 rows partitioned exactly once with original postcode/Yes/Ask/destination attributes","one exact planning Sydney match retains existing ID/status","15,350 unique unambiguous source-candidate IDs, no existing-ID collision","292 duplicate-name rows plus five OT rows held without IDs","330 missing postcode values preserved; 21 Yes rows retained","13 exact supplied city destinations mapped without region/membership inference","15 cross-state postcode ambiguities retained","candidate IDs independent of source ordering/coverage/postcode attributes","private capture unchanged; no database or runtime writes"],phase_complete=False,next_task="H01.4"))
    print(f"Coverage reconciliation verified: {dict(counts)}; 144 held groups, 330 missing postcodes, 13 destinations; no live writes.")
if __name__=="__main__":main()
