"""H00.2 offline source/capability audit. Never reads credentials or active CMS."""
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import zipfile
from collections import Counter, defaultdict

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'source-data/handoff/2026-12-05'
OUT = ROOT / 'docs/handoff-audit'
SCHEMA = 'src/lib/blocks/schema.ts'
EDITOR = 'src/components/admin/resource-builder.tsx; src/components/admin/page-builder.tsx'
RENDER = 'src/components/content/block-renderer.tsx'
STORE = 'CompositionStore.blocks/pages/templates/siteSettings Revision JSON; src/lib/blocks/store.ts (CAS); source authority, never projection writes'
# These are reviewed current-code observations, not proposed implemented features.
GAPS = {
'B01': 'Photo caption/media exposed and rendered only by the home-introduction special case; generic service introduction omits media.',
'B02': 'Fact title/text pairs fit generic items; exact sentence links need inline rich text.',
'B03': 'Cards resolve published service records, not per-page supplied title/summary/selection; labels can override by service ID. Reconcile shared versus page-specific wording without overwrites.',
'B04': 'FinderContent has no selection instruction, covered heading, qualification or selected national Yes/Ask state; current submit-driven lookup links to published locality pages, not lossless quote selection.',
'B05': 'Flat links grouped by URL state cannot retain authored group names, descriptions and helpers.',
'B06': 'Flat title/text items cannot retain individual grouped tasks/statuses or shared versioned checklist dependencies.',
'B07': 'Flat label/text pairs supported; separate extras/suitability groups lack explicit group structure.',
'B08': 'Generic body exists but validateBlock explicitly rejects currency in B08; cost-factor item pairs are not allowed by itemBlockTypes; distinct qualifier field and versioned approved pricing are absent.',
'B09': 'Registered draft only; no estimator contract/editor/renderer, pricing rules or complete selection transfer.',
'B10': 'Ordered title/body steps supported; exact inline sentence links remain absent.',
'B11': 'Registered draft only; no dedicated case-card/provenance/media contract. D04 holds populated page-001 proof pending reconciliation.',
'B13': 'Registered draft only; no quotation/name card renderer. Retain original review spelling, hide locality proof holds and omit source/date lines.',
'B14': 'Registered draft only; no evidence-backed credential contract. Page-051 credential evidence context remains held.',
'B15': 'Question/answer pairs supported; authored FAQ group labels and inline answer links need structure.',
'B16': 'links[] contains label/href only; per-link summaries absent. Destinations must be distinct exact published paths; trailing-slash migration pending.',
'B17': 'Title/body/actions supported; destination restrictions and lossless service/locality/estimator context need migration checks.',
'B18': 'Registered draft only; no versioned policy/reassurance steps/link contract; retain service-specific DO NOT BUILD holds.',
'B19': 'Registered draft only; no shared scope/task statuses, conditions, print view or indirect approval dependency.',
'B20': 'Generated labels derive block titles/order, not authored contents entries; policy clause contents and custom anchor labels are unsupported.',
'B21': 'Structured plain text sections, one list per section, detached links; no Markdown/inline emphasis, sentence links, tables or arbitrary heading hierarchy. Body max 2500; sections max 24.',
'B22': 'Comparison columns/rows supported; assumption note needs explicit note rendering (generic note is not rendered).',
'B23': 'Author/reviewer fields supported, but supplied narrative contexts need mapping; renderer prints review date contrary to no separate visible review date requirement. Actual review records cannot be invented.',
'B24': 'Structured source annotations supported but require real URL/publisher/retrieval/claim review facts; source URL rejects query/fragment. Method narrative has no separate section field.',
'B25': 'Search/service filters exist; authored multi-filter labels, search placeholder and cluster facets are not represented by ListingContent.',
'B26': 'Published article results are generated, with no per-card title/summary/link-label overrides or real pagination; do not fabricate source-listed posts.',
'B27': 'Authored links sequence and fixed Previous/Next labels, not automatic collection pages or editable navigation helper.',
'B30': 'Registered draft only; review provenance summary has no dedicated implementation.',
'B31': 'Registered draft only; no structured brand story/standards implementation.',
'B32': 'Registered draft only; no partner proposition/criteria implementation; third criterion remains held.',
'B33': 'Dedicated quote flow exists but no composer form or supplied helpers; lacks kitchens/living counts and detailed extra quantities/options. CRM remains disabled.',
'B34': 'Dedicated editable summary exists, not reusable CMS summary labels; missing estimator selections cannot round trip.',
'B35': 'Dedicated draft/recovery exists, not supplied CMS success/error/retry states. Do not show success without confirmed authorized delivery.',
'B36': 'Flat published-page links have no pathway helper; mailto destinations are rejected by links/actions validation.',
'B37': 'Registered draft only; no exact policy document/clauses/owner field renderer; accessibility text held.',
'B38': 'Generated route-prefix groups cannot preserve six authored section headings and introduction lines.',
'B40': 'Not in itemBlockTypes; context label/explanation pairs cannot use generic items even though block is supported.',
}

# Specific implementation entry points supplement the shared studio/validator paths.
SPECIFIC = {
    'B03': ('src/components/admin/catalogue-fields.tsx', 'src/components/content/service-catalogue.tsx'),
    'B04': ('src/components/admin/finder-fields.tsx', 'src/components/content/location-finder.tsx'),
    'B05': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
    'B20': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
    'B21': ('src/components/admin/editorial-fields.tsx', 'src/components/content/editorial-page.tsx'),
    'B22': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
    'B23': ('src/components/admin/editorial-fields.tsx', 'src/components/content/editorial-page.tsx'),
    'B24': ('src/components/admin/editorial-fields.tsx', 'src/components/content/editorial-page.tsx'),
    'B25': ('src/components/admin/listing-fields.tsx (UI only for B26)', 'src/components/content/article-results.tsx (filter UI rendered with B26)'),
    'B26': ('src/components/admin/listing-fields.tsx', 'src/components/content/article-results.tsx'),
    'B27': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
    'B36': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
    'B38': ('src/components/admin/structured-fields.tsx', 'src/components/content/structured-block.tsx'),
}

def sha(data): return hashlib.sha256(data).hexdigest().upper()
def read(path): return (ROOT / path).read_text()
def csv_rows(text): return list(csv.DictReader(io.StringIO(text)))
def table_cells(line):
    # Source tables escape literal pipes as \|. Do not split those cells.
    return [cell.strip().replace(r'\|', '|') for cell in re.split(r'(?<!\\)\|', line.strip())[1:-1]]
def write_csv(name, rows):
    assert rows, name
    with (OUT / name).open('w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
def write_json(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
def links_in(text):
    # Balanced destination parentheses; records syntax spans without rewriting Markdown.
    result = []
    for match in re.finditer(r'(?<!!)\[((?:\\.|[^\]\\])*)\]\(', text):
        start = match.end(); depth = 1; pos = start
        while pos < len(text) and depth:
            if text[pos] == '\\': pos += 2; continue
            if text[pos] == '(': depth += 1
            if text[pos] == ')': depth -= 1
            pos += 1
        if depth: raise ValueError('Unclosed Markdown link')
        result.append(dict(label=match.group(1), href=text[start:pos-1], line=text.count('\n', 0, match.start())+1))
    return result

def field_target(block, field):
    """Explicit current counterpart; a counterpart is never lossless/readiness approval."""
    if block == 'META': return ('page.title' if field == 'SEO title' else 'page.description', 150 if field == 'SEO title' else 320, '')
    if field in ['Heading','H1']: return ('block.title', 150, '')
    if field == 'Eyebrow': return ('block.eyebrow', 100, '')
    if block == 'B04':
        key = {'Input label':'label','Placeholder':'placeholder','Action label':'button','Result text (covered)':'resultText','Result heading (no match)':'emptyTitle','Result text (no match)':'emptyText','Result action label':'emptyAction'}.get(field)
        if key: return ('block.finder.'+key,1000,'Covered result action and quote semantics still need H04')
    if field in ['CTA label','Primary CTA','Secondary CTA'] or (block == 'B17' and 'CTA' in field): return ('block.actions[].label',120,'Wire mapped destination/context; not an inert label')
    if field == 'Photo caption': return ('block.media.caption',200,'Only home-introduction currently exposes/renders media')
    if block == 'B02' and re.match(r'Fact \d+ (label|explanation)$',field): return ('block.items[].'+('title' if field.endswith('label') else 'text'),200 if field.endswith('label') else 1500,'')
    if block == 'B10' and re.match(r'Step \d+ (title|body)$',field): return ('block.items[].'+('title' if field.endswith('title') else 'text'),200 if field.endswith('title') else 1500,'')
    if block == 'B15' and re.match(r'(Question|Answer) \d+$',field): return ('block.items[].'+('title' if field.startswith('Question') else 'text'),200 if field.startswith('Question') else 1500,'')
    if block == 'B07' and re.match(r'(Extra|Suitability) \d+ (label|description)$',field): return ('block.items[].'+('title' if field.endswith('label') else 'text'),200 if field.endswith('label') else 1500,'Group identity must be retained separately')
    if block == 'B16' and 'anchor label' in field: return ('block.links[].label',120,'No per-link summary counterpart')
    if block == 'B36' and re.match(r'Pathway \d+ label$',field): return ('block.links[].label',120,'Mailto not allowed; helpers absent')
    if block == 'B21':
        if field.startswith('Subheading'):return ('block.sections[].heading',150,'Source heading levels/order require review')
        if field.startswith('Paragraph'):return ('block.sections[].paragraphs[]',2500,'Inline formatting/links unsupported')
        if field.startswith('List item'):return ('block.sections[].list.items[]',600,'Only one ordered/unordered list per section')
    if block == 'B22':
        if re.match(r'Column (heading \d+|\d+ heading)$',field):return ('block.comparison.columns[]',120,'')
        if re.match(r'Row \d+ label$',field):return ('block.comparison.rows[].label',150,'')
        if re.match(r'Row \d+ cell \d+$',field):return ('block.comparison.rows[].cells[]',1000,'')
    bodies = {'B01':['Lead paragraph'],'B02':['Short answer'],'B03':['Introduction'],'B04':['Introductory line'],'B05':['Introductory line'],'B08':['Pricing summary'],'B17':['Handoff helper']}
    if field in bodies.get(block,[]):return ('block.body',2500,'B08 price text is rejected' if block=='B08' else '')
    return ('NO_EXACT_CURRENT_FIELD',0,'Retain source; requires dedicated structure or explicit mapping, never append/flatten silently')

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    archive_path = BASE / 'Instant_Cleaning_Experts_developer_handoff (1).zip'
    manifest = json.loads((BASE/'manifest.json').read_text())
    assert sha(archive_path.read_bytes()) == manifest['sources'][0]['sha256']
    for source in manifest['sources']:
        assert sha((BASE/source['path']).read_bytes()) == source['sha256']
    schema = read(SCHEMA)
    supported = re.findall(r'"(B\d\d)"',re.search(r'export const supportedBlocks = \[(.*?)\]',schema).group(1))
    assert len(supported)==23
    contracts = json.loads(read('src/config/block-contracts.json'))
    templates = {row['id']:row for row in contracts['templates']}
    files = [SCHEMA,'src/lib/blocks/structured.ts','src/lib/blocks/editorial.ts','src/lib/blocks/presentation.ts','src/lib/blocks/listing.ts','src/lib/blocks/store.ts','src/lib/blocks/commands.ts','src/lib/blocks/draft-import.ts','src/lib/blocks/public.ts','src/lib/blocks/template-catalogue.ts','src/lib/blocks/builder-model.ts','src/lib/geography/model.ts','src/lib/quote/schema.ts','src/lib/supabase/storage.ts','src/components/admin/resource-builder.tsx','src/components/admin/page-builder.tsx','src/components/admin/catalogue-fields.tsx','src/components/admin/editorial-fields.tsx','src/components/admin/structured-fields.tsx','src/components/admin/presentation-fields.tsx','src/components/admin/finder-fields.tsx','src/components/admin/listing-fields.tsx','src/components/content/block-renderer.tsx','src/components/content/editorial-page.tsx','src/components/content/structured-block.tsx','src/components/content/article-results.tsx','src/components/content/location-finder.tsx','src/components/content/service-catalogue.tsx','src/components/content/location-page.tsx','src/components/content/services-directory.tsx','src/components/content/editorial-listing.tsx','src/config/block-contracts.json','scripts/audit-handoff.py','scripts/verify-handoff-capabilities.mts','src/lib/site-settings/schema.ts','src/components/admin/site-settings-editor.tsx','src/components/layout/site-shell.tsx','src/components/layout/mobile-navigation.tsx','src/components/layout/breadcrumbs.tsx','src/app/not-found.tsx']
    write_json('code-baseline.json',[dict(path=f,sha256=sha((ROOT/f).read_bytes())) for f in files])
    with zipfile.ZipFile(archive_path) as z:
        root = next(n[:-len('START-HERE.md')] for n in z.namelist() if n.endswith('/START-HERE.md'))
        # Overview must be read before supporting records.
        overview = z.read(root+'START-HERE.md').decode('utf-8-sig')
        assert 'Read this file first' in overview
        def source(path):return z.read(root+path).decode('utf-8-sig')
        index = csv_rows(source('page-index.csv')); copies=csv_rows(source('1-pages/all-pages-copy.csv'))
        copy_by = {(r['Page number'],r['Block'],r['Field']):r for r in copies}
        assert len(copy_by)==len(copies)==4918
        held=csv_rows(source('6-for-the-owner/fields-left-blank.csv'))
        hold_by={(r['Page number'],r['Block'],r['Field']):r for r in held}
        fields=[];pages=[];diffs=[];seen=set();variants=defaultdict(set);block_pages=defaultdict(set)
        for page in index:
            pid=page['Page number'];text=source(page['File']);lines=text.splitlines();in_copy=False;block=None;block_order=[];count=0;local_variants={}
            for line_no,line in enumerate(lines,1):
                if line.startswith('## '):in_copy=line=='## Copy, in template order';block=None
                if not in_copy:continue
                match=re.match(r'### (META|B\d\d)\s+(.+)',line)
                if match:
                    block=match.group(1);block_order.append(block);variants[block].add(match.group(2));block_pages[block].add(pid);local_variants[block]=match.group(2)
                elif block and line.startswith('|'):
                    cells=table_cells(line)
                    if len(cells)!=2:raise ValueError((page['File'],line_no,cells))
                    field,value=cells
                    if field=='Field' or re.fullmatch(r'[-: ]+',field):continue
                    key=(pid,block,field);assert key not in seen,key;seen.add(key);count+=1
                    csv_row=copy_by.get(key);status=csv_row['Status'] if csv_row else 'MISSING_CSV_ROW'
                    if not csv_row or csv_row['Copy']!=value:
                        diffs.append(dict(page=pid,block=block,field=field,line=line_no,page_value=value,csv_value=csv_row['Copy'] if csv_row else None,classification='explicit-hold-instruction' if key in hold_by else 'policy-file-reference',disposition='Page file controls; preserve both source values; never publish instructions as visitor copy'))
                    hold=hold_by.get(key);target,limit,note=field_target(block,field)
                    disposition=hold['Instruction'] if hold else 'supplied-copy'
                    evidence_file='src/lib/geography/model.ts' if target.startswith('block.finder.') else 'src/lib/blocks/editorial.ts' if target.startswith('block.sections.') else 'src/lib/blocks/structured.ts' if target.startswith('block.comparison.') else 'src/lib/blocks/presentation.ts' if target.startswith(('block.actions','block.media')) else SCHEMA
                    evidence_token='export interface FinderContent' if 'geography' in evidence_file else 'export interface EditorialSection' if 'editorial' in evidence_file else 'export interface Comparison' if 'structured' in evidence_file else 'export function validatePresentation' if 'presentation' in evidence_file else 'export function validatePage' if block=='META' else 'export function validateBlock'
                    evidence=evidence_file+':'+str(next(i for i,l in enumerate(read(evidence_file).splitlines(),1) if evidence_token in l))
                    gate='metadata' if block=='META' else 'composer-partial' if block in supported else 'renderer-pending'
                    if hold: gate='omit' if hold['Instruction']=='DO NOT BUILD' else 'generate-policy-contents' if hold['Instruction']=='BUILD FROM THE POLICY TEXT' else 'hold-hidden'
                    fields.append(dict(item_id='page-'+pid,source=page['File'],source_line=line_no,template=page['Template'],block=block,field=field,source_copy=value,source_sha256=sha(value.encode()),csv_status=status,csv_equal=bool(csv_row and csv_row['Copy']==value),disposition=disposition,current_counterpart=target,code_evidence=evidence,limit=limit,characters=len(value),over_limit=bool(limit and len(value)>limit),capability=gate,mapping_note=note,block_gap=GAPS.get(block,'')))
            specification=templates[page['Template']]['placements'];contract_order=[s['block'] for s in specification]
            required=[s['block'] for s in specification if s['rule']=='R']
            pages.append(dict(item_id='page-'+pid,path=page['URL path'],source=page['File'],sha256=sha(z.read(root+page['File'])),template=page['Template'],copy_fields=count,source_blocks=block_order,variant_names=local_variants,missing_contract_slots=[b for b in block_order if b!='META' and b not in contract_order],required_slots_absent_from_copy=[b for b in required if b not in block_order],pending_renderers=[b for b in block_order if b!='META' and b not in supported],held_fields=sum(r['Page number']==pid for r in held),technical_notes_sha256=sha(text.split('## Technical SEO notes',1)[1].encode()),family_composer_connected=page['Template'] in ['A03','A06','A09','A10','A11','A12']))
        assert len(fields)==4918 and seen==set(copy_by)
        assert set(hold_by)<=seen and len(held)==72
        write_csv('page-fields.csv',fields);write_json('pages.json',pages);write_json('page-csv-differences.json',diffs)
        write_csv('block-capabilities.csv',[dict(block=b,source_pages=';'.join(sorted(block_pages[b])),variants=';'.join(sorted(variants[b])),source_field_count=sum(r['block']==b for r in fields),validator_reference=SCHEMA+':'+str(next(i for i,l in enumerate(schema.splitlines(),1) if 'export function validateBlock' in l)),variant_references=';'.join(p['item_id']+':'+p['template']+':'+p['variant_names'][b] for p in pages if b in p['variant_names']),composer_supported=b in supported,specialist_editor=SPECIFIC.get(b,('Generic studio fields only',''))[0],specialist_renderer=SPECIFIC.get(b,('','No specialist renderer; see generic support flag'))[1],editor=EDITOR if b!='META' else 'src/components/admin/page-builder.tsx',validator=SCHEMA+' validateBlock' if b!='META' else SCHEMA+' validatePage',renderer=RENDER+'; src/components/content/editorial-page.tsx; src/components/content/structured-block.tsx' if b in supported else 'NO DEDICATED COMPOSER RENDERER' if b!='META' else 'src/lib/blocks/public.ts / route generateMetadata',storage=STORE if b in supported or b=='META' else STORE+'; only generic draft text, specialized contract absent',gap=GAPS.get(b,'Page title/description supported; routes/canonical approval separate')) for b in sorted(block_pages)])
        blogs=[];body_nodes=[]
        for container in sorted(n for n in z.namelist() if '/4-blogs/' in n and n.endswith('.zip')):
            with zipfile.ZipFile(io.BytesIO(z.read(container))) as nested:
                for filename in sorted(n for n in nested.namelist() if n.endswith('.md')):
                    raw=nested.read(filename);text=raw.decode('utf-8-sig')
                    fm=re.match(r'\A---\r?\n(.*?)\r?\n---\r?\n',text,re.S);assert fm,filename
                    meta={}
                    for line in fm.group(1).splitlines():
                        key,sep,value=line.partition(':');assert sep,filename;assert key not in meta;meta[key]=value.strip().strip('"')
                    body=text[fm.end():];assert body.strip();body_lines=body.splitlines();headings=[];tokens=[];paragraphs=[];features=Counter();body_links=links_in(body)
                    for line_no,line in enumerate(body_lines,1):
                        match=re.match(r'^(#{1,6})\s+(.+)$',line)
                        if match:kind='heading';headings.append(dict(level=len(match[1]),text=match[2],line=line_no))
                        elif line.startswith('|'):kind='table';features['table_lines']+=1
                        elif re.match(r'^\s*([-+*]|\d+[.)])\s+',line):kind='list';features['list_lines']+=1
                        elif line.startswith('>'):kind='blockquote';features['blockquote_lines']+=1
                        elif line.startswith(('```','~~~')):kind='code-fence';features['code_fence_lines']+=1
                        elif not line.strip():kind='blank'
                        else:kind='paragraph'
                        if '**' in line or '__' in line:features['emphasis_lines']+=1
                        if re.search(r'<[A-Za-z/][^>]*>',line):features['html_lines']+=1
                        if re.search(r'^\s*\[[^]]+\]:|\]\[[^]]*\]',line):features['reference_link_lines']+=1
                        body_nodes.append(dict(item_id='blog-'+meta['post_id'],source_archive=container[len(root):],source=filename,body_line=line_no,kind=kind,characters=len(line),sha256=sha(line.encode())))
                    for para in re.split(r'\n\s*\n',body):
                        if para.strip():paragraphs.append(len(para))
                    heading_ids=[]
                    for h in headings:
                        heading_ids.append(re.sub(r'[^\w -]','',h['text'].lower()).replace(' ','-'))
                    unmatched_anchors=[link for link in body_links if link['href'].startswith('#') and link['href'][1:] not in heading_ids]
                    for link in body_links:
                        href=link['href'];features['anchor_links' if href.startswith('#') else 'internal_links' if href.startswith('/') else 'external_links']+=1
                    flags=['B21 inline Markdown/heading hierarchy not supported','Real publication/update/review/source dates absent in supplied frontmatter; do not fabricate','Per-post blocks must fit shared 1000-block workspace cap']
                    if features['table_lines']:flags.append('Markdown table requires lossless body model/renderer, not plain text conversion')
                    if len(headings)-1>24:flags.append('Heading count exceeds single B21 24-section budget if mapped one heading per section')
                    if len(body)>2500:flags.append('Raw body exceeds generic 2500-character block.body cap')
                    if max(paragraphs,default=0)>2500:flags.append('Paragraph span over 2500 characters; inspect structure before import')
                    if features['external_links']:flags.append('Body external links cannot use published-page-only section.links')
                    blogs.append(dict(item_id='blog-'+meta['post_id'],archive=container[len(root):],source=filename,sha256=sha(raw),body_sha256=sha(body.encode()),body_characters=len(body),body_line_count=len(body_lines),metadata_limit_exceedances=[k for k,limit in [('title',150),('seo_title',150),('meta_description',320),('target_keyword',120)] if len(meta[k])>limit],heading_limit_exceedances=[h for h in headings if len(h['text'])>150],metadata=meta,headings=headings,paragraph_spans=len(paragraphs),max_paragraph_span=max(paragraphs,default=0),features=dict(features),links=body_links,candidate_heading_ids=heading_ids,unmatched_local_anchor_candidates=unmatched_anchors,flags=flags))
        assert len(blogs)==200 and len({r['metadata']['slug'] for r in blogs})==200
        assert all(r['metadata']['author']=='April Soriano' and r['metadata']['author_title']=='Operations Manager' for r in blogs)
        write_json('blogs.json',blogs);write_csv('blog-body-lines.csv',body_nodes)
        policies=[]
        for n in ['1-pages/058_policy-text.md','1-pages/059_policy-text.md']:
            text=source(n);note,body=text.split('\n---\n',1);assert body.strip()
            policies.append(dict(source=n,file_sha256=sha(z.read(root+n)),body_sha256=sha(body.encode()),body_characters=len(body),body_lines=len(body.splitlines()),generic_body_over_limit=len(body)>2500,renderer='B37 pending',contents='Derive actual clause headings from exact supplied legal body, not only Markdown # syntax',wording='Keep exact source including spelling; exclude wrapper note/title above separator'))
        write_json('policies.json',policies)
        not_found=source('5-site-wide/page-not-found.md')
        recovery=[]
        for i,line in enumerate(not_found.splitlines(),1):
            if line.startswith('|'):
                cells=table_cells(line)
                if len(cells)==2 and cells[0]!='Part' and not re.fullmatch(r'[-: ]+',cells[0]):
                    recovery.append(dict(source='5-site-wide/page-not-found.md',source_line=i,field=cells[0],source_copy=cells[1],current_counterpart='Code-owned src/app/not-found.tsx; no CMS B39 contract',gate='H02 B39 / H08 real site search and noindex 404 checks'))
        write_csv('not-found-fields.csv',recovery)
        write_csv('shell-capabilities.csv',[
            dict(block='G01',editor='src/components/admin/site-settings-editor.tsx',validator='src/lib/site-settings/schema.ts validateSiteSettings',renderer='src/components/layout/site-shell.tsx; src/components/layout/mobile-navigation.tsx',storage='CompositionStore.siteSettings Revision',gap='Published settings supported; supplied inventory navigation/24-7/full business name/phone not yet reconciled with actual records; H00.3/H06'),
            dict(block='G02',editor='src/components/admin/site-settings-editor.tsx',validator='src/lib/site-settings/schema.ts validateSiteSettings',renderer='src/components/layout/site-shell.tsx',storage='CompositionStore.siteSettings Revision',gap='Required business ABN can be retained in footer text but no dedicated ABN field; actual published settings audit H00.3; no insurance facts invented'),
            dict(block='G03',editor='Mobile menu labels in site-settings-editor.tsx; no dedicated persistent action-area editor',validator='src/lib/site-settings/schema.ts; no dedicated G03 contract',renderer='src/components/layout/mobile-navigation.tsx; no dedicated persistent mobile action area',storage='Site settings for menu only; generic G03 draft does not own runtime',gap='Full mobile action-area reference/quote-entry suppression acceptance remains open'),
            dict(block='G04',editor='src/components/admin/page-builder.tsx breadcrumb controls (limited page contexts)',validator='src/lib/blocks/schema.ts validatePage',renderer='src/components/layout/breadcrumbs.tsx; generic service/editorial renderers still synthesize breadcrumb trails',storage='PageComposition breadcrumbLabel/breadcrumbParents',gap='Supplied page-specific breadcrumbs not universally consumed; stable locality/region route mapping H01 before changes')
        ])
        summary=dict(schema=1,source_manifest='source-data/handoff/2026-12-05/manifest.json',pages=len(pages),fields=len(fields),page_csv_differences=len(diffs),holds=len(held),locked_wording=sum(r['csv_status']=='locked wording' for r in fields),source_block_types=len(block_pages)-1,composer_types=len(supported),source_types_without_composer_renderer=sorted(set(block_pages)-set(supported)-{'META'}),fields_without_exact_counterpart=sum(r['current_counterpart']=='NO_EXACT_CURRENT_FIELD' for r in fields),mapped_counterpart_limit_exceedances=sum(r['over_limit'] for r in fields),blogs=len(blogs),blog_body_lines=len(body_nodes),blog_body_characters=sum(r['body_characters'] for r in blogs),blogs_with_tables=sum(bool(r['features'].get('table_lines')) for r in blogs),blogs_with_external_links=sum(bool(r['features'].get('external_links')) for r in blogs),blogs_over_generic_body_cap=sum(r['body_characters']>2500 for r in blogs),unmatched_local_anchor_candidates=sum(len(r['unmatched_local_anchor_candidates']) for r in blogs),blogs_over_one_heading_per_section_budget=sum(len(r['headings'])-1>24 for r in blogs),family_counts=dict(Counter(r['template'] for r in pages)),block_capacity=dict(collection_limit=1000,required_blocks_per_A12=sum(s['rule']=='R' for s in templates['A12']['placements']),per_post_records_for_200_posts=200*sum(s['rule']=='R' for s in templates['A12']['placements']),note='A12 requires six blocks; existing records and 61-page blocks also consume capacity. Sharing/content model changes need explicit plan; do not bypass guard.'),scope='Full offline structural field/body scan and reviewed static capability mapping. Not human editorial approval, existing CMS conflict audit, import, live crawl, external-source verification or browser acceptance.')
        write_json('summary.json',summary)
        print(json.dumps(summary,indent=2))

if __name__=='__main__': main()
