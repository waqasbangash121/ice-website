"""H01.2 offline reference inventory; no runtime or CMS writes. Private values are hashed."""
import hashlib, io, json, re, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/handoff-identities"
def read(p): return json.loads((ROOT / p).read_text())
def sha(b): return hashlib.sha256(b).hexdigest()
def emit(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
def main():
    capture = read("docs/handoff-inventory/capture.json")
    raw = (ROOT / capture["private_snapshot_path"]).read_bytes()
    assert sha(raw) == capture["private_snapshot_file_sha256"]
    snapshot = json.loads(raw)
    fresh = read("docs/handoff-identities/freshness.json")
    assert fresh["matches_capture"] and fresh["workspace_revision"] == snapshot["workspace"]["revision"] == 9
    assert fresh["source_hashes"] == capture["canonical_before_hashes"]
    pairs = re.findall(r'\["(/[^"\n]+)", "(/[^"\n]+)"\]', (ROOT / "src/lib/canonical-url.ts").read_text())
    expected = read("docs/handoff-conflicts/route-reconciliation.json")
    assert len(pairs) == len(expected) == 4
    plans = []
    for e in expected:
        old, target = next((a,b) for a,b in pairs if a == e["current_path"])
        assert target + "/" == e["target_url"]
        page_id, service_id, locality_id = e["preserve_page_id"], e["preserve_service_id"], e["preserve_locality_id"]
        if page_id:
            record = snapshot["workspace"]["payload"]["pages"][page_id]
            assert record["published"]["path"] == old and record["publishedRevision"] > 0
            assert record["draft"]["id"] == record["published"]["id"] == page_id
            assert record["published"]["localityId"] == locality_id
        if service_id:
            svc = next(x for x in snapshot["services"] if x["id"] == service_id)
            assert svc["payload"]["draft"]["id"] == svc["payload"]["published"]["id"] == service_id
        plans.append(dict(item_id=e["item_id"], stored_path=old, canonical_path=target+"/", page_id=page_id, service_id=service_id, locality_id=locality_id, tracker_binding=("page:"+page_id if page_id else "service:"+service_id), disposition="retain stored IDs, slugs, paths and revisions; resolve canonical URL through existing adapter", cms_rename=False, publication_change=False))
    geo=snapshot["geography"]
    assert not geo["ice_regions"] and not geo["ice_locality_regions"]
    assert len(geo["ice_localities"]) == 1 and geo["ice_localities"][0]["id"] == "planning-sydney-nsw"
    assert geo["ice_localities"][0]["register_status"] == "planning"
    tokens = {p["item_id"]: [p["stored_path"],p["canonical_path"].rstrip("/"),*[x for x in [p["page_id"],p["locality_id"],p["service_id"]] if x and x != "end-of-lease-cleaning"]] for p in plans}
    def matches(value):
        result=[]
        for item, terms in tokens.items():
            found=[t for t in terms if t in value]  # Include derived IDs and absolute URLs; inventory, not a replacement recipe.
            if found: result.append(dict(item_id=item, matches=found))
        return result
    stored=[];leaves=0
    def walk(value,pointer):
        nonlocal leaves
        if isinstance(value,dict):
            for k,v in value.items():
                where=pointer+"/"+str(k).replace("~","~0").replace("/","~1")
                if matches(str(k)): stored.append(dict(pointer=where,location="object-key",references=matches(str(k)),sha256=sha(str(k).encode()),action="preserve identity/map key"))
                walk(v,where)
        elif isinstance(value,list):
            for i,v in enumerate(value):walk(v,pointer+"/"+str(i))
        elif isinstance(value,str):
            leaves+=1
            hit=matches(value)
            if hit:
                field=pointer.rsplit("/",1)[-1]
                role="identity" if field in ["id","serviceId","listingServiceId","localityId","slug","locality_id","service_id","region_id","state_id"] else "stored-route" if field=="path" else "reference-or-copy"
                stored.append(dict(pointer=pointer,location="string-value",role=role,references=hit,sha256=sha(value.encode()),characters=len(value),action="preserve identity/stored route" if role!="reference-or-copy" else "resolve typed URL at import/render boundary; never bulk-replace copy/history"))
    walk(snapshot["workspace"],"/workspace")
    walk(snapshot["services"],"/services")
    walk(geo,"/geography")
    code=[];files=0;lines=0
    dynamic={"src/lib/routes.ts","src/lib/blocks/commands.ts","src/lib/blocks/schema.ts","src/lib/blocks/public.ts","src/lib/blocks/draft-import.ts","src/lib/geography/repository.ts","src/lib/quote/source-paths.ts","src/lib/content-analytics/model.ts","src/lib/admin/content-store.ts"}
    for folder in ["src","tests","scripts","supabase"]:
        for p in sorted((ROOT/folder).rglob("*")):
            if not p.is_file() or p.suffix not in [".ts",".tsx",".mts",".mjs",".py",".sql"]:continue
            rel=p.relative_to(ROOT).as_posix();files+=1
            for n,line in enumerate(p.read_text().splitlines(),1):
                lines+=1;hits=matches(line)
                producer=bool(re.search(r"servicePath|localityPath|localServicePath|publicLinks|validatePublicPath|validatePage|published\.path|publicQuoteSourcePaths|safePath|contentStamp|listingServiceId|registeredLocalities|canonicalPath|canonicalDestination|lookupPaths|publicHref|public-link",line)) or (folder=="src" and any(term in line for term in ["/services/${","/guides/${","/locations/${"]))
                if hits or producer:code.append(dict(file=rel,line=n,references=hits,dynamic_contract=producer,sha256=sha(line.encode()),scope="runtime" if folder=="src" else "test/tooling/schema",action="keep identity/internal contract; normalize only typed public URLs and collision comparison in H01.4"))
    source=[];archive_files=0;text_lines=0
    zip_path=ROOT/"source-data/handoff/2026-12-05/Instant_Cleaning_Experts_developer_handoff (1).zip"
    def archive(data,container):
        nonlocal archive_files,text_lines
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            start=next((n for n in z.namelist() if n.endswith("/START-HERE.md")),None)
            if start:z.read(start).decode("utf-8-sig")
            for info in z.infolist():
                if info.is_dir():continue
                body=z.read(info);archive_files+=1;name=container+"!/"+info.filename
                if info.filename.lower().endswith(".zip"):archive(body,name)
                elif Path(info.filename).suffix.lower() in [".md",".csv",".txt",".json"]:
                    for n,line in enumerate(body.decode("utf-8-sig").splitlines(),1):
                        text_lines+=1;hit=matches(line)
                        if hit:source.append(dict(source=name,line=n,references=hit,sha256=sha(line.encode()),action="preserve immutable source; map destination/context without changing supplied wording"))
    baseline=read("source-data/handoff/2026-12-05/manifest.json")
    for src in baseline["sources"]:
        assert sha((zip_path.parent/src["path"]).read_bytes()).upper()==src["sha256"].upper()
    archive(zip_path.read_bytes(),zip_path.name)
    brief=zip_path.parent/"calculator-and-suburb-search-brief.md"
    for n,line in enumerate(brief.read_text().splitlines(),1):
        text_lines+=1;hit=matches(line)
        if hit:source.append(dict(source=brief.name,line=n,references=hit,sha256=sha(line.encode()),action="preserve specific tool brief; bind service/locality context without inventing identity"))
    config=ROOT/"next.config.ts"
    files+=1
    for n,line in enumerate(config.read_text().splitlines(),1):
        lines+=1
        if "skipTrailingSlashRedirect" in line:code.append(dict(file="next.config.ts",line=n,references=[],dynamic_contract=True,sha256=sha(line.encode()),scope="runtime",action="retain proxy-owned public canonicalization and private endpoint exclusions"))
    assert archive_files == 379
    groups={}
    for page_id,record in snapshot["workspace"]["payload"]["pages"].items():
        for state in ["draft","published"]:
            path=record[state]["path"].rstrip("/") or "/"
            target=dict(pairs).get(path,path)
            groups.setdefault(target,set()).add(page_id)
    collisions=[dict(canonical=k,page_ids=sorted(v)) for k,v in sorted(groups.items()) if len(v)>1]
    assert not collisions
    gaps=[
      dict(id="I01",scope="H01.4",issue="Canonical source hrefs are not accepted by current internal-path-only validators",resolution="resolve typed canonical href to its existing published or same-import private target; reserve canonical-equivalent draft/public/service paths; reject ambiguity; never weaken final publication closure"),
      dict(id="I02",scope="H01.3/H04",issue="Sydney region URL has no sourced region identity or membership",resolution="keep existing locality planning and page IDs; canonical URL is presentation only; source and reconcile region context separately without treating city coverage as one locality"),
      dict(id="I03",scope="H01.4/H02",issue="Service imports need stable service binding and any new composition intent decision",resolution="bind page-007/page-011 to existing services, not new IDs; reject duplicate service-root page creation; retain guide listing service IDs and existing guide URLs"),
      dict(id="I04",scope="H01.5/H01.6",issue="Future apply must preserve unsaved work, history, quote attribution and analytics identity",resolution="CAS freshness/dependency/source receipts; scoped backup and isolated rollback; preserve old quote entry keys and signed internal paths; no global replace"),
      dict(id="I05",scope="H08",issue="24 supplied historical redirects are inventoried but inactive",resolution="activate only against eligible canonical destinations and crawl one-hop query-preserving redirects; avoid publishing missing source URLs")]
    emit("identity-plan.json",dict(schema=1,workspace_revision=9,bindings=plans,geography=dict(locality_id="planning-sydney-nsw",status="planning",postcode_attribute="2000",region_records=0,region_memberships=0,derive_region_from_url=False),strategy="retain persisted identity and internal routes; supplied public URL contract is the existing canonical adapter",apply=False))
    emit("stored-references.json",dict(string_leaves_scanned=leaves,references=stored,private_values_exported=False))
    emit("code-references.json",dict(files_scanned=files,lines_scanned=lines,references=code))
    emit("source-references.json",dict(archive_files_scanned=archive_files,text_lines_scanned=text_lines,references=source))
    emit("conflicts.json",dict(canonical_reservation_collisions=collisions,implementation_gates=gaps))
    assert (ROOT/capture["private_snapshot_path"]).read_bytes()==raw
    emit("verification.json",dict(schema=1,task="H01.2",checks=["capture SHA256 and fresh main revision/source hashes match","four alias/source/record identities agree","both original source SHA256 hashes verified","all workspace/services/geography string leaves inspected without exporting private values","runtime/test/tooling/schema literal and dynamic producers inspected","379 source archive entries inspected with CRC and START-HERE first","draft and published canonical reservation groups have zero distinct-page collisions","all four tracker binding decisions explicit; no IDs renamed","original private snapshot bytes unchanged"],counts=dict(bindings=len(plans),stored=len(stored),code=len(code),source=len(source)),cms_writes=0,phase_complete=False,next_task="H01.3"))
    print(f"Identity plan verified: 4 bindings, {len(stored)} stored, {len(code)} code, {len(source)} source reference rows; zero reservation collisions; no CMS writes.")
if __name__=="__main__":main()
