// halaman p/<id>/: bagikan, salin link, dan event klik. Kunjungan halaman dihitung GoatCounter sendiri.
'use strict';

const trackEvent = (path, title) => {
  if (window.goatcounter && typeof window.goatcounter.count === 'function') window.goatcounter.count({ path, title, event: true });
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-event]');
  if (el) trackEvent(`/event/${el.dataset.event}`, el.dataset.event);
});

// no copying or saving from the page (a deterrent, not protection)
['contextmenu', 'copy', 'cut', 'dragstart'].forEach(type => document.addEventListener(type, e => e.preventDefault()));

const share = document.querySelector('[data-share]');
const label = share.querySelector('span');
share.addEventListener('click', async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  if (navigator.share) {
    try { await navigator.share({ title: document.title, url }); } catch { /* closed by the visitor */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    label.textContent = share.dataset.copied;
  } catch {
    prompt(share.dataset.ask, url);
  }
});
