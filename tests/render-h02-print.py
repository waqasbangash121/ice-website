from pathlib import Path
import pypdfium2 as pdfium
from PIL import Image,ImageOps,ImageDraw
root=Path('.data/h02-browser');thumbs=[]
for f in sorted(root.glob('*.pdf')):
 pdf=pdfium.PdfDocument(f)
 for i in range(len(pdf)):
  im=pdf[i].render(scale=.8).to_pil().convert('RGB');im.thumbnail((380,540));tile=Image.new('RGB',(400,580),'#cccccc');tile.paste(im,((400-im.width)//2,30));ImageDraw.Draw(tile).text((10,8),f.stem+' / '+str(i+1),fill='black');thumbs.append(tile)
for offset in range(0,len(thumbs),6):
 sheet=Image.new('RGB',(1200,1160),'white')
 for j,im in enumerate(thumbs[offset:offset+6]):sheet.paste(im,((j%3)*400,(j//3)*580))
 sheet.save(root/('print-inspection-'+str(offset//6+1)+'.png'))
print('Rendered',len(thumbs),'native Chromium PDF pages')
