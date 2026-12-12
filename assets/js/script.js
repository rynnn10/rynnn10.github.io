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

// language: Indonesian is the source. Other languages open the page through Google's website
// translator (translate.goog), which covers every language without shipping dictionaries.
const languages = ['id', 'en', 'ms', 'jv', 'su', 'ar', 'zh-CN', 'zh-TW', 'ja', 'ko', 'hi', 'bn', 'ta', 'th', 'vi', 'tl', 'km', 'my', 'lo',
  'es', 'pt', 'fr', 'de', 'it', 'nl', 'ru', 'uk', 'pl', 'cs', 'ro', 'hu', 'el', 'sv', 'no', 'da', 'fi', 'tr', 'fa', 'ur', 'iw', 'sw', 'am', 'zu', 'af'];
const SITE = 'rynnn10.github.io';
const langSelect = $('#lang');
const currentLang = new URLSearchParams(location.search).get('_x_tr_tl') || 'id';

langSelect.innerHTML = languages.map(code => {
  const tag = code === 'iw' ? 'he' : code;
  const name = new Intl.DisplayNames([tag], { type: 'language' }).of(tag);
  return `<option value="${code}">${name}</option>`;
}).join('');
langSelect.value = currentLang;

langSelect.addEventListener('change', () => {
  const lang = langSelect.value;
  // theme goes along because the translated page is a different origin with its own storage
  location.href = lang === 'id'
    ? `https://${SITE}/?theme=${root.dataset.theme}`
    : `https://${SITE.replaceAll('.', '-')}.translate.goog/?theme=${root.dataset.theme}&_x_tr_sl=id&_x_tr_tl=${lang}&_x_tr_hl=${lang}`;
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
projectList.innerHTML = projects.map((p, i) => `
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
  </li>`).join('');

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

const openProject = p => {
  $('[data-dialog-media]').innerHTML = media(p, `controls ${motion ? 'autoplay' : ''}`);
  $('[data-dialog-title]').textContent = p.title;
  $('[data-dialog-tech]').textContent = p.tech;
  // fresh element each time so Google Translate picks the new text up
  $('[data-dialog-desc]').innerHTML = `<span>${p.desc}</span>`;

  [['play', p.play && `./projects/${p.id}/index.html`], ['apk', p.apk], ['link', p.link]].forEach(([name, href]) => {
    const a = $(`[data-dialog-${name}]`);
    a.hidden = !href;
    if (href) a.href = href;
  });

  dialog.showModal();
  if (motion) $('video', dialog)?.play().catch(() => {});
};

featured.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) openProject(PROJECTS.find(p => p.id === btn.dataset.open));
});

projectList.addEventListener('click', e => {
  const card = e.target.closest('[data-project]');
  if (card) openProject(projects[card.dataset.project]);
});

$('[data-dialog-close]').addEventListener('click', () => dialog.close());
// a click on the backdrop targets the dialog itself, outside its box
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
});
dialog.addEventListener('close', () => { $('[data-dialog-media]').innerHTML = ''; });


/* ---------- numbers and skills, both derived from the project list ---------- */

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

const skillList = $('[data-skills]');
skillList.innerHTML = skills.map(s => `
  <li class="skills-item">
    <div class="title-wrapper">
      <h5 class="h5">${s.name}</h5>
      <data value="${s.list.length}">${s.list.length} project</data>
    </div>
    <div class="skill-progress-bg">
      <div class="skill-progress-fill" style="width: ${s.list.length / skills[0].list.length * 100}%;"></div>
    </div>
    <p class="skill-proof notranslate">${s.list.map(p => `<button data-open="${p.id}">${p.title}</button>`).join('')}</p>
  </li>`).join('');

skillList.addEventListener('click', e => {
  const btn = e.target.closest('[data-open]');
  if (btn) openProject(PROJECTS.find(p => p.id === btn.dataset.open));
});


/* ---------- filters, navigation ---------- */

const select = $('[data-select]');
const filterBtns = $$('[data-filter-btn]');

const setFilter = value => {
  featured.hidden = value !== 'all';
  filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filterBtn === value));
  $('[data-select-value]').textContent = $(`[data-select-item="${value}"]`).textContent;
  $$('[data-filter-item]').forEach(item =>
    item.classList.toggle('active', value === 'all' || item.dataset.category === value));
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
};
navLinks.forEach(link => link.addEventListener('click', () => showPage(link.dataset.navLink)));
$$('[data-goto]').forEach(btn => btn.addEventListener('click', () => {
  setFilter(btn.dataset.goto);
  showPage('project');
}));

const sidebar = $('[data-sidebar]');
$('[data-sidebar-btn]').addEventListener('click', () => sidebar.classList.toggle('active'));


/* ---------- quotes ---------- */

const quotes = $$('.quote');
const dots = $('[data-quote-dots]');
dots.innerHTML = [...quotes].map((_, i) => `<button aria-label="Kutipan ${i + 1}"></button>`).join('');
let quote = 0;
const showQuote = n => {
  quote = (n + quotes.length) % quotes.length;
  quotes.forEach((q, i) => q.classList.toggle('active', i === quote));
  [...dots.children].forEach((d, i) => d.classList.toggle('active', i === quote));
};
[...dots.children].forEach((d, i) => d.addEventListener('click', () => showQuote(i)));
showQuote(0);
if (motion) setInterval(() => { if (!$('.quotes:hover')) showQuote(quote + 1); }, 6000);


/* ---------- contact: open WhatsApp with the message ready to send ---------- */

const form = $('#contact-form');
const preview = $('[data-preview]');

const waText = () => {
  const data = new FormData(form);
  return `Halo Riyan, saya ${data.get('fullname') || '…'}.\nTopik: ${data.get('topic')}\n\n${data.get('message') || '…'}`;
};
const updatePreview = () => { preview.textContent = waText(); };
form.addEventListener('input', updatePreview);
updatePreview();

form.addEventListener('submit', e => {
  e.preventDefault();
  window.open(`https://wa.me/6282275894842?text=${encodeURIComponent(waText())}`, '_blank', 'noopener');
});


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

  $$('.stat, .service-item, .timeline-item, .skills-item, .feature, .project-item, .road-item, .gallery-list li, .contact-cards li')
    .forEach(el => { el.classList.add('reveal'); revealer.observe(el); });

  // 3D tilt + glow following the cursor
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.service-item, .project-card, .contact-card').forEach(card => {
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
