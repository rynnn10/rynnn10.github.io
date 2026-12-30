'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => root.querySelectorAll(sel);
const root = document.documentElement;
const motion = root.dataset.motion === 'on';


// a soft cross-fade around a change; straight away when animation is off or unsupported
const runViewTransition = fn => {
  if (!motion || !document.startViewTransition) return fn();
  const transition = document.startViewTransition(fn);
  transition.ready.catch(() => {});      // skipped when another one starts
  transition.finished.catch(() => {});
};


/* ---------- settings: theme, animation, language ---------- */

const saveSetting = (key, value) => {
  try {
    const s = JSON.parse(localStorage.getItem('settings')) || {};
    s[key] = value;
    localStorage.setItem('settings', JSON.stringify(s));
  } catch { /* storage blocked: setting just is not remembered */ }
};

const markSettings = () => {
  $$('[data-theme-btn]').forEach(b => b.classList.toggle('active', b.dataset.themeBtn === root.dataset.theme));
  $$('[data-motion-btn]').forEach(b => b.classList.toggle('active', b.dataset.motionBtn === root.dataset.motion));
  $$('[data-style-btn]').forEach(b => b.classList.toggle('active', b.dataset.styleBtn === (root.dataset.style || 'standar')));
  $$('[data-accent-btn]').forEach(b => {
    const on = b.dataset.accentBtn === (root.dataset.accent || 'gold');
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on);
  });
};

// cartoon themes are light ones; their fonts are fetched only when one is picked
const styleFonts = { retro: 'Fredoka:wght@600', ghibli: 'Fraunces:wght@600', shonen: 'Bangers' };
const loadStyleFonts = () => {
  const family = styleFonts[root.dataset.style];
  if (!family || $(`link[data-font="${root.dataset.style}"]`)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${family}&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap` });
  link.dataset.font = root.dataset.style;
  document.head.append(link);
};
const savedTheme = () => { try { return JSON.parse(localStorage.getItem('settings')).theme; } catch { return null; } };
const setStyle = name => {
  const styled = name in styleFonts;
  if (styled) root.dataset.style = name; else delete root.dataset.style;
  saveSetting('style', name);
  // the saved dark/light choice comes back with Standar
  root.dataset.theme = styled ? 'light' : savedTheme() || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  loadStyleFonts();
};

const setTheme = value => {
  if (value === 'dark') { delete root.dataset.style; saveSetting('style', 'standar'); }
  root.dataset.theme = value;
  saveSetting('theme', value);
  $('meta[name="theme-color"]').content = value === 'light' ? '#e6e9ef' : '#121212';
  markSettings();
  readAccent();
};
const setAccent = value => {
  root.dataset.accent = value;
  saveSetting('accent', value);
  markSettings();
  readAccent();
};

let accent = '';
const readAccent = () => { accent = getComputedStyle(root).getPropertyValue('--orange-yellow-crayola').trim(); };

$$('[data-theme-btn]').forEach(btn => btn.addEventListener('click', () => runViewTransition(() => setTheme(btn.dataset.themeBtn))));
$$('[data-accent-btn]').forEach(btn => btn.addEventListener('click', () => runViewTransition(() => setAccent(btn.dataset.accentBtn))));

$$('[data-style-btn]').forEach(btn => btn.addEventListener('click', () => runViewTransition(() => {
  setStyle(btn.dataset.styleBtn);
  markSettings();
})));

$$('[data-motion-btn]').forEach(btn => btn.addEventListener('click', () => {
  saveSetting('motion', btn.dataset.motionBtn);
  location.reload();
}));
loadStyleFonts();
markSettings();
readAccent();

// language: Indonesian is the source text, translations live in i18n.js
const lang = root.lang;
const column = LANGUAGES.findIndex(([code]) => code === lang);
const dict = new Map(I18N.map(row => [row[0], row[column]]));
const t = text => dict.get(text) || text;

const translate = el => {
  if (lang === 'id') return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const text = node.nodeValue.replace(/\s+/g, ' ').trim();
    if (dict.has(text)) node.nodeValue = dict.get(text);
  }
  el.querySelectorAll('[placeholder], [aria-label], [title], [alt]').forEach(e => {
    ['placeholder', 'aria-label', 'title', 'alt'].forEach(name => {
      if (dict.has(e.getAttribute(name))) e.setAttribute(name, dict.get(e.getAttribute(name)));
    });
  });
};

const langSelect = $('#lang');
langSelect.innerHTML = LANGUAGES.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
langSelect.value = lang;
langSelect.addEventListener('change', () => {
  saveSetting('lang', langSelect.value);
  const url = new URL(location.href);
  url.searchParams.delete('lang');   // the choice in the panel beats the link
  history.replaceState(null, '', url);
  location.reload();
});


/* ---------- projects ---------- */

const catLabel = { game: 'Game', aplikasi: 'Aplikasi', web: 'Web', iot: 'IoT' };

const escapeHtml = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// drawn inline, so a missing image never depends on a CDN
const catArt = {
  game: '<rect x="5" y="14" width="38" height="21" rx="10"/><path d="M15 20v9M10.500 24.500h9M31 22h.01M36 28h.01"/>',
  aplikasi: '<rect x="13" y="5" width="22" height="38" rx="4"/><path d="M21 37h6"/>',
  web: '<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c9 10 9 26 0 36M24 6c-9 10-9 26 0 36"/>',
  iot: '<rect x="13" y="13" width="22" height="22" rx="3"/><path d="M19 13V6M29 13V6M19 42v-7M29 42v-7M13 19H6M13 29H6M42 19h-7M42 29h-7"/>',
};
const placeholder = cat => `<span class="project-placeholder ${cat}"><svg viewBox="0 0 48 48" aria-hidden="true">${catArt[cat] || catArt.web}</svg></span>`;

const poster = p => p.img === true ? `./assets/images/projects/${p.id}.webp` : p.img;

const deviceLabel = { mobile: 'HP', desktop: 'Komputer', keyboard: 'Keyboard', camera: 'Butuh kamera', offline: 'Bisa offline' };
const devices = p => (p.device || []).map(d => `<span>${deviceLabel[d] || escapeHtml(d)}</span>`).join('');

const media = (p, attrs) => {
  if (p.video) return `<video src="./assets/videos/${p.id}.mp4${p.release?.video ? `?v=${p.release.video}` : ''}" ${p.img ? `poster="${poster(p)}"` : ''} muted loop playsinline controlsList="nodownload noremoteplayback" disablepictureinpicture ${attrs}></video>`;
  if (p.img) return `<img src="${poster(p)}" alt="${p.title}" loading="lazy" decoding="async" data-cat="${p.cat}">`;
  return placeholder(p.cat);
};

// an image that fails to load turns into the category drawing
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.dataset.cat) e.target.outerHTML = placeholder(e.target.dataset.cat);
}, true);

// the loading shimmer stops once the picture (or the video) is there, or has failed
const ready = e => { if (e.target.matches?.('img, video')) e.target.classList.add('ready'); };
['load', 'loadeddata', 'error'].forEach(type => document.addEventListener(type, ready, true));
// pictures already cached are complete, and a video's poster fires no event of its own
const settle = box => box.querySelectorAll('img, video:not(.ready)').forEach(m => {
  if (m.tagName === 'IMG') { if (m.complete) m.classList.add('ready'); return; }
  if (!m.poster) return m.classList.add('ready');
  const poster = new Image();
  poster.onload = poster.onerror = () => m.classList.add('ready');
  poster.src = m.poster;
});

// when an unfinished project was last worked on: the written date, or a newer one of its public repository
const devTime = p => Math.max(Date.parse(p.devDate) || 0, Date.parse(p.updated) || 0);
const devInfo = p => p.dev && devTime(p) ? `<div class="dev-info" data-dev="${p.id}"><i aria-hidden="true"></i><span class="notranslate">${devText(p)}</span></div>` : '';
const devText = p => `${t('Terakhir dikerjakan')}: ${new Date(devTime(p)).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' })}`;

// projects with a video first, order otherwise kept
const projects = [...PROJECTS].sort((a, b) => !!b.video - !!a.video);

const projectList = $('[data-project-list]');
// direct actions under each card, so nothing needs the dialog to be opened or downloaded
const playable = p => !!(p.play || p.web) && !p.previewOnly;
const actions = p => [
  [p.play && `./projects/${p.id}/index.html`, 'play-outline', p.previewOnly ? 'Lihat Preview' : 'Coba', 'play'],
  [p.link, 'open-outline', p.previewOnly ? 'Lihat Preview' : 'Buka', 'open'],
  [p.apk, 'download-outline', 'Unduh APK', 'apk'],
  [p.web, 'play-outline', 'Main di Web', 'web'],
].filter(([href]) => href).map(([href, icon, label, event]) =>
  `<a${event === 'apk' && p.web ? ' class="best"' : ''} href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" data-event="${event}/${escapeHtml(p.id)}"><svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#${icon}"></use></svg><span>${label}</span></a>`).join('') + (p.web && p.apk ? '<small class="app-tip">Disarankan main di aplikasi: lebih lancar.</small>' : '');

// bookmarked projects, kept in this browser only
let favs = new Set();
try { favs = new Set((JSON.parse(localStorage.getItem('favorites')) || []).filter(id => PROJECTS.some(p => p.id === id))); } catch { /* storage blocked or damaged */ }

// "12,4 MB · 120 unduhan" of the newest release; empty parts are left out
const apkMeta = p => {
  const { apkSize: size, downloads } = p.apk && p.release || {};
  const number = n => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n);
  return [size > 0 && `${number(size / 1048576)} MB`, downloads > 0 && `${number(downloads)} ${t('unduhan')}`].filter(Boolean).join(' · ');
};
const releaseTime = p => Date.parse(p.release?.date) || 0;
// "Baru": released in the last 14 days. "Populer": the most downloaded APK, only while at most two share the top.
const isFresh = p => releaseTime(p) > 0 && Date.now() - releaseTime(p) < 14 * 864e5 && releaseTime(p) - Date.now() < 864e5;
const downloadsOf = p => !p.dev && p.apk && p.release?.downloads || 0;
const topDownloads = Math.max(0, ...PROJECTS.map(downloadsOf));
const popular = new Set(topDownloads && PROJECTS.filter(p => downloadsOf(p) === topDownloads).length <= 2
  ? PROJECTS.filter(p => downloadsOf(p) === topDownloads).map(p => p.id) : []);
const stageLabel = { konsep: 'Konsep', alpha: 'Alpha', beta: 'Beta' };
const tags = p => [
  isFresh(p) && '<span class="tag tag-new">Baru</span>',
  popular.has(p.id) && '<span class="tag tag-hot">Populer</span>',
  p.dev && stageLabel[p.stage] && `<span class="tag tag-stage">${stageLabel[p.stage]}</span>`,
].filter(Boolean).join('');
// the app's own launcher icon, read from its latest APK by sync-versions.mjs
const appIcon = p => p.release?.icon ? `<img class="app-icon" src="${p.release.icon}" alt="">` : '';
const versionTag = p => p.version ? `<span class="version notranslate">${escapeHtml(p.version)}</span>` : '';
const card = (p, i) => `
  <li class="project-item active${p.archived ? ' archived' : ''}" data-filter-item data-category="${p.cat}">
    <button class="project-card" data-project="${i}">
      <figure class="project-img">
        <div class="project-item-icon-box"><svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#eye-outline"></use></svg></div>
        ${media(p, 'preload="none"')}
        ${p.video ? '<span class="project-badge video-badge">▶ Video</span>' : ''}
        ${p.previewOnly ? '<span class="project-badge play-badge preview-badge">Preview</span>' : ''}
        ${playable(p) ? '<span class="project-badge play-badge">Bisa dicoba</span>' : ''}
        ${p.dev && !p.previewOnly ? '<span class="project-badge play-badge">Dalam Pengembangan</span>' : ''}
      </figure>
      <h3 class="project-title notranslate">${appIcon(p)}${p.title}</h3>
      <p class="project-category"><span>${catLabel[p.cat]}</span>${versionTag(p)}${tags(p)}</p>
      <p class="project-tech notranslate">${p.tech.split(',').slice(0, 3).join(', ')}</p>
      ${p.previewOnly ? '<p class="card-status"><span class="preview-chip">Preview</span></p>' : ''}
      ${p.dev && p.previewOnly ? '<p class="device-tags"><span>Dalam Pengembangan</span></p>' : ''}
      ${p.archived ? '<p class="device-tags"><span>Arsip</span></p>' : ''}
      ${p.device ? `<p class="device-tags">${devices(p)}</p>` : ''}
      ${devInfo(p)}
    </button>
    <div class="card-actions">${actions(p)}<button type="button" class="fav-btn" data-fav="${p.id}" aria-pressed="false" aria-label="Favorit" title="Favorit"><svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#bookmark-outline"></use></svg></button></div>
  </li>`;
projectList.innerHTML = projects.map(card).join('');

// the greeting character also stands beside the heading of every other tab
$$('article[data-page]:not([data-page="about"]) > header').forEach(header => header.append($('.avatar').cloneNode(true)));

// the first page shows the strongest work right away
// finished projects: the chosen order first, then the newest release; the latest release gets the big card
const finished = PROJECTS.filter(p => !p.dev).sort((a, b) => (a.featured || 99) - (b.featured || 99) || releaseTime(b) - releaseTime(a));
const latest = finished.reduce((top, p) => releaseTime(p) > releaseTime(top) ? p : top, finished[0]);
const shelves = {
  spot: latest ? [latest] : [],
  best: finished.filter(p => p !== latest),
  apk: PROJECTS.filter(p => p.apk),
  play: PROJECTS.filter(playable),
  dev: PROJECTS.filter(p => p.dev).sort((a, b) => devTime(b) - devTime(a)),
};
// a shortcut that would lead to an empty list is not offered
['apk', 'play'].forEach(chip => { $(`.hero a[href="#project?chip=${chip}"]`).hidden = !shelves[chip].length; });
$$('[data-shelf]').forEach(list => {
  const items = shelves[list.dataset.shelf];
  list.closest('section').hidden = !(list.dataset.shelf === 'best' ? finished : items).length;
  list.innerHTML = items.map(p => `
  <li>
    <button type="button" class="pick" data-open="${p.id}">
      <span class="pick-media">${media(p, 'preload="none"')}</span>
      ${list.dataset.shelf === 'spot' && isFresh(p) ? '<span class="burst">Baru!</span>' : ''}
      <span class="pick-title notranslate">${appIcon(p)}${p.title}</span>
      <span class="pick-meta"><span>${catLabel[p.cat]}</span>${versionTag(p)}${tags(p)}${p.previewOnly ? '<span class="preview-chip">Preview</span>' : ''}</span>
    </button>
    ${devInfo(p)}
    <div class="card-actions">${actions(p)}</div>
  </li>`).join('');
});

// the development shelf opens with four cards
const devList = $('[data-shelf="dev"]'), devMore = $('[data-dev-more]');
devMore.hidden = shelves.dev.length <= 4;
devMore.addEventListener('click', () => {
  const all = devList.classList.toggle('all');
  devMore.setAttribute('aria-expanded', all);
  devMore.textContent = t(all ? 'Lebih Sedikit' : 'Lihat Semua');
});

// the character says something that fits the tab it stands on
const sayings = { about: 'Hai!', project: 'Ayo main!', resume: 'Kenalan, yuk!', journey: 'Ini ceritaku!', contact: 'Kirim pesan!' };
const speak = name => {
  const box = $(`article[data-page="${name}"] .avatar`)?.parentElement;
  if (!box || !sayings[name]) return;
  const bubble = $('.say-bubble', box) || box.appendChild(Object.assign(document.createElement('span'), { className: 'say-bubble notranslate' }));
  bubble.textContent = t(sayings[name]);
  bubble.classList.add('show');
  clearTimeout(bubble.timer);
  bubble.timer = setTimeout(() => bubble.classList.remove('show'), 3500);
};

// the release notes button names the newest release
const newest = PROJECTS.filter(p => p.release).sort((a, b) => releaseTime(b) - releaseTime(a))[0];
if (newest) $('[data-log-latest]').textContent = `${newest.title} ${newest.release.tag}`;

// a short opening with the character, once per visit, only when the home page is opened
let seenSplash = true;
try { seenSplash = sessionStorage.getItem('splash'); sessionStorage.setItem('splash', '1'); } catch { /* private mode */ }
if (!seenSplash && root.dataset.motion === 'on' && ['', '#about'].includes(location.hash)) {
  const splash = Object.assign(document.createElement('div'), { className: 'splash notranslate' });
  splash.setAttribute('aria-hidden', 'true');
  splash.append($('.avatar').cloneNode(true), Object.assign(document.createElement('b'), { textContent: 'RIYAN' }));
  document.body.append(splash);
  setTimeout(() => splash.remove(), 1600);
}

// the greeting character answers a tap
document.addEventListener('click', e => {
  const character = e.target.closest?.('.avatar');
  if (!character || character.classList.contains('hop')) return;
  character.classList.add('hop');
  speak(character.closest('[data-page]').dataset.page);
  setTimeout(() => character.classList.remove('hop'), 1400);
});

settle(document);
$('.install-steps').hidden = !shelves.apk.length;

// preview videos play only while on screen, and never by themselves when the visitor saves data
const autoplay = motion && !navigator.connection?.saveData;
if (autoplay) {
  const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }), { threshold: 0.6, rootMargin: matchMedia('(max-width: 579px)').matches ? '-15% 0px' : '0px' });
  // on a phone the home cards play too, as each one comes to the middle of the screen
  $$(matchMedia('(max-width: 579px)').matches ? '.projects video, [data-shelf] video' : '.projects video').forEach(v => watcher.observe(v));
}

const dialog = $('[data-project-dialog]');

// GoatCounter: every page and project opened is its own view (does nothing when blocked)
let counted = location.hash;
const track = () => {
  if (location.hash === counted) return;
  counted = location.hash;
  window.goatcounter?.count?.();
};

// custom events; silently nothing when the counter is blocked or not loaded yet
const trackEvent = (path, title) => {
  if (window.goatcounter && typeof window.goatcounter.count === 'function') window.goatcounter.count({ path, title, event: true });
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-event]');
  if (el) trackEvent(`/event/${el.dataset.event}`, el.dataset.event);
});

// gallery: only for projects with extra images, otherwise the single media as before
let slides = [], slide = 0;
const mediaBox = $('[data-dialog-media]');
const thumbs = $('[data-dialog-thumbs]');
new MutationObserver(() => settle(mediaBox)).observe(mediaBox, { childList: true, subtree: true });
const showSlide = n => {
  if (!slides.length) return;
  slide = (n + slides.length) % slides.length;
  $('.slide', mediaBox).innerHTML = slides[slide];
  [...thumbs.children].forEach((b, i) => b.setAttribute('aria-current', i === slide));
};
const showMedia = p => {
  const main = media(p, `controls preload="none" ${autoplay ? 'autoplay' : ''}`);
  slides = [];
  thumbs.hidden = !p.gallery?.length;
  thumbs.innerHTML = '';
  if (!p.gallery?.length) { mediaBox.innerHTML = main; return; }

  slides = [main, ...p.gallery.map((src, i) => `<img src="${src}" alt="${p.title} ${i + 2}" decoding="async" data-cat="${p.cat}">`)];
  mediaBox.innerHTML = `<div class="slide"></div>
    <button type="button" class="slide-btn prev" data-step="-1" aria-label="Gambar sebelumnya">‹</button>
    <button type="button" class="slide-btn next" data-step="1" aria-label="Gambar berikutnya">›</button>`;
  thumbs.innerHTML = [p.img && poster(p), ...p.gallery].map((src, i) =>
    `<button type="button" data-slide="${i}" aria-label="${t('Gambar')} ${i + 1}">${src ? `<img src="${src}" alt="" loading="lazy">` : i + 1}</button>`).join('');
  showSlide(0);
};
const forward = () => root.dir === 'rtl' ? -1 : 1;
mediaBox.addEventListener('click', e => {
  const btn = e.target.closest('[data-step]');
  if (btn) showSlide(slide + Number(btn.dataset.step));
});
thumbs.addEventListener('click', e => {
  const btn = e.target.closest('[data-slide]');
  if (btn) showSlide(Number(btn.dataset.slide));
});
// Ringkasan | Changelog, offered only when the newest release has something to show
const tabs = [...$$('[data-tab]', dialog)];
const showTab = name => {
  tabs.forEach(tab => {
    const on = tab.dataset.tab === name;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    $(`#${tab.getAttribute('aria-controls')}`).hidden = !on;
  });
  if (name === 'log') fillReleases(shared);
};
tabs.forEach(tab => {
  tab.addEventListener('click', () => showTab(tab.dataset.tab));
  tab.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const other = tabs[1 - tabs.indexOf(tab)];
    showTab(other.dataset.tab);
    other.focus();
  });
});
// releases of the last versions; fetched only when someone looks, else the newest one is all there is
let historyRequest;
const releaseHistory = () => historyRequest ||= fetch('./assets/js/changelog.json')
  .then(res => res.ok ? res.json() : {}).catch(() => ({}));
const releasesOf = (p, all) => Array.isArray(all[p.repo]) && all[p.repo].length ? all[p.repo] : p.release ? [p.release] : [];

// built node by node: release text is never read as markup
const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
const releaseItem = (p, r, withName) => {
  const li = element('li', 'release', '');
  if (withName) {
    const name = element('a', 'release-name notranslate', p.title);
    name.href = `#project/${p.id}`;
    if (p.release?.icon) name.prepend(Object.assign(element('img', 'app-icon', ''), { src: p.release.icon, alt: '' }));
    li.append(name);
  }
  const date = Date.parse(r.date) ? new Date(r.date).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const meta = element('p', 'release-meta notranslate', [r.tag, date, apkMeta({ apk: p.apk, release: r })].filter(Boolean).join(' · '));
  meta.dir = 'auto';
  const notes = element('p', 'release-notes notranslate', r.notes || t('Catatan rilis belum tersedia.'));
  notes.dir = 'auto';
  li.append(meta, notes);
  return li;
};

// a long note shows three lines until "Selengkapnya" is pressed
const clampNotes = list => list.querySelectorAll('.release-notes').forEach(notes => {
  notes.classList.add('clamp');
  if (notes.scrollHeight <= notes.clientHeight + 2) return;
  const more = element('button', 'note-more', t('Selengkapnya'));
  more.type = 'button';
  more.setAttribute('aria-expanded', 'false');
  more.addEventListener('click', () => {
    const open = !notes.classList.toggle('clamp');
    more.setAttribute('aria-expanded', open);
    more.textContent = t(open ? 'Lebih Sedikit' : 'Selengkapnya');
  });
  notes.after(more);
});

let releaseShown;
const fillReleases = async p => {
  releaseShown = p;
  const all = await releaseHistory();
  if (releaseShown !== p) return;
  $('[data-dialog-notes]').replaceChildren(...releasesOf(p, all).map(r => releaseItem(p, r)));
  clampNotes($('[data-dialog-notes]'));
};
const showRelease = p => {
  $('[data-dialog-tabs]').hidden = !p.release?.notes && !p.release?.releaseUrl;
  releaseShown = null;
  $('[data-dialog-notes]').replaceChildren();
  showTab('summary');
};

dialog.addEventListener('keydown', e => {
  if (e.target.matches('video, input, textarea, select, [data-tab]')) return;   // arrows mean something else there
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const step = (e.key === 'ArrowRight' ? 1 : -1) * forward();
  if (slides.length && !e.shiftKey) showSlide(slide + step);
  else stepProject(step);
});
let slideStart = null;
mediaBox.addEventListener('pointerdown', e => { slideStart = e.clientX; });
mediaBox.addEventListener('pointerup', e => {
  const dx = e.clientX - slideStart;
  if (slideStart !== null && Math.abs(dx) > 40) showSlide(slide + (dx < 0 ? forward() : -forward()));
  slideStart = null;
});

const PREVIEW_NOTE = 'Hanya preview tampilan — tidak terhubung ke perangkat IoT asli dan tidak menjalankan kontrol live.';

// the static page has its own preview card, so that is the link worth sharing
let shared;
$('[data-dialog-share]').addEventListener('click', () => {
  const url = shared.auto ? location.href : new URL(`p/${shared.id}/`, location.href.split(/[?#]/)[0]).href;
  navigator.share({ title: shared.title, url }).catch(() => { /* closed by the visitor */ });
});

// the next three of the same category, the same walk the static pages use
const relatedTo = p => {
  const same = PROJECTS.filter(x => x.cat === p.cat);
  return [1, 2, 3].map(n => same[(same.indexOf(p) + n) % same.length]).filter((x, i, list) => x && x !== p && list.indexOf(x) === i);
};
dialog.addEventListener('click', e => {
  const btn = e.target.closest('[data-related]');
  if (!btn) return;
  openProject(PROJECTS.find(p => p.id === btn.dataset.related));
  dialog.scrollTop = 0;
});

// neighbours follow what the list shows now, in the order it shows it
const stepProject = step => {
  let cards = [...$$('.project-item.active [data-project]')];
  if (!cards.some(b => projects[b.dataset.project] === shared)) cards = [...$$('[data-project]', projectList)];
  const at = cards.findIndex(b => projects[b.dataset.project] === shared);
  const next = projects[cards[(at + step + cards.length) % cards.length].dataset.project];
  runViewTransition(() => { openProject(next); dialog.scrollTop = 0; });
};
dialog.addEventListener('click', e => {
  const btn = e.target.closest('[data-step-project]');
  if (btn) stepProject(Number(btn.dataset.stepProject));
});

let zoomList = [];
$('[data-expand]').addEventListener('click', () => openPhotos(zoomList, Math.max(0, slide - (shared.img ? 0 : 1))));

const recentIds = () => {
  try { return JSON.parse(localStorage.getItem('recent-projects')).filter(id => PROJECTS.some(p => p.id === id)).slice(0, 5); } catch { return []; }
};
const remind = id => {
  try { localStorage.setItem('recent-projects', JSON.stringify([id, ...recentIds().filter(x => x !== id)].slice(0, 5))); } catch { /* not kept */ }
};

const openProject = p => {
  remind(p.id);
  showMedia(p);
  $('[data-dialog-title]').textContent = p.title;
  $('[data-dialog-title]').insertAdjacentHTML('afterbegin', appIcon(p));
  $('[data-dialog-tech]').textContent = p.tech;
  $('[data-dialog-desc]').textContent = p.desc;
  $('[data-dialog-device]').innerHTML = versionTag(p) + devices(p) + (p.dev ? '<span>Dalam Pengembangan</span>' : '');
  $('[data-dialog-specs]').hidden = !p.specs?.length;
  $('[data-dialog-specs]').innerHTML = (p.specs || []).map(x => `<dt>${escapeHtml(x.label)}</dt><dd>${escapeHtml(x.value)}</dd>`).join('');
  const near = relatedTo(p);
  $('[data-dialog-related]').hidden = !near.length;
  $('[data-dialog-related] div').innerHTML = near.map(x => `<button type="button" class="notranslate" data-related="${x.id}">${x.title}</button>`).join('');
  $('[data-dialog-preview]').hidden = !p.previewOnly;
  $('[data-dialog-preview-note]').textContent = p.previewNote || PREVIEW_NOTE;
  $('[data-dialog-play] span').textContent = p.previewOnly ? 'Lihat Preview' : 'Coba Sekarang';
  $('[data-dialog-link] span').textContent = p.previewOnly ? 'Lihat Preview' : 'Lihat Live';
  $('[data-dialog-share]').hidden = !navigator.share;
  $('[data-dialog-share]').dataset.event = `share/${p.id}`;
  shared = p;
  showRelease(p);
  $('[data-apk-meta]').textContent = apkMeta(p);
  $('[data-dialog-qr]').hidden = !p.apk || !!p.previewOnly;
  $('[data-dialog-qr]').dataset.event = `qr/${p.id}`;
  $('[data-dialog-report]').hidden = !!(p.dev || p.previewOnly) || !['game', 'aplikasi', 'web'].includes(p.cat);
  $('[data-dialog-report]').dataset.event = `report/${p.id}`;
  $('[data-dialog-donate]').hidden = p.cat !== 'game';
  $('[data-dialog-donate]').dataset.event = `donate/${p.id}`;
  paintFav($('[data-dialog-fav]'), favs.has(p.id));
  zoomList = (p.video && !p.gallery?.length ? [] : [p.img && poster(p), ...(p.gallery || [])]).filter(Boolean).map(src => ({ src, alt: p.title }));
  $('[data-expand]').hidden = !zoomList.length;
  dialog.style.setProperty('--tint', p.themeColor || 'transparent');
  $('[data-dialog-tags]').innerHTML = tags(p);
  translate($('[data-dialog-tags]'));
  $('[data-dialog-updated]').textContent = p.dev && devTime(p) ? devText(p) : p.updated ? `${t('Diperbarui')}: ${new Date(p.updated).toLocaleDateString(lang, { dateStyle: 'medium' })}` : '';

  [['play', p.play && `./projects/${p.id}/index.html`], ['web', p.web], ['apk', p.apk], ['link', p.link]].forEach(([name, href]) => {
    const a = $(`[data-dialog-${name}]`);
    a.hidden = !href;
    if (href) a.href = href;
    a.dataset.event = `${name === 'link' ? 'open' : name}/${p.id}`;
  });

  $('[data-dialog-tip]').hidden = !(p.web && p.apk);
  $('[data-dialog-apk]').classList.toggle('best', !!(p.web && p.apk));

  $('[data-dialog-copy] span').textContent = t('Salin link');
  $('[data-dialog-copy]').dataset.event = `copy/${p.id}`;
  history.replaceState(null, '', `#project/${p.id}`);
  track();
  translate(dialog);
  // focus the window itself, so no button or the video is highlighted on opening
  if (!dialog.open) { dialog.showModal(); dialog.focus({ preventScroll: true }); }
  if (autoplay) $('video', dialog)?.play().catch(() => {});
};

$$('[data-shelf]').forEach(box => box.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) runViewTransition(() => openProject(PROJECTS.find(p => p.id === btn.dataset.open)));
}));

projectList.addEventListener('click', e => {
  const btn = e.target.closest('[data-project]');
  if (btn) runViewTransition(() => openProject(projects[btn.dataset.project]));
});

$('[data-dialog-close]').addEventListener('click', () => runViewTransition(() => dialog.close()));
// a click on the backdrop targets the dialog itself, outside its box
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;   // the event can arrive late, after another project opened
  $('#qr-dialog').close();
  mediaBox.innerHTML = '';
  slides = [];
  history.replaceState(null, '', `#${$('[data-page].active').dataset.page}`);
  counted = location.hash;
});
$('[data-dialog-copy]').addEventListener('click', () => {
  navigator.clipboard.writeText(location.href).then(() => { $('[data-dialog-copy] span').textContent = t('Link disalin'); }).catch(() => {});
});


/* ---------- numbers and skills, both derived from the project list ---------- */

const skillList = $('[data-skills]');
// a skill is proven by the projects whose tech matches
const SKILLS = [
  ['HTML, CSS & JavaScript', /HTML|JavaScript|Canvas/],
  ['Android', /Android/],
  ['ESP8266 & ESP32', /ESP|WeMos/],
  ['MQTT, Telegram, Firebase & BLE', /MQTT|Telegram|Firebase|BLE|Bluetooth/],
  ['PWA', /PWA/],
  ['Tailwind CSS', /Tailwind/],
  ['React & React Native', /React/],
  ['Kotlin', /Kotlin/],
  ['Google Apps Script', /Apps Script/],
  ['Godot (GDScript)', /Godot/],
  ['AI & Computer Vision', /Computer Vision|MediaPipe/],
];
const renderNumbers = () => {
  const stats = { total: PROJECTS.length, play: PROJECTS.filter(playable).length, apk: PROJECTS.filter(p => p.apk).length };
  Object.keys(catLabel).forEach(cat => { stats[cat] = PROJECTS.filter(p => p.cat === cat).length; });
  $$('[data-stat]').forEach(el => {
    el.textContent = el.dataset.value = stats[el.dataset.stat];
    const tile = el.closest('.stat');
    if (tile) tile.hidden = !stats[el.dataset.stat];   // "0 bisa dicoba" sells nothing
  });

  const skills = SKILLS.map(([name, test]) => ({ name, list: PROJECTS.filter(p => test.test(p.tech)) }))
    .filter(s => s.list.length)
    .sort((a, b) => b.list.length - a.list.length);

  skillList.innerHTML = skills.map(s => `
    <li class="skills-item">
      <div class="title-wrapper">
        <h5 class="h5"><button type="button" class="skill-name" data-skill="${escapeHtml(s.name)}">${s.name}</button></h5>
        <data value="${s.list.length}">${s.list.length} ${t('project')}</data>
      </div>
      <div class="skill-progress-bg">
        <div class="skill-progress-fill" style="width: ${s.list.length / skills[0].list.length * 100}%;"></div>
      </div>
      <p class="skill-proof notranslate">${s.list.map(p => `<a href="#project/${p.id}">${p.title}</a>`).join('')}</p>
    </li>`).join('');
};
renderNumbers();

skillList.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) openProject(PROJECTS.find(p => p.id === btn.dataset.open));
});


/* ---------- experience and certificates (resume-data.js) ---------- */

const fill = (name, list, template) => {
  $(`[data-${name}]`).hidden = !list.length;
  $(`[data-${name.replace(/s$/, '')}-list]`).innerHTML = list.map(template).join('');
};
fill('experience', EXPERIENCE, x => `
  <li class="timeline-item">
    <h4 class="h4 timeline-item-title notranslate">${x.place}</h4>
    <span>${x.period}</span>
    ${x.role ? `<p class="timeline-text">${x.role}</p>` : ''}
    <p class="timeline-text">${x.summary}</p>
    ${x.details.map(d => `<p class="timeline-text">${d}</p>`).join('')}
  </li>`);
fill('certificates', CERTIFICATES, c => `
  <li class="timeline-item">
    <h4 class="h4 timeline-item-title notranslate">${c.title}</h4>
    <span>${[c.issuer, c.year].filter(Boolean).join(', ')}</span>
    ${c.url ? `<a class="timeline-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">Lihat sertifikat</a>` : ''}
  </li>`);


/* ---------- filters, navigation ---------- */

const filterBtns = $$('[data-filter-btn]');

const search = $('[data-search]');
let filter = 'all';

let view = 'all';
let skill = '';   // set by a skill name on Resume
const sortSelect = $('[data-sort]');
const viewBtns = $$('[data-view]');

const isPick = p => !p.archived && !!(p.featured || p.story);
const when = p => Date.parse(p.updated) || (p.year ? Date.UTC(p.year, 0) : 0);
const sorters = {
  pick: (a, b) => isPick(b) - isPick(a) || !!b.video - !!a.video,
  release: (a, b) => releaseTime(b) - releaseTime(a) || (b.year || 0) - (a.year || 0) || a.title.localeCompare(b.title),
  new: (a, b) => when(b) - when(a),
  az: (a, b) => a.title.localeCompare(b.title),
};
const projectOf = item => projects[$('[data-project]', item).dataset.project];
// move the cards themselves so keyboard order matches what is on screen
const sortCards = () => [...projectList.children]
  .sort((x, y) => {
    const a = projectOf(x), b = projectOf(y);
    return !!a.archived - !!b.archived || sorters[sortSelect.value](a, b);
  })
  .forEach(item => projectList.append(item));

// quick chips: what a project offers, plus the six most used technologies
const techsOf = p => p.tech.split(',').map(x => x.trim());
const chipTests = new Map([
  ['fav', [t('Favorit'), p => favs.has(p.id)]],
  ['play', [t('Bisa dicoba'), playable]],
  ['apk', [t('Ada APK'), p => !!p.apk]],
  ['video', [t('Ada Video'), p => !!p.video]],
  ['preview', [t('Preview IoT'), p => !!p.previewOnly]],
]);
const techCount = new Map();
PROJECTS.forEach(p => new Set(techsOf(p)).forEach(x => techCount.set(x, (techCount.get(x) || 0) + 1)));
[...techCount].sort((a, b) => b[1] - a[1]).slice(0, 6).forEach(([name]) => chipTests.set(`tech:${name}`, [name, p => techsOf(p).includes(name)]));
const chips = new Set();
const chipBox = $('[data-chips]');
chipBox.innerHTML = [...chipTests].map(([id, [label]]) => `<button type="button" class="quick-chip notranslate" data-chip="${escapeHtml(id)}" aria-pressed="false">${escapeHtml(label)}</button>`).join('');
chipBox.addEventListener('click', e => {
  const btn = e.target.closest('[data-chip]');
  if (!btn) return;
  if (!chips.delete(btn.dataset.chip)) chips.add(btn.dataset.chip);
  runViewTransition(applyFilter);
});

// a saved project is unmistakable: filled icon, solid button, and the word changes
const paintFav = (button, on) => {
  button.setAttribute('aria-pressed', on);
  button.querySelector('use').setAttribute('href', `./assets/images/icons.svg#${on ? 'bookmark' : 'bookmark-outline'}`);
  const label = button.querySelector('span');
  if (label) label.textContent = t(on ? 'Tersimpan' : 'Favorit');
};
// how many are saved, on the way to them: the Project and Cari buttons, and a shortcut on the page
const countFavs = () => {
  $$('[data-nav-link="project"], [data-palette-open]').forEach(b => {
    if (favs.size) b.dataset.favs = favs.size; else delete b.dataset.favs;
  });
  const link = $('[data-fav-link]');
  link.hidden = !favs.size;
  link.querySelector('b').textContent = favs.size;
};
const markFavs = () => {
  countFavs();
  $$('[data-fav]').forEach(b => paintFav(b, favs.has(b.dataset.fav)));
  paintFav($('[data-dialog-fav]'), favs.has(shared?.id));
  $('[data-chip="fav"]').textContent = `${t('Favorit')} (${favs.size})`;
};
// static pages in the visitor's language: Indonesian or English
const pageUrl = id => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}${lang === 'id' ? '' : 'en/'}p/${id}/`;
const favList = () => `${t('Project favorit')}:\n${PROJECTS.filter(p => favs.has(p.id)).map(p => `- ${p.title}: ${pageUrl(p.id)}`).join('\n')}`;
const toggleFav = id => {
  if (!favs.delete(id)) favs.add(id);
  // the project window covers the toast, and its own button already says it
  if (!$('dialog[open]')) showNote(t(favs.has(id) ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit'));
  try { localStorage.setItem('favorites', JSON.stringify([...favs])); } catch { /* kept until reload */ }
  markFavs();
  if (chips.has('fav')) applyFilter();
  else showShare();
  document.dispatchEvent(new Event('favs-change'));
};
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-fav], [data-dialog-fav]');
  if (btn) toggleFav(btn.dataset.fav || shared.id);
});

let layout = 'grid';
const layoutBtns = $$('[data-layout]');
const setLayout = value => {
  layout = ['list', 'duo'].includes(value) ? value : 'grid';
  projectList.classList.toggle('list', layout === 'list');
  projectList.classList.toggle('duo', layout === 'duo');   // two columns, offered on phones only
  layoutBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.layout === layout);
    b.setAttribute('aria-pressed', b.dataset.layout === layout);
  });
};
layoutBtns.forEach(b => b.addEventListener('click', () => runViewTransition(() => { setLayout(b.dataset.layout); applyFilter(); })));

// sharing: a link to the filtered list, or the favourites as text
const copyText = (text, done) => navigator.clipboard.writeText(text).then(() => showNote(t(done)), () => showNote(`${t('Salin manual')}: ${text}`));
const showShare = () => {
  const favShown = chips.has('fav') && favs.size > 0;
  $('[data-copy-link]').hidden = !activeFilters().length;
  $('[data-copy-favs]').hidden = !favShown;
  $('[data-send-favs]').hidden = !(favShown && navigator.share);
};
$('[data-copy-link]').addEventListener('click', () => copyText(filterLink(), 'Link disalin'));
$('[data-copy-favs]').addEventListener('click', () => copyText(favList(), 'Daftar favorit disalin'));
$('[data-send-favs]').addEventListener('click', () => navigator.share({ text: favList() }).catch(() => {}));

// category buttons, the search box and the view narrow the list together
// everything switched on, each with a way to switch it off
const activeFilters = () => [
  filter !== 'all' && [catLabel[filter], () => setFilter('all', true)],
  view === 'pick' && [t('Pilihan'), () => { view = 'all'; }],
  skill && [skill, () => { skill = ''; }],
  ...[...chips].map(id => [chipTests.get(id)[0], () => chips.delete(id)]),
  search.value.trim() && [`“${search.value.trim()}”`, () => { search.value = ''; }],
].filter(Boolean);
const activeBox = $('[data-active-filters]');
activeBox.addEventListener('click', e => {
  const btn = e.target.closest('[data-off]');
  if (!btn) return;
  const off = activeFilters()[btn.dataset.off][1];
  runViewTransition(() => { off(); applyFilter(); });
});

const applyFilter = () => {
  const q = search.value.trim().toLowerCase();
  const wanted = SKILLS.find(([name]) => name === skill)?.[1];
  $$('[data-chip]', chipBox).forEach(b => b.setAttribute('aria-pressed', chips.has(b.dataset.chip)));
  viewBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.view === view);
    b.setAttribute('aria-pressed', b.dataset.view === view);
  });
  $$('[data-filter-item]').forEach(item => {
    const p = projectOf(item);
    const text = `${p.title} ${p.tech} ${p.desc} ${t(p.desc)}`.toLowerCase();
    item.classList.toggle('active', (filter === 'all' || p.cat === filter) && (view === 'all' || isPick(p)) && (!wanted || wanted.test(p.tech)) && [...chips].every(id => chipTests.get(id)[1](p)) && text.includes(q));
  });
  const shown = $$('.project-item.active').length;
  $('[data-count]').textContent = t('Menampilkan {n} dari {total} project').replace('{n}', shown).replace('{total}', PROJECTS.length) + (wanted ? ` · ${skill}` : '');
  $('[data-empty]').hidden = !!shown;
  showShare();
  const on = activeFilters();
  $('[data-filter-count]').textContent = on.length ? `(${on.length})` : '';
  activeBox.hidden = !on.length;
  activeBox.innerHTML = on.map(([label], i) => `<button type="button" class="quick-chip notranslate" data-off="${i}" aria-label="${escapeHtml(t('Hapus saringan'))}: ${escapeHtml(label)}">${escapeHtml(label)} ×</button>`).join('');
  $('[data-reset]').hidden = shown > 0 && !wanted && !chips.size;
  saveList();
};
// filter and sort survive a reload within the same tab; the URL stays free for deep links
const saveList = () => {
  try { sessionStorage.setItem('project-list', JSON.stringify({ filter, view, skill, q: search.value, sort: sortSelect.value, layout, chips: [...chips] })); } catch { /* storage blocked */ }
};
// searching or choosing a category always looks through every project
search.addEventListener('input', () => { view = 'all'; skill = ''; applyFilter(); });
sortSelect.addEventListener('change', () => runViewTransition(() => { sortCards(); saveList(); }));
viewBtns.forEach(b => b.addEventListener('click', () => runViewTransition(() => {
  view = b.dataset.view;
  skill = '';
  if (view === 'pick') { search.value = ''; setFilter('all', true); }
  else applyFilter();
})));

const setFilter = (value, keepView) => {
  filter = value;
  if (!keepView) { view = 'all'; skill = ''; }
  filterBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.filterBtn === value);
    b.setAttribute('aria-pressed', b.dataset.filterBtn === value);
  });
  applyFilter();
};

const resetList = () => {
  search.value = '';
  chips.clear();
  setFilter('all');
};
$('[data-reset]').addEventListener('click', () => runViewTransition(resetList));
skillList.addEventListener('click', e => {
  const btn = e.target.closest('[data-skill]');
  if (!btn) return;
  resetList();
  skill = btn.dataset.skill;
  applyFilter();
  location.hash = 'project';
});

// read everything first: setFilter saves the current state as it runs
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem('project-list')) || {}; } catch { /* none */ }
if (sorters[saved.sort]) sortSelect.value = saved.sort;
search.value = saved.q || '';
(saved.chips || []).filter(id => chipTests.has(id)).forEach(id => chips.add(id));
setLayout(saved.layout);
if (saved.filter && saved.filter !== 'all' && $(`[data-filter-btn="${CSS.escape(saved.filter)}"]`)) setFilter(saved.filter);
view = saved.view === 'pick' ? 'pick' : 'all';
skill = saved.skill || '';
sortCards();
applyFilter();

// "/" jumps to the search box; Escape leaves it (dialogs close on Escape by themselves)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return document.activeElement?.blur?.();
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]') || $('dialog[open]')) return;
  if (!$('[data-page="project"].active')) return;
  e.preventDefault();
  search.focus();
});

filterBtns.forEach(btn => btn.addEventListener('click', () => runViewTransition(() => setFilter(btn.dataset.filterBtn))));

const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

const pill = $('.nav-pill');
const movePill = () => {
  const link = $('.navbar-link.active');
  if (!link) { pill.style.width = '0'; return; }   // resume and journey are not in the menu
  pill.style.width = `${link.offsetWidth}px`;
  pill.style.transform = `translateX(${link.offsetLeft}px)`;
};
// font loading, rotation and language change the width of the tabs
new ResizeObserver(movePill).observe($('.navbar-list'));

// speed lines sweep the screen like a manga panel change (not on the first page shown)
let shownPage;
const enterPage = name => {
  if (name === shownPage) return;
  if (shownPage && root.dataset.motion === 'on') {
    const lines = Object.assign(document.createElement('div'), { className: 'speed-lines' });
    lines.addEventListener('animationend', () => lines.remove());
    document.body.append(lines);
    setTimeout(() => lines.remove(), 900);   // a frozen animation never ends
  }
  shownPage = name;
  speak(name);
};

const showPage = name => {
  enterPage(name);
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === name));
  navLinks.forEach(l => {
    l.classList.toggle('active', l.dataset.navLink === name);
    if (l.dataset.navLink === name) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  });
  movePill();
  window.scrollTo(0, 0);
  if (name === 'contact') document.dispatchEvent(new Event('contact-open'));
};
navLinks.forEach(link => link.addEventListener('click', () => { location.hash = link.dataset.navLink; }));
$$('[data-goto]').forEach(btn => btn.addEventListener('click', () => {
  search.value = '';
  chips.clear();
  setFilter(btn.dataset.goto);
  location.hash = 'project';
}));

// the phone top bar steps aside while reading down and returns on the way up
const topbar = $('[data-topbar]');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  topbar.classList.toggle('away', scrollY > 80 && scrollY > lastScroll);
  lastScroll = scrollY;
}, { passive: true });

/* ---------- pull the project sheet down to close it (phones) ---------- */
const grip = $('[data-grip]');
let pullFrom = null;
grip.addEventListener('pointerdown', e => {
  pullFrom = e.clientY;
  grip.setPointerCapture(e.pointerId);
  dialog.style.transition = 'none';
});
grip.addEventListener('pointermove', e => {
  if (pullFrom !== null) dialog.style.translate = `0 ${Math.max(0, e.clientY - pullFrom)}px`;
});
const endPull = e => {
  if (pullFrom === null) return;
  const far = e.type === 'pointerup' && e.clientY - pullFrom > 110;
  pullFrom = null;
  dialog.style.transition = dialog.style.translate = '';
  if (far) dialog.close();
};
grip.addEventListener('pointerup', endPull);
grip.addEventListener('pointercancel', endPull);

/* ---------- a gentle word before opening a desktop-only game on a phone ---------- */
const deskWarn = $('#desk-warn');
let deskProject;
const needsDesktop = p => !!p?.device?.some(d => d === 'desktop' || d === 'keyboard') && !p.device.includes('mobile');
document.addEventListener('click', e => {
  const link = e.target.closest('a[href*="projects/"]');
  if (!link || deskWarn.contains(link) || !matchMedia('(max-width: 768px), (pointer: coarse)').matches) return;
  const id = link.getAttribute('href').match(/projects\/([^/]+)\//)?.[1];
  const p = PROJECTS.find(x => x.id === id);
  if (!needsDesktop(p)) return;
  e.preventDefault();
  deskProject = p;
  $('[data-desk-go]').href = link.href;
  deskWarn.showModal();
});
deskWarn.addEventListener('click', e => {
  if (e.target === deskWarn || e.target.closest('[data-desk-close], [data-desk-go]')) deskWarn.close();
  if (!e.target.closest('[data-desk-copy]')) return;
  const url = `${location.origin}${location.pathname}#project/${deskProject.id}`;
  deskWarn.close();
  navigator.clipboard.writeText(url).then(() => showNote(t('Link disalin')), () => showNote(`${t('Salin manual')}: ${url}`));
});
$('[data-donate-qr]').innerHTML = RiyanQR.toSvg($('[data-donate]').href, 'QR Dukung');

/* ---------- "Scan di HP": the same link as Unduh APK, as a QR code drawn here (qr.js) ---------- */
const qrDialog = $('#qr-dialog');
$('[data-dialog-qr]').addEventListener('click', () => {
  $('[data-qr-name]').textContent = [shared.title, shared.version].filter(Boolean).join(' · ');
  $('[data-qr-code]').innerHTML = RiyanQR.toSvg(shared.apk, `QR ${shared.title}`);
  $('[data-qr-url]').textContent = shared.apk.replace(/^https:\/\//, '');
  $('[data-qr-copy] span').textContent = t('Salin link APK');
  qrDialog.showModal();
});
qrDialog.addEventListener('click', e => {
  const r = qrDialog.getBoundingClientRect();
  const outside = e.target === qrDialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  if (outside || e.target.closest('[data-qr-close]')) qrDialog.close();
  // the toast sits under the open window, so the button says it too
  if (e.target.closest('[data-qr-copy]')) navigator.clipboard.writeText(shared.apk).then(
    () => { $('[data-qr-copy] span').textContent = t('Link disalin'); },
    () => { $('[data-qr-url]').textContent = `${t('Salin manual')}: ${shared.apk}`; });
});

// the route leaves the project dialog; contact.js writes the draft
$('[data-dialog-report]').addEventListener('click', () => { location.hash = `contact?report=${shared.id}`; });

const creator = $('#creator');
// going somewhere from the card closes it
$$('.creator-links a[href^="#"]').forEach(a => a.addEventListener('click', () => creator.hidePopover?.()));

/* ---------- every press answers: the control dips and sends out a ring (keyboard too) ---------- */
if (motion) document.addEventListener('click', e => {
  e.target.closest?.('button, a, summary, .chips label')?.animate(
    [{ scale: 0.94, boxShadow: `0 0 0 0 ${accent}` }, { scale: 1, boxShadow: '0 0 0 9px transparent' }],
    { duration: 380, easing: 'ease-out' });
}, true);

/* ---------- no copying or saving from the page (a deterrent, not protection) ---------- */
['contextmenu', 'copy', 'cut', 'dragstart'].forEach(type => document.addEventListener(type, e => {
  if (!e.target.closest?.('input, textarea, [data-toast]')) e.preventDefault();
}));


// the card whose preview is playing is outlined
['play', 'pause'].forEach(type => document.addEventListener(type, e => {
  e.target.closest?.('.project-item')?.classList.toggle('playing', type === 'play');
}, true));

/* ---------- numbers of the storefront, worked out from the data already on the page ---------- */
const statsDialog = $('#stats-dialog');
const number = n => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n);
// charts are drawn here as SVG; left to right in every language, like a timeline
const svg = (label, height, body) => `<svg class="chart" viewBox="0 0 320 ${height}" role="img" aria-label="${escapeHtml(label)}" direction="ltr">${body}</svg>`;
const openStats = () => {
  const ready = PROJECTS.filter(p => !p.dev);
  // one release per repository, so two cards of one app are not counted twice
  const apps = [...new Map(ready.filter(p => p.apk && p.release).map(p => [p.repo, p.release])).values()];
  const downloads = apps.reduce((sum, r) => sum + (r.downloads || 0), 0);
  const sizes = apps.map(r => r.apkSize).filter(size => size > 0);
  const tiles = [
    ['Sudah jadi', ready.length],
    ['Unduhan rilis terbaru', downloads],
    ['Rata-rata ukuran APK', sizes.length ? `${number(sizes.reduce((a, b) => a + b, 0) / sizes.length / 1048576)} MB` : 0],
  ].filter(([, value]) => value);
  const cats = ['game', 'aplikasi', 'web', 'iot'].map(cat => [cat, PROJECTS.filter(p => p.cat === cat).length]).filter(([, n]) => n);
  const newest = PROJECTS.filter(releaseTime).sort((a, b) => releaseTime(b) - releaseTime(a))[0];
  const synced = typeof SYNCED_AT === 'string' && Date.parse(SYNCED_AT) ? new Date(SYNCED_AT).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const ranked = [...new Map(ready.filter(p => p.apk && p.release?.downloads > 0).map(p => [p.repo, p])).values()]
    .sort((a, b) => b.release.downloads - a.release.downloads).slice(0, 6);
  const top = ranked[0]?.release.downloads;
  const ranking = ranked.length ? `<h3 class="h5">${t('Peringkat unduhan APK')}</h3><p class="chart-note">${t('Cakupan: rilis terbaru')}</p>${svg(t('Peringkat unduhan APK'), ranked.length * 24, ranked.map((p, i) => `
    <text x="0" y="${i * 24 + 16}">${escapeHtml(p.title.slice(0, 16))}</text>
    <rect x="112" y="${i * 24 + 7}" width="${p.release.downloads / top * 176}" height="10" rx="5"/>
    <text x="320" y="${i * 24 + 16}" text-anchor="end">${number(p.release.downloads)}</text>`).join(''))}` : '';
  $('[data-stats]').innerHTML = `
    <ul class="stats-tiles">${tiles.map(([label, value]) => `<li><strong>${typeof value === 'number' ? number(value) : value}</strong><span>${t(label)}</span></li>`).join('')}</ul>
    <h3 class="h5">${t('Per kategori')}</h3>
    <ul class="stats-bars">${cats.map(([cat, n]) => `<li><span>${t(catLabel[cat])}</span><i style="--w: ${n / Math.max(...cats.map(c => c[1])) * 100}%"></i><b>${number(n)}</b></li>`).join('')}</ul>
    <div data-month-chart></div>
    ${ranking}
    ${synced ? `<p class="stats-new">${t('Data rilis disinkronkan')}: <span class="notranslate">${synced}</span></p>` : ''}
    ${newest ? `<p class="stats-new">${t('Terakhir diperbarui')}: <a class="notranslate" href="#project/${newest.id}">${newest.title} ${escapeHtml(newest.release.tag)}</a></p>` : ''}`;
  statsDialog.showModal();
  releaseHistory().then(all => {
    const months = new Map();
    // one repository once, however many cards share it
    new Map(PROJECTS.map(p => [p.repo || p.id, p])).forEach(p => releasesOf(p, all).forEach(r => {
      const month = String(r.date).slice(0, 7);
      if (Date.parse(r.date)) months.set(month, (months.get(month) || 0) + 1);
    }));
    const shown = [...months].sort().slice(-6);
    if (!shown.length) return;
    const most = Math.max(...shown.map(([, n]) => n)), step = 320 / shown.length;
    $('[data-month-chart]').innerHTML = `<h3 class="h5">${t('Rilis per bulan')}</h3><p class="chart-note">${t('Cakupan: maks. 5 rilis terakhir per project')}</p>${svg(t('Rilis per bulan'), 110, shown.map(([month, n], i) => {
      const height = n / most * 70, x = i * step + step / 2;
      const name = new Date(`${month}-15T00:00:00Z`).toLocaleDateString(lang, { month: 'short', year: '2-digit' });
      return `<rect x="${x - 14}" y="${90 - height}" width="28" height="${height}" rx="5"/><text x="${x}" y="${84 - height}" text-anchor="middle">${number(n)}</text><text x="${x}" y="105" text-anchor="middle">${escapeHtml(name)}</text>`;
    }).join(''))}`;
  });
};
// public counter of GoatCounter (needs "Allow adding visitor counts" in its settings); it caches for up to 4 hours
const visitCount = async query => {
  const res = await fetch(`https://rynnn10.goatcounter.com/counter/TOTAL.json${query}`);
  if (!res.ok && res.status !== 404) throw new Error(res.status);   // 404 = no visit in that range
  return Number(String((await res.json()).count).replace(/\D/g, ''));
};
// the visit card stays hidden until the counter answers
const fillVisits = async card => {
  const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  try {
    // end is the midnight that starts that day, so one day runs up to the next date
    const [total, ...week] = await Promise.all([visitCount(''), ...[6, 5, 4, 3, 2, 1, 0].map(n => visitCount(`?start=${day(n)}&end=${day(n - 1)}`))]);
    const most = Math.max(...week, 1);
    const figures = [['Hari ini', week[6]], ['7 hari terakhir', week.reduce((a, b) => a + b, 0)], ['Total', total]];
    card.innerHTML = `<h3 class="h3 visits-title"><i aria-hidden="true"></i><span>${t('Kunjungan web')}</span></h3>
      <ul class="visits-figures">${figures.map(([label, n]) => `<li><strong>${number(n)}</strong><span>${t(label)}</span></li>`).join('')}</ul>
      ${svg(t('Kunjungan web'), 110, week.map((n, i) => {
        const x = i * 320 / 7 + 160 / 7, height = Math.max(n / most * 70, 3);
        const name = new Date(`${day(6 - i)}T00:00:00Z`).toLocaleDateString(lang, { weekday: 'short', timeZone: 'UTC' });
        return `<rect style="--i: ${i}" x="${x - 13}" y="${90 - height}" width="26" height="${height}" rx="5"/><text x="${x}" y="${84 - height}" text-anchor="middle">${number(n)}</text><text x="${x}" y="105" text-anchor="middle">${escapeHtml(name)}</text>`;
      }).join(''))}
      <p class="chart-note">${t('Diperbarui paling lambat 4 jam sekali.')}</p>`;
    card.hidden = false;
  } catch {
    card.hidden = true;
  }
};
fillVisits($('[data-visits]'));

statsDialog.addEventListener('click', e => {
  if (e.target === statsDialog || e.target.closest('[data-stats-close], a')) statsDialog.close();
});
$$('[data-stats-open]').forEach(tile => {
  tile.tabIndex = 0;
  tile.setAttribute('role', 'button');
  tile.setAttribute('aria-haspopup', 'dialog');
  tile.addEventListener('click', openStats);
  tile.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openStats(); }
  });
});

markFavs();

// everything static and rendered is in place now
translate(document.body);


/* ---------- the address remembers the page and project: #resume, #project/<id> ---------- */

// #project?cat=iot&q=…&view=featured&fav=1&chip=apk,video&skill=… opens the list already narrowed
const applyLink = query => {
  const p = new URLSearchParams(query);
  search.value = p.get('q') || '';
  chips.clear();
  [...(p.get('chip') || '').split(','), p.get('fav') === '1' && 'fav'].forEach(id => { if (chipTests.has(id)) chips.add(id); });
  filter = catLabel[p.get('cat')] ? p.get('cat') : 'all';
  view = p.get('view') === 'featured' ? 'pick' : 'all';
  skill = SKILLS.some(([name]) => name === p.get('skill')) ? p.get('skill') : '';
  if (sorters[p.get('sort')]) { sortSelect.value = p.get('sort'); sortCards(); }
  setFilter(filter, true);
  history.replaceState(null, '', '#project');   // from here the list is the visitor's own
};
const filterLink = () => {
  const p = new URLSearchParams();
  if (filter !== 'all') p.set('cat', filter);
  if (search.value.trim()) p.set('q', search.value.trim());
  if (view === 'pick') p.set('view', 'featured');
  if (chips.has('fav')) p.set('fav', '1');
  const rest = [...chips].filter(id => id !== 'fav');
  if (rest.length) p.set('chip', rest.join(','));
  if (skill) p.set('skill', skill);
  return `${location.origin}${location.pathname}#project?${p}`;
};

/* ---------- every release of every app, newest first (#changelog) ---------- */
const logDialog = $('#changelog-dialog');
const logApp = $('[data-log-app]');
let logItems = [];
const showLog = () => {
  $('[data-log]').replaceChildren(...logItems.filter(([p]) => !logApp.value || p.id === logApp.value).map(([p, r], i) => {
    const li = releaseItem(p, r, true);
    li.style.setProperty('--i', Math.min(i, 8));   // the first ones arrive one after another
    return li;
  }));
  $('[data-log]').scrollTop = 0;
  clampNotes($('[data-log]'));
};
logApp.addEventListener('change', showLog);
const openLog = async () => {
  if (logDialog.open) return;
  logDialog.showModal();
  const all = await releaseHistory();
  logItems = PROJECTS.flatMap(p => releasesOf(p, all).map(r => [p, r]))
    .sort((a, b) => (Date.parse(b[1].date) || 0) - (Date.parse(a[1].date) || 0));
  // only apps that have something to read, the most recently released first
  logApp.replaceChildren(new Option(t('Semua'), ''), ...[...new Set(logItems.map(([p]) => p))].map(p => new Option(p.title, p.id)));
  showLog();
};
logDialog.addEventListener('click', e => {
  if (e.target === logDialog || e.target.closest('[data-log-close]')) logDialog.close();
});
// closing it by hand leaves the address on the page underneath
logDialog.addEventListener('close', () => { if (location.hash === '#changelog') history.replaceState(null, '', `${location.pathname}${location.search}#about`); });

const route = () => {
  const [path, query] = location.hash.slice(1).split('?');
  const [name, id] = path.split('/');
  if (name === 'project' && query) applyLink(query);
  // the panel is only fetched by whoever asks for it
  if (name === 'admin' && !$('script.admin-js')) document.body.append(Object.assign(document.createElement('script'), { src: './assets/js/admin.js', className: 'admin-js' }));
  showPage([...pages].some(p => p.dataset.page === name) ? name : 'about');
  if (name === 'changelog') openLog();
  else if (logDialog.open) logDialog.close();
  const project = name === 'project' && PROJECTS.find(p => p.id === id);
  if (project) openProject(project);
  else if (dialog.open) dialog.close();
};
window.addEventListener('hashchange', () => runViewTransition(route));
// "Kembali" returns to where the visitor was; a shared link straight to the page goes home
let moved = false;
window.addEventListener('hashchange', () => { moved = true; });
$$('[data-back]').forEach(a => a.addEventListener('click', e => { if (moved) { e.preventDefault(); history.back(); } }));
window.addEventListener('hashchange', track);
route();


/* ---------- GitHub: new repos tagged "portfolio" appear by themselves ---------- */

const fromRepo = r => {
  const releases = r.name.endsWith('-rilis') || r.topics.includes('apk');
  const repo = {
    auto: true, id: r.name, repo: r.name, title: escapeHtml(r.name.replace(/-rilis$/, '').replace(/[-_]+/g, ' ')),
    cat: Object.keys(catLabel).find(c => r.topics.includes(c)) || 'web',
    tech: r.language || 'GitHub', desc: r.description || '', updated: r.pushed_at,
    img: `https://opengraph.githubassets.com/1/rynnn10/${r.name}`,
    apk: releases && `${r.html_url}/releases/latest`,
    link: !releases && ((/^https?:\/\//.test(r.homepage) && r.homepage) || (r.has_pages ? `https://rynnn10.github.io/${r.name}/` : r.html_url)),
  };
  return repo.cat === 'iot' ? { ...repo, previewOnly: true, link: undefined } : repo;
};

// cached for 2 hours: the API allows only 60 requests an hour per visitor
const loadRepos = async () => {
  let cache;
  try { cache = JSON.parse(localStorage.getItem('gh-repos')); } catch { /* none */ }
  if (cache && Date.now() - cache.at < 2 * 3600e3) return cache.repos;
  try {
    const res = await fetch('https://api.github.com/users/rynnn10/repos?per_page=100&sort=pushed');
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).map(({ name, description, language, topics, homepage, has_pages, html_url, pushed_at }) =>
      ({ name, description, language, topics, homepage, has_pages, html_url, pushed_at }));
    try { localStorage.setItem('gh-repos', JSON.stringify({ at: Date.now(), repos })); } catch { /* storage full or blocked */ }
    return repos;
  } catch {
    return cache?.repos || [];   // old cache beats nothing; otherwise only projects.js
  }
};

const reposReady = loadRepos();
reposReady.then(repos => {
  repos.forEach(r => PROJECTS.filter(p => p.repo === r.name).forEach(p => { p.updated ||= r.pushed_at; }));
  $$('[data-dev]').forEach(box => { box.querySelector('span').textContent = devText(PROJECTS.find(p => p.id === box.dataset.dev)); });
  const known = new Set(ALL_PROJECTS.map(p => p.repo));   // hidden ones stay hidden
  const added = repos.filter(r => r.topics.includes('portfolio') && !known.has(r.name)).map(fromRepo);
  if (added.length) {
    projectList.insertAdjacentHTML('afterbegin', added.map(p => { PROJECTS.push(p); return card(p, projects.push(p) - 1); }).join(''));
    renderNumbers();
  }
  sortCards();   // "Terbaru" uses the dates that just arrived
  applyFilter();
  if (added.length) {
    translate($('.projects'));
    if (!dialog.open && location.hash.includes('/')) route();   // a shared link to a new project
  }
});


/* ---------- animations ---------- */

if (motion) {

  // scroll reveal with stagger; classes are removed afterwards so hover transforms keep working
  const revealer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      revealer.unobserve(el);
      el.style.setProperty('--i', i);
      el.classList.add('reveal-in');
      el.addEventListener('animationend', function done(e) {
        if (e.target !== el || e.animationName !== 'reveal') return;
        el.classList.remove('reveal', 'reveal-in');
        el.removeEventListener('animationend', done);
      });
    });
  }, { threshold: 0.1 });

  // not .project-item: .active already animates it, and dropping the reveal class would replay that
  $$('.stat, .service-item, .timeline-item, .skills-item, .feature, .road-item, .gallery-list li')
    .forEach(el => { el.classList.add('reveal'); revealer.observe(el); });

  // 3D tilt + glow following the cursor
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.service-item, .project-card').forEach(card => {
      card.classList.add('tilt');
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
        card.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  // count up, always ending on the real number
  new IntersectionObserver((entries, watcher) => {
    if (!entries[0].isIntersecting) return;
    watcher.disconnect();
    const start = performance.now();
    (function step(now) {
      const k = Math.min(1, Math.max(0, (now - start) / 900));
      $$('.stat [data-stat]').forEach(el => { el.textContent = Math.round(el.dataset.value * (1 - (1 - k) ** 3)); });
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }).observe($('.stats'));

  // typing effect
  const typing = $('[data-typing]');
  const roles = ['Programmer', 'Game Developer', 'IoT Maker', 'Web Developer'];
  let role = 0, len = roles[0].length, step = -1;

  (function type() {
    len += step;
    typing.textContent = roles[role].slice(0, len) || ' ';
    let wait = step > 0 ? 90 : 45;
    if (len === roles[role].length) { step = -1; wait = 1600; }
    if (len === 0) { step = 1; role = (role + 1) % roles.length; }
    setTimeout(type, wait);
  })();

  // particle background (from my "KUMPULAN ANIMASI BACGROUND" constellation demo)
  const canvas = $('#bg');
  const ctx = canvas.getContext('2d');
  const mouse = { x: -999, y: -999 };
  let particles = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(110, Math.round(canvas.width * canvas.height / 14000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: Math.random() - 0.5, vy: Math.random() - 0.5, r: Math.random() * 2 + 0.5,
    }));
  };

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  resize();

  (function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = accent;
    for (let i = 0; i < particles.length; i++) {
      const d = particles[i];
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;

      const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (dist > 0 && dist < 120) {
        d.x += (d.x - mouse.x) / dist * 2;
        d.y += (d.y - mouse.y) / dist * 2;
      }

      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const gap = Math.hypot(d.x - particles[j].x, d.y - particles[j].y);
        if (gap < 110) {
          ctx.globalAlpha = (1 - gap / 110) * 0.35;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  })();
}


/* ---------- back to top ---------- */

const toTop = $('[data-to-top]');
window.addEventListener('scroll', () => { toTop.hidden = scrollY < 600; }, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }));


/* ---------- copy email ---------- */

const note = $('[data-toast]');
let noteTimer;
const showNote = text => {
  note.textContent = text;
  note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { note.hidden = true; }, 4000);
};
const emailBtn = $('[data-copy-email]');
let emailTimer;
emailBtn.addEventListener('click', async () => {
  const email = emailBtn.dataset.copyEmail, label = emailBtn.querySelector('span');
  let message = 'Email disalin';
  try {
    await navigator.clipboard.writeText(email);
    label.textContent = t(message);   // the toast sits under the open card, so the button says it too
    clearTimeout(emailTimer);
    emailTimer = setTimeout(() => { label.textContent = email; }, 1800);
    showNote(t(message));
  } catch {
    showNote(`${t('Salin manual')}: ${email}`);   // no clipboard: show it to select by hand
  }
});

/* ---------- offline support ---------- */

if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  navigator.serviceWorker.register('./sw.js').then(registration => {
    // long-open tabs look for an update when the visitor comes back
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {});
    });
  }).catch(() => {});
}

// the owner opens /#jangan-hitung once on each own device; unlike #toggle-goatcounter it cannot switch back by accident
addEventListener('hashchange', () => { if (location.hash === '#jangan-hitung') location.reload(); });
if (location.hash === '#jangan-hitung') showNote(t('Perangkat ini tidak lagi dihitung.'));
