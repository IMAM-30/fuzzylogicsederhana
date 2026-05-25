# Fuzzy PM2.5 Outdoor Risk

Sistem pakar sederhana berbasis **Fuzzy Mamdani** untuk menentukan rekomendasi risiko aktivitas luar ruangan berdasarkan kualitas udara PM2.5 dari BMKG.

## Fitur

1. Input lokasi BMKG, PM2.5, durasi aktivitas, intensitas aktivitas, dan kondisi pengguna.
2. Output skor risiko 0-100, kategori risiko, rekomendasi, derajat keanggotaan, dan rule aktif.
3. Dataset sampel resmi dari halaman PM2.5 BMKG.
4. Crawler aman untuk memperbarui data PM2.5 publik BMKG.
5. Test fuzzy engine dan parser crawler.

## Menjalankan Aplikasi

```bash
npm run serve
```

Buka:

```text
http://127.0.0.1:4173
```

Server lokal menjalankan isi folder `docs/`, sama seperti mode GitHub Pages.

## GitHub Pages

Untuk live di GitHub Pages:

1. Pastikan folder `docs/` sudah berisi app static.
2. Push repository ke GitHub.
3. Buka **Settings → Pages**.
4. Pilih **Deploy from a branch**.
5. Branch: `main` atau branch yang dipakai.
6. Folder: `/docs`.

Jika source di root berubah, sinkronkan ulang:

```bash
npm run build:docs
```

## Memperbarui Data BMKG

```bash
npm run crawl:bmkg
```

Hasilnya akan disimpan ke:

```text
docs/data/bmkg_pm25_live.json
```

## Verifikasi

```bash
npm run check
npm test
```

## Struktur

```text
index.html                      Source UI utama
src/app.js                      Source integrasi UI dan fuzzy engine
src/fuzzyEngine.js              Source Fuzzy Mamdani, membership function, rule base
src/styles.css                  Source tampilan aplikasi
docs/index.html                 Entry GitHub Pages
docs/src/                       Asset JS/CSS untuk GitHub Pages
docs/data/                      Dataset untuk GitHub Pages
scripts/crawl-bmkg-pm25.mjs     Crawler publik BMKG
scripts/sync-docs.mjs           Sinkronisasi root source ke docs/
test/                           Test fuzzy engine dan crawler
docs/rancangan-sistem.md        Dokumentasi akademik rancangan sistem
```

## Sumber

1. BMKG PM2.5: https://www.bmkg.go.id/kualitas-udara/pm25/
2. Artikel kualitas udara BMKG: https://www.bmkg.go.id/artikel/apa-itu-kualitas-udara
3. WHO Global Air Quality Guidelines 2021: https://www.who.int/publications/i/item/9789240034228/
