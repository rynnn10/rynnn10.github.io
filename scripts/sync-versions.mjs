// Menulis assets/js/versions.js (rilis terbaru) dan changelog.json (5 rilis terakhir) tiap project (yang punya `repo`).
// Gambar kartu ikut diganti hanya bila rilisnya menyertakan file bernama tampilan.jpg / .png / .webp.
// Icon kartu diambil dari APK rilis itu sendiri (butuh aapt2 dan unzip; di CI sudah tersedia).
// Video pratinjau ikut diganti bila rilisnya menyertakan file preview.mp4 (tanpa suara, maks. 2 MB).
// Jalankan: node scripts/sync-versions.mjs  (di CI otomatis tiap jam, lihat .github/workflows/versions.yml)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/js/versions.js');
const PROJECTS = new Function(`${readFileSync(join(ROOT, 'assets/js/projects.js'), 'utf8')}\nreturn ALL_PROJECTS;`)();
const headers = { Accept: 'application/vnd.github+json', ...(process.env.GH_TOKEN && { Authorization: `Bearer ${process.env.GH_TOKEN}` }) };

// release notes as short plain text: no HTML, pictures, links or Markdown marks
export const plain = body => {
  const lines = String(body || '')
    .replace(/<!--[\s\S]*?-->|```[\s\S]*?```|!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>|https?:\/\/\S+|\*\*|__|~~|`/g, '')
    .replace(/[<>]/g, '')
    .split(/\r?\n/)
    .map(line => line.replace(/^\s*(#{1,6}\s*)/, '').replace(/^\s*[-*+]\s+/, '• ').trim())
    .filter(line => line && !/^[-=|*_: •]+$/.test(line))
    .slice(0, 8).join('\n');
  return lines.length > 560 ? `${lines.slice(0, 559).replace(/\s+\S*$/, '')}…` : lines;
};

// one release as the site keeps it: plain text only
const entry = (repo, { tag_name: tag, published_at: date, assets, body, html_url: url }) => {
  // several APKs in one release: size of the universal one (else the biggest), downloads of all
  const apks = assets.filter(a => /\.apk$/i.test(a.name)).sort((a, b) => b.size - a.size);
  const apk = apks.find(a => /universal/i.test(a.name)) || apks[0];
  const notes = plain(body);
  return {
    tag, date,
    ...(notes && { notes }),
    ...(apk && { apkSize: apk.size, downloads: apks.reduce((sum, a) => sum + a.download_count, 0) }),
    ...(String(url).startsWith('https://github.com/') && { releaseUrl: url }),
  };
};

// aapt2 from the Android SDK; without it the icons already stored are kept
const SDK = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const AAPT = SDK && existsSync(join(SDK, 'build-tools')) && join(SDK, 'build-tools', readdirSync(join(SDK, 'build-tools')).sort().at(-1), process.platform === 'win32' ? 'aapt2.exe' : 'aapt2');
const run = (cmd, args, options) => execFileSync(cmd, args, { maxBuffer: 32e6, stdio: ['ignore', 'pipe', 'ignore'], ...options });

// the launcher icon as a plain picture: the sharpest raster of the resource the app names as its icon
export const iconPath = (badging, resources) => {
  const icon = badging.match(/^application: .*icon='([^']+)'/m)?.[1];
  if (!icon) return null;
  const block = resources.split(/^\s*resource 0x/m).find(part => part.includes(`(file) ${icon} `) || part.includes(`(file) ${icon}\n`)) || '';
  return block.match(/\(xxxhdpi\) \(file\) (\S+\.(?:png|webp))/)?.[1] || (/\.(png|webp)$/.test(icon) ? icon : null);
};

const appIcon = async (repo, url) => {
  const apk = join(tmpdir(), `${repo}.apk`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`unduh APK ${res.status}`);
  writeFileSync(apk, Buffer.from(await res.arrayBuffer()));
  try {
    const path = iconPath(String(run(AAPT, ['dump', 'badging', apk])), String(run(AAPT, ['dump', 'resources', apk])).replace(/\r/g, ''));
    if (!path) return null;
    const file = `assets/images/apps/${repo}${path.slice(path.lastIndexOf('.'))}`;
    mkdirSync(join(ROOT, 'assets/images/apps'), { recursive: true });
    writeFileSync(join(ROOT, file), run('unzip', ['-p', apk, path]));
    return file;
  } finally { rmSync(apk, { force: true }); }
};

// the web version of a game: a Godot web export on the release repo's own GitHub Pages.
// Download and invite pages on the same site do not load the engine, so they are not mistaken for it.
const webGame = async repo => {
  for (const path of ['play/', 'main/', '']) {
    const url = `https://rynnn10.github.io/${repo}/${path}`;
    const res = await fetch(url);
    if (res.ok && /\.wasm|GODOT_CONFIG/.test(await res.text())) return url;
    if (!res.ok && res.status !== 404) throw new Error(`${url}: ${res.status}`);
  }
  return null;
};

const previous = new Function(`${readFileSync(OUT, 'utf8')}\nreturn VERSIONS;`)();
const versions = {}, history = {};
for (const repo of [...new Set(PROJECTS.map(p => p.repo).filter(Boolean))].sort()) {
  // ponytail: newest first as GitHub lists them; a release hand-marked "latest" out of order is not honoured
  const res = await fetch(`https://api.github.com/repos/rynnn10/${repo}/releases?per_page=5`, { headers });
  if (res.status === 404) continue;   // a private repo
  if (!res.ok) throw new Error(`${repo}: GitHub menjawab ${res.status}`);   // keep the old files
  const releases = (await res.json()).filter(r => !r.draft && !r.prerelease && /^[\w.-]{1,30}$/.test(r.tag_name));
  if (!releases.length) continue;
  history[repo] = releases.map(r => entry(repo, r));
  const shot = releases[0].assets.find(a => /^tampilan\.(jpe?g|png|webp)$/i.test(a.name));
  const { tag, date, ...rest } = history[repo][0];
  // the icon is read again only when there is a new release
  let icon = previous[repo]?.tag === tag ? previous[repo].icon : undefined;
  const apk = releases[0].assets.find(a => /universal/i.test(a.name)) || releases[0].assets.filter(a => /\.apk$/i.test(a.name)).sort((a, b) => b.size - a.size)[0];
  if (!icon && AAPT && apk) {
    try {
      const file = await appIcon(repo, apk.browser_download_url);
      if (file) icon = `./${file}?v=${encodeURIComponent(tag)}`;
    } catch (error) { console.warn(`${repo}: icon gagal diambil (${error.message})`); }
  }
  icon ||= previous[repo]?.icon;   // better last release's icon than none
  // checked every run: a web version can appear without a new release
  const web = await webGame(repo).catch(error => { console.warn(error.message); return previous[repo]?.web; });
  // a preview video attached to a new release replaces the stored one of every project of this repo
  let video = previous[repo]?.video;
  const clip = releases[0].assets.find(a => /^preview\.mp4$/i.test(a.name));
  if (clip && video !== tag && clip.size <= 2e6) {
    try {
      const res = await fetch(clip.browser_download_url);
      if (!res.ok) throw new Error(`unduh ${res.status}`);
      const data = Buffer.from(await res.arrayBuffer());
      if (data.toString('latin1', 4, 8) !== 'ftyp') throw new Error('bukan berkas MP4');
      for (const p of PROJECTS.filter(p => p.repo === repo)) writeFileSync(join(ROOT, `assets/videos/${p.id}.mp4`), data);
      video = tag;
    } catch (error) { console.warn(`${repo}: video gagal diambil (${error.message})`); }
  }
  versions[repo] = {
    tag, date,
    ...(web && { web }),
    ...(icon && { icon }),
    ...(video && { video }),
    ...(shot && { img: `https://github.com/rynnn10/${repo}/releases/latest/download/${shot.name}?v=${encodeURIComponent(tag)}` }),
    ...rest,
  };
}
const HISTORY = join(ROOT, 'assets/js/changelog.json');
const historyText = `${JSON.stringify(history, null, 1)}\n`;
const versionsText = `const VERSIONS = ${JSON.stringify(versions, null, 2)};\n`;
const old = readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n');
if (!old.includes(versionsText) || !old.includes('SYNCED_AT') || readFileSync(HISTORY, 'utf8').replace(/\r\n/g, '\n') !== historyText) {
  writeFileSync(OUT, `// Dibuat otomatis oleh scripts/sync-versions.mjs. Jangan diedit.\n${versionsText}const SYNCED_AT = '${new Date().toISOString()}';\n`);
  writeFileSync(HISTORY, historyText);
}
console.log(`${Object.keys(versions).length} project berversi`);
