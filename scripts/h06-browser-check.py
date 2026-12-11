"""Exercise authenticated Next previews on a newly prepared disposable filesystem fixture."""
import argparse
from datetime import datetime, timezone
import asyncio
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
from urllib.parse import urlparse

from playwright.async_api import async_playwright

MEASURE = """() => {
  const clean = s => s.replace(/\\s+/g,' ').trim();
  const els = [...document.querySelectorAll('main *')];
  const edges = els.filter(e=>e.getBoundingClientRect().width && e.getBoundingClientRect().right>innerWidth+2).slice(0,5);
  const body = document.querySelector('main') || document.body;
  return {
    width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
    overflowing:edges.map(e=>({tag:e.tagName,cls:(e.getAttribute('class')||'').slice(0,90)})),
    h1:[...body.querySelectorAll('h1')].map(e=>clean(e.textContent)),
    headings:[...body.querySelectorAll('h2,h3')].map(e=>clean(e.textContent)),
    ids:[...body.querySelectorAll('[id]')].map(e=>e.id),
    robots:[...document.querySelectorAll('meta[name=robots]')].map(e=>e.content),
    sourceInstructions:/\\b(?:DO NOT BUILD|LEAVE BLANK)\\b/.test(body.innerText),
    anchorLinks:[...body.querySelectorAll('a[href]')].map(e=>[clean(e.textContent),e.getAttribute('href')])
  };
}"""


async def inspect(runtime, fixture, sample, snapshots):
    pages = json.loads((fixture / 'pages.json').read_text())
    candidates = pages['prepared']
    by_item = {entry['itemId']:entry['id'] for entry in candidates}
    if snapshots:
        (fixture / 'viewports').mkdir(exist_ok=True,mode=0o700)
    if sample:
        candidates = [p for p in candidates if p['itemId'] in sample]
    assert candidates, 'No private preview candidates found.'
    if sample:
        missing = set(sample) - {p['itemId'] for p in candidates}
        assert not missing, 'Missing requested draft IDs: ' + ', '.join(sorted(missing))
    password = secrets.token_hex(24)
    salt = secrets.token_hex(16)
    env = dict(os.environ, ICE_STORAGE="filesystem", ADMIN_USERNAME="h06-local-reviewer",
               ADMIN_DATA_DIR=str(fixture / 'admin'), ADMIN_PASSWORD_HASH=salt + ':' + hashlib.scrypt(
                   password.encode(), salt=salt.encode(), n=16384, r=8, p=1, dklen=64).hex())
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    origin = 'http://localhost:' + str(port)
    log = (fixture / 'server.log').open('w')
    server = subprocess.Popen(['node','node_modules/next/dist/bin/next','start','--hostname','localhost','--port',str(port)],
                              env=env,stdout=log,stderr=subprocess.STDOUT)
    report = {'scope':'Authenticated Next production server, disposable filesystem workspace and local Chromium',
              'verifiedUtc':datetime.now(timezone.utc).isoformat(),'nextVersion':json.loads(Path('node_modules/next/package.json').read_text())['version'],
              'nextBuildId':Path('.next/BUILD_ID').read_text().strip(),'activeApply':False,'publication':False,'deployment':False,'commandBlocked':pages['blocked'],'pages':[]}
    errors = []
    local_mutations = Counter()
    external_blocked = Counter()
    try:
        async with async_playwright() as pw:
            launch = json.loads(runtime.read_text()) if runtime else {}
            flags = [arg for arg in launch.get('args',[]) if arg not in ('--disable-web-security','--allow-running-insecure-content')]
            browser = await pw.chromium.launch(headless=True,executable_path=launch.get('path'),args=flags)
            report['browser'] = browser.version
            context = await browser.new_context(viewport={'width':1440,'height':1000},service_workers='block')
            async def allow_local(route):
                url = route.request.url
                if urlparse(url).netloc != urlparse(origin).netloc:
                    external_blocked[route.request.resource_type] += 1
                    await route.abort()
                elif route.request.method not in ('GET','HEAD','OPTIONS'):
                    path = urlparse(url).path
                    local_mutations[path] += 1
                    if path == '/api/admin/auth':
                        await route.continue_()
                    else:
                        await route.abort()
                else:
                    await route.continue_()
            await context.route('**/*',allow_local)
            login = await context.new_page()
            for _ in range(80):
                if server.poll() is not None:
                    raise RuntimeError('Local Next server exited')
                try:
                    await login.goto(origin+'/admin/login',timeout=1500)
                    break
                except Exception:
                    await asyncio.sleep(0.15)
            first = '/admin/preview/' + candidates[0]['id']
            await login.goto(origin+first)
            await login.get_by_label('Username').wait_for(timeout=15000)
            assert urlparse(login.url).path == '/admin/login'
            report['anonymousPreviewRedirectedToLogin'] = True
            await login.get_by_label('Username').fill('h06-local-reviewer')
            await login.get_by_label('Password',exact=True).fill(password)
            async with login.expect_response(lambda r:urlparse(r.url).path=='/api/admin/auth') as login_result:
                await login.get_by_role('button',name='Sign in to Content Studio').click()
            auth = await login_result.value
            assert auth.status == 303 and '/admin/login' not in (await auth.all_headers()).get('location',''), f'Fixture sign-in failed, HTTP {auth.status}'
            await login.wait_for_url(lambda url:urlparse(url).path.rstrip('/')=='/admin',timeout=15000)
            await login.close()
            queue = asyncio.Queue()
            for item in candidates:
                queue.put_nowait(item)

            async def worker():
                page = await context.new_page()
                page.set_default_timeout(15000)
                js_errors = []
                page.on('pageerror',lambda err: js_errors.append(str(err)))
                def response_status(response):
                    resource = response.request.resource_type
                    if response.status >= 400 and resource in ('script','stylesheet','font','image'):
                        js_errors.append(f'Local {resource} returned HTTP {response.status}: {urlparse(response.url).path}')
                page.on('response',response_status)
                while not queue.empty():
                    record = queue.get_nowait()
                    result = {'itemId':record['itemId'],'savedDraft':record['id'],'viewports':[],'issues':[]}
                    report['pages'].append(result)
                    js_errors.clear()
                    try:
                        await page.set_viewport_size({'width':1440,'height':1000})
                        response = await page.goto(origin+'/admin/preview/'+record['id'],wait_until='domcontentloaded')
                        assert response and response.status == 200, 'preview HTTP response'
                        await page.get_by_text('Private draft preview',exact=True).wait_for()
                        await page.locator('main').first.wait_for()
                        await page.evaluate('() => document.fonts.ready.then(()=>true)')
                        for width,height in ((1440,1000),(390,844)):
                            await page.set_viewport_size({'width':width,'height':height})
                            await page.evaluate('() => new Promise(r => requestAnimationFrame(()=>requestAnimationFrame(r)))')
                            dom = await page.evaluate(MEASURE)
                            observed = {'width':width,'scrollWidth':dom['scrollWidth'],'h1Count':len(dom['h1'])}
                            if dom['scrollWidth']>width+1:
                                observed['overflowingElements']=dom['overflowing']
                                result['issues'].append('overflow at '+str(width))
                            expected_h1 = [record['h1']] if record['h1'] else []
                            if dom['h1'] != expected_h1:
                                result['issues'].append('H1 mismatch at '+str(width))
                            if not any('noindex' in value.lower() for value in dom['robots']):
                                result['issues'].append('missing noindex')
                            if dom['sourceInstructions']:
                                result['issues'].append('source instruction visible')
                            if len(dom['ids']) != len(set(dom['ids'])):
                                result['issues'].append('duplicate DOM ids')
                            for block in record['disabled']:
                                if 'block-'+block.lower() in dom['ids']:
                                    result['issues'].append('disabled section rendered: '+block)
                            if record.get('helperLinks'):
                                links = {(label,href) for label,href in dom['anchorLinks']}
                                for link in record['helperLinks']:
                                    if (link['quote'],link['href']) not in links:
                                        result['issues'].append('Sydney helper text or target mismatch')
                            # Some specialist components render a form label, legend or generated heading
                            # in place of the block title. Count heading observations separately.
                            observed['matchingSectionHeadings'] = sum(h['text'] in dom['headings'] for h in record['headings'])
                            order = 0
                            for heading in record['headings']:
                                if heading['type'] in ('B33','B34','B35'):
                                    continue  # The quote form composes these three states into one journey.
                                try:
                                    order = dom['headings'].index(heading['text'],order) + 1
                                except ValueError:
                                    result['issues'].append('missing or out-of-order source heading: '+heading['type'])
                            if snapshots:
                                await page.screenshot(path=fixture/'viewports'/f'{record["itemId"]}-{width}.png',timeout=10000)
                            result['viewports'].append(observed)
                        if record['itemId']=='page-020' and 'page-038' in by_item:
                            helper=record['helperLinks'][0]
                            await page.get_by_role('link',name=helper['quote'],exact=True).click()
                            await page.wait_for_url(lambda url:urlparse(url).path=='/admin/preview/'+by_item['page-038'] and urlparse(url).fragment=='block-b04')
                            await page.locator('#block-b04').wait_for()
                            result['navigatedToPrivateLocationsChecker']=True
                        if record['itemId']=='page-038':
                            field=page.get_by_role('combobox').first
                            await field.fill('Sydney')
                            option = page.get_by_role('option').first
                            await option.wait_for()
                            expected = (await option.inner_text()).strip()
                            await field.press('ArrowDown')
                            await field.press('Enter')
                            assert await field.input_value() == expected, 'keyboard selection differs from the chosen suggestion'
                            await page.locator('form.national-checker button[type=submit]').click()
                            await page.locator('form.national-checker .finder-result[role=status] h3').wait_for()
                            result['checkerResultShown']=True
                            result['checkerKeyboardSelection']=True
                    except Exception as exc:
                        result['issues'].append(str(exc).split('Call log:')[0][:300])
                    result['issues'] = sorted(set(result['issues'] + js_errors))
                    if result['issues']:
                        errors.append((record['itemId'],result['issues']))
                    queue.task_done()
                await page.close()
            await asyncio.gather(*(worker() for _ in range(3)))
            await context.close()
            await browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=10)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait()
        log.close()
        report['pages'].sort(key=lambda p:p['itemId'])
        report['browserMutationAttempts'] = dict(local_mutations)
        report['fullyCheckedPages'] = sum(len(p['viewports'])==2 and not p['issues'] for p in report['pages'])
        report['attemptedPages'] = len(report['pages'])
        report['externalRequestsBlockedByType'] = dict(external_blocked)
        report['viewportScreenshots'] = snapshots
        if Path('.next/BUILD_ID').exists() and Path('.next/BUILD_ID').read_text().strip() != report['nextBuildId']:
            raise RuntimeError('Production build changed during browser verification. Run against a stable build.')
        report['mediaScope'] = 'Separate private asset receipts. No hosted media check or active attachment.'
        (fixture / 'browser-results.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({'fixture':str(fixture),'browser':report['browser'],'attempted':report['attemptedPages'],'passed':report['fullyCheckedPages'],'errors':errors}))
    expected = len(candidates) if sample else 61
    forbidden_mutations = set(local_mutations) - {'/api/admin/auth'}
    return bool(errors or report['fullyCheckedPages'] != expected or forbidden_mutations or (not sample and pages['blocked']))


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('fixture',type=Path)
    parser.add_argument('--runtime',type=Path,help='Optional executable path and Chromium arguments as a JSON object')
    parser.add_argument('--sample',nargs='*',help='Optional page IDs for diagnosis')
    parser.add_argument('--snapshots',action='store_true',help='Save private viewport screenshots for visual inspection')
    args=parser.parse_args()
    fixture=args.fixture.resolve()
    assert fixture.is_relative_to(Path('.data/h06/browser').resolve()),'Use a disposable H06 browser fixture.'
    raise SystemExit(asyncio.run(inspect(args.runtime,fixture,args.sample,args.snapshots)))
