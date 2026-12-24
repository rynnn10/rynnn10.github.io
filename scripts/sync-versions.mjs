// Menulis assets/js/versions.js dari rilis GitHub terbaru tiap project (yang punya `repo`).
// Gambar kartu ikut diganti hanya bila rilisnya menyertakan file bernama tampilan.jpg / .png / .webp.
// Jalankan: node scripts/sync-versions.mjs  (di CI otomatis tiap jam, lihat .github/workflows/versions.yml)
import { readFileSync, writeFileSync } from 'node:fs';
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

const versions = {};
for (const repo of [...new Set(PROJECTS.map(p => p.repo).filter(Boolean))].sort()) {
  const res = await fetch(`https://api.github.com/repos/rynnn10/${repo}/releases/latest`, { headers });
  if (res.status === 404) continue;   // no release, or a private repo
  if (!res.ok) throw new Error(`${repo}: GitHub menjawab ${res.status}`);   // keep the old file
  const { tag_name: tag, published_at: date, assets, body, html_url: url } = await res.json();
  if (!/^[\w.-]{1,30}$/.test(tag)) continue;
  const shot = assets.find(a => /^tampilan\.(jpe?g|png|webp)$/i.test(a.name));
  // several APKs in one release: size of the universal one (else the biggest), downloads of all
  const apks = assets.filter(a => /\.apk$/i.test(a.name)).sort((a, b) => b.size - a.size);
  const apk = apks.find(a => /universal/i.test(a.name)) || apks[0];
  const notes = plain(body);
  versions[repo] = {
    tag, date,
    ...(shot && { img: `https://github.com/rynnn10/${repo}/releases/latest/download/${shot.name}?v=${encodeURIComponent(tag)}` }),
    ...(notes && { notes }),
    ...(apk && { apkSize: apk.size, downloads: apks.reduce((sum, a) => sum + a.download_count, 0) }),
    ...(String(url).startsWith('https://github.com/') && { releaseUrl: url }),
  };
}
writeFileSync(OUT, `// Dibuat otomatis oleh scripts/sync-versions.mjs. Jangan diedit.\nconst VERSIONS = ${JSON.stringify(versions, null, 2)};\n`);
console.log(`${Object.keys(versions).length} project berversi`);
