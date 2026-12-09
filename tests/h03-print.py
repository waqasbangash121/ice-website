import json,re,hashlib,unicodedata
from pathlib import Path
import pypdfium2 as pdfium
import pdfplumber
root=Path(__file__).resolve().parents[1]
out=root/'.data/h03/browser'
fixture=json.loads((root/'.data/h03/pilot-candidates.json').read_text(encoding='utf-8'))
blocks=fixture['workspace']['blocks']
b=blocks['source-page-039-checklist']['draft'];scope=blocks[b['checklist']['scopeId']]['draft']['scope']
pdf=out/'pilot-checklist.pdf';doc=pdfium.PdfDocument(pdf)
norm=lambda s:re.sub(r'\s+',' ',unicodedata.normalize('NFKC',s)).strip()
texts=[norm(p.get_textpage().get_text_range()) for p in doc]
assert all(texts),'Blank PDF page'
for g in scope['groups']:
 assert any(norm(g['title']) in t for t in texts),g['id']
 for task in g['tasks']:assert sum(norm(task['text']) in t for t in texts)==1,(task['id'],'missing, duplicate or split task')
for c in scope['conditions']:assert any(norm(c) in t for t in texts)
for control in [b['checklist']['printLabel'],'Return to composer']:
 assert all(control not in t for t in texts),control
with pdfplumber.open(pdf) as p:
 for page in p.pages:
  assert all(-.1<=c['x0']<=c['x1']<=page.width+.1 and -.1<=c['top']<=c['bottom']<=page.height+.1 for c in page.chars),'Clipped glyph'
for i,p in enumerate(doc):p.render(scale=1).to_pil().save(out/('checklist-print-'+str(i+1)+'.png'))
receipt={'schema':1,'pages':len(doc),'tasks':sum(len(g['tasks']) for g in scope['groups']),'everyTaskExactlyOnceOnOnePage':True,'conditionsAndGroupsPresent':True,'noBlankPages':True,'glyphsWithinPaperBounds':True,'printControlsHidden':True,'sha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'physicalPrinterTested':False,'visualInspection':'Pending PNG review'}
(root/'docs/h03/print-verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(receipt))
