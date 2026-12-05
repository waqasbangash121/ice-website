"""H00.4 exhaustive offline joins; never emits raw existing CMS copy."""
from pathlib import Path
from collections import Counter, defaultdict
import csv, io, json, hashlib, zipfile, re
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/handoff-conflicts';BASE=ROOT/'source-data/handoff/2026-12-05';AUDIT=ROOT/'docs/handoff-audit';INV=ROOT/'docs/handoff-inventory'
def sha(b):return hashlib.sha256(b).hexdigest().upper()
def jsha(v):return sha(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode())
def rows(p):return list(csv.DictReader(p.open(newline='')))
def load(p):return json.loads(p.read_text())
def outjson(n,v):(OUT/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def outcsv(n,v):
    assert v,n
    with (OUT/n).open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(v[0]));w.writeheader();w.writerows(v)
def norm(p):return p.rstrip('/') or '/'
def cells(l):return [x.strip().replace(r'\|','|') for x in re.split(r'(?<!\\)\|',l.strip())[1:-1]]
def get(v,p):
    for k in p.split('.'):
        if isinstance(v,list):
            try:v=v[int(k)]
            except (ValueError,IndexError):return None,False
        elif isinstance(v,dict) and k in v:v=v[k]
        else:return None,False
    return v,True

def webp_size(b):
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
    p=12
    while p+8<=len(b):
        t=b[p:p+4];n=int.from_bytes(b[p+4:p+8],'little');d=b[p+8:p+8+n]
        if t==b'VP8X':return 1+int.from_bytes(d[4:7],'little'),1+int.from_bytes(d[7:10],'little')
        if t==b'VP8L':
            assert d[0]==0x2f
            v=int.from_bytes(d[1:5],'little');return 1+(v&0x3fff),1+((v>>14)&0x3fff)
        if t==b'VP8 ':
            assert d[3:6]==b'\x9d\x01\x2a'
            return int.from_bytes(d[6:8],'little')&0x3fff,int.from_bytes(d[8:10],'little')&0x3fff
        p+=8+n+(n%2)
    raise ValueError('Missing WebP dimensions')

def main():
    OUT.mkdir(parents=True,exist_ok=True);manifest=load(BASE/'manifest.json')
    for s in manifest['sources']:assert sha((BASE/s['path']).read_bytes())==s['sha256']
    receipt=load(INV/'capture.json');private=ROOT/receipt['private_snapshot_path']
    assert sha(private.read_bytes()).lower()==receipt['private_snapshot_file_sha256']
    snap=load(private);workspace=snap['workspace']['payload'];services={r['id']:r['payload'] for r in snap['services']}
    for folder,n in [(INV,'code-baseline.json'),(INV,'route-code-baseline.json'),(AUDIT,'code-baseline.json')]:
        for r in load(folder/n):assert sha((ROOT/r['path']).read_bytes()).lower()==r['sha256'].lower(),r['path']
    fresh=load(OUT/'freshness.json');assert fresh['matches_capture'] and fresh['source_hashes']==receipt['canonical_before_hashes']
    fields=rows(AUDIT/'page-fields.csv');field_by={(r['item_id'],r['block'],r['field']):r for r in fields}
    pages={r['item_id']:r for r in load(AUDIT/'pages.json')};blog_audit=load(AUDIT/'blogs.json');matches={r['item_id']:r for r in rows(INV/'source-route-correspondence.csv')}
    routes={r['path']:r for r in load(INV/'public-route-eligibility.json')};sources={norm(r['path']):r['item_id'] for r in pages.values()}
    sources.update({norm(r['metadata']['slug']):r['item_id'] for r in blog_audit});assert len(sources)==261
    usage={r['block_id']:r for r in load(INV/'block-usage.json')};issues=[]
    def issue(code,items,detail,gate,evidence):
        issues.append(dict(id=f'C{len(issues)+1:04}',code=code,items=sorted(set(items)),detail=detail,gate=gate,evidence=evidence,disposition='retain source and existing records; resolve before affected import/publication'))
    def current(item):
        m=matches[item];return workspace['pages'].get(m['page_id']),services.get(m['service_id']),m
    def refs(item,block):
        page,_,_=current(item)
        return [r['ref'] for r in page['draft']['placements'] if r['type']==block and r['enabled'] and r['ref'] in workspace['blocks']] if page else []
    def status(href):
        u=urlsplit(href)
        if href.startswith('#'):return 'same-page-anchor'
        if u.scheme in ['tel','mailto']:return u.scheme
        if u.scheme and u.netloc and u.netloc!='www.instantcleaningexperts.com.au':return 'external-unverified'
        p=norm(u.path)
        return 'source-inventory/'+matches[sources[p]]['match'] if p in sources else 'current-only-route' if p in routes else 'missing-from-source-and-capture'
    with zipfile.ZipFile(BASE/'Instant_Cleaning_Experts_developer_handoff (1).zip') as z:
        prefix=next(n[:-len('START-HERE.md')] for n in z.namelist() if n.endswith('/START-HERE.md'))
        assert 'Read this file first' in z.read(prefix+'START-HERE.md').decode()
        def text(n):return z.read(prefix+n).decode('utf-8-sig')
        def csvsource(n):return list(csv.DictReader(io.StringIO(text(n))))
        index=csvsource('page-index.csv');bcsv=csvsource('2-internal-links/buttons-and-links.csv');scsv=csvsource('2-internal-links/internal-link-map.csv');icsv=csvsource('3-images/image-page-mapping.csv')
        tables={'buttons':[],'sentences':[],'images':[]};notes=[]
        for p in index:
            item='page-'+p['Page number'];section=''
            for n,l in enumerate(text(p['File']).splitlines(),1):
                if l.startswith('## '):section=l
                if not l.startswith('|'):continue
                v=cells(l)
                if not v or re.fullmatch(r'[-: ]+',v[0]):continue
                common=dict(item_id=item,source=p['File'],source_line=n)
                if section.startswith('## Buttons and links') and v[0]!='Block':
                    assert len(v)==6
                    tables['buttons'].append(dict(**common,block=v[0],field=v[1],label=v[2],destination=v[3].strip('`'),type=v[4],note=v[5]))
                elif section.startswith('## Internal links to add') and v[0]!='Link these words':
                    assert len(v)==3
                    tables['sentences'].append(dict(**common,anchor=v[0],destination=v[1].strip('`'),where=v[2]))
                elif section=='## Images for this page' and v[0]!='Slot':
                    assert len(v)==4
                    tables['images'].append(dict(**common,slot=v[0],filename=v[1].strip('`'),alt=v[2],notes=v[3]))
            note=text(p['File']).split('## Technical SEO notes',1)[1];bread=re.search(r'visible breadcrumb trail:\s*([^\n]+)',note)
            notes.append(dict(item_id=item,source=p['File'],technical_notes_sha256=sha(note.encode()),breadcrumb_source=bread[1] if bread else '',older_abn_prohibition=bool(re.search(r'Do not add[^\n]*ABN',note,re.I)),index_follow_note=bool(re.search(r'\*\*Indexing:\*\* index, follow',note)),staging_override='noindex preserved; source launch indexing is not activation approval'))
        diffs=[]
        md=Counter((r['item_id'],r['block'],r['field'],r['label'],r['destination'],r['type'],r['note']) for r in tables['buttons'])
        cs=Counter(('page-'+r['Page number'],r['Block'],r['Field'],r['Label'],r['Goes to'],r['Type'],r['Note']) for r in bcsv)
        for kind,a,b in [('buttons',md,cs),('sentences',Counter((r['item_id'],r['anchor'],r['destination'],r['where']) for r in tables['sentences']),Counter(('page-'+next(p['Page number'] for p in index if p['URL path']==r['Page path']),r['Words to link (anchor text)'],r['Target path'],r['Block and field']+' ('+r['Where']+')') for r in scsv)),('images',Counter((r['item_id'],r['slot'],r['filename'],r['alt'],r['notes']) for r in tables['images']),Counter(('page-'+r['Page number'],r['Slot'],r['Web-optimised file'],r['Alt text'],r['Notes']) for r in icsv))]:
            for key in sorted(set(a)|set(b)):
                if a[key]!=b[key]:diffs.append(dict(kind=kind,key=key,page_rows=a[key],csv_rows=b[key],disposition='page file controls; preserve and report supporting-table difference'))
        assert {k:len(v) for k,v in tables.items()}=={'buttons':617,'sentences':175,'images':143}
        outjson('page-table-discrepancies.json',diffs)
        joined=[];blocks=[]
        for item,p in pages.items():
            page,_,m=current(item)
            for b in p['source_blocks']:
                if b=='META':continue
                r=refs(item,b);slots=[q for q in page['draft']['placements'] if q['type']==b] if page else [];fs=[f for f in fields if f['item_id']==item and f['block']==b]
                blocks.append(dict(item_id=item,block=b,route_match=m['match'],page_candidate=m['page_id'],slot_state='enabled-bound' if r else 'slot-present-disabled-or-unbound' if slots else 'no-composed-page' if not page else 'missing-from-current-layout',current_block_ids=r,source_field_count=len(fs),hold_instructions=sorted(set(f['disposition'] for f in fs if f['disposition']!='supplied-copy')),source_payload_sha256=jsha([(f['field'],f['source_copy'],f['disposition']) for f in fs]),source_variant=p['variant_names'][b]))

        for f in fields:
            item=f['item_id'];page,service,m=current(item);b=f['block'];field=f['field'];target=f['current_counterpart'];bound=refs(item,b)
            rid='';loc='';value=None;found=False;basis='unmapped-structure';context=[]
            if f['disposition']!='supplied-copy':basis='instruction-'+f['disposition'].lower().replace(' ','-')
            elif b=='META':
                if page:rid='page:'+m['page_id'];loc='draft.'+('title' if field=='SEO title' else 'description');value,found=get(page,loc);basis='stored-page-metadata'
                elif service:rid='service:'+m['service_id'];loc='draft.'+('name' if field=='SEO title' else 'summary');value,found=get(service,loc);basis='service-fallback-metadata-candidate'
                else:basis='new-page-or-code-owned-metadata'
            elif len(bound)>1:basis='ambiguous-repeated-type'
            elif len(bound)==1:
                ref=bound[0];rid='block:'+ref;record=workspace['blocks'][ref]['draft'];relative=target.removeprefix('block.')
                if '[]' not in relative and target!='NO_EXACT_CURRENT_FIELD':loc='draft.'+relative;value,found=get(record,relative);basis='direct-stored-field' if found else 'optional-field-not-persisted'
                elif relative.startswith('items[]'):
                    n=re.search(r'\d+',field)
                    if n:relative=relative.replace('[]','.'+str(int(n[0])-1),1);loc='draft.'+relative;value,found=get(record,relative);basis='positional-item-candidate' if found else 'item-position-absent'
                elif relative=='links[].label':
                    n=re.search(r'\d+',field)
                    if n:relative='links.'+str(int(n[0])-1)+'.label';loc='draft.'+relative;value,found=get(record,relative);basis='positional-link-candidate' if found else 'link-position-absent'
                elif relative=='actions[].label':
                    n=1 if field=='Secondary CTA' else 0;relative=f'actions.{n}.label';loc='draft.'+relative;value,found=get(record,relative);basis='stored-action-candidate' if found else 'action-code-default-or-missing'
                elif relative.startswith('comparison.'):
                    ns=[int(n)-1 for n in re.findall(r'\d+',field)]
                    relative='comparison.columns.'+str(ns[0]) if relative=='comparison.columns[]' else 'comparison.rows.'+str(ns[0])+'.label' if relative.endswith('.label') else f'comparison.rows.{ns[0]}.cells.{ns[1]}'
                    loc='draft.'+relative;value,found=get(record,relative);basis='comparison-position-candidate' if found else 'comparison-position-absent'
                elif relative.startswith('sections.'):basis='editorial-source-section-structure-needed'
            elif service and b=='B01' and field in ['H1','Lead paragraph']:
                rid='service:'+m['service_id'];loc='draft.'+('name' if field=='H1' else 'summary');value,found=get(service,loc);basis='service-fallback-introduction-candidate'
            elif not page:basis='no-existing-composition-slot'
            else:basis='missing-bound-block'
            if b=='B03' and re.match(r'Card \d+ (title|summary)$',field) and f['disposition']=='supplied-copy':
                n=re.search(r'\d+',field)[0];link=next((r for r in tables['buttons'] if r['item_id']==item and r['block']=='B03' and r['field']==f'Card {n} link label'),None)
                target_item=sources.get(norm(link['destination'])) if link else None;sid=matches[target_item]['service_id'] if target_item else ''
                if sid in services and link and re.fullmatch('/services/[^/]+/?',link['destination']):
                    rid='service:'+sid;loc='draft.'+('name' if field.endswith('title') else 'summary');value,found=get(services[sid],loc);basis='shared-catalogue-candidate-not-page-override';context.append('Do not overwrite shared service for page-specific card wording')
            if m['match']=='alias-candidate-review-required':context.append('Alias candidate only; no approved CMS binding')
            if b=='B11' and f['disposition']=='supplied-copy':context.append('D04 overview pending cases versus populated proof')
            if b=='META' and field=='SEO title' and item!='page-037':context.append('Parent title template adds business suffix; absolute metadata review required')
            joined.append(dict(item_id=item,source=f['source'],source_line=f['source_line'],block=b,field=field,source_sha256=f['source_sha256'],disposition=f['disposition'],route_match=m['match'],current_record_candidate=rid,current_field_candidate=loc,comparison_basis=basis,current_value_present=found,current_value_sha256=sha(value.encode()) if isinstance(value,str) else jsha(value) if found else '',stored_string_equal=(value==f['source_copy']) if found and isinstance(value,str) else '',source_characters=f['characters'],current_limit=f['limit'],source_over_limit=f['over_limit'],counterpart=f['current_counterpart'],capability=f['capability'],code_evidence=f['code_evidence'],context='; '.join(context),block_gap=f['block_gap']))
        assert len(joined)==4918
        outcsv('field-joins.csv',joined);outjson('block-slot-joins.json',blocks);outjson('technical-note-joins.json',notes)
        joined_by={(r['item_id'],r['block'],r['field']):r for r in joined};buttons=[]
        for n,r in enumerate(tables['buttons'],1):
            key=(r['item_id'],r['block'],r['field']);f=field_by.get(key);ds=[d.strip() for d in r['destination'].split(';')] if r['type']=='page link' else [r['destination']];flags=[]
            if len(ds)>1:flags.append('multiple inline destinations; never one whole-line link')
            if r['type']=='action, no page change':flags.append('widget action, never fabricated href')
            if r['type']=='email':flags.append('mailto rejected by current links/actions validators')
            if r['type']=='jump link on the same page':flags.append('descriptor needs real block/section anchor; bare # rejected by action validator')
            if r['block']=='B03':flags.append('catalogue-generated label/destination needs service-ID/variant mapping')
            if r['block']=='B36':flags.append('pathway links lack helpers and permit only published page paths')
            if 'carry' in r['note'].lower():flags.append('lossless context transfer required')
            if r['block'] in ['B33','B35']:flags.append('delivery remains disabled; no simulated success')
            if not f:flags.append('named source copy field missing')
            elif f['source_copy']!=r['label']:flags.append('label differs from named source copy field')
            j=joined_by.get(key);href=None
            if j and j['current_value_present'] and j['current_record_candidate'].startswith('block:'):
                ref=j['current_record_candidate'].split(':',1)[1];relative=j['current_field_candidate'].removeprefix('draft.')
                if relative.endswith('.label'):href,_=get(workspace['blocks'][ref]['draft'],relative[:-len('label')]+'href')
            buttons.append(dict(row_id=f'button-{n:03}',**r,destinations=ds,target_statuses=[status(d) for d in ds],field_exists=bool(f),label_equal=bool(f and f['source_copy']==r['label']),literal_current_path_allowed=[d in routes for d in ds],normalized_current_path_allowed=[norm(d) in routes if d.startswith('/') else False for d in ds],current_destination_sha256=sha(href.encode()) if isinstance(href,str) else None,current_destination_equal=href==r['destination'] if href else None,current_destination_equal_ignoring_slash=norm(href)==norm(r['destination']) if href and r['type']=='page link' and len(ds)==1 else None,flags=flags))
        outjson('button-link-joins.json',buttons);sentences=[]
        for n,r in enumerate(tables['sentences'],1):
            where=re.match(r'^(.*?) \((In the body copy|Related links block \(already written\))\)$',r['where']);assert where,r['where']
            bf=where[1];b,field=bf.split(' ',1);f=field_by.get((r['item_id'],b,field));value=f['source_copy'] if f else '';offsets=[m.start() for m in re.finditer(r'(?<!\w)'+re.escape(r['anchor'])+r'(?!\w)',value)]
            cr=next((x for x in scsv if norm(x['Page path'])==norm(pages[r['item_id']]['path']) and x['Block and field']==bf and x['Words to link (anchor text)']==r['anchor'] and x['Target path']==r['destination']),None)
            sentence=cr['Sentence it sits in'] if cr else '';paired=next((x for x in buttons if x['item_id']==r['item_id'] and x['block']==b and x['field']==field and x['destination']==r['destination']),None);flags=[]
            if not f:flags.append('named source field missing')
            elif not offsets:flags.append('exact anchor absent; do not rewrite copy to force it')
            elif len(offsets)>1:flags.append('multiple exact occurrences need intended-span choice')
            if sentence and sentence not in value:flags.append('CSV sentence differs from page field; page file controls')
            if where[2]=='In the body copy':flags.append('inline span required; detached link not equivalent')
            if where[2].startswith('Related') and not paired:flags.append('related link has no matching button row')
            sentences.append(dict(row_id=f'sentence-{n:03}',item_id=r['item_id'],source=r['source'],source_line=r['source_line'],block=b,field=field,anchor=r['anchor'],destination=r['destination'],where=where[2],target_status=status(r['destination']),source_field_present=bool(f),source_field_sha256=f['source_sha256'] if f else None,anchor_offsets=offsets,anchor_occurrences=len(offsets),raw_substring_occurrences=value.count(r['anchor']),csv_sentence_matches=(sentence in value) if sentence else None,paired_button_row=paired['row_id'] if paired else None,flags=flags))
        outjson('sentence-link-joins.json',sentences)

        assets=[]
        for name in sorted(n for n in z.namelist() if '/3-images/images-web-optimised/' in n and n.endswith('.webp')):
            data=z.read(name);w,h=webp_size(data);assets.append(dict(file=name[len(prefix):],filename=Path(name).name,sha256=sha(data),bytes=len(data),width=w,height=h,max_dimension_over_1920=max(w,h)>1920))
        assert len(assets)==46
        by_name={a['filename']:a for a in assets};images=[]
        for n,r in enumerate(tables['images'],1):
            asset=by_name.get(r['filename']);cs=[x for x in icsv if 'page-'+x['Page number']==r['item_id'] and x['Slot']==r['slot'] and x['Web-optimised file']==r['filename']]
            bound=refs(r['item_id'],'B01') if r['slot']=='hero' else [];ref=bound[0] if len(bound)==1 else None;media=workspace['blocks'][ref]['draft'].get('media') if ref else None
            required=bool(r['filename']);supported=bool(r['item_id']=='page-037' and r['slot']=='hero' and ref=='home-introduction');flags=[]
            if required and not asset:flags.append('mapped optimized asset missing')
            if required and not supported:flags.append('actual editor/renderer lacks equivalent media slot')
            if required and not r['alt']:flags.append('supplied alt missing')
            if len(r['alt'])>300:flags.append('alt over current 300-character budget')
            if re.search('stock|illustrat',r['notes']+' '+r['alt'],re.I):flags.append('source stock/illustrative, not job proof')
            if 'case study' in r['slot']:flags.append('D04 image availability is not case provenance/approval')
            if required:flags.append('crop/proportions/visual media access unverified')
            images.append(dict(row_id=f'image-{n:03}',**r,csv_title=cs[0]['Title'] if cs else '',required_asset=required,source_asset=asset,route_match=matches[r['item_id']]['match'],current_block_candidate=ref,actual_media_controls_and_renderer=supported,current_media_explicit=media is not None,current_media_sha256=jsha(media) if media is not None else None,flags=flags))
        outjson('image-joins.json',images);outjson('asset-catalogue.json',assets)
        blogs=[];blog_links=[];blog_by_path={norm(b['metadata']['slug']):b for b in blog_audit}
        for b in blog_audit:
            main=sources.get(norm(b['metadata']['main_service_page']));sid=matches[main]['service_id'] if main else None
            blogs.append(dict(item_id=b['item_id'],source=b['archive']+'!/'+b['source'],source_sha256=b['sha256'],body_sha256=b['body_sha256'],body_characters=b['body_characters'],body_lines=b['body_line_count'],current_record_binding=matches[b['item_id']]['record_id_binding'],source_main_service=b['metadata']['main_service_page'],existing_service_id_candidate=sid,metadata_fields=sorted(b['metadata']),missing_actual_metadata=['publishedOn','updatedOn','reviewedOn','source retrievedOn/claim review'],features=b['features'],body_contract='B21 lossless inline/list/table/hierarchy extension; never flatten',capacity_gate='D12: 101 existing + 1200 independent post blocks = 1301 > 1000',author_rule='April Soriano, Operations Manager; never fabricate dates/review'))
            for n,link in enumerate(b['links'],1):
                href=link['href'];u=urlsplit(href);target=b if href.startswith('#') else blog_by_path.get(norm(u.path));anchor=u.fragment
                headings=target['headings'] if target and anchor else []
                normal=lambda s:re.sub(r'[^\w -]','',s.lower()).replace(' ','-')
                boundary=lambda s:normal(re.sub(r"['’]",'-',s))
                candidates=[h for h in headings if anchor in [normal(h['text']),boundary(h['text'])]]
                state='not-applicable' if not anchor else 'exact-heading-candidate' if len(candidates)==1 and anchor==normal(candidates[0]['text']) else 'apostrophe-boundary-heading-candidate' if len(candidates)==1 else 'ambiguous-heading-candidate' if len(candidates)>1 else 'unresolved-page-anchor' if not target else 'no-heading-candidate'
                blog_links.append(dict(row_id=b['item_id']+'-link-'+str(n),item_id=b['item_id'],source=b['source'],body_line=link['line'],label=link['label'],destination=href,target_item=target['item_id'] if target else sources.get(norm(u.path)),target_status=status(href),anchor=anchor,anchor_state=state,heading_lines=[h['line'] for h in candidates],external_fetch_verified=False))
        outjson('blog-body-joins.json',blogs);outjson('blog-link-joins.json',blog_links)
        policies=[]
        for pid in ['058','059']:
            name='1-pages/'+pid+'_policy-text.md';body=text(name).split('\n---\n',1)[1]
            if pid=='058':hs=[dict(line=i,text=l) for i,l in enumerate(body.splitlines(),1) if l.isupper() or re.match(r'^\d+(?:\.\d+)?\.?(?: )',l) and len(l)<100 and not l.endswith('.')]
            else:
                labels=['Terms and Conditions','Interpretation','Inappropriate Behaviour','Pricing','Access','Job Postponements','Cancellations / Refunds','Payment','Bond Return Guarantee','Claims','Complaints']
                hs=[dict(line=i,text=l) for i,l in enumerate(body.splitlines(),1) if l in labels]
            policies.append(dict(item_id='page-'+pid,source=name,file_sha256=sha(z.read(prefix+name)),body_sha256=sha(body.encode()),body_characters=len(body),exclude_wrapper_above_separator=True,existing_page_candidate=matches['page-'+pid]['page_id'],required_block='B37',generic_2500_budget_exceeded=len(body)>2500,clause_heading_candidates=hs,contents_gate='Generate ordered clause anchors from exact body; confirm hierarchy, omit wrapper and never rewrite clauses',body_has_abn='16 670 793 718' in body,identity_line_rule='D03 identity/ABN line outside unchanged supplied clauses',dangling_here_reference=bool(re.search(r'found here(?:\n|$)',body))))
        outjson('policy-body-joins.json',policies)
        aliases=[]
        for item,m in matches.items():
            if m['match']!='alias-candidate-review-required':continue
            regional='/regions/' in m['source_url']
            aliases.append(dict(item_id=item,target_url=m['source_url'],current_path=m['current_path'],preserve_page_id=m['page_id'] or None,preserve_service_id=m['service_id'] or None,preserve_locality_id=m['locality_id'] or None,disposition='Add separately sourced region identity/context; retain planning locality/page IDs; migrate path with explicit legacy alias' if regional else 'Keep service primary ID; add reviewed canonical slug/alias mapping',gate='H01 current identity/path validators prohibit silent rename; no alias implemented',binding_remains_unapproved=True))
        outjson('route-reconciliation.json',aliases)
        intents=defaultdict(list)
        for p in index:intents[re.sub(r'\W+',' ',p['Primary keyword'].lower()).strip()].append(dict(item_id='page-'+p['Page number'],path=p['URL path'],keyword=p['Primary keyword'],kind='page'))
        for b in blog_audit:intents[re.sub(r'\W+',' ',b['metadata']['target_keyword'].lower()).strip()].append(dict(item_id=b['item_id'],path=b['metadata']['slug'],keyword=b['metadata']['target_keyword'],kind='blog'))
        intent_groups=[dict(normalized_keyword=k,items=v,disposition='Exact keyword overlap candidate, not proven duplicate intent; preserve final text and review canonical/context') for k,v in sorted(intents.items()) if len(v)>1]
        outjson('intent-overlaps.json',intent_groups)
        def tokens(s):
            ignored={'the','a','an','and','or','of','to','in','for','your','you','how','what','is','are','does','do','my','our'}
            synonyms={'prices':'price','cost':'price','costs':'price','checklists':'checklist'}
            return {synonyms.get(x,x) for x in re.findall(r'[a-z0-9]+',s.lower()) if x not in ignored}
        similar=[]
        for page in index:
            a=tokens(page['Primary keyword'])
            for blog in blog_audit:
                b=tokens(blog['metadata']['target_keyword']);score=len(a&b)/len(a|b) if a|b else 0
                if len(a&b)>=2 and score>=0.6:
                    similar.append(dict(page_id='page-'+page['Page number'],blog_id=blog['item_id'],page_keyword=page['Primary keyword'],blog_keyword=blog['metadata']['target_keyword'],token_jaccard=round(score,4),page_template=page['Template'],classification='service/supporting-article hierarchy candidate' if page['Template'] in ['A03','A06'] else 'similar-intent candidate requiring content/context review',disposition='Heuristic only; do not merge, redirect or rewrite final supplied copy from this score'))
        outjson('similar-intent-candidates.json',similar)
        coverage=csvsource('5-site-wide/suburb-postcode-checker.csv');coverage_rows=[]
        geo=snap['geography'];known_localities=geo['ice_localities'];postcode_by=defaultdict(set)
        for row in geo['ice_locality_postcodes']:postcode_by[row['locality_id']].add(row['postcode'])
        for n,row in enumerate(coverage,1):
            candidates=[r['id'] for r in known_localities if r['name'].casefold()==row['Suburb'].casefold() and r['state_id'].casefold()==row['State'].casefold() and row['Postcode'] in postcode_by[r['id']]]
            coverage_rows.append(dict(source_row=n,suburb=row['Suburb'],postcode=row['Postcode'],state=row['State'],checker_result=row['Checker result'],city_page=row['City page'],city_target_status=status(row['City page']) if row['City page'] else 'none supplied',current_locality_candidates=';'.join(candidates),identity_disposition='planning candidate only; no verified identity binding' if candidates else 'sourced stable identity required; postcode is attribute'))
        assert len(coverage_rows)==15648 and Counter(r['checker_result'] for r in coverage_rows)=={'Yes':4017,'Ask':11631}
        outcsv('coverage-target-joins.csv',coverage_rows)
        tool_pages=[]
        for item in pages:
            for block in ['B04','B09']:
                fs=[r for r in fields if r['item_id']==item and r['block']==block]
                if fs:tool_pages.append(dict(item_id=item,block=block,source_field_count=len(fs),source_hold_instructions=sorted(set(r['disposition'] for r in fs if r['disposition']!='supplied-copy')),current_block_candidates=refs(item,block),contract_gate='H04 national selection/Yes/Ask/location transfer' if block=='B04' else 'H05 verified full pricing matrix/quantities/tailored cases and lossless quote transfer; omit DO NOT BUILD'))
        outjson('tool-contract-joins.json',tool_pages)
        body_meta=[]
        for blog in blog_audit:
            for key,value in blog['metadata'].items():body_meta.append(dict(item_id=blog['item_id'],field=key,source_value_sha256=sha(value.encode()),source_characters=len(value),existing_record=matches[blog['item_id']]['record_id_binding'],counterpart={'slug':'PageComposition.path','seo_title':'PageComposition.title with absolute metadata','meta_description':'PageComposition.description','target_keyword':'article.focusKeyword','main_service_page':'serviceId via stable service mapping','author':'B23.authorReview.author','author_title':'B23.authorReview.authorRole'}.get(key,'No exact current field; retain source title/cluster/post identity in versioned import provenance/structured content'),gate='H01/H02/H07; no metadata/date/review fabricated'))
        outcsv('blog-metadata-joins.csv',body_meta)

        shared=[]
        for ref in sorted({ref for b in blocks for ref in b['current_block_ids']}):
            consumers=[b for b in blocks if ref in b['current_block_ids']]
            if len(usage[ref]['draft_page_ids'])>1 or len(consumers)>1:
                shared.append(dict(block_id=ref,current_draft_page_ids=usage[ref]['draft_page_ids'],current_published_page_ids=usage[ref]['published_page_ids'],incoming_sources=[dict(item_id=b['item_id'],block=b['block'],source_payload_sha256=b['source_payload_sha256']) for b in consumers],distinct_source_payloads=len(set(b['source_payload_sha256'] for b in consumers)),disposition='Preserve shared record/snapshots; create variants for differing incoming content unless reviewed shared-scope design covers all dependents'))
        outjson('shared-block-impact.json',shared)
        redirects=[dict(**r,target_status=status(r['New address']),implementation='No redirect implemented or HTTP tested by this mapping') for r in csvsource('5-site-wide/redirects.csv')]
        outjson('redirect-target-joins.json',redirects)


        # Complete source-link graph: publication-only destinations make private migration cycles material.
        edges=defaultdict(set)
        for button in buttons:
            for d in button['destinations']:
                if button['type']=='page link' and norm(urlsplit(d).path) in sources:edges[button['item_id']].add(sources[norm(urlsplit(d).path)])
        for link in sentences+blog_links:
            href=link['destination'];u=urlsplit(href)
            if not u.scheme and href.startswith('/') and norm(u.path) in sources:edges[link['item_id']].add(sources[norm(u.path)])
        sequence=0;stack=[];on_stack=set();indices={};low={};components=[]
        def visit(v):
            nonlocal sequence
            indices[v]=low[v]=sequence;sequence+=1;stack.append(v);on_stack.add(v)
            for w in sorted(edges[v]):
                if w not in indices:visit(w);low[v]=min(low[v],low[w])
                elif w in on_stack:low[v]=min(low[v],indices[w])
            if low[v]==indices[v]:
                component=[]
                while True:
                    w=stack.pop();on_stack.remove(w);component.append(w)
                    if w==v:break
                if len(component)>1 or v in edges[v]:components.append(sorted(component))
        for item in sorted(matches):
            if item not in indices:visit(item)
        outjson('link-dependency-graph.json',dict(vertices=sorted(matches),edges=[dict(item_id=k,targets=sorted(v)) for k,v in sorted(edges.items())],cyclic_components=sorted(components),gate='Current validators accept only published paths even on draft save. H01 needs private future-target resolution and publication closure without exposing drafts or omitting source links.'))
        outcsv('not-found-field-joins.csv',[dict(item_id='site-404',source=r['source'],source_line=r['source_line'],field=r['field'],source_value_sha256=sha(r['source_copy'].encode()),current_owner='src/app/not-found.tsx / Proxy 404 code',current_cms_record=None,mapping='code-owned recovery; B39/search exact-source implementation pending',gate=r['gate']) for r in rows(AUDIT/'not-found-fields.csv')])
        contents=[]
        for item in pages:
            links=[r for r in buttons if r['item_id']==item and r['block']=='B20'];subsections=[r for r in fields if r['item_id']==item and ((r['block']=='B19' and re.match(r'Group \d+ label$',r['field'])) or (r['block']=='B21' and r['field'].startswith('Subheading')))]
            if links:contents.append(dict(item_id=item,source_labels=[r['label'] for r in links],source_label_count=len(links),candidate_subsections=[dict(block=r['block'],field=r['field'],text=r['source_copy']) for r in subsections],rule='Keep authored labels/order; explicit anchors target body subheadings or checklist groups and extras. Generated block-level contents are not equivalent.',extra_target_note='page-039 sixth contents label targets the B07 extras section after five B19 room groups' if item=='page-039' else 'Use source ordered body sections; do not retitle them from contents labels'))
        outjson('contents-anchor-joins.json',contents)
        issue('route-slug-and-context',[r['item_id'] for r in aliases],'Four identity-preserving canonical changes need explicit aliases and sourced region context.','D01/D11; H01','route-reconciliation.json')
        shared_diff=[s for s in shared if s['distinct_source_payloads']>1]
        if shared_diff:issue('shared-block-different-source',[i['item_id'] for s in shared_diff for i in s['incoming_sources']],'Incoming source differs across shared consumers; do not overwrite shared blocks.','H01/H02 draft isolation/dependencies','shared-block-impact.json')
        invalid=[s for s in sentences if not s['source_field_present'] or s['anchor_occurrences']!=1 or s['csv_sentence_matches'] is False]
        if invalid:issue('source-sentence-span',[s['item_id'] for s in invalid],f'{len(invalid)} sentence-link rows need exact field/span/sentence reconciliation without rewriting source.','H00.5 source disposition; H02 inline spans','sentence-link-joins.json')
        if diffs:issue('page-versus-supporting-table',[str(r['key'][0]) for r in diffs],f'{len(diffs)} repeated table differences; page file controls.','H00.5 source precedence','page-table-discrepancies.json')
        issue('title-template-exact-output',[r['item_id'] for r in fields if r['block']=='META' and r['field']=='SEO title' and r['item_id']!='page-037'],'Parent title template alters exact supplied SEO titles unless absolute output semantics are used.','H02/H06 metadata contract','field-joins.csv; src/app/layout.tsx:29')
        issue('media-slot-and-provenance',[r['item_id'] for r in images if r['required_asset'] and not r['actual_media_controls_and_renderer']],'Mapped images exist; equivalent hero/section/card/checklist editors/renderers are absent. Missing image workbook remains a metadata gap.','D08/D09; H02','image-joins.json; asset-catalogue.json')
        proof=sorted(set(r['item_id'] for r in fields if r['block']=='B11' and r['disposition']=='supplied-copy' and r['field']!='Heading'))
        issue('populated-proof-versus-overview',proof,'Overview pending approved cases versus populated B11 fields on 18 pages; preserve source and hold proof pending provenance.','D04; H00.5/H06','field-joins.csv B11; START-HERE section 9')
        issue('mail-and-multiple-destinations',[r['item_id'] for r in buttons if r['type']=='email' or len(r['destinations'])>1],'Mailto and multi-destination inline labels lack a lossless current link contract.','H02 link contracts','button-link-joins.json')
        issue('exact-editorial-capacity',[r['item_id'] for r in blogs],'All final bodies need lossless structures/real dates/review; 101+1200 naive blocks exceed 1000 cap.','D12/D13/D14; H01/H02/H07','blog-body-joins.json; blog-link-joins.json')
        issue('policy-legal-versus-marketing',['page-058','page-059','page-001','page-053'],'Preserve legal clauses and D03 identity line; legal 24-hour versus marketing 72-hour wording, clause contents and Terms dangling here reference need disposition.','D03/D05; H00.5/H08/H09','policy-body-joins.json')
        issue('shell-unsaved-defaults',['page-037'],'Public shell consumes unsaved defaults, not a saved CMS settings revision; version required navigation and ABN through existing workflow.','D03/D15; H06','docs/handoff-inventory/site-settings.json')
        issue('staging-versus-source-indexing',[r['item_id'] for r in notes if r['index_follow_note']],'Source launch indexing recommendations do not override staging noindex or launch approval.','H08/H09','technical-note-joins.json')
        missing=[r for r in buttons if 'missing-from-source-and-capture' in r['target_statuses']]
        if missing:issue('missing-link-target',[r['item_id'] for r in missing],'Target missing from source/captured inventories; never invent destination.','H00.5/H01','button-link-joins.json')

        issue('national-checker-estimator-and-quote',[r['item_id'] for r in tool_pages if not r['source_hold_instructions']], 'National dataset lacks stable IDs; only a planning locality exists. B04 selection/coverage and B09 verified rules/complete quote state are not implemented.','D07/D11; H01/H04/H05','coverage-target-joins.csv; tool-contract-joins.json')
        issue('forms-search-and-delivery',['page-053','page-054','page-055','page-056','page-057'], 'Supplied form/search/recovery/photo contracts need actual UI/storage/delivery implementation; CRM remains disabled and problem upload constraints/provider details are unresolved.','D10; H02/H08/H09','field-joins.csv; src/app/api/quote-submit/route.ts; source site-wide notes')
        issue('private-draft-link-closure',sorted({i for c in components for i in c}),'Source links form cycles; current private saves still require already-published destinations. H01 must retain/reserve future targets privately and validate public closure without omitting source links or exposing drafts.','H01 import/publication dependency contract','link-dependency-graph.json; src/lib/blocks/schema.ts')
        outjson('conflict-register.json',issues)
        summaries=[]
        for item,m in matches.items():
            fs=[r for r in joined if r['item_id']==item];bs=[r for r in buttons if r['item_id']==item];ss=[r for r in sentences if r['item_id']==item];ims=[r for r in images if r['item_id']==item]
            summaries.append(dict(item_id=item,kind=m['kind'],route_match=m['match'],source_fields=len(fs),field_comparison_counts=dict(Counter(r['comparison_basis'] for r in fs)),stored_string_comparisons=sum(r['stored_string_equal']!='' for r in fs),stored_string_equal=sum(r['stored_string_equal'] is True for r in fs),stored_string_different=sum(r['stored_string_equal'] is False for r in fs),buttons=len(bs),sentence_links=len(ss),image_rows=len(ims),required_images=sum(r['required_asset'] for r in ims),blog_body_joined=item.startswith('blog-'),conflict_ids=[r['id'] for r in issues if item in r['items']],holds_unchanged=True,import_status='not-imported',review_status='not-reviewed',staging_status='not-verified'))
        outjson('item-summary.json',summaries)
        summary=dict(schema=1,capture_revision=receipt['workspace_document_revision'],private_receipt_verified=True,source_and_code_hashes_verified=True,counts=dict(items=len(summaries),fields=len(joined),block_slot_joins=len(blocks),buttons=len(buttons),sentence_links=len(sentences),images=len(images),required_images=sum(r['required_asset'] for r in images),optimized_assets=len(assets),blogs=len(blogs),blog_links=len(blog_links),policies=len(policies),redirects=len(redirects),coverage_rows=len(coverage_rows),blog_metadata_fields=len(body_meta)),source_table_discrepancies=len(diffs),source_copy_differences_carried=len(load(AUDIT/'page-csv-differences.json')),field_comparison_counts=dict(Counter(r['comparison_basis'] for r in joined)),stored_string_comparisons=sum(r['stored_string_equal']!='' for r in joined),stored_string_equal=sum(r['stored_string_equal'] is True for r in joined),stored_string_different=sum(r['stored_string_equal'] is False for r in joined),missing_current_layout_blocks=sum(r['slot_state']=='missing-from-current-layout' for r in blocks),source_sentence_rows_needing_review=len(invalid),source_sentence_rows_without_exact_anchor=sum(not r['anchor_occurrences'] for r in sentences),missing_source_assets=sum(r['required_asset'] and not r['source_asset'] for r in images),images_without_equivalent_controls_renderer=sum(r['required_asset'] and not r['actual_media_controls_and_renderer'] for r in images),shared_existing_blocks=len(shared),shared_blocks_with_different_source_variants=len(shared_diff),intent_overlap_groups=len(intent_groups),similar_intent_candidates=len(similar),alias_reconciliations=len(aliases),populated_proof_pages=len(proof),older_abn_prohibition_pages=sum(r['older_abn_prohibition'] for r in notes),nonroot_titles_already_include_business=sum(r['item_id']!='page-037' and r['block']=='META' and r['field']=='SEO title' and 'Instant Cleaning Experts' in r['source_copy'] for r in fields),blog_anchor_states=dict(Counter(r['anchor_state'] for r in blog_links if r['anchor'])),cyclic_source_link_components=len(components),cyclic_source_link_items=sum(len(c) for c in components),conflict_register_entries=len(issues),scope='Exhaustive offline joins against receipt-verified capture; no raw current-copy export, import, database write, HTTP/external/crop/hosted acceptance or owner approval.')
        outjson('summary.json',summary)
        inputs=[BASE/s['path'] for s in manifest['sources']]+[AUDIT/n for n in ['page-fields.csv','pages.json','blogs.json','page-csv-differences.json','not-found-fields.csv','code-baseline.json']]+[INV/n for n in ['capture.json','source-route-correspondence.csv','public-route-eligibility.json','block-usage.json','code-baseline.json','route-code-baseline.json']]+[ROOT/'scripts/map-handoff-conflicts.py',ROOT/'scripts/check-handoff-capture.mts',ROOT/'scripts/verify-handoff-conflicts.mts',OUT/'freshness.json']
        outjson('input-fingerprints.json',[dict(path=str(p.relative_to(ROOT)),sha256=sha(p.read_bytes())) for p in inputs])
        print(json.dumps(summary,indent=2))

if __name__=='__main__':main()
