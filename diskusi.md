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
offline.html            halaman saat koneksi putus
sw.js, manifest.webmanifest   PWA: bisa dipasang dan dibuka offline
assets/css/style.css    semua gaya halaman utama
assets/css/accent.css   4 palet aksen, dipakai halaman utama dan p/
assets/js/projects.js   data project (satu array)
assets/js/resume-data.js      data Pengalaman dan Sertifikat
assets/js/script.js     logika utama: pengaturan, project, navigasi
assets/js/contact.js    halaman Kontak (WhatsApp, peta)
assets/js/journey.js    lightbox foto dan aktivitas GitHub
assets/js/palette.js    Command Palette (Ctrl+K) dan daftar pintasan (?)
assets/js/i18n.js       terjemahan
assets/images/          foto, ikon (icons.svg: sprite Ionicons, MIT), gambar project, og-cover (pratinjau sosial)
assets/videos/          video pendek project (<id>.mp4)
assets/cv/              sumber CV (cv.html + foto.jpg)
assets/CV-Riyan.pdf     CV yang diunduh pengunjung
projects/<id>/          salinan project web/game yang bisa dimainkan
p/, en/p/, sitemap.xml  katalog dan halaman detail statis, Indonesia dan Inggris (dibuat otomatis, jangan diedit)
assets/js/detail.js     tombol dan statistik di halaman p/<id>/ (gaya: assets/css/detail.css)
assets/images/og/       gambar pratinjau sosial per project (1200×630)
scripts/                generate-seo, generate-og, check-site, smoke-test (Node, tanpa dependency)
docs/ASSET_STRATEGY.md  ukuran aset, kompresi, memindahkan game, rahasia di riwayat git
.github/workflows/      check.yml, smoke.yml (tes browser), secret-scan.yml, seo.yml (buat ulang p/ dan sitemap)
join/ , .well-known/    halaman undangan room UCard dan verifikasi app link Android
.nojekyll               mematikan Jekyll supaya folder .well-known ikut terbit
```

Urutan script di `index.html`: `i18n.js`, GoatCounter, `projects.js`, `resume-data.js`, `script.js`, `contact.js`, `journey.js`, `palette.js` (skrip klasik berbagi satu scope; `check-site.mjs` menolak nama yang dideklarasikan dua kali). Leaflet tidak ada di urutan itu: dimuat oleh `contact.js` saat tab Kontak dibuka.

## 3. Layanan luar

| Layanan | Dipakai untuk | Kalau gagal |
|---|---|---|
| Google Fonts (Poppins) | huruf | pakai huruf bawaan |
| Leaflet 1.9.4 (unpkg, dengan integrity hash) | peta di Kontak | peta tidak muncul, form tetap jalan |
| Tile OpenStreetMap | gambar peta | peta kosong |
| Nominatim (OpenStreetMap) | koordinat menjadi nama tempat | pesan hanya berisi link titik peta |
| GitHub API | project baru otomatis dan tanggal "Diperbarui" | cache lama (`gh-repos`, 2 jam), lalu daftar bawaan |
| GoatCounter (`rynnn10.goatcounter.com`) | statistik tanpa cookie | tidak ada statistik |
| wa.me | mengirim pesan | tidak bisa kirim |

Batas penggunaan: GitHub API tanpa login 60 permintaan per jam per pengunjung. Nominatim dan tile OSM untuk pemakaian ringan; kalau pengunjung ramai, ganti ke penyedia berbayar atau yang punya API key.

## 4. Halaman dan alamat

Lima bagian dalam satu `index.html`, hanya satu yang tampil. Menu hanya memuat Beranda, Project, dan Kontak; Resume dan Perjalanan dibuka lewat "Tentang Pembuat", Command Palette, atau alamatnya. Alamat memakai hash:

| Alamat | Tampil |
|---|---|
| `#about` | Beranda |
| `#resume` | Resume |
| `#project` | Project |
| `#journey` | Perjalanan |
| `#contact` | Kontak |
| `#project/<id>` | Project dengan detail satu project terbuka (bisa dibagikan) |

Tambahan: `?lang=id|en|ar|zh|ja` memilih bahasa untuk kunjungan itu saja (tidak disimpan). `p/` adalah katalog statis semua project per kategori. `en/p/<id>/` adalah versi Inggris, dibuat hanya bila semua teks project sudah diterjemahkan di `i18n.js`, dan berpasangan dengan `p/<id>/` lewat `hreflang`. `p/<id>/` adalah halaman detail statis berbahasa Indonesia tanpa redirect: media, galeri, teknologi, story, tombol aksi, Bagikan, project terkait, tautan bahasa ke portofolio, JSON-LD. Tema mengikuti pengaturan pengunjung.

`route()` di `script.js` membaca hash saat muat dan saat berubah, jadi refresh dan tombol Back berfungsi.

## 5. Fitur

### Desain dan navigasi
- **Token desain** di `:root` `style.css` (aksen, tipografi `clamp()`, radius, garis kaca). Empat palet aksen (Emas, Zamrud, Biru, Koral) di `accent.css`; `check-site.mjs` memeriksa kontrasnya (WCAG AA) untuk tema gelap dan terang.
- **Navigasi:** pil mengambang dengan penanda bergeser di layar lebar; dock bawah berikon di HP (≤ 768px, memakai `safe-area-inset-bottom`). Tombol kaca pembesar membuka Command Palette.
- **View Transitions** saat pindah tab, menyaring, membuka/menutup dialog, dan ganti tema (`runViewTransition`); mati bila animasi dimatikan atau browser tidak mendukung.
- Garis progres gulir, tombol kembali ke atas, dan notifikasi bertumpuk.

### Mode HP
- **Top bar** tipis (avatar, Cari, Pengaturan) yang menyingkir saat gulir turun; dock bawah lima tab.
- **Pengaturan** menjadi lembar bawah, dengan tombol **Pasang Aplikasi** (bila browser mendukung) atau petunjuk untuk iPhone.
- **Filter project** dalam lembar (tombol Filter (N)), saringan aktif berupa pil yang bisa dihapus.
- **Dialog project** bisa ditarik ke bawah lewat garis di atasnya untuk ditutup.
- Kartu menyesuaikan lebar kolomnya (`@container`); dialog dan lembar memakai `@starting-style`.
- Peta di Kontak terkunci dulu supaya halaman bisa digulir; halaman `p/<id>/` punya bar aksi menempel di bawah.
- Project berlabel `device` desktop/keyboard tanpa mobile menampilkan peringatan sebelum dibuka di HP (saat ini belum ada project berlabel begitu).

### Berbagi dan riwayat
- `#project?cat=iot&q=…&view=featured&fav=1&chip=apk,video` membuka daftar yang sudah tersaring; tombol **Salin link filter** membuatnya.
- **Salin daftar favorit** (dan Bagikan bila didukung) saat saringan Favorit aktif.
- Lima project terakhir (`localStorage['recent-projects']`) muncul di atas Command Palette.

### Command Palette, pintasan, dan favorit
- `Ctrl+K` / `⌘K`: pindah tab, katalog `p/`, cari 34 project, tema, palet, animasi, bahasa, Unduh CV, Salin Email, daftar favorit. Panah, Enter, Escape.
- `?` menampilkan daftar pintasan.
- **Favorit:** tombol bookmark di kartu dan dialog, chip "Favorit (N)", disimpan di `localStorage['favorites']`. Di Kontak, daftar favorit bisa disisipkan ke draf pesan.

### 5.1 Sidebar
Yang selalu tampil: foto (bisa diperbesar), nama, dan teks mengetik. Info identitas (email dengan Salin Email, lokasi, sosmed, Profil & Resume, Perjalanan, Unduh CV) tertutup di semua ukuran layar sampai tombol **Tentang Pembuat** diklik. Judul, deskripsi, gambar pratinjau, dan JSON-LD tidak menyebut kampus atau lokasi; panel serta Resume dan Perjalanan diberi `data-nosnippet`. Ini menyamarkan, bukan merahasiakan: teksnya tetap ada di HTML dan repo publik.

### 5.2 Beranda (etalase)
Hero dengan tombol **Main Sekarang** (`#project?chip=play`) dan **Unduh Aplikasi** (`#project?chip=apk`); tiga angka (project, bisa dicoba, APK); tiga rak yang diisi otomatis dari `projects.js` (Karya Pilihan = `featured` atau `story`; Siap diunduh = punya `apk`; Main di browser = punya `play` dan bukan preview); empat kartu bidang; cara pasang APK. Dua paragraf perkenalan ada di atas halaman Resume.

### 5.3 Resume
Pendidikan, prestasi, Unduh CV, keahlian, Pengalaman, dan Sertifikat (dari `resume-data.js`; bagian Sertifikat tersembunyi selama kosong). Klik nama project untuk membuka detailnya, klik nama keahlian untuk menyaring daftar project. Angka keahlian **tidak diketik manual**: `renderNumbers()` mencocokkan teks `tech` tiap project dengan pola (misalnya `/ESP|WeMos/`), lalu menampilkan jumlah dan nama project sebagai bukti.

### 5.4 Project (pusat penyimpanan)
- **Project Unggulan:** project yang punya `story` (masalah, solusi, hasil). Tersembunyi saat menyaring atau mencari.
- **Tampilan:** Semua atau Pilihan (`featured` atau punya `story`). **Urutan:** Unggulan, Terbaru, A–Z. Pilihan ini bertahan selama tab terbuka (`sessionStorage`).
- **Cari:** nama, teknologi, dan deskripsi (termasuk terjemahannya). Tombol `/` langsung ke kotak cari. Ada jumlah hasil dan tombol Reset Filter.
- **Kategori:** Semua, Game, Aplikasi, Web, IoT. Berlaku bersama kotak cari.
- **Tombol langsung di bawah kartu:** Coba (main di browser), Buka (web live), Unduh APK.
- **Bentuk daftar:** Kisi atau Ringkas. **Chip cepat:** Bisa dicoba, Ada APK, Ada Video, Preview IoT, Favorit, dan 6 teknologi terbanyak (dihitung dari `tech`); bisa digabung dengan kategori dan pencarian.
- **Dialog:** dua kolom di desktop, lembar bawah di HP; tombol ‹ Project › mengikuti daftar yang tampil; panah kiri/kanan mengganti gambar (Shift untuk project); tombol zoom.
- **Detail (dialog):** media (galeri bila ada `gallery`), teknologi, deskripsi, badge perangkat, blok `specs`, Project terkait (maksimal 3, kategori sama), tanggal diperbarui, tombol aksi, Bagikan (bila browser mendukung Web Share), Salin link.
- **Video:** hanya diputar saat terlihat di layar. Kalau animasi dimatikan atau browser dalam mode hemat data (`saveData`), tidak diputar sendiri.
- **Tanpa gambar:** project baru tanpa `img` mendapat ilustrasi sesuai kategori.

- **Arsip:** project `archived` diberi label Arsip, sedikit redup, dan ditaruh paling belakang.

### Project IoT hanya pratinjau
Semua project IoT ditandai `previewOnly: true`: ada badge **Preview Saja** dan catatan bahwa halaman ini tidak terhubung ke perangkat asli. Tidak ada tombol ke dashboard kontrol. Aturannya:

- Jangan menaruh `link` ke dashboard yang bisa mengendalikan alat, alamat broker, `ws://`, `wss://`, `mqtt://`, endpoint Apps Script atau Firebase di `projects.js`, halaman `p/`, atau `projects/`. `check-site.mjs` menolak pola ini.
- Repo GitHub baru bertopik `iot` otomatis mengikuti aturan yang sama.
- Demo IoT yang boleh: gambar, video, atau halaman statis dengan data simulasi.
- `previewNote` mengganti teks catatan bawaan (tambahkan terjemahannya di `i18n.js`).

### 5.5 Perjalanan
Lini masa (teks tetap di `index.html`, disusun dari riwayat upload GitHub), **Aktivitas GitHub Terbaru** (maksimal 6 repo milik project di situs ini, dari cache `gh-repos`; tersembunyi bila kosong; project pratinjau tanpa tautan Kode), dan galeri foto dengan lightbox: panah, geser, Escape.

### 5.6 Kontak
Dua kolom di desktop. Form: nama, topik, lokasi (opsional), templat pesan cepat, pesan, pratinjau, indikator kesiapan, dan tombol **Salin Pesan**. Templat tidak menimpa ketikan tanpa konfirmasi. Tombol **Kirim** membuka WhatsApp dengan teks siap kirim; pengunjung yang menekan kirim. Tidak ada data yang disimpan di web ini.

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
- Hasil alamat disimpan di memori dan `sessionStorage` selama 1 jam per titik (dibulatkan sekitar 100 m), dan klik beruntun hanya mencari sekali.
- Koordinat dikirim ke Nominatim untuk mendapat nama tempat, dan ini tertulis di bawah peta.
- Geolocation hanya jalan di HTTPS atau localhost.

### 5.7 Pengaturan (tombol ⚙)
Tema gelap/terang, warna aksen, animasi aktif/mati, dan bahasa. Disimpan di `localStorage['settings']`. Kalau belum diatur, mengikuti pengaturan sistem (`prefers-color-scheme`, `prefers-reduced-motion`). Script kecil di `<head>` menerapkannya sebelum halaman digambar supaya tidak berkedip.

### 5.8 Bahasa
Indonesia (teks asli), English, العربية (kanan ke kiri), 中文, 日本語. Terjemahan ditulis tangan di `i18n.js`, satu baris per kalimat:

```js
['Teks Indonesia', 'English', 'العربية', '中文', '日本語'],
```

`translate()` menelusuri teks di halaman dan menukar yang cocok persis. Teks baru tanpa baris di sini tampil dalam bahasa Indonesia. Terjemahan belum diperiksa penutur asli.

### 5.9 Animasi
Partikel di latar (canvas), elemen muncul saat digulir (IntersectionObserver), kartu miring 3D dengan cahaya mengikuti kursor, teks mengetik, gradien tipis pada nama. Semua gerak mati kalau animasi dimatikan.

### 5.10 Cetak dan pintasan aplikasi
Mencetak halaman (misalnya Resume) menyembunyikan partikel, navigasi, tombol, video, dan peta, dengan teks hitam di kertas putih. Kalau dipasang sebagai aplikasi, ikonnya punya pintasan Project, APK, dan Kontak.

### 5.11 Statistik
GoatCounter menghitung kunjungan dan tiap halaman atau project yang dibuka (`/#resume`, `/#project/monit-gulma`), serta klik `/event/{play,open,apk,copy,share}/<id>`, `/event/cv`, dan `/event/whatsapp`. Halaman `p/<id>/` dihitung sebagai kunjungan halaman biasa. Buka `/#toggle-goatcounter` sekali untuk tidak menghitung perangkat sendiri.

## 6. Data project

**Versi otomatis:** workflow `versions.yml` (tiap jam, atau Actions > Sync versions > Run workflow) membaca rilis terbaru tiap project yang punya `repo`, menulis `assets/js/versions.js`, dan membuat ulang `p/`. Versi dan tanggal tampil di kartu; tombol Unduh APK selalu menunjuk `releases/latest`. Untuk mengganti gambar kartu, sertakan file `tampilan.jpg` (atau `.png`/`.webp`) di rilis. GitHub mematikan jadwal otomatis bila repo situs tidak ada aktivitas 60 hari.

### 6.0 Admin: status project (`/#admin`)
Buka https://rynnn10.github.io/#admin, tempel token GitHub, centang status tiap project, lalu **Simpan & terbitkan**. Panel menulis `assets/js/status.js` langsung ke `main`; terbit 1–3 menit, dan workflow `seo.yml` membuat ulang halaman `p/`.

- **Tampil**: seperti biasa.
- **Pengembangan**: tetap terlihat dengan label "Dalam Pengembangan" dan rak "Sedang Dikembangkan", tanpa tombol Coba/Unduh.
- **Sembunyikan**: hilang dari daftar, pencarian, `p/`, dan sitemap. File di `projects/<id>/` tidak dihapus, jadi alamat langsungnya masih bisa dibuka. Repo publik bertopik `portfolio` yang masuk otomatis diatur lewat topiknya, bukan lewat panel.

**Membuat token:** GitHub > Settings > Developer settings > Fine-grained tokens. Repository access: hanya `rynnn10.github.io`. Permissions: Contents = Read and write. Beri masa berlaku. Token tidak disimpan oleh situs; simpan di pengelola kata sandi.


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
| `featured` | masuk tampilan Pilihan |
| `archived` | ditaruh paling belakang |
| `year` | urutan Terbaru bila tidak ada tanggal dari GitHub |
| `gallery` | daftar path gambar tambahan untuk dialog dan `p/<id>/` |
| `device` | `['mobile','desktop','keyboard','camera','offline']`; isi hanya yang sudah diuji |
| `previewOnly` | hanya pratinjau; wajib untuk `iot` |
| `previewNote` | teks catatan pratinjau khusus |
| `specs` | `[{label, value}]` alur dan spesifikasi singkat; isi hanya fakta yang benar |

### Menambah project tanpa mengubah kode
Di repo GitHub yang publik: isi **Description**, tambah topic `portfolio`, dan salah satu `game` / `aplikasi` / `web` / `iot`. Project muncul sendiri (tanpa video dan cerita). Kalau nama repo berakhiran `-rilis` atau bertopik `apk`, tombolnya menuju halaman rilis.

### Menambah project lewat kode
1. Tambah objek di `projects.js`.
2. Taruh gambar `assets/images/projects/<id>.webp` (lebar sekitar 360 px sudah cukup).
3. Opsional: video pendek tanpa suara `assets/videos/<id>.mp4`.
4. Opsional: salin game ke `projects/<id>/`. **Periksa dulu tidak ada API key, keystore, atau data pribadi.**
5. Tambah terjemahan `desc` di `i18n.js`.
6. Jalankan `node scripts/generate-og.mjs`, `node scripts/generate-seo.mjs`, dan `node scripts/check-site.mjs`. Kalau judul, teknologi, atau gambar project lama berubah, pakai `generate-og.mjs --force`.

### Aturan penyimpanan
- APK disimpan di **GitHub Releases** repo masing-masing, bukan di repo web ini. Kalau nama file APK tetap (misalnya `CaturMaster.apk`), pakai link `.../releases/latest/download/CaturMaster.apk` supaya selalu versi terbaru. Kalau nama file berganti tiap versi, pakai `.../releases/latest`.
- Batas GitHub: file di repo maksimal 100 MB, situs Pages sekitar 1 GB.

## 7. Menjalankan dan menerbitkan

```bash
python -m http.server 8765 --bind 127.0.0.1
# buka http://127.0.0.1:8765/

# sebelum push: naikkan CACHE di sw.js (format rynnn-vYYYYMMDD-n)
node scripts/check-site.mjs
git add <file yang diubah>
git commit -m "..."
git pull --rebase origin main
git push origin main
```

`git pull` dulu, karena repo ini juga diubah dari tempat lain (halaman `join/`, commit otomatis `seo.yml`). Jangan pernah `git push --force`.

`check-site.mjs` memeriksa data project dan file yang dirujuk, terjemahan yang kurang, manifest/`sw.js`/og-cover, ukuran aset (error bila di atas 90 MB), meta viewport game, dan pola rahasia (hanya file dan nomor baris), isi halaman `p/<id>/`, dan mencetak laporan kelengkapan konten serta ukuran tiap folder di `projects/`. Riwayat git dipindai dengan `--history` atau workflow **Secret scan**.

Mencetak ulang CV setelah mengubah `assets/cv/cv.html` (Git Bash, dari folder utama):

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$(cygpath -w "$PWD/assets/CV-Riyan.pdf")" "file:///$(cygpath -m "$PWD/assets/cv/cv.html")"
```

Tes browser otomatis: `node scripts/smoke-test.mjs` (butuh Node 22+ dan Chrome; lokasi lain lewat `CHROME`), beberapa menit, semua layanan luar diblokir. Tes dibagi tiga kelompok paralel (`situs`, `rtl`, `halaman`; bisa dijalankan satu per satu lewat argumen) dan mencakup katalog, pratinjau IoT tanpa koneksi luar, Project terkait, Salin Email, Bagikan, palet dan tema tersimpan, Command Palette, Kisi/Ringkas, chip, favorit, Salin Pesan, tombol project sebelumnya/berikutnya, dan tampilan 375px (LTR dan RTL) termasuk dock. Matriks layar 320×568, 360×800, 390×844, 430×932, 768×1024, dan 844×390 memeriksa luberan, kotak isian 16px, dock, dialog, laci filter, serta fitur HP. Workflow `smoke.yml` menjalankannya di GitHub.

`node scripts/check-site.mjs --todo` mencetak daftar kekurangan konten menurut prioritas. Peta, GitHub API, dan perilaku di HP nyata tetap harus dicek manual.

Menambah ikon: salin isi SVG dari [Ionicons](https://ionic.io/ionicons) sebagai `<symbol id="nama">` di `assets/images/icons.svg`, lalu pakai `<svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#nama"></use></svg>`.

## 8. Keterbatasan

- Tidak ada server: tidak bisa login, unggah file dari web, komentar, atau menyimpan pesan.
- Konten diubah lewat kode atau GitHub, belum ada halaman admin.
- Halaman statis hanya Indonesia dan Inggris; Arab, Mandarin, Jepang tidak terindeks terpisah. Katalog `p/` hanya Indonesia.
- Judul project tidak diterjemahkan, termasuk yang berbahasa Indonesia.
- Gambar pratinjau sosial berteks Indonesia, juga untuk halaman Inggris.
- Semua gambar dan video ada di repo, jadi ukuran repo terus bertambah (`projects/` paling besar).
- Tujuh project belum punya screenshot asli; sebagian besar belum punya `story`, `gallery`, `year`, atau `device` (daftarnya dicetak `check-site.mjs`).
- Project di `projects/` adalah salinan; perubahan di folder asli tidak ikut sendiri.
- Terjemahan belum diperiksa penutur asli.
- Kamera (Hand Tracker) dan sebagian game belum diuji di banyak HP.

## 9. Ide pengembangan

| Ide | Kesulitan | Catatan |
|---|---|---|
| Screenshot asli dan `gallery` per project | mudah | butuh gambar |
| Halaman admin untuk menambah project | sulit | butuh backend (misalnya Supabase) |
| Domain sendiri | mudah, berbayar | diarahkan ke GitHub Pages; ganti `SITE` di `generate-seo.mjs` |

## 10. Pertanyaan untuk didiskusikan

1. Tetap tanpa build (halaman `p/<id>/` dibuat skrip sendiri), atau pindah ke generator statis (Astro, Eleventy)?
2. Data project tetap di file JS, dipindah ke JSON, atau dibaca seluruhnya dari GitHub?
3. Apakah 34 project terlalu banyak untuk perekrut? Apa yang sebaiknya disembunyikan atau diarsipkan?
4. Salinan game di `projects/` tetap di repo ini, atau tiap game di repo sendiri dan cukup ditautkan?
5. Perlukah backend untuk pesan masuk, atau WhatsApp sudah cukup?

## 11. Gambar pratinjau sosial

Render ulang setelah mengubah `assets/images/og-cover.svg` (Git Bash, dari folder utama):

```sh
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="$(cygpath -w "$PWD/assets/images/og-cover.png")" "file:///$(cygpath -m "$PWD/assets/images/og-cover.svg")"
```
