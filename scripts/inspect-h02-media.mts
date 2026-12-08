/** Read-only source-image contact sheets; outputs stay private and are never uploaded. */
import {execFile} from 'node:child_process';import {promisify} from 'node:util';import {mkdir,readFile,writeFile} from 'node:fs/promises';import sharp from 'sharp';
const receipt=JSON.parse(await readFile('docs/h02-media/source-verification.json','utf8')) as {checks:{rowId:string;itemId:string;original:Record<string,string>;measured:null|{width:number;height:number;sha256:string}}[]};
const script="import zipfile,json,base64,sys;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({n.rsplit('/',1)[-1]:base64.b64encode(z.read(n)).decode() for n in z.namelist() if '/images-web-optimised/' in n and n.endswith('.webp')}))";
const {stdout}=await promisify(execFile)('python3',['-c',script,'source-data/handoff/2026-12-05/Instant_Cleaning_Experts_developer_handoff (1).zip'],{maxBuffer:64*1024*1024});const assets=JSON.parse(stdout) as Record<string,string>;
const unique=[...new Set(receipt.checks.filter(c=>c.measured).map(c=>c.original['Web-optimised file']))].sort();const root='.data/h02-source/asset-inspection';await mkdir(root,{recursive:true,mode:0o700});const checks=[];
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(let page=0;page<Math.ceil(unique.length/12);page++){
 const cells=[];for(let local=0;local<12;local++){const index=page*12+local;if(index>=unique.length)break;const name=unique[index],bytes=Buffer.from(assets[name],'base64');const rows=receipt.checks.filter(c=>c.original['Web-optimised file']===name);const measured=rows[0].measured!;
  const natural=await sharp(bytes).resize(250,180,{fit:'contain',background:'#e6e6e6',withoutEnlargement:true}).png().toBuffer();const centre=await sharp(bytes).resize(250,141,{fit:'cover',position:'centre',withoutEnlargement:true}).png().toBuffer();
  const lines=name.match(/.{1,49}/g)||[];const label=Buffer.from(`<svg width="520" height="70"><rect width="520" height="70" fill="white"/><text x="6" y="15" font-size="13" fill="black">${index+1}. ${measured.width}×${measured.height} | original / 16:9 centre</text>${lines.map((line,n)=>`<text x="6" y="${31+n*15}" font-size="12" fill="black">${escape(line)}</text>`).join('')}</svg>`);
  const cell=await sharp({create:{width:520,height:260,channels:3,background:'white'}}).composite([{input:natural,left:5,top:0},{input:centre,left:265,top:20},{input:label,left:0,top:187}]).png().toBuffer();cells.push({input:cell,left:(local%2)*520,top:Math.floor(local/2)*260});
  checks.push({index:index+1,filename:name,sourceSha256:measured.sha256,width:measured.width,height:measured.height,rowIds:rows.map(r=>r.rowId),notes:[...new Set(rows.map(r=>r.original.Notes).filter(Boolean))],sourceContactSheet:`${root}/sheet-${page+1}.png`,visualReview:'pending',browserAcceptance:false,activeUpload:false});
 }
 await sharp({create:{width:1040,height:Math.ceil(cells.length/2)*260,channels:3,background:'#ddd'}}).composite(cells).png().toFile(`${root}/sheet-${page+1}.png`);
}
await writeFile(`${root}/index.json`,JSON.stringify({schema:1,checks},null,2)+'\n',{mode:0o600});console.log(`Prepared ${unique.length} original/centre-crop comparisons in four private sheets; no upload.`);
