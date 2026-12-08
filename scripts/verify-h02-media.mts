import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const zip='source-data/handoff/2026-12-05/Instant_Cleaning_Experts_developer_handoff (1).zip';
const expected='8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75';
assert.equal(createHash('sha256').update(await readFile(zip)).digest('hex'),expected);
const python=String.raw`import zipfile,csv,io,json,base64,sys
z=zipfile.ZipFile(sys.argv[1]); p=next(n for n in z.namelist() if n.endswith('/3-images/image-page-mapping.csv'))
rows=list(csv.DictReader(io.StringIO(z.read(p).decode('utf-8-sig'))))
assets={n.rsplit('/',1)[-1]:base64.b64encode(z.read(n)).decode() for n in z.namelist() if '/images-web-optimised/' in n and n.endswith('.webp')}
print(json.dumps({'rows':rows,'assets':assets},ensure_ascii=True))`;
const {stdout}=await promisify(execFile)('python3',['-c',python,zip],{maxBuffer:64*1024*1024});
const {rows,assets}=JSON.parse(stdout) as {rows:Record<string,string>[];assets:Record<string,string>};
const joins=JSON.parse(await readFile('docs/handoff-conflicts/image-joins.json','utf8')) as {row_id:string;item_id:string;slot:string;filename:string;required_asset:boolean;alt:string;notes:string;csv_title:string;source_asset?:{sha256:string;width:number;height:number}}[];
assert.equal(rows.length,143);assert.equal(joins.length,143);
const checks=[];const unique=new Set<string>();
for(let i=0;i<rows.length;i++){
 const original=rows[i],candidates=joins.filter(j=>j.item_id===`page-${original['Page number']}`&&j.slot===original.Slot&&j.filename===original['Web-optimised file']&&j.alt===original['Alt text']);assert.equal(candidates.length,1,JSON.stringify(original));const join=candidates[0];assert.equal(original.Notes,join.notes);assert.equal(original.Title,join.csv_title);
 let measured=null;
 if(join.required_asset){const encoded=assets[join.filename];assert.ok(encoded,join.filename);const bytes=Buffer.from(encoded,'base64');const metadata=await sharp(bytes).metadata();const sha256=createHash('sha256').update(bytes).digest('hex');assert.equal(sha256,join.source_asset!.sha256.toLowerCase());assert.equal(metadata.width,join.source_asset!.width);assert.equal(metadata.height,join.source_asset!.height);assert.equal(metadata.format,'webp');unique.add(join.filename);measured={sha256,width:metadata.width,height:metadata.height,format:metadata.format};}
 const placement=join.slot==='hero'?'hero':join.slot.startsWith('service card')?'card':join.slot.startsWith('checklist')?'checklist':join.slot==='none needed'?null:'section';
 checks.push({rowId:join.row_id,itemId:join.item_id,original,measured,placement,defaultHeld:true,classification:'requires-source-review',cropVerified:false,activeUpload:false,proofAuthority:'existing evidence/context/permission gates'});
}
assert.equal(unique.size,43);
await mkdir('docs/h02-media',{recursive:true});
await writeFile('docs/h02-media/source-verification.json',JSON.stringify({schema:1,sourceSha256:expected,rows:checks.length,uniqueWebp:unique.size,checks,activeImport:false,activeUpload:false,browserCropAcceptance:false},null,2)+'\n');
console.log('143 original image rows and 43 measured WebP assets verified; source metadata/holds preserved; no uploads.');
