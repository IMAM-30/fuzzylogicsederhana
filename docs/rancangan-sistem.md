# Rancangan Sistem Pakar Fuzzy Logic

## Judul

**Sistem Pakar Fuzzy Mamdani untuk Rekomendasi Risiko Aktivitas Luar Ruangan Berdasarkan Kualitas Udara PM2.5**

## Latar Belakang

PM2.5 adalah partikel halus yang dapat masuk ke saluran pernapasan dan menjadi salah satu indikator penting kualitas udara. Untuk tugas mata kuliah Sistem Pakar, topik ini sesuai karena:

1. Data dapat diambil dari sumber resmi BMKG.
2. Pengetahuan pakar dapat dirumuskan menjadi aturan IF-THEN.
3. Input dan output mudah dipahami oleh pengguna umum.
4. Fuzzy logic cocok karena batas aman/berisiko tidak selalu mutlak.

## Sumber Pengetahuan dan Data

1. **BMKG PM2.5**  
   URL: https://www.bmkg.go.id/kualitas-udara/pm25/  
   Digunakan sebagai sumber data lokasi, nilai PM2.5, jam pengamatan, dan kondisi kualitas udara.

2. **Artikel BMKG tentang kualitas udara**  
   URL: https://www.bmkg.go.id/artikel/apa-itu-kualitas-udara  
   Digunakan untuk konteks dampak PM2.5, sumber polutan, dan tindakan perlindungan.

3. **WHO Global Air Quality Guidelines 2021**  
   URL: https://www.who.int/publications/i/item/9789240034228/  
   Digunakan sebagai penguat ilmiah bahwa PM2.5 berdampak terhadap kesehatan.

## Variabel Input

| Variabel | Domain | Himpunan Fuzzy |
| --- | ---: | --- |
| PM2.5 | 0-500 µg/m³ | Baik, Sedang, Tidak Sehat, Sangat Tidak Sehat, Berbahaya |
| Durasi aktivitas | 0-24 jam | Singkat, Sedang, Lama |
| Intensitas aktivitas | 1-3 | Ringan, Sedang, Berat |
| Kondisi pengguna | 1-3 | Normal, Sensitif, Sangat Sensitif |

## Variabel Output

| Output | Domain | Kategori |
| --- | ---: | --- |
| Skor Risiko | 0-100 | Aman, Waspada, Tidak Disarankan, Berbahaya |

## Kategori PM2.5 BMKG

| Rentang PM2.5 | Kategori | Tindakan Ringkas |
| ---: | --- | --- |
| 0-15,4 | Baik | Aktivitas normal |
| 15,5-55,4 | Sedang | Kelompok sensitif waspada |
| 55,5-150,4 | Tidak Sehat | Kurangi aktivitas luar, gunakan masker |
| 150,5-250,4 | Sangat Tidak Sehat | Hindari aktivitas luar, gunakan masker N95/KF94 |
| >250,4 | Berbahaya | Tetap di dalam ruangan |

## Metode Inferensi

Metode yang digunakan adalah **Fuzzy Mamdani**:

1. **Fuzzifikasi**: nilai crisp diubah menjadi derajat keanggotaan.
2. **Inferensi aturan**: rule IF-THEN dihitung dengan operator minimum.
3. **Agregasi output**: hasil rule digabung dengan operator maksimum.
4. **Defuzzifikasi**: skor akhir dihitung memakai metode centroid.

## Contoh Rule Base

1. IF PM2.5 berbahaya THEN risiko berbahaya.
2. IF PM2.5 sangat tidak sehat AND aktivitas berat THEN risiko berbahaya.
3. IF PM2.5 tidak sehat AND pengguna sangat sensitif THEN risiko berbahaya.
4. IF PM2.5 sedang AND pengguna sensitif THEN risiko waspada.
5. IF PM2.5 baik AND aktivitas berat AND durasi lama THEN risiko waspada.
6. IF PM2.5 baik THEN risiko aman.

Rule lengkap ada di `src/fuzzyEngine.js`.

## Alur Sistem

1. Aplikasi memuat dataset PM2.5 dari `data/bmkg_pm25_live.json` bila ada.
2. Jika data live belum tersedia, aplikasi memakai `data/bmkg_pm25_sample.json`.
3. Pengguna memilih lokasi dan mengatur durasi, intensitas, serta kondisi pengguna.
4. Sistem menjalankan fuzzy Mamdani.
5. UI menampilkan skor risiko, kategori, rekomendasi, derajat keanggotaan, dan rule aktif.

## Crawler

Script crawler berada di:

```bash
scripts/crawl-bmkg-pm25.mjs
```

Cara menjalankan:

```bash
npm run crawl:bmkg
```

Output crawler:

```bash
docs/data/bmkg_pm25_live.json
```

Crawler hanya membaca halaman publik BMKG dan payload data yang tersedia di HTML. Tidak ada bypass, login, atau teknik agresif.

## UI

UI web sederhana tersedia di `index.html` dengan fitur:

1. Dropdown lokasi BMKG.
2. Input PM2.5 manual atau otomatis dari lokasi terpilih.
3. Input durasi aktivitas.
4. Pilihan intensitas aktivitas.
5. Pilihan kondisi pengguna.
6. Gauge skor risiko.
7. Daftar rule aktif.
8. Tabel dataset PM2.5.

## Batasan Sistem

1. Sistem ini memberi rekomendasi risiko aktivitas, bukan diagnosis medis.
2. Akurasi bergantung pada data BMKG yang berhasil dimuat.
3. Rule base disusun dari kategori PM2.5 resmi dan pengetahuan umum kesehatan lingkungan.
4. Untuk penelitian lanjut, rule dapat divalidasi oleh pakar kesehatan lingkungan atau dokter.
