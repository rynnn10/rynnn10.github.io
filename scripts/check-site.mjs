// Pemeriksaan sebelum push: node scripts/check-site.mjs   (exit 1 bila ada kesalahan)
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n');
const load = (path, names) => new Function(`${read(path)}\nreturn { ${names} };`)();

const PATTERNS = [
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['token GitHub', /gh[pousr]_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{40,}/],
  ['secret key', /\bsk-[A-Za-z0-9_-]{32,}/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['token bot Telegram', /\b\d{8,10}:AA[0-9A-Za-z_-]{33}\b/],
];

/* ---------- audit riwayat git: node scripts/check-site.mjs --history[=<dari>..<sampai>] ---------- */
const history = process.argv.find(a => a.startsWith('--history'));
if (history) {
  const range = history.split('=')[1];
  const log = execFileSync('git', ['log', '-p', '--no-color', '--unified=0', '--format=%x01%h', ...(range ? [range] : ['--all'])], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1024 ** 3 });
  const found = new Set();
  let commit, file;
  for (const line of log.split('\n')) {
    if (line.startsWith('\x01')) commit = line.slice(1);
    else if (line.startsWith('+++ ')) file = line.slice(6);
    else if (line.startsWith('+')) for (const [name, pattern] of PATTERNS) if (pattern.test(line)) found.add(`${commit}  ${file}  (${name})`);
  }
  // never print the matching text itself
  for (const hit of found) console.log(`rahasia?  ${hit}`);
  console.log(found.size ? `${found.size} temuan. Ganti (rotasi) kuncinya dulu; menghapus dari riwayat tidak cukup.` : 'riwayat git: tidak ada pola rahasia');
  process.exit(found.size ? 1 : 0);
}

const errors = [], warnings = [];
const todo = process.argv.includes('--todo');
// data checks look at every project; SHOWN is what the pages actually list
const { ALL_PROJECTS: PROJECTS, SHOWN, PROJECT_STATUS } = new Function(`${read('assets/js/status.js')}\n${read('assets/js/projects.js')}\nreturn { ALL_PROJECTS, SHOWN: PROJECTS, PROJECT_STATUS };`)();
for (const [id, status] of Object.entries(PROJECT_STATUS)) if (!['dev', 'hidden'].includes(status) || !PROJECTS.some(p => p.id === id)) warnings.push(`status.js: entri tidak dikenal: ${id}`);
const { I18N, LANGUAGES } = load('assets/js/i18n.js', 'I18N, LANGUAGES');
const { EXPERIENCE, CERTIFICATES } = load('assets/js/resume-data.js', 'EXPERIENCE, CERTIFICATES');

/* ---------- project data and referenced files ---------- */
const seen = new Set();
const need = (path, who) => { if (!existsSync(join(ROOT, path.replace(/^\.\//, '')))) errors.push(`${who}: file tidak ada: ${path}`); };
for (const p of PROJECTS) {
  const who = `projects.js "${p.id}"`;
  if (seen.has(p.id)) errors.push(`${who}: id ganda`);
  seen.add(p.id);
  for (const field of ['id', 'cat', 'title', 'tech', 'desc']) if (!p[field]) errors.push(`${who}: field "${field}" kosong`);
  if (!['game', 'aplikasi', 'web', 'iot'].includes(p.cat)) errors.push(`${who}: cat tidak dikenal`);
  for (const d of p.device || []) if (!['mobile', 'desktop', 'keyboard', 'camera', 'offline'].includes(d)) errors.push(`${who}: device tidak dikenal: ${d}`);
  if (p.img) need(p.img === true ? `assets/images/projects/${p.id}.webp` : p.img, who);
  if (p.video) need(`assets/videos/${p.id}.mp4`, who);
  if (p.play) need(`projects/${p.id}/index.html`, who);
  for (const path of p.gallery || []) need(path, who);
  if (!p.img && !p.video) warnings.push(`${who}: belum ada gambar (memakai ilustrasi kategori)`);
}
for (const x of EXPERIENCE) if (!x.role || !x.details.length) warnings.push(`resume-data.js "${x.place}": role/details belum diisi`);
if (!CERTIFICATES.length) warnings.push('resume-data.js: belum ada sertifikat (bagiannya tersembunyi)');

/* ---------- every Indonesian UI string has a translation ---------- */
const keys = new Set(I18N.map(row => row[0]));
for (const row of I18N) if (row.length !== LANGUAGES.length || row.some(x => !x)) errors.push(`i18n.js: baris tidak lengkap: ${row[0]}`);
if (keys.size !== I18N.length) errors.push('i18n.js: ada kunci ganda');

const strings = new Map();   // text -> where it came from
const want = (text, where) => {
  const s = String(text ?? '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  if (/\p{L}{2}/u.test(s) && !strings.has(s)) strings.set(s, where);
};
// names and fixed labels that stay the same in every language
const SAME = new Set(['Riyan', 'GitHub', 'Instagram', 'YouTube', 'Facebook', 'Programmer', 'Game Developer', 'IoT Maker', 'Web Developer',
  'Coba', 'MQTT, Firebase, BLE', 'RTC, LittleFS', 'bbgriyanaza@gmail.com', 'OpenStreetMap', 'Bahasa / Language', 'Computing Machinery and Intelligence, 1950',
  'Politeknik LPP Yogyakarta', 'SMKN 1 Sosa', 'SMPN 1 Hutaraja Tinggi', 'SDN 0715 Ujung Batu IV']);

// index.html: text and labels, skipping anything inside .notranslate, quotes, scripts
const VOID = new Set(['meta', 'link', 'img', 'input', 'br', 'hr', 'source']);
const stack = [];
for (const [, close, tag, attrs, text] of read('index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^>"])*)>([^<]*)/g)) {
  const name = tag.toLowerCase();
  if (close) stack.splice(stack.map(s => s.name).lastIndexOf(name), 1);
  else if (!VOID.has(name)) stack.push({ name, skip: /notranslate/.test(attrs) || ['script', 'style', 'blockquote', 'head', 'svg'].includes(name) });
  if (stack.some(s => s.skip)) continue;
  want(text, 'index.html');
  if (!close) for (const [, value] of attrs.matchAll(/(?:placeholder|aria-label|alt|title)="([^"]*)"/g)) want(value, 'index.html');
}
// offline.html: its own short texts
for (const [, s] of read('offline.html').split('<body>')[1].split('<script')[0].matchAll(/>([^<>]+)</g)) want(s, 'offline.html');
// the app scripts: t('...') calls and labels inside templates
const APP = ['assets/js/script.js', 'assets/js/contact.js', 'assets/js/journey.js'];
const script = APP.map(read).join('\n');
// classic scripts share one scope: parsing them together catches a name declared twice
try { new Function(['assets/js/i18n.js', 'assets/js/status.js', 'assets/js/versions.js', 'assets/js/projects.js', 'assets/js/qr.js', 'assets/js/resume-data.js', ...APP].map(read).join('\n').replaceAll("'use strict';", '')); }
catch (e) { errors.push(`skrip halaman: ${e.message}`); }
for (const [, s] of script.matchAll(/\bt\('([^']+)'\)/g)) want(s, 'skrip');
for (const [, s] of script.matchAll(/>([^<>${}`\n()=;&|]+)</g)) want(s, 'skrip');
for (const [, s] of script.matchAll(/aria-label="([^"$]+)"/g)) want(s, 'skrip');
for (const p of PROJECTS) for (const s of [p.desc, ...Object.values(p.story || {}), p.previewNote, ...(p.specs || []).flatMap(x => [x.label, x.value])]) want(s, `projects.js ${p.id}`);
for (const x of EXPERIENCE) for (const s of [x.role, x.period, x.summary, ...x.details]) want(s, 'resume-data.js');

for (const [s, where] of strings) if (!keys.has(s) && !SAME.has(s)) errors.push(`belum diterjemahkan (${where}): ${s}`);

// project titles are product names and stay as written; counted so the choice stays visible
const titles = PROJECTS.filter(p => !keys.has(p.title)).length;

/* ---------- manifest, service worker, social preview, structured data ---------- */
try {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  for (const field of ['name', 'short_name', 'start_url', 'icons']) if (!manifest[field]?.length) errors.push(`manifest.webmanifest: "${field}" kosong`);
  for (const icon of manifest.icons || []) need(icon.src, 'manifest.webmanifest');
} catch (e) { errors.push(`manifest.webmanifest tidak valid: ${e.message}`); }

const sw = read('sw.js');
if (!/^const CACHE = 'rynnn-v\d{8}-\d+';/m.test(sw)) errors.push('sw.js: CACHE harus berformat rynnn-vYYYYMMDD-n');
const offline = sw.match(/const OFFLINE = \[([^\]]*)\]/)?.[1] || '';
if (!offline.includes('/offline.html')) errors.push('sw.js: offline.html tidak ada di daftar OFFLINE');
for (const [, path] of offline.matchAll(/'\/([^']+)'/g)) need(path, 'sw.js');

const og = join(ROOT, 'assets/images/og-cover.png');
if (!existsSync(og)) errors.push('og-cover.png tidak ada');
else {
  const header = readFileSync(og).subarray(16, 24);
  const [w, h] = [header.readUInt32BE(0), header.readUInt32BE(4)];
  if (w !== 1200 || h !== 630) errors.push(`og-cover.png berukuran ${w}x${h}, seharusnya 1200x630`);
}
for (const [, json] of read('index.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { JSON.parse(json); } catch (e) { errors.push(`index.html: JSON-LD tidak valid: ${e.message}`); }
}

/* ---------- every accent palette stays readable (WCAG AA 4.5) ---------- */
const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
let palettes = 0;
for (const [, selector, body] of read('assets/css/accent.css').matchAll(/^(:root[^{\n]*)\{([^}\n]*--accent: #[^}\n]*)\}/gm)) {
  const get = name => body.match(new RegExp(`--${name}: (#[0-9a-f]{6})`, 'i'))?.[1];
  const light = selector.includes('light');
  const card = light ? '#f9fafc' : '#1e1e1f';
  const ink = light ? '#ffffff' : '#17181d';
  for (const [name, on] of [['accent', card], ['accent', ink], ['accent-2', ink]]) {
    const ratio = contrast(get(name), on);
    if (ratio < 4.5) errors.push(`accent.css ${selector.trim()}: --${name} kontras ${ratio.toFixed(2)} terhadap ${on}`);
  }
  palettes++;
}
if (palettes !== 8) errors.push(`accent.css: seharusnya 8 palet aksen, terbaca ${palettes}`);

/* ---------- a project tint (22% in style.css) keeps text readable on both themes ---------- */
for (const p of PROJECTS) {
  if (p.themeColor === undefined) continue;
  if (!/^#[0-9a-f]{6}$/i.test(p.themeColor)) { errors.push(`projects.js "${p.id}": themeColor harus #rrggbb`); continue; }
  for (const [card, ink] of [['#1e1e1f', '#d6d6d6'], ['#f9fafc', '#43485a']]) {
    const mixed = '#' + [1, 3, 5].map(i => Math.round(0.22 * parseInt(p.themeColor.slice(i, i + 2), 16) + 0.78 * parseInt(card.slice(i, i + 2), 16)).toString(16).padStart(2, '0')).join('');
    if (contrast(mixed, ink) < 4.5) errors.push(`projects.js "${p.id}": themeColor membuat teks sulit dibaca di atas ${mixed}`);
  }
}

/* ---------- icons come from the local sprite ---------- */
const sprite = read('assets/images/icons.svg');
for (const file of ['index.html', ...APP]) {
  const source = read(file);
  if (source.includes('<ion-icon')) errors.push(`${file}: masih memakai <ion-icon>`);
  for (const [, name] of source.matchAll(/icons\.svg#([a-z0-9-]+)/g)) {
    if (!sprite.includes(`<symbol id="${name}"`)) errors.push(`${file}: ikon tidak ada di icons.svg: ${name}`);
  }
}
// card buttons pick their icon by name
for (const [, name] of read('assets/js/script.js').matchAll(/'([a-z]+(?:-outline)?)', '(?:Coba|Buka|Unduh APK)'/g)) {
  if (!sprite.includes(`<symbol id="${name}"`)) errors.push(`script.js: ikon tidak ada di icons.svg: ${name}`);
}

/* ---------- secrets: report file and line only, never the value ---------- */
const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(f => f && existsSync(join(ROOT, f)));   // ls-files still lists deleted pages
for (const file of tracked) {
  if (/\.(jks|keystore|p12|pfx|pem)$|(^|\/)\.env(\.|$)/i.test(file)) errors.push(`rahasia? file berisiko: ${file}`);
  const full = join(ROOT, file);
  if (/\.(png|jpe?g|webp|gif|mp3|mp4|wav|ogg|ico|pdf|apk|woff2?|ttf)$/i.test(file) || !existsSync(full) || statSync(full).size > 5e6) continue;
  readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
    for (const [name, pattern] of PATTERNS) if (pattern.test(line)) errors.push(`rahasia? ${name}: ${file}:${i + 1}`);
  });
}

/* ---------- generated project pages ---------- */
for (const p of SHOWN) {
  const path = `p/${p.id}/index.html`;
  if (!existsSync(join(ROOT, path))) { warnings.push(`${path} belum ada: jalankan node scripts/generate-seo.mjs`); continue; }
  const html = read(path);
  if (!/<h1>[^<]+<\/h1>/.test(html) || />undefined<|\[object |="undefined"/.test(html)) errors.push(`${path}: ada isi kosong`);
  const image = html.match(/property="og:image" content="https:\/\/rynnn10\.github\.io\/([^"]+)"/)?.[1];
  if (!image || image.endsWith('.svg')) errors.push(`${path}: og:image harus file raster`);
  else need(image, path);
}

/* ---------- IoT is preview only: nothing may connect to real hardware ---------- */
const LIVE = [['alamat MQTT/WebSocket', /\b(mqtts?|wss?):\/\//i], ['endpoint Apps Script', /script\.google\.com\/macros/i], ['endpoint Firebase', /firebaseio\.com/i]];
for (const p of PROJECTS.filter(p => p.cat === 'iot' || p.previewOnly)) {
  const who = `projects.js "${p.id}"`;
  if (p.cat === 'iot' && !p.previewOnly) errors.push(`${who}: project iot harus previewOnly: true`);
  if (p.link || p.play) warnings.push(`${who}: punya link/play, pastikan hanya pratinjau statis`);
  const files = [`p/${p.id}/index.html`, `en/p/${p.id}/index.html`, ...tracked.filter(f => f.startsWith(`projects/${p.id}/`) && /\.(html?|js|json)$/.test(f))];
  for (const [where, text] of [[who, JSON.stringify(p)], ...files.filter(f => existsSync(join(ROOT, f))).map(f => [f, read(f)])]) {
    for (const [name, pattern] of LIVE) if (pattern.test(text)) errors.push(`${where}: ${name} pada project pratinjau`);
  }
}

/* ---------- the catalogue and generated pages are current ---------- */
if (!existsSync(join(ROOT, 'p/index.html'))) errors.push('p/index.html tidak ada: jalankan node scripts/generate-seo.mjs');
try { execFileSync(process.execPath, [join(ROOT, 'scripts/generate-seo.mjs'), '--check'], { stdio: 'ignore' }); }
catch { warnings.push('halaman p/ atau sitemap belum mutakhir: jalankan node scripts/generate-seo.mjs'); }

/* ---------- release data written by sync-versions.mjs: plain text and sane numbers ---------- */
for (const [repo, v] of Object.entries(load('assets/js/versions.js', 'VERSIONS').VERSIONS)) {
  const who = `versions.js "${repo}"`;
  if (!v.tag || Number.isNaN(Date.parse(v.date))) errors.push(`${who}: tag atau tanggal tidak sah`);
  if (v.notes !== undefined && (typeof v.notes !== 'string' || /<[a-z!\/]/i.test(v.notes) || v.notes.length > 600)) errors.push(`${who}: notes harus teks polos, maks 600 karakter`);
  for (const field of ['apkSize', 'downloads']) if (v[field] != null && !(Number.isInteger(v[field]) && v[field] >= 0)) errors.push(`${who}: ${field} harus bilangan bulat`);
  if (v.releaseUrl != null && !String(v.releaseUrl).startsWith('https://github.com/')) errors.push(`${who}: releaseUrl harus https://github.com/`);
}

/* ---------- the two catalogs: paired, complete, no dead link, nothing hidden or live ---------- */
{
  const catalogs = ['p/index.html', 'en/p/index.html'].map(file => ({ file, html: existsSync(join(ROOT, file)) ? read(file) : '' }));
  const alternates = html => [...html.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="([^"]+)">/g)].map(m => `${m[1]} ${m[2]}`).join();
  const expected = 'id https://rynnn10.github.io/p/,en https://rynnn10.github.io/en/p/,x-default https://rynnn10.github.io/p/';
  const sitemap = read('sitemap.xml');
  const shown = new Set(SHOWN.map(p => p.id));
  for (const { file, html } of catalogs) {
    if (!html) { errors.push(`${file} tidak ada: jalankan node scripts/generate-seo.mjs`); continue; }
    if (alternates(html) !== expected) errors.push(`${file}: pasangan hreflang salah`);
    if (!sitemap.includes(`<loc>https://rynnn10.github.io/${file.replace('index.html', '')}</loc>`)) errors.push(`${file}: tidak ada di sitemap.xml`);
    for (const [, path, id] of html.matchAll(/href="\/((?:en\/)?p\/([\w-]+)\/)"/g)) {
      if (!shown.has(id)) errors.push(`${file}: memuat project yang tidak tampil: ${id}`);
      need(`${path}index.html`, file);
    }
    for (const [name, pattern] of LIVE) if (pattern.test(html)) errors.push(`${file}: ${name} di katalog`);
  }
}

/* ---------- release history and the feed: plain text, nothing hidden, nothing live ---------- */
{
  const history = JSON.parse(read('assets/js/changelog.json'));
  for (const [repo, list] of Object.entries(history)) {
    if (!Array.isArray(list) || !list.length || list.length > 5) { errors.push(`changelog.json "${repo}": harus 1-5 rilis`); continue; }
    for (const r of list) {
      const who = `changelog.json "${repo}" ${r.tag}`;
      if (!r.tag || Number.isNaN(Date.parse(r.date))) errors.push(`${who}: tag atau tanggal tidak sah`);
      if (r.notes !== undefined && (typeof r.notes !== 'string' || /<[a-z!\/]/i.test(r.notes) || r.notes.length > 600)) errors.push(`${who}: notes harus teks polos, maks 600 karakter`);
      for (const field of ['apkSize', 'downloads']) if (r[field] != null && !(Number.isInteger(r[field]) && r[field] >= 0)) errors.push(`${who}: ${field} harus bilangan bulat`);
      if (r.releaseUrl != null && !String(r.releaseUrl).startsWith('https://github.com/')) errors.push(`${who}: releaseUrl harus https://github.com/`);
    }
  }
  const feed = existsSync(join(ROOT, 'feed.xml')) ? read('feed.xml') : '';
  if (!feed.startsWith('<?xml') || !feed.includes('<rss version="2.0"')) errors.push('feed.xml tidak ada atau bukan RSS 2.0');
  // every "<" opens a known tag and every "&" a numeric entity, so the text is properly escaped
  if (/<(?!\/?(rss|channel|title|link|description|language|atom:link|item|guid|pubDate)\b|\?xml)/.test(feed) || /&(?!#\d+;)/.test(feed)) errors.push('feed.xml: teks tidak ter-escape');
  const shown = new Set(SHOWN.map(p => p.id));
  for (const [, id] of feed.matchAll(/<link>https:\/\/rynnn10\.github\.io\/p\/([\w-]+)\/<\/link>/g)) if (!shown.has(id)) errors.push(`feed.xml: memuat project yang tidak tampil: ${id}`);
  for (const [name, pattern] of LIVE) if (pattern.test(feed)) errors.push(`feed.xml: ${name}`);
}

for (const p of PROJECTS) if (p.stage !== undefined && !['konsep', 'alpha', 'beta'].includes(p.stage)) errors.push(`projects.js "${p.id}": stage harus konsep, alpha, atau beta`);

for (const p of SHOWN) {
  if (existsSync(join(ROOT, `en/p/${p.id}/index.html`)) && !existsSync(join(ROOT, `assets/images/og/en/${p.id}.png`))) warnings.push(`belum ada gambar pratinjau Inggris: ${p.id} (node scripts/generate-og.mjs)`);
}
{
  const synced = read('assets/js/versions.js').match(/const SYNCED_AT = '([^']*)'/)?.[1];
  if (synced !== undefined && Number.isNaN(Date.parse(synced))) errors.push('versions.js: SYNCED_AT bukan tanggal ISO');
}

/* ---------- --todo: what is still missing, most visible first ---------- */
if (todo) {
  const missing = test => PROJECTS.filter(p => !test(p)).map(p => p.id);
  // rows under an i18n.js comment that says no native speaker has checked them
  const unreviewed = [...read('assets/js/i18n.js').matchAll(/\/\/[^\n]*belum dicek[^\n]*\n((?:\s*\[[^\n]*\n)+)/g)]
    .flatMap(m => [...m[1].matchAll(/\[\s*'((?:[^'\\]|\\.)*)'/g)].map(x => x[1]));
  const noVideo = PROJECTS.filter(p => !p.video && !existsSync(join(ROOT, `assets/videos/${p.id}.mp4`))).map(p => p.id);
  console.log(`0. belum punya video (MP4 1200x800 tanpa suara di assets/videos/<id>.mp4) (${noVideo.length}): ${noVideo.join(', ') || '-'}`);
  [['screenshot asli', missing(p => p.video || (p.img && !String(p.img).endsWith('.svg')))],
    ['story', missing(p => p.story)], ['year', missing(p => p.year)], ['specs', missing(p => p.specs?.length)],
    ['device', missing(p => p.device?.length)], ['gallery', missing(p => p.gallery?.length)],
  ].forEach(([label, ids], i) => console.log(`${i + 1}. belum punya ${label} (${ids.length}): ${ids.join(', ') || '-'}`));
  console.log(`7. terjemahan ar/zh/ja perlu penutur asli (${unreviewed.length} baris ditandai):\n   ${unreviewed.map(s => s.length > 40 ? `${s.slice(0, 40)}…` : s).join(' | ')}`);
  process.exit(0);
}

/* ---------- content completeness (information only) ---------- */
const without = test => PROJECTS.filter(p => !test(p)).map(p => p.id);
const list = (label, ids) => console.log(`  ${label} (${ids.length}): ${ids.join(', ') || '-'}`);
console.log('Kelengkapan konten, project yang belum punya:');
list('screenshot asli', without(p => p.video || (p.img && !String(p.img).endsWith('.svg'))));
list('year', without(p => p.year));
list('story', without(p => p.story));
list('gallery', without(p => p.gallery?.length));
list('device', without(p => p.device?.length));
console.log(`  resume-data.js: ${CERTIFICATES.length} sertifikat, ${EXPERIENCE.filter(x => x.role && x.details.length).length}/${EXPERIENCE.length} pengalaman lengkap`);

/* ---------- asset sizes ---------- */
const sizes = tracked.filter(f => existsSync(join(ROOT, f))).map(f => [f, statSync(join(ROOT, f)).size]).sort((a, b) => b[1] - a[1]);
const mb = n => `${(n / 1048576).toFixed(2)} MB`;
console.log('10 file terbesar:');
for (const [f, n] of sizes.slice(0, 10)) console.log(`  ${mb(n).padStart(10)}  ${f}`);
for (const dir of ['assets/images/', 'assets/videos/', 'projects/']) console.log(`total ${dir.padEnd(15)} ${mb(sizes.filter(([f]) => f.startsWith(dir)).reduce((t, [, n]) => t + n, 0))}`);
const perProject = new Map();
for (const [f, n] of sizes) {
  const id = f.match(/^projects\/([^/]+)\//)?.[1];
  if (id) perProject.set(id, (perProject.get(id) || 0) + n);
  if (/^assets\/images\/projects\/.+\.(webp|png|jpe?g)$/.test(f) && n > 150 * 1024) warnings.push(`thumbnail di atas 150 KB: ${f} (${mb(n)})`);
}
// soft budgets: only a reminder to look at docs/ASSET_STRATEGY.md
for (const [dir, limit] of [['projects/', 60], ['assets/videos/', 10], ['assets/images/', 8]]) {
  const total = sizes.filter(([f]) => f.startsWith(dir)).reduce((t, [, n]) => t + n, 0);
  if (total > limit * 1048576) warnings.push(`${dir} ${mb(total)} melewati anggaran ${limit} MB`);
}
console.log('ukuran per game/web di projects/:');
for (const [id, n] of [...perProject].sort((a, b) => b[1] - a[1])) console.log(`  ${mb(n).padStart(10)}  ${id}`);
for (const [f, n] of sizes) {
  if (n > 90 * 1048576) errors.push(`file di atas 90 MB: ${f}`);
  else if (n > 20 * 1048576) warnings.push(`file di atas 20 MB: ${f}`);
}
for (const f of tracked.filter(f => /^projects\/[^/]+\/index\.html$/.test(f))) {
  if (!/<meta[^>]+name=["']viewport["']/i.test(read(f))) warnings.push(`${f}: tidak punya meta viewport`);
}

// every icon that is asked for exists in the sprite
const symbols = new Set([...read('assets/images/icons.svg').matchAll(/<symbol id="([\w-]+)"/g)].map(m => m[1]));
for (const file of tracked.filter(f => /^(index|offline)\.html$|^assets\/js\/.+\.js$|^(en\/)?p\/.+\.html$/.test(f))) {
  for (const [, name] of read(file).matchAll(/icons\.svg(?:\?v=\d+)?#([\w-]+)/g)) if (!symbols.has(name)) errors.push(`${file}: ikon tidak ada di sprite: ${name}`);
}

/* ---------- local QR generator: structure, format bits, quiet zone, and no silent change ---------- */
{
  const QR = new Function('window', `${read('assets/js/qr.js')}\nreturn window.RiyanQR;`)({});
  const apk = 'https://github.com/rynnn10/juragan-nusantara-rilis/releases/latest';
  for (const text of ['a', apk, `${apk}/download/${'x'.repeat(150)}.apk`, 'Unduh – 下载 – تنزيل', 'x'.repeat(271)]) {
    const { version, level, size, modules } = QR.encode(text);
    const who = `qr.js versi ${version}${level}`;
    if (size !== 17 + 4 * version) errors.push(`${who}: ukuran ${size}`);
    // three finder patterns and the timing lines between them
    const finder = (x, y) => [0, 1, 2, 3, 4, 5, 6].every(i => [0, 1, 2, 3, 4, 5, 6].every(j => modules[y + j][x + i] === (Math.max(Math.abs(i - 3), Math.abs(j - 3)) !== 2)));
    if (!finder(0, 0) || !finder(size - 7, 0) || !finder(0, size - 7)) errors.push(`${who}: finder pattern salah`);
    for (let i = 8; i < size - 8; i++) if (modules[6][i] !== (i % 2 === 0) || modules[i][6] !== (i % 2 === 0)) { errors.push(`${who}: timing pattern salah`); break; }
    // every version above 1 has its bottom-right alignment pattern
    if (version > 1) { const c = size - 7; if (!modules[c][c] || modules[c][c + 1] || !modules[c][c + 2]) errors.push(`${who}: alignment pattern salah`); }
    // the 15 format bits must be a valid BCH word carrying the level in use
    const at = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const word = at.reduce((v, [x, y], i) => v | (modules[y][x] << i), 0) ^ 0x5412;
    let rest = word;
    for (let i = 14; i >= 10; i--) if (rest & (1 << i)) rest ^= 0x537 << (i - 10);
    if (rest !== 0 || (word >> 13) !== (level === 'M' ? 0 : 1)) errors.push(`${who}: format info salah`);
    const svg = QR.toSvg(text);
    if (!svg.includes(`viewBox="0 0 ${size + 8} ${size + 8}"`) || !svg.includes('shape-rendering="crispEdges"') || !svg.includes('fill="#ffffff"')) errors.push(`${who}: SVG tanpa quiet zone, latar putih, atau crispEdges`);
  }
  // these codes were read back with real decoders (OpenCV and quirc); any change to the output must be re-read
  const hash = text => createHash('sha256').update(QR.encode(text).modules.map(row => row.map(Number).join('')).join('')).digest('hex').slice(0, 16);
  for (const [text, known] of [[apk, 'cfef00f00641a827'], ['x'.repeat(271), 'db7fc11593ca852a']]) if (hash(text) !== known) errors.push(`qr.js: keluaran berubah (${hash(text)}), uji baca ulang dengan pemindai lalu perbarui hash di check-site.mjs`);
}

console.log(`info: ${titles} judul project tidak diterjemahkan (nama produk)`);
for (const w of warnings) console.log(`peringatan  ${w}`);
for (const e of errors) console.log(`SALAH       ${e}`);
console.log(`\n${PROJECTS.length} project, ${strings.size} teks UI, ${tracked.length} file dipindai: ${errors.length} kesalahan, ${warnings.length} peringatan`);
process.exit(errors.length ? 1 : 0);
