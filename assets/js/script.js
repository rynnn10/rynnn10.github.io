'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => root.querySelectorAll(sel);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


// sidebar toggle (mobile)
const sidebar = $('[data-sidebar]');
$('[data-sidebar-btn]').addEventListener('click', () => sidebar.classList.toggle('active'));


// testimonials modal
const modalContainer = $('[data-modal-container]');
const overlay = $('[data-overlay]');

const toggleModal = () => {
  modalContainer.classList.toggle('active');
  overlay.classList.toggle('active');
};

$$('[data-testimonials-item]').forEach(item => item.addEventListener('click', () => {
  const avatar = $('[data-testimonials-avatar]', item);
  $('[data-modal-img]').src = avatar.src;
  $('[data-modal-img]').alt = avatar.alt;
  $('[data-modal-title]').innerHTML = $('[data-testimonials-title]', item).innerHTML;
  $('[data-modal-text]').innerHTML = $('[data-testimonials-text]', item).innerHTML;
  toggleModal();
}));

$('[data-modal-close-btn]').addEventListener('click', toggleModal);
overlay.addEventListener('click', toggleModal);


// project cards
const catLabel = { game: 'Game', aplikasi: 'Aplikasi', web: 'Web', iot: 'IoT' };
const catIcon = { game: 'game-controller-outline', aplikasi: 'phone-portrait-outline', web: 'globe-outline', iot: 'hardware-chip-outline' };

const media = p => p.img
  ? `<img src="${p.img === true ? `./assets/images/projects/${p.id}.webp` : p.img}" alt="${p.title}" loading="lazy">`
  : `<span class="project-placeholder ${p.cat}"><ion-icon name="${catIcon[p.cat]}"></ion-icon></span>`;

const projectList = $('[data-project-list]');
projectList.innerHTML = PROJECTS.map((p, i) => `
  <li class="project-item active" data-filter-item data-category="${p.cat}">
    <button class="project-card" data-project="${i}">
      <figure class="project-img">
        <div class="project-item-icon-box"><ion-icon name="eye-outline"></ion-icon></div>
        ${media(p)}
        ${p.play ? '<span class="project-badge">Playable</span>' : ''}
      </figure>
      <h3 class="project-title">${p.title}</h3>
      <p class="project-category">${catLabel[p.cat]}</p>
    </button>
  </li>`).join('');

const dialog = $('[data-project-dialog]');

projectList.addEventListener('click', e => {
  const card = e.target.closest('[data-project]');
  if (!card) return;
  const p = PROJECTS[card.dataset.project];

  $('[data-dialog-media]').innerHTML = media(p);
  $('[data-dialog-title]').textContent = p.title;
  $('[data-dialog-tech]').textContent = p.tech;
  $('[data-dialog-desc]').textContent = p.desc;

  const play = $('[data-dialog-play]');
  play.hidden = !p.play;
  if (p.play) play.href = `./projects/${p.id}/index.html`;

  const link = $('[data-dialog-link]');
  link.hidden = !p.link;
  if (p.link) link.href = p.link;

  dialog.showModal();
});

$('[data-dialog-close]').addEventListener('click', () => dialog.close());
// a click on the backdrop targets the dialog itself, outside its box
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
});


// filters (buttons on large screens, select on small ones)
const select = $('[data-select]');
const filterBtns = $$('[data-filter-btn]');

const setFilter = label => {
  const value = label.toLowerCase();
  $('[data-selecct-value]').innerText = label;
  filterBtns.forEach(b => b.classList.toggle('active', b.innerText.toLowerCase() === value));
  $$('[data-filter-item]').forEach(item =>
    item.classList.toggle('active', value === 'all' || item.dataset.category === value));
};

select.addEventListener('click', () => select.classList.toggle('active'));
$$('[data-select-item]').forEach(btn => btn.addEventListener('click', () => {
  select.classList.remove('active');
  setFilter(btn.innerText);
}));
filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.innerText)));


// page navigation: matched by name, not by index
const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

navLinks.forEach(link => link.addEventListener('click', () => {
  const name = link.dataset.navLink;
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === name));
  navLinks.forEach(l => l.classList.toggle('active', l === link));
  window.scrollTo(0, 0);
}));


// contact form: hand the message to the visitor's mail app
$('#contact-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const data = new FormData(this);
  const subject = encodeURIComponent(`Pesan portofolio dari ${data.get('fullname')}`);
  const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('fullname')} <${data.get('email')}>`);
  window.location.href = `mailto:bbgriyanaza@gmail.com?subject=${subject}&body=${body}`;
});


// avatar popup
const popup = $('#popup');
const popupImage = $('#popupImage');

const closePopup = () => {
  popup.classList.remove('show-popup');
  popup.style.display = 'none';
  popupImage.style.display = 'none';
};

$('#pp').addEventListener('click', () => {
  popupImage.style.display = 'block';
  popup.style.display = 'block';
  popup.classList.add('show-popup');
});
popup.addEventListener('click', closePopup);


// Esc and outside click
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (modalContainer.classList.contains('active')) toggleModal();
  closePopup();
  select.classList.remove('active');
});
document.addEventListener('click', e => {
  if (!select.contains(e.target)) select.classList.remove('active');
});


/* ---------- animations (all skipped when the visitor prefers reduced motion) ---------- */

if (!reducedMotion) {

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

  $$('.service-item, .testimonials-item, .timeline-item, .skills-item, .project-item, .blog-post-item')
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
  let dots = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(110, Math.round(canvas.width * canvas.height / 14000));
    dots = Array.from({ length: count }, () => ({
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
    ctx.fillStyle = 'hsl(45, 100%, 72%)';
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;

      const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (dist > 0 && dist < 120) {
        d.x += (d.x - mouse.x) / dist * 2;
        d.y += (d.y - mouse.y) / dist * 2;
      }

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < dots.length; j++) {
        const gap = Math.hypot(d.x - dots[j].x, d.y - dots[j].y);
        if (gap < 110) {
          ctx.strokeStyle = `hsla(45, 100%, 72%, ${(1 - gap / 110) * 0.35})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  })();
}
