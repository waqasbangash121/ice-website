"""H00.5 dispositions and executable acceptance audit; offline, no application writes."""
from pathlib import Path
from collections import Counter
import csv, io, json, hashlib, zipfile, re, subprocess, stat
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/handoff-decisions';CON=ROOT/'docs/handoff-conflicts';INV=ROOT/'docs/handoff-inventory';AUD=ROOT/'docs/handoff-audit';BASE=ROOT/'source-data/handoff/2026-12-05'
def load(p):return json.loads(p.read_text())
def rows(p):return list(csv.DictReader(p.open(newline='')))
def digest(b):return hashlib.sha256(b).hexdigest().upper()
def canonical(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
def save(n,v):(OUT/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def csvsave(n,rs):
    with (OUT/n).open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rs[0]));w.writeheader();w.writerows(rs)

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    manifest=load(BASE/'manifest.json')
    for s in manifest['sources']:assert digest((BASE/s['path']).read_bytes())==s['sha256']
    capture=load(INV/'capture.json');private=ROOT/capture['private_snapshot_path'];private_bytes=private.read_bytes()
    assert digest(private_bytes).lower()==capture['private_snapshot_file_sha256']
    assert stat.S_IMODE(private.stat().st_mode)==0o600 and stat.S_IMODE(private.parent.stat().st_mode)==0o700
    assert subprocess.run(['git','check-ignore','-q',str(private)],cwd=ROOT).returncode==0
    snapshot=json.loads(private_bytes)
    for key in ['workspace','services','geography']:assert digest(canonical(snapshot[key])).lower()==capture['canonical_before_hashes'][key]
    assert capture['canonical_before_hashes']==capture['canonical_after_hashes']
    assert capture['http']['methods']==['GET'] and capture['http']['requests']==21
    fresh=load(CON/'freshness.json');assert fresh['matches_capture'] and fresh['source_hashes']==capture['canonical_before_hashes'] and fresh['methods']==['GET'] and fresh['requests']==8
    for directory,n in [(AUD,'code-baseline.json'),(INV,'code-baseline.json'),(INV,'route-code-baseline.json'),(CON,'input-fingerprints.json')]:
        for r in load(directory/n):assert digest((ROOT/r['path']).read_bytes()).lower()==r['sha256'].lower(),r['path']
    fields=rows(AUD/'page-fields.csv');summary=load(CON/'summary.json');conflicts=load(CON/'conflict-register.json');items=load(CON/'item-summary.json');ledger=rows(ROOT/'docs/HANDOFF-PROGRESS.csv')
    all_ids=sorted(r['item_id'] for r in ledger);page_ids=sorted(r['item_id'] for r in ledger if r['kind']=='page');blog_ids=sorted(r['item_id'] for r in ledger if r['kind']=='blog')
    assert len(all_ids)==len(set(all_ids))==261 and len(page_ids)==61 and len(blog_ids)==200
    def field_items(block=None,pattern=None):return sorted({r['item_id'] for r in fields if (block is None or r['block']==block) and (pattern is None or re.search(pattern,r['source_copy'],re.I))})
    by_conf={c['id']:c for c in conflicts};assert set(by_conf)=={f'C{i:04}' for i in range(1,15)}
    mapping={'C0001':['D01','D11'],'C0002':['D18'],'C0003':['D16'],'C0004':['D08','D09','D13'],'C0005':['D04','D09'],'C0006':['D13'],'C0007':['D02','D12','D13','D14'],'C0008':['D03','D05','D16'],'C0009':['D03','D15'],'C0010':['D01'],'C0011':['D13'],'C0012':['D06','D07','D11'],'C0013':['D10','D13'],'C0014':['D17']}
    with zipfile.ZipFile(BASE/'Instant_Cleaning_Experts_developer_handoff (1).zip') as z:
        prefix=next(n[:-len('START-HERE.md')] for n in z.namelist() if n.endswith('/START-HERE.md'))
        assert 'Read this file first' in z.read(prefix+'START-HERE.md').decode()
        holds=list(csv.DictReader(io.StringIO(z.read(prefix+'6-for-the-owner/fields-left-blank.csv').decode('utf-8-sig'))))
    assert len(holds)==72 and Counter(h['Instruction'] for h in holds)=={'LEAVE BLANK':34,'DO NOT BUILD':36,'BUILD FROM THE POLICY TEXT':2}
    held_ids=sorted({'page-'+h['Page number'] for h in holds})
    tool_joins=load(CON/'tool-contract-joins.json')
    active_tools=lambda b:sorted({r['item_id'] for r in tool_joins if r['block']==b and not r['source_hold_instructions']})
    decisions=[]
    def add(id,title,state,affected,scope,rule,gates,unblocking,blocked,independent,evidence,owner='No new owner decision required for this source/technical rule.'):
        decisions.append(dict(id=id,title=title,status=state,affected_items=sorted(set(affected)),scope=scope,disposition=rule,gate=gates,exact_unblocking_evidence=unblocking,blocked_operations=blocked,independent_work_allowed=independent,owner_input=owner,evidence=evidence,conflict_ids=sorted(c for c,ds in mapping.items() if id in ds),h00_disposition_complete=True,runtime_applied=False))
    add('D01','Canonical routes and migration identities','implementation-gated',all_ids,'Canonical targets, four aliases, indexing boundary',
        'Use supplied HTTPS/www/lowercase/trailing-slash targets. Preserve service/locality/page IDs; use normalized lookup keys and an explicit before/after alias manifest. Sydney region context is separately sourced, not a renamed planning locality. Staging stays noindex; source launch notes confer no launch approval.',
        'H01 route migration; H08 crawl; H09 explicit launch gate',
        'All current 33 eligible routes plus 261 source paths, 24 redirects, quote queries/anchors/print states covered by collision/chain/loop/query/404/private-exclusion checks. Actual approved launch release before production indexing/domain activation.',
        ['Applying canonical/identity migrations without checks','Removing noindex or changing production domain/indexing before explicit approval'],
        'H01 route design/dry-run and H02 private contracts can proceed; no new slug-preference question is needed.',
        ['docs/handoff-conflicts/route-reconciliation.json','docs/handoff-inventory/public-route-eligibility.json','docs/handoff-conflicts/redirect-target-joins.json'])
    add('D02','Supplied editorial author versus older pilot defaults','settled-source-rule',blog_ids+['page-044','page-045','page-047','page-048'],'Author identity and unrelated historical work',
        'Use April Soriano, Operations Manager for supplied editorial; use the supplied April reviewer rule on the four supplied guide/article pages. Preserve unrelated Haider/automation records. No AI rewriting or paid generation is required for final supplied copy.',
        'H02 editable byline; H07 migration review',
        'Author/role round trips and actual rendered byline match source; unrelated records unchanged; any per-post reviewer/date is genuine review evidence.',
        ['Substituting automation author defaults','Fabricating reviewer actions or dates'],
        'All private source import/schema work may proceed with supplied author facts.',
        ['docs/handoff-audit/blogs.json','docs/HANDOFF-SOURCE-AUDIT.md'])
    add('D03','Required business identity overrides old ABN notes','settled-source-rule',all_ids,'Shared footer and policy identity, not held About credentials',
        'Show Instant Cleaning Experts, ABN 16 670 793 718 in footer and Privacy/Terms identity line. Current user/source overview wins over 42 older ABN prohibitions. Add approved identity outside unchanged legal clauses; do not fill held people/insurance credentials.',
        'H06 shell/policy checks',
        'Published shell and policies show exact approved name/ABN and phone; legal body hashes/wording unchanged; About credential hold remains hidden.',
        ['Suppressing the required ABN because of older notes','Inventing held credentials'],
        'No re-confirmation of the already-settled ABN is needed; normal private settings/editor work may proceed.',
        ['docs/handoff-conflicts/technical-note-joins.json','docs/handoff-conflicts/policy-body-joins.json'])
    add('D04','Pending cases and populated proof','content-provenance-held',field_items('B11')+['page-049'],'Original case holds and 18 additional populated B11 source pages',
        'Preserve supplied case text privately. Hide affected B11 proof including headings, and empty case-result main content, until genuine job/provenance and permission are reconciled. Mapped photos and source publish labels are not proof approval.',
        'H02 evidence/visibility; H06 proof publication; H09 release exception review',
        'Source-identified real job, service/property/context/outcome, permission/provenance and human approval for each case. Versioned approved source update must identify exactly which held fields it replaces.',
        ['Visitor exposure of pending cases or invented evidence'],
        'Unrelated content, private evidence models, pilot journey and image-slot implementation may proceed without fabricated cases.',
        ['docs/handoff-conflicts/conflict-register.json','docs/handoff-conflicts/field-joins.csv'],
        'Haider supplies/approves real case facts and permissions; request only when those facts are needed for release, not to start H01.')
    add('D05','24-hour legal wording and 72-hour marketing process','owner-review-held',field_items(pattern=r'72[- ]hour|Bond Back Guarantee')+['page-058','page-059'],'Legal/process wording and unspecified legal hyperlink',
        'Preserve both supplied wordings exactly; do not interpret one as permission to rewrite the other. Terms found here remains plain supplied text because no URL was given. Keep re-clean conditional, not a bond-refund promise; omit effective/review dates not supplied.',
        'H08 policy/process review; H09 mandatory owner release review',
        'Owner confirms applicable timelines/processes and supplies any approved replacement wording as a new source version before launch. A future link requires an explicitly supplied target; no inferred URL.',
        ['Claiming the discrepancy is legally reconciled','Launch with unresolved required legal/process exception'],
        'Private policy/contents/form development and exact-copy drafts may proceed. No current wording is silently changed.',
        ['docs/handoff-conflicts/policy-body-joins.json','docs/HANDOFF-CONFLICT-REPORT.md'],
        'Owner clarification of process/legal source conflict before launch; no legal advice or rewritten clause is supplied by this audit.')
    add('D06','Estimator automatic recalculation','settled-source-rule',active_tools('B09'),'Interaction behavior, not pricing authority',
        'Follow specific brief: recalculate on change and show supplied changed-selection notice. The reference manual-update UI is not copied as a contradictory requirement. Keep verified pricing separate from this interaction choice.',
        'H05 behavior acceptance',
        'Input-change, stale-response, tailored-quote and notice tests pass with all selections preserved into quote; no contact details required for an estimate.',
        ['Using old manual-update behavior as acceptance for the new brief'],
        'Build/test automatic interactions with isolated fixtures; do not expose unverified prices.',
        ['source-data/handoff/2026-12-05/calculator-and-suburb-search-brief.md','docs/handoff-conflicts/tool-contract-joins.json'])

    add('D07','Verified pricing and source parity','pricing-verification-held',active_tools('B09')+['page-014','page-016','page-017'],'Live estimator rules, priced extras, dates, fixed source copy',
        'Do not infer a formula from two samples. Preserve supplied fixed copy in drafts; keep unverified calculations unavailable to visitors. Estimator ranges on the allowed outside-Sydney pages follow the specific brief, not permission to add fixed-price body copy.',
        'H05 full matrix/price version; H06 fixed-copy checks; H09 launch',
        'Versioned reference rule capture and full bedroom/bathroom/property/extras/quantity/date matrix, tailored cases, excluding-GST display and page-015 parity. Ask Haider only if actual results disagree, with concrete inputs/results.',
        ['Exposing an unverified range or guessed charge','Activating non-lease estimators marked DO NOT BUILD'],
        'Source-preserving private UI/schema work, unpriced tailored-quote states and unrelated services can proceed.',
        ['source-data/handoff/2026-12-05/calculator-and-suburb-search-brief.md','docs/handoff-conflicts/tool-contract-joins.json'],
        'Verified reference rules/rates and, if a real mismatch appears, Haider resolution; do not ask for a formula guessed by the agent.')
    add('D08','Missing image workbook and provenance metadata','metadata-provenance-held',sorted({r['item_id'] for r in load(CON/'image-joins.json') if r['required_asset']}),'Missing workbook tabs versus available mapped images',
        'Use page files/CSV, supplied WebP names/alt/captions/stock notes and measured dimensions as the available baseline. Do not invent absent workbook warnings, photos-to-take facts, locations, consent or catalogue claims. Source/receipt provenance survives UUID storage paths.',
        'H02 media metadata/slots; H06 visual/proof checks',
        'Missing workbook or equivalent owner-supplied facts for any claim relying on absent tabs; existing supplied mappings can be used privately. Verify actual crop, alt/caption, media access and permissions before affected exposure.',
        ['Treating unknown metadata as approved proof','Claiming a crop or location from filename alone'],
        'Implement media controls and upload private mapped assets using supplied metadata; unknown facts hold only affected claims/slots.',
        ['docs/handoff-conflicts/image-joins.json','docs/handoff-conflicts/asset-catalogue.json'],
        'Haider supplies missing workbook/facts or later replacement photos when needed; the entire foundation need not wait for the XLSX.')
    add('D09','Original 72 field instructions and future deltas','content-and-omission-rules',held_ids+[f'page-{n:03}' for n in range(21,37)],'Per-field omissions, empty proof and future city pricing/photos',
        'Retain all 72 instructions individually. Omit DO NOT BUILD elements; hide LEAVE BLANK fields and content-empty main blocks/headings; generate the two policy contents from actual clauses. Show only two approved partner criteria. No borrowed locality reviews, invented accessibility/insurance or outside-Sydney fixed prices.',
        'H02 visibility contracts; H06 per-field rollout; H09 release inventory',
        'Omission/visibility and exact hold-preservation checks, then source-identified approved replacement deltas if facts arrive. Existing valid content may be ready only after its own required checks; a missing required tool is never treated as an intentional content hold.',
        ['Publishing instruction text or fabricated replacements','Calling required missing functionality an optional hold'],
        'Private page shells/other approved fields proceed; process later facts as versioned deltas without disturbing unrelated records.',
        ['docs/handoff-audit/page-fields.csv','docs/handoff-conflicts/item-summary.json'],
        'Only actual missing facts/approved deltas require owner input; controlled omissions already have a source rule.')
    add('D10','CRM and support delivery','activation-held',[f'page-{n:03}' for n in range(53,58)],'Quote/contact/problem submission, uploads and truthful recovery',
        'Keep delivery disabled. Build draft UI and truthful unsent/failure/retry states without transmitting leads or pretending success. Existing CMS image storage is not a problem-report photo workflow; server owns routing/defaults and private delivery credentials.',
        'H08 delivery/storage acceptance; H09 hosted receipts and authorization',
        'Explicit delivery authorization, real destination/provider configuration, terms/privacy/optional marketing consent, spam/validation/idempotency/retry tests and confirmed accepted/rejected receipts. Define problem-photo type/count/20MB/storage/retention behavior before activation.',
        ['Sending real leads or showing simulated acceptance','Using client-controlled CRM defaults or unverified upload behavior'],
        'Private forms, consent/recovery UX and isolated mocked/disabled-mode tests may proceed without provider credentials.',
        ['src/app/api/quote-submit/route.ts','docs/handoff-conflicts/conflict-register.json'],
        'Authorized provider/destination/retention facts and explicit delivery activation later; no credential request is needed for H01.')
    add('D11','Stable geography and operational date timezone','identity-and-timezone-gated',page_ids+blog_ids,'National rows, regional routes, selected locality and priority dates',
        'Keep planning-sydney-nsw and postcode 2000 as existing identity/attribute. The single exact source-row match is still planning, not verified. Reconcile all 15648 source tuples into stable sourced locality IDs with postcode relations and explicit region context; do not create one identity per postcode. Date fees require a documented applicable service/business IANA timezone; without it do not infer a fee from host time.',
        'H01 identity reconciliation; H04 national lookup; H05 operational date rules',
        'Deterministic match/disambiguation report preserving existing IDs and all Yes/Ask rows; new sourced-ID/alias receipts and actual register provenance. Verify timezone/DST and today/tomorrow against authoritative operating/reference rules before fee exposure.',
        ['Promoting planning data to verified without source evidence','Renaming a locality into a region','Using host timezone for priority fees'],
        'Route manifest, lookup data models and date-selection retention can proceed; use unpriced tailored/manual confirmation when operational facts are unresolved.',
        ['docs/handoff-inventory/geography.json','docs/handoff-conflicts/coverage-target-joins.csv'],
        'Authoritative region/register facts and operational timezone/fee policy where reference evidence does not settle it; no guessed location facts.')
    add('D12','Measured CMS/import capacity','implementation-gated',blog_ids+page_ids,'Preserve 101 existing blocks and source/projection authority',
        'Keep the 1000-record guard until measured design/tests justify a change. Current headroom is 899; 1200 independent required blog blocks would total 1301 before further pages. Do not delete private work or force unrelated content to share. Preflight actual source/projected payloads and choose bounded safe sharing or a transactional repository extension behind existing loaders if needed.',
        'H01 import preflight; H02 data/editor contracts; H07 full batch apply',
        'Record/payload-growth and performance budget, representative full-data save/publication/rollback and CAS/projection tests; durable architecture decision for any storage change. Source authority remains single, not duplicate runtime JSON/database stores.',
        ['Full 200-post apply that exceeds capacity','Deleting starters or bypassing the guard to fit a batch'],
        'H01 route/dry-run work, specialist schemas/renderers and small isolated tests can proceed; no owner business decision is needed merely to benchmark.',
        ['docs/handoff-inventory/capture.json','docs/handoff-conflicts/blog-body-joins.json'])
    add('D13','Lossless content, link and control contracts','implementation-gated',all_ids,'Every source field/format and actual specialized renderer',
        'Extend the existing versioned CMS with data-only rich structures and specialist fields before applying incompatible content. Preserve inline spans, emphasis, lists, tables, grouped scope/cards/summaries, mailto subjects and multi-target labels; controls are actions, not URLs. Retain source bytes/provenance and reject lossy conversion; do not rewrite final blog/legal/review copy.',
        'H02 editor/schema/renderer round trips; H06/H07 exact-copy verification',
        'Per-required-variant create/edit/save/preview/workflow/render tests; safe rich-link validation; exact retained text/heading/link/media comparisons including unsupported-format rejection. No raw executable source HTML or silent truncation.',
        ['Importing incompatible fields by flattening or dropping them','Treating saved type records as executable acceptance'],
        'H01 manifests/receipts and isolated H02 contracts proceed using original source fixtures, without AI regeneration.',
        ['docs/handoff-conflicts/field-joins.csv','docs/handoff-audit/block-capabilities.csv','docs/handoff-conflicts/button-link-joins.json'])

    add('D14','Real dates and human source review','publication-evidence-gated',blog_ids+['page-044','page-045','page-047','page-048'],'Actual editorial events versus absent source dates',
        'Retain evidenced real dates. If originals are absent, never backdate to ZIP/handoff/capture time; actual new-site publication/update events supply genuine new-site dates when they happen, with migration provenance. A real reviewer records source/review evidence internally; visible byline has publication/update dates only.',
        'H02 date/review model; H07 publication',
        'Real author/reviewer/source verification, chronological event/review/retrieval dates and correct byline; no proposed draft has invented publication history.',
        ['Publishing fabricated dates or source review'],
        'Private drafts retain unknown dates; real human review and event stamping can resolve publication metadata without inventing old dates.',
        ['docs/handoff-conflicts/blog-metadata-joins.csv','docs/handoff-audit/blogs.json'],
        'Actual review/source evidence and any original historical dates the owner wants retained.')
    add('D15','First saved shell settings revision','implementation-gated',all_ids,'Code defaults versus authoritative workspace settings',
        'Use existing optional siteSettings Revision/CAS workflow. Preserve published defaults during draft work; synthetic version 0/published revision 1 is not owner approval. Separate draft business seed is not a second shell authority.',
        'H06 shell migration/workflow',
        'Save/review/approve/publish isolation, correct navigation/ABN/contact, published-logo access, replay and unchanged unrelated records.',
        ['Treating unsaved settings as approved','Creating another shell write path'],
        'Private shell models/previews and unrelated foundation proceed.',
        ['docs/handoff-inventory/site-settings.json','src/lib/site-settings/schema.ts'])
    add('D16','Exact SEO titles, breadcrumbs and contents','implementation-gated',page_ids+blog_ids,'Independent metadata and explicit section/clause labels/IDs',
        'Keep supplied SEO text with appropriate absolute output and independent breadcrumbs. Preserve authored contents labels/order and real anchors, including B07 extras after page-039 five room groups and eight apostrophe-boundary blog anchors. Do not retitle body headings from navigation labels.',
        'H02 rendering; H06/H07 exact output/anchors',
        'Rendered metadata matches source (60 non-root risks, 54 already branded); source breadcrumbs/contents resolve to real body/group/clause headings without wrapper or title noise.',
        ['Calling raw stored-title equality final SEO verification','Replacing authored contents with generic block titles'],
        'Implement page-scoped metadata and typed anchors without altering unrelated defaults or source copy.',
        ['docs/handoff-conflicts/technical-note-joins.json','docs/handoff-conflicts/contents-anchor-joins.json','docs/handoff-conflicts/blog-link-joins.json'])
    add('D17','Private future targets and cyclic publication closure','implementation-gated',by_conf['C0014']['items'],'Private reservations versus public dependency checks',
        'Keep typed future target reservations/references inside the authoritative versioned draft/import contract. Private saves may retain declared targets; public exposure requires published destinations or atomic fully reviewed/approved release closure. No dummy public pages, dropped links or weakened anonymous guards.',
        'H01 import/publication; H08 crawl',
        'Five cycles/240 items survive dry-run/import/replay; changed/unresolved targets fail publication; private content stays excluded; closure respects actual approval/dependencies/CAS and tested rollback.',
        ['Exposing drafts to resolve cycles','Inventing review/approval or deleting source links'],
        'Private reservations, receipts and isolated dependency tests proceed while target content remains held.',
        ['docs/handoff-conflicts/link-dependency-graph.json','scripts/verify-handoff-conflicts.mts'])
    add('D18','National/Sydney shared variants','implementation-gated',by_conf['C0002']['items'],'Six shared blocks and their existing consumers',
        'Preserve current block IDs/snapshots and unrelated drafts. Unequal incoming content gets source-tracked private variants unless reviewed shared scope truly covers all consumers. Include B06/B19 indirect revisions in approvals; never overwrite a shared block from one page.',
        'H01 isolation; H02 variants/scope dependencies',
        'Source receipts, usage diffs, CAS guards, separate exact-copy previews and unchanged public snapshots after imports; dependent reapproval on indirect scope/print changes.',
        ['One-page overwrite of shared content','Forcing unequal scopes to share to evade capacity'],
        'Page-owned private variants and shared-scope contract design proceed with existing records intact.',
        ['docs/handoff-conflicts/shared-block-impact.json','docs/handoff-inventory/block-usage.json'])
    assert [d['id'] for d in decisions]==[f'D{i:02}' for i in range(1,19)]
    for d in decisions:
        assert set(d['affected_items'])<=set(all_ids) and d['affected_items']
        assert all(d[k] for k in ['disposition','gate','exact_unblocking_evidence','blocked_operations','independent_work_allowed','owner_input','evidence'])
        for evidence in d['evidence']:assert (ROOT/evidence).exists(),evidence
    save('decisions.json',decisions)

    buttons=load(CON/'button-link-joins.json');classified=[];false_positive=[]
    for b in buttons:
        action=b['type']=='action, no page change'
        if 'missing-from-source-and-capture' in b['target_statuses']:
            assert action,b['row_id'];false_positive.append(b['row_id'])
        classified.append(dict(row_id=b['row_id'],item_id=b['item_id'],source_type=b['type'],is_url_target=not action,original_target_statuses=b['target_statuses'],effective_target_statuses=['widget-action-not-a-url'] if action else b['target_statuses'],disposition='Implement control, not a fabricated href' if action else 'Preserve supplied target/label and its implementation gate'))
    assert len(false_positive)==40 and len(classified)==617
    assert set(by_conf['C0011']['items'])=={b['item_id'] for b in buttons if b['row_id'] in false_positive}
    assert not any('missing-from-source-and-capture' in b['effective_target_statuses'] for b in classified)
    save('link-target-dispositions.json',classified)
    conflict_rows=[]
    special={'C0005':'content-provenance-held','C0008':'owner-review-held','C0010':'settled-precedence-activation-gate','C0011':'resolved-audit-false-positive','C0012':'implementation-and-pricing-verification-gated','C0013':'implementation-and-activation-gated'}
    for c in conflicts:
        ds=[d for d in decisions if d['id'] in mapping[c['id']]];correction=c['id']=='C0011'
        conflict_rows.append(dict(id=c['id'],code=c['code'],affected_items=c['items'],decision_ids=mapping[c['id']],status=special.get(c['id'],'implementation-gated'),disposition='No missing URL: all 40 flagged rows are widget controls on 22 pages. Retain original audit, correct type here; invent no target.' if correction else 'Apply linked decision dispositions; retain source and existing records until affected gates pass.',gate='No unresolved URL gate; actual control behavior still has normal implementation checks' if correction else c['gate'],exact_unblocking_evidence='Forty flagged row types proven action/no-page-change; corrected URL-missing count zero.' if correction else ' | '.join(d['id']+': '+d['exact_unblocking_evidence'] for d in ds),independent_work_allowed='Implement controls without asking owner for nonexistent URLs' if correction else ' | '.join(d['id']+': '+d['independent_work_allowed'] for d in ds),source_evidence=c['evidence'],original_conflict_preserved=True,verified_runtime_resolution=False,h00_disposition_complete=True))
    save('conflict-dispositions.json',conflict_rows)
    hold_rows=[]
    for n,h in enumerate(holds,1):
        item='page-'+h['Page number'];key=(item,h['Block'],h['Field']);source=next(r for r in fields if (r['item_id'],r['block'],r['field'])==key)
        if h['Instruction']=='DO NOT BUILD':
            state='controlled-omission';handling='Omit this element, or whole block if that is the instruction. Never expose the instruction/placeholder or solely dependent empty heading.';gate='H02/H06 omission checks; future change requires approved source delta';ds=['D09']
        elif h['Instruction']=='BUILD FROM THE POLICY TEXT':
            state='generated-content-required';handling='Generate ordered links from actual legal clause headings and explicit IDs; preserve legal body, exclude wrapper. Instruction is not visitor text.';gate='H02 B20/B37 and H06 policy/anchor checks';ds=['D05','D09','D13','D16']
        elif h['Block']=='B01' and h['Field']=='Photo caption':
            state='controlled-hidden-no-photo';handling='Omit promotional image/caption for this variant; keep B01 introduction/H1. No empty figure.';gate='H02/H06 no-image variant; later change requires source delta';ds=['D09']
        elif h['Block'] in ['B11','B13','B14','B26','B37']:
            state='content-provenance-held';handling='Keep field private/empty. When main proof/results/credentials/policy content is unavailable, hide whole content-empty block and heading; invent no cases/local reviews/credentials/accessibility claims.';gate='H06 visibility and approved replacement/provenance before exposure';ds=['D09']+(['D04'] if h['Block'] in ['B11','B26'] else [])
        else:
            state='field-content-held';handling='Hide only missing field; retain supplied fields. Show exactly two approved partner criteria, never invent the third.';gate='H06 visibility and approved source delta before replacement exposure';ds=['D09']
        hold_rows.append(dict(hold_id=f'H{n:03}',item_id=item,block=h['Block'],field=h['Field'],original_instruction=h['Instruction'],original_reason=h['Reason'],source='6-for-the-owner/fields-left-blank.csv',source_copy_sha256=source['source_sha256'],status=state,handling=handling,gate=gate,decision_ids=';'.join(sorted(ds)),source_instruction_preserved=True,release_authorized=False))
    assert len(hold_rows)==72
    csvsave('field-hold-dispositions.csv',hold_rows)
    proof=by_conf['C0005']['items'];assert len(proof)==18
    save('derived-proof-holds.json',[dict(item_id=item,block='B11',decision_id='D04',conflict_id='C0005',source_copy_preserved=True,visitor_exposure_allowed=False,gate='Actual job/provenance/permission and human approval, source-identified update before proof publication',source_hold_count_unchanged=True) for item in proof])
    per_item=[]
    for item in all_ids:
        ds=[d for d in decisions if item in d['affected_items']];cs=[c for c in conflict_rows if item in c['affected_items']]
        per_item.append(dict(item_id=item,decision_ids=[d['id'] for d in ds],conflict_ids=[c['id'] for c in cs],source_hold_ids=[h['hold_id'] for h in hold_rows if h['item_id']==item],derived_proof_hold=item in proof,h00_status='dispositions-recorded',import_status='not-imported',review_status='not-reviewed',staging_status='not-verified',independent_next_step='H01.1 canonical/alias contract and dry-run manifest; no live apply before backup/rollback/publication gates'))
    save('item-dispositions.json',per_item)

    checks=[]
    def passed(id,requirement,evidence,metrics):checks.append(dict(id=id,requirement=requirement,status='pass',evidence=evidence,metrics=metrics))
    # Independently verify immutable bytes and nested archive manifest, including CRC checks.
    actual=[]
    def archive_entries(data,container):
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            for entry in archive.infolist():
                if entry.is_dir():continue
                body=archive.read(entry);actual.append(dict(container=container,path=entry.filename,bytes=len(body),sha256=digest(body)))
                if entry.filename.lower().endswith('.zip'):archive_entries(body,container+'!/'+entry.filename)
    archive_entries((BASE/manifest['sources'][0]['path']).read_bytes(),manifest['sources'][0]['path'])
    assert sorted(actual,key=lambda r:(r['container'],r['path']))==manifest['entries'] and len(actual)==379
    passed('A01','Immutable supplied sources, versions and all archive paths/hashes','source-data/handoff/2026-12-05/manifest.json',dict(source_files=2,recursive_entries=379,crc_and_hashes=True))
    field_by={(f['item_id'],f['block'],f['field']):f for f in fields};assert len(field_by)==len(fields)==4918
    with zipfile.ZipFile(BASE/manifest['sources'][0]['path']) as archive:
        page_cache={name:archive.read(prefix+name).decode('utf-8-sig').splitlines() for name in {r['source'] for r in fields}}
        for f in fields:
            line=page_cache[f['source']][int(f['source_line'])-1];cells=[c.strip().replace(r'\|','|') for c in re.split(r'(?<!\\)\|',line)[1:-1]]
            assert cells==[f['field'],f['source_copy']]
            assert digest(f['source_copy'].encode())==f['source_sha256']
        blog_cache={};blogs=load(AUD/'blogs.json')
        for b in blogs:
            if b['archive'] not in blog_cache:blog_cache[b['archive']]=archive.read(prefix+b['archive'])
            with zipfile.ZipFile(io.BytesIO(blog_cache[b['archive']])) as nested:raw=nested.read(b['source'])
            content=raw.decode('utf-8-sig');front=re.match(r'\A---\r?\n.*?\r?\n---\r?\n',content,re.S);assert front
            assert digest(raw)==b['sha256'] and digest(content[front.end():].encode())==b['body_sha256']
    assert len(blogs)==len({b['metadata']['slug'] for b in blogs})==200
    assert sum(f['csv_status']=='locked wording' for f in fields)==296
    passed('A02','Complete original field/body inspection and source capability trace','docs/HANDOFF-SOURCE-AUDIT.md',dict(fields=4918,blogs=200,locked_rows=296,body_lines=sum(b['body_line_count'] for b in blogs)))
    persisted=load(INV/'persisted-records.json');raw=snapshot['workspace']['payload']
    assert {k:len(v) for k,v in persisted.items()}==dict(pages=21,blocks=101,templates=20)
    for kind,records in persisted.items():
        for r in records:assert digest(canonical(raw[kind][r['id']])).lower()==r['record_sha256']
    assert len(snapshot['services'])==12 and len({r['draft']['type'] for r in persisted['blocks']})==44
    assert all(capture['projection_equality'].values()) and not any(capture['compatibility_additions'].values())
    assert not capture['site_settings_persisted']
    passed('A03','Actual persisted/public/draft state and route ownership separated from bootstraps','docs/HANDOFF-CMS-INVENTORY.md',dict(revision=9,pages=21,blocks=101,templates=20,services=12,types=44,projection_equality=True,compatibility_additions=0,settings_saved=False,private_capture_ignored=True))
    expected=dict(items=261,fields=4918,block_slot_joins=633,buttons=617,sentence_links=175,images=143,required_images=137,optimized_assets=46,blogs=200,blog_links=4806,policies=2,redirects=24,coverage_rows=15648,blog_metadata_fields=2000)
    assert summary['counts']==expected
    assert len(rows(CON/'field-joins.csv'))==4918 and len(load(CON/'block-slot-joins.json'))==633
    assert len(buttons)==617 and all(b['field_exists'] and b['label_equal'] for b in buttons)
    sentences=load(CON/'sentence-link-joins.json');assert len(sentences)==175 and all(s['anchor_occurrences']==1 and s['source_field_present'] and s['csv_sentence_matches'] is not False for s in sentences)
    assert len(load(CON/'image-joins.json'))==143 and len(load(CON/'asset-catalogue.json'))==46 and summary['missing_source_assets']==0
    assert len(load(CON/'blog-body-joins.json'))==200 and len(load(CON/'blog-link-joins.json'))==4806 and len(rows(CON/'blog-metadata-joins.csv'))==2000
    assert len(rows(CON/'coverage-target-joins.csv'))==15648 and len(rows(CON/'not-found-field-joins.csv'))==18 and len(load(CON/'policy-body-joins.json'))==2
    passed('A04','Full field/link/image/body/route join and explicit gaps/collisions','docs/HANDOFF-CONFLICT-REPORT.md',expected)
    assert len(decisions)==18 and len(conflict_rows)==14 and len(per_item)==261
    assert all(d['h00_disposition_complete'] and d['gate'] and d['exact_unblocking_evidence'] and d['independent_work_allowed'] for d in decisions)
    assert all(c['h00_disposition_complete'] and c['gate'] and c['decision_ids'] for c in conflict_rows)
    passed('A05','Every decision/conflict has affected scope, disposition, evidence and later gate','docs/handoff-decisions/decisions.json',dict(decisions=18,conflicts=14,items=261,implementation_claimed=False))
    assert Counter(h['original_instruction'] for h in hold_rows)==Counter(h['Instruction'] for h in holds)
    assert len(proof)==18 and all(not h['release_authorized'] for h in hold_rows)
    for row in ledger:
        hs=[h for h in holds if 'page-'+h['Page number']==row['item_id']]
        assert int(row['held_field_count'])==len(hs)
        assert row['holds']=='; '.join(f"{h['Block']} / {h['Field']}: {h['Instruction']}" for h in hs)
    passed('A06','Original per-field rules and derived proof gates preserve exact source holds','docs/handoff-decisions/field-hold-dispositions.csv',dict(original_fields=72,leave_blank=34,do_not_build=36,generate_policy_contents=2,derived_proof_blocks=18))
    assert len(false_positive)==40 and len({b['item_id'] for b in buttons if b['row_id'] in false_positive})==22
    assert not any('missing-from-source-and-capture' in b['effective_target_statuses'] for b in classified)
    passed('A07','Audit classification exception corrected without inventing destinations','docs/handoff-decisions/link-target-dispositions.json',dict(corrected_widget_rows=40,affected_pages=22,real_missing_source_urls=0,conflict_id='C0011',historical_artifacts_retained=True))
    assert len({r['item_id'] for r in ledger})==261 and sum(bool(r['cms_record_id']) for r in ledger)==16
    assert all(r['copy_status']=='not-imported' and r['review_status']=='not-reviewed' and r['staging_status']=='not-verified' for r in ledger)
    assert private.read_bytes()==private_bytes
    passed('A08','Missing facts are isolated under named gates, not inferred approvals','docs/handoff-decisions/decisions.json',dict(real_pricing_gate='D07/H05',delivery_gate='D10/H08-H09',legal_review='D05/H08-H09',proof='D04/H06',launch_approval_recorded=False,staging_indexing_enabled=False,imports=0))
    assert all(c['status']=='pass' for c in checks)
    acceptance=dict(schema=1,date='2026-12-05',timezone='Asia/Karachi',status='H00-audit-accepted',h00_complete=True,scope='Source preservation, original-body/field audit, actual captured CMS inventory, full mapping and explicit dispositions only. Implementation/publication/hosted acceptance is not completed.',checks=checks,baseline_revision=9,capture_window=dict(start=capture['observed_start'],end=capture['observed_end']),last_live_freshness=fresh['checked_at'],later_gates_retained=[dict(id=d['id'],status=d['status'],gate=d['gate']) for d in decisions],h01_status='not-started',launch_authorized=False,delivery_authorized=False,content_imported=False,next_task='H01.1: refresh current state, prepare before/after canonical/alias manifest and implement supplied URL contract with preserved IDs/private snapshots; no live apply before backup/rollback/publication checks.')
    save('acceptance.json',acceptance)
    save('summary.json',dict(decisions=18,conflicts=14,source_hold_fields=72,derived_proof_block_holds=18,items=261,settled_source_rules=[d['id'] for d in decisions if d['status']=='settled-source-rule'],decision_states=dict(Counter(d['status'] for d in decisions)),corrected_false_positive='C0011',corrected_control_rows=40,unresolved_actual_source_urls=0,h00_acceptance_checks=len(checks),h00_audit_complete=True,all_later_phase_gates_retained=True,application_changes=0,imports=0,live_requests_this_task=0))
    inputs=[BASE/'manifest.json',INV/'capture.json',CON/'freshness.json',CON/'summary.json',CON/'conflict-register.json',CON/'input-fingerprints.json',AUD/'page-fields.csv',ROOT/'scripts/resolve-handoff-decisions.py']
    save('input-fingerprints.json',[dict(path=str(p.relative_to(ROOT)),sha256=digest(p.read_bytes())) for p in inputs])
    print(json.dumps(load(OUT/'summary.json'),indent=2))

if __name__=='__main__':main()
