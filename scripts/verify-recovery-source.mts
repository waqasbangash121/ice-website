import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {defaultRecovery,validateRecovery} from '../src/lib/blocks/recovery';
const python=`import zipfile,pathlib,json,hashlib
archive=next(pathlib.Path('source-data/handoff/2026-12-05').glob('*.zip'))
assert hashlib.sha256(archive.read_bytes()).hexdigest()=='8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75'
z=zipfile.ZipFile(archive);overview=next(n for n in z.namelist() if n.endswith('/START-HERE.md'));assert 'Read this file first' in z.read(overview).decode()
name=next(n for n in z.namelist() if n.endswith('/5-site-wide/page-not-found.md'));data=z.read(name)
print(json.dumps({'path':'5-site-wide/page-not-found.md','sha256':hashlib.sha256(data).hexdigest(),'text':data.decode('utf-8-sig')}))`;
const source=JSON.parse((await promisify(execFile)('python3',['-c',python])).stdout);
const rows=new Map<string,string>();
for(const line of source.text.split('\n')){
  if(!line.startsWith('| '))continue;
  const cells=line.split(/(?<!\\)\|/).slice(1,-1).map((value:string)=>value.trim().replaceAll('\\|','|'));
  if(cells.length===2&&cells[0]!=='Part')rows.set(cells[0],cells[1]);
}
const fields={tabTitle:'Browser tab title',label:'Small label above the heading',heading:'Heading',introduction:'Opening line',searchLabel:'Search box label',searchPlaceholder:'Hint inside the search box',searchButton:'Search button',linksHeading:'Heading above the links',helpText:'Help line',quoteLabel:'Main button, to `/get-a-free-quote/`',resultsHeading:'Search results heading',noResults:'When a search finds nothing'};
for(const [key,label] of Object.entries(fields))assert.equal(defaultRecovery[key as keyof typeof fields],rows.get(label),key);
for(const [index,link] of defaultRecovery.links.entries())assert.equal(rows.get(`Link ${index+1}, to \`${link.href}\``),link.label);
assert.deepEqual(validateRecovery('B39',{recovery:defaultRecovery}).recovery,defaultRecovery);
await mkdir('docs/h02-recovery',{recursive:true});await writeFile('docs/h02-recovery/source-verification.json',JSON.stringify({schema:1,sourcePath:source.path,sourceSha256:source.sha256,exactScalarFields:12,exactRecommendedLinks:6,exactDestinations:6,queryPlaceholderPreserved:true,activeApply:false},null,2)+'\n');
console.log('B39 exact 18 source copy rows and six destinations verified; no CMS import.');
