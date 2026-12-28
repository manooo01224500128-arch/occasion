"""End-to-end checks in a real Chromium browser. Run: npm run test"""
import base64, functools, http.server, io, json, pathlib, shutil, tempfile, threading, zlib, struct
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
tmp = pathlib.Path(tempfile.mkdtemp()); (tmp/'occasion').mkdir()           # same sub-path as GitHub Pages
shutil.copy(ROOT/'docs/index.html', tmp/'occasion/index.html')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(tmp)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/occasion/'
SHOTS = pathlib.Path('/tmp/shots'); SHOTS.mkdir(exist_ok=True)

def png(w=900, h=700):
    raw = b''.join(b'\0' + bytes((x*255//w, y*255//h, 150)[k] for x in range(w) for k in range(3)) for y in range(h))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')

results, errors = [], []
def check(name, ok, extra=''):
    results.append(ok); print(('PASS ' if ok else 'FAIL ') + name, extra)

def context(browser, **kw):
    c = browser.new_context(**kw)
    c.route(lambda u: not u.startswith(BASE), lambda r: r.abort())        # no outside network
    return c
def watch(p):
    p.on('pageerror', lambda e: errors.append(str(e)))
    return p

def play(p, shot=None):
    """Click through a whole experience the way a recipient would."""
    seen = []
    for _ in range(60):
        step = p.locator('[data-experience]').get_attribute('data-step')
        if not seen or seen[-1] != step:
            seen.append(step)
            if shot: p.wait_for_timeout(900); p.screenshot(path=str(SHOTS/f'{shot}-{step}.png'))
        if step == 'final': return seen
        if step == 'intro' and p.locator('.bigheart').count():
            p.locator('.bigheart').hover(); p.mouse.down(); p.wait_for_timeout(2300); p.mouse.up(); continue
        if step == 'intro' and p.locator('.window canvas:not(.gone)').count():
            b = p.locator('.window canvas').bounding_box(); p.mouse.move(b['x']+20, b['y']+60); p.mouse.down()
            for row in range(6): p.mouse.move(b['x']+(b['width']-20 if row % 2 == 0 else 20), b['y']+60+row*45, steps=10)
            p.mouse.up(); p.wait_for_timeout(300); continue
        go = p.locator('[data-experience] [data-go]')
        if go.count():
            try: go.last.click(timeout=1500, force=True)
            except Exception: pass
        p.wait_for_timeout(350)
    return seen

with sync_playwright() as pw:
    b = pw.chromium.launch()
    owner = context(b, viewport={'width': 390, 'height': 800}, permissions=['clipboard-read', 'clipboard-write'])
    p = watch(owner.new_page())
    p.goto(BASE); p.wait_for_selector('h1'); p.screenshot(path=str(SHOTS/'home.png'))
    p.goto(BASE+'#/templates'); check('gallery shows 12 templates', p.locator('.template-card').count() == 12); p.screenshot(path=str(SHOTS/'gallery.png'))
    p.fill('input[type=search]', 'lantern'); check('search filters', p.locator('.template-card').count() == 1)

    p.goto(BASE+'#/create/birthday')
    p.click('[data-next]'); check('validation blocks empty name', p.locator('.error').count() >= 1)
    p.fill('[name=to]', 'Nour'); p.fill('[name=from]', 'Omar'); p.fill('[name=message]', 'My brand new message 🎂')
    p.click('[data-next]'); p.click('button:has-text("Ocean")'); p.click('[data-next]')
    p.set_input_files('.drop input', files=[{'name': 'me.png', 'mimeType': 'image/png', 'buffer': png()}])
    p.wait_for_selector('figure img'); check('photo uploaded and compressed', p.locator('figure img').get_attribute('src').startswith('data:image/'))
    p.set_input_files('.drop input', files=[{'name': 'bad.png', 'mimeType': 'image/png', 'buffer': b'nope'}])
    p.wait_for_selector('.toast.bad'); check('broken image gives an error', p.locator('figure img').count() == 1)
    p.click('button:has-text("Music box")'); p.click('[data-next]')
    p.click('button:has-text("Open full-screen preview")'); seen = play(p); check('preview plays to the end', seen[-1] == 'final', seen)
    p.click('.preview-close'); p.click('[data-next]')
    p.click('button:has-text("Generate share link")'); p.wait_for_selector('textarea[readonly]')
    link = p.input_value('textarea[readonly]'); check('link generated under /occasion/', link.startswith(BASE+'#/g/1'), f'{len(link)} chars')
    p.click('button:has-text("Copy link")'); check('copy to clipboard', p.evaluate('navigator.clipboard.readText()') == link)
    check('WhatsApp link carries message', 'wa.me' in p.get_attribute('a[href*="wa.me"]', 'href'))
    p.screenshot(path=str(SHOTS/'share.png'), full_page=True)

    fresh = context(b, viewport={'width': 390, 'height': 800}); r = watch(fresh.new_page()); r.goto(link); r.wait_for_selector('[data-experience]')
    check('recipient has no saved data', r.evaluate('localStorage.length') == 0)
    check('recipient sees name, no dashboard', 'nour' in r.inner_text('body').lower() and r.locator('.site-header').count() == 0)
    r.click('[data-experience] [data-go]')  # first tap
    seen = play(r, 'shared'); body = r.inner_text('body')
    check('recipient reaches finale', seen == ['intro','message','extra','photos','final'], seen)
    check('sender shown', 'Omar' in body)
    r.click('button:has-text("Replay")'); check('replay restarts', r.locator('[data-step=intro]').count() == 1)

    for name, bad in [('garbage', '#/g/1abcdef'), ('empty', '#/g/'), ('cut in half', '#/g/' + link.split('#/g/')[1][:60]), ('symbols', '#/g/%%%<script>')]:
        r.goto(BASE + bad); r.reload(); check(f'invalid link ({name}) shows friendly screen', r.locator('.viewer-error').count() == 1)

    p.goto(BASE+'#/dashboard'); check('draft listed', p.locator('.row').count() >= 1)
    p.locator('.row').first.get_by_text('Duplicate').click(); p.wait_for_timeout(200)
    check('duplicate', p.locator('h2:has-text("Saved") + ul .row').count() == 2)
    with p.expect_download() as d: p.click('button:has-text("Back up all")')
    backup = pathlib.Path(d.value.path()).read_text()
    lst = p.locator('h2:has-text("Saved") + ul .row')
    lst.first.get_by_role('button', name='Delete').click(); lst.first.get_by_text('Yes, delete').click(); p.wait_for_timeout(200)
    check('delete', lst.count() == 1)
    imp = 'input[accept*=json]'
    p.set_input_files(imp, files=[{'name':'b.json','mimeType':'application/json','buffer':backup.encode()}]); p.wait_for_timeout(400)
    check('import', lst.count() == 3, lst.count())
    p.set_input_files(imp, files=[{'name':'x.json','mimeType':'application/json','buffer':b'{"app":"occasion","greetings":[{"template":"zzz"}]}'}]); p.wait_for_selector('.toast.bad')
    check('bad import rejected', lst.count() == 3)
    lst.first.get_by_text('Edit').click(); p.wait_for_selector('[name=to]'); check('edit reopens draft', p.input_value('[name=to]') == 'Nour')
    p.fill('[name=to]', 'Laila'); p.goto(BASE+'#/dashboard'); check('edit is saved', 'Laila' in p.inner_text('main'))
    p.screenshot(path=str(SHOTS/'dashboard.png'), full_page=True)

    # All 12 templates, both languages, phone and desktop, opened from links made by the app
    for lang, size in [('en', {'width':360,'height':700}), ('ar', {'width':1280,'height':800})]:
        for t in json.loads((ROOT/'src/data/templates.json').read_text()):
            tid = t['id']
            p.goto(BASE+'#/create/'+tid); p.wait_for_selector('[name=to]')
            if lang == 'ar': p.click('fieldset button:has-text("العربية")')
            p.fill('[name=to]', 'سارة' if lang=='ar' else 'Sam')
            p.locator('ol button').nth(5).click(); p.click('button:has-text("Generate share link")'); p.wait_for_selector('textarea[readonly]')
            u = p.input_value('textarea[readonly]')
            c = context(b, viewport=size); v = watch(c.new_page()); v.goto(u); v.wait_for_selector('[data-experience]')
            d = v.get_attribute('[data-experience]', 'dir'); seen = play(v, f'{tid}-{lang}')
            wide = v.evaluate('(()=>{const e=document.querySelector(".xp-scroll");return e.scrollWidth - e.clientWidth})()')
            check(f'{tid} {lang} {size["width"]}px', seen[-1]=='final' and d==('rtl' if lang=='ar' else 'ltr') and wide <= 0, f'{seen} overflow={wide}')
            c.close()

    p.goto(BASE+'#/dashboard'); p.click('.lang'); check('Arabic interface is RTL', p.evaluate('document.documentElement.dir') == 'rtl')
    for h in ['', 'templates', 'create/eid', 'dashboard', 'help']:
        p.goto(BASE+'#/'+h); p.wait_for_timeout(200)
        over = p.evaluate('document.documentElement.scrollWidth - innerWidth'); check(f'no sideways scroll on /{h} (phone)', over <= 0, over)
    p.screenshot(path=str(SHOTS/'help-ar.png'))
    c = context(b, reduced_motion='reduce'); v = watch(c.new_page()); v.goto(link); check('reduced motion works', play(v)[-1] == 'final')
    c = b.new_context(); v = watch(c.new_page()); v.goto((ROOT/'docs/index.html').as_uri()+'#/g/'+link.split('#/g/')[1]); v.wait_for_selector('[data-experience]')
    check('works when opened as a file from a computer', play(v)[-1] == 'final')
    b.close()
check('no JavaScript errors', not errors, errors[:3])
print(f'{sum(results)}/{len(results)} passed')
