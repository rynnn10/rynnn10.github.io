// Halaman Kontak: pesan WhatsApp, templat, dan lokasi. Dimuat setelah script.js ($, t, trackEvent, motion).
'use strict';

/* ---------- contact: open WhatsApp with the message ready to send ---------- */

const form = $('#contact-form');
const preview = $('[data-preview]');

let place = '';   // address picked on the map, empty when none

const waText = () => {
  const data = new FormData(form);
  return `${t('Halo Riyan, saya')} ${data.get('fullname') || '…'}.\n${t('Topik')}: ${t(data.get('topic'))}\n${place && `${t('Lokasi')}: ${place}\n`}\n${data.get('message') || '…'}`;
};
const updatePreview = () => {
  preview.textContent = waText();
  const ready = form.elements.fullname.value.trim() && form.elements.message.value.trim();
  const line = $('[data-ready]');
  line.textContent = t(ready ? 'Pesan siap dikirim.' : 'Isi nama dan pesan dulu.');
  line.classList.toggle('ok', !!ready);
};
form.addEventListener('input', updatePreview);
updatePreview();

form.addEventListener('submit', e => {
  e.preventDefault();
  trackEvent('/event/whatsapp', 'whatsapp');
  window.open(`https://wa.me/6282275894842?text=${encodeURIComponent(waText())}`, '_blank', 'noopener');
});

// for visitors without WhatsApp on this device
$('[data-copy-wa]').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(waText());
    showNote(t('Pesan disalin'));
  } catch {
    showNote(t('Gagal menyalin, pilih teks di pratinjau.'));
  }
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


// bookmarked projects go under whatever is already typed
const favButton = $('[data-insert-fav]');
const showFavButton = () => { favButton.hidden = !favs.size; };
document.addEventListener('favs-change', showFavButton);
showFavButton();
favButton.addEventListener('click', () => {
  const box = form.elements.message;
  const lines = PROJECTS.filter(p => favs.has(p.id) && !box.value.includes(pageUrl(p.id))).map(p => `- ${p.title}: ${pageUrl(p.id)}`);
  if (!lines.length) return;
  box.value = [box.value.trimEnd(), `${t('Project favorit')}:\n${lines.join('\n')}`].filter(Boolean).join('\n\n');
  updatePreview();
});

/* ---------- #contact?report=<id>: a bug report or idea about one project, ready to fill in ---------- */
const reportFromHash = () => {
  const id = location.hash.match(/^#contact\?report=([\w-]+)/)?.[1];
  if (!id) return;
  history.replaceState(null, '', '#contact');   // a reload must not write the draft again
  const p = PROJECTS.find(x => x.id === id);
  if (!p) return;
  const box = form.elements.message;
  const typed = box.value.trim() && !Object.values(drafts).includes(box.value);
  form.elements.topic.value = 'Laporan Bug / Saran';
  if (!typed || confirm(t('Ganti pesan yang sudah kamu tulis dengan templat?'))) {
    const head = `${t('Laporan untuk')}: ${[p.title, p.version].filter(Boolean).join(' ')}\n\n${t('Bug atau saran saya')}: `;
    box.value = drafts.report = `${head}\n\n${t('HP / browser yang dipakai')}: `;
    // after the page has switched: the cursor waits where the report is written
    setTimeout(() => {
      box.scrollIntoView({ block: 'center', behavior: motion ? 'smooth' : 'auto' });
      box.focus({ preventScroll: true });
      box.setSelectionRange(head.length, head.length);
    }, 350);
  }
  updatePreview();
};
window.addEventListener('hashchange', reportFromHash);
reportFromHash();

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

// on touch screens the map starts locked, so a finger scrolls the page past it
const lockBtn = $('[data-map-lock]');
let mapUnlocked = false;
const applyMapLock = () => {
  [map.dragging, map.touchZoom].forEach(h => h[mapUnlocked ? 'enable' : 'disable']());
  lockBtn.textContent = t(mapUnlocked ? 'Kunci Peta' : 'Aktifkan Geser Peta');
  lockBtn.setAttribute('aria-pressed', mapUnlocked);
};
lockBtn.addEventListener('click', () => { mapUnlocked = !mapUnlocked; applyMapLock(); });

const showPoint = zoom => {
  if (!map || !point) return;
  marker.setStyle({ color: accent }).setLatLng(point).addTo(map);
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
    if (matchMedia('(max-width: 768px), (pointer: coarse)').matches) {
      lockBtn.hidden = false;
      applyMapLock();
    }
    marker = L.circleMarker([0, 0], { radius: 9, fillOpacity: 0.6 });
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

// script.js already routed before this file ran: opening #contact directly still needs the map
if ($('[data-page="contact"].active')) document.dispatchEvent(new Event('contact-open'));
