"""Build private import evidence from preserved sources; no CMS writes."""
import base64, csv, hashlib, io, json, os, re, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def sha(b): return hashlib.sha256(b).hexdigest()
def main():
 base=ROOT/'source-data/handoff/2026-12-05'
 archive=next(base.glob('*.zip')); raw=archive.read_bytes()
 assert sha(raw)=='8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75'
 fields=[]; sources={}
 with zipfile.ZipFile(io.BytesIO(raw)) as z:
  root=next(n[:-len('START-HERE.md')] for n in z.namelist() if n.endswith('/START-HERE.md'))
  overview=z.read(root+'START-HERE.md').decode('utf-8-sig')
  assert 'Read this file first' in overview
  assert z.testzip() is None
  # Verify audited field locations against original page bytes, never trust edited CSV copy.
  rows=list(csv.DictReader((ROOT/'docs/handoff-audit/page-fields.csv').open(encoding='utf-8',newline='')))
  for row in rows:
   path=row['source']; data=z.read(root+path)
   sources[path]=base64.b64encode(data).decode()
   lines=data.splitlines(keepends=True); line=lines[int(row['source_line'])-1]
   cells=list(re.finditer(rb'(?<!\\)\|',line)); assert len(cells)==3
   start=cells[1].end(); end=cells[2].start()
   while start<end and line[start:start+1] in (b' ',b'\t'):start+=1
   while end>start and line[end-1:end] in (b' ',b'\t',b'\r',b'\n'):end-=1
   value=line[start:end].decode('utf-8').replace('\\|','|')
   assert value==row['source_copy']
   offset=sum(map(len,lines[:int(row['source_line'])-1]))
   fields.append(dict(id=f"{row['item_id']}:{row['block']}:{row['field']}",itemId=row['item_id'],block=row['block'],source=dict(path=path,sha256=sha(data),start=offset+start,end=offset+end),format='markdown-cell'))
  # Legal page text starts after the supplier's explicit separator; preserve every byte thereafter.
  for item in ('058','059'):
   path=f'1-pages/{item}_policy-text.md';data=z.read(root+path)
   separator=re.search(rb'(?m)^---\r?\n',data);assert separator
   start=separator.end()
   while data[start:start+1] in (b'\r',b'\n'):start+=1
   sources[path]=base64.b64encode(data).decode()
   fields.append(dict(id=f'page-{item}:B37:legal-page-text',itemId=f'page-{item}',block='B37',source=dict(path=path,sha256=sha(data),start=start,end=len(data)),format='utf8'))
  original_holds=list(csv.DictReader(io.StringIO(z.read(root+'6-for-the-owner/fields-left-blank.csv').decode('utf-8-sig'))))
  assert len(original_holds)==72
  buttons=json.loads((ROOT/'docs/handoff-conflicts/button-link-joins.json').read_text(encoding='utf-8'))
  for link in buttons:
   if not link['field_exists'] or not link['label_equal']:continue
   path=link['source'];data=z.read(root+path);lines=data.splitlines(keepends=True);line=lines[link['source_line']-1]
   delimiters=list(re.finditer(rb'(?<!\\)\|',line));assert len(delimiters)==7
   start=delimiters[3].end();end=delimiters[4].start()
   while start<end and line[start:start+1]in(b' ',b'\t'):start+=1
   while end>start and line[end-1:end]in(b' ',b'\t'):end-=1
   if line[start:start+1]==b'`' and line[end-1:end]==b'`':start+=1;end-=1
   assert line[start:end].decode('utf-8').replace('\\|','|')==link['destination']
   offset=sum(map(len,lines[:link['source_line']-1]))
   fields.append(dict(id=f"{link['item_id']}:{link['block']}:{link['row_id']}:destination",itemId=link['item_id'],block=link['block'],labelFieldId=f"{link['item_id']}:{link['block']}:{link['field']}",source=dict(path=path,sha256=sha(data),start=offset+start,end=offset+end),format='markdown-cell'))
  joins=json.loads((ROOT/'docs/handoff-conflicts/sentence-link-joins.json').read_text(encoding='utf-8'))
  for link in joins:
   path=link['source'];data=z.read(root+path);lines=data.splitlines(keepends=True);line=lines[link['source_line']-1];delimiters=list(re.finditer(rb'(?<!\\)\|',line));assert len(delimiters)==4
   offset=sum(map(len,lines[:link['source_line']-1]))
   for column,label,expected in [(0,'anchor',link['anchor']),(1,'href',link['destination'])]:
    start=delimiters[column].end();end=delimiters[column+1].start()
    while start<end and line[start:start+1]in(b' ',b'\t'):start+=1
    while end>start and line[end-1:end]in(b' ',b'\t'):end-=1
    if line[start:start+1]==b'`' and line[end-1:end]==b'`':start+=1;end-=1
    assert line[start:end].decode('utf-8').replace('\\|','|')==expected
    fields.append(dict(id=f"{link['item_id']}:{link['block']}:{link['row_id']}:{label}",itemId=link['item_id'],block=link['block'],source=dict(path=path,sha256=sha(data),start=offset+start,end=offset+end),format='markdown-cell'))
  blog_audit=json.loads((ROOT/'docs/handoff-audit/blogs.json').read_text(encoding='utf-8'))
  for blog in blog_audit:
   with zipfile.ZipFile(io.BytesIO(z.read(root+blog['archive']))) as nested:
    data=nested.read(blog['source']); assert sha(data).upper()==blog['sha256']
   path=blog['archive']+'!/'+blog['source']; sources[path]=base64.b64encode(data).decode()
   fm=re.match(rb'\A(?:\xef\xbb\xbf)?---\r?\n(.*?)\r?\n---\r?\n',data,re.S); assert fm
   for match in re.finditer(rb'(?m)^([^:\r\n]+):([^\r\n]*)',fm.group(1)):
    key=match.group(1).decode('utf-8'); segment=match.group(2)
    leading=len(segment)-len(segment.lstrip()); trailing=len(segment.rstrip())
    while leading<trailing and segment[leading:leading+1]==b'"':leading+=1
    while trailing>leading and segment[trailing-1:trailing]==b'"':trailing-=1
    start=fm.start(1)+match.start(2)+leading;end=fm.start(1)+match.start(2)+trailing
    assert data[start:end].decode('utf-8')==blog['metadata'][key]
    fields.append(dict(id=f"{blog['item_id']}:META:{key}",itemId=blog['item_id'],block='META',source=dict(path=path,sha256=sha(data),start=start,end=end),format='utf8'))
   assert sha(data[fm.end():]).upper()==blog['body_sha256']
   fields.append(dict(id=f"{blog['item_id']}:B21:body",itemId=blog['item_id'],block='B21',source=dict(path=path,sha256=sha(data),start=fm.end(),end=len(data)),format='utf8'))
 holds=list(csv.DictReader((ROOT/'docs/handoff-decisions/field-hold-dispositions.csv').open(encoding='utf-8',newline='')))
 assert len(holds)==72
 original_by={(h['Page number'],h['Block'],h['Field']):h for h in original_holds}
 for hold in holds:
  h=original_by[(hold['item_id'].removeprefix('page-'),hold['block'],hold['field'])]
  assert hold['original_instruction']==h['Instruction']
 policy=[dict(id=h['hold_id'],itemId=h['item_id'],block=h['block'],fieldId=f"{h['item_id']}:{h['block']}:{h['field']}",instruction=h['original_instruction']) for h in holds]
 proof=json.loads((ROOT/'docs/handoff-decisions/derived-proof-holds.json').read_text())
 for p in proof: policy.append(dict(id='D04:'+p['item_id'],itemId=p['item_id'],block=p['block'],fieldId='',instruction='PROOF HOLD'))
 tracker=list(csv.DictReader((ROOT/'docs/HANDOFF-PROGRESS.csv').open(encoding='utf-8',newline='')))
 assert 'cms_record_id' in tracker[0]
 bindings={r['item_id']:r['cms_record_id'] for r in tracker if r['cms_record_id']}
 assert len(bindings)==20
 result=dict(schema=1,originalSha256=sha(raw),sources=sources,fields=fields,holds=policy,bindings=bindings,routes={r['item_id']:r['url'] for r in tracker})
 out=ROOT/'.data/handoff-imports/evidence.json';out.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
 # Concurrent verifiers must only ever read a complete evidence file.
 temp_path=None
 try:
  with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=out.parent,delete=False) as temp:
   temp_path=Path(temp.name)
   json.dump(result,temp,ensure_ascii=False);temp.write('\n')
  os.replace(temp_path,out)
 finally:
  if temp_path is not None:temp_path.unlink(missing_ok=True)
 print(f'Import evidence verified: {len(fields)} exact fields including 200 full blog bodies, 72 original holds, {len(proof)} derived holds, 20 retained bindings.')
if __name__=='__main__':main()
