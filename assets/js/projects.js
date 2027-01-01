// Data pameran project. Tambah project baru: tambah satu objek di sini.
// cat: game | aplikasi | web | iot
// img: true = assets/images/projects/<id>.webp   video: true = assets/videos/<id>.mp4
// play: true = projects/<id>/index.html   web: versi web game yang juga punya APK   link: web live   apk: halaman unduh   repo: nama repo GitHub
// Opsional: featured: 1, 2, ... (urutan di Karya Pilihan; masuk tampilan Pilihan; project ber-story sudah otomatis), archived (ditaruh paling belakang),
//           year (urutan Terbaru bila tidak ada tanggal GitHub), gallery: ['./assets/images/projects/<id>-2.webp', ...]
//           device: ['mobile', 'desktop', 'keyboard', 'camera', 'offline'] — isi hanya yang sudah diuji
//           previewOnly: true = hanya pratinjau (tidak ada kontrol live; semua project iot), previewNote: teks banner khusus
//           devDate: 'YYYY-MM-DD' pengerjaan terakhir (ditampilkan selama Dalam Pengembangan; tanggal repo publik menggantikannya bila lebih baru)
//           themeColor: '#rrggbb' nuansa latar di Sorotan dan kepala dialog
//           stage: 'konsep' | 'alpha' | 'beta' (hanya tampil pada project Dalam Pengembangan)
//           specs: [{ label, value }] alur dan spesifikasi singkat; isi hanya fakta yang ada di repo
// Otomatis: repo publik bertopik "portfolio" masuk sendiri (lihat script.js).
const PROJECTS = [
  { id: "whos-the-spy", devDate: "2026-12-26", year: 2026, cat: "game", title: "Who's the Spy?", tech: "Godot, GDScript, Android", video: true, img: true,
    desc: "Game pesta tebak mata-mata untuk 3 sampai 12 pemain: satu HP, WiFi, atau online." },
  { id: "catur-master", cat: "game", title: "Catur Master", tech: "Godot, GDScript, Android", video: true, img: true, repo: "Catur-Master",
    web: "https://rynnn10.github.io/Catur-Master/", apk: "https://github.com/rynnn10/Catur-Master/releases/latest/download/CaturMaster.apk",
    desc: "Catur 3D Android: 6 tingkat lawan komputer, mabar internet dan WiFi, jam catur, dan papan peringkat." },
  { id: "ucard", themeColor: "#ba3c44", featured: 2, repo: "UCard", cat: "game", title: "UCard", tech: "Godot, GDScript, Android", video: true, img: true,
    apk: "https://github.com/rynnn10/UCard/releases/latest/download/UCard.apk",
    desc: "Game kartu 3D di meja sungguhan: lawan AI atau mabar dengan teman." },
  { id: "math-puzzle", devDate: "2026-01-09", cat: "game", title: "Math Matrix", tech: "HTML, CSS, JavaScript", video: true, img: true, play: true,
    desc: "Empat mode teka-teki matematika: Arcade Blitz, Logic Puzzle, Equation, dan Crossmath." },
  { id: "tile-explorer", year: 2025, cat: "game", title: "Tile Explorer", tech: "JavaScript, Tailwind, PWA", video: true, img: true, play: true,
    desc: "Game mencocokkan ubin bertingkat dengan banyak level." },
  { id: "space-adventure", year: 2025, cat: "game", title: "Space Adventure", tech: "HTML, JavaScript", video: true, img: true, play: true,
    desc: "Hindari hujan meteor dan bertahan selama mungkin di luar angkasa." },
  { id: "game-sawit", year: 2025, cat: "game", title: "Pemanen Sawit", tech: "HTML, JavaScript", video: true, img: true, play: true,
    desc: "Tangkap tandan buah segar (TBS), hindari kelapa. Ada fakta seputar kelapa sawit." },
  { id: "sawit-energi", year: 2025, cat: "game", title: "Kuis Sawit & Energi", tech: "HTML, JavaScript, Tailwind", video: true, img: true, play: true,
    desc: "Kuis wawasan kelapa sawit dan energi terbarukan." },
  { id: "pair-animal", devDate: "2025-06-29", cat: "game", title: "Pair Cute Animal", tech: "HTML, JavaScript", video: true, img: true, play: true,
    desc: "Game mencari pasangan gambar hewan darat, laut, dan udara." },
  { id: "kuis-biologi", cat: "game", title: "Bio-Quiz", tech: "JavaScript, Tailwind, PWA", video: true, img: true, play: true,
    desc: "Kuis biologi interaktif tiga tingkat: dasar, sel & organ, genetika." },
  { id: "gunting-batu-kertas", year: 2024, cat: "game", title: "Gunting Batu Kertas", tech: "HTML, CSS, JavaScript", img: true, play: true,
    desc: "Suit klasik melawan komputer dengan efek suara." },
  { id: "sky-stacker", year: 2026, repo: "menyusun-tower-rilis", cat: "game", title: "Sky Stacker", tech: "JavaScript, Canvas, Android", video: true, img: true,
    web: "https://rynnn10.github.io/menyusun-tower-rilis/", apk: "https://github.com/rynnn10/menyusun-tower-rilis/releases/latest/download/SkyStacker.apk",
    desc: "Susun lantai setinggi mungkin: 10 level, lawan komputer, dan peringkat online." },
  { id: "momo-games", themeColor: "#5498ca", featured: 4, cat: "game", title: "Momo Games", tech: "Godot, GDScript, Android", video: true, img: true, repo: "momo-games-rilis",
    web: "https://rynnn10.github.io/momo-games-rilis/", apk: "https://github.com/rynnn10/momo-games-rilis/releases/latest/download/MomoGames.apk",
    desc: "Platformer 2D bergaya piksel: 50 level, 13 karakter dengan jurus masing-masing, boss, dan mabar." },
  { id: "tebang-pohon", themeColor: "#9e6b2b", featured: 3, year: 2025, repo: "rimba-tycoon-rilis", web: "https://rynnn10.github.io/rimba-tycoon-rilis/play/", apk: "https://github.com/rynnn10/rimba-tycoon-rilis/releases/latest/download/RimbaTycoon.apk", cat: "game", title: "Rimba Tycoon", tech: "Godot, GDScript, Android", video: true, img: true,
    desc: "Game arcade tebang pohon: babak 60 detik, perburuan bos, petualangan, dan mabar." },
  { id: "billiard", devDate: "2026-12-03", year: 2026, repo: "billiard-mabar-rilis", cat: "game", title: "Billiard Mabar", tech: "Godot, GDScript, Android", video: true, img: true,
    apk: "https://github.com/rynnn10/billiard-mabar-rilis/releases/latest",
    desc: "Billiard 8-ball & 9-ball: lawan komputer, 2 pemain 1 HP, Wi-Fi/hotspot, dan online." },
  { id: "monopoli", themeColor: "#dd8732", featured: 1, repo: "juragan-nusantara-rilis", cat: "game", title: "Nusapoli", tech: "Godot, GDScript, Android", video: true, img: true,
    web: "https://rynnn10.github.io/juragan-nusantara-rilis/main/", apk: "https://github.com/rynnn10/juragan-nusantara-rilis/releases/latest/download/Nusapoli.apk",
    desc: "Game papan ala monopoli bertema Nusantara." },
  { id: "kuis-konservasi", cat: "game", title: "Kuis Konservasi Alam", tech: "HTML, JavaScript", img: true, repo: "Kuis-Konservasi-UAS",
    link: "https://rynnn10.github.io/Kuis-Konservasi-UAS/",
    desc: "Kuis latihan ujian: konservasi alam." },
  { id: "kuis-manlingsos", cat: "game", title: "Kuis Lingkungan & Sosial", tech: "HTML, JavaScript", img: true, repo: "Kuis-Manajamen-Lingkungan-Sosial",
    link: "https://rynnn10.github.io/Kuis-Manajamen-Lingkungan-Sosial/",
    desc: "Kuis latihan ujian: manajemen lingkungan sosial perkebunan." },
  { id: "kuis-ekoper", cat: "game", title: "Kuis Usahatani", tech: "HTML, JavaScript", img: true, repo: "Kuis-Ekoper-Analisis-Usaha-Tani",
    link: "https://rynnn10.github.io/Kuis-Ekoper-Analisis-Usaha-Tani/",
    desc: "Kuis latihan ujian: analisa usahatani dan ekonomi pertanian." },
  { id: "kuis-msdm", cat: "game", title: "Kuis MSDM", tech: "HTML, JavaScript", img: true, repo: "Kuis-MSDM-Hubungan-Industrial",
    link: "https://rynnn10.github.io/Kuis-MSDM-Hubungan-Industrial/",
    desc: "Kuis latihan ujian: MSDM dan hubungan industrial." },

  { id: "panen", devDate: "2026-07-24", year: 2026, story: {"problem": "Rotasi panen, produksi harian, dan buah restan di TPH memakai data yang sama, tetapi mudah tercatat berulang di tempat berbeda.", "solution": "Satu kali isi untuk tiga fitur: menu sesuai peran, bisa dipakai tanpa sinyal, peringatan restan lebih dari 24 jam, dan laporan PDF/Excel.", "result": "Versi 3.3.2 berjalan di Android dan web untuk mandor, KCS, asisten, dan manajer kebun."}, cat: "aplikasi", title: "Manajemen Panen Sawit", tech: "React Native (Expo), Supabase, Android", video: true, img: true,
    desc: "Rotasi panen, produksi vs target, dan pantauan restan TPH untuk mandor hingga manajer kebun." },
  { id: "monit-gulma", devDate: "2026-12-03", year: 2026, repo: "smart-sensus", story: {"problem": "Sensus di kebun (gulma, hama, pokok abnormal, produksi) dicatat manual lalu direkap ulang, padahal sinyal di blok sering hilang.", "solution": "Aplikasi Android dengan mode jalan per pokok, titik GPS, simpan tanpa sinyal lalu sinkron, peta TPH, dan ekspor Excel.", "result": "Dirilis sebagai APK versi 1.16.0 dengan pembaruan langsung dari dalam aplikasi."}, cat: "aplikasi", title: "SMART Sensus", tech: "Capacitor, Android, Apps Script", img: true, video: true,
    apk: "https://github.com/rynnn10/smart-sensus/releases/latest",
    desc: "Aplikasi sensus kebun dengan peta TPH dari GPS, jalur sensus, dan tren data." },
  { id: "buku-interaktif", devDate: "2026-07-30", year: 2026, cat: "aplikasi", title: "Roda Siklus Kebun", tech: "Vite, React, Android", video: true, img: true,
    desc: "Buku SOP interaktif kebun kelapa sawit dengan kuis dan progres tersimpan." },
  { id: "deteksi-tbs", devDate: "2026-12-29", year: 2026, repo: "apkdeteksitbs", cat: "aplikasi", video: true, img: true, title: "Deteksi Kematangan TBS", tech: "Android, React, ONNX (YOLO)",
    desc: "Aplikasi Android penilai kematangan tandan sawit dari foto: deteksi langsung di HP, riwayat, dan statistik." },
  { id: "saferoute", year: 2026, repo: "saferouter", cat: "aplikasi", img: "assets/images/projects/saferoute.svg", title: "SafeRoute Jogja", tech: "Kotlin, Leaflet, OpenStreetMap",
    desc: "Keamanan pribadi: peta zona rawan, rute pejalan kaki yang menghindarinya, dan tombol panik SMS." },
  { id: "rekap-foto", devDate: "2026-11-11", cat: "aplikasi", img: "assets/images/projects/rekap-foto.svg", title: "Rekap Foto", tech: "Kotlin, Android",
    desc: "Shortcut HP untuk merekap foto kegiatan." },

  { id: "magic-converter", devDate: "2026-04-05", cat: "web", title: "Magic Converter", tech: "JavaScript, Tailwind, Apps Script", video: true, img: true, play: true,
    desc: "Ubah gambar ke Word/Excel, gabung PDF, dan alat PPT." },
  { id: "hand-tracker", devDate: "2025-12-15", year: 2025, device: ["camera"], cat: "web", title: "AI Hand Tracker", tech: "MediaPipe Hands, JavaScript", video: true, img: true, play: true,
    desc: "Hitung jari lewat kamera secara real-time. Butuh izin kamera." },

  { id: "ngengat", devDate: "2026-07-21", specs: [{ label: "Alur", value: "Sensor IR dan DHT22 → ESP8266 → dashboard" }, { label: "Aktuator", value: "Lampu UV dan relay terjadwal" }, { label: "Integrasi", value: "RTC, Telegram, pemantauan baterai" }], year: 2026, cat: "iot", previewOnly: true, title: "Dashboard Tangkapan Ngengat", tech: "ESP8266, DHT22, RTC, Telegram, Android, JavaScript", video: true, img: true,
    desc: "Monitoring real-time light trap penangkap ngengat: sensor IR, lampu UV, relay terjadwal, dan baterai." },
  { id: "sanyo-dashboard", devDate: "2026-07-02", specs: [{ label: "Alur", value: "Sensor ultrasonik → WeMos D1 Mini → MQTT → aplikasi Android atau web" }, { label: "Aktuator", value: "Relay pompa air" }, { label: "Cadangan", value: "Tombol fisik" }], year: 2026, repo: "Smart-Sanyo-Control", story: {"problem": "Pompa air harus dinyalakan dan dimatikan manual, dan isi tandon tidak kelihatan dari jauh.", "solution": "WeMos D1 Mini dengan sensor ultrasonik mengukur air dan mengatur relay, dikendalikan lewat MQTT dari aplikasi Android atau web, dengan tombol fisik sebagai cadangan.", "result": "Firmware versi 2.8.1, aplikasi Android 3.6.0, dan dashboard web yang bisa diakses online."}, cat: "iot", previewOnly: true, title: "Smart Sanyo Control", tech: "WeMos D1 Mini, MQTT, Android, Kotlin", video: true, img: true,
    desc: "Monitoring level tandon dan kontrol otomatis pompa air dari web atau aplikasi Android." },
  { id: "laser-kipas", specs: [{ label: "Alur", value: "Sensor laser pintu → ESP32 → notifikasi Telegram" }, { label: "Kontrol", value: "Kipas jarak jauh" }, { label: "Integrasi", value: "MQTT, Firebase, BLE" }], cat: "iot", previewOnly: true, title: "Keamanan Laser & Kontrol Kipas", tech: "ESP32, Telegram, MQTT, Firebase, BLE", img: true,
    desc: "Sensor laser pintu dengan notifikasi Telegram dan kendali kipas jarak jauh." },
  { id: "esp8266-dashboard", specs: [{ label: "Alur", value: "ESP8266 dan perangkat Bluetooth → aplikasi Android atau PWA" }, { label: "Keamanan", value: "Dikunci PIN" }], cat: "iot", previewOnly: true, title: "IoT Dashboard", tech: "ESP8266, Android, Bluetooth LE, PWA", video: true, img: true,
    desc: "Satu aplikasi untuk memantau dan mengendalikan perangkat ESP8266 serta alat Bluetooth, dikunci PIN." },
  { id: "iot-logger", specs: [{ label: "Alur", value: "Sensor DHT dan IR → ESP8266 → penyimpanan lokal → HTTPS" }, { label: "Integrasi", value: "RTC, LittleFS" }], cat: "iot", previewOnly: true, img: "assets/images/projects/iot-logger.svg", title: "Wemos IoT Logger", tech: "ESP8266, RTC, DHT, IR, LittleFS",
    desc: "Perekam data sensor yang menyimpan lokal dan mengirim lewat HTTPS." },
  { id: "suhu-kulkas", specs: [{ label: "Alur", value: "Sensor DHT → WeMos D1 Mini → MQTT" }, { label: "Jaringan", value: "Banyak jaringan Wi-Fi" }], cat: "iot", previewOnly: true, img: "assets/images/projects/suhu-kulkas.svg", title: "Suhu Kulkas Mini", tech: "WeMos D1 Mini, DHT, MQTT",
    desc: "Pemantau suhu kulkas mini lewat MQTT dengan dukungan banyak jaringan Wi-Fi." },
  { id: "car-wifi", specs: [{ label: "Alur", value: "Halaman web → Wi-Fi → ESP8266 → mobil mainan" }], cat: "iot", previewOnly: true, img: "assets/images/projects/car-wifi.svg", title: "Car Wi-Fi", tech: "ESP8266",
    desc: "Mobil mainan yang dikendalikan dari halaman web lewat Wi-Fi." },
];

// versi rilis terbaru dari versions.js (disinkronkan otomatis)
if (typeof VERSIONS === 'object') for (const p of PROJECTS) {
  const release = VERSIONS[p.repo];
  if (!release) continue;
  p.version = release.tag;
  p.release = release;
  p.updated = release.date;
  if (release.web && !p.previewOnly) p.web ||= release.web;   // found by the sync; a hand-written one wins
  if (release.img) { p.img = release.img; p.video = false; }   // a newer picture beats the old video
  if (release.video) p.video = true;   // preview.mp4 of that release, stored by the sync
}

// status dari status.js (diatur lewat /#admin). ALL_PROJECTS tetap utuh untuk panel admin dan pemeriksaan.
const ALL_PROJECTS = [...PROJECTS];
for (let i = PROJECTS.length - 1; i >= 0; i--) {
  const status = typeof PROJECT_STATUS === 'object' && PROJECT_STATUS[PROJECTS[i].id];
  if (status === 'hidden') PROJECTS.splice(i, 1);
  // belum selesai: tetap terlihat, tanpa tombol coba/unduh dan tidak masuk Pilihan
  else if (status === 'dev') PROJECTS[i] = { ...PROJECTS[i], dev: true, play: false, web: '', link: '', apk: '', featured: false, story: undefined };
}
