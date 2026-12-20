# Strategi ukuran aset

Situs ini terbit lewat GitHub Pages. Batasnya: situs sekitar 1 GB, satu file maksimal 100 MB, dan bandwidth sekitar 100 GB per bulan (batas lunak).

## Keadaan per 20 Desember 2026

| Folder | Ukuran |
|---|---|
| `projects/` | 34,95 MB |
| `assets/images/` (termasuk `og/` 1,34 MB) | 3,50 MB |
| `assets/videos/` | 1,37 MB |

Game terbesar: `sawit-energi` 13,2 MB, `space-adventure` 8,3 MB, `tile-explorer` 3,2 MB, `math-puzzle` 3,2 MB, `pair-animal` 2,9 MB, `game-sawit` 2,3 MB, `gunting-batu-kertas` 1,7 MB. Sisanya di bawah 0,1 MB.

Masih jauh dari batas. Ukuran terbaru: `node scripts/check-site.mjs`.

## Kapan perlu bertindak

- `projects/` lewat 200 MB, atau satu game lewat 20 MB: pindahkan ke repo sendiri.
- File lewat 20 MB: kompres. Lewat 90 MB: `check-site.mjs` menolak.

## Memindahkan game ke repo sendiri

Contoh untuk `sawit-energi`:

1. Buat repo publik baru `sawit-energi`, salin isi `projects/sawit-energi/` ke akarnya, push.
2. Di repo itu: **Settings > Pages > Deploy from a branch > main**. Alamatnya `https://rynnn10.github.io/sawit-energi/`.
3. Di `assets/js/projects.js`: hapus `play: true`, tambah `link: "https://rynnn10.github.io/sawit-energi/"` dan `repo: "sawit-energi"`. `id` jangan diubah, supaya `#project/sawit-energi` dan `p/sawit-energi/` tetap jalan.
4. `node scripts/generate-seo.mjs && node scripts/check-site.mjs`, coba linknya, baru hapus `projects/sawit-energi/`.
5. Sebelum push repo baru, pastikan tidak ada API key di dalamnya.

Menghapus folder tidak mengecilkan riwayat git. Riwayat hanya perlu dibersihkan kalau repo benar-benar terlalu besar; itu menulis ulang riwayat, jadi putuskan tersendiri.

## Aturan kompresi

Gambar kartu (lebar 600 px cukup, di bawah 150 KB):

```sh
ffmpeg -i asli.png -vf "scale=600:-2" -c:v libwebp -quality 80 assets/images/projects/<id>.webp
```

Video pendek (tanpa suara, di bawah 1 MB):

```sh
ffmpeg -i asli.mp4 -an -vf "scale=480:-2,fps=24" -c:v libx264 -crf 30 -movflags +faststart assets/videos/<id>.mp4
```

Musik dan efek suara game (paling boros di `projects/`):

```sh
ffmpeg -i asli.mp3 -c:a libmp3lame -b:a 96k hasil.mp3
```

APK tidak disimpan di repo ini; taruh di GitHub Releases.

## Gambar pratinjau sosial

`node scripts/generate-og.mjs` hanya membuat yang belum ada. Pakai `--force` setelah judul, teknologi, atau gambar project berubah. Setiap `--force` menambah ukuran riwayat git, jadi jangan dijalankan tanpa perlu.

## Kalau ada rahasia di riwayat git

`node scripts/check-site.mjs --history` (atau workflow **Secret scan** yang dijalankan manual) menampilkan commit, file, dan jenis polanya, tanpa isinya.

1. **Ganti (rotasi) atau hapus kuncinya dulu** di layanan penerbitnya. Anggap kunci itu sudah bocor.
2. Hapus dari file sekarang.
3. Membersihkan riwayat bersifat tambahan dan tidak menggantikan langkah 1.

Pemindai hanya mengenali pola umum (Google API key, token GitHub, private key, AWS, bot Telegram, `sk-`). Password biasa tidak terdeteksi.

## Halaman statis dan project IoT

`generate-seo.mjs` menulis `p/`, `p/<id>/`, dan `en/p/<id>/` (teks saja, kecil) dari `projects.js` dan `i18n.js`. Project IoT hanya pratinjau (gambar atau video); jangan menaruh salinan dashboard yang tersambung ke perangkat di `projects/`.
