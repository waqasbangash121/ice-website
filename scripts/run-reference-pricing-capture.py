"""Finish this chat's finite reference capture, respecting server cooldowns."""
from pathlib import Path
import subprocess,sys,json,os,time
root=Path(".data/h03/reference-pricing")
(root/"worker.pid").write_text(str(os.getpid())+"\n")
def run():
 no_progress=0
 for attempt in range(1,7):
  before=len(list(root.glob("?"*64+".json")));started=time.time()
  print(json.dumps({"captureAttempt":attempt,"cachedResponses":before}),flush=True)
  result=subprocess.run([sys.executable,"scripts/capture-reference-pricing.py","--resume-after-rate-limit"])
  if result.returncode==0:raise SystemExit(0)
  failure=root/"failure.json"
  if not failure.exists() or failure.stat().st_mtime<started:raise SystemExit(result.returncode)
  info=json.loads(failure.read_text())
  if info.get("status")!=429:raise SystemExit(result.returncode)
  after=len(list(root.glob("?"*64+".json")));no_progress=no_progress+1 if after==before else 0
  if no_progress>=3:raise SystemExit("Reference service remains rate limited after three full cooldowns without progress.")
  print(json.dumps({"capturePausedForServerLimit":True,"cachedResponses":after,"nextAttemptRespectsCooldown":True}),flush=True)
 raise SystemExit("Capture retry bound reached; incomplete evidence remains disabled.")
try:
 run()
finally:
 marker=root/"worker.pid"
 if marker.exists() and marker.read_text().strip()==str(os.getpid()):marker.unlink()
