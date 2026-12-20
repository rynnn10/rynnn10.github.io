'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => root.querySelectorAll(sel);
const root = document.documentElement;
const motion = root.dataset.motion === 'on';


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
};

let accent = '';
const readAccent = () => { accent = getComputedStyle(root).getPropertyValue('--orange-yellow-crayola').trim(); };

$$('[data-theme-btn]').forEach(btn => btn.addEventListener('click', () => {
  root.dataset.theme = btn.dataset.themeBtn;
  saveSetting('theme', btn.dataset.themeBtn);
  markSettings();
  readAccent();
}));

$$('[data-motion-btn]').forEach(btn => btn.addEventListener('click', () => {
  saveSetting('motion', btn.dataset.motionBtn);
  location.reload();
}));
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
  if (p.video) return `<video src="./assets/videos/${p.id}.mp4" ${p.img ? `poster="${poster(p)}"` : ''} muted loop playsinline ${attrs}></video>`;
  if (p.img) return `<img src="${poster(p)}" alt="${p.title}" loading="lazy" decoding="async" data-cat="${p.cat}">`;
  return placeholder(p.cat);
};

// an image that fails to load turns into the category drawing
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.dataset.cat) e.target.outerHTML = placeholder(e.target.dataset.cat);
}, true);

// projects with a video first, order otherwise kept
const projects = [...PROJECTS].sort((a, b) => !!b.video - !!a.video);

const projectList = $('[data-project-list]');
// direct actions under each card, so nothing needs the dialog to be opened or downloaded
const actions = p => [
  [p.play && `./projects/${p.id}/index.html`, 'play-outline', 'Coba', 'play'],
  [p.link, 'open-outline', 'Buka', 'open'],
  [p.apk, 'download-outline', 'Unduh APK', 'apk'],
].filter(([href]) => href).map(([href, icon, label, event]) =>
  `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" data-event="${event}/${escapeHtml(p.id)}"><svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#${icon}"></use></svg><span>${label}</span></a>`).join('');

const card = (p, i) => `
  <li class="project-item active" data-filter-item data-category="${p.cat}">
    <button class="project-card" data-project="${i}">
      <figure class="project-img">
        <div class="project-item-icon-box"><svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#eye-outline"></use></svg></div>
        ${media(p, 'preload="none"')}
        ${p.video ? '<span class="project-badge video-badge">▶ Video</span>' : ''}
        ${p.play ? '<span class="project-badge play-badge">Bisa dicoba</span>' : ''}
      </figure>
      <h3 class="project-title notranslate">${p.title}</h3>
      <p class="project-category">${catLabel[p.cat]}</p>
      ${p.device ? `<p class="device-tags">${devices(p)}</p>` : ''}
    </button>
    <div class="card-actions">${actions(p)}</div>
  </li>`;
projectList.innerHTML = projects.map(card).join('');

// featured: projects that carry a story (problem, solution, result)
const featured = $('[data-featured]');
$('[data-featured-list]').innerHTML = PROJECTS.filter(p => p.story).sort((a, b) => !!b.video - !!a.video).map(p => `
  <li class="feature">
    <div class="feature-media">${media(p, 'preload="none"')}</div>
    <div class="feature-body">
      <h4 class="h4 notranslate">${p.title}</h4>
      <p class="project-dialog-tech notranslate">${p.tech}</p>
      <dl>
        <dt>Masalah</dt><dd>${p.story.problem}</dd>
        <dt>Solusi</dt><dd>${p.story.solution}</dd>
        <dt>Hasil</dt><dd>${p.story.result}</dd>
      </dl>
      <button class="service-link" data-open="${p.id}">Lihat detail</button>
    </div>
  </li>`).join('');

// preview videos play only while on screen
if (motion) {
  const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }), { threshold: 0.6 });
  $$('.projects video').forEach(v => watcher.observe(v));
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
const showSlide = n => {
  if (!slides.length) return;
  slide = (n + slides.length) % slides.length;
  $('.slide', mediaBox).innerHTML = slides[slide];
  [...thumbs.children].forEach((b, i) => b.setAttribute('aria-current', i === slide));
};
const showMedia = p => {
  const main = media(p, `controls preload="none" ${motion ? 'autoplay' : ''}`);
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
dialog.addEventListener('keydown', e => {
  if (e.target.tagName === 'VIDEO') return;   // arrows seek there
  if (e.key === 'ArrowRight') showSlide(slide + forward());
  if (e.key === 'ArrowLeft') showSlide(slide - forward());
});
let slideStart = null;
mediaBox.addEventListener('pointerdown', e => { slideStart = e.clientX; });
mediaBox.addEventListener('pointerup', e => {
  const dx = e.clientX - slideStart;
  if (slideStart !== null && Math.abs(dx) > 40) showSlide(slide + (dx < 0 ? forward() : -forward()));
  slideStart = null;
});

// the static page has its own preview card, so that is the link worth sharing
let shared;
$('[data-dialog-share]').addEventListener('click', () => {
  const url = shared.auto ? location.href : new URL(`p/${shared.id}/`, location.href.split(/[?#]/)[0]).href;
  navigator.share({ title: shared.title, url }).catch(() => { /* closed by the visitor */ });
});

const openProject = p => {
  showMedia(p);
  $('[data-dialog-title]').textContent = p.title;
  $('[data-dialog-tech]').textContent = p.tech;
  $('[data-dialog-desc]').textContent = p.desc;
  $('[data-dialog-device]').innerHTML = devices(p);
  $('[data-dialog-share]').hidden = !navigator.share;
  $('[data-dialog-share]').dataset.event = `share/${p.id}`;
  shared = p;
  $('[data-dialog-updated]').textContent = p.updated ? `${t('Diperbarui')}: ${new Date(p.updated).toLocaleDateString(lang, { dateStyle: 'medium' })}` : '';

  [['play', p.play && `./projects/${p.id}/index.html`], ['apk', p.apk], ['link', p.link]].forEach(([name, href]) => {
    const a = $(`[data-dialog-${name}]`);
    a.hidden = !href;
    if (href) a.href = href;
    a.dataset.event = `${name === 'link' ? 'open' : name}/${p.id}`;
  });

  $('[data-dialog-copy] span').textContent = t('Salin link');
  $('[data-dialog-copy]').dataset.event = `copy/${p.id}`;
  history.replaceState(null, '', `#project/${p.id}`);
  track();
  translate(dialog);
  if (!dialog.open) dialog.showModal();
  if (motion) $('video', dialog)?.play().catch(() => {});
};

featured.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) openProject(PROJECTS.find(p => p.id === btn.dataset.open));
});

projectList.addEventListener('click', e => {
  const btn = e.target.closest('[data-project]');
  if (btn) openProject(projects[btn.dataset.project]);
});

$('[data-dialog-close]').addEventListener('click', () => dialog.close());
// a click on the backdrop targets the dialog itself, outside its box
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;   // the event can arrive late, after another project opened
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
  const stats = { total: PROJECTS.length, play: PROJECTS.filter(p => p.play).length, video: PROJECTS.filter(p => p.video).length };
  Object.keys(catLabel).forEach(cat => { stats[cat] = PROJECTS.filter(p => p.cat === cat).length; });
  $$('[data-stat]').forEach(el => { el.textContent = stats[el.dataset.stat]; });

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

const select = $('[data-select]');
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

// category buttons, the search box and the view narrow the list together
const applyFilter = () => {
  const q = search.value.trim().toLowerCase();
  const wanted = SKILLS.find(([name]) => name === skill)?.[1];
  featured.hidden = filter !== 'all' || q !== '' || view === 'pick' || !!wanted;
  viewBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.view === view);
    b.setAttribute('aria-pressed', b.dataset.view === view);
  });
  $$('[data-filter-item]').forEach(item => {
    const p = projectOf(item);
    const text = `${p.title} ${p.tech} ${p.desc} ${t(p.desc)}`.toLowerCase();
    item.classList.toggle('active', (filter === 'all' || p.cat === filter) && (view === 'all' || isPick(p)) && (!wanted || wanted.test(p.tech)) && text.includes(q));
  });
  const shown = $$('.project-item.active').length;
  $('[data-count]').textContent = t('Menampilkan {n} dari {total} project').replace('{n}', shown).replace('{total}', PROJECTS.length) + (wanted ? ` · ${skill}` : '');
  $('[data-empty]').hidden = !!shown;
  $('[data-reset]').hidden = shown > 0 && !wanted;
  saveList();
};
// filter and sort survive a reload within the same tab; the URL stays free for deep links
const saveList = () => {
  try { sessionStorage.setItem('project-list', JSON.stringify({ filter, view, skill, q: search.value, sort: sortSelect.value })); } catch { /* storage blocked */ }
};
// searching or choosing a category always looks through every project
search.addEventListener('input', () => { view = 'all'; skill = ''; applyFilter(); });
sortSelect.addEventListener('change', () => { sortCards(); saveList(); });
viewBtns.forEach(b => b.addEventListener('click', () => {
  view = b.dataset.view;
  skill = '';
  if (view === 'pick') { search.value = ''; setFilter('all', true); }
  else applyFilter();
}));

const setFilter = (value, keepView) => {
  filter = value;
  if (!keepView) { view = 'all'; skill = ''; }
  filterBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.filterBtn === value);
    b.setAttribute('aria-pressed', b.dataset.filterBtn === value);
  });
  $('[data-select-value]').textContent = $(`[data-select-item="${value}"]`).textContent;
  applyFilter();
};

const resetList = () => {
  search.value = '';
  setFilter('all');
  $('[data-select-value]').textContent = t('Pilih kategori');
};
$('[data-reset]').addEventListener('click', resetList);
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
if (saved.filter && saved.filter !== 'all' && $(`[data-select-item="${CSS.escape(saved.filter)}"]`)) setFilter(saved.filter);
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

select.setAttribute('aria-expanded', 'false');
select.addEventListener('click', () => select.setAttribute('aria-expanded', select.classList.toggle('active')));
$$('[data-select-item]').forEach(btn => btn.addEventListener('click', () => {
  select.classList.remove('active');
  setFilter(btn.dataset.selectItem);
}));
filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filterBtn)));

const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

const showPage = name => {
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === name));
  navLinks.forEach(l => {
    l.classList.toggle('active', l.dataset.navLink === name);
    if (l.dataset.navLink === name) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  if (name === 'contact') document.dispatchEvent(new Event('contact-open'));
};
navLinks.forEach(link => link.addEventListener('click', () => { location.hash = link.dataset.navLink; }));
$$('[data-goto]').forEach(btn => btn.addEventListener('click', () => {
  search.value = '';
  setFilter(btn.dataset.goto);
  location.hash = 'project';
}));

const sidebar = $('[data-sidebar]');
$('[data-sidebar-btn]').addEventListener('click', () => sidebar.classList.toggle('active'));


/* ---------- quotes ---------- */

const quotes = $$('.quote');
const dots = $('[data-quote-dots]');
dots.innerHTML = [...quotes].map((_, i) => `<button aria-label="${t('Kutipan')} ${i + 1}"></button>`).join('');
let quote = 0;
const showQuote = n => {
  quote = (n + quotes.length) % quotes.length;
  quotes.forEach((q, i) => q.classList.toggle('active', i === quote));
  [...dots.children].forEach((d, i) => d.classList.toggle('active', i === quote));
};
[...dots.children].forEach((d, i) => d.addEventListener('click', () => showQuote(i)));
showQuote(0);
const stage = $('.quote-stage');
let swipeStart = null;
stage.addEventListener('pointerdown', e => { swipeStart = e.clientX; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointerup', e => {
  const dx = e.clientX - swipeStart;
  if (swipeStart !== null && Math.abs(dx) > 40) showQuote(quote + ((dx < 0) === (root.dir !== 'rtl') ? 1 : -1));
  swipeStart = null;
});
stage.addEventListener('pointercancel', () => { swipeStart = null; });
if (motion) setInterval(() => { if (!$('.quotes:hover')) showQuote(quote + 1); }, 6000);


/* ---------- contact: open WhatsApp with the message ready to send ---------- */

const form = $('#contact-form');
const preview = $('[data-preview]');

let place = '';   // address picked on the map, empty when none

const waText = () => {
  const data = new FormData(form);
  return `${t('Halo Riyan, saya')} ${data.get('fullname') || '…'}.\n${t('Topik')}: ${t(data.get('topic'))}\n${place && `${t('Lokasi')}: ${place}\n`}\n${data.get('message') || '…'}`;
};
const updatePreview = () => { preview.textContent = waText(); };
form.addEventListener('input', updatePreview);
updatePreview();

form.addEventListener('submit', e => {
  e.preventDefault();
  trackEvent('/event/whatsapp', 'whatsapp');
  window.open(`https://wa.me/6282275894842?text=${encodeURIComponent(waText())}`, '_blank', 'noopener');
});

// quick drafts; text the visitor typed is only replaced after asking
const drafts = {
  job: t('Saya ingin menawarkan kesempatan kerja atau magang. Boleh kita diskusikan lebih lanjut?'),
  collab: t('Saya tertarik mengajak kolaborasi sebuah project. Apakah ada waktu untuk membahasnya?'),
  tech: t('Saya ingin bertanya soal teknis salah satu projectmu. Boleh dibantu?'),
};
$$('[data-template]').forEach(btn => btn.addEventListener('click', () => {
  const box = form.elements.message;
  const typed = box.value.trim() && !Object.values(drafts).includes(box.value);
  if (typed && !confirm(t('Ganti pesan yang sudah kamu tulis dengan templat?'))) return;
  box.value = drafts[btn.dataset.template];
  updatePreview();
}));


/* ---------- location: own position or a click on the map goes into the message ---------- */

// Leaflet loads only when Kontak is opened, so the rest of the site never waits for unpkg
let leafletLoading;
const loadLeaflet = () => leafletLoading ||= new Promise((resolve, reject) => {
  const url = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${url}.css`, crossOrigin: '', integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=' });
  const js = Object.assign(document.createElement('script'), { src: `${url}.js`, crossOrigin: '', integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=' });
  const fail = () => { css.remove(); js.remove(); leafletLoading = null; reject(new Error('leaflet')); };
  js.onload = () => { clearTimeout(timer); resolve(); };
  js.onerror = () => { clearTimeout(timer); fail(); };
  const timer = setTimeout(fail, 12000);
  document.head.append(css, js);
});

const mapBox = $('[data-map]');
const locStatus = $('[data-loc-status]');
const locClear = $('[data-loc-clear]');
let map, marker, point, mapStarted;
let request = 0;   // only the latest choice may answer

const showPoint = zoom => {
  if (!map || !point) return;
  marker.setLatLng(point).addTo(map);
  map.flyTo(point, zoom, { animate: motion });
};

const setPlace = (text, note) => {
  place = text;
  locStatus.textContent = note;
  locClear.hidden = !text;
  updatePreview();
};

// answers by rounded point (about 100 m): memory first, sessionStorage keeps them for an hour across reloads
const places = new Map();
const recall = key => {
  let hit = places.get(key);
  try { hit ||= JSON.parse(sessionStorage.getItem(`geo:${key}`)); } catch { /* storage blocked */ }
  return hit && Date.now() - hit.at < 3600e3 ? hit.names : undefined;
};
const remember = (key, names) => {
  const hit = { at: Date.now(), names };
  places.set(key, hit);
  try { sessionStorage.setItem(`geo:${key}`, JSON.stringify(hit)); } catch { /* memory only */ }
};

const pick = async (lat, lng, zoom) => {
  const id = ++request;
  point = [lat, lng];
  showPoint(zoom);
  setPlace('', t('Mencari alamat…'));

  const link = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const key = `${lang}:${lat.toFixed(3)},${lng.toFixed(3)}`;
  let names = recall(key);
  if (!names) {
    // wait a moment, so quick clicks in a row ask OpenStreetMap only once
    await new Promise(done => setTimeout(done, 600));
    if (id !== request) return;
    try {
      // OpenStreetMap answers with place names in the visitor's language
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lng}&accept-language=${lang === 'zh' ? 'zh-CN' : lang}`, { signal: AbortSignal.timeout?.(8000) });
      if (!res.ok) throw new Error(res.status);
      const a = (await res.json()).address || {};
      names = [...new Set(['country', 'state', 'county', 'city', 'town', 'municipality', 'city_district', 'suburb', 'village', 'neighbourhood'].map(k => a[k]).filter(Boolean))];
      remember(key, names);
    } catch { names = []; /* offline or rate limited: the map link alone still works */ }
  }
  if (id !== request) return;
  const address = names.join(', ');
  setPlace(address ? `${address}\n${link}` : link, address || t('Alamat tidak ditemukan, hanya titik peta yang disertakan.'));
};

const initMap = () => {
  if (mapStarted) return;
  mapStarted = true;
  loadLeaflet().then(() => {
    mapBox.textContent = '';
    map = L.map(mapBox, { scrollWheelZoom: false }).setView([-2.5, 118], 4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    marker = L.circleMarker([0, 0], { radius: 9, color: '#e0a800', fillOpacity: 0.6 });
    // the page can be hidden while the map is built, so measure again when it shows
    new ResizeObserver(() => map.invalidateSize()).observe(mapBox);
    map.on('click', e => {
      const { lat, lng } = e.latlng.wrap();
      pick(lat, lng, Math.max(map.getZoom(), 11));
    });
    showPoint(15);
  }).catch(() => {
    mapStarted = false;   // try again the next time Kontak opens
    mapBox.textContent = t('Peta gagal dimuat. Pesan tetap bisa dikirim.');
  });
};

// the browser's own position; a choice made in the meantime wins
const locate = () => {
  const before = request;
  const denied = () => { if (request === before) locStatus.textContent = t('Izin lokasi ditolak atau tidak tersedia. Klik peta untuk memilih sendiri.'); };
  if (!navigator.geolocation) return denied();
  locStatus.textContent = t('Mencari lokasimu…');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => { if (request === before) pick(coords.latitude, coords.longitude, 15); },
    denied, { timeout: 10000, maximumAge: 60000 });
};
$('[data-loc-here]').addEventListener('click', locate);
document.addEventListener('contact-open', locate, { once: true });
document.addEventListener('contact-open', initMap);

locClear.addEventListener('click', () => {
  request++;
  point = null;
  marker?.remove();
  setPlace('', '');
});


/* ---------- photo lightbox, Esc and outside click ---------- */

const lightbox = $('#popup');
const lightboxImage = $('#popupImage');
let album = [], shown = 0;

const showPhoto = n => {
  shown = (n + album.length) % album.length;
  lightboxImage.src = album[shown].src;
  lightboxImage.alt = album[shown].alt;
};

$$('[data-zoom]').forEach(img => {
  const open = () => {
    // photos of one gallery can be paged through; the profile photo stands alone
    album = img.closest('.gallery-list') ? [...$$('.gallery-list [data-zoom]')] : [img];
    $$('[data-lb]').forEach(b => { b.hidden = album.length < 2; });
    showPhoto(album.indexOf(img));
    lightbox.showModal();
  };
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.addEventListener('click', open);
  img.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

// Escape and returning focus to the photo come with <dialog>
lightbox.addEventListener('click', e => {
  const step = e.target.closest('[data-lb]');
  if (step) showPhoto(shown + Number(step.dataset.lb));
  else if (e.target === lightbox || e.target.closest('[data-lb-close]')) lightbox.close();
});
lightbox.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') showPhoto(shown + forward());
  if (e.key === 'ArrowLeft') showPhoto(shown - forward());
});
let photoStart = null;
lightboxImage.addEventListener('pointerdown', e => { photoStart = e.clientX; });
lightboxImage.addEventListener('pointerup', e => {
  const dx = e.clientX - photoStart;
  if (photoStart !== null && Math.abs(dx) > 40) showPhoto(shown + (dx < 0 ? forward() : -forward()));
  photoStart = null;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') select.classList.remove('active');
});
document.addEventListener('click', e => {
  if (!select.contains(e.target)) select.classList.remove('active');
});


// everything static and rendered is in place now
translate(document.body);


/* ---------- the address remembers the page and project: #resume, #project/<id> ---------- */

const route = () => {
  const [name, id] = location.hash.slice(1).split('/');
  showPage([...pages].some(p => p.dataset.page === name) ? name : 'about');
  const project = name === 'project' && PROJECTS.find(p => p.id === id);
  if (project) openProject(project);
  else if (dialog.open) dialog.close();
};
window.addEventListener('hashchange', route);
window.addEventListener('hashchange', track);
route();


/* ---------- GitHub: new repos tagged "portfolio" appear by themselves ---------- */

const fromRepo = r => {
  const releases = r.name.endsWith('-rilis') || r.topics.includes('apk');
  return {
    auto: true, id: r.name, repo: r.name, title: escapeHtml(r.name.replace(/-rilis$/, '').replace(/[-_]+/g, ' ')),
    cat: Object.keys(catLabel).find(c => r.topics.includes(c)) || 'web',
    tech: r.language || 'GitHub', desc: r.description || '', updated: r.pushed_at,
    img: `https://opengraph.githubassets.com/1/rynnn10/${r.name}`,
    apk: releases && `${r.html_url}/releases/latest`,
    link: !releases && ((/^https?:\/\//.test(r.homepage) && r.homepage) || (r.has_pages ? `https://rynnn10.github.io/${r.name}/` : r.html_url)),
  };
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

loadRepos().then(repos => {
  repos.forEach(r => PROJECTS.filter(p => p.repo === r.name).forEach(p => { p.updated = r.pushed_at; }));
  const known = new Set(PROJECTS.map(p => p.repo));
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

  $$('.stat, .service-item, .timeline-item, .skills-item, .feature, .project-item, .road-item, .gallery-list li')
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


/* ---------- copy email ---------- */

const note = $('[data-toast]');
let noteTimer;
const showNote = text => {
  note.textContent = text;
  note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { note.hidden = true; }, 4000);
};
$('[data-copy-email]').addEventListener('click', async () => {
  const email = $('.contacts-list a[href^="mailto:"]').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    showNote(t('Email disalin'));
  } catch {
    showNote(`${t('Salin manual')}: ${email}`);   // no clipboard: show it to select by hand
  }
});


/* ---------- offline support ---------- */

if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  // a controller that replaces an older one means a new version arrived while this page was open
  let controlled = !!navigator.serviceWorker.controller;
  const toast = $('[data-update]');
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) toast.hidden = false;
    controlled = true;
  });
  $('[data-update-reload]').addEventListener('click', () => location.reload());
  $('[data-update-close]').addEventListener('click', () => { toast.hidden = true; });
  navigator.serviceWorker.register('./sw.js').then(registration => {
    // long-open tabs look for an update when the visitor comes back
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {});
    });
  }).catch(() => {});
}
