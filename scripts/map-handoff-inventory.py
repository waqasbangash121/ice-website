"""H00.3 offline route inventory from sanitized capture; no network or CMS writes."""
from pathlib import Path
import csv
import io
import json
import hashlib
import re

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/handoff-inventory'

def digest(data):return hashlib.sha256(data).hexdigest()
def load(name):return json.loads((OUT/name).read_text())
def write(name,value):(OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def normalized(value):return value.rstrip('/') or '/'
def file_route(path):
    parts=path.relative_to(ROOT/'src/app').parts[:-1]
    return '/'+ '/'.join(x for x in parts if not x.startswith('('))
def csv_file(name,rows):
    with (OUT/name).open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)

def main():
    capture=load('capture.json');records=load('effective-records.json');services=load('services.json')
    assert capture['unchanged_during_capture'] and capture['http']['methods']==['GET']
    rows=[]
    for file in sorted((ROOT/'src/app').rglob('*')):
        if file.name not in ['page.tsx','route.ts','robots.ts','sitemap.ts','not-found.tsx','layout.tsx']:continue
        rel=str(file.relative_to(ROOT));text=file.read_text();route=file_route(file)
        if file.name=='robots.ts':route='/robots.txt'
        elif file.name=='sitemap.ts':route='/sitemap.xml'
        scope='admin' if '/admin/' in rel else 'api' if '/api/' in rel else 'public' if '(public)' in rel else 'root-convention'
        if file.name=='page.tsx':
            owner='protected staff screen' if scope=='admin' else 'code-owned quote shell; published service choices; no CMS page content' if route=='/get-a-free-quote' else 'published composition by path; fallback to published service snapshot' if '[...slug]' in route else 'published composition by fixed ID' if 'getPublishedPage(' in text else 'published composition by path'
        elif file.name=='route.ts':owner='API code; not a content page'
        else:owner='shared/convention code'
        ids=re.findall(r'getPublishedPage\("([^"]+)"\)',text)
        methods=re.findall(r'export (?:async )?function (GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b',text)
        rows.append(dict(file=rel,route_pattern=route,kind=file.name,scope=scope,ownership=owner,fixed_page_ids=ids,http_methods=methods,sha256=digest(file.read_bytes())))
    write('app-route-files.json',rows)
    explicit={r['route_pattern']:r for r in rows if r['scope']=='public' and r['kind']=='page.tsx' and '[' not in r['route_pattern']}
    generic='src/app/(public)/[...slug]/page.tsx'
    page_paths={r['published']['path']:r for r in records['pages'] if r['has_effective_public_snapshot']}
    reserved_paths={r['draft']['path']:r for r in records['pages']}
    catalogue={r['effective_path']:r for r in services if r['effective_path']}
    paths=set(page_paths)|set(catalogue)|{'/get-a-free-quote'}
    eligible=[]
    for p in sorted(paths):
        page=page_paths.get(p);service=catalogue.get(p)
        file=explicit[p]['file'] if p in explicit else 'src/app/(public)/guides/[service]/page.tsx' if re.fullmatch('/guides/[^/]+',p) else generic
        owner='code-owned quote journey' if p=='/get-a-free-quote' else 'persisted page composition' if page and page['persisted'] else 'compatibility page composition' if page else 'published service catalogue fallback'
        eligible.append(dict(path=p,route_file=file,ownership=owner,page_id=page['id'] if page else None,service_id=service['id'] if service else (page['published'].get('serviceId') if page else None),locality_id=page['published'].get('localityId') if page else None,page_published_revision=page['published_revision'] if page else None,service_document_revision=service['document_revision'] if service else None,code_public_eligibility=True,http_verified=False))
    write('public-route-eligibility.json',eligible)
    aliases={
        '/services/tile-and-grout-cleaning':'/services/tile-grout-cleaning',
        '/services/disinfection-and-sanitisation':'/services/disinfection-sanitisation',
        '/locations/nsw/regions/sydney':'/locations/nsw/suburbs/sydney',
        '/locations/nsw/regions/sydney/end-of-lease-cleaning':'/locations/nsw/suburbs/sydney/end-of-lease-cleaning',
    }
    targets=list(csv.DictReader((ROOT/'docs/HANDOFF-PROGRESS.csv').open(newline='')))
    comparisons=[]
    for row in targets:
        p=normalized(row['url']);match_path=p if p in paths else aliases.get(p)
        target=next((r for r in eligible if r['path']==match_path),None)
        draft=reserved_paths.get(p)
        classification='exact-normalized-route' if p in paths else 'alias-candidate-review-required' if target else 'draft-path-reservation' if draft else 'no-record-in-capture'
        comparisons.append(dict(item_id=row['item_id'],kind=row['kind'],source_url=row['url'],comparison_path=p,match=classification,current_path=target['path'] if target else draft['draft']['path'] if draft else '',page_id=target['page_id'] if target else draft['id'] if draft else '',service_id=target['service_id'] if target else '',locality_id=target['locality_id'] if target else '',route_owner=target['ownership'] if target else '',route_file=target['route_file'] if target else '',record_id_binding='page:'+target['page_id'] if target and classification=='exact-normalized-route' and target['page_id'] else 'service:'+target['service_id'] if target and classification=='exact-normalized-route' and target['service_id'] else '',runtime_evidence='published-record-code-eligible;http-unverified' if target and classification=='exact-normalized-route' and target['ownership']!='code-owned quote journey' else 'code-owned;http-unverified' if classification=='exact-normalized-route' else 'alias-candidate;target-http-unverified' if target else 'draft-path-only;http-unverified' if draft else 'no-record-in-capture;http-unverified'))
    assert len(comparisons)==261 and len({r['item_id'] for r in comparisons})==261
    csv_file('source-route-correspondence.csv',comparisons)
    usage=[]
    for b in records['blocks']:
        def references(snapshot):
            return sorted(p['id'] for p in records['pages'] if any(x['enabled'] and x['ref']==b['id'] for x in p['placements_'+snapshot]))
        usage.append(dict(block_id=b['id'],block_type=b['draft']['type'],persisted=b['persisted'],status=b['status'],published_revision=b['published_revision'],draft_page_ids=references('draft'),published_page_ids=references('published')))
    write('block-usage.json',usage)
    state={'capture_reference':'capture.json','observation_start':capture['observed_start'],'workspace_revision':capture['workspace_document_revision'],'source_counts':capture['counts'],'publication_counts':{c:{'published_snapshots':sum(r['has_effective_public_snapshot'] for r in values),'unpublished_records':sum(not r['has_effective_public_snapshot'] for r in values),'draft_snapshot_differences':sum(r['draft_differs_from_stored_published'] for r in values)} for c,values in records.items()},'effective_routes':len(eligible),'public_app_page_files':sum(r['scope']=='public' and r['kind']=='page.tsx' for r in rows),'published_article_records':sum('article' in r['published_fields'] for r in records['pages']),'source_route_correspondence':dict(__import__('collections').Counter(r['match'] for r in comparisons)),'source_page_correspondence':dict(__import__('collections').Counter(r['match'] for r in comparisons if r['kind']=='page')),'source_blog_correspondence':dict(__import__('collections').Counter(r['match'] for r in comparisons if r['kind']=='blog')),'settings_saved':capture['site_settings_persisted'],'bootstrap_additions':capture['compatibility_additions'],'indexing_code':{'robots_disallow_all':'src/app/robots.ts','root_noindex_nofollow':'src/app/layout.tsx','deployment_verified':False},'query_fragment_surfaces':{'quote_entry':'/get-a-free-quote?service=...&area=...&from=...; code validates service, only existing Sydney area label, published source paths','quote_steps':'client state/recovery, no separate review/success page route; POST /api/quote-submit always disabled 503','anchors':'Same-page fragments are not independent routes; source anchor joining belongs to H00.4','print':'No dedicated print route/file found; B19 remains pending','sitemap':'No sitemap.ts or public XML asset in checkout; B38 is content renderer, not XML generation'},'limitations':'Code + captured CMS publication eligibility, not hosted HTTP/redirect/404/browser acceptance. Source paths compared without trailing slash only for correlation; no canonical migration or redirect implemented.'}
    write('route-summary.json',state)
    files=[r['file'] for r in rows]+['scripts/map-handoff-inventory.py','src/proxy.ts','next.config.ts','src/lib/quote/source-paths.ts','src/components/quote/quote-link.tsx','src/lib/quote/schema.ts','src/app/api/quote-submit/route.ts']
    write('route-code-baseline.json',[dict(path=f,sha256=digest((ROOT/f).read_bytes())) for f in sorted(set(files))])
    print(json.dumps({k:state[k] for k in ['effective_routes','public_app_page_files','published_article_records','source_route_correspondence','settings_saved']},indent=2))

if __name__=='__main__':main()
