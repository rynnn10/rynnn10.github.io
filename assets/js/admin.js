// Panel admin (/#admin): status tiap project, disimpan ke repo dengan token GitHub milik pemilik.
// Hak tulis diperiksa oleh GitHub, bukan oleh situs ini. Token hanya ada di memori halaman, tidak disimpan,
// karena semua halaman di rynnn10.github.io berbagi localStorage.
(() => {
  'use strict';
  const REPO = 'https://api.github.com/repos/rynnn10/rynnn10.github.io';
  const FILE = `${REPO}/contents/assets/js/status.js`;
  const CHOICES = [['', 'Tampil'], ['dev', 'Pengembangan'], ['hidden', 'Sembunyikan']];

  const dialog = document.createElement('dialog');
  dialog.className = 'admin notranslate';
  dialog.dir = 'ltr';
  dialog.setAttribute('aria-label', 'Admin project');
  dialog.innerHTML = `
    <header><h3 class="h3">Admin project</h3><button type="button" class="toast-close" data-admin-close aria-label="Tutup">×</button></header>
    <form data-admin-login>
      <p>Masukkan token GitHub (fine-grained, hanya repo ini, izin <b>Contents: Read and write</b>). Token tidak disimpan.</p>
      <input type="text" name="username" autocomplete="username" value="rynnn10" hidden>
      <input type="password" class="form-input" name="token" autocomplete="current-password" placeholder="Token GitHub" required>
      <button class="form-btn">Masuk</button>
    </form>
    <div data-admin-panel hidden>
      <input type="search" class="form-input" data-admin-search placeholder="Cari project" aria-label="Cari project">
      <ul data-admin-list></ul>
      <button type="button" class="form-btn" data-admin-save>Simpan &amp; terbitkan</button>
    </div>
    <p data-admin-note role="status"></p>`;
  document.body.append(dialog);

  const $ = s => dialog.querySelector(s);
  const note = text => { $('[data-admin-note]').textContent = text; };
  let token = '';
  const gh = async (url, init) => {
    const res = await fetch(url, { ...init, cache: 'no-store', headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(res.status === 401 ? 'Token ditolak.' : `GitHub menjawab ${res.status}.`);
    return res.json();
  };

  // what the repo holds now, which may be newer than what this page loaded
  const current = async () => {
    const file = await gh(`${FILE}?ref=main`);
    const json = atob(file.content.replace(/\s/g, '')).match(/const PROJECT_STATUS = (\{[\s\S]*?\});/);
    return { sha: file.sha, status: json ? JSON.parse(json[1]) : {} };
  };

  const render = status => {
    $('[data-admin-list]').innerHTML = ALL_PROJECTS.map(p => `
      <li><fieldset><legend>${escapeHtml(p.title)} <small>${catLabel[p.cat]}</small></legend>${CHOICES.map(([value, label]) =>
        `<label><input type="radio" name="s-${p.id}" value="${value}"${(status[p.id] || '') === value ? ' checked' : ''}><span>${label}</span></label>`).join('')}</fieldset></li>`).join('');
  };

  $('[data-admin-login]').addEventListener('submit', async e => {
    e.preventDefault();
    token = e.target.token.value.trim();
    note('Memeriksa…');
    try {
      if (!(await gh(REPO)).permissions?.push) throw new Error('Token ini tidak punya izin menulis ke repo.');
      render((await current()).status);
      e.target.reset();
      e.target.hidden = true;
      $('[data-admin-panel]').hidden = false;
      note('');
      try { localStorage.setItem('skipgc', 't'); } catch { /* storage blocked */ }   // the owner's device is not counted
    } catch (error) { token = ''; note(error.message); }
  });

  $('[data-admin-search]').addEventListener('input', e => {
    const words = e.target.value.toLowerCase();
    dialog.querySelectorAll('[data-admin-list] li').forEach(li => { li.hidden = !li.querySelector('legend').textContent.toLowerCase().includes(words); });
  });

  $('[data-admin-save]').addEventListener('click', async e => {
    e.target.disabled = true;
    note('Menyimpan…');
    try {
      const status = Object.fromEntries(ALL_PROJECTS.map(p => [p.id, $(`input[name="s-${p.id}"]:checked`).value]).filter(([, value]) => value));
      const { sha } = await current();
      const text = `// Status project, diatur lewat /#admin. 'dev' = Dalam Pengembangan, 'hidden' = tidak ditampilkan. Tidak tercantum = tampil.\nconst PROJECT_STATUS = ${JSON.stringify(status, null, 2)};\n`;
      await gh(FILE, { method: 'PUT', body: JSON.stringify({ message: 'chore: update project status', content: btoa(text), sha, branch: 'main' }) });
      note('Tersimpan. Terbit dalam 1–3 menit, lalu muat ulang halaman.');
    } catch (error) { note(error.message); }
    e.target.disabled = false;
  });

  $('[data-admin-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (location.hash === '#admin') location.hash = 'about'; });
  const open = () => { if (location.hash === '#admin' && !dialog.open) dialog.showModal(); };
  window.addEventListener('hashchange', open);
  open();
})();
