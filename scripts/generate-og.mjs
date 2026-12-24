// Membuat gambar pratinjau sosial 1200×630: assets/images/og/<id>.png. Butuh Chrome; ffmpeg untuk memperkecil.
// node scripts/generate-og.mjs          hanya yang belum ada
// node scripts/generate-og.mjs --force  semua (pakai setelah judul, teknologi, atau gambar berubah)
// Chrome di lokasi lain: set variabel lingkungan CHROME.
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/images/og');
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome');
const PROJECTS = new Function(`${readFileSync(join(ROOT, 'assets/js/projects.js'), 'utf8')}\nreturn PROJECTS;`)();
const catName = { game: 'Game', aplikasi: 'Aplikasi', web: 'Web', iot: 'IoT' };
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// break a title into lines of about 17 characters, at most three
const wrap = text => text.split(' ').reduce((lines, word) => {
  const last = lines[lines.length - 1];
  if (last && (last + ' ' + word).length <= 17) lines[lines.length - 1] = `${last} ${word}`;
  else lines.push(word);
  return lines;
}, []).slice(0, 3);

const card = (p, en = false) => {
  const file = p.img === true ? `assets/images/projects/${p.id}.webp` : p.img;
  const image = file ? pathToFileURL(join(ROOT, file.replace(/^\.\//, ''))).href : '';
  const lines = wrap(p.title);
  const tech = p.tech.split(',').slice(0, 3).map(x => x.trim()).join('  ·  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Poppins, 'Segoe UI', Arial, sans-serif">
<rect width="1200" height="630" fill="#121212"/>
<rect x="28" y="28" width="1144" height="574" rx="32" fill="#1e1e1f" stroke="#383838" stroke-width="2"/>
<clipPath id="c"><rect x="640" y="140" width="490" height="350" rx="24"/></clipPath>
<rect x="640" y="140" width="490" height="350" rx="24" fill="#000"/>
${image ? `<image href="${esc(image)}" x="640" y="140" width="490" height="350" clip-path="url(#c)" preserveAspectRatio="xMidYMid meet"/>` : ''}
<rect x="640" y="140" width="490" height="350" rx="24" fill="none" stroke="#ffdb70" stroke-width="4"/>
<text x="80" y="130" font-size="28" font-weight="600" fill="#ffdb70">${esc(en ? { game: 'Game', aplikasi: 'App', web: 'Web', iot: 'IoT' }[p.cat] : catName[p.cat])}${p.year ? `  ·  ${p.year}` : ''}</text>
${lines.map((line, i) => `<text x="80" y="${230 + i * 72}" font-size="56" font-weight="700" fill="#fafafa">${esc(line)}</text>`).join('\n')}
<text x="80" y="${250 + lines.length * 72}" font-size="24" fill="#c9c9c9">${esc(tech.length > 46 ? `${tech.slice(0, 45)}…` : tech)}</text>
${p.previewOnly ? '<rect x="80" y="460" width="220" height="42" rx="21" fill="none" stroke="#ffdb70" stroke-width="2"/><text x="190" y="489" font-size="22" font-weight="600" text-anchor="middle" fill="#ffdb70">' + (en ? 'PREVIEW ONLY' : 'PREVIEW SAJA') + '</text>' : ''}
<text x="80" y="545" font-size="26" fill="#d6b55b">rynnn10.github.io  —  Riyan</text>
</svg>`;
};

const work = mkdtempSync(join(tmpdir(), 'og-'));
mkdirSync(join(OUT, 'en'), { recursive: true });
const render = async ([p, en], slot) => {
  const out = join(OUT, en ? 'en' : '', `${p.id}.png`);
  const source = join(work, `${p.id}${en ? '-en' : ''}.svg`);
  const raw = join(work, `${p.id}${en ? '-en' : ''}.png`);
  writeFileSync(source, card(p, en));
  await run(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, `profile${slot}`)}`,  // one warm profile per parallel slot
    '--window-size=1200,630', `--screenshot=${raw}`, pathToFileURL(source).href]);
  try {
    // 128 colours is plenty for these cards and makes the file several times smaller
    await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', out]);
  } catch {
    copyFileSync(raw, out);
  }
};

// Indonesian cards for all, English ones where generate-seo.mjs made an English page
const cards = [
  ...PROJECTS.map(p => [p, false]),
  ...PROJECTS.filter(p => existsSync(join(ROOT, `en/p/${p.id}/index.html`))).map(p => [p, true]),
];
const file = ([p, en]) => join(OUT, en ? 'en' : '', `${p.id}.png`);
const todo = cards.filter(c => process.argv.includes('--force') || !existsSync(file(c)));
for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map((c, slot) => render(c, slot)));
const total = cards.reduce((sum, c) => sum + (existsSync(file(c)) ? statSync(file(c)).size : 0), 0);
console.log(`${todo.length} gambar dibuat, total assets/images/og/ ${(total / 1048576).toFixed(2)} MB`);
