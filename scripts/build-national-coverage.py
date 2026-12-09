"""Reproduce the complete source coverage reference; do not create locality identities."""
from pathlib import Path
import zipfile,csv,io,json,hashlib,collections
archive=Path("source-data/handoff/2026-12-05/Instant_Cleaning_Experts_developer_handoff (1).zip")
assert hashlib.sha256(archive.read_bytes()).hexdigest()=="8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75"
z=zipfile.ZipFile(archive);name=next(n for n in z.namelist() if n.endswith("/suburb-postcode-checker.csv"));raw=z.read(name)
reader=csv.DictReader(io.StringIO(raw.decode("utf-8-sig")));columns=reader.fieldnames;rows=list(reader)
reconciled=[json.loads(l) for l in Path("docs/handoff-coverage/row-reconciliation.ndjson").read_text().splitlines()]
assert len(rows)==len(reconciled)==15648
assert collections.Counter(r["Checker result"] for r in rows)=={"Yes":4017,"Ask":11631}
out=[]
for i,(r,plan) in enumerate(zip(rows,reconciled),2):
 assert plan["source_row_id"]=="coverage-row:"+hashlib.sha256(raw).hexdigest()[:16]+":"+str(i)
 assert plan["source_row_sha256"]==hashlib.sha256(json.dumps(r,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()).hexdigest()
 assert plan["source_line"]==i and plan["name"]==r["Suburb"] and plan["postcode"]==r["Postcode"] and plan["state"]==r["State"].lower()
 assert plan["checker_result"]==r["Checker result"] and plan["city_destination"]==r["City page"]
 out.append([r[c] for c in columns]+[plan["source_row_id"],plan["locality_id"] or ""])
assert len({r[8] for r in out})==len(out)
data={"schema":1,"sourceSha256":hashlib.sha256(archive.read_bytes()).hexdigest(),"sourcePath":name,"csvSha256":hashlib.sha256(raw).hexdigest(),"columns":columns+["source row ID","existing locality ID"],"rows":out}
Path("src/data/national-coverage.json").write_text(json.dumps(data,ensure_ascii=True,separators=(",",":"))+"\n")
print("15648 original coverage rows: 4017 Yes / 11631 Ask; existing locality IDs retained; no new geographic identities.")
