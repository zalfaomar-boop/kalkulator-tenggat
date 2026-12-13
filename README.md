# Kalkulator Tenggat Perkara

Acuan aturan: *Tabel tenggat waktu pengajuan upaya hukum* (versi 12 Desember 2026). Mencakup perdata umum, peradilan agama, pidana (UU 20/2025), kepailitan & PKPU, TUN, dan PHI.

Satu halaman web statis (tanpa login, tanpa database) untuk menghitung batas akhir
banding, kasasi, dan peninjauan kembali (PK), lalu mengunduh pengingat kalender (.ics).

## Isi folder

| File | Isi |
|---|---|
| `index.html` | Halaman dan tampilan |
| `app.js` | Interaksi halaman |
| `aturan.js` | Aturan tenggat per jenis perkara dan judul lengkap peraturan (dari tabel acuan terbaru) |
| `tenggat.js` | Logika perhitungan tanggal dan file kalender |
| `manifest.webmanifest`, `ikon*.png`, `ikon.svg` | Ikon dan pengaturan agar bisa dipasang di layar utama ponsel |
| `libur.js` | Daftar hari libur nasional dan cuti bersama (2026 dan 2027 sudah dicocokkan dengan Lampiran SKB 3 Menteri) |
| `tests/` | Uji otomatis perhitungan (`node --test tests/tenggat.test.js`) |

## Aturan hitung

1. Tanggal awal tidak dihitung; hari ke-1 = keesokan harinya.
2. Hari kalender: jika hari terakhir jatuh pada Sabtu, Minggu, libur nasional, atau
   cuti bersama, batas bergeser ke hari kerja berikutnya (pola SEMA 3/1994).
3. Hari kerja (kasasi PHI): hanya Senin–Jumat di luar libur nasional/cuti bersama
   (Perma 7/2016 Pasal 4).
4. Warna merah bila sisa kurang dari 7 hari, pada hari batas, atau sudah lewat.

## Sebelum dipakai untuk perkara nyata

- Daftar 2026 dan 2027 di `libur.js` sudah dicocokkan dengan Lampiran SKB 3 Menteri
  (Nomor 1497/2/5 Tahun 2025 dan Nomor 1205/3/2 Tahun 2026).
- Idulfitri dan Iduladha ditetapkan dengan Keputusan Menteri Agama (Diktum KEDUA SKB);
  perbarui `libur.js` bila tanggalnya berbeda.
- Setiap tahun, tambahkan daftar libur tahun berikutnya ke `libur.js`
  (termasuk `TAHUN_TERCAKUP`). Di luar tahun tercakup aplikasi menampilkan peringatan.

## Deploy ke Vercel

Tidak ada langkah build. Pilih salah satu:

**A. Lewat GitHub**
1. Unggah folder ini ke repositori GitHub baru.
2. Di vercel.com: *Add New → Project → Import* repositori tersebut.
3. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan. Klik *Deploy*.

**B. Lewat Vercel CLI**
```bash
npm i -g vercel
```
```bash
vercel --prod
```
(jalankan dari dalam folder ini)
