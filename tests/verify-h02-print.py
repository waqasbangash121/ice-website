import json,re,hashlib,unicodedata
from pathlib import Path
from pypdf import PdfReader
import pdfplumber,pypdfium2
norm=lambda s:re.sub(r'\s+',' ',unicodedata.normalize('NFKC',s)).strip()
scope=json.loads(Path('.data/h02-source/scope-variants.json').read_text(encoding='utf-8'))['workspace']['blocks'];checks=[]
for n in [39,40,41]:
 item=f'page-{n:03}';ref=f'source-{item}-checklist';b=scope[ref]['draft'];s=scope[b['checklist']['scopeId']]['draft']['scope'];pdf=Path('.data/h02-browser')/(ref+'.pdf');reader=PdfReader(pdf);rendered=pypdfium2.PdfDocument(pdf);pages=[norm(p.get_textpage().get_text_range()) for p in rendered];assert all(pages),'Blank printed page'
 for group in s['groups']:
  assert any(norm(group['title']) in text for text in pages),(item,ascii(group['title']))
  for task in group['tasks']:assert sum(norm(task['text']) in text for text in pages)==1,(item,task['id'],'task missing, repeated or split')
 for c in s['conditions']:assert any(norm(c) in text for text in pages)
 for control in [b['checklist']['printLabel'],'Clear ticks','Return to composer']:assert all(control not in text for text in pages)
 with pdfplumber.open(pdf) as doc:
  for page in doc.pages:
   assert all(-.1<=c['x0']<=c['x1']<=page.width+.1 and -.1<=c['top']<=c['bottom']<=page.height+.1 for c in page.chars),'Print glyph clipped'
 checks.append({'id':ref,'pages':len(pages),'tasks':sum(len(g['tasks']) for g in s['groups']),'everyTaskExactlyOnceOnOnePage':True,'conditionsAndGroupsPresent':True,'noBlankPages':True,'controlsAndNavigationHidden':True,'glyphsWithinPaperBounds':True,'pdfSha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'path':str(pdf).replace('\\','/')})
Path('docs/h02-scope/print-verification.json').write_text(json.dumps({'schema':1,'engine':'Chromium 151 native PDF print renderer; A4','checks':checks,'visualInspection':'All 10 pages rendered with PDFium and inspected in two contact sheets; readable tasks, checkboxes, status badges and page breaks','physicalPrinterTested':False,'operatingSystemPrintDialogTested':False,'activeApply':False},indent=2)+'\n',encoding='utf-8');print('All 3 print PDFs /',sum(c['pages'] for c in checks),'pages pass exact task and paper-bound checks')
