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

const versions = {};
for (const repo of [...new Set(PROJECTS.map(p => p.repo).filter(Boolean))].sort()) {
  const res = await fetch(`https://api.github.com/repos/rynnn10/${repo}/releases/latest`, { headers });
  if (res.status === 404) continue;   // no release, or a private repo
  if (!res.ok) throw new Error(`${repo}: GitHub menjawab ${res.status}`);   // keep the old file
  const { tag_name: tag, published_at: date, assets } = await res.json();
  if (!/^[\w.-]{1,30}$/.test(tag)) continue;
  const shot = assets.find(a => /^tampilan\.(jpe?g|png|webp)$/i.test(a.name));
  versions[repo] = { tag, date, ...(shot && { img: `https://github.com/rynnn10/${repo}/releases/latest/download/${shot.name}?v=${encodeURIComponent(tag)}` }) };
}
writeFileSync(OUT, `// Dibuat otomatis oleh scripts/sync-versions.mjs. Jangan diedit.\nconst VERSIONS = ${JSON.stringify(versions, null, 2)};\n`);
console.log(`${Object.keys(versions).length} project berversi`);
