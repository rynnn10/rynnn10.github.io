// Command palette (Ctrl/Cmd+K) and shortcut list (?). Loaded after journey.js; wrapped so no names leak.
'use strict';

(() => {
  const box = $('#palette');
  const help = $('#shortcuts');
  const input = $('[data-palette-input]');
  const list = $('[data-palette-list]');
  let items = [], shown = [], at = 0;

  const click = selector => () => $(selector).click();
  const go = hash => () => { location.hash = hash; };

  // built on every opening, so theme and animation labels match the current state
  const commands = () => {
    // resume and journey are not in the menu, but stay searchable
    const pages = [['about', 'Beranda'], ['resume', 'Resume'], ['project', 'Project'], ['journey', 'Perjalanan'], ['contact', 'Kontak']]
      .map(([hash, label]) => [t(label), go(hash)]);
    const light = root.dataset.theme === 'light';
    return [
      ...(favs.size ? [[`${t('Tersimpan')} (${favs.size})`, go('project?fav=1')]] : []),
      ...pages,
      [t('Catatan Rilis'), go('changelog')],
      [t('Statistik Etalase'), click('[data-stats-open]')],
      [t('Katalog project (halaman statis)'), () => { location.href = lang === 'id' ? 'p/' : 'en/p/'; }],
      [t(light ? 'Ganti ke tema gelap' : 'Ganti ke tema terang'), click(`[data-theme-btn="${light ? 'dark' : 'light'}"]`)],
      ...[...$$('[data-accent-btn]')].map(b => [`${t('Warna aksen')}: ${b.getAttribute('aria-label')}`, () => b.click()]),
      [t(motion ? 'Matikan animasi' : 'Nyalakan animasi'), click(`[data-motion-btn="${motion ? 'off' : 'on'}"]`)],
      ...LANGUAGES.map(([code, name]) => [`${t('Bahasa')}: ${name}`, () => {
        const select = $('#lang');
        select.value = code;
        select.dispatchEvent(new Event('change'));
      }]),
      [t('Unduh CV'), click('a[data-event="cv"]')],
      [t('Salin Email'), click('[data-copy-email]')],
      [t('Lihat daftar favorit'), () => {
        location.hash = 'project';
        const chip = $('[data-chip="fav"]');
        if (chip.getAttribute('aria-pressed') !== 'true') chip.click();
      }],
      [t('Pintasan keyboard'), () => help.showModal()],
      ...PROJECTS.map(p => [p.title, go(`project/${p.id}`), `${catLabel[p.cat]} ${p.tech}`, p.previewOnly ? t('Preview') : catLabel[p.cat]]),
    ];
  };

  const mark = () => {
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === at));
    const current = list.children[at];
    if (current) input.setAttribute('aria-activedescendant', current.id);
    else input.removeAttribute('aria-activedescendant');
    current?.scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = items.filter(([label, , extra = '']) => words.every(w => `${label} ${extra}`.toLowerCase().includes(w)));
    // with nothing typed, what was opened last comes first
    const recent = words.length ? [] : recentIds().map(id => PROJECTS.find(p => p.id === id));
    if (recent.length) {
      shown = [
        ...recent.map(p => [p.title, go(`project/${p.id}`), '', t('Terakhir dilihat')]),
        [t('Hapus riwayat'), () => { try { localStorage.removeItem('recent-projects'); } catch { /* nothing kept */ } }],
        ...shown,
      ];
    }
    list.innerHTML = shown.map(([label, , , note], i) => `<li role="option" id="palette-${i}" data-at="${i}" class="notranslate"><span>${escapeHtml(label)}</span>${note ? `<small>${escapeHtml(note)}</small>` : ''}</li>`).join('');
    $('[data-palette-empty]').hidden = shown.length > 0;
    at = 0;
    mark();
  };

  const open = () => {
    if (box.open) return;
    items = commands();
    input.value = '';
    box.showModal();   // traps focus and gives it back on close
    if (view) fit();
    render();
  };

  const run = i => {
    const action = shown[i]?.[1];
    if (!action) return;
    $$('dialog[open]').forEach(d => d.close());
    setTimeout(action, 60);   // let the close handlers of those dialogs finish first
  };

  // the on-screen keyboard shrinks only the visual viewport: keep the box above it
  const view = window.visualViewport;
  const fit = () => {
    const phone = box.open && matchMedia('(max-width: 768px)').matches;
    box.style.marginTop = phone ? `${view.offsetTop + 8}px` : '';
    box.style.maxHeight = phone ? `${view.height - 16}px` : '';
  };
  view?.addEventListener('resize', fit);
  view?.addEventListener('scroll', fit);
  box.addEventListener('close', fit);

  input.addEventListener('input', render);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      at = (at + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % (shown.length || 1);
      mark();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(at);
    }
  });
  list.addEventListener('click', e => {
    const li = e.target.closest('[data-at]');
    if (li) run(Number(li.dataset.at));
  });
  [box, help].forEach(d => d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
  }));
  $$('[data-palette-open]').forEach(b => b.addEventListener('click', open));

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (box.open) box.close(); else open();
      return;
    }
    if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || $('dialog[open]')) return;
    e.preventDefault();
    help.showModal();
  });
})();
