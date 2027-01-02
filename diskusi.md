# Bahan Diskusi: Etalase Aplikasi & Game Riyan

Isi web ini, tampilannya, semua fiturnya, cara mengubahnya, dan keterbatasannya. Keadaan per 24 Desember 2026. Dokumen ini diperbarui setiap kali fitur atau tampilan berubah; daftar project di bagian 6 diperbarui otomatis.

> Repo ini publik, jadi dokumen ini juga bisa dibaca siapa saja. Jangan tulis password, API key, atau data pribadi di sini.

---

## 1. Ringkasan

| Hal | Isi |
|---|---|
| Alamat | https://rynnn10.github.io/ |
| Kode | https://github.com/rynnn10/rynnn10.github.io (branch `main`) |
| Tujuan | Etalase dan tempat penyimpanan aplikasi, game, web, dan IoT buatan sendiri |
| Teknologi | HTML, CSS, JavaScript biasa. Tanpa framework, tanpa build, tanpa server sendiri |
| Hosting | GitHub Pages (gratis). Setiap push ke `main` terbit otomatis, biasanya 1–3 menit |
| Bahasa | Indonesia, English, العربية, 中文, 日本語 |

## 2. Struktur folder

```
index.html              seluruh halaman (satu file, 5 bagian)
offline.html            halaman saat koneksi putus
sw.js, manifest.webmanifest   PWA: bisa dipasang dan dibuka offline
assets/css/style.css    semua gaya halaman utama
assets/css/accent.css   4 palet aksen, dipakai halaman utama dan p/
assets/js/projects.js   data project (satu array)
assets/js/status.js     status tiap project (ditulis panel #admin)
assets/js/versions.js   versi terbaru dari rilis GitHub (ditulis otomatis)
assets/js/qr.js         generator QR lokal (tombol Scan di HP dan halaman p/)
assets/js/admin.js      panel #admin, dimuat hanya saat dibuka
assets/js/changelog.json  5 rilis terakhir tiap project (ditulis otomatis)
assets/js/resume-data.js      data Pengalaman dan Sertifikat
assets/js/script.js     logika utama: pengaturan, project, navigasi
assets/js/contact.js    halaman Kontak (WhatsApp, peta)
assets/js/journey.js    lightbox foto dan aktivitas GitHub
assets/js/palette.js    Command Palette (Ctrl+K) dan daftar pintasan (?)
assets/js/i18n.js       terjemahan
assets/images/          foto, ikon (icons.svg: sprite Ionicons, MIT), gambar project, og-cover (pratinjau sosial)
assets/images/og/en/    gambar pratinjau berbahasa Inggris untuk en/p/<id>/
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

Satu `index.html` dengan lima bagian, hanya satu yang tampil. Menu memuat **Beranda, Project, Kontak, Cari** (dock bawah di HP: Beranda, Project, Kontak). **Profil** dibuka dari foto/nama di bar atas. Resume dan Perjalanan dibuka dari kartu Profil, Command Palette, atau alamatnya (keduanya punya tombol **Kembali**).

| Alamat | Tampil |
|---|---|
| `#about` | Beranda |
| `#project` | Project |
| `#contact` | Kontak |
| `#resume` | Profil & Resume |
| `#journey` | Perjalanan |
| `#project/<id>` | detail satu project (bisa dibagikan) |
| `#project?cat=iot&q=…&view=featured&fav=1&chip=apk,video` | daftar yang sudah tersaring |
| `#admin` | panel status project (perlu token GitHub) |

`?lang=id|en|ar|zh|ja` memilih bahasa untuk kunjungan itu saja. `p/` adalah katalog statis, `p/<id>/` halaman detail statis (Indonesia), `en/p/<id>/` versi Inggris bila semua teksnya sudah diterjemahkan.

## 5. Tampilan dan fitur

### 5.1 Tampilan umum
- Satu kolom di tengah, lebar maksimal 960 px. Tema gelap dan terang, empat warna aksen (Emas, Zamrud, Biru, Koral; kontrasnya diperiksa otomatis), sudut membulat, permukaan kaca.
- **Desktop:** menu pil mengambang di atas, tombol ⚙ di pojok bawah.
- **HP (≤ 768 px):** bar atas tipis (avatar dan nama membuka Profil, Cari, Pengaturan) yang menyingkir saat gulir turun, dan dock bawah Beranda, Project, Kontak. Di layar lebar, foto dan nama ada di ujung bar atas. Profil hanya terbuka dari foto dan nama itu.
- Latar partikel, garis progres gulir, tombol kembali ke atas, notifikasi bertumpuk, perpindahan halaman halus (View Transitions). Semua gerak mati bila Animasi dimatikan.

### 5.2 Kartu Profil (tekan foto atau nama di bar atas)
Jendela di tengah layar, tidak pernah tampil sendiri di halaman. Isi: foto, nama, teks mengetik, **email (ditekan langsung tersalin)**, Profil & Resume, Perjalanan, Unduh CV, ikon sosmed, Tutup. Tidak ada informasi lokasi. Ditutup dengan tombol Tutup, Esc, atau tekan di luar kartu.

### 5.3 Beranda
Dari atas: sambutan beranimasi **"Selamat datang"** (ikon bintang berkelip, teks muncul lalu bergradasi); hero dengan tombol **Main Sekarang** dan **Unduh Aplikasi**; angka (project, bisa dicoba, APK); kartu dukungan; kartu kunjungan; **Galeri Karya** (semua project yang Tampil, urut `featured` lalu rilis terbaru), lalu Sedang Dikembangkan (bergaris bergerak dengan **Terakhir dikerjakan**, terbaru di depan; tanggal dari `devDate` di `projects.js` atau repo publik); **Yang Saya Kerjakan** (empat kartu dengan ikon, judul, teks, dan "Lihat project" sejajar: satu kartu per baris dengan ikon di samping pada HP, 2 kolom di tablet, 4 di layar lebar); Cara pasang APK dalam 3 langkah bergambar (Unduh, Izinkan sumber tak dikenal, Pasang; tanpa nomor, berjajar di layar lebar, bersusun di HP). Semua media project memakai bingkai 3:2 dengan kerangka memuat (shimmer) sampai gambar muncul. Rak, angka, dan tombol yang kosong disembunyikan.

Karya Pilihan saat ini: Nusapoli, UCard, Rimba Tycoon, Momo Games (`featured: 1–4`).

### 5.4 Project
- Kartu berisi video pratinjau, judul, kategori, versi, tombol Coba / Unduh APK, dan favorit. Bentuk **Kisi** atau **Ringkas**.
- **Cari** (nama, teknologi, deskripsi; tombol `/`), kategori, urutan Disarankan/Terbaru/A–Z, chip cepat. Di HP saringan ada di lembar **Filter**.
- **Detail:** video/galeri, teknologi, deskripsi, perangkat, spesifikasi, project terkait, tanggal, tombol aksi, Bagikan, Favorit, Salin link; tombol project sebelumnya/berikutnya; di HP bisa ditarik ke bawah untuk ditutup.
- **Video pratinjau** 1200×800 tanpa suara, diputar hanya saat terlihat (tidak diputar sendiri bila animasi mati atau mode hemat data).
- Peringatan sebelum membuka project khusus komputer di HP (berdasarkan `device`).

### Project IoT hanya pratinjau
Semua project IoT ditandai `previewOnly: true`: ada badge **Preview** dan catatan bahwa halaman ini tidak terhubung ke perangkat asli. Tidak ada tombol ke dashboard kontrol. Aturannya:

- Jangan menaruh `link` ke dashboard yang bisa mengendalikan alat, alamat broker, `ws://`, `wss://`, `mqtt://`, endpoint Apps Script atau Firebase di `projects.js`, halaman `p/`, atau `projects/`. `check-site.mjs` menolak pola ini.
- Repo GitHub baru bertopik `iot` otomatis mengikuti aturan yang sama.
- Demo IoT yang boleh: gambar, video, atau halaman statis dengan data simulasi.
- `previewNote` mengganti teks catatan bawaan (tambahkan terjemahannya di `i18n.js`).

### 5.5 Resume dan Perjalanan
**Resume:** perkenalan, pendidikan, Unduh CV, keahlian (jumlah dihitung otomatis dari teknologi project), Pengalaman, Sertifikat (`resume-data.js`; tersembunyi selama kosong). **Perjalanan:** lini masa, Aktivitas GitHub Terbaru, galeri foto dengan lightbox.

### 5.6 Kontak
Dua kolom di desktop. Form: nama, topik, lokasi (opsional), templat pesan cepat, pesan, pratinjau, dan indikator kesiapan. Templat tidak menimpa ketikan tanpa konfirmasi. Tombol **Kirim** membuka WhatsApp dengan teks siap kirim; pengunjung yang menekan kirim. Tidak ada data yang disimpan di web ini.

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
Jendela di tengah layar (semua ukuran). Tema gelap/terang, warna aksen, animasi aktif/mati, dan bahasa. Disimpan di `localStorage['settings']`. Kalau belum diatur, mengikuti pengaturan sistem (`prefers-color-scheme`, `prefers-reduced-motion`). Script kecil di `<head>` menerapkannya sebelum halaman digambar supaya tidak berkedip.

### 5.8 Bahasa
Indonesia (teks asli), English, العربية (kanan ke kiri), 中文, 日本語. Terjemahan ditulis tangan di `i18n.js`, satu baris per kalimat:

```js
['Teks Indonesia', 'English', 'العربية', '中文', '日本語'],
```

`translate()` menelusuri teks di halaman dan menukar yang cocok persis. Teks baru tanpa baris di sini tampil dalam bahasa Indonesia. Terjemahan belum diperiksa penutur asli.

### 5.9 Animasi
Partikel latar, sambutan di Beranda, elemen muncul saat digulir, kartu miring 3D mengikuti kursor, teks mengetik, tekanan tombol memantul dengan cincin warna aksen, jendela dan daftar berganti dengan halus. Mati bila Animasi dimatikan.

### 5.10 Command Palette, favorit, riwayat
Project yang difavoritkan ditandai jelas: ikon penanda terisi, tombol berwarna penuh, tulisan "Tersimpan", dan notifikasi singkat. Dialog project tidak memakai tombol silang: tutup dengan **Tutup**, Esc, klik di luar, atau tarik ke bawah (HP).
- `Ctrl+K` / `⌘K` atau tombol Cari: pindah halaman, cari project, tema, warna, bahasa, Unduh CV, Salin Email, favorit, dan 5 project terakhir dibuka. `?` menampilkan daftar pintasan.
- **Favorit** disimpan di perangkat; bisa disalin/dibagikan sebagai daftar atau disisipkan ke pesan Kontak. **Salin link filter** membagikan saringan.

### 5.11 Aplikasi, offline, cetak
Bisa dipasang sebagai aplikasi (lewat menu browser), tetap terbuka offline (video tidak disimpan), dan rapi saat dicetak.

### 5.12 Pencegahan salin dan unduh
Teks tidak bisa diseleksi, klik kanan / tekan lama, salin, potong, dan seret gambar dicegah, video tanpa menu unduh. Kotak isian tetap normal. Yang sengaja tetap bisa: Unduh APK, Unduh CV, dan tombol salin (email, link, pesan). **Ini hanya menghalangi pengunjung biasa**: tangkapan layar, alat developer, dan repo publik tetap bisa mengambil isinya.

### 5.13 Statistik
GoatCounter (tanpa cookie) menghitung kunjungan, halaman, project yang dibuka, serta klik coba, unduh, salin, bagikan, CV, dan WhatsApp. Buka `/#toggle-goatcounter` sekali untuk tidak menghitung perangkat sendiri.

## 6. Data project

### Daftar project
<!-- daftar:mulai -->
_Blok ini dibuat otomatis oleh `scripts/generate-seo.mjs`, jangan diedit._

35 project: 9 tampil, 11 dalam pengembangan, 15 disembunyikan.

| Project | Kategori | Status | Versi | Video | APK |
|---|---|---|---|---|---|
| Who's the Spy? | Game | Pengembangan | - | ya | - |
| Catur Master | Game | Tampil | v2.3.36 | ya | ya |
| UCard | Game | Tampil | v1.36.1 | ya | ya |
| Math Matrix | Game | Pengembangan | - | ya | - |
| Tile Explorer | Game | Disembunyikan | - | ya | - |
| Space Adventure | Game | Disembunyikan | - | ya | - |
| Pemanen Sawit | Game | Disembunyikan | - | ya | - |
| Kuis Sawit & Energi | Game | Disembunyikan | - | ya | - |
| Pair Cute Animal | Game | Pengembangan | - | ya | - |
| Bio-Quiz | Game | Disembunyikan | - | ya | - |
| Gunting Batu Kertas | Game | Disembunyikan | - | - | - |
| Sky Stacker | Game | Tampil | v2.12.1 | ya | ya |
| Momo Games | Game | Tampil | v4.15.0 | ya | ya |
| Rimba Tycoon | Game | Tampil | v5.39.0 | ya | ya |
| Billiard Mabar | Game | Pengembangan | v1.3.0 | ya | ya |
| Nusapoli | Game | Tampil | v1.18.0 | ya | ya |
| Kuis Konservasi Alam | Game | Disembunyikan | - | - | - |
| Kuis Lingkungan & Sosial | Game | Disembunyikan | - | - | - |
| Kuis Usahatani | Game | Disembunyikan | - | - | - |
| Kuis MSDM | Game | Disembunyikan | - | - | - |
| Manajemen Panen Sawit | Aplikasi | Pengembangan | - | ya | - |
| SMART Sensus | Aplikasi | Pengembangan | v1.16.0 | ya | ya |
| Roda Siklus Kebun | Aplikasi | Pengembangan | - | ya | - |
| Deteksi Kematangan TBS | Aplikasi | Pengembangan | v2.14.0 | ya | - |
| SafeRoute Jogja | Aplikasi | Disembunyikan | - | - | - |
| Rekap Foto | Aplikasi | Pengembangan | - | - | - |
| Magic Converter | Web | Pengembangan | - | ya | - |
| AI Hand Tracker | Web | Pengembangan | - | ya | - |
| Dashboard Tangkapan Ngengat | IoT | Tampil | - | ya | - |
| Smart Sanyo Control | IoT | Tampil | v3.25.0 | ya | - |
| Keamanan Laser & Kontrol Kipas | IoT | Disembunyikan | - | - | - |
| IoT Dashboard | IoT | Tampil | - | ya | - |
| Wemos IoT Logger | IoT | Disembunyikan | - | - | - |
| Suhu Kulkas Mini | IoT | Disembunyikan | - | - | - |
| Car Wi-Fi | IoT | Disembunyikan | - | - | - |
<!-- daftar:selesai -->

**Versi otomatis:** workflow `versions.yml` (tiap jam, atau Actions > Sync versions > Run workflow) membaca rilis terbaru tiap project yang punya `repo`, menulis `assets/js/versions.js`, dan membuat ulang `p/`. Dari rilis itu juga diambil catatan rilis (teks polos, maks 8 baris), ukuran APK, jumlah unduhan, dan tautan rilis. Versi tampil di kartu; rak **Baru Diperbarui** dan urutan **Rilis Terbaru** mengikuti tanggal rilis; dialog project punya tab **Ringkasan | Changelog**, dan ukuran serta unduhan tampil di tombol Unduh APK (juga di halaman `p/`); tombol **Scan di HP** menampilkan QR hitam di atas putih dengan link yang sama (project tampil ber-APK saja, tidak untuk IoT atau yang dikembangkan); tombol **Laporkan Bug / Saran** (game, aplikasi, web yang tampil; juga di halaman `p/`) membuka `#contact?report=<id>` dengan topik dan draf berisi nama serta versi project, tanpa menimpa tulisan pengunjung; katalog statis ada dalam dua bahasa, `p/` dan `en/p/`, saling tertaut (`hreflang`, tombol ID | EN, `sitemap.xml`); tombol Unduh APK selalu menunjuk `releases/latest`. Untuk mengganti gambar kartu, sertakan file `tampilan.jpg` (atau `.png`/`.webp`) di rilis. GitHub mematikan jadwal otomatis bila repo situs tidak ada aktivitas 60 hari.

**Icon otomatis:** `sync-versions.mjs` mengunduh APK rilis terbaru (hanya saat tag berubah), mengambil icon aplikasinya, menyimpannya di `assets/images/apps/`, dan icon itu tampil di samping nama project (rak, kartu, detail).

**Versi web otomatis:** setiap sinkron, halaman `play/`, `main/`, dan akar GitHub Pages tiap repo rilis diperiksa; yang berisi game web Godot menjadi tombol **Main di Web** di kartu. Field `web` di `projects.js` yang diisi manual tetap diutamakan.

**Sinkron seketika:** tiap repo rilis punya `.github/workflows/beritahu-portofolio.yml` (salinan `scripts/beritahu-portofolio.yml`) yang menjalankan `versions.yml` begitu rilis terbit. Butuh secret `SITE_TOKEN` di repo itu; tanpa secret, web tetap ikut jadwal tiap jam.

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
| `story` | `{problem, solution, result}`; tampil di jendela detail |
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

Tes browser otomatis: `node scripts/smoke-test.mjs` (butuh Node 22+ dan Chrome; lokasi lain lewat `CHROME`), beberapa menit, semua layanan luar diblokir. Tes dibagi tiga kelompok paralel (`situs`, `rtl`, `halaman`; bisa dijalankan satu per satu lewat argumen) dan mencakup katalog, pratinjau IoT tanpa koneksi luar, Project terkait, Salin Email, Bagikan, palet dan tema tersimpan, Command Palette, Kisi/Ringkas, chip, favorit, tombol project sebelumnya/berikutnya, rak Baru Diperbarui, urutan Rilis Terbaru, tab Changelog (dengan data rilis buatan), Scan di HP, Laporkan Bug, katalog dua bahasa, dan tampilan 375px (LTR dan RTL) termasuk dock. `check-site.mjs` juga memeriksa data rilis di `versions.js`, struktur QR (keluarannya dikunci setelah diuji baca dengan pemindai), dan pasangan katalog `p/` dan `en/p/`. Matriks layar 320×568, 360×800, 390×844, 430×932, 768×1024, dan 844×390 memeriksa luberan, kotak isian 16px, dock, dialog, laci filter, serta fitur HP. Juga diuji: Sorotan, 2 Kolom di 320px, Changelog multi-versi, `#changelog`, dan Statistik Etalase; `check-site.mjs` memeriksa `changelog.json`. Workflow `smoke.yml` menjalankannya di GitHub.

`node scripts/check-site.mjs --todo` mencetak daftar kekurangan konten menurut prioritas. Peta, GitHub API, dan perilaku di HP nyata tetap harus dicek manual.

Menambah ikon: salin isi SVG dari [Ionicons](https://ionic.io/ionicons) sebagai `<symbol id="nama">` di `assets/images/icons.svg`, lalu pakai `<svg class="ion" aria-hidden="true"><use href="./assets/images/icons.svg#nama"></use></svg>`.

### Badge project
**Baru**: rilis paling lama 14 hari. **Populer**: unduhan APK rilis terbaru tertinggi di antara project Tampil (tidak muncul bila lebih dari dua project imbang). **Konsep/Alpha/Beta**: isi `stage` di `projects.js` untuk project Pengembangan.

### Nuansa warna project
`themeColor` di `projects.js` (sekarang empat project) memberi gradasi tipis di kepala dialog; `check-site.mjs` memastikan teks tetap terbaca.

### Grafik statistik
Statistik Etalase menggambar dua grafik SVG: rilis per bulan (maks. 5 rilis terakhir per project) dan peringkat unduhan APK (rilis terbaru). `SYNCED_AT` di `versions.js` diisi `sync-versions.mjs` hanya saat data rilis berubah.

### Tersimpan
Jumlah favorit tampil di tombol Project dan Cari; **Tersimpan** (atas halaman Project dan Command Palette) membuka `#project?fav=1`.

## 8. Keterbatasan

- Riwayat hanya 5 rilis terakhir per project; unduhan di Statistik Etalase hanya menghitung rilis terbaru.
- Tidak ada server: tidak bisa login, unggah file dari web, komentar, atau menyimpan pesan.
- Panel `#admin` hanya mengatur status project; menambah atau mengubah isi project tetap lewat kode atau GitHub.
- Halaman statis hanya Indonesia dan Inggris; Arab, Mandarin, Jepang tidak terindeks terpisah.
- Catatan rilis tampil apa adanya seperti ditulis di GitHub (tidak diterjemahkan), paling panjang 8 baris.
- Jumlah unduhan, ukuran APK, dan catatan rilis diperbarui tiap jam oleh `versions.yml`, bukan seketika.
- QR lokal mendukung versi 1–10 (teks sampai 271 byte); link APK jauh di bawah batas itu.
- "Laporkan Bug / Saran" hanya menyiapkan pesan WhatsApp; laporan tidak tersimpan di situs.
- Judul project tidak diterjemahkan, termasuk yang berbahasa Indonesia.
- Gambar pratinjau Inggris hanya untuk halaman `en/p/<id>/`; dibuat di laptop dengan `generate-og.mjs`, bukan otomatis di CI. Katalog memakai gambar sampul yang sama.
- Semua gambar dan video ada di repo, jadi ukuran repo terus bertambah (`projects/` paling besar).
- Rekap Foto belum punya video; beberapa project tersembunyi belum punya screenshot asli; sebagian besar belum punya `story`, `gallery`, `year`, atau `device` (daftarnya dicetak `check-site.mjs`).
- Project di `projects/` adalah salinan; perubahan di folder asli tidak ikut sendiri.
- Terjemahan belum diperiksa penutur asli.
- Kamera (Hand Tracker) dan sebagian game belum diuji di banyak HP.

## 9. Ide pengembangan

| Ide | Kesulitan | Catatan |
|---|---|---|
| Screenshot asli dan `gallery` per project | mudah | butuh gambar |
| Menambah/mengubah project dari panel admin | sedang | bisa lewat GitHub API seperti panel status |
| Domain sendiri | mudah, berbayar | diarahkan ke GitHub Pages; ganti `SITE` di `generate-seo.mjs` |

### Tampilan daftar Project
Kisi, **2 Kolom** (hanya HP, diingat selama tab terbuka), dan Ringkas. Kartu yang video pratinjaunya sedang diputar diberi garis aksen.

### Catatan Rilis
Tab Changelog di dialog project menampilkan sampai 5 rilis terakhir (`assets/js/changelog.json`, diisi `versions.yml`, teks polos). Semua rilis lintas aplikasi terlihat di **Catatan Rilis** (`#changelog`, tautan di rak Baru Diperbarui, atau Command Palette).

### Kunjungan dan Beranda tanpa ulangan
Di Beranda tiap project tampil sekali: satu daftar untuk yang sudah jadi dan satu untuk yang dikembangkan; rak kosong disembunyikan.

**Kartu Kunjungan web** di Beranda (di bawah kartu dukungan): hari ini, 7 hari terakhir, total, dan grafik per hari dari penghitung publik GoatCounter. Kartu tersembunyi selama penghitung belum menjawab; syaratnya **Allow adding visitor counts on your website** aktif di setelan GoatCounter. Data tertunda sampai 4 jam; angka langsung ada di dasbor https://rynnn10.goatcounter.com. Rak "Baru Diperbarui" dan "Siap diunduh" dihapus; keterangannya cukup di kartu project. Catatan Rilis dibuka dari bawah "Cara pasang APK".

**Perangkat sendiri tidak dihitung:** buka `https://rynnn10.github.io/#jangan-hitung` sekali di tiap browser milik sendiri. Ulangi bila data browser dihapus.

### Main di aplikasi atau web
Catur Master, Momo Games, Rimba Tycoon, dan Nusapoli punya dua tombol: **Unduh APK** (disarankan, berwarna penuh) dan **Main di Web**, dengan teks "Disarankan main di aplikasi: lebih lancar.". Tautan web diisi di `projects.js` (`web`), dan hanya boleh alamat `rynnn10.github.io` pada project ber-APK. Versi web diterbitkan dari repo masing-masing, jadi ikut terbaru tanpa mengubah web ini.

### Donasi
Kartu **Dukung pengembangan game** di Beranda (di bawah angka) dengan cangkir beruap, tombol **Dukung** beranimasi, dan QR (QR disembunyikan di layar HP). Jendela detail dan halaman `p/` project kategori Game juga punya tombol **Dukung**. Semua menuju https://saweria.co/rynnnn10 (Saweria); pembayaran sepenuhnya di sana. Nama layanan tidak ditulis di tampilan. Ganti akun: cari `saweria.co` di `index.html` dan `scripts/generate-seo.mjs`. Animasi ikut pengaturan Animasi.

### Statistik Etalase
**Statistik Etalase** dibuka dari angka di Beranda atau Command Palette: project siap pakai, unduhan dan rata-rata ukuran APK rilis terbaru, jumlah per kategori, dan project yang paling baru diperbarui; semuanya dihitung dari data di halaman.

## 10. Pertanyaan untuk didiskusikan

1. Tetap tanpa build (halaman `p/<id>/` dibuat skrip sendiri), atau pindah ke generator statis (Astro, Eleventy)?
2. Data project tetap di file JS, dipindah ke JSON, atau dibaca seluruhnya dari GitHub?
3. Project mana lagi yang layak tampil, dan mana yang sebaiknya tetap disembunyikan?
4. Salinan game di `projects/` tetap di repo ini, atau tiap game di repo sendiri dan cukup ditautkan?
5. Perlukah backend untuk pesan masuk, atau WhatsApp sudah cukup?

## 11. Gambar pratinjau sosial

Render ulang setelah mengubah `assets/images/og-cover.svg` (Git Bash, dari folder utama):

```sh
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="$(cygpath -w "$PWD/assets/images/og-cover.png")" "file:///$(cygpath -m "$PWD/assets/images/og-cover.svg")"
```

## Versi web

Nomor versi tampil di bagian paling bawah halaman (`index.html`, `.site-version`) dan riwayatnya di `CHANGELOG.md`. Perubahan tampilan atau perilaku menaikkan versi; push dilakukan langsung setelah tes lolos.

**Gaya tampilan:** Pengaturan > Gaya memilih Standar, Retro 90s, Ghibli, atau Shonen (bawaan untuk pengunjung baru) (`data-style` di `<html>`, aturannya di bagian `#STYLES` pada `style.css`). Tiga tema kartun selalu terang dengan warna, garis, sudut, bayangan, dan huruf sendiri (huruf dari Google Fonts, diunduh saat dipilih); Tema Gelap dan warna aksen berlaku di Standar (memilih Gelap mengembalikan ke Standar). Di Beranda, rilis terbaru tampil sebagai kartu lebar di atas Galeri Karya; Sedang Dikembangkan membuka 4 kartu dulu (tombol Lihat Semua); di HP video kartu jalan sendiri saat terlihat (tidak bila Hemat Data atau Animasi mati); karakter melompat dan menyapa saat ditekan; balon ucapannya berbeda tiap tab; rilis terbaru yang masih baru (14 hari) berlabel ledakan komik "Baru!"; pindah tab disapu garis kecepatan (mati bila Animasi dimatikan). Di HP rak Beranda berupa kisi 2 kolom (tanpa geser samping) dan Galeri Karya dibatasi 6 kartu. Video pratinjau ikut berganti otomatis bila rilis GitHub project menyertakan `preview.mp4` (tanpa suara, maks. 2 MB). Sapaan Beranda dan judul tiap tab punya karakter animasi orisinal (`.avatar` di `index.html`) yang berganti rambut, pakaian, dan hiasan tiap gaya; diam bila Animasi dimatikan.

**Catatan Rilis:** tombol kartu di bawah cara pasang (menyebut rilis terbaru) membuka garis waktu semua rilis, beranimasi; diam bila Animasi dimatikan.

Daftar catatan rilis bisa disaring per aplikasi; catatan panjang diringkas 3 baris dengan "Selengkapnya". Saat web pertama dibuka (sekali per kunjungan, hanya Beranda) ada layar pembuka singkat berisi karakter.
