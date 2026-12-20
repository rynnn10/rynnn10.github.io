# Bahan Diskusi: Web Profil & Pusat Project Riyan

Dokumen untuk berdiskusi dengan web developer lain: apa isi web ini, cara kerjanya, cara mengubahnya, keterbatasannya, dan ide lanjutan. Keadaan per 20 Desember 2026.

> Repo ini publik, jadi dokumen ini juga bisa dibaca siapa saja. Jangan tulis password, API key, atau data pribadi di sini.

---

## 1. Ringkasan

| Hal | Isi |
|---|---|
| Alamat | https://rynnn10.github.io/ |
| Kode | https://github.com/rynnn10/rynnn10.github.io (branch `main`) |
| Tujuan | Profil pribadi sekaligus pusat penyimpanan project: web, game, aplikasi, dan IoT |
| Teknologi | HTML, CSS, JavaScript biasa. Tanpa framework, tanpa build, tanpa server sendiri |
| Hosting | GitHub Pages (gratis). Setiap push ke `main` terbit otomatis, biasanya 1–3 menit |
| Asal tampilan | Template vCard, lalu banyak diubah |
| Isi | 34 project: 19 game, 6 aplikasi, 2 web, 7 IoT. 10 bisa dicoba di browser, 7 punya APK, 15 punya video |

## 2. Struktur folder

```
index.html              seluruh halaman (satu file, 5 bagian)
assets/css/style.css    semua gaya
assets/js/projects.js   data project (satu array)
assets/js/script.js     semua logika
assets/js/i18n.js       terjemahan
assets/images/          foto, ikon, gambar project (projects/<id>.webp)
assets/videos/          video pendek project (<id>.mp4)
assets/cv/              sumber CV (cv.html + foto.jpg)
assets/CV-Riyan.pdf     CV yang diunduh pengunjung
projects/<id>/          salinan project web/game yang bisa dimainkan
join/ , .well-known/    halaman undangan room UCard dan verifikasi app link Android
.nojekyll               mematikan Jekyll supaya folder .well-known ikut terbit
```

Urutan script di `index.html`: Leaflet, `i18n.js`, GoatCounter, `projects.js`, `script.js`. `script.js` bergantung pada `I18N`, `LANGUAGES`, dan `PROJECTS`.

## 3. Layanan luar

| Layanan | Dipakai untuk | Kalau gagal |
|---|---|---|
| Google Fonts (Poppins) | huruf | pakai huruf bawaan |
| Ionicons 7.1.0 (unpkg) | ikon | ikon hilang |
| Leaflet 1.9.4 (unpkg, dengan integrity hash) | peta di Kontak | peta tidak muncul, form tetap jalan |
| Tile OpenStreetMap | gambar peta | peta kosong |
| Nominatim (OpenStreetMap) | koordinat menjadi nama tempat | pesan hanya berisi link titik peta |
| GitHub API | project baru otomatis dan tanggal "Diperbarui" | daftar bawaan tetap tampil |
| GoatCounter (`rynnn10.goatcounter.com`) | statistik tanpa cookie | tidak ada statistik |
| wa.me | mengirim pesan | tidak bisa kirim |

Batas penggunaan: GitHub API tanpa login 60 permintaan per jam per pengunjung. Nominatim dan tile OSM untuk pemakaian ringan; kalau pengunjung ramai, ganti ke penyedia berbayar atau yang punya API key.

## 4. Halaman dan alamat

Lima bagian dalam satu `index.html`, hanya satu yang tampil. Alamat memakai hash:

| Alamat | Tampil |
|---|---|
| `#about` | Tentang |
| `#resume` | Resume |
| `#project` | Project |
| `#journey` | Perjalanan |
| `#contact` | Kontak |
| `#project/<id>` | Project dengan detail satu project terbuka (bisa dibagikan) |

`route()` di `script.js` membaca hash saat muat dan saat berubah, jadi refresh dan tombol Back berfungsi.

## 5. Fitur

### 5.1 Sidebar
Foto (bisa diperbesar), nama beranimasi, teks mengetik (Programmer, Game Developer, IoT Maker, Web Developer), email, lokasi, link GitHub, Instagram, YouTube, Facebook. Di HP, detailnya dilipat.

### 5.2 Tentang
Perkenalan; tombol Lihat Project, Hubungi Saya, Unduh CV; tiga angka (jumlah project, bisa dicoba, video) yang dihitung dari data; empat kartu bidang yang langsung menyaring project; kutipan tokoh yang bisa digeser (jari atau mouse), punya titik navigasi, dan berganti otomatis tiap 6 detik.

### 5.3 Resume
Pendidikan, prestasi, Unduh CV, dan keahlian. Angka keahlian **tidak diketik manual**: `renderNumbers()` mencocokkan teks `tech` tiap project dengan pola (misalnya `/ESP|WeMos/`), lalu menampilkan jumlah dan nama project sebagai bukti.

### 5.4 Project (pusat penyimpanan)
- **Project Unggulan:** project yang punya `story` (masalah, solusi, hasil). Tersembunyi saat menyaring atau mencari.
- **Cari:** mencocokkan nama, teknologi, dan deskripsi (termasuk terjemahannya).
- **Kategori:** Semua, Game, Aplikasi, Web, IoT. Berlaku bersama kotak cari.
- **Tombol langsung di bawah kartu:** Coba (main di browser), Buka (web live), Unduh APK.
- **Detail (dialog):** media, teknologi, deskripsi, tanggal terakhir diperbarui, tombol aksi, Salin link.
- **Video:** hanya diputar saat kartu terlihat di layar. Kalau animasi dimatikan, diputar saat disorot.

### 5.5 Perjalanan
Lini masa dari riwayat upload di GitHub dan galeri foto.

### 5.6 Kontak
Form: nama, topik, lokasi (opsional), pesan, dan pratinjau. Tombol **Kirim** membuka WhatsApp dengan teks siap kirim; pengunjung yang menekan kirim. Tidak ada data yang disimpan di web ini.

Format pesan:
```
Halo Riyan, saya <nama>.
Topik: <topik>
Lokasi: <negara, provinsi, kota, kecamatan, kelurahan>
https://maps.google.com/?q=<lat>,<lng>

<pesan>
```

Lokasi:
- Saat Kontak pertama kali dibuka, browser meminta izin lokasi. Kalau diizinkan, peta menuju posisi itu dan alamat terisi.
- Klik peta untuk memilih titik lain. Klik manual mengalahkan hasil GPS yang terlambat.
- Tombol "Gunakan lokasi saya" mengulang; "Hapus lokasi" membuangnya dari pesan.
- Koordinat dikirim ke Nominatim untuk mendapat nama tempat, dan ini tertulis di bawah peta.
- Geolocation hanya jalan di HTTPS atau localhost.

### 5.7 Pengaturan (tombol ⚙)
Tema gelap/terang, animasi aktif/mati, dan bahasa. Disimpan di `localStorage['settings']`. Kalau belum diatur, mengikuti pengaturan sistem (`prefers-color-scheme`, `prefers-reduced-motion`). Script kecil di `<head>` menerapkannya sebelum halaman digambar supaya tidak berkedip.

### 5.8 Bahasa
Indonesia (teks asli), English, العربية (kanan ke kiri), 中文, 日本語. Terjemahan ditulis tangan di `i18n.js`, satu baris per kalimat:

```js
['Teks Indonesia', 'English', 'العربية', '中文', '日本語'],
```

`translate()` menelusuri teks di halaman dan menukar yang cocok persis. Teks baru tanpa baris di sini tampil dalam bahasa Indonesia. Terjemahan belum diperiksa penutur asli.

### 5.9 Animasi
Partikel di latar (canvas), elemen muncul saat digulir (IntersectionObserver), kartu miring 3D dengan cahaya mengikuti kursor, teks mengetik, nama berkedip. Semua kecuali nama mati kalau animasi dimatikan.

### 5.10 Statistik
GoatCounter menghitung kunjungan dan tiap halaman atau project yang dibuka (`/#resume`, `/#project/monit-gulma`). Buka `/#toggle-goatcounter` sekali untuk tidak menghitung perangkat sendiri.

## 6. Data project

Satu objek di `assets/js/projects.js`:

| Field | Arti |
|---|---|
| `id` | nama unik; dipakai untuk link, gambar, video, dan folder |
| `cat` | `game`, `aplikasi`, `web`, atau `iot` |
| `title`, `tech`, `desc` | judul, teknologi, deskripsi (Indonesia) |
| `img` | `true` = `assets/images/projects/<id>.webp`, atau path lain |
| `video` | `true` = `assets/videos/<id>.mp4` |
| `play` | `true` = `projects/<id>/index.html` |
| `link` | alamat web live |
| `apk` | link unduhan APK |
| `repo` | nama repo GitHub, untuk tanggal "Diperbarui" |
| `story` | `{problem, solution, result}`; menjadikannya project unggulan |

### Menambah project tanpa mengubah kode
Di repo GitHub yang publik: isi **Description**, tambah topic `portfolio`, dan salah satu `game` / `aplikasi` / `web` / `iot`. Project muncul sendiri (tanpa video dan cerita). Kalau nama repo berakhiran `-rilis` atau bertopik `apk`, tombolnya menuju halaman rilis.

### Menambah project lewat kode
1. Tambah objek di `projects.js`.
2. Taruh gambar `assets/images/projects/<id>.webp` (lebar sekitar 360 px sudah cukup).
3. Opsional: video pendek tanpa suara `assets/videos/<id>.mp4`.
4. Opsional: salin game ke `projects/<id>/`. **Periksa dulu tidak ada API key, keystore, atau data pribadi.**
5. Tambah terjemahan `desc` di `i18n.js`.

### Aturan penyimpanan
- APK disimpan di **GitHub Releases** repo masing-masing, bukan di repo web ini. Kalau nama file APK tetap (misalnya `CaturMaster.apk`), pakai link `.../releases/latest/download/CaturMaster.apk` supaya selalu versi terbaru. Kalau nama file berganti tiap versi, pakai `.../releases/latest`.
- Batas GitHub: file di repo maksimal 100 MB, situs Pages sekitar 1 GB.

## 7. Menjalankan dan menerbitkan

```bash
python -m http.server 8765 --bind 127.0.0.1
# buka http://127.0.0.1:8765/

git pull --rebase
git add -A
git commit -m "..."
git push
```

`git pull` dulu, karena repo ini juga diubah dari tempat lain (misalnya halaman `join/`).

Mencetak ulang CV setelah mengubah `assets/cv/cv.html` (Git Bash, dari folder utama):

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$(cygpath -w "$PWD/assets/CV-Riyan.pdf")" "file:///$(cygpath -m "$PWD/assets/cv/cv.html")"
```

Belum ada tes otomatis di repo. Pemeriksaan manual sebelum push: lima halaman terbuka, console tanpa error, kategori dan cari, satu game dari `projects/`, form kontak, ganti bahasa, lebar 375 px.

## 8. Keterbatasan

- Tidak ada server: tidak bisa login, unggah file dari web, komentar, atau menyimpan pesan.
- `script.js` menunggu Leaflet dari CDN. Kalau unpkg lambat, daftar project ikut terlambat muncul; perbaikannya memuat peta belakangan atau menyimpan Leaflet di repo.
- Konten diubah lewat kode atau GitHub, belum ada halaman admin.
- SEO lemah untuk tiap project karena satu halaman dengan hash; bahasa lain juga tidak terindeks terpisah.
- Semua gambar dan video ada di repo, jadi ukuran repo terus bertambah.
- `style.css` masih membawa gaya sisa template.
- 6 project belum punya gambar: Deteksi Kematangan TBS, SafeRoute Jogja, Rekap Foto, Wemos IoT Logger, Suhu Kulkas Mini, Car Wi-Fi.
- Project di `projects/` adalah salinan; perubahan di folder asli tidak ikut sendiri.
- Kamera (Hand Tracker) dan sebagian game belum diuji di banyak HP.

## 9. Ide pengembangan

| Ide | Kesulitan | Catatan |
|---|---|---|
| Bagian Pengalaman dan Sertifikat | mudah | butuh data |
| Gambar pratinjau 1200×630 untuk dibagikan | mudah | ganti `og:image` |
| Beberapa screenshot per project | sedang | galeri di dialog |
| Hitung klik Unduh APK | mudah | event GoatCounter |
| PWA (bisa dipasang dan dibuka offline) | sedang | manifest + service worker |
| Halaman sendiri per project untuk SEO | sedang | dibuat lewat GitHub Actions |
| Halaman admin untuk menambah project | sulit | butuh backend (misalnya Supabase) |
| Domain sendiri | mudah, berbayar | diarahkan ke GitHub Pages |

## 10. Pertanyaan untuk didiskusikan

1. Tetap satu halaman tanpa build, atau pindah ke generator statis (Astro, Eleventy) supaya tiap project punya halaman sendiri?
2. Data project tetap di file JS, dipindah ke JSON, atau dibaca seluruhnya dari GitHub?
3. Apakah 34 project terlalu banyak untuk perekrut? Apa yang sebaiknya disembunyikan atau diarsipkan?
4. Salinan game di `projects/` tetap di repo ini, atau tiap game di repo sendiri dan cukup ditautkan?
5. Perlukah backend untuk pesan masuk, atau WhatsApp sudah cukup?

## 11. Pembaruan: performa, kurasi, SEO, PWA

Bagian ini menggantikan keterangan lama di atas bila berbeda.

- **Peta**: Leaflet baru dimuat saat tab Kontak dibuka; form WhatsApp tetap jalan bila gagal.
- **GitHub API**: hasil disimpan di `localStorage` (`gh-repos`) selama 2 jam; bila gagal memakai cache lama.
- **Project**: tampilan Semua/Pilihan, urutan Unggulan/Terbaru/A–Z. Field opsional `featured`, `archived`, `year`, `gallery`.
- **Resume**: data Pengalaman dan Sertifikat di `assets/js/resume-data.js`.
- **Analitik**: event `/event/{play,open,apk,copy}/<id>`, `/event/cv`, `/event/whatsapp`.
- **SEO**: `node scripts/generate-seo.mjs` membuat `p/<id>/` dan `sitemap.xml` (otomatis lewat `.github/workflows/seo.yml`).
- **PWA**: `manifest.webmanifest` dan `sw.js`. Naikkan nama `CACHE` di `sw.js` bila ingin membuang cache lama.
- **Cek sebelum push**: `node scripts/check-site.mjs`.

Render ulang gambar pratinjau sosial (Git Bash, dari folder utama):

```sh
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="$(cygpath -w "$PWD/assets/images/og-cover.png")" "file:///$(cygpath -m "$PWD/assets/images/og-cover.svg")"
```
