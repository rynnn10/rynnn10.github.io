// Tes asap di browser sungguhan, tanpa dependency: node scripts/smoke-test.mjs
// Butuh Node 22+ dan Chrome (lokasi lain: set CHROME). Semua domain luar diblokir, jadi hasilnya tidak
// bergantung pada jaringan dan sekaligus memastikan situs tetap jalan saat layanan luar mati.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome');
const PROJECTS = new Function(['versions', 'projects'].map(f => readFileSync(join(ROOT, `assets/js/${f}.js`), 'utf8')).join('\n') + '\nreturn PROJECTS;')();
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- without an argument: run all parts at once, each with its own server and Chrome ---------- */
const PART = process.argv[2];
if (!PART) {
  const codes = await Promise.all(['situs', 'rtl', 'halaman'].map(part => new Promise(done => {
    let out = '';
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), part]);
    for (const stream of [child.stdout, child.stderr]) stream.on('data', d => { out += d; });
    child.on('close', code => { process.stdout.write(out); done(code); });
  })));
  const ok = codes.every(c => c === 0);
  console.log(ok ? '\nsemua pemeriksaan lolos' : '\nada pemeriksaan gagal');
  process.exit(ok ? 0 : 1);
}

/* ---------- static server ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
let testStatus = {}, testVersions = null, testChangelog = {}, testExtra = '';
// pages for every project, so tests do not depend on what the owner has hidden
const PAGES = mkdtempSync(join(tmpdir(), 'smoke-pages-'));
execFileSync(process.execPath, [join(ROOT, 'scripts/generate-seo.mjs')], { env: { ...process.env, SEO_ALL: PAGES }, stdio: 'ignore' });
const server = createServer((req, res) => {
  let path = join(ROOT, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (path.startsWith(ROOT) && existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  let built = join(PAGES, path.slice(ROOT.length));
  if (existsSync(built) && statSync(built).isDirectory()) built = join(built, 'index.html');
  if (path.startsWith(ROOT) && /^[\\/](en[\\/])?p[\\/]/.test(path.slice(ROOT.length)) && existsSync(built)) path = built;
  if (!(path.startsWith(ROOT) || path.startsWith(PAGES)) || !existsSync(path)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
  // the app is tested with every project shown, or with the status a test sets
  if (path === join(ROOT, 'assets', 'js', 'status.js')) return res.end(`const PROJECT_STATUS = ${JSON.stringify(testStatus)};`);
  if (testVersions && path === join(ROOT, 'assets', 'js', 'versions.js')) return res.end(`const VERSIONS = ${JSON.stringify(testVersions)};`);
  if (testVersions && path === join(ROOT, 'assets', 'js', 'changelog.json')) return res.end(JSON.stringify(testChangelog));
  if (testExtra && path === join(ROOT, 'assets', 'js', 'projects.js')) return res.end(`${readFileSync(path, 'utf8')}\n${testExtra}`);
  createReadStream(path).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

/* ---------- Chrome over the DevTools protocol ---------- */
const profile = mkdtempSync(join(tmpdir(), 'smoke-'));
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
const stop = code => { chrome.kill(); server.close(); process.exit(code); };
setTimeout(() => { console.log('GAGAL  batas waktu 7 menit terlampaui'); stop(1); }, 420000).unref();

let port;
for (let i = 0; i < 150 && !port; i++) { await sleep(200); try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not ready */ } }
if (!port) { console.log('GAGAL  Chrome tidak bisa dijalankan'); stop(1); }
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);

let id = 0;
const waiting = new Map(), errors = [];
// every request that left the site, and every WebSocket: a preview-only project must cause none of its own
const outside = [], sockets = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) return waiting.get(m.id)(m);
  const p = m.params;
  if (m.method === 'Runtime.exceptionThrown') errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
  if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('console: ' + p.args.map(a => a.value ?? a.description).join(' '));
  if (m.method === 'Network.responseReceived' && p.response.status >= 400 && p.response.url.startsWith(BASE) && !p.response.url.endsWith('favicon.ico')) errors.push(`${p.response.status} ${p.response.url}`);
  if (m.method === 'Network.requestWillBeSent' && /^(https?|wss?|mqtts?):/.test(p.request.url) && !p.request.url.startsWith(BASE)) outside.push(new URL(p.request.url).hostname);
  if (m.method === 'Network.webSocketCreated') sockets.push(new URL(p.url).hostname);
  if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: false });
};
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async code => {
  const { result } = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true, userGesture: true });
  return result.exceptionDetails ? `EVAL ERROR ${result.exceptionDetails.exception.description}` : result.result.value;
};
const until = async (code, ms = 15000) => { for (let t = 0; t < ms; t += 200) { if (await js(code) === true) return true; await sleep(200); } return false; };
const open = async path => {
  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url: `${BASE}/${path}` });
  const app = path === '' || path.startsWith('?') || path.startsWith('#');
  await until(app ? `location.href !== 'about:blank' && document.readyState !== 'loading' && document.querySelectorAll('.project-card').length > 0` : `document.readyState === 'complete'`, 20000);
};
for (const d of ['Page', 'Runtime', 'Network']) await send(`${d}.enable`);
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Network.setBlockedURLs', { urls: ['*unpkg.com*', '*nominatim*', '*openstreetmap*', '*goatcounter*', '*gc.zgo.at*', '*api.github.com*', '*fonts.googleapis*', '*fonts.gstatic*'] });
const size = (width, height, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
await size(1366, 850);

/* ---------- checks ---------- */
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok    ' : 'GAGAL '} ${name}${ok || !detail ? '' : `  -> ${JSON.stringify(detail)}`}`);
};

if (PART === 'situs') {
for (const tab of ['about', 'resume', 'project', 'journey', 'contact']) {
  errors.length = 0;
  await open(`#${tab}`);
  check(`tab #${tab}`, await js(`document.querySelector('article.active').dataset.page === '${tab}'`) && !errors.length, errors);
}

await open('#project/panen');
check('deep-link membuka dialog yang benar', await until(`document.querySelector('[data-project-dialog]').open && document.querySelector('[data-dialog-title]').textContent === ${JSON.stringify(PROJECTS.find(p => p.id === 'panen').title)}`));

errors.length = 0;
await open('p/game-sawit/');
await sleep(1500);
check('halaman statis p/<id>/ tanpa redirect', await js(`location.pathname === '/p/game-sawit/' && !!document.querySelector('h1') && !!document.querySelector('.actions a[href="/projects/game-sawit/index.html"]') && !!document.querySelector('[data-share]')`) && !errors.length, errors);

await open('#project');
await js(`document.activeElement.blur()`);
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: '/', text: '/', windowsVirtualKeyCode: 191 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: '/' });
check('tombol / memfokuskan kotak cari', await js(`document.activeElement.matches('[data-search]') && document.activeElement.value === ''`));
const visible = () => js(`document.querySelectorAll('.project-item.active').length`);
await js(`document.querySelector('[data-filter-btn="iot"]').click()`);
check('filter kategori', await visible() === PROJECTS.filter(p => p.cat === 'iot').length, await visible());
await js(`(s => { s.value = 'az'; s.dispatchEvent(new Event('change')); })(document.querySelector('[data-sort]'))`);
check('urutan A–Z', await js(`(titles => titles.join() === [...titles].sort((a, b) => a.localeCompare(b)).join())([...document.querySelectorAll('.project-item.active .project-title')].map(x => x.textContent))`));
await js(`(s => { s.value = 'zzzz'; s.dispatchEvent(new Event('input')); })(document.querySelector('[data-search]'))`);
await js(`document.querySelector('[data-reset]').click()`);
check('Reset Filter', await visible() === PROJECTS.length, await visible());

errors.length = 0;
await open('projects/math-puzzle/index.html');
await sleep(1500);
check('game di projects/ terbuka', await js(`document.body.children.length > 0`) && !errors.some(e => !e.startsWith('console:')), errors);

await open('#contact');
await js(`document.querySelector('[data-template="job"]').click()`);
check('pratinjau WhatsApp dan templat tanpa layanan luar', await js(`/magang/.test(document.querySelector('[data-preview]').textContent)`));
check('peta gagal dengan pesan yang jelas', await until(`document.querySelector('[data-map]').textContent.includes('Peta gagal dimuat')`));

const press = async (key, windowsVirtualKeyCode, modifiers = 0) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode, modifiers, ...(key === 'Enter' ? { text: '\r' } : {}) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode, modifiers });
};
const settings = () => js(`JSON.parse(localStorage.getItem('settings') || '{}')`);
const panen = PROJECTS.find(p => p.id === 'panen');

const creatorOpen = `document.querySelector('#creator').matches(':popover-open')`;
for (const [width, mobile] of [[1366, false], [390, true]]) {
  await size(width, 844, mobile);
  await open('');
  const closed = !await js(creatorOpen) && await js(`!document.querySelector('.sidebar, address')`);
  await js(`[...document.querySelectorAll('[popovertarget="creator"]')].find(b => b.offsetParent).click()`);
  check(`profil hanya terbuka dari navbar, tanpa lokasi (${width}px)`, closed && await until(creatorOpen, 3000) && await js(`!/Padang|Lokasi/.test(document.querySelector('#creator').textContent)`), { closed });
}
const blocked = sel => js(`!document.querySelector('${sel}').dispatchEvent(new Event('copy', { bubbles: true, cancelable: true })) && !document.querySelector('${sel}').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))`);
check('teks dan gambar tidak bisa disalin, kotak isian tetap bisa', await blocked('.hero-title') && !await blocked('[name=message]') && await js(`getComputedStyle(document.body).userSelect === 'none' && getComputedStyle(document.querySelector('[name=message]')).userSelect === 'text'`));
await size(1366, 850);
check('menu hanya Beranda, Project, Kontak', await js(`[...document.querySelectorAll('[data-nav-link]')].map(b => b.dataset.navLink).join() === 'about,project,contact'`));
check('judul dan data mesin pencari tanpa kampus atau lokasi', await js(`!/Politeknik|Perkebunan|Padang/.test([document.title, ...[...document.querySelectorAll('meta, script[type="application/ld+json"]')].map(e => e.content || e.textContent)].join(' '))`));
for (const [chip, count] of [['play', PROJECTS.filter(p => (p.play || p.web) && !p.previewOnly).length], ['apk', PROJECTS.filter(p => p.apk).length]]) {
  await open('');
  await js(`document.querySelector('.hero a[href="#project?chip=${chip}"]').click()`);
  check(`tombol beranda menyaring ${chip}`, await until(`location.hash === '#project' && document.querySelectorAll('.project-item.active').length === ${count}`, 5000));
  await js(`sessionStorage.clear()`);
}
testStatus = { panen: 'hidden', 'catur-master': 'dev' };
await open('');
check('project disembunyikan hilang, yang dikembangkan tanpa tombol unduh', await js(`!document.querySelector('[data-open="panen"]') && !!document.querySelector('[data-shelf="dev"] [data-open="catur-master"]') && !document.querySelector('a[data-event="apk/catur-master"]')`));
await open('#admin');
check('panel admin terbuka, daftar terkunci sebelum token', await until(`document.querySelector('.admin')?.open && document.querySelector('[data-admin-panel]').hidden`, 20000), { errors, state: await js(`[location.hash, !!document.querySelector('script.admin-js'), !!document.querySelector('.admin'), document.querySelector('.admin')?.open]`) });
testStatus = Object.fromEntries(PROJECTS.filter(p => p.play || p.web).map(p => [p.id, 'hidden']));
await open('');
check('tombol Main Sekarang hilang bila tak ada yang bisa dimainkan', await js(`document.querySelector('.hero a[href="#project?chip=play"]').offsetParent === null`));
testStatus = {};
errors.length = 0;
await open('');
check('tema bawaan Shonen', await js(`document.documentElement.dataset.style === 'shonen'`));
await js(`document.querySelector('[data-style-btn="standar"]').click(); document.querySelector('[data-accent-btn="blue"]').click(); document.querySelector('[data-theme-btn="light"]').click()`);
const saved = await settings();
check('palet aksen dan tema tersimpan', saved.accent === 'blue' && saved.theme === 'light' && await js(`document.documentElement.dataset.accent === 'blue'`), saved);

await press('k', 75, 2);
check('Ctrl+K membuka Command Palette', await until(`document.querySelector('#palette').open`, 3000));
await send('Input.insertText', { text: panen.title });
check('Command Palette menemukan project', await js(`document.querySelector('[data-palette-list] li span')?.textContent === ${JSON.stringify(panen.title)}`));
await press('Escape', 27);
check('Esc menutup Command Palette', await until(`!document.querySelector('#palette').open`, 3000));
await press('k', 75, 2);
await send('Input.insertText', { text: panen.title });
await press('Enter', 13);
check('Enter membuka project dari Command Palette', await until(`location.hash === '#project/panen' && document.querySelector('[data-project-dialog]').open`, 5000));
await js(`document.querySelector('[data-step-project="1"]').click()`);
check('tombol Project berikutnya', await until(`location.hash !== '#project/panen' && document.querySelector('[data-project-dialog]').open`, 3000));
await js(`document.querySelector('[data-step-project="-1"]').click()`);
check('tombol Project sebelumnya', await until(`location.hash === '#project/panen'`, 3000));
await js(`document.querySelector('[data-dialog-fav]').click(); document.querySelector('[data-dialog-close]').click()`);

await open('#project');
await js(`document.querySelector('[data-layout="list"]').click()`);
check('tampilan Ringkas', await js(`document.querySelector('[data-project-list]').classList.contains('list')`));
await js(`document.querySelector('[data-layout="grid"]').click()`);
check('jendela foto bisa disentuh', await js(`getComputedStyle(document.querySelector('#popup')).pointerEvents !== 'none'`));
check('karakter menjawab tekanan', await js(`(a => (a.dispatchEvent(new MouseEvent('click', { bubbles: true })), a.classList.contains('hop')))(document.querySelector('.avatar'))`));
check('karakter menyapa sesuai tab', await js(`(a => (a.dispatchEvent(new MouseEvent('click', { bubbles: true })), !!a.closest('[data-page]').querySelector('.say-bubble.show')?.textContent))([...document.querySelectorAll('.avatar')].find(a => !a.classList.contains('hop')))`));
check('tampilan Kisi', await js(`!document.querySelector('[data-project-list]').classList.contains('list')`));
await js(`document.querySelector('[data-chip="apk"]').click()`);
check('chip Ada APK', await visible() === PROJECTS.filter(p => p.apk).length, await visible());
await js(`document.querySelector('[data-chip="apk"]').click(); document.querySelector('[data-chip="fav"]').click()`);
check('favorit tersimpan dan tersaring', await visible() === 1 && await js(`localStorage.getItem('favorites') === '["panen"]'`), await visible());

await open('#contact');
await js(`(f => { f.elements.fullname.value = 'Uji'; f.elements.message.value = 'Halo'; })(document.querySelector('#contact-form')); document.querySelector('[data-insert-fav]').click()`);
check('sisipkan favorit ke pesan', await js(`(m => m.startsWith('Halo') && m.includes('p/panen/'))(document.querySelector('[name=message]').value)`));
await open('#about');
check('donasi: tautan Saweria dan QR', await js(`document.querySelector('[data-donate]').href === 'https://saweria.co/rynnnn10' && !!document.querySelector('[data-donate-qr] svg')`));
await open('#project/momo-games');
const donasiGame = await js(`!document.querySelector('[data-dialog-donate]').hidden`);
await open('#project/panen');
check('donasi: tombol dialog hanya untuk game', donasiGame && await js(`document.querySelector('[data-dialog-donate]').hidden`));
await open('#project/momo-games');
check('pilihan APK atau web, aplikasi disarankan', await js(`(a => a.classList.contains('best') && !document.querySelector('[data-dialog-web]').hidden && !document.querySelector('[data-dialog-tip]').hidden)(document.querySelector('[data-dialog-apk]'))`));
await open('#project/sky-stacker');
check('tanpa versi web: tidak ada saran', await js(`document.querySelector('[data-dialog-web]').hidden && document.querySelector('[data-dialog-tip]').hidden`));
await open('#about');
check('Beranda: tiap project sekali', await js(`(ids => ids.length === new Set(ids).size)([...document.querySelectorAll('[data-shelf] [data-open]')].map(b => b.dataset.open))`));
testExtra = `const goatFetch = window.fetch; window.fetch = (u, o) => String(u).includes('/counter/') ? Promise.resolve(new Response('{"count":"1 234"}')) : goatFetch(u, o);`;
await open('#about');
check('kartu kunjungan', await until(`document.querySelectorAll('[data-visits] rect').length === 7 && /1.?234/.test(document.querySelector('[data-visits] strong').textContent)`, 5000));
testExtra = '';
testStatus = { 'whos-the-spy': 'dev' };
await open('#about');
check('Who\'s the Spy? di rak pengembangan dengan tanggal', await js(`/2026/.test(document.querySelector('[data-shelf="dev"] [data-dev="whos-the-spy"]')?.textContent || '')`));
check('Galeri berisi semua project yang sudah jadi', await js(`document.querySelectorAll('[data-shelf="spot"] [data-open], [data-shelf="best"] [data-open]').length === ${PROJECTS.length - 1}`));
testStatus = {};
await open('#about');
testStatus = Object.fromEntries(PROJECTS.slice(0, 6).map(p => [p.id, 'dev']));
await size(360, 740, true);
await open('#about');
check('HP: rak Beranda tanpa geser samping, Lihat Semua menambah kartu', await js(`(() => { const l = document.querySelector('[data-shelf="dev"]'), n = () => [...l.children].filter(li => li.offsetParent).length, a = n(); document.querySelector('[data-dev-more]').click(); return l.children.length > 4 && l.scrollWidth <= l.clientWidth + 1 && n() > a; })()`));
await size(1280, 800);
testStatus = {};
await open('#about');
await js(`document.querySelector('[data-style-btn="shonen"]').click()`);
check('tema Shonen dipakai, terang, dan diingat', await until(`document.documentElement.dataset.style === 'shonen' && document.documentElement.dataset.theme === 'light' && JSON.parse(localStorage.getItem('settings')).style === 'shonen'`, 4000) && await js(`document.documentElement.scrollWidth <= document.documentElement.clientWidth`));
await js(`document.querySelector('[data-style-btn="standar"]').click()`);
check('kembali ke Standar', await until(`!document.documentElement.dataset.style && !!document.documentElement.dataset.theme`, 4000));
await open('#jangan-hitung');
check('perangkat pemilik tidak dihitung', await js(`(v => { localStorage.removeItem('skipgc'); return v === 't'; })(localStorage.getItem('skipgc'))`));
check('fitur baru tanpa error', !errors.length, errors);

} else if (PART === 'rtl') {
await size(375, 740, true);
await open('');
for (const [lang, dir] of [['id', 'ltr'], ['ar', 'rtl']]) {
  for (const theme of ['dark', 'light']) {
    await js(`localStorage.setItem('settings', JSON.stringify({ style: 'standar', theme: '${theme}', motion: 'off' }))`);
    const overflow = [];
    let dock = true;
    // one load per language and theme; switching tabs by hash is what a visitor does, and much faster
    await open(`?lang=${lang}`);
    for (const tab of ['about', 'resume', 'project', 'journey', 'contact']) {
      await js(`location.hash = '${tab}'`);
      await until(`document.querySelector('article.active').dataset.page === '${tab}'`, 3000);
      overflow.push(await js(`document.documentElement.scrollWidth - innerWidth`));
      // the dock stays inside the screen, at the bottom
      dock &&= await js(`[...document.querySelectorAll('.navbar-link')].filter(b => b.offsetParent).every(b => (r => r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.top > innerHeight - 90)(b.getBoundingClientRect()))`);
    }
    check(`?lang=${lang} 375px tema ${theme}: ${dir}, tanpa meluber, dock utuh`, dock && await js(`(document.documentElement.dir || 'ltr') === '${dir}' && document.documentElement.dataset.theme === '${theme}'`) && overflow.every(o => o <= 4), { overflow, dock });
  }
}


// matrix: nothing may stick out sideways, on any tab, sheet or static page
const VIEWPORTS = [[320, 568], [360, 800], [390, 844], [430, 932], [768, 1024], [844, 390]];
const spill = (el = 'document.documentElement') => js(`(e => e.scrollWidth - e.clientWidth)(${el})`);
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await js(`localStorage.setItem('settings', JSON.stringify({ style: 'standar', theme: 'dark', motion: 'off' }))`);
for (const [width, height] of VIEWPORTS) {
  await size(width, height, true);
  const bad = [];
  for (const lang of ['id', 'ar']) {
    await open(`?lang=${lang}`);
    for (const tab of ['about', 'resume', 'project', 'journey', 'contact']) {
      await js(`location.hash = '${tab}'`);
      await until(`document.querySelector('article.active').dataset.page === '${tab}'`, 3000);
      if (await spill() > 1) bad.push(`${lang} #${tab}`);
      const small = await js(`[...document.querySelectorAll('input:not([type=radio]), select, textarea')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).length`);
      if (small) bad.push(`${lang} #${tab}: ${small} kotak isian di bawah 16px`);
      // at the very bottom, the dock covers none of the page's buttons
      if (width <= 768) {
        const hidden = await js(`(window.scrollTo(0, document.body.scrollHeight), new Promise(r => setTimeout(() => { const top = document.querySelector('.navbar').getBoundingClientRect().top; r([...document.querySelectorAll('article.active :is(a, button)')].filter(b => b.offsetParent).slice(-1).some(b => b.getBoundingClientRect().bottom > top + 1)); }, 150)))`);
        if (hidden) bad.push(`${lang} #${tab}: tombol terakhir tertutup dock`);
      }
    }
    await js(`location.hash = 'project/sanyo-dashboard'`);
    await until(`document.querySelector('[data-project-dialog]').open`, 3000);
    if (await spill(`document.querySelector('[data-project-dialog]')`) > 1) bad.push(`${lang} dialog`);
    await js(`document.querySelector('[data-dialog-close]').click()`);
    await until(`location.hash === '#project'`, 3000);   // closing rewrites the address a moment later
    await js(`location.hash = 'project/catur-master'`);
    await until(`document.querySelector('[data-project-dialog]').open && !document.querySelector('[data-dialog-qr]').hidden`, 3000);
    if (await spill(`document.querySelector('[data-project-dialog]')`) > 1) bad.push(`${lang} dialog ber-tab`);
    await js(`document.querySelector('[data-dialog-qr]').click()`);
    if (!await js(`(r => r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && document.querySelector('.qr-box').getBoundingClientRect().width >= 140)(document.querySelector('#qr-dialog').getBoundingClientRect())`)) bad.push(`${lang} jendela QR`);
    await js(`document.querySelector('[data-qr-close]').click(); document.querySelector('[data-dialog-close]').click(); location.hash = 'project'`);
    if (width <= 768) {
      await js(`document.querySelector('.filter-open').click()`);
      if (!await js(`document.querySelector('#filters').matches(':popover-open')`) || await spill(`document.querySelector('#filters')`) > 1) bad.push(`${lang} laci filter`);
      await js(`document.querySelector('#filters').hidePopover()`);
    }
  }
  for (const path of ['p/', 'en/p/', 'p/panen/', 'en/p/sanyo-dashboard/', 'p/catur-master/']) {
    await open(path);
    if (await spill() > 1) bad.push(path);
  }
  check(`${width}×${height}: tanpa meluber, isian 16px, dock tidak menutupi tombol`, !bad.length, bad);
  for (const lang of ['id', 'ar']) {
    await open(`?lang=${lang}`);
    const steps = await js(`(l => ({ n: l.length, columns: new Set(l.map(e => Math.round(e.getBoundingClientRect().x))).size, spill: document.querySelector('.steps').scrollWidth - document.querySelector('.steps').clientWidth }))([...document.querySelectorAll('.steps li')])`);
    check(`${width}px ${lang}: 3 langkah pasang APK rapi`, steps.n === 3 && steps.columns === (width > 640 ? 3 : 1) && steps.spill <= 24, steps);
    await js(`location.hash = 'project'`);
    const ratios = await js(`[...document.querySelectorAll('.project-item.active .project-img')].slice(0, 6).map(e => +(e.getBoundingClientRect().width / e.getBoundingClientRect().height).toFixed(2))`);
    check(`${width}px ${lang}: media kartu 3:2`, ratios.length > 0 && ratios.every(r => Math.abs(r - 1.5) < 0.03), ratios);
  }
}
await js(`localStorage.setItem('settings', JSON.stringify({ style: 'standar', theme: 'dark', motion: 'on' }))`);
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
await size(390, 844, true);
await open('');
check('shimmer selesai begitu gambar muncul', await until(`[...document.querySelectorAll('[data-shelf="best"] :is(img, video)')].every(m => m.classList.contains('ready') || (m.tagName === 'IMG' && !m.complete))`, 40000), await js(`JSON.stringify([...document.querySelectorAll('[data-shelf="best"] :is(img, video)')].map(m => [m.tagName, m.poster || m.src, m.className]))`));

} else {
const stubClipboard = `Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true })`;
// hosts the site itself uses on every page
const KNOWN = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|gc\.zgo\.at|goatcounter\.com|api\.github\.com|githubassets\.com)$/;

// two columns, release history, feed and statistics
errors.length = 0;
const spill = `document.documentElement.scrollWidth - document.documentElement.clientWidth`;
testVersions = { 'UCard': { tag: 'v9', date: '2030-01-05T00:00:00Z', notes: 'baru' } };
testChangelog = { 'UCard': [testVersions.UCard, { tag: 'v8', date: '2029-01-01T00:00:00Z', notes: 'lama <i>uji</i>' }] };
await size(320, 568, true);
await open('#about');
await js(`sessionStorage.clear(); localStorage.removeItem('seen-versions')`);
await open('#about');
check('tanpa Sorotan, tanpa meluber', await js(`!document.querySelector('[data-spot]')`) && await js(spill) <= 0);
await open('#project');
await js(`document.querySelector('[data-layout="duo"]').click()`);
check('2 Kolom di 320px tanpa meluber', await until(`getComputedStyle(document.querySelector('[data-project-list]')).gridTemplateColumns.split(' ').length === 2`, 3000) && await js(spill) <= 0 && await js(`![...document.querySelectorAll('.project-item.active')].some(li => li.scrollWidth > li.clientWidth + 1)`));
check('tanpa tombol Update! di kartu', await js(`!document.querySelector('[data-update]')`));
await open('#project/ucard');
await until(`!!document.querySelector('[data-tab="log"]')`, 4000);
await js(`document.querySelector('[data-tab="log"]')?.click()`);
check('Changelog multi-versi sebagai teks', await until(`[...document.querySelectorAll('[data-dialog-notes] .release-notes')].map(n => n.textContent).join('|') === 'baru|lama <i>uji</i>'`, 4000));
await open('#changelog');
check('#changelog: semua rilis, terbaru di depan', await until(`document.querySelector('#changelog-dialog').open && document.querySelectorAll('[data-log] .release').length === 2`, 5000) && await js(spill) <= 0);
check('catatan rilis bisa dipilih per aplikasi, yang pendek tanpa Selengkapnya', await js(`(() => { const sel = document.querySelector('[data-log-app]'), count = () => document.querySelectorAll('[data-log] .release').length, all = count(); sel.selectedIndex = 1; sel.dispatchEvent(new Event('change')); const one = count(); sel.selectedIndex = 0; sel.dispatchEvent(new Event('change')); return sel.options.length === 2 && all === 2 && one === 2 && !document.querySelector('[data-log] .note-more'); })()`));
await open('#about');
await js(`document.querySelector('[data-stats-open]').click()`);
check('Statistik Etalase terbuka dan muat', await js(`(d => d.open && d.querySelectorAll('.stats-bars li').length === 4 && d.scrollWidth <= d.clientWidth)(document.querySelector('#stats-dialog'))`));
await js(`sessionStorage.clear(); localStorage.removeItem('seen-versions')`);
testVersions = null; testChangelog = {};
check('fitur etalase tanpa error', !errors.length, errors);
await size(1366, 850);

// badges, project tint, charts, saved count, bio summary, English preview image
errors.length = 0;
testStatus = { panen: 'dev' };
testExtra = `PROJECTS.find(p => p.id === 'panen').stage = 'beta';`;
testVersions = { 'UCard': { tag: 'v9', date: new Date(Date.now() - 864e5).toISOString(), apkSize: 1048576, downloads: 9 }, 'Catur-Master': { tag: 'v1', date: '2020-01-01T00:00:00Z', apkSize: 1048576, downloads: 2 } };
await size(320, 568, true);
await open('#about');
await js(`localStorage.setItem('favorites', JSON.stringify(['ucard', 'tidak-ada']))`);
await open('#project');
const tagsOf = id => `[...document.querySelector('.project-item [data-fav="${id}"]').closest('.project-item').querySelectorAll('.tag')].map(t => t.textContent).join()`;
check('badge Baru dan Populer dari data rilis', await js(tagsOf('ucard')) === 'Baru,Populer' && await js(tagsOf('catur-master')) === '', await js(tagsOf('ucard')));
check('badge tahap pada project Pengembangan', await js(tagsOf('panen')) === 'Beta');
check('jumlah tersimpan dan pintasan', await js(`document.querySelector('.navbar [data-nav-link="project"]').dataset.favs === '1' && !document.querySelector('[data-fav-link]').hidden`));
check('tombol tampilan satu baris', await js(`new Set([...document.querySelectorAll('[data-layout]')].map(b => b.offsetTop)).size === 1`));
await js(`document.querySelector('[data-fav-link]').click()`);
check('Tersimpan menyaring ke favorit', await until(`[...document.querySelectorAll('.project-item.active')].length === 1`, 4000));
await open('#project/ucard');
check('warna project di dialog', await js(`document.querySelector('[data-project-dialog]').style.getPropertyValue('--tint') === '#ba3c44'`));
await open('#about');
await js(`document.querySelector('[data-stats-open]').click()`);
check('dua grafik statistik tanpa meluber', await until(`document.querySelectorAll('#stats-dialog .chart').length === 2`, 5000) && await js(`(d => d.scrollWidth <= d.clientWidth)(document.querySelector('.stats-body'))`));
await open('#resume');
const englishPage = await (await fetch(`${BASE}/en/p/ucard/`)).text();
check('og:image Inggris', englishPage.includes('assets/images/og/en/ucard.png') && (await fetch(`${BASE}/assets/images/og/en/ucard.png`)).status === 200);
await js(`sessionStorage.clear(); localStorage.removeItem('favorites'); localStorage.removeItem('seen-versions')`);
testStatus = {}; testExtra = ''; testVersions = null;
check('badge dan pintasan tanpa error', !errors.length, errors);
await size(1366, 850);

errors.length = 0;
await open('p/');
const links = await js(`[...document.querySelectorAll('.catalog a')].map(a => a.getAttribute('href'))`);
check('katalog p/ memuat semua project', (await fetch(`${BASE}/p/`)).status === 200 && PROJECTS.every(x => links.includes(`/p/${x.id}/`)) && !errors.length, errors);

const iot = PROJECTS.filter(x => x.previewOnly);
check('semua project iot pratinjau saja', PROJECTS.every(x => x.cat !== 'iot' || x.previewOnly));
for (const x of [iot.find(x => x.id === 'sanyo-dashboard'), iot.find(x => x.id === 'ngengat')].filter(Boolean)) {
  outside.length = sockets.length = 0;
  await open(`#project/${x.id}`);
  await sleep(1500);
  const dialogOk = await js(`!document.querySelector('[data-dialog-preview]').hidden && document.querySelector('[data-dialog-preview]').textContent.includes('Preview') && document.querySelector('[data-dialog-link]').hidden && document.querySelector('[data-dialog-play]').hidden`);
  await open(`p/${x.id}/`);
  await sleep(1500);
  const pageOk = await js(`/Preview/.test(document.querySelector('.preview-note')?.textContent) && ![...document.querySelectorAll('.actions a')].some(a => /^https?:/.test(a.getAttribute('href')))`);
  check(`${x.id}: badge dan banner pratinjau, tanpa tombol live`, dialogOk && pageOk, { dialogOk, pageOk });
  const strange = outside.filter(h => !KNOWN.test(h));
  check(`${x.id}: tanpa koneksi ke perangkat atau API luar`, !strange.length && !sockets.length, [...strange, ...sockets]);
}

await open('#project/panen');
const before = await js(`location.hash`);
await js(`document.querySelector('[data-related]').click()`);
check('Project terkait berpindah detail', await until(`location.hash !== '${before}' && document.querySelector('[data-project-dialog]').open && document.querySelector('[data-dialog-title]').textContent !== ''`, 5000));

await open('#about');
await js(`${stubClipboard}; document.querySelector('[data-copy-email]').click()`);
check('Salin Email', await until(`document.querySelector('[data-toast]').textContent === 'Email disalin'`, 5000));

errors.length = 0;
await open('en/p/panen/');
await js(`${stubClipboard}; document.querySelector('[data-share]').click()`);
check('detail.js: Bagikan menyalin link (halaman Inggris)', await until(`document.querySelector('[data-share]').textContent.trim() === 'Link copied'`, 5000) && !errors.length, errors);

await size(375, 740, true);
await open('?lang=ar#project/sanyo-dashboard');
check('?lang=ar 375px dialog: rtl, tanpa meluber', await js(`document.documentElement.dir === 'rtl' && (d => d.scrollWidth - d.clientWidth <= 4)(document.querySelector('[data-project-dialog]'))`));

errors.length = 0;
await size(390, 844, true);
await open('#about');
await js(`document.querySelector('.topbar [popovertarget="settings"]').click()`);
check('Pengaturan muncul di tengah layar', await until(`(r => Math.abs(r.x + r.width / 2 - innerWidth / 2) < 2 && Math.abs(r.y + r.height / 2 - innerHeight / 2) < 2)(document.querySelector('#settings').getBoundingClientRect())`, 3000));
check('teks Tutup di tengah tombol', await js(`getComputedStyle(document.querySelector('.settings-close')).justifyContent === 'center'`));
await open('#project?cat=iot');
check('link filter #project?cat=iot', await until(`location.hash === '#project' && document.querySelectorAll('.project-item.active').length === ${iot.length} && !document.querySelector('[data-copy-link]').hidden`, 5000));
await js(`localStorage.setItem('recent-projects', '["hilang","panen"]'); localStorage.setItem('favorites', '["panen"]')`);
await open('#project?fav=1');
await js(`${stubClipboard}; navigator.clipboard.writeText = async x => { window.copied = x; }; document.querySelector('[data-copy-favs]').click()`);
check('Salin daftar favorit', await until(`/p\\/panen\\//.test(window.copied || '')`, 3000));
await js(`document.querySelector('.topbar [data-palette-open]').click()`);
check('Terakhir dilihat di Command Palette, id lama diabaikan', await js(`(l => l.filter(x => x.textContent.endsWith('Terakhir dilihat')).length === 1)([...document.querySelectorAll('[data-palette-list] li')])`));
await open('p/panen/');
check('bar aksi menempel di halaman p/ pada HP', await js(`getComputedStyle(document.querySelector('.actions')).position === 'fixed' && Math.round(innerHeight - document.querySelector('.actions').getBoundingClientRect().bottom) === 0`));
check('fitur HP tanpa error', !errors.length, errors);

// releases: shelf, sort order and the changelog tab
errors.length = 0;
const release = (day, extra) => ({ tag: 'v9', date: `2030-01-${day}T00:00:00Z`, ...extra });
testVersions = {
  'Catur-Master': release('02', { notes: 'Perbaikan <b>uji</b>', apkSize: 13002342, downloads: 120, releaseUrl: 'https://github.com/rynnn10/Catur-Master/releases/tag/v9' }),
  'UCard': release('05', {}),
};
await size(390, 844, true);
await open('#about');
await js(`sessionStorage.clear()`);
check('rak APK, web, dan Baru Diperbarui tidak ada', await js(`!document.querySelector('[data-shelf="new"], [data-shelf="apk"], [data-shelf="play"]')`));
await open('#project?sort=release');
check('urutan Rilis Terbaru', await until(`[...document.querySelectorAll('.project-item.active [data-fav]')].slice(0, 2).map(b => b.dataset.fav).join() === 'ucard,catur-master'`, 3000));
await open('#project/catur-master');
check('ukuran dan jumlah unduhan APK', await js(`document.querySelector('[data-apk-meta]').textContent === '12,4 MB · 120 unduhan'`), await js(`document.querySelector('[data-apk-meta]').textContent`));
await js(`document.querySelector('#tab-log').click()`);
check('tab Changelog: catatan sebagai teks', await js(`!document.querySelector('#panel-log').hidden && document.querySelector('[data-dialog-notes] .release-notes').textContent === 'Perbaikan <b>uji</b>' && !document.querySelector('[data-dialog-notes] b')`));
await js(`document.querySelector('#tab-log').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))`);
check('panah berpindah tab, bukan project', await js(`!document.querySelector('#panel-summary').hidden && location.hash === '#project/catur-master'`));
await open('#project/panen');
check('tanpa data rilis tidak ada tab', await js(`document.querySelector('[data-dialog-tabs]').hidden`));
await js(`sessionStorage.clear()`);
testVersions = null;
check('rilis tanpa error', !errors.length, errors);

// "Scan di HP": only where Unduh APK is offered
errors.length = 0;
await open('#project/catur-master');
await js(`document.querySelector('[data-dialog-qr]').click()`);
check('Scan di HP: QR di atas putih, link sama dengan Unduh APK', await js(`(q => q.open && q.querySelector('.qr-box svg rect').getAttribute('fill') === '#ffffff' && 'https://' + q.querySelector('[data-qr-url]').textContent === document.querySelector('[data-dialog-apk]').getAttribute('href'))(document.querySelector('#qr-dialog'))`));
for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'Escape', windowsVirtualKeyCode: 27 });
check('Esc hanya menutup QR, dialog project tetap', await until(`!document.querySelector('#qr-dialog').open && document.querySelector('[data-project-dialog]').open`, 3000));
await open('#project/sanyo-dashboard');
check('IoT tanpa Scan di HP', await js(`document.querySelector('[data-dialog-qr]').hidden`));
testStatus = { 'catur-master': 'dev' };
await open('#project/catur-master');
check('Dalam Pengembangan tanpa Scan di HP', await js(`document.querySelector('[data-dialog-qr]').hidden`));
testStatus = {};
await open('p/catur-master/');
check('QR di halaman p/', await js(`!!document.querySelector('details.qr svg rect[fill="#ffffff"]')`));
await open('p/sanyo-dashboard/');
check('halaman p/ IoT tanpa QR', await js(`!document.querySelector('.qr')`));
await size(1366, 850);
await js(`localStorage.setItem('settings', JSON.stringify({ style: 'standar', theme: 'dark', motion: 'on' }))`);
await open('#project/catur-master');
await js(`document.querySelector('[data-dialog-qr]').click()`);
await sleep(500);
await js(`document.querySelector('#qr-dialog').style.transitionDuration = '5s'; document.querySelector('[data-qr-close]').click()`);
await sleep(700);
check('QR tetap tersusun rapi selagi menutup', await js(`getComputedStyle(document.querySelector('#qr-dialog')).flexDirection === 'column'`));
check('tanpa tombol silang, ada tombol Tutup', await js(`!document.querySelector('.project-dialog .modal-close-btn') && document.querySelector('.dialog-nav [data-dialog-close]').textContent === 'Tutup'`));
await js(`localStorage.removeItem('favorites'); document.querySelector('[data-dialog-fav]').click()`);
check('favorit: ikon terisi dan tulisan berubah', await js(`(b => b.querySelector('use').getAttribute('href').endsWith('#bookmark') && b.textContent.trim() === 'Tersimpan')(document.querySelector('[data-dialog-fav]'))`));
await js(`document.querySelector('[data-dialog-fav]').click(); localStorage.setItem('settings', JSON.stringify({ style: 'standar', theme: 'dark', motion: 'off' }))`);
check('QR tanpa error', !errors.length, errors);

// "Laporkan Bug / Saran": from the dialog, from a link, and never over typed words
errors.length = 0;
const box = `document.querySelector('[name=message]').value`;
const topic = `document.querySelector('[name=topic]:checked').value === 'Laporan Bug / Saran'`;
await open('#project/catur-master');
await js(`document.querySelector('[data-dialog-report]').click()`);
check('Laporkan Bug dari dialog mengisi topik dan draf', await until(`location.hash === '#contact' && !document.querySelector('[data-project-dialog]').open && ${topic} && ${box}.includes('Catur Master v') && document.querySelector('[data-preview]').textContent.includes('Catur Master')`, 5000), await js(`[location.hash, ${box}]`));
await open('#contact?report=ucard');
check('link #contact?report= mengisi draf', await until(`location.hash === '#contact' && ${topic} && ${box}.includes('UCard v')`, 5000));
await js(`(m => { m.value = 'ketikan saya'; })(document.querySelector('[name=message]')); location.hash = 'contact?report=panen'`);
await sleep(800);
check('ketikan tidak ditimpa tanpa persetujuan', await js(`${box} === 'ketikan saya'`), await js(box));
await open('#project/sanyo-dashboard');
check('IoT tanpa tombol lapor', await js(`document.querySelector('[data-dialog-report]').hidden`));
await open('p/catur-master/');
check('link lapor di halaman p/', await js(`document.querySelector('.report a')?.getAttribute('href') === '/#contact?report=catur-master'`));
await open('p/sanyo-dashboard/');
check('halaman p/ IoT tanpa link lapor', await js(`!document.querySelector('.report')`));
check('laporan tanpa error', !errors.length, errors);

// the English catalog and the language switch
errors.length = 0;
await open('en/p/');
check('katalog en/p/ 200, berbahasa Inggris, semua link hidup', (await fetch(`${BASE}/en/p/`)).status === 200 && await js(`document.documentElement.lang === 'en' && document.querySelectorAll('.catalog a').length === ${PROJECTS.length} && Promise.all([...document.querySelectorAll('.catalog a')].map(a => fetch(a.href).then(r => r.ok))).then(all => all.every(Boolean))`));
await js(`document.querySelector('.switch a[hreflang="id"]').click()`);
check('switcher EN ke ID', await until(`location.pathname === '/p/' && !!document.querySelector('.switch a[hreflang="en"]')`, 5000));
await js(`document.querySelector('.switch a[hreflang="en"]').click()`);
check('switcher ID ke EN', await until(`location.pathname === '/en/p/'`, 5000));
check('katalog tanpa error', !errors.length, errors);
}

for (const path of PART === 'halaman' ? ['offline.html', 'manifest.webmanifest', 'sw.js', 'assets/css/detail.css'] : []) check(`${path} 200`, (await fetch(`${BASE}/${path}`)).status === 200);

if (failed) console.log(`${failed} pemeriksaan gagal (${PART})`);
stop(failed ? 1 : 0);
