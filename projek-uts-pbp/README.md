# Kuliahku

## Fitur

- Akun: daftar sebagai mahasiswa atau dosen (admin), masuk, keluar, profil, foto profil, dan ganti kata sandi.
- Peran: mahasiswa mengelola ruang kuliahnya sendiri; dosen memantau progres tugas seluruh mahasiswa secara baca-saja.
- Dashboard: ringkasan materi, tugas, mata kuliah, penyimpanan, jadwal hari ini, dan tenggat terdekat. Dashboard dosen menampilkan ringkasan pemantauan.
- Mata kuliah: tambah, progres, warna, dan hapus.
- Tugas: tambah, sematkan (pin), siklus status (belum, proses, selesai), filter status, tenggat, dan hapus.
- Materi: unggah file (maksimal 20 MB), sematkan, cari, filter mata kuliah, unduh, dan hapus.
- Jadwal: jadwal mingguan per hari, jam, ruang, dan hapus.
- Dokumentasi perkuliahan: unggah foto atau video kegiatan kelas (maksimal 120 MB), filter tipe, dan hapus.
- Notifikasi: kelas hari ini, tugas mendesak dalam 7 hari, dan jumlah tugas belum selesai.
- Pemantauan tugas (dosen): daftar mahasiswa, progres penyelesaian, tugas terlambat, dan rincian tugas per mahasiswa.
- Diskusi: topik, balasan, dan hapus milik sendiri.
- File saya: pemakaian penyimpanan dan filter tipe file.
- AI Assistant: ringkasan, soal latihan, penjelasan, dan tanya jawab. Memakai Anthropic API bila `ANTHROPIC_API_KEY` diisi.
- Pencarian global untuk mata kuliah, tugas, materi, dan dokumentasi.

## Struktur

```
client/        React + Vite
server/        Express + Mongoose
server/uploads materi, avatar, dan dokumentasi
```

## Menjalankan

1. Pasang dependensi.

```bash
npm install
```

2. Siapkan environment.

```bash
copy server\.env.example server\.env
```

Isi `JWT_SECRET` dengan string acak. Untuk AI, isi `ANTHROPIC_API_KEY`. Tanpa kunci AI, fitur AI menampilkan pesan bahwa layanan belum aktif, bukan hasil palsu.

3. Jalankan MongoDB. Dengan Docker:

```bash
docker compose up -d
```

Atau jalankan MongoDB lokal di `mongodb://127.0.0.1:27017/kuliahku`.

4. Isi data demo.

```bash
npm run seed
```

5. Jalankan server dan client.

```bash
npm run dev
```

Buka `http://localhost:5173`.

Akun demo:

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Mahasiswa | `demo@kuliahku.id` | `kuliahku123` |
| Mahasiswa | `adit@kuliahku.id` | `kuliahku123` |
| Dosen (admin) | `dosen@kuliahku.id` | `kuliahku123` |

Untuk membuat ulang data demo dari nol (termasuk akun dosen), jalankan `npm run seed -- --reset`. Perintah ini menghapus data milik akun demo lama.

## Build produksi

```bash
npm run build
npm start
```

Express menyajikan `client/dist` pada `http://localhost:4000`.

## Environment

| Variabel | Keterangan |
| --- | --- |
| `PORT` | Port Express, default `4000` |
| `MONGO_URI` | Alamat MongoDB |
| `JWT_SECRET` | Kunci tanda tangan sesi |
| `CLIENT_ORIGIN` | Origin client untuk CORS |
| `ANTHROPIC_API_KEY` | Kunci Anthropic untuk AI Assistant |
| `ANTHROPIC_MODEL` | Model Anthropic, default `claude-sonnet-4-5` |

## Catatan keamanan

- Kata sandi disimpan sebagai hash bcrypt.
- Sesi memakai cookie `httpOnly`.
- File materi diunduh lewat endpoint yang memeriksa pemilik.
- Tipe file dan ukuran unggahan dibatasi di server.
- Untuk produksi, gunakan HTTPS, `NODE_ENV=production`, dan `JWT_SECRET` yang kuat.
