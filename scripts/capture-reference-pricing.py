"""Capture public estimates, never quote/lead submission; respect all server limits."""
from pathlib import Path
import sys,email.utils
import urllib.request,urllib.parse,urllib.error,http.cookiejar,json,uuid,time,hashlib,datetime
from zoneinfo import ZoneInfo
from reference_pricing_observations import PRICED,normalize,matrix_patches,base_key,observations
ROOT=Path(".data/h03/reference-pricing");ROOT.mkdir(parents=True,exist_ok=True,mode=0o700)
URL="https://www.instantcleaningexperts.com.au/wp-admin/admin-ajax.php"
DEFAULTS={"bedrooms":"2","bathrooms":"1","kitchens":"1","lounges":"1","property_type":"apartment","furnished":"no","condition":"standard","preferred_date":"","location_id":"","suburb":"","postcode":""}
failure=ROOT/"failure.json";opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()));last=0
def atomic_json(path,value):
 temporary=path.with_suffix(".tmp");temporary.write_text(json.dumps(value,indent=2)+"\n");temporary.chmod(0o600);temporary.replace(path)
def post(body):
 global last
 time.sleep(max(0,5.1-(time.monotonic()-last)));last=time.monotonic()
 request=urllib.request.Request(URL,data=urllib.parse.urlencode(body,doseq=True).encode(),headers={"User-Agent":"Mozilla/5.0","Origin":"https://www.instantcleaningexperts.com.au","Referer":"https://www.instantcleaningexperts.com.au/property-handover-cleaning/"})
 try:
  with opener.open(request,timeout=25) as response:return json.load(response)
 except urllib.error.HTTPError as error:
  if error.code in [400,422]:
   result=json.load(error);result["httpStatus"]=error.code;return result
  raise
def respect_cooldown():
 if not failure.exists():return
 info=json.loads(failure.read_text())
 if info.get("status")!=429:return
 if "--resume-after-rate-limit" not in sys.argv:raise SystemExit("Capture is paused after HTTP 429. Resume explicitly after the server cooldown.")
 delay=3600;retry=info.get("retryAfter")
 if retry:
  try:delay=float(retry)
  except ValueError:
   try:delay=max(0,email.utils.parsedate_to_datetime(retry).timestamp()-failure.stat().st_mtime)
   except (ValueError,TypeError):pass
 else:
  reset=next((v for k,v in info.get("rateHeaders",{}).items() if k.lower() in ["x-ratelimit-reset","ratelimit-reset","x-rate-limit-reset"]),None)
  if reset:
   try:
    seconds=float(reset);delay=max(0,seconds-failure.stat().st_mtime) if seconds>1_000_000_000 else max(0,seconds)
   except ValueError:pass
 deadline=failure.stat().st_mtime+delay;wait=max(0,deadline-time.time())
 if wait:print(json.dumps({"respectingCooldownSeconds":round(wait)}),flush=True)
 while wait>0:time.sleep(min(wait,30));wait=max(0,deadline-time.time())
def fingerprint(inputs,today):
 context={"input":inputs,"referenceToday":today} if inputs["preferred_date"] else inputs
 return hashlib.sha256(json.dumps(context,sort_keys=True).encode()).hexdigest()
def load_rows(today):
 rows=[]
 for file in ROOT.glob("*.json"):
  if len(file.stem)!=64:continue
  value=json.loads(file.read_text())
  if value["input"]["preferred_date"] and value.get("referenceToday")!=today:continue
  if not value["response"].get("success") and value["kind"] not in ["date","edge"]:continue
  rows.append({"key":file.stem,**value})
 return rows
def probes(today):
 result=[]
 for wire in PRICED:
  for quantity in [1,2,30]:result.append(("extra",{"extras[]":[wire],"quantity["+wire+"]":str(quantity)}))
 for wire in ["garage","microwave","flea_treatment","special_access","other"]:result.append(("separate",{"extras[]":[wire],"other_services":"Reference verification only" if wire=="other" else ""}))
 for prop in ["apartment","house","townhouse","studio","other"]:
  for field,values in [("furnished",["yes","partial"]),("condition",["heavily_soiled","unsure"]),("kitchens",["2","3"]),("lounges",["2","3"])]:
   for value in values:result.append(("tailored",{"property_type":prop,field:value}))
 day=datetime.date.fromisoformat(today)
 for delta in [-1,0,1,2,10]:result.append(("date",{"preferred_date":(day+datetime.timedelta(days=delta)).isoformat()}))
 for bed,bath,prop,condition,quantity in [("0","1","studio","standard",1),("1","1","house","well_maintained",3),("2","2","townhouse","standard",2),("3","1","other","well_maintained",1),("3","2","apartment","standard",30),("4","1","house","standard",2),("7","5","other","standard",1)]:
  result.append(("cross",{"bedrooms":bed,"bathrooms":bath,"property_type":prop,"condition":condition,"extras[]":PRICED,**{"quantity["+e+"]":str(quantity) for e in PRICED}}))
 for patch in [{"furnished":"yes"},{"furnished":"yes","preferred_date":today},{"condition":"heavily_soiled"},{"kitchens":"2"},{"lounges":"2"},{"preferred_date":today},{"preferred_date":(day+datetime.timedelta(days=1)).isoformat()}]:
  result.append(("cross",{"extras[]":PRICED+["garage","other"],"other_services":"Reference verification only",**{"quantity["+e+"]":"2" for e in PRICED},**patch}))
 for bed,bath,prop,delta in [("0","1","studio",0),("3","2","house",0),("4","3","townhouse",1)]:
  result.append(("cross",{"bedrooms":bed,"bathrooms":bath,"property_type":prop,"preferred_date":(day+datetime.timedelta(days=delta)).isoformat(),"extras[]":PRICED,**{"quantity["+e+"]":"2" for e in PRICED}}))
 result.append(("cross",{"furnished":"yes","condition":"heavily_soiled","kitchens":"3","lounges":"3","extras[]":PRICED+["garage","other"],"other_services":"Reference verification only",**{"quantity["+e+"]":"2" for e in PRICED}}))
 for quantity in ["0","31"]:result.append(("edge",{"extras[]":["carpet_steam"],"quantity[carpet_steam]":quantity}))
 result.append(("combined",{"extras[]":PRICED,**{"quantity["+e+"]":"2" for e in PRICED}}))
 return result
def plan(rows,today):
 bases,quantities=observations(rows)
 missing=[patch for patch in matrix_patches() if base_key(normalize(DEFAULTS,patch)) not in bases]
 result=probes(today)
 # A normal combined estimate returns seven separate quantity-price observations.
 # Use missing base contexts for these requests as well; never synthesize responses.
 for quantity in range(1,31):
  if all(wire+"|"+str(quantity) in quantities for wire in PRICED):continue
  patch=missing.pop(0) if missing else {}
  result.append(("quantity-sweep",{**patch,"extras[]":PRICED,**{"quantity["+e+"]":str(quantity) for e in PRICED}}))
 result.extend(("matrix",patch) for patch in missing)
 known={fingerprint(row["input"],today) for row in rows}
 pending=len({fingerprint(normalize(DEFAULTS,patch),today) for _,patch in result}-known)
 return result,{"matrixContextsObserved":len(bases),"quantityPairsObserved":len(quantities),"plannedNewRequests":pending}
rows=[];version=None;stage="bootstrap"
try:
 if "--plan-only" in sys.argv:
  today=datetime.datetime.now(ZoneInfo("Australia/Sydney")).date().isoformat();rows=load_rows(today);_,report=plan(rows,today);print(json.dumps(report));raise SystemExit(0)
 respect_cooldown();bootstrap=post({"action":"ice_eol_bootstrap"})["data"];today=bootstrap["today"];token=bootstrap["token"]
 rows=load_rows(today)
 versions={row["response"]["data"]["pricing_version"] for row in rows if row["response"].get("success")};assert len(versions)<=1,"Cached rule versions conflict"
 version=next(iter(versions),None);cases,report=plan(rows,today);print(json.dumps({"capturePlan":report,"version":version}),flush=True)
 known={fingerprint(row["input"],today):row for row in rows};new=0;stage="estimate"
 for kind,patch in cases:
  inputs=normalize(DEFAULTS,patch);key=fingerprint(inputs,today)
  if key in known:continue
  if kind=="matrix" and base_key(inputs) in observations(rows)[0]:continue
  response=post({"action":"ice_eol_estimate","token":token,"request_id":str(uuid.uuid4()),**inputs})
  row={"kind":kind,"input":inputs,"referenceToday":today,"response":response};atomic_json(ROOT/(key+".json"),row)
  if response.get("success"):
   observed=response["data"]["pricing_version"]
   if version is None:version=observed
   assert observed==version,"Reference pricing version changed"
  actual={"key":key,**row};rows.append(actual);known[key]=actual;new+=1
  if new%10==0:
   bases,quantities=observations(rows);print(json.dumps({"newRequests":new,"cachedObservations":len(rows),"matrixContextsObserved":len(bases),"quantityPairsObserved":len(quantities),"version":version}),flush=True)
 bases,quantities=observations(rows)
 expected={base_key(normalize(DEFAULTS,p)) for p in matrix_patches()}
 assert set(bases)==expected and len(bases)==290,"Incomplete property matrix"
 assert set(quantities)=={wire+"|"+str(q) for wire in PRICED for q in range(1,31)},"Incomplete quantity table"
 payload={"schema":2,"reference":"https://www.instantcleaningexperts.com.au/property-handover-cleaning/","observedUTC":datetime.datetime.now(datetime.timezone.utc).isoformat(),"referenceToday":today,"version":version,"cases":rows,"counts":{kind:sum(row["kind"]==kind for row in rows) for kind in sorted({row["kind"] for row in rows})},"coverage":{"matrixContexts":290,"quantityPairs":210,"method":"Explicit base packages and per-service line items returned by normal estimates"},"leadRequests":0,"complete":True}
 atomic_json(ROOT/"capture.json",payload)
 if failure.exists():(ROOT/"last-rate-limit.json").write_bytes(failure.read_bytes());failure.unlink()
 print(json.dumps({"complete":True,"version":version,"observations":len(rows),"coverage":payload["coverage"]}),flush=True)
except Exception as error:
 info={"type":type(error).__name__,"message":str(error),"captured":len(rows),"stage":stage,"complete":False,"observedUTC":datetime.datetime.now(datetime.timezone.utc).isoformat()}
 if isinstance(error,urllib.error.HTTPError):info.update({"status":error.code,"retryAfter":error.headers.get("Retry-After"),"rateHeaders":{k:v for k,v in error.headers.items() if "ratelimit" in k.lower() or "rate-limit" in k.lower()},"response":error.read(2000).decode(errors="replace")})
 atomic_json(failure,info)
 with (ROOT/"rate-limit-history.jsonl").open("a") as log:log.write(json.dumps(info)+"\n")
 print(json.dumps({"complete":False,"captured":len(rows),"error":str(error)}),flush=True)
 if isinstance(error,urllib.error.HTTPError) and error.code==429:raise SystemExit(75)
 raise
