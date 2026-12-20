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
  location.reload();
});


/* ---------- projects ---------- */

const catLabel = { game: 'Game', aplikasi: 'Aplikasi', web: 'Web', iot: 'IoT' };
const catIcon = { game: 'game-controller-outline', aplikasi: 'phone-portrait-outline', web: 'globe-outline', iot: 'hardware-chip-outline' };

const poster = p => p.img === true ? `./assets/images/projects/${p.id}.webp` : p.img;

const media = (p, attrs) => {
  if (p.video) return `<video src="./assets/videos/${p.id}.mp4" poster="${poster(p)}" muted loop playsinline ${attrs}></video>`;
  if (p.img) return `<img src="${poster(p)}" alt="${p.title}" loading="lazy">`;
  return `<span class="project-placeholder ${p.cat}"><ion-icon name="${catIcon[p.cat]}"></ion-icon></span>`;
};

// projects with a video first, order otherwise kept
const projects = [...PROJECTS].sort((a, b) => !!b.video - !!a.video);

const projectList = $('[data-project-list]');
// direct actions under each card, so nothing needs the dialog to be opened or downloaded
const actions = p => [
  [p.play && `./projects/${p.id}/index.html`, 'play-outline', 'Coba'],
  [p.link, 'open-outline', 'Buka'],
  [p.apk, 'download-outline', 'Unduh APK'],
].filter(([href]) => href).map(([href, icon, label]) =>
  `<a href="${href}" target="_blank" rel="noopener noreferrer"><ion-icon name="${icon}"></ion-icon><span>${label}</span></a>`).join('');

const card = (p, i) => `
  <li class="project-item active" data-filter-item data-category="${p.cat}">
    <button class="project-card" data-project="${i}">
      <figure class="project-img">
        <div class="project-item-icon-box"><ion-icon name="eye-outline"></ion-icon></div>
        ${media(p, 'preload="none"')}
        ${p.video ? '<span class="project-badge video-badge">▶ Video</span>' : ''}
        ${p.play ? '<span class="project-badge play-badge">Bisa dicoba</span>' : ''}
      </figure>
      <h3 class="project-title notranslate">${p.title}</h3>
      <p class="project-category">${catLabel[p.cat]}</p>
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
} else {
  $$('.project-card, .feature').forEach(card => {
    const video = $('video', card);
    if (!video) return;
    card.addEventListener('pointerenter', () => video.play().catch(() => {}));
    card.addEventListener('pointerleave', () => video.pause());
  });
}

const dialog = $('[data-project-dialog]');

// GoatCounter: every page and project opened is its own view (does nothing when blocked)
let counted = location.hash;
const track = () => {
  if (location.hash === counted) return;
  counted = location.hash;
  window.goatcounter?.count?.();
};

const openProject = p => {
  $('[data-dialog-media]').innerHTML = media(p, `controls ${motion ? 'autoplay' : ''}`);
  $('[data-dialog-title]').textContent = p.title;
  $('[data-dialog-tech]').textContent = p.tech;
  $('[data-dialog-desc]').textContent = p.desc;
  $('[data-dialog-updated]').textContent = p.updated ? `${t('Diperbarui')}: ${new Date(p.updated).toLocaleDateString(lang, { dateStyle: 'medium' })}` : '';

  [['play', p.play && `./projects/${p.id}/index.html`], ['apk', p.apk], ['link', p.link]].forEach(([name, href]) => {
    const a = $(`[data-dialog-${name}]`);
    a.hidden = !href;
    if (href) a.href = href;
  });

  $('[data-dialog-copy] span').textContent = t('Salin link');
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
  $('[data-dialog-media]').innerHTML = '';
  history.replaceState(null, '', `#${$('[data-page].active').dataset.page}`);
  counted = location.hash;
});
$('[data-dialog-copy]').addEventListener('click', () => {
  navigator.clipboard.writeText(location.href).then(() => { $('[data-dialog-copy] span').textContent = t('Link disalin'); }).catch(() => {});
});


/* ---------- numbers and skills, both derived from the project list ---------- */

const skillList = $('[data-skills]');
const renderNumbers = () => {
  const stats = { total: PROJECTS.length, play: PROJECTS.filter(p => p.play).length, video: PROJECTS.filter(p => p.video).length };
  Object.keys(catLabel).forEach(cat => { stats[cat] = PROJECTS.filter(p => p.cat === cat).length; });
  $$('[data-stat]').forEach(el => { el.textContent = stats[el.dataset.stat]; });

  const skills = [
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
  ].map(([name, test]) => ({ name, list: PROJECTS.filter(p => test.test(p.tech)) }))
    .filter(s => s.list.length)
    .sort((a, b) => b.list.length - a.list.length);

  skillList.innerHTML = skills.map(s => `
    <li class="skills-item">
      <div class="title-wrapper">
        <h5 class="h5">${s.name}</h5>
        <data value="${s.list.length}">${s.list.length} ${t('project')}</data>
      </div>
      <div class="skill-progress-bg">
        <div class="skill-progress-fill" style="width: ${s.list.length / skills[0].list.length * 100}%;"></div>
      </div>
      <p class="skill-proof notranslate">${s.list.map(p => `<button data-open="${p.id}">${p.title}</button>`).join('')}</p>
    </li>`).join('');
};
renderNumbers();

skillList.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) openProject(PROJECTS.find(p => p.id === btn.dataset.open));
});


/* ---------- filters, navigation ---------- */

const select = $('[data-select]');
const filterBtns = $$('[data-filter-btn]');

const search = $('[data-search]');
let filter = 'all';

// category buttons and the search box narrow the list together
const applyFilter = () => {
  const q = search.value.trim().toLowerCase();
  featured.hidden = filter !== 'all' || q !== '';
  $$('[data-filter-item]').forEach(item => {
    const p = projects[$('[data-project]', item).dataset.project];
    const text = `${p.title} ${p.tech} ${p.desc} ${t(p.desc)}`.toLowerCase();
    item.classList.toggle('active', (filter === 'all' || p.cat === filter) && text.includes(q));
  });
  $('[data-empty]').hidden = !!$('.project-item.active');
};
search.addEventListener('input', applyFilter);

const setFilter = value => {
  filter = value;
  filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filterBtn === value));
  $('[data-select-value]').textContent = $(`[data-select-item="${value}"]`).textContent;
  applyFilter();
};

select.addEventListener('click', () => select.classList.toggle('active'));
$$('[data-select-item]').forEach(btn => btn.addEventListener('click', () => {
  select.classList.remove('active');
  setFilter(btn.dataset.selectItem);
}));
filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filterBtn)));

const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

const showPage = name => {
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === name));
  navLinks.forEach(l => l.classList.toggle('active', l.dataset.navLink === name));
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
  window.open(`https://wa.me/6282275894842?text=${encodeURIComponent(waText())}`, '_blank', 'noopener');
});


/* ---------- location: click the map, the address goes into the message ---------- */

if (window.L) {
  const box = $('[data-map]');
  const status = $('[data-loc-status]');
  const clear = $('[data-loc-clear]');
  const map = L.map(box, { scrollWheelZoom: false }).setView([-2.5, 118], 4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  // the map is created while its page is hidden, so measure again when it shows
  new ResizeObserver(() => map.invalidateSize()).observe(box);

  const marker = L.circleMarker([0, 0], { radius: 9, color: '#e0a800', fillOpacity: 0.6 });
  let request = 0;   // only the latest click may answer

  const setPlace = (text, note) => {
    place = text;
    status.textContent = note;
    clear.hidden = !text;
    updatePreview();
  };

  const pick = async (latlng, zoom) => {
    const { lat, lng } = latlng.wrap();
    const id = ++request;
    marker.setLatLng(latlng).addTo(map);
    map.flyTo(latlng, zoom, { animate: motion });
    setPlace('', t('Mencari alamat…'));

    const link = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
    let names = [];
    try {
      // OpenStreetMap answers with place names in the visitor's language
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lng}&accept-language=${lang === 'zh' ? 'zh-CN' : lang}`);
      const a = (await res.json()).address || {};
      names = [...new Set(['country', 'state', 'county', 'city', 'town', 'municipality', 'city_district', 'suburb', 'village', 'neighbourhood'].map(k => a[k]).filter(Boolean))];
    } catch { /* offline or rate limited: the map link alone still works */ }
    if (id !== request) return;
    const address = names.join(', ');
    setPlace(address ? `${address}\n${link}` : link, address || t('Alamat tidak ditemukan, hanya titik peta yang disertakan.'));
  };

  map.on('click', e => pick(e.latlng, Math.max(map.getZoom(), 11)));

  // the browser's own position; a click on the map in the meantime wins
  const locate = () => {
    const before = request;
    status.textContent = t('Mencari lokasimu…');
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => { if (request === before) pick(L.latLng(coords.latitude, coords.longitude), 15); },
      () => { if (request === before) status.textContent = t('Izin lokasi ditolak atau tidak tersedia. Klik peta untuk memilih sendiri.'); },
      { timeout: 10000, maximumAge: 60000 });
    if (!navigator.geolocation) status.textContent = t('Izin lokasi ditolak atau tidak tersedia. Klik peta untuk memilih sendiri.');
  };
  $('[data-loc-here]').addEventListener('click', locate);
  document.addEventListener('contact-open', locate, { once: true });

  clear.addEventListener('click', () => {
    request++;
    marker.remove();
    setPlace('', '');
  });
}


/* ---------- photo popup, Esc and outside click ---------- */

const popup = $('#popup');
const popupImage = $('#popupImage');

const closePopup = () => {
  popup.style.display = 'none';
  popupImage.style.display = 'none';
};

$$('[data-zoom]').forEach(img => img.addEventListener('click', () => {
  popupImage.src = img.src;
  popupImage.alt = img.alt;
  popupImage.style.display = 'block';
  popup.style.display = 'block';
}));
popup.addEventListener('click', closePopup);

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closePopup();
  select.classList.remove('active');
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

const escapeHtml = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

const fromRepo = r => {
  const releases = r.name.endsWith('-rilis') || r.topics.includes('apk');
  return {
    id: r.name, repo: r.name, title: escapeHtml(r.name.replace(/-rilis$/, '').replace(/[-_]+/g, ' ')),
    cat: Object.keys(catLabel).find(c => r.topics.includes(c)) || 'web',
    tech: r.language || 'GitHub', desc: r.description || '', updated: r.pushed_at,
    img: `https://opengraph.githubassets.com/1/rynnn10/${r.name}`,
    apk: releases && `${r.html_url}/releases/latest`,
    link: !releases && (r.homepage || (r.has_pages ? `https://rynnn10.github.io/${r.name}/` : r.html_url)),
  };
};

fetch('https://api.github.com/users/rynnn10/repos?per_page=100&sort=pushed')
  .then(res => res.ok ? res.json() : Promise.reject(res.status))
  .then(repos => {
    repos.forEach(r => PROJECTS.filter(p => p.repo === r.name).forEach(p => { p.updated = r.pushed_at; }));
    const known = new Set(PROJECTS.map(p => p.repo));
    const added = repos.filter(r => r.topics.includes('portfolio') && !known.has(r.name)).map(fromRepo);
    if (!added.length) return;
    const html = added.map(p => { PROJECTS.push(p); return card(p, projects.push(p) - 1); }).join('');
    projectList.insertAdjacentHTML('afterbegin', html);
    renderNumbers();
    setFilter($('[data-filter-btn].active').dataset.filterBtn);
    translate($('.projects'));
    if (!dialog.open && location.hash.includes('/')) route();   // a shared link to a new project
  })
  .catch(() => { /* offline or rate limited: the built-in list stays */ });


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
