// Halaman Perjalanan: lightbox foto dan aktivitas GitHub terbaru. Dimuat setelah script.js.
'use strict';

/* ---------- photo lightbox ---------- */

const lightbox = $('#popup');
const lightboxImage = $('#popupImage');
let album = [], shown = 0;

const showPhoto = n => {
  shown = (n + album.length) % album.length;
  lightboxImage.src = album[shown].src;
  lightboxImage.alt = album[shown].alt;
  lightbox.classList.remove('zoomed');
  $('[data-lb-count]').textContent = album.length > 1 ? `${shown + 1} / ${album.length}` : '';
};

// also used by the project dialog
const openPhotos = (list, at) => {
  album = list;
  $$('[data-lb]').forEach(b => { b.hidden = album.length < 2; });
  showPhoto(at);
  lightbox.showModal();
};

$$('[data-zoom]').forEach(img => {
  const open = () => {
    // photos of one gallery can be paged through; the profile photo stands alone
    const list = img.closest('.gallery-list') ? [...$$('.gallery-list [data-zoom]')] : [img];
    openPhotos(list, list.indexOf(img));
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
  else if (e.target.closest('[data-lb-zoom]')) lightbox.classList.toggle('zoomed');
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
  if (photoStart !== null && Math.abs(dx) > 40 && !lightbox.classList.contains('zoomed')) showPhoto(shown + (dx < 0 ? forward() : -forward()));
  photoStart = null;
});


/* ---------- recent GitHub activity, from the same cached list as the projects ---------- */

// only repositories that belong to a project shown on this site
reposReady.then(repos => {
  const list = repos
    .map(r => ({ repo: r, project: PROJECTS.find(p => p.repo === r.name) }))
    .filter(x => x.project)
    .sort((a, b) => Date.parse(b.repo.pushed_at) - Date.parse(a.repo.pushed_at))
    .slice(0, 6);
  if (!list.length) return;   // no network and no cache: the section stays hidden
  $('[data-activity-list]').innerHTML = list.map(({ repo, project }) => `
    <li>
      <a href="#project/${escapeHtml(project.id)}" class="notranslate">${project.title}</a>
      <span class="notranslate">${new Date(repo.pushed_at).toLocaleDateString(lang, { dateStyle: 'medium' })}</span>
      ${project.previewOnly ? '' : `<a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">Kode</a>`}
    </li>`).join('');
  $('[data-activity]').hidden = false;
  translate($('[data-activity]'));
});
