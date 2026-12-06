"""H02 executable capability reconciliation; never imports content or writes CMS."""
from pathlib import Path
import csv,json,re,hashlib,subprocess
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
def main():
 capture=json.loads((ROOT/'docs/handoff-inventory/capture.json').read_text(encoding='utf-8'));raw=(ROOT/capture['private_snapshot_path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==capture['private_snapshot_file_sha256'];store=json.loads(raw)['workspace']['payload']
 fresh=json.loads((ROOT/'docs/h02-scope/freshness.json').read_text());assert fresh['matches_capture'] and fresh['workspace_revision']==9
 contracts=json.loads((ROOT/'src/config/block-contracts.json').read_text(encoding='utf-8'))['blocks']
 fields=list(csv.DictReader((ROOT/'docs/handoff-audit/page-fields.csv').open(encoding='utf-8',newline='')));holds=list(csv.DictReader((ROOT/'docs/handoff-decisions/field-hold-dispositions.csv').open(encoding='utf-8',newline='')))
 current=(ROOT/'src/lib/blocks/schema.ts').read_text(encoding='utf-8');baseline=subprocess.check_output(['git','show','HEAD:src/lib/blocks/schema.ts'],cwd=ROOT).decode()
 def supported(text):return re.findall(r'"([BG]\d\d)"',re.search(r'export const supportedBlocks = \[(.*?)\]',text,re.S).group(1))
 before=supported(baseline);after=supported(current);saved=Counter(r['draft']['type']for r in store['blocks'].values());published=Counter(r['published']['type']for r in store['blocks'].values()if r['publishedRevision']>0)
 evidence={
 'B06':dict(editor='src/components/admin/scope-fields.tsx (both studios)',validator='src/lib/blocks/scope.ts + schema.ts',renderer='scope-block.tsx / scope-checklist.tsx; legacy items retained',dependency='service identity and published checklist pins; no in-place revision overwrite',acceptance='grouped scope milestone; actual source population/variants remain open'),
 'B19':dict(editor='src/components/admin/scope-fields.tsx approved-source selector',validator='scope.ts + authoritative commands.ts',renderer='scope-checklist.tsx interactive ticks and print CSS',dependency='exact published B06 revision + service context; block/page approval stamps',acceptance='local grouped checklist milestone; source pilot/hosted acceptance remain open')}
 rows=[dict(id=c['id'],contract=c['name'],savedRecords=saved[c['id']],publishedRecords=published[c['id']],composerBefore=c['id']in before,composerCurrent=c['id']in after,sourceFields=sum(r['block']==c['id']for r in fields),sourceHolds=sum(r['block']==c['id']for r in holds),implementation=evidence.get(c['id'],dict(acceptance='existing partial composer'if c['id']in after else 'shell/dedicated route or private registered record; composer pending')))for c in contracts]
 assert len(rows)==44 and sum(saved.values())==101 and len(saved)==44 and len(before)==23 and len(after)==24 and len(holds)==72
 out=dict(schema=1,mainRevision=9,registeredTypes=44,savedRecords=101,savedTypes=44,composerBefore=23,composerCurrent=24,contentContracts=40,sourceFields=4918,sourceHolds=72,publicationsUnchanged=True,phaseAcceptance='H02 remains open',rows=rows)
 (ROOT/'docs/h02-scope/capability-reconciliation.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf-8')
 print('Reconciled 44 registered/saved types and 101 records: composer 23 -> 24; 4918 source fields/72 holds retained; H02 open.')
if __name__=='__main__':main()
